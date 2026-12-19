<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Services\ReservationExpiryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly ReservationExpiryService $expiryService,
    ) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $orderStatus = trim((string) $request->query('order_status', ''));
        $paymentStatus = trim((string) $request->query('payment_status', ''));

        $query = Order::with('items');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('contact_name', 'like', "%{$search}%")
                    ->orWhere('contact_email', 'like', "%{$search}%");
            });
        }

        if ($orderStatus !== '') {
            $query->where('order_status', $orderStatus);
        }

        if ($paymentStatus !== '') {
            $query->where('payment_status', $paymentStatus);
        }

        $orders = $query->orderByDesc('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Order $order) => [
                'order_number' => $order->order_number,
                'contact_name' => $order->contact_name,
                'delivery_method_label' => $order->delivery_method->label(),
                'item_count' => $order->items->sum('quantity'),
                'total_rp' => $order->total_rp,
                'order_status' => $order->order_status->value,
                'order_status_label' => $order->order_status->label(),
                'payment_status' => $order->payment_status->value,
                'payment_status_label' => $order->payment_status->label(),
                'created_at' => $order->created_at->toIso8601String(),
            ]);

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'order_status' => $orderStatus,
                'payment_status' => $paymentStatus,
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['items', 'latestPayment', 'paymentEvents']);

        $allowedNext = array_map(
            fn (OrderStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            $order->order_status->allowedNextStatuses($order->delivery_method),
        );

        return Inertia::render('Admin/Orders/Show', [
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
                'total_rp' => $order->total_rp,
                'order_status' => $order->order_status->value,
                'order_status_label' => $order->order_status->label(),
                'payment_status' => $order->payment_status->value,
                'payment_status_label' => $order->payment_status->label(),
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
                'payment_events' => $order->paymentEvents->map(fn ($ev) => [
                    'id' => $ev->id,
                    'provider' => $ev->provider,
                    'external_event_key' => $ev->external_event_key,
                    'received_at' => $ev->received_at?->toIso8601String(),
                    'processed_at' => $ev->processed_at?->toIso8601String(),
                ])->values(),
                'allowed_next_statuses' => $allowedNext,
            ],
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        $target = OrderStatus::from((string) $request->validated('order_status'));
        $allowed = $order->order_status->allowedNextStatuses($order->delivery_method);

        if (! in_array($target, $allowed, true)) {
            return back()->withErrors([
                'order_status' => "Transisi dari {$order->order_status->label()} ke {$target->label()} tidak diizinkan.",
            ]);
        }

        $order->update(['order_status' => $target]);

        if ($target === OrderStatus::Cancelled) {
            $this->expiryService->releaseOrderReservations($order);
        }

        return back()->with('success', "Status pesanan diubah menjadi {$target->label()}.");
    }
}
