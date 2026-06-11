<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Support\BookingMailer;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Integrasi Pakasir (https://pakasir.com). Memakai hosted payment page (redirect)
 * + verifikasi via API transactiondetail. order_id = Payment->code, amount = Payment->amount.
 */
class PakasirService
{
    public function __construct(private readonly BookingService $bookings) {}

    private function config(string $key): string
    {
        return (string) config("services.pakasir.$key");
    }

    private function slug(): string
    {
        return $this->config('slug');
    }

    private function base(): string
    {
        return rtrim($this->config('base_url'), '/');
    }

    /**
     * Siapkan payment Pakasir: set method + qris_url ke halaman bayar hosted Pakasir.
     */
    public function createPayment(Payment $payment): Payment
    {
        $expiry = (int) config('services.pakasir.expiry_minutes', 60);
        $redirect = route('booking.payment', $payment->booking()->value('code') ?? '');
        $qrisOnly = config('services.pakasir.qris_only') ? 1 : 0;

        $payUrl = sprintf(
            '%s/pay/%s/%d?order_id=%s&redirect=%s&qris_only=%d',
            $this->base(),
            $this->slug(),
            $payment->amount,
            urlencode($payment->code),
            urlencode($redirect),
            $qrisOnly,
        );

        $payment->update([
            'method' => PaymentMethod::PakasirQris->value,
            'qris_url' => $payUrl,
            'status' => PaymentStatus::Pending->value,
            'expired_at' => now()->addMinutes($expiry),
        ]);

        return $payment;
    }

    /**
     * Cek status transaksi ke Pakasir. Return 'completed' | 'pending' | null.
     */
    public function checkStatus(Payment $payment): ?string
    {
        $data = Http::acceptJson()
            ->get($this->base().'/api/transactiondetail', [
                'project' => $this->slug(),
                'amount' => $payment->amount,
                'order_id' => $payment->code,
                'api_key' => $this->config('api_key'),
            ])
            ->json();

        return $data['transaction']['status'] ?? null;
    }

    /**
     * Sinkronkan status payment (untuk polling FE). 'completed' → tandai paid (idempotent).
     */
    public function syncStatus(Payment $payment): string
    {
        if ($payment->status === PaymentStatus::Paid) {
            return PaymentStatus::Paid->value;
        }

        if ($this->checkStatus($payment) === 'completed') {
            $this->markPaid($payment);
        }

        return $payment->refresh()->status->value;
    }

    /**
     * Tangani webhook Pakasir. Verifikasi cocokkan amount+order_id, konfirmasi via API.
     *
     * @param  array<string, mixed>  $payload
     */
    public function handleWebhook(array $payload): bool
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $project = (string) ($payload['project'] ?? '');
        $amount = (int) ($payload['amount'] ?? 0);
        $status = (string) ($payload['status'] ?? '');

        if ($orderId === '' || $project !== $this->slug()) {
            return false;
        }

        $payment = Payment::query()->where('code', $orderId)->first();
        if (! $payment || $payment->amount !== $amount) {
            return false;
        }

        if ($payment->status === PaymentStatus::Paid) {
            return true;
        }

        // Verifikasi ulang ke API (jangan percaya payload mentah).
        if ($status !== 'completed' || $this->checkStatus($payment) !== 'completed') {
            return false;
        }

        $this->markPaid($payment);

        Log::info('Pakasir payment completed', ['order_id' => $orderId]);

        return true;
    }

    private function markPaid(Payment $payment): void
    {
        $payment->update([
            'status' => PaymentStatus::Paid->value,
            'paid_at' => now(),
        ]);

        $booking = $payment->booking()->first();
        if ($booking) {
            $this->bookings->syncPaymentStatus($booking);
            BookingMailer::sendPaymentConfirmed($booking);
        }
    }
}
