<?php

namespace Tests\Feature;

use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CartIntegrityTest extends TestCase
{
    use RefreshDatabase;

    public function test_adding_variant_l_quantity_two_computes_460000_on_server(): void
    {
        $this->seed();

        $variantL = ProductVariant::where('sku', 'BCC-L')->firstOrFail();

        $this->post('/keranjang/items', [
            'variant_id' => $variantL->id,
            'quantity' => 2,
            'price_rp' => 1, // Client spoof must be ignored.
        ])->assertRedirect();

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->component('Cart')
            ->has('cart.items', 1)
            ->where('cart.items.0.live_unit_price_rp', 230000)
            ->where('cart.items.0.line_total_rp', 460000)
            ->where('cart.subtotal_rp', 460000)
        );
    }

    public function test_adding_m_and_xl_creates_two_separate_cart_lines_totaling_470000(): void
    {
        $this->seed();

        $variantM = ProductVariant::where('sku', 'BCC-M')->firstOrFail();
        $variantXL = ProductVariant::where('sku', 'BCC-XL')->firstOrFail();

        $this->post('/keranjang/items', ['variant_id' => $variantM->id, 'quantity' => 1]);
        $this->post('/keranjang/items', ['variant_id' => $variantXL->id, 'quantity' => 1]);

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->component('Cart')
            ->has('cart.items', 2)
            ->where('cart.items.0.size_code', 'M')
            ->where('cart.items.1.size_code', 'XL')
            ->where('cart.subtotal_rp', 470000)
        );
    }

    public function test_same_variant_with_distinct_personalization_stays_separate_and_empty_merges(): void
    {
        $this->seed();

        $variantM = ProductVariant::where('sku', 'BCC-M')->firstOrFail();

        $this->post('/keranjang/items', ['variant_id' => $variantM->id, 'quantity' => 1]);
        $this->post('/keranjang/items', ['variant_id' => $variantM->id, 'quantity' => 1]);
        $this->post('/keranjang/items', [
            'variant_id' => $variantM->id,
            'quantity' => 1,
            'personalization' => 'Selamat Ulang Tahun',
        ]);

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->component('Cart')
            ->has('cart.items', 2)
            ->where('cart.items.0.quantity', 2)
            ->where('cart.items.1.quantity', 1)
            ->where('cart.items.1.personalization', 'Selamat Ulang Tahun')
        );
    }

    public function test_out_of_stock_and_archived_variants_cannot_be_added_to_cart(): void
    {
        $this->seed();

        $outOfStock = ProductVariant::where('sku', 'SCS-XL')->firstOrFail();
        $archived = ProductVariant::where('sku', 'BCC-M')->firstOrFail();
        $archived->update(['is_active' => false, 'archived_at' => now()]);

        $this->post('/keranjang/items', [
            'variant_id' => $outOfStock->id,
            'quantity' => 1,
        ])->assertSessionHasErrors('variant_id');

        $this->post('/keranjang/items', [
            'variant_id' => $archived->id,
            'quantity' => 1,
        ])->assertSessionHasErrors('variant_id');

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->where('cart.total_quantity', 0)
        );
    }

    public function test_price_change_after_adding_to_cart_requires_reconfirmation(): void
    {
        $this->seed();

        $variantL = ProductVariant::where('sku', 'BCC-L')->firstOrFail();

        $this->post('/keranjang/items', [
            'variant_id' => $variantL->id,
            'quantity' => 1,
        ]);

        $variantL->update(['price_rp' => 250000]);

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->where('cart.has_price_changes', true)
            ->where('cart.items.0.unit_price_snapshot_rp', 230000)
            ->where('cart.items.0.live_unit_price_rp', 250000)
        );

        $this->post('/checkout', [
            'contact_name' => 'Rina Putri',
            'contact_phone' => '08123456789',
            'contact_email' => 'rina@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-price-change-1',
            'price_confirmation_hash' => 'stale-hash',
        ])->assertSessionHasErrors('price_confirmation');

        $this->post('/keranjang/konfirmasi-harga')->assertRedirect();

        $this->get('/keranjang')->assertInertia(fn (Assert $page) => $page
            ->where('cart.has_price_changes', false)
            ->where('cart.items.0.unit_price_snapshot_rp', 250000)
        );
    }
}
