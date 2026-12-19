<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id',
        'variant_id',
        'product_name_snapshot',
        'size_code_snapshot',
        'size_label_snapshot',
        'sku_snapshot',
        'unit_price_rp',
        'quantity',
        'line_total_rp',
        'personalization',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'unit_price_rp' => 'integer',
            'quantity' => 'integer',
            'line_total_rp' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Order, $this>
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * @return BelongsTo<ProductVariant, $this>
     */
    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id');
    }

    /**
     * @return HasOne<StockReservation, $this>
     */
    public function reservation(): HasOne
    {
        return $this->hasOne(StockReservation::class);
    }
}
