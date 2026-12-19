<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $categorySlug = trim((string) $request->query('category', ''));
        $sort = (string) $request->query('sort', 'recommended');
        $availableOnly = $request->boolean('available');

        $orderableMinSubquery = ProductVariant::query()
            ->selectRaw('MIN(price_rp)')
            ->whereColumn('product_variants.product_id', 'products.id')
            ->where('product_variants.is_active', true)
            ->whereNull('product_variants.archived_at')
            ->where(function (Builder $q): void {
                $q->where('products.fulfillment_mode', 'made_to_order')
                    ->orWhereRaw('(COALESCE(product_variants.stock_qty, 0) - product_variants.reserved_qty) > 0');
            });

        $activeMinSubquery = ProductVariant::query()
            ->selectRaw('MIN(price_rp)')
            ->whereColumn('product_variants.product_id', 'products.id')
            ->where('product_variants.is_active', true)
            ->whereNull('product_variants.archived_at');

        $query = Product::storefrontVisible()
            ->with(['category', 'primaryImage', 'activeVariants'])
            ->select('products.*')
            ->selectSub($orderableMinSubquery, 'orderable_min_price_rp')
            ->selectSub($activeMinSubquery, 'active_min_price_rp');

        if ($search !== '') {
            $query->where(function (Builder $q) use ($search): void {
                $q->where('products.name', 'like', "%{$search}%")
                    ->orWhere('products.description', 'like', "%{$search}%");
            });
        }

        if ($categorySlug !== '') {
            $query->whereHas('category', fn (Builder $q) => $q->where('slug', $categorySlug));
        }

        if ($availableOnly) {
            $query->where(function (Builder $q): void {
                $q->where('products.fulfillment_mode', 'made_to_order')
                    ->orWhereHas('activeVariants', function (Builder $vq): void {
                        $vq->whereRaw('(COALESCE(stock_qty, 0) - reserved_qty) > 0');
                    });
            });
        }

        match ($sort) {
            'price_asc' => $query->orderByRaw('COALESCE(orderable_min_price_rp, active_min_price_rp) ASC')->orderBy('products.id'),
            'price_desc' => $query->orderByRaw('COALESCE(orderable_min_price_rp, active_min_price_rp) DESC')->orderBy('products.id'),
            default => $query->orderByDesc('products.is_featured')->orderBy('products.id'),
        };

        $products = $query->paginate(12)->withQueryString()->through(fn (Product $product) => [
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

        $categories = Category::active()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Catalog', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
                'sort' => in_array($sort, ['recommended', 'price_asc', 'price_desc'], true) ? $sort : 'recommended',
                'available' => $availableOnly,
            ],
        ]);
    }
}
