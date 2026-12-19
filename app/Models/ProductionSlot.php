<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ProductionSlot extends Model
{
    protected $fillable = [
        'slot_start',
        'slot_label',
        'capacity',
        'reserved_capacity',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'slot_start' => 'datetime',
            'capacity' => 'integer',
            'reserved_capacity' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function remainingCapacity(): int
    {
        return max(0, $this->capacity - $this->reserved_capacity);
    }

    public function isBookable(): bool
    {
        return $this->is_active
            && $this->slot_start->isFuture()
            && $this->remainingCapacity() > 0;
    }

    /**
     * @param  Builder<ProductionSlot>  $query
     * @return Builder<ProductionSlot>
     */
    public function scopeUpcomingBookable(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->where('slot_start', '>', now())
            ->whereColumn('reserved_capacity', '<', 'capacity')
            ->orderBy('slot_start');
    }
}
