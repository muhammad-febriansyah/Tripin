<?php

declare(strict_types=1);

namespace App\Enums;

enum UnitCondition: string
{
    case Good = 'good';
    case Damaged = 'damaged';
    case Lost = 'lost';
    case Maintenance = 'maintenance';

    public function label(): string
    {
        return match ($this) {
            self::Good => 'Baik',
            self::Damaged => 'Rusak',
            self::Lost => 'Hilang',
            self::Maintenance => 'Perawatan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Good => 'green',
            self::Damaged => 'orange',
            self::Lost => 'red',
            self::Maintenance => 'gray',
        };
    }
}
