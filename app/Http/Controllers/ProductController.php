<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(string $slug): Response
    {
        $product = Product::with(['category', 'images', 'activeVariants'])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->whereNull('archived_at')
            ->firstOrFail();

        abort_unless($product->category && $product->category->is_active, 404);

        $variants = $product->activeVariants->map(fn (ProductVariant $variant) => [
            'id' => $variant->id,
            'size_code' => $variant->size_code,
            'size_label' => $variant->size_label,
            'sku' => $variant->sku,
            'diameter_cm' => $variant->diameter_cm,
            'serving_label' => $variant->serving_label,
            'price_rp' => $variant->price_rp,
            'available_qty' => $variant->availableQty($product),
            'is_available' => $variant->isOrderable($product),
        ])->values();

        $images = $product->images->map(fn (ProductImage $image) => [
            'id' => $image->id,
            'url' => $image->url(),
            'alt_text' => $image->alt_text,
            'is_primary' => $image->is_primary,
        ])->values();

        $relatedProducts = Product::storefrontVisible()
            ->with(['category', 'primaryImage', 'activeVariants'])
            ->where('id', '!=', $product->id)
            ->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$product->category_id])
            ->orderBy('id')
            ->take(4)
            ->get()
            ->map(fn (Product $related) => [
                'id' => $related->id,
                'name' => $related->name,
                'slug' => $related->slug,
                'category' => [
                    'name' => $related->category->name,
                    'slug' => $related->category->slug,
                ],
                'primary_image' => [
                    'url' => $related->primaryImage?->url() ?? '/images/demo/belgian-chocolate-main.png',
                    'alt_text' => $related->primaryImage?->alt_text ?? $related->name,
                ],
                'starting_price_rp' => $related->startingPriceRp(),
                'has_available_variant' => $related->hasAvailableVariant(),
                'fulfillment_mode' => $related->fulfillment_mode->value,
                'variant_count' => $related->activeVariants->count(),
            ]);

        return Inertia::render('ProductDetail', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description,
                'allergen_info' => $product->allergen_info,
                'fulfillment_mode' => $product->fulfillment_mode->value,
                'lead_time_hours' => $product->lead_time_hours,
                'category' => [
                    'name' => $product->category->name,
                    'slug' => $product->category->slug,
                ],
                'images' => $images,
                'variants' => $variants,
                'starting_price_rp' => $product->startingPriceRp(),
                'has_available_variant' => $product->hasAvailableVariant(),
            ],
            'relatedProducts' => $relatedProducts,
            'canonicalUrl' => route('products.show', $product->slug),
        ]);
    }
}
