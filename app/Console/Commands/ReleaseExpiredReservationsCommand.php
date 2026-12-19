<?php

namespace App\Console\Commands;

use App\Services\ReservationExpiryService;
use Illuminate\Console\Command;

class ReleaseExpiredReservationsCommand extends Command
{
    protected $signature = 'lumiere:release-expired-reservations';

    protected $description = 'Release stock and slot reservations for expired unpaid orders';

    public function handle(ReservationExpiryService $expiryService): int
    {
        $releasedOrders = $expiryService->releaseExpiredOrders();
        $this->info("Released expired reservations for {$releasedOrders} order(s).");

        return self::SUCCESS;
    }
}
