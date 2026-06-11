<?php

declare(strict_types=1);

namespace App\Support;

use App\Mail\AdminNewBookingMail;
use App\Mail\AdminProofUploadedMail;
use App\Mail\BookingCancelledMail;
use App\Mail\BookingCreatedMail;
use App\Mail\PaymentConfirmedMail;
use App\Mail\ProofReceivedMail;
use App\Models\Booking;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Pengirim email transaksional booking. Gagal kirim (SMTP down) tidak boleh
 * menggagalkan alur utama → semua dibungkus try/catch + log.
 */
class BookingMailer
{
    private static function send(?string $to, Mailable $mail): void
    {
        if (! $to) {
            return;
        }

        try {
            Mail::to($to)->send($mail);
        } catch (\Throwable $e) {
            Log::warning('Gagal kirim email: '.$e->getMessage(), ['mail' => $mail::class, 'to' => $to]);
        }
    }

    private static function customerEmail(Booking $booking): ?string
    {
        return $booking->loadMissing('customer')->customer?->email;
    }

    public static function sendBookingCreated(Booking $booking): void
    {
        self::send(self::customerEmail($booking), new BookingCreatedMail($booking));
        self::send(BookingMailData::adminEmail(), new AdminNewBookingMail($booking));
    }

    public static function sendProofReceived(Booking $booking): void
    {
        self::send(self::customerEmail($booking), new ProofReceivedMail($booking));
        self::send(BookingMailData::adminEmail(), new AdminProofUploadedMail($booking));
    }

    public static function sendPaymentConfirmed(Booking $booking): void
    {
        self::send(self::customerEmail($booking), new PaymentConfirmedMail($booking));
    }

    public static function sendBookingCancelled(Booking $booking, ?string $reason = null): void
    {
        self::send(self::customerEmail($booking), new BookingCancelledMail($booking, $reason));
    }
}
