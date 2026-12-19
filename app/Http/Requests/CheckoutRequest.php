<?php

namespace App\Http\Requests;

use App\Enums\DeliveryMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $zoneKeys = array_keys(config('lumiere.delivery_zones', []));

        return [
            'contact_name' => ['required', 'string', 'min:2', 'max:120'],
            'contact_phone' => ['required', 'string', 'min:8', 'max:40'],
            'contact_email' => ['required', 'email', 'max:160'],
            'delivery_method' => ['required', Rule::enum(DeliveryMethod::class)],
            'delivery_zone' => [
                'nullable',
                'required_if:delivery_method,delivery',
                Rule::in($zoneKeys),
            ],
            'address' => [
                'nullable',
                'required_if:delivery_method,delivery',
                'string',
                'min:10',
                'max:500',
            ],
            'production_slot_id' => ['nullable', 'integer', 'exists:production_slots,id'],
            'requested_slot' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:500'],
            'checkout_idempotency_key' => ['required', 'string', 'min:8', 'max:100'],
            'price_confirmation_hash' => ['nullable', 'string', 'max:64'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'delivery_zone.required_if' => 'Pilih zona pengiriman untuk pesanan delivery.',
            'address.required_if' => 'Alamat lengkap wajib diisi untuk pengiriman kurir.',
            'address.min' => 'Mohon lengkapi alamat pengiriman minimal 10 karakter.',
        ];
    }
}
