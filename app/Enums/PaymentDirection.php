<?php

declare(strict_types=1);

namespace App\Enums;

enum PaymentDirection: string
{
    case In = 'in';
    case Out = 'out';

    public function label(): string
    {
        return match ($this) {
            self::In => 'Masuk',
            self::Out => 'Keluar',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::In => 'green',
            self::Out => 'orange',
        };
    }
}
