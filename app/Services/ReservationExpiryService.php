<?php

namespace App\Services;

use App\Enums\FulfillmentMode;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationState;
use App\Models\Order;
use App\Models\ProductionSlot;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use Illuminate\Support\Facades\DB;

class ReservationExpiryService
{
    public function releaseOrderReservations(Order $order): int
    {
        return DB::transaction(function () use ($order): int {
            $lockedOrder = Order::with('items.variant.product')->lockForUpdate()->find($order->id);
            if (! $lockedOrder) {
                return 0;
            }

            $reservations = StockReservation::whereIn(
                'order_item_id',
                $lockedOrder->items->pluck('id'),
            )
                ->where('state', ReservationState::Reserved->value)
                ->orderBy('variant_id')
                ->lockForUpdate()
                ->get();

            $releasedCount = 0;

            foreach ($reservations as $reservation) {
                $variant = ProductVariant::lockForUpdate()->find($reservation->variant_id);
                if ($variant) {
                    $variant->update([
                        'reserved_qty' => max(0, $variant->reserved_qty - $reservation->quantity),
                    ]);
                }

                $reservation->update([
                    'state' => ReservationState::Released,
                    'released_at' => now(),
                ]);

                $releasedCount++;
            }

            // Release made-to-order slot capacity once when transitioning to a terminal unpaid state.
            if ($lockedOrder->production_slot_id !== null && $lockedOrder->order_status === OrderStatus::Cancelled) {
                $mtoQty = $lockedOrder->items
                    ->filter(fn ($item) => $item->variant?->product?->fulfillment_mode === FulfillmentMode::MadeToOrder)
                    ->sum('quantity');

                if ($mtoQty > 0) {
                    $slot = ProductionSlot::lockForUpdate()->find($lockedOrder->production_slot_id);
                    if ($slot) {
                        $slot->update([
                            'reserved_capacity' => max(0, $slot->reserved_capacity - $mtoQty),
                        ]);
                    }
                }
            }

            return $releasedCount;
        });
    }

    public function releaseExpiredOrders(): int
    {
        $expiredIds = Order::where('payment_status', PaymentStatus::Pending->value)
            ->where('order_status', OrderStatus::AwaitingPayment->value)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->pluck('id');

        $count = 0;

        foreach ($expiredIds as $orderId) {
            DB::transaction(function () use ($orderId, &$count): void {
                $order = Order::with('payments')->lockForUpdate()->find($orderId);

                if (
                    ! $order
                    || $order->payment_status !== PaymentStatus::Pending
                    || $order->order_status !== OrderStatus::AwaitingPayment
                    || $order->expires_at === null
                    || $order->expires_at->isFuture()
                ) {
                    return;
                }

                $order->update([
                    'payment_status' => PaymentStatus::Expired,
                    'order_status' => OrderStatus::Cancelled,
                ]);

                foreach ($order->payments->where('payment_status', PaymentStatus::Pending) as $payment) {
                    $payment->update(['payment_status' => PaymentStatus::Expired]);
                }

                $this->releaseOrderReservations($order);
                $count++;
            });
        }

        return $count;
    }
}
