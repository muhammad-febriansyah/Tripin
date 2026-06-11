<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Services\BookingService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('bookings:expire-pending')]
#[Description('Kadaluarsakan booking pending yang melewati batas waktu pembayaran.')]
class ExpirePendingBookings extends Command
{
    public function handle(BookingService $bookings): int
    {
        $expired = 0;

        Booking::query()
            ->where('status', BookingStatus::Pending->value)
            ->where('expired_at', '<', now())
            ->each(function (Booking $booking) use ($bookings, &$expired): void {
                try {
                    $bookings->expire($booking);

                    $booking->payments()
                        ->whereIn('status', [PaymentStatus::Pending->value, PaymentStatus::WaitingVerification->value])
                        ->update(['status' => PaymentStatus::Expired->value]);

                    $expired++;
                } catch (BookingException) {
                    // Lewati booking yang sudah berubah status di tengah jalan.
                }
            });

        $this->info("{$expired} booking pending dikadaluarsakan.");

        return self::SUCCESS;
    }
}
