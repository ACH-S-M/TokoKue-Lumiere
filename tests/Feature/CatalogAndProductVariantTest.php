<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogAndProductVariantTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_shows_one_card_per_multi_variant_product_with_starting_price(): void
    {
        $this->seed();

        $response = $this->get('/katalog');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Catalog')
            ->has('products.data', 6)
            ->where('products.data.0.name', 'Belgian Chocolate Cake')
            ->where('products.data.0.starting_price_rp', 150000)
            ->where('products.data.0.variant_count', 3)
        );
    }

    public function test_product_detail_exposes_all_variants_and_marks_out_of_stock_unavailable(): void
    {
        $this->seed();

        $chocolate = $this->get('/produk/belgian-chocolate-cake');
        $chocolate->assertStatus(200);
        $chocolate->assertInertia(fn (Assert $page) => $page
            ->component('ProductDetail')
            ->where('product.name', 'Belgian Chocolate Cake')
            ->where('product.starting_price_rp', 150000)
            ->has('product.variants', 3)
            ->where('product.variants.1.size_code', 'L')
            ->where('product.variants.1.price_rp', 230000)
            ->where('product.variants.1.available_qty', 8)
            ->where('product.variants.1.is_available', true)
        );

        $shortcake = $this->get('/produk/strawberry-chantilly-shortcake');
        $shortcake->assertStatus(200);
        $shortcake->assertInertia(fn (Assert $page) => $page
            ->component('ProductDetail')
            ->where('product.variants.2.size_code', 'XL')
            ->where('product.variants.2.available_qty', 0)
            ->where('product.variants.2.is_available', false)
        );
    }
}
