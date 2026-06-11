<?php

declare(strict_types=1);

namespace App\Enums;

enum PaymentMethod: string
{
    case ManualTransfer = 'manual_transfer';
    case DuitkuQris = 'duitku_qris';
    case PakasirQris = 'pakasir_qris';
    case Cash = 'cash';

    public function label(): string
    {
        return match ($this) {
            self::ManualTransfer => 'Transfer Manual',
            self::DuitkuQris => 'QRIS Duitku',
            self::PakasirQris => 'QRIS / VA (Pakasir)',
            self::Cash => 'Tunai',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::ManualTransfer => 'blue',
            self::DuitkuQris => 'purple',
            self::PakasirQris => 'purple',
            self::Cash => 'green',
        };
    }
}
