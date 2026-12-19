<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = Order::with(['items', 'latestPayment'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(10)
            ->through(fn (Order $order) => [
                'order_number' => $order->order_number,
                'created_at' => $order->created_at->toIso8601String(),
                'total_rp' => $order->total_rp,
                'item_count' => $order->items->sum('quantity'),
                'order_status' => $order->order_status->value,
                'order_status_label' => $order->order_status->label(),
                'payment_status' => $order->payment_status->value,
                'payment_status_label' => $order->payment_status->label(),
                'delivery_method_label' => $order->delivery_method->label(),
            ]);

        return Inertia::render('Account/Orders', [
            'orders' => $orders,
        ]);
    }
}
