<?php

namespace Tests\Feature;

use App\Exceptions\InsufficientStockException;
use App\Models\Cart;
use App\Models\Order;
use App\Models\ProductionSlot;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutAndInventoryIntegrityTest extends TestCase
{
    use RefreshDatabase;

    public function test_last_stock_competition_prevents_oversell(): void
    {
        $this->seed();

        $variantXL = ProductVariant::where('sku', 'BCC-XL')->firstOrFail();
        $variantXL->update(['stock_qty' => 1, 'reserved_qty' => 0]);

        $buyerA = User::factory()->create(['role' => 'customer']);
        $buyerB = User::factory()->create(['role' => 'customer']);

        $cartService = app(CartService::class);
        $checkoutService = app(CheckoutService::class);

        $cartA = Cart::create(['user_id' => $buyerA->id]);
        $cartB = Cart::create(['user_id' => $buyerB->id]);

        $cartService->addItem($cartA, $variantXL->id, 1);
        $cartService->addItem($cartB, $variantXL->id, 1);

        $resultA = $checkoutService->placeOrder($cartA, [
            'contact_name' => 'Pembeli A',
            'contact_phone' => '0811111111',
            'contact_email' => 'a@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'comp-key-a',
        ], $buyerA);

        $this->assertNotNull($resultA['order']);
        $this->assertSame(1, $variantXL->fresh()->reserved_qty);

        $this->expectException(InsufficientStockException::class);

        $checkoutService->placeOrder($cartB, [
            'contact_name' => 'Pembeli B',
            'contact_phone' => '0822222222',
            'contact_email' => 'b@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'comp-key-b',
        ], $buyerB);
    }

    public function test_checkout_idempotency_replay_returns_existing_order_without_double_reservation(): void
    {
        $this->seed();

        $variantL = ProductVariant::where('sku', 'BCC-L')->firstOrFail();

        $this->post('/keranjang/items', [
            'variant_id' => $variantL->id,
            'quantity' => 2,
        ]);

        $payload = [
            'contact_name' => 'Dina Marlina',
            'contact_phone' => '08129998887',
            'contact_email' => 'dina@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-replay-key-001',
        ];

        $this->post('/checkout', $payload)->assertRedirect();
        $this->post('/checkout', $payload)->assertRedirect();

        $this->assertSame(1, Order::where('checkout_idempotency_key', 'idem-replay-key-001')->count());
        $this->assertSame(2, $variantL->fresh()->reserved_qty);
    }

    public function test_price_update_after_order_preserves_historical_order_item_snapshot(): void
    {
        $this->seed();

        $variantL = ProductVariant::where('sku', 'BCC-L')->firstOrFail();
        $this->post('/keranjang/items', ['variant_id' => $variantL->id, 'quantity' => 1]);

        $this->post('/checkout', [
            'contact_name' => 'Sinta Dewi',
            'contact_phone' => '08120001112',
            'contact_email' => 'sinta@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-snapshot-001',
        ])->assertRedirect();

        $variantL->update(['price_rp' => 299000]);

        $order = Order::with('items')->where('checkout_idempotency_key', 'idem-snapshot-001')->firstOrFail();
        $this->assertSame(230000, $order->items->first()->unit_price_rp);
        $this->assertSame(230000, $order->subtotal_rp);
    }

    public function test_pickup_and_delivery_validation_and_fees_differ(): void
    {
        $this->seed();

        $variantM = ProductVariant::where('sku', 'BCC-M')->firstOrFail();
        $this->post('/keranjang/items', ['variant_id' => $variantM->id, 'quantity' => 1]);

        // Delivery without address or zone must fail validation.
        $this->post('/checkout', [
            'contact_name' => 'Budi Santoso',
            'contact_phone' => '08123450000',
            'contact_email' => 'budi@contoh.com',
            'delivery_method' => 'delivery',
            'checkout_idempotency_key' => 'idem-delivery-invalid',
        ])->assertSessionHasErrors(['delivery_zone', 'address']);

        $this->post('/checkout', [
            'contact_name' => 'Budi Santoso',
            'contact_phone' => '08123450000',
            'contact_email' => 'budi@contoh.com',
            'delivery_method' => 'delivery',
            'delivery_zone' => 'jakarta_pusat_selatan',
            'address' => 'Jl. Senopati No. 18, Kebayoran Baru, Jakarta Selatan',
            'checkout_idempotency_key' => 'idem-delivery-valid',
        ])->assertRedirect();

        $order = Order::where('checkout_idempotency_key', 'idem-delivery-valid')->firstOrFail();
        $this->assertSame(25000, $order->delivery_fee_rp);
        $this->assertSame(175000, $order->total_rp);
    }

    public function test_made_to_order_reserves_production_slot_capacity(): void
    {
        $this->seed();

        $mtoVariant = ProductVariant::where('sku', 'MYC-M')->firstOrFail();
        $slot = ProductionSlot::firstOrFail();
        $slot->update(['capacity' => 2, 'reserved_capacity' => 0]);

        $this->post('/keranjang/items', ['variant_id' => $mtoVariant->id, 'quantity' => 2]);

        $this->post('/checkout', [
            'contact_name' => 'Maya Sari',
            'contact_phone' => '08123451234',
            'contact_email' => 'maya@contoh.com',
            'delivery_method' => 'pickup',
            'production_slot_id' => $slot->id,
            'checkout_idempotency_key' => 'idem-mto-slot-1',
        ])->assertRedirect();

        $this->assertSame(2, $slot->fresh()->reserved_capacity);
    }
}
