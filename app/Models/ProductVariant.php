<?php

namespace App\Models;

use App\Enums\FulfillmentMode;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id',
        'size_code',
        'size_label',
        'sku',
        'diameter_cm',
        'serving_label',
        'price_rp',
        'stock_qty',
        'reserved_qty',
        'is_active',
        'archived_at',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'diameter_cm' => 'integer',
            'price_rp' => 'integer',
            'stock_qty' => 'integer',
            'reserved_qty' => 'integer',
            'is_active' => 'boolean',
            'archived_at' => 'datetime',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * @return HasMany<CartItem, $this>
     */
    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class, 'variant_id');
    }

    /**
     * @return HasMany<OrderItem, $this>
     */
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'variant_id');
    }

    public function availableQty(?Product $product = null): ?int
    {
        $owner = $product ?? $this->product;

        if ($owner && $owner->fulfillment_mode === FulfillmentMode::MadeToOrder) {
            return null;
        }

        if ($this->stock_qty === null) {
            return 0;
        }

        return max(0, $this->stock_qty - $this->reserved_qty);
    }

    public function isOrderable(?Product $product = null): bool
    {
        $owner = $product ?? $this->product;

        if (! $this->is_active || $this->archived_at !== null) {
            return false;
        }

        if (! $owner || ! $owner->is_active || $owner->archived_at !== null) {
            return false;
        }

        if ($owner->fulfillment_mode === FulfillmentMode::MadeToOrder) {
            return true;
        }

        return ($this->availableQty($owner) ?? 0) > 0;
    }

    public function hasOrderHistory(): bool
    {
        return $this->orderItems()->exists();
    }
}
