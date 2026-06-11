<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Exceptions\BookingException;
use App\Models\Payment;
use Illuminate\Support\Facades\Http;

/**
 * Integrasi Duitku QRIS (method NQ). Nominal & signature dihitung server.
 */
class DuitkuService
{
    public function __construct(private readonly BookingService $bookings) {}

    private function config(string $key): ?string
    {
        $value = config("services.duitku.$key");

        return $value === null ? null : (string) $value;
    }

    /**
     * Buat invoice QRIS untuk sebuah payment pending. Mengisi qris_string / qris_url / reference.
     */
    public function createQris(Payment $payment): Payment
    {
        $merchant = (string) $this->config('merchant_code');
        $apiKey = (string) $this->config('api_key');
        $base = rtrim((string) $this->config('base_url'), '/');
        $expiry = (int) config('services.duitku.expiry_minutes', 60);

        $orderId = $payment->code;
        $amount = $payment->amount;
        $signature = md5($merchant.$orderId.$amount.$apiKey);

        $booking = $payment->booking()->with('customer:id,name,email,phone')->first();

        $response = Http::acceptJson()
            ->post($base.'/webapi/api/merchant/v2/inquiry', [
                'merchantCode' => $merchant,
                'paymentAmount' => $amount,
                'paymentMethod' => 'NQ',
                'merchantOrderId' => $orderId,
                'productDetails' => 'Pembayaran booking '.$booking?->code,
                'customerVaName' => $booking?->customer?->name ?? 'Customer',
                'email' => $booking?->customer?->email ?? 'noreply@tripin.id',
                'phoneNumber' => $booking?->customer?->phone ?? '',
                'callbackUrl' => $this->config('callback_url'),
                'returnUrl' => $this->config('return_url'),
                'signature' => $signature,
                'expiryPeriod' => $expiry,
            ]);

        $data = $response->json() ?? [];

        if (($data['statusCode'] ?? null) !== '00') {
            throw new BookingException('Gagal membuat QRIS: '.($data['statusMessage'] ?? 'respons tidak valid dari Duitku.'));
        }

        $payment->update([
            'method' => PaymentMethod::DuitkuQris->value,
            'duitku_reference' => $data['reference'] ?? null,
            'duitku_merchant_order_id' => $orderId,
            'qris_string' => $data['qrString'] ?? null,
            'qris_url' => $data['paymentUrl'] ?? null,
            'status' => PaymentStatus::Pending->value,
            'expired_at' => now()->addMinutes($expiry),
        ]);

        return $payment;
    }

    /**
     * Validasi signature callback Duitku.
     *
     * @param  array<string, mixed>  $payload
     */
    public function verifyCallbackSignature(array $payload): bool
    {
        $merchant = (string) $this->config('merchant_code');
        $apiKey = (string) $this->config('api_key');
        $expected = md5($merchant.($payload['amount'] ?? '').($payload['merchantOrderId'] ?? '').$apiKey);

        return isset($payload['signature']) && hash_equals($expected, (string) $payload['signature']);
    }

    /**
     * Proses callback Duitku — idempotent. Return true bila valid & terproses.
     *
     * @param  array<string, mixed>  $payload
     */
    public function handleCallback(array $payload): bool
    {
        if (! $this->verifyCallbackSignature($payload)) {
            return false;
        }

        $payment = Payment::query()->where('code', $payload['merchantOrderId'] ?? '')->first();
        if (! $payment) {
            return false;
        }

        // Idempotent: sudah lunas → jangan proses ulang.
        if ($payment->status === PaymentStatus::Paid) {
            return true;
        }

        if (($payload['resultCode'] ?? null) === '00') {
            $payment->update([
                'status' => PaymentStatus::Paid->value,
                'paid_at' => now(),
                'duitku_reference' => $payload['reference'] ?? $payment->duitku_reference,
            ]);

            $this->bookings->syncPaymentStatus($payment->booking()->first());
        } else {
            $payment->update(['status' => PaymentStatus::Failed->value]);
        }

        return true;
    }

    /**
     * Cek status transaksi ke Duitku (statusCode: 00 success, 01 pending, 02 failed).
     */
    public function checkStatus(Payment $payment): ?string
    {
        $merchant = (string) $this->config('merchant_code');
        $apiKey = (string) $this->config('api_key');
        $base = rtrim((string) $this->config('base_url'), '/');
        $orderId = $payment->code;
        $signature = md5($merchant.$orderId.$apiKey);

        $data = Http::acceptJson()
            ->post($base.'/webapi/api/merchant/transactionStatus', [
                'merchantCode' => $merchant,
                'merchantOrderId' => $orderId,
                'signature' => $signature,
            ])
            ->json() ?? [];

        return $data['statusCode'] ?? null;
    }

    /**
     * Sinkronkan status payment dengan Duitku (untuk polling FE bila callback telat).
     * statusCode 00 = sukses → tandai paid (idempotent); 02 = gagal → failed.
     * Return nilai status payment terkini.
     */
    public function syncStatus(Payment $payment): string
    {
        if ($payment->status === PaymentStatus::Paid) {
            return PaymentStatus::Paid->value;
        }

        $code = $this->checkStatus($payment);

        if ($code === '00') {
            $payment->update([
                'status' => PaymentStatus::Paid->value,
                'paid_at' => now(),
            ]);
            $this->bookings->syncPaymentStatus($payment->booking()->first());
        } elseif ($code === '02') {
            $payment->update(['status' => PaymentStatus::Failed->value]);
        }

        return $payment->refresh()->status->value;
    }
}
