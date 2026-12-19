<?php

namespace App\Services;

use App\Enums\FulfillmentMode;
use App\Exceptions\InsufficientStockException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CartService
{
    public const GUEST_COOKIE_NAME = 'lumiere_guest_cart';

    private const MADE_TO_ORDER_MAX_PER_LINE = 10;

    public function resolveCart(Request $request, bool $createIfMissing = false): ?Cart
    {
        $user = $request->user();

        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
            if (! $cart && $createIfMissing) {
                $cart = Cart::create([
                    'user_id' => $user->id,
                    'expires_at' => now()->addDays(30),
                ]);
            }

            return $cart;
        }

        $rawToken = $request->cookie(self::GUEST_COOKIE_NAME)
            ?? ($request->hasSession() ? $request->session()->get(self::GUEST_COOKIE_NAME) : null);
        if (is_string($rawToken) && $rawToken !== '') {
            $hash = hash('sha256', $rawToken);
            $cart = Cart::where('guest_token_hash', $hash)->first();
            if ($cart) {
                return $cart;
            }
        }

        if (! $createIfMissing) {
            return null;
        }

        $newToken = Str::random(48);
        $cart = Cart::create([
            'guest_token_hash' => hash('sha256', $newToken),
            'expires_at' => now()->addDays(30),
        ]);

        if ($request->hasSession()) {
            $request->session()->put(self::GUEST_COOKIE_NAME, $newToken);
        }

        Cookie::queue(cookie(
            self::GUEST_COOKIE_NAME,
            $newToken,
            60 * 24 * 30,
            '/',
            null,
            false,
            true,
            false,
            'lax',
        ));

        return $cart;
    }

    public function countForRequest(Request $request): int
    {
        $cart = $this->resolveCart($request, false);
        if (! $cart) {
            return 0;
        }

        return (int) $cart->items()->sum('quantity');
    }

    public function mergeGuestCartIntoUser(Request $request, User $user): void
    {
        $rawToken = $request->cookie(self::GUEST_COOKIE_NAME)
            ?? ($request->hasSession() ? $request->session()->get(self::GUEST_COOKIE_NAME) : null);
        if (! is_string($rawToken) || $rawToken === '') {
            return;
        }

        $guestCart = Cart::with('items')
            ->where('guest_token_hash', hash('sha256', $rawToken))
            ->first();

        if (! $guestCart || $guestCart->items->isEmpty()) {
            $guestCart?->delete();
            Cookie::queue(Cookie::forget(self::GUEST_COOKIE_NAME));
            if ($request->hasSession()) {
                $request->session()->forget(self::GUEST_COOKIE_NAME);
            }

            return;
        }

        DB::transaction(function () use ($guestCart, $user): void {
            $userCart = Cart::firstOrCreate(
                ['user_id' => $user->id],
                ['expires_at' => now()->addDays(30)],
            );

            foreach ($guestCart->items as $guestItem) {
                $existing = CartItem::where('cart_id', $userCart->id)
                    ->where('variant_id', $guestItem->variant_id)
                    ->where('personalization_key', $guestItem->personalization_key)
                    ->first();

                if ($existing) {
                    $existing->update([
                        'quantity' => $existing->quantity + $guestItem->quantity,
                    ]);
                } else {
                    $guestItem->update(['cart_id' => $userCart->id]);
                }
            }

            $guestCart->delete();
        });

        Cookie::queue(Cookie::forget(self::GUEST_COOKIE_NAME));
        if ($request->hasSession()) {
            $request->session()->forget(self::GUEST_COOKIE_NAME);
        }
    }

    public function addItem(Cart $cart, int $variantId, int $quantity, ?string $personalization = null): CartItem
    {
        if ($quantity < 1) {
            throw new InsufficientStockException('Jumlah pemesanan minimal 1.');
        }

        $cleanPersonalization = $this->normalizePersonalization($personalization);
        $personalizationKey = $this->personalizationKey($cleanPersonalization);

        return DB::transaction(function () use ($cart, $variantId, $quantity, $cleanPersonalization, $personalizationKey): CartItem {
            $variant = ProductVariant::with('product')->lockForUpdate()->find($variantId);

            if (! $variant || ! $variant->isOrderable()) {
                throw new InsufficientStockException('Varian kue yang dipilih sedang tidak tersedia atau habis.');
            }

            $existing = CartItem::where('cart_id', $cart->id)
                ->where('variant_id', $variant->id)
                ->where('personalization_key', $personalizationKey)
                ->first();

            $otherLinesQty = (int) CartItem::where('cart_id', $cart->id)
                ->where('variant_id', $variant->id)
                ->when($existing, fn ($q) => $q->where('id', '!=', $existing->id))
                ->sum('quantity');

            $newLineQty = ($existing?->quantity ?? 0) + $quantity;
            $totalVariantQty = $otherLinesQty + $newLineQty;

            $this->assertWithinAvailability($variant, $totalVariantQty);

            if ($existing) {
                $existing->update([
                    'quantity' => $newLineQty,
                    'unit_price_snapshot_rp' => $variant->price_rp,
                ]);

                return $existing->fresh();
            }

            return CartItem::create([
                'cart_id' => $cart->id,
                'variant_id' => $variant->id,
                'quantity' => $quantity,
                'unit_price_snapshot_rp' => $variant->price_rp,
                'personalization' => $cleanPersonalization,
                'personalization_key' => $personalizationKey,
            ]);
        });
    }

    public function updateItemQuantity(Cart $cart, CartItem $item, int $quantity): CartItem
    {
        if ((int) $item->cart_id !== (int) $cart->id) {
            abort(403);
        }

        if ($quantity < 1) {
            throw new InsufficientStockException('Jumlah item minimal 1.');
        }

        return DB::transaction(function () use ($cart, $item, $quantity): CartItem {
            $variant = ProductVariant::with('product')->lockForUpdate()->find($item->variant_id);

            if (! $variant || ! $variant->isOrderable()) {
                throw new InsufficientStockException('Varian kue ini sedang tidak tersedia.');
            }

            $otherLinesQty = (int) CartItem::where('cart_id', $cart->id)
                ->where('variant_id', $variant->id)
                ->where('id', '!=', $item->id)
                ->sum('quantity');

            $this->assertWithinAvailability($variant, $otherLinesQty + $quantity);

            $item->update(['quantity' => $quantity]);

            return $item->fresh();
        });
    }

    public function removeItem(Cart $cart, CartItem $item): void
    {
        if ((int) $item->cart_id !== (int) $cart->id) {
            abort(403);
        }

        $item->delete();
    }

    public function confirmPriceChanges(Cart $cart): void
    {
        $cart->load('items.variant');

        foreach ($cart->items as $item) {
            if ($item->variant && (int) $item->unit_price_snapshot_rp !== (int) $item->variant->price_rp) {
                $item->update(['unit_price_snapshot_rp' => $item->variant->price_rp]);
            }
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function inspect(?Cart $cart): array
    {
        if (! $cart) {
            return $this->emptySummary();
        }

        $cart->load(['items.variant.product.category', 'items.variant.product.primaryImage']);

        if ($cart->items->isEmpty()) {
            return $this->emptySummary();
        }

        $itemsPayload = [];
        $subtotalRp = 0;
        $totalQuantity = 0;
        $hasUnavailable = false;
        $hasPriceChanges = false;
        $hasMadeToOrder = false;
        $hashParts = [];

        foreach ($cart->items as $item) {
            $variant = $item->variant;
            $product = $variant?->product;
            $livePriceRp = $variant ? (int) $variant->price_rp : (int) $item->unit_price_snapshot_rp;
            $snapshotPriceRp = (int) $item->unit_price_snapshot_rp;
            $priceChanged = $variant !== null && $livePriceRp !== $snapshotPriceRp;

            $availableQty = $variant?->availableQty($product);
            $isAvailable = $variant !== null && $variant->isOrderable($product);
            $unavailableReason = null;

            if (! $variant || ! $product || ! $variant->is_active || $variant->archived_at !== null || ! $product->is_active || $product->archived_at !== null) {
                $isAvailable = false;
                $unavailableReason = 'Produk atau ukuran ini sudah tidak tersedia.';
            } elseif ($product->fulfillment_mode === FulfillmentMode::ReadyStock && ($availableQty ?? 0) < $item->quantity) {
                $isAvailable = false;
                $unavailableReason = ($availableQty ?? 0) === 0
                    ? 'Stok varian ini habis.'
                    : "Stok tersisa {$availableQty} kue.";
            }

            if (! $isAvailable) {
                $hasUnavailable = true;
            }
            if ($priceChanged) {
                $hasPriceChanges = true;
            }
            if ($product && $product->fulfillment_mode === FulfillmentMode::MadeToOrder) {
                $hasMadeToOrder = true;
            }

            $lineTotalRp = $livePriceRp * $item->quantity;
            $subtotalRp += $lineTotalRp;
            $totalQuantity += $item->quantity;
            $hashParts[] = [$item->variant_id, $livePriceRp];

            $itemsPayload[] = [
                'id' => $item->id,
                'variant_id' => $item->variant_id,
                'product_id' => $product?->id,
                'product_name' => $product?->name ?? 'Produk tidak tersedia',
                'product_slug' => $product?->slug,
                'category_name' => $product?->category?->name,
                'image_url' => $product?->primaryImage?->url() ?? '/images/demo/belgian-chocolate-main.png',
                'size_code' => $variant?->size_code ?? '-',
                'size_label' => $variant?->size_label ?? '-',
                'diameter_cm' => $variant?->diameter_cm,
                'serving_label' => $variant?->serving_label,
                'sku' => $variant?->sku ?? '-',
                'fulfillment_mode' => $product?->fulfillment_mode?->value ?? FulfillmentMode::ReadyStock->value,
                'lead_time_hours' => $product?->lead_time_hours ?? 0,
                'personalization' => $item->personalization,
                'quantity' => $item->quantity,
                'unit_price_snapshot_rp' => $snapshotPriceRp,
                'live_unit_price_rp' => $livePriceRp,
                'price_changed' => $priceChanged,
                'line_total_rp' => $lineTotalRp,
                'available_qty' => $availableQty,
                'is_available' => $isAvailable,
                'unavailable_reason' => $unavailableReason,
            ];
        }

        return [
            'items' => $itemsPayload,
            'subtotal_rp' => $subtotalRp,
            'total_quantity' => $totalQuantity,
            'has_unavailable_items' => $hasUnavailable,
            'has_price_changes' => $hasPriceChanges,
            'has_made_to_order' => $hasMadeToOrder,
            'price_confirmation_hash' => hash('sha256', json_encode($hashParts) ?: ''),
        ];
    }

    private function assertWithinAvailability(ProductVariant $variant, int $requestedQty): void
    {
        $product = $variant->product;

        if ($product && $product->fulfillment_mode === FulfillmentMode::MadeToOrder) {
            if ($requestedQty > self::MADE_TO_ORDER_MAX_PER_LINE) {
                throw new InsufficientStockException('Maksimal '.self::MADE_TO_ORDER_MAX_PER_LINE.' kue per pesanan made-to-order.');
            }

            return;
        }

        $available = $variant->availableQty($product) ?? 0;
        if ($requestedQty > $available) {
            throw new InsufficientStockException("Stok tersedia untuk ukuran {$variant->size_code} hanya {$available} kue.");
        }
    }

    private function normalizePersonalization(?string $personalization): ?string
    {
        if ($personalization === null) {
            return null;
        }

        $trimmed = trim(preg_replace('/\s+/u', ' ', $personalization) ?? '');

        return $trimmed === '' ? null : mb_substr($trimmed, 0, 120);
    }

    private function personalizationKey(?string $personalization): string
    {
        return hash('sha256', mb_strtolower($personalization ?? ''));
    }

    /**
     * @return array<string, mixed>
     */
    private function emptySummary(): array
    {
        return [
            'items' => [],
            'subtotal_rp' => 0,
            'total_quantity' => 0,
            'has_unavailable_items' => false,
            'has_price_changes' => false,
            'has_made_to_order' => false,
            'price_confirmation_hash' => hash('sha256', '[]'),
        ];
    }
}
