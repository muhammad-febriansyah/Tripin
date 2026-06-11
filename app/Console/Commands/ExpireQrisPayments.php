<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('payments:expire-qris')]
#[Description('Kadaluarsakan pembayaran QRIS Duitku yang melewati masa berlaku QR.')]
class ExpireQrisPayments extends Command
{
    public function handle(): int
    {
        $count = Payment::query()
            ->where('method', PaymentMethod::DuitkuQris->value)
            ->where('status', PaymentStatus::Pending->value)
            ->whereNotNull('expired_at')
            ->where('expired_at', '<', now())
            ->update(['status' => PaymentStatus::Expired->value]);

        $this->info("{$count} pembayaran QRIS dikadaluarsakan.");

        return self::SUCCESS;
    }
}
