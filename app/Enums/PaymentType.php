<?php

declare(strict_types=1);

namespace App\Enums;

enum PaymentType: string
{
    case Dp = 'dp';
    case Settlement = 'settlement';
    case Full = 'full';
    case Penalty = 'penalty';
    case DepositRefund = 'deposit_refund';
    case Refund = 'refund';

    public function label(): string
    {
        return match ($this) {
            self::Dp => 'DP',
            self::Settlement => 'Pelunasan',
            self::Full => 'Lunas',
            self::Penalty => 'Denda',
            self::DepositRefund => 'Pengembalian Deposit',
            self::Refund => 'Refund Pembatalan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Dp => 'yellow',
            self::Settlement => 'blue',
            self::Full => 'green',
            self::Penalty => 'red',
            self::DepositRefund => 'purple',
            self::Refund => 'orange',
        };
    }
}
