<?php

declare(strict_types=1);

namespace App\Enums;

enum PricingType: string
{
    case OpenTrip = 'open_trip';
    case PrivateTrip = 'private_trip';

    public function label(): string
    {
        return match ($this) {
            self::OpenTrip => 'Open Trip',
            self::PrivateTrip => 'Private Trip',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::OpenTrip => 'blue',
            self::PrivateTrip => 'purple',
        };
    }
}
