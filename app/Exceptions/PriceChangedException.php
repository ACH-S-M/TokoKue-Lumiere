<?php

namespace App\Exceptions;

use RuntimeException;

class PriceChangedException extends RuntimeException
{
    /**
     * @param  array<string, mixed>  $cartSummary
     */
    public function __construct(
        string $message,
        public readonly array $cartSummary,
    ) {
        parent::__construct($message);
    }
}
