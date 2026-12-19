<?php

namespace App\Http\Controllers\Admin;

use App\Enums\FulfillmentMode;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVariantRequest;
use App\Http\Requests\Admin\UpdateVariantRequest;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;

class VariantController extends Controller
{
    public function store(StoreVariantRequest $request, Product $product): RedirectResponse
    {
        $validated = $request->validated();

        $product->variants()->create([
            'size_code' => $validated['size_code'],
            'size_label' => $validated['size_label'],
            'sku' => $validated['sku'],
            'diameter_cm' => $validated['diameter_cm'] ?? null,
            'serving_label' => $validated['serving_label'] ?? null,
            'price_rp' => $validated['price_rp'],
            'stock_qty' => $product->fulfillment_mode === FulfillmentMode::ReadyStock
                ? ($validated['stock_qty'] ?? 0)
                : null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'sort_order' => $validated['sort_order'] ?? ($product->variants()->count() + 1),
        ]);

        return back()->with('success', "Varian ukuran {$validated['size_code']} berhasil ditambahkan.");
    }

    public function update(UpdateVariantRequest $request, ProductVariant $variant): RedirectResponse
    {
        $validated = $request->validated();
        $product = $variant->product;

        $variant->update([
            'size_code' => $validated['size_code'],
            'size_label' => $validated['size_label'],
            'sku' => $validated['sku'],
            'diameter_cm' => $validated['diameter_cm'] ?? null,
            'serving_label' => $validated['serving_label'] ?? null,
            'price_rp' => $validated['price_rp'],
            'stock_qty' => $product->fulfillment_mode === FulfillmentMode::ReadyStock
                ? ($validated['stock_qty'] ?? 0)
                : null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'sort_order' => $validated['sort_order'] ?? $variant->sort_order,
        ]);

        return back()->with('success', "Varian {$variant->size_code} diperbarui.");
    }

    public function archive(ProductVariant $variant): RedirectResponse
    {
        $variant->update([
            'is_active' => false,
            'archived_at' => now(),
        ]);

        return back()->with('success', "Varian {$variant->size_code} diarsipkan.");
    }

    public function restore(ProductVariant $variant): RedirectResponse
    {
        $variant->update([
            'is_active' => true,
            'archived_at' => null,
        ]);

        return back()->with('success', "Varian {$variant->size_code} dipulihkan.");
    }

    public function destroy(ProductVariant $variant): RedirectResponse
    {
        if ($variant->hasOrderHistory()) {
            $variant->update([
                'is_active' => false,
                'archived_at' => now(),
            ]);

            return back()->with('warning', "Varian {$variant->size_code} pernah dipesan sehingga diarsipkan agar histori pesanan tetap utuh.");
        }

        $variant->delete();

        return back()->with('success', "Varian {$variant->size_code} dihapus.");
    }
}
