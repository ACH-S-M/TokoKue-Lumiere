<?php

namespace App\Http\Controllers;

use App\Exceptions\InsufficientStockException;
use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
    ) {}

    public function index(Request $request): Response
    {
        $cart = $this->cartService->resolveCart($request, false);

        return Inertia::render('Cart', [
            'cart' => $this->cartService->inspect($cart),
        ]);
    }

    public function store(AddCartItemRequest $request): RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, true);
        $validated = $request->validated();

        try {
            $this->cartService->addItem(
                $cart,
                (int) $validated['variant_id'],
                (int) $validated['quantity'],
                $validated['personalization'] ?? null,
            );
        } catch (InsufficientStockException $e) {
            return back()->withErrors(['variant_id' => $e->getMessage()]);
        }

        return back()->with('success', 'Kue berhasil ditambahkan ke keranjang.');
    }

    public function update(UpdateCartItemRequest $request, CartItem $item): RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, false);
        if (! $cart) {
            return redirect()->route('cart.index');
        }

        try {
            $this->cartService->updateItemQuantity($cart, $item, (int) $request->validated('quantity'));
        } catch (InsufficientStockException $e) {
            return back()->withErrors(['quantity' => $e->getMessage()]);
        }

        return back()->with('success', 'Jumlah pesanan diperbarui.');
    }

    public function destroy(Request $request, CartItem $item): RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, false);
        if (! $cart) {
            return redirect()->route('cart.index');
        }

        $this->cartService->removeItem($cart, $item);

        return back()->with('success', 'Item dihapus dari keranjang.');
    }

    public function confirmPrices(Request $request): RedirectResponse
    {
        $cart = $this->cartService->resolveCart($request, false);
        if ($cart) {
            $this->cartService->confirmPriceChanges($cart);
        }

        return back()->with('success', 'Harga terbaru telah dikonfirmasi.');
    }
}
