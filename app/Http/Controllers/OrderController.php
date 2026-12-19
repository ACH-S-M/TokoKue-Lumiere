<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Policies\OrderPolicy;
use App\Services\PaymentWebhookService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly OrderPolicy $orderPolicy,
        private readonly PaymentWebhookService $webhookService,
    ) {}

    public function show(Request $request, Order $order): Response
    {
        $token = $this->resolveToken($request, $order);
        abort_unless($this->orderPolicy->view($request->user(), $order, $token), 403);

        if ($token !== null) {
            $request->session()->put("order_access.{$order->order_number}", $token);
        }

        $order->load(['items', 'latestPayment', 'productionSlot']);

        return Inertia::render('OrderStatus', [
            'order' => [
                'order_number' => $order->order_number,
                'contact_name' => $order->contact_name,
                'contact_phone' => $order->contact_phone,
                'contact_email' => $order->contact_email,
                'delivery_method' => $order->delivery_method->value,
                'delivery_method_label' => $order->delivery_method->label(),
                'delivery_zone' => $order->delivery_zone,
                'address_snapshot' => $order->address_snapshot,
                'requested_slot' => $order->requested_slot,
                'notes' => $order->notes,
                'subtotal_rp' => $order->subtotal_rp,
                'delivery_fee_rp' => $order->delivery_fee_rp,
                'discount_rp' => $order->discount_rp,
                'total_rp' => $order->total_rp,
                'order_status' => $order->order_status->value,
                'order_status_label' => $order->order_status->label(),
                'payment_status' => $order->payment_status->value,
                'payment_status_label' => $order->payment_status->label(),
                'expires_at' => $order->expires_at?->toIso8601String(),
                'created_at' => $order->created_at->toIso8601String(),
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_name_snapshot' => $item->product_name_snapshot,
                    'size_code_snapshot' => $item->size_code_snapshot,
                    'size_label_snapshot' => $item->size_label_snapshot,
                    'sku_snapshot' => $item->sku_snapshot,
                    'unit_price_rp' => $item->unit_price_rp,
                    'quantity' => $item->quantity,
                    'line_total_rp' => $item->line_total_rp,
                    'personalization' => $item->personalization,
                ])->values(),
                'latest_payment' => $order->latestPayment ? [
                    'provider' => $order->latestPayment->provider,
                    'external_ref' => $order->latestPayment->external_ref,
                    'amount_rp' => $order->latestPayment->amount_rp,
                    'payment_status' => $order->latestPayment->payment_status->value,
                    'paid_at' => $order->latestPayment->paid_at?->toIso8601String(),
                ] : null,
                'fulfillment_steps' => $this->buildFulfillmentSteps($order),
            ],
            'accessToken' => $token,
            'isDemoSandbox' => config('lumiere.payment_mode') === 'demo_sandbox',
        ]);
    }

    public function simulateSandboxPayment(Request $request, Order $order): RedirectResponse
    {
        abort_unless(config('lumiere.payment_mode') === 'demo_sandbox', 403);

        $token = $this->resolveToken($request, $order);
        abort_unless($this->orderPolicy->view($request->user(), $order, $token), 403);

        $validated = $request->validate([
            'outcome' => ['required', Rule::in(['paid', 'failed', 'expired'])],
        ]);

        $payment = $order->latestPayment;
        if (! $payment) {
            return back()->with('error', 'Data pembayaran tidak ditemukan.');
        }

        $payload = [
            'provider' => $payment->provider,
            'event_key' => 'sandbox-'.Str::uuid()->toString(),
            'external_ref' => $payment->external_ref,
            'status' => $validated['outcome'],
            'amount_rp' => $payment->amount_rp,
        ];

        $rawBody = json_encode($payload, JSON_THROW_ON_ERROR);
        $signature = $this->webhookService->signPayload($rawBody);
        abort_unless($this->webhookService->verifySignature($rawBody, $signature), 401);

        $result = $this->webhookService->processEvent(
            $payload['provider'],
            $payload['event_key'],
            $payload['external_ref'],
            $payload['status'],
            (int) $payload['amount_rp'],
            $payload,
        );

        $message = match ($result['outcome']) {
            'paid_confirmed', 'paid_late_fulfilled' => 'Pembayaran sandbox berhasil diverifikasi melalui webhook.',
            'needs_reconciliation' => 'Pembayaran diterima setelah batas waktu; pesanan masuk antrean rekonsiliasi admin.',
            'released_cancelled' => 'Simulasi pembayaran gagal/kedaluwarsa berhasil dan reservasi stok dilepas.',
            default => 'Status pembayaran telah diperbarui.',
        };

        return back()->with('success', $message);
    }

    private function resolveToken(Request $request, Order $order): ?string
    {
        $queryToken = $request->query('token') ?? $request->input('token');
        if (is_string($queryToken) && $queryToken !== '') {
            return $queryToken;
        }

        if ($request->user()) {
            return null;
        }

        $sessionToken = $request->session()->get("order_access.{$order->order_number}");

        return is_string($sessionToken) && $sessionToken !== '' ? $sessionToken : null;
    }

    /**
     * @return list<array{key: string, label: string, reached: bool, current: bool}>
     */
    private function buildFulfillmentSteps(Order $order): array
    {
        if (in_array($order->order_status, [OrderStatus::Cancelled, OrderStatus::NeedsReconciliation], true)) {
            return [
                [
                    'key' => $order->order_status->value,
                    'label' => $order->order_status->label(),
                    'reached' => true,
                    'current' => true,
                ],
            ];
        }

        $dispatchStep = $order->delivery_method->value === 'pickup'
            ? OrderStatus::ReadyForPickup
            : OrderStatus::OutForDelivery;

        $sequence = [
            OrderStatus::AwaitingPayment,
            OrderStatus::Confirmed,
            OrderStatus::Preparing,
            $dispatchStep,
            OrderStatus::Completed,
        ];

        $currentIndex = array_search($order->order_status, $sequence, true);

        $steps = [];
        foreach ($sequence as $index => $status) {
            $steps[] = [
                'key' => $status->value,
                'label' => $status->label(),
                'reached' => $currentIndex !== false && $index <= $currentIndex,
                'current' => $currentIndex === $index,
            ];
        }

        return $steps;
    }
}
