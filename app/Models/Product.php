<?php

namespace App\Models;

use App\Enums\FulfillmentMode;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'description',
        'allergen_info',
        'fulfillment_mode',
        'lead_time_hours',
        'is_featured',
        'is_active',
        'archived_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'fulfillment_mode' => FulfillmentMode::class,
            'lead_time_hours' => 'integer',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return HasMany<ProductImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasOne<ProductImage, $this>
     */
    public function primaryImage(): HasOne
    {
        return $this->hasOne(ProductImage::class)->orderByDesc('is_primary')->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasMany<ProductVariant, $this>
     */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasMany<ProductVariant, $this>
     */
    public function activeVariants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)
            ->where('is_active', true)
            ->whereNull('archived_at')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public function scopeStorefrontVisible(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->whereNull('archived_at')
            ->whereHas('category', fn (Builder $q) => $q->where('is_active', true))
            ->whereHas('activeVariants');
    }

    public function startingPriceRp(): ?int
    {
        $variants = $this->relationLoaded('activeVariants')
            ? $this->activeVariants
            : $this->activeVariants()->get();

        $orderable = $variants->filter(fn (ProductVariant $variant) => $variant->isOrderable($this));

        if ($orderable->isEmpty()) {
            $min = $variants->min('price_rp');

            return $min !== null ? (int) $min : null;
        }

        return (int) $orderable->min('price_rp');
    }

    public function hasAvailableVariant(): bool
    {
        $variants = $this->relationLoaded('activeVariants')
            ? $this->activeVariants
            : $this->activeVariants()->get();

        return $variants->contains(fn (ProductVariant $variant) => $variant->isOrderable($this));
    }

    public function hasOrderHistory(): bool
    {
        return OrderItem::whereIn('variant_id', $this->variants()->select('id'))->exists();
    }
}
