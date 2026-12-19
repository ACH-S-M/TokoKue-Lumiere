<?php

namespace App\Enums;

enum FulfillmentMode: string
{
    case ReadyStock = 'ready_stock';
    case MadeToOrder = 'made_to_order';

    public function label(): string
    {
        return match ($this) {
            self::ReadyStock => 'Ready Stock',
            self::MadeToOrder => 'Made to Order',
        };
    }
}
