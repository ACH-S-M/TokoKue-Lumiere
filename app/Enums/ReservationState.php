<?php

namespace App\Enums;

enum ReservationState: string
{
    case Reserved = 'reserved';
    case Consumed = 'consumed';
    case Released = 'released';
}
