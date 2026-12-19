<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = $request->query('category_id');
        $status = (string) $request->query('status', 'active');

        $query = Product::with(['category', 'primaryImage', 'variants']);

        if ($search !== '') {
            $query->where('name', 'like', "%{$search}%");
        }

        if ($categoryId) {
            $query->where('category_id', $categoryId);
        }

        match ($status) {
            'archived' => $query->whereNotNull('archived_at'),
            'all' => null,
            default => $query->whereNull('archived_at'),
        };

        $products = $query->orderByDesc('id')->paginate(15)->withQueryString()->through(fn (Product $product) => [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'category_name' => $product->category?->name ?? '-',
            'image_url' => $product->primaryImage?->url() ?? '/images/demo/belgian-chocolate-main.png',
            'fulfillment_mode' => $product->fulfillment_mode->value,
            'is_featured' => $product->is_featured,
            'is_active' => $product->is_active,
            'archived_at' => $product->archived_at?->toIso8601String(),
            'variants_count' => $product->variants->whereNull('archived_at')->count(),
            'starting_price_rp' => $product->startingPriceRp(),
        ]);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId ? (string) $categoryId : '',
                'status' => in_array($status, ['active', 'archived', 'all'], true) ? $status : 'active',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Products/Form', [
            'product' => null,
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $product = Product::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'description' => $validated['description'],
            'allergen_info' => $validated['allergen_info'] ?? null,
            'fulfillment_mode' => $validated['fulfillment_mode'],
            'lead_time_hours' => $validated['lead_time_hours'] ?? 0,
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $this->storeUploadedImages($request, $product, true);

        return redirect()
            ->route('admin.products.edit', $product)
            ->with('success', 'Produk disimpan. Tambahkan minimal satu varian ukuran agar tampil di katalog.');
    }

    public function edit(Product $product): Response
    {
        $product->load(['category', 'images', 'variants']);

        return Inertia::render('Admin/Products/Form', [
            'product' => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description,
                'allergen_info' => $product->allergen_info ?? '',
                'fulfillment_mode' => $product->fulfillment_mode->value,
                'lead_time_hours' => $product->lead_time_hours,
                'is_featured' => $product->is_featured,
                'is_active' => $product->is_active,
                'archived_at' => $product->archived_at?->toIso8601String(),
                'images' => $product->images->map(fn (ProductImage $img) => [
                    'id' => $img->id,
                    'url' => $img->url(),
                    'alt_text' => $img->alt_text,
                    'is_primary' => $img->is_primary,
                ])->values(),
                'variants' => $product->variants->map(fn (ProductVariant $variant) => [
                    'id' => $variant->id,
                    'size_code' => $variant->size_code,
                    'size_label' => $variant->size_label,
                    'sku' => $variant->sku,
                    'diameter_cm' => $variant->diameter_cm,
                    'serving_label' => $variant->serving_label,
                    'price_rp' => $variant->price_rp,
                    'stock_qty' => $variant->stock_qty,
                    'reserved_qty' => $variant->reserved_qty,
                    'is_active' => $variant->is_active,
                    'archived_at' => $variant->archived_at?->toIso8601String(),
                    'sort_order' => $variant->sort_order,
                    'has_order_history' => $variant->hasOrderHistory(),
                ])->values(),
            ],
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $validated = $request->validated();

        $product->update([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'description' => $validated['description'],
            'allergen_info' => $validated['allergen_info'] ?? null,
            'fulfillment_mode' => $validated['fulfillment_mode'],
            'lead_time_hours' => $validated['lead_time_hours'] ?? 0,
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        if (! empty($validated['primary_image_id'])) {
            $product->images()->update(['is_primary' => false]);
            $product->images()->where('id', $validated['primary_image_id'])->update(['is_primary' => true]);
        }

        $hasPrimary = $product->images()->where('is_primary', true)->exists();
        $this->storeUploadedImages($request, $product, ! $hasPrimary);

        return back()->with('success', 'Detail produk berhasil diperbarui.');
    }

    public function archive(Product $product): RedirectResponse
    {
        $product->update([
            'is_active' => false,
            'archived_at' => now(),
        ]);

        return back()->with('success', 'Produk diarsipkan. Histori pesanan lama tetap terjaga.');
    }

    public function restore(Product $product): RedirectResponse
    {
        $product->update([
            'is_active' => true,
            'archived_at' => null,
        ]);

        return back()->with('success', 'Produk dipulihkan dari arsip.');
    }

    public function destroyImage(Product $product, ProductImage $image): RedirectResponse
    {
        if ((int) $image->product_id !== (int) $product->id) {
            abort(404);
        }

        if (! str_starts_with($image->image_path, '/images/')) {
            Storage::disk('public')->delete($image->image_path);
        }

        $wasPrimary = $image->is_primary;
        $image->delete();

        if ($wasPrimary) {
            $next = $product->images()->first();
            $next?->update(['is_primary' => true]);
        }

        return back()->with('success', 'Foto produk dihapus.');
    }

    private function storeUploadedImages(Request $request, Product $product, bool $makeFirstPrimary): void
    {
        if (! $request->hasFile('images')) {
            return;
        }

        $nextOrder = (int) $product->images()->max('sort_order') + 1;

        foreach ($request->file('images') as $index => $file) {
            $path = $file->store('products', 'public');
            ProductImage::create([
                'product_id' => $product->id,
                'image_path' => $path,
                'alt_text' => $product->name,
                'sort_order' => $nextOrder + $index,
                'is_primary' => $makeFirstPrimary && $index === 0,
            ]);
        }
    }
}
