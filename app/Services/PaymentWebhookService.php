<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationState;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentEvent;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class PaymentWebhookService
{
    public function __construct(
        private readonly ReservationExpiryService $expiryService,
    ) {}

    public function signPayload(string $rawBody): string
    {
        return hash_hmac('sha256', $rawBody, (string) config('lumiere.payment_webhook_secret'));
    }

    public function verifySignature(string $rawBody, ?string $signature): bool
    {
        if (! is_string($signature) || $signature === '') {
            return false;
        }

        return hash_equals($this->signPayload($rawBody), $signature);
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{duplicate: bool, order: Order|null, outcome: string}
     */
    public function processEvent(
        string $provider,
        string $eventKey,
        string $externalRef,
        string $status,
        int $amountRp,
        array $payload = [],
    ): array {
        return DB::transaction(function () use ($provider, $eventKey, $externalRef, $status, $amountRp, $payload): array {
            try {
                $event = PaymentEvent::create([
                    'provider' => $provider,
                    'external_event_key' => $eventKey,
                    'payload' => $payload,
                    'received_at' => now(),
                ]);
            } catch (UniqueConstraintViolationException) {
                return [
                    'duplicate' => true,
                    'order' => null,
                    'outcome' => 'duplicate_ignored',
                ];
            }

            $payment = Payment::where('external_ref', $externalRef)->lockForUpdate()->first();
            if (! $payment) {
                throw new RuntimeException('Referensi pembayaran tidak ditemukan.');
            }

            $order = Order::with('items')->lockForUpdate()->findOrFail($payment->order_id);
            $event->update(['order_id' => $order->id]);

            if ((int) $payment->amount_rp !== $amountRp) {
                throw new RuntimeException('Nominal pembayaran tidak sesuai tagihan pesanan.');
            }

            $outcome = match ($status) {
                'paid' => $this->handlePaid($order, $payment),
                'failed' => $this->handleFailure($order, $payment, PaymentStatus::Failed),
                'expired' => $this->handleFailure($order, $payment, PaymentStatus::Expired),
                default => throw new RuntimeException('Status webhook tidak dikenal.'),
            };

            $event->update(['processed_at' => now()]);

            return [
                'duplicate' => false,
                'order' => $order->fresh(['items', 'latestPayment']),
                'outcome' => $outcome,
            ];
        });
    }

    private function handlePaid(Order $order, Payment $payment): string
    {
        if ($payment->payment_status === PaymentStatus::Paid) {
            return 'already_paid';
        }

        $reservations = StockReservation::whereIn('order_item_id', $order->items->pluck('id'))
            ->orderBy('variant_id')
            ->lockForUpdate()
            ->get();

        if ($reservations->isEmpty()) {
            $payment->update([
                'payment_status' => PaymentStatus::Paid,
                'paid_at' => now(),
            ]);
            $order->update([
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Confirmed,
            ]);

            return 'paid_confirmed';
        }

        $allReserved = $reservations->every(fn (StockReservation $r) => $r->state === ReservationState::Reserved);

        if ($allReserved) {
            foreach ($reservations as $reservation) {
                $variant = ProductVariant::lockForUpdate()->findOrFail($reservation->variant_id);
                $variant->update([
                    'stock_qty' => max(0, ($variant->stock_qty ?? 0) - $reservation->quantity),
                    'reserved_qty' => max(0, $variant->reserved_qty - $reservation->quantity),
                ]);
                $reservation->update(['state' => ReservationState::Consumed]);
            }

            $payment->update([
                'payment_status' => PaymentStatus::Paid,
                'paid_at' => now(),
            ]);
            $order->update([
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Confirmed,
            ]);

            return 'paid_confirmed';
        }

        // Late payment after expiry: only consume free stock if every item still has enough available stock.
        $variants = ProductVariant::whereIn('id', $reservations->pluck('variant_id')->unique()->sort()->values())
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        $neededByVariant = [];
        foreach ($reservations as $reservation) {
            $neededByVariant[$reservation->variant_id] = ($neededByVariant[$reservation->variant_id] ?? 0) + $reservation->quantity;
        }

        $canFulfillFromFreeStock = true;
        foreach ($neededByVariant as $variantId => $qty) {
            $variant = $variants->get($variantId);
            if (! $variant || (($variant->stock_qty ?? 0) - $variant->reserved_qty) < $qty) {
                $canFulfillFromFreeStock = false;
                break;
            }
        }

        if ($canFulfillFromFreeStock) {
            foreach ($reservations as $reservation) {
                $variant = $variants->get($reservation->variant_id);
                $variant->update([
                    'stock_qty' => max(0, ($variant->stock_qty ?? 0) - $reservation->quantity),
                ]);
                $reservation->update(['state' => ReservationState::Consumed]);
            }

            $payment->update([
                'payment_status' => PaymentStatus::Paid,
                'paid_at' => now(),
            ]);
            $order->update([
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Confirmed,
            ]);

            return 'paid_late_fulfilled';
        }

        $payment->update([
            'payment_status' => PaymentStatus::Paid,
            'paid_at' => now(),
        ]);
        $order->update([
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::NeedsReconciliation,
        ]);

        Log::warning('Late payment received without sufficient stock; order flagged for reconciliation.', [
            'order_number' => $order->order_number,
        ]);

        return 'needs_reconciliation';
    }

    private function handleFailure(Order $order, Payment $payment, PaymentStatus $targetStatus): string
    {
        if ($payment->payment_status !== PaymentStatus::Pending) {
            return 'ignored_non_pending';
        }

        $payment->update(['payment_status' => $targetStatus]);
        $order->update([
            'payment_status' => $targetStatus,
            'order_status' => OrderStatus::Cancelled,
        ]);

        $this->expiryService->releaseOrderReservations($order);

        return 'released_cancelled';
    }
}
