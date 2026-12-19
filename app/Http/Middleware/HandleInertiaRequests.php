<?php

namespace App\Http\Middleware;

use App\Services\CartService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ] : null,
            ],
            'cartCount' => fn () => app(CartService::class)->countForRequest($request),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'store' => [
                'name' => config('lumiere.store_name'),
                'payment_mode' => config('lumiere.payment_mode'),
                'demo_notice' => config('lumiere.demo_notice'),
                'pickup_address' => config('lumiere.pickup_address'),
                'operating_hours' => config('lumiere.operating_hours'),
                'contact_phone' => config('lumiere.contact_phone'),
                'contact_email' => config('lumiere.contact_email'),
                'delivery_zones' => config('lumiere.delivery_zones'),
            ],
        ];
    }
}
