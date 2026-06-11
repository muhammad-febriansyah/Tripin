<?php

declare(strict_types=1);

namespace App\Enums;

enum BookingPaymentStatus: string
{
    case Unpaid = 'unpaid';
    case DpPaid = 'dp_paid';
    case Paid = 'paid';
    case Refunded = 'refunded';

    public function label(): string
    {
        return match ($this) {
            self::Unpaid => 'Belum Bayar',
            self::DpPaid => 'DP Terbayar',
            self::Paid => 'Lunas',
            self::Refunded => 'Dikembalikan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Unpaid => 'red',
            self::DpPaid => 'yellow',
            self::Paid => 'green',
            self::Refunded => 'gray',
        };
    }
}
