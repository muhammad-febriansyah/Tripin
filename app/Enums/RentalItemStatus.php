<?php

declare(strict_types=1);

namespace App\Enums;

enum RentalItemStatus: string
{
    case Reserved = 'reserved';
    case HandedOver = 'handed_over';
    case Returned = 'returned';
    case Damaged = 'damaged';
    case Lost = 'lost';

    public function label(): string
    {
        return match ($this) {
            self::Reserved => 'Dipesan',
            self::HandedOver => 'Diserahkan',
            self::Returned => 'Dikembalikan',
            self::Damaged => 'Rusak',
            self::Lost => 'Hilang',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Reserved => 'yellow',
            self::HandedOver => 'blue',
            self::Returned => 'green',
            self::Damaged => 'orange',
            self::Lost => 'red',
        };
    }
}
