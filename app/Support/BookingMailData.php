<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Booking;
use App\Services\SettingService;

class BookingMailData
{
    public static function rupiah(int $amount): string
    {
        return 'Rp '.number_format($amount, 0, ',', '.');
    }

    /**
     * Ringkasan booking untuk komponen <x-mail-detail>.
     *
     * @return array<string, string>
     */
    public static function rows(Booking $booking): array
    {
        $booking->loadMissing(['tourSchedule.tour']);

        return [
            'Kode Booking' => $booking->code,
            'Tour' => $booking->tourSchedule?->tour?->name ?? '-',
            'Tanggal Trip' => $booking->tourSchedule?->trip_date?->translatedFormat('d F Y') ?? '-',
            'Jumlah Peserta' => $booking->pax_count.' orang',
            'Total' => self::rupiah((int) $booking->grand_total),
        ];
    }

    /**
     * Email admin tujuan notifikasi (setting company_email → fallback MAIL_FROM).
     */
    public static function adminEmail(): ?string
    {
        $settings = app(SettingService::class);

        return $settings->get('company_email')
            ?: config('mail.from.address');
    }
}
