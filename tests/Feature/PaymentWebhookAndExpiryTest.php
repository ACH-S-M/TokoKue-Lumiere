<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationState;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Services\PaymentWebhookService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentWebhookAndExpiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_webhook_rejects_invalid_signature_and_processes_valid_paid_idempotently(): void
    {
        $this->seed();

        $variantL = ProductVariant::where('sku', 'BCC-L')->firstOrFail();
        $this->post('/keranjang/items', ['variant_id' => $variantL->id, 'quantity' => 2]);

        $this->post('/checkout', [
            'contact_name' => 'Tari Lestari',
            'contact_phone' => '08123456780',
            'contact_email' => 'tari@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-webhook-1',
        ])->assertRedirect();

        $order = Order::with('latestPayment')->where('checkout_idempotency_key', 'idem-webhook-1')->firstOrFail();
        $payment = $order->latestPayment;

        $body = json_encode([
            'provider' => $payment->provider,
            'event_key' => 'evt-paid-001',
            'external_ref' => $payment->external_ref,
            'status' => 'paid',
            'amount_rp' => $payment->amount_rp,
        ], JSON_THROW_ON_ERROR);

        $this->call('POST', '/payments/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_LUMIERE_SIGNATURE' => 'invalid-signature',
        ], $body)->assertStatus(401);

        $signature = app(PaymentWebhookService::class)->signPayload($body);

        $this->call('POST', '/payments/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_LUMIERE_SIGNATURE' => $signature,
        ], $body)->assertStatus(200)->assertJson(['ok' => true, 'duplicate' => false]);

        $this->assertSame(6, $variantL->fresh()->stock_qty);
        $this->assertSame(0, $variantL->fresh()->reserved_qty);
        $this->assertSame(PaymentStatus::Paid, $order->fresh()->payment_status);
        $this->assertSame(OrderStatus::Confirmed, $order->fresh()->order_status);

        // Duplicate delivery with same event_key must be ignored without deducting stock again.
        $this->call('POST', '/payments/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_LUMIERE_SIGNATURE' => $signature,
        ], $body)->assertStatus(200)->assertJson(['ok' => true, 'duplicate' => true]);

        $this->assertSame(6, $variantL->fresh()->stock_qty);
    }

    public function test_expired_reservations_are_released_once_and_late_payment_triggers_reconciliation_without_oversell(): void
    {
        $this->seed();

        $variantXL = ProductVariant::where('sku', 'BCC-XL')->firstOrFail();
        $variantXL->update(['stock_qty' => 1, 'reserved_qty' => 0]);

        $this->post('/keranjang/items', ['variant_id' => $variantXL->id, 'quantity' => 1]);

        $this->post('/checkout', [
            'contact_name' => 'Andi Wijaya',
            'contact_phone' => '08134445556',
            'contact_email' => 'andi@contoh.com',
            'delivery_method' => 'pickup',
            'checkout_idempotency_key' => 'idem-expiry-1',
        ])->assertRedirect();

        $order = Order::with('latestPayment')->where('checkout_idempotency_key', 'idem-expiry-1')->firstOrFail();
        $order->update(['expires_at' => now()->subMinutes(5)]);

        $this->artisan('lumiere:release-expired-reservations')->assertSuccessful();
        $this->artisan('lumiere:release-expired-reservations')->assertSuccessful();

        $this->assertSame(0, $variantXL->fresh()->reserved_qty);
        $this->assertSame(1, $variantXL->fresh()->stock_qty);
        $this->assertSame(OrderStatus::Cancelled, $order->fresh()->order_status);
        $this->assertSame(PaymentStatus::Expired, $order->fresh()->payment_status);

        $reservation = StockReservation::firstOrFail();
        $this->assertSame(ReservationState::Released, $reservation->state);

        // Another buyer purchases the last item while the first order expired.
        $variantXL->update(['stock_qty' => 0, 'reserved_qty' => 0]);

        $payment = $order->latestPayment;
        $body = json_encode([
            'provider' => $payment->provider,
            'event_key' => 'evt-late-001',
            'external_ref' => $payment->external_ref,
            'status' => 'paid',
            'amount_rp' => $payment->amount_rp,
        ], JSON_THROW_ON_ERROR);
        $signature = app(PaymentWebhookService::class)->signPayload($body);

        $this->call('POST', '/payments/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_LUMIERE_SIGNATURE' => $signature,
        ], $body)->assertStatus(200)->assertJson(['outcome' => 'needs_reconciliation']);

        $this->assertSame(0, $variantXL->fresh()->stock_qty);
        $this->assertSame(OrderStatus::NeedsReconciliation, $order->fresh()->order_status);
        $this->assertSame(PaymentStatus::Paid, $order->fresh()->payment_status);
    }
}
