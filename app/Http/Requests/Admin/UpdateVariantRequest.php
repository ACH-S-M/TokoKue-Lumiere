<?php

namespace App\Http\Requests\Admin;

use App\Enums\FulfillmentMode;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'size_code' => Str::upper(trim((string) $this->input('size_code'))),
            'sku' => Str::upper(trim((string) $this->input('sku'))),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $variant = $this->route('variant');
        $product = $variant?->product;
        $isReadyStock = $product?->fulfillment_mode === FulfillmentMode::ReadyStock;

        return [
            'size_code' => [
                'required',
                'string',
                'max:24',
                Rule::unique('product_variants', 'size_code')
                    ->where('product_id', $variant?->product_id)
                    ->ignore($variant?->id),
            ],
            'size_label' => ['required', 'string', 'max:60'],
            'sku' => ['required', 'string', 'max:64', Rule::unique('product_variants', 'sku')->ignore($variant?->id)],
            'diameter_cm' => ['nullable', 'integer', 'min:1', 'max:200'],
            'serving_label' => ['nullable', 'string', 'max:60'],
            'price_rp' => ['required', 'integer', 'min:1000'],
            'stock_qty' => [$isReadyStock ? 'required' : 'nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ];
    }
}
