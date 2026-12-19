<?php

namespace App\Http\Controllers\Admin;

use App\Enums\FulfillmentMode;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $paidRevenueRp = (int) Order::where('payment_status', PaymentStatus::Paid->value)->sum('total_rp');
        $totalOrders = Order::count();
        $awaitingPaymentCount = Order::where('order_status', OrderStatus::AwaitingPayment->value)->count();
        $activeFulfillmentCount = Order::whereIn('order_status', [
            OrderStatus::Confirmed->value,
            OrderStatus::Preparing->value,
            OrderStatus::ReadyForPickup->value,
            OrderStatus::OutForDelivery->value,
        ])->count();
        $reconciliationCount = Order::where('order_status', OrderStatus::NeedsReconciliation->value)->count();

        $popularVariants = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.payment_status', PaymentStatus::Paid->value)
            ->select([
                'order_items.sku_snapshot',
                'order_items.product_name_snapshot',
                'order_items.size_code_snapshot',
                DB::raw('SUM(order_items.quantity) as total_qty'),
                DB::raw('SUM(order_items.line_total_rp) as total_revenue_rp'),
            ])
            ->groupBy('order_items.sku_snapshot', 'order_items.product_name_snapshot', 'order_items.size_code_snapshot')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get()
            ->map(fn ($row) => [
                'sku' => $row->sku_snapshot,
                'product_name' => $row->product_name_snapshot,
                'size_code' => $row->size_code_snapshot,
                'total_qty' => (int) $row->total_qty,
                'total_revenue_rp' => (int) $row->total_revenue_rp,
            ]);

        $lowStockVariants = ProductVariant::with('product')
            ->where('is_active', true)
            ->whereNull('archived_at')
            ->whereHas('product', function ($q): void {
                $q->where('is_active', true)
                    ->whereNull('archived_at')
                    ->where('fulfillment_mode', FulfillmentMode::ReadyStock->value);
            })
            ->whereRaw('(COALESCE(stock_qty, 0) - reserved_qty) <= 3')
            ->orderByRaw('(COALESCE(stock_qty, 0) - reserved_qty) ASC')
            ->take(10)
            ->get()
            ->map(fn (ProductVariant $variant) => [
                'id' => $variant->id,
                'product_id' => $variant->product_id,
                'product_name' => $variant->product->name,
                'size_code' => $variant->size_code,
                'sku' => $variant->sku,
                'stock_qty' => $variant->stock_qty,
                'reserved_qty' => $variant->reserved_qty,
                'available_qty' => $variant->availableQty($variant->product) ?? 0,
            ]);

        return Inertia::render('Admin/Dashboard', [
            'metrics' => [
                'paid_revenue_rp' => $paidRevenueRp,
                'total_orders' => $totalOrders,
                'awaiting_payment_count' => $awaitingPaymentCount,
                'active_fulfillment_count' => $activeFulfillmentCount,
                'reconciliation_count' => $reconciliationCount,
            ],
            'popularVariants' => $popularVariants,
            'lowStockVariants' => $lowStockVariants,
        ]);
    }
}
