<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderAccessControlTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_and_other_customers_cannot_view_another_order_without_valid_token(): void
    {
        $this->seed();

        $owner = User::factory()->create(['role' => 'customer']);
        $otherCustomer = User::factory()->create(['role' => 'customer']);
        $admin = User::where('role', 'admin')->firstOrFail();

        $variant = ProductVariant::where('sku', 'BCC-M')->firstOrFail();
        $cart = Cart::create(['user_id' => $owner->id]);
        app(CartService::class)->addItem($cart, $variant->id, 1);

        $result = app(CheckoutService::class)->placeOrder($cart, [
            'contact_name' => 'Pemilik Order',
            'contact_phone' => '08123456789',
            'contact_email' => 'owner@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-acl-1',
        ], $owner);

        $order = $result['order'];
        $token = $result['access_token'];

        $this->get("/pesanan/{$order->order_number}")->assertStatus(403);
        $this->get("/pesanan/{$order->order_number}?token=wrong-token")->assertStatus(403);
        $this->get("/pesanan/{$order->order_number}?token={$token}")->assertStatus(200);

        $this->actingAs($otherCustomer)
            ->get("/pesanan/{$order->order_number}")
            ->assertStatus(403);

        $this->actingAs($owner)
            ->get("/pesanan/{$order->order_number}")
            ->assertStatus(200);

        $this->actingAs($admin)
            ->get("/pesanan/{$order->order_number}")
            ->assertStatus(200);
    }
}
