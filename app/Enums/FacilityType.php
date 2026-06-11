<?php

declare(strict_types=1);

namespace App\Enums;

enum FacilityType: string
{
    case Included = 'included';
    case Excluded = 'excluded';

    public function label(): string
    {
        return match ($this) {
            self::Included => 'Termasuk',
            self::Excluded => 'Tidak Termasuk',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Included => 'green',
            self::Excluded => 'gray',
        };
    }
}
