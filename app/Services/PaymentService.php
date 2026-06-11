<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PaymentDirection;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Models\Payment;
use App\Support\BookingMailer;

/**
 * Pembuatan & siklus hidup pembayaran. Nominal SELALU dihitung server.
 */
class PaymentService
{
    public function __construct(private readonly BookingService $bookings) {}

    /**
     * Sisa tagihan booking (grand_total − total yang sudah dibayar masuk).
     */
    public function remaining(Booking $booking): int
    {
        $paidIn = (int) $booking->payments()
            ->where('status', PaymentStatus::Paid->value)
            ->where('direction', PaymentDirection::In->value)
            ->sum('amount');

        return max(0, $booking->grand_total - $paidIn);
    }

    /**
     * Nominal untuk sebuah tipe pembayaran (server-side).
     */
    public function amountFor(Booking $booking, PaymentType $type): int
    {
        return match ($type) {
            PaymentType::Dp => $booking->dp_amount,
            PaymentType::Full => $booking->grand_total,
            PaymentType::Settlement => $this->remaining($booking),
            default => 0,
        };
    }

    /**
     * Buat tagihan pending (manual transfer / duitku). Nominal dihitung server.
     */
    public function initiate(Booking $booking, PaymentType $type, PaymentMethod $method, ?int $bankAccountId = null): Payment
    {
        $amount = $this->amountFor($booking, $type);
        if ($amount <= 0) {
            throw new BookingException('Tidak ada tagihan yang perlu dibayar.');
        }

        return $booking->payments()->create([
            'code' => $this->generateCode(),
            'type' => $type->value,
            'method' => $method->value,
            'amount' => $amount,
            'direction' => PaymentDirection::In->value,
            'status' => PaymentStatus::Pending->value,
            'bank_account_id' => $method === PaymentMethod::ManualTransfer ? $bankAccountId : null,
            'expired_at' => $booking->expired_at,
        ]);
    }

    /**
     * Pembayaran cash oleh admin/staff — langsung paid.
     */
    public function recordCash(Booking $booking, PaymentType $type, int $userId, ?int $amount = null): Payment
    {
        $value = $amount ?? $this->amountFor($booking, $type);
        if ($value <= 0) {
            throw new BookingException('Tidak ada tagihan yang perlu dibayar.');
        }

        $payment = $booking->payments()->create([
            'code' => $this->generateCode(),
            'type' => $type->value,
            'method' => PaymentMethod::Cash->value,
            'amount' => $value,
            'direction' => PaymentDirection::In->value,
            'status' => PaymentStatus::Paid->value,
            'paid_at' => now(),
            'verified_by' => $userId,
            'verified_at' => now(),
        ]);

        $this->bookings->syncPaymentStatus($booking->refresh());

        return $payment;
    }

    /**
     * Customer upload bukti transfer manual → menunggu verifikasi.
     */
    public function submitProof(Payment $payment, string $proofPath): Payment
    {
        if (! in_array($payment->status, [PaymentStatus::Pending, PaymentStatus::Rejected], true)) {
            throw new BookingException('Bukti tidak bisa diunggah untuk pembayaran ini.');
        }

        $payment->update([
            'proof_path' => $proofPath,
            'status' => PaymentStatus::WaitingVerification->value,
            'rejected_reason' => null,
        ]);

        return $payment;
    }

    /**
     * Admin verifikasi bukti → paid, lalu re-evaluasi booking.
     */
    public function verify(Payment $payment, int $userId): Payment
    {
        if ($payment->status !== PaymentStatus::WaitingVerification) {
            throw new BookingException('Hanya pembayaran menunggu verifikasi yang bisa diterima.');
        }

        $payment->update([
            'status' => PaymentStatus::Paid->value,
            'paid_at' => now(),
            'verified_by' => $userId,
            'verified_at' => now(),
        ]);

        $booking = $payment->booking()->first();
        $this->bookings->syncPaymentStatus($booking);

        if ($booking) {
            BookingMailer::sendPaymentConfirmed($booking);
        }

        return $payment;
    }

    /**
     * Admin tolak bukti (customer bisa upload ulang).
     */
    public function reject(Payment $payment, int $userId, string $reason): Payment
    {
        if ($payment->status !== PaymentStatus::WaitingVerification) {
            throw new BookingException('Hanya pembayaran menunggu verifikasi yang bisa ditolak.');
        }

        $payment->update([
            'status' => PaymentStatus::Rejected->value,
            'rejected_reason' => $reason,
            'verified_by' => $userId,
            'verified_at' => now(),
        ]);

        return $payment;
    }

    private function generateCode(): string
    {
        $prefix = 'PAY-'.now()->format('Ymd').'-';
        $last = Payment::query()->where('code', 'like', $prefix.'%')->max('code');
        $n = $last ? ((int) substr((string) $last, -4)) + 1 : 1;

        // Pastikan unik (jaga-jaga data tidak berurutan / race).
        while (Payment::query()->where('code', $prefix.str_pad((string) $n, 4, '0', STR_PAD_LEFT))->exists()) {
            $n++;
        }

        return $prefix.str_pad((string) $n, 4, '0', STR_PAD_LEFT);
    }
}
