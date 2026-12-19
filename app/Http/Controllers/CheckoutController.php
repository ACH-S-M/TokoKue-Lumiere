<?php

namespace App\Http\Controllers;

use App\Exceptions\InsufficientStockException;
use App\Exceptions\PriceChangedException;
use App\Http\Requests\CheckoutRequest;
use App\Models\ProductionSlot;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly CheckoutService $checkoutService,
    ) {}

    public function show(Request $request): Response|RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, false);
        $summary = $this->cartService->inspect($cart);

        if (empty($summary['items'])) {
            return redirect()->route('cart.index')->with('warning', 'Keranjang Anda masih kosong.');
        }

        $slots = ProductionSlot::upcomingBookable()
            ->take(10)
            ->get()
            ->map(fn (ProductionSlot $slot) => [
                'id' => $slot->id,
                'slot_label' => $slot->slot_label,
                'remaining_capacity' => $slot->remainingCapacity(),
            ]);

        return Inertia::render('Checkout', [
            'cart' => $summary,
            'productionSlots' => $slots,
            'idempotencyKey' => Str::uuid()->toString(),
        ]);
    }

    public function store(CheckoutRequest $request): RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, false);
        if (! $cart) {
            return redirect()->route('cart.index')->with('error', 'Keranjang Anda tidak ditemukan.');
        }

        try {
            $result = $this->checkoutService->placeOrder($cart, $request->validated(), $request->user());
        } catch (PriceChangedException $e) {
            return back()
                ->withErrors(['price_confirmation' => $e->getMessage()])
                ->with('warning', $e->getMessage());
        } catch (InsufficientStockException $e) {
            return back()->withErrors(['checkout' => $e->getMessage()]);
        }

        $order = $result['order'];
        $token = $result['access_token']
            ?? $request->session()->get("order_access.{$order->order_number}");

        if ($token) {
            $request->session()->put("order_access.{$order->order_number}", $token);
        }

        $routeParams = ['order' => $order->order_number];
        if ($token) {
            $routeParams['token'] = $token;
        }

        return redirect()
            ->route('orders.show', $routeParams)
            ->with('success', 'Pesanan berhasil dibuat. Silakan selesaikan pembayaran sebelum batas waktu.');
    }
}
