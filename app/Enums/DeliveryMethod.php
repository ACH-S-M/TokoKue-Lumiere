<?php

namespace App\Enums;

enum DeliveryMethod: string
{
    case Pickup = 'pickup';
    case Delivery = 'delivery';

    public function label(): string
    {
        return match ($this) {
            self::Pickup => 'Ambil di Toko (Pickup)',
            self::Delivery => 'Pengiriman Kurir Lokal',
        };
    }
}
