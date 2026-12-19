<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Cart;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_area(): void
    {
        $this->seed();

        $customer = User::where('role', 'customer')->firstOrFail();

        $this->actingAs($customer)->get('/admin')->assertStatus(403);
        $this->actingAs($customer)->get('/admin/produk')->assertStatus(403);
    }

    public function test_admin_can_add_xs_variant_to_existing_product_and_rejects_duplicate_sku(): void
    {
        $this->seed();

        $admin = User::where('role', 'admin')->firstOrFail();
        $product = Product::where('slug', 'belgian-chocolate-cake')->firstOrFail();

        $this->actingAs($admin)->post("/admin/produk/{$product->id}/varian", [
            'size_code' => 'XS',
            'size_label' => 'Extra Small',
            'sku' => 'BCC-XS',
            'diameter_cm' => 10,
            'serving_label' => '2–3 porsi',
            'price_rp' => 115000,
            'stock_qty' => 5,
            'is_active' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('product_variants', [
            'product_id' => $product->id,
            'size_code' => 'XS',
            'sku' => 'BCC-XS',
            'price_rp' => 115000,
        ]);

        // Duplicate size_code on the same product and duplicate global SKU must fail validation.
        $this->actingAs($admin)->post("/admin/produk/{$product->id}/varian", [
            'size_code' => 'XS',
            'size_label' => 'Extra Small 2',
            'sku' => 'BCC-XS',
            'price_rp' => 120000,
            'stock_qty' => 2,
        ])->assertSessionHasErrors(['size_code', 'sku']);
    }

    public function test_deleting_variant_with_order_history_archives_instead_of_hard_deleting(): void
    {
        $this->seed();

        $admin = User::where('role', 'admin')->firstOrFail();
        $variant = ProductVariant::where('sku', 'BCC-M')->firstOrFail();

        $cart = Cart::create(['user_id' => $admin->id]);
        app(CartService::class)->addItem($cart, $variant->id, 1);
        app(CheckoutService::class)->placeOrder($cart, [
            'contact_name' => 'Histori Tes',
            'contact_phone' => '08123456789',
            'contact_email' => 'histori@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-archive-variant',
        ], $admin);

        $this->actingAs($admin)
            ->delete("/admin/varian/{$variant->id}")
            ->assertRedirect();

        $variant->refresh();
        $this->assertFalse($variant->is_active);
        $this->assertNotNull($variant->archived_at);
    }

    public function test_admin_order_status_transitions_follow_state_machine(): void
    {
        $this->seed();

        $admin = User::where('role', 'admin')->firstOrFail();
        $variant = ProductVariant::where('sku', 'BCC-M')->firstOrFail();

        $cart = Cart::create(['user_id' => $admin->id]);
        app(CartService::class)->addItem($cart, $variant->id, 1);
        $result = app(CheckoutService::class)->placeOrder($cart, [
            'contact_name' => 'State Tes',
            'contact_phone' => '08123456789',
            'contact_email' => 'state@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-state-machine',
        ], $admin);

        $order = $result['order'];
        $order->update(['order_status' => OrderStatus::Confirmed]);

        // Jumping directly from confirmed to completed is disallowed.
        $this->actingAs($admin)
            ->patch("/admin/pesanan/{$order->order_number}/status", [
                'order_status' => OrderStatus::Completed->value,
            ])
            ->assertSessionHasErrors('order_status');

        $this->actingAs($admin)
            ->patch("/admin/pesanan/{$order->order_number}/status", [
                'order_status' => OrderStatus::Preparing->value,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(OrderStatus::Preparing, $order->fresh()->order_status);
    }
}
