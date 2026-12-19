<?php

use App\Http\Controllers\AccountOrderController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\VariantController as AdminVariantController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PaymentWebhookController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SeoController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/katalog', [CatalogController::class, 'index'])->name('catalog.index');
Route::get('/produk/{slug}', [ProductController::class, 'show'])->name('products.show');
Route::get('/tentang', [PageController::class, 'about'])->name('about');
Route::get('/kontak', [PageController::class, 'contact'])->name('contact');
Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])->name('sitemap');

Route::get('/keranjang', [CartController::class, 'index'])->name('cart.index');
Route::post('/keranjang/items', [CartController::class, 'store'])->name('cart.items.store');
Route::patch('/keranjang/items/{item}', [CartController::class, 'update'])->name('cart.items.update');
Route::delete('/keranjang/items/{item}', [CartController::class, 'destroy'])->name('cart.items.destroy');
Route::post('/keranjang/konfirmasi-harga', [CartController::class, 'confirmPrices'])->name('cart.confirm-prices');

Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout.show');
Route::post('/checkout', [CheckoutController::class, 'store'])
    ->middleware('throttle:15,1')
    ->name('checkout.store');

Route::get('/pesanan/{order:order_number}', [OrderController::class, 'show'])->name('orders.show');
Route::post('/pesanan/{order:order_number}/sandbox-payment', [OrderController::class, 'simulateSandboxPayment'])
    ->name('orders.sandbox-payment');

Route::post('/payments/webhook', [PaymentWebhookController::class, 'handle'])->name('payments.webhook');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
});

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

Route::get('/akun/pesanan', [AccountOrderController::class, 'index'])
    ->middleware('auth')
    ->name('account.orders');

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function (): void {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::get('/kategori', [AdminCategoryController::class, 'index'])->name('categories.index');
        Route::post('/kategori', [AdminCategoryController::class, 'store'])->name('categories.store');
        Route::patch('/kategori/{category}', [AdminCategoryController::class, 'update'])->name('categories.update');
        Route::delete('/kategori/{category}', [AdminCategoryController::class, 'destroy'])->name('categories.destroy');

        Route::get('/produk', [AdminProductController::class, 'index'])->name('products.index');
        Route::get('/produk/buat', [AdminProductController::class, 'create'])->name('products.create');
        Route::post('/produk', [AdminProductController::class, 'store'])->name('products.store');
        Route::get('/produk/{product}/edit', [AdminProductController::class, 'edit'])->name('products.edit');
        Route::patch('/produk/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::post('/produk/{product}/arsip', [AdminProductController::class, 'archive'])->name('products.archive');
        Route::post('/produk/{product}/pulihkan', [AdminProductController::class, 'restore'])->name('products.restore');
        Route::delete('/produk/{product}/gambar/{image}', [AdminProductController::class, 'destroyImage'])->name('products.images.destroy');

        Route::post('/produk/{product}/varian', [AdminVariantController::class, 'store'])->name('variants.store');
        Route::patch('/varian/{variant}', [AdminVariantController::class, 'update'])->name('variants.update');
        Route::post('/varian/{variant}/arsip', [AdminVariantController::class, 'archive'])->name('variants.archive');
        Route::post('/varian/{variant}/pulihkan', [AdminVariantController::class, 'restore'])->name('variants.restore');
        Route::delete('/varian/{variant}', [AdminVariantController::class, 'destroy'])->name('variants.destroy');

        Route::get('/pesanan', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('/pesanan/{order:order_number}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::patch('/pesanan/{order:order_number}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.status');
    });
