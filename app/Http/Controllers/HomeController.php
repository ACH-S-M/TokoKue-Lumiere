<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $categories = Category::active()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->take(4)
            ->get()
            ->map(fn (Category $cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'description' => $cat->description,
                'image_path' => $cat->image_path ?? '/images/demo/belgian-chocolate-main.png',
            ]);

        $featuredProducts = Product::storefrontVisible()
            ->with(['category', 'primaryImage', 'activeVariants'])
            ->where('is_featured', true)
            ->orderBy('id')
            ->take(4)
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'category' => [
                    'name' => $product->category->name,
                    'slug' => $product->category->slug,
                ],
                'primary_image' => [
                    'url' => $product->primaryImage?->url() ?? '/images/demo/belgian-chocolate-main.png',
                    'alt_text' => $product->primaryImage?->alt_text ?? $product->name,
                ],
                'starting_price_rp' => $product->startingPriceRp(),
                'has_available_variant' => $product->hasAvailableVariant(),
                'fulfillment_mode' => $product->fulfillment_mode->value,
                'variant_count' => $product->activeVariants->count(),
            ]);

        return Inertia::render('Home', [
            'categories' => $categories,
            'featuredProducts' => $featuredProducts,
        ]);
    }
}
