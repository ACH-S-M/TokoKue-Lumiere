<?php

namespace App\Models;

use App\Enums\DeliveryMethod;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'user_id',
        'access_token_hash',
        'checkout_idempotency_key',
        'contact_name',
        'contact_phone',
        'contact_email',
        'delivery_method',
        'delivery_zone',
        'address_snapshot',
        'requested_slot',
        'production_slot_id',
        'notes',
        'subtotal_rp',
        'delivery_fee_rp',
        'discount_rp',
        'total_rp',
        'order_status',
        'payment_status',
        'expires_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'delivery_method' => DeliveryMethod::class,
            'order_status' => OrderStatus::class,
            'payment_status' => PaymentStatus::class,
            'subtotal_rp' => 'integer',
            'delivery_fee_rp' => 'integer',
            'discount_rp' => 'integer',
            'total_rp' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<ProductionSlot, $this>
     */
    public function productionSlot(): BelongsTo
    {
        return $this->belongsTo(ProductionSlot::class);
    }

    /**
     * @return HasMany<OrderItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class)->orderBy('id');
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->orderByDesc('id');
    }

    /**
     * @return HasOne<Payment, $this>
     */
    public function latestPayment(): HasOne
    {
        return $this->hasOne(Payment::class)->latestOfMany();
    }

    /**
     * @return HasMany<PaymentEvent, $this>
     */
    public function paymentEvents(): HasMany
    {
        return $this->hasMany(PaymentEvent::class)->orderByDesc('id');
    }
}
