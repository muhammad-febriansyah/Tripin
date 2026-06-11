<?php

declare(strict_types=1);

namespace App\Enums;

enum PaymentStatus: string
{
    case Pending = 'pending';
    case WaitingVerification = 'waiting_verification';
    case Paid = 'paid';
    case Failed = 'failed';
    case Expired = 'expired';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu',
            self::WaitingVerification => 'Menunggu Verifikasi',
            self::Paid => 'Terbayar',
            self::Failed => 'Gagal',
            self::Expired => 'Kadaluarsa',
            self::Rejected => 'Ditolak',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Pending => 'yellow',
            self::WaitingVerification => 'orange',
            self::Paid => 'green',
            self::Failed => 'red',
            self::Expired => 'gray',
            self::Rejected => 'red',
        };
    }
}
