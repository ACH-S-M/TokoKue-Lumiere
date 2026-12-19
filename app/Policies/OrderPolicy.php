<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function view(?User $user, Order $order, ?string $token = null): bool
    {
        if ($user && $user->isAdmin()) {
            return true;
        }

        if ($user && $order->user_id !== null && (int) $user->id === (int) $order->user_id) {
            return true;
        }

        if ($token !== null && $token !== '') {
            return hash_equals($order->access_token_hash, hash('sha256', $token));
        }

        return false;
    }
}
