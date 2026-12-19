<?php

namespace App\Enums;

enum OrderStatus: string
{
    case AwaitingPayment = 'awaiting_payment';
    case Confirmed = 'confirmed';
    case Preparing = 'preparing';
    case ReadyForPickup = 'ready_for_pickup';
    case OutForDelivery = 'out_for_delivery';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case NeedsReconciliation = 'needs_reconciliation';

    public function label(): string
    {
        return match ($this) {
            self::AwaitingPayment => 'Menunggu Pembayaran',
            self::Confirmed => 'Dikonfirmasi',
            self::Preparing => 'Sedang Disiapkan',
            self::ReadyForPickup => 'Siap Diambil',
            self::OutForDelivery => 'Dalam Pengiriman',
            self::Completed => 'Selesai',
            self::Cancelled => 'Dibatalkan',
            self::NeedsReconciliation => 'Perlu Rekonsiliasi',
        };
    }

    /**
     * @return list<self>
     */
    public function allowedNextStatuses(DeliveryMethod $deliveryMethod): array
    {
        return match ($this) {
            self::AwaitingPayment => [self::Cancelled],
            self::Confirmed => [self::Preparing, self::Cancelled],
            self::Preparing => [
                $deliveryMethod === DeliveryMethod::Pickup ? self::ReadyForPickup : self::OutForDelivery,
                self::Cancelled,
            ],
            self::ReadyForPickup, self::OutForDelivery => [self::Completed],
            self::NeedsReconciliation => [self::Confirmed, self::Cancelled],
            self::Completed, self::Cancelled => [],
        };
    }
}
