<?php

namespace App\Services;

use App\Enums\DeliveryMethod;
use App\Enums\FulfillmentMode;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationState;
use App\Exceptions\InsufficientStockException;
use App\Exceptions\PriceChangedException;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\ProductionSlot;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutService
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly ReservationExpiryService $expiryService,
    ) {}

    public function calculateDeliveryFee(DeliveryMethod $method, ?string $zone): int
    {
        if ($method === DeliveryMethod::Pickup) {
            return 0;
        }

        $zones = config('lumiere.delivery_zones', []);
        if ($zone !== null && isset($zones[$zone]['fee_rp'])) {
            return (int) $zones[$zone]['fee_rp'];
        }

        return 0;
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array{order: Order, access_token: string|null, replayed: bool}
     */
    public function placeOrder(Cart $cart, array $input, ?User $user = null): array
    {
        $idempotencyKey = (string) $input['checkout_idempotency_key'];

        $existingOrder = Order::with(['items', 'latestPayment'])
            ->where('checkout_idempotency_key', $idempotencyKey)
            ->first();

        if ($existingOrder) {
            return [
                'order' => $existingOrder,
                'access_token' => null,
                'replayed' => true,
            ];
        }

        // Release stale pending reservations before checking availability for new buyers.
        $this->expiryService->releaseExpiredOrders();

        $inspection = $this->cartService->inspect($cart);

        if (empty($inspection['items'])) {
            throw new InsufficientStockException('Keranjang belanja Anda kosong.');
        }

        if ($inspection['has_unavailable_items']) {
            throw new InsufficientStockException('Beberapa item di keranjang sudah habis atau tidak lagi tersedia.');
        }

        $submittedHash = (string) ($input['price_confirmation_hash'] ?? '');
        if ($inspection['has_price_changes'] && ! hash_equals($inspection['price_confirmation_hash'], $submittedHash)) {
            throw new PriceChangedException(
                'Harga beberapa produk berubah sejak ditambahkan ke keranjang. Mohon tinjau dan konfirmasi harga terbaru.',
                $inspection,
            );
        }

        $deliveryMethod = DeliveryMethod::from((string) $input['delivery_method']);
        $deliveryZone = $deliveryMethod === DeliveryMethod::Delivery ? ($input['delivery_zone'] ?? null) : null;
        $addressSnapshot = $deliveryMethod === DeliveryMethod::Delivery ? trim((string) ($input['address'] ?? '')) : null;
        $deliveryFeeRp = $this->calculateDeliveryFee($deliveryMethod, $deliveryZone);

        $rawAccessToken = Str::random(40);
        $ttlMinutes = (int) config('lumiere.payment_ttl_minutes', 30);

        $order = DB::transaction(function () use (
            $cart,
            $input,
            $user,
            $idempotencyKey,
            $deliveryMethod,
            $deliveryZone,
            $addressSnapshot,
            $deliveryFeeRp,
            $rawAccessToken,
            $ttlMinutes,
        ): Order {
            // Re-check idempotency inside the transaction to serialize concurrent double-submits.
            $raced = Order::with(['items', 'latestPayment'])
                ->where('checkout_idempotency_key', $idempotencyKey)
                ->first();

            if ($raced) {
                return $raced;
            }

            $cartItems = $cart->items()->orderBy('variant_id')->get();
            if ($cartItems->isEmpty()) {
                throw new InsufficientStockException('Keranjang belanja Anda kosong.');
            }

            $variantIds = $cartItems->pluck('variant_id')->unique()->sort()->values();
            $variants = ProductVariant::with('product')
                ->whereIn('id', $variantIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $qtyByVariant = [];
            $mtoQty = 0;

            foreach ($cartItems as $cartItem) {
                $qtyByVariant[$cartItem->variant_id] = ($qtyByVariant[$cartItem->variant_id] ?? 0) + $cartItem->quantity;
            }

            foreach ($qtyByVariant as $variantId => $totalQty) {
                $variant = $variants->get($variantId);
                if (! $variant || ! $variant->isOrderable()) {
                    throw new InsufficientStockException('Salah satu varian yang dipesan tidak lagi tersedia.');
                }

                if ($variant->product->fulfillment_mode === FulfillmentMode::ReadyStock) {
                    $available = $variant->availableQty($variant->product) ?? 0;
                    if ($available < $totalQty) {
                        throw new InsufficientStockException(
                            "Stok {$variant->product->name} ({$variant->size_code}) hanya tersisa {$available}.",
                        );
                    }
                } else {
                    $mtoQty += $totalQty;
                }
            }

            $productionSlot = null;
            if ($mtoQty > 0) {
                $slotId = $input['production_slot_id'] ?? null;
                if (! $slotId) {
                    throw new InsufficientStockException('Pilih slot tanggal produksi untuk produk made-to-order.');
                }

                $productionSlot = ProductionSlot::lockForUpdate()->find($slotId);
                if (! $productionSlot || ! $productionSlot->is_active || ! $productionSlot->slot_start->isFuture() || $productionSlot->remainingCapacity() < $mtoQty) {
                    throw new InsufficientStockException('Kapasitas slot produksi yang dipilih tidak mencukupi.');
                }

                $productionSlot->increment('reserved_capacity', $mtoQty);
            }

            $subtotalRp = 0;
            foreach ($cartItems as $cartItem) {
                $variant = $variants->get($cartItem->variant_id);
                $subtotalRp += ((int) $variant->price_rp) * $cartItem->quantity;
            }

            $totalRp = $subtotalRp + $deliveryFeeRp;
            $expiresAt = now()->addMinutes($ttlMinutes);

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $user?->id,
                'access_token_hash' => hash('sha256', $rawAccessToken),
                'checkout_idempotency_key' => $idempotencyKey,
                'contact_name' => trim((string) $input['contact_name']),
                'contact_phone' => trim((string) $input['contact_phone']),
                'contact_email' => strtolower(trim((string) $input['contact_email'])),
                'delivery_method' => $deliveryMethod,
                'delivery_zone' => $deliveryZone,
                'address_snapshot' => $addressSnapshot,
                'requested_slot' => $productionSlot?->slot_label ?? ($input['requested_slot'] ?? null),
                'production_slot_id' => $productionSlot?->id,
                'notes' => isset($input['notes']) ? trim((string) $input['notes']) : null,
                'subtotal_rp' => $subtotalRp,
                'delivery_fee_rp' => $deliveryFeeRp,
                'discount_rp' => 0,
                'total_rp' => $totalRp,
                'order_status' => OrderStatus::AwaitingPayment,
                'payment_status' => PaymentStatus::Pending,
                'expires_at' => $expiresAt,
            ]);

            foreach ($cartItems as $cartItem) {
                $variant = $variants->get($cartItem->variant_id);
                $unitPriceRp = (int) $variant->price_rp;
                $lineTotalRp = $unitPriceRp * $cartItem->quantity;

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'variant_id' => $variant->id,
                    'product_name_snapshot' => $variant->product->name,
                    'size_code_snapshot' => $variant->size_code,
                    'size_label_snapshot' => $variant->size_label,
                    'sku_snapshot' => $variant->sku,
                    'unit_price_rp' => $unitPriceRp,
                    'quantity' => $cartItem->quantity,
                    'line_total_rp' => $lineTotalRp,
                    'personalization' => $cartItem->personalization,
                ]);

                if ($variant->product->fulfillment_mode === FulfillmentMode::ReadyStock) {
                    StockReservation::create([
                        'order_item_id' => $orderItem->id,
                        'variant_id' => $variant->id,
                        'quantity' => $cartItem->quantity,
                        'expires_at' => $expiresAt,
                        'state' => ReservationState::Reserved,
                    ]);

                    $variant->increment('reserved_qty', $cartItem->quantity);
                }
            }

            Payment::create([
                'order_id' => $order->id,
                'provider' => (string) config('lumiere.payment_mode', 'demo_sandbox'),
                'external_ref' => 'PAY-'.Str::upper(Str::random(14)),
                'amount_rp' => $totalRp,
                'payment_status' => PaymentStatus::Pending,
                'meta' => ['mode' => 'demo_sandbox'],
            ]);

            $cart->items()->delete();

            return $order->load(['items', 'latestPayment']);
        });

        $replayed = $order->wasRecentlyCreated === false;

        return [
            'order' => $order,
            'access_token' => $replayed ? null : $rawAccessToken,
            'replayed' => $replayed,
        ];
    }

    private function generateOrderNumber(): string
    {
        return 'LUM-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
    }
}
