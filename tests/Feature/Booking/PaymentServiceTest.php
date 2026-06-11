<?php

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Models\User;
use App\Services\BookingService;
use App\Services\PaymentService;
use Database\Seeders\SettingSeeder;

beforeEach(function () {
    $this->seed(SettingSeeder::class);
    $this->bookings = app(BookingService::class);
    $this->payments = app(PaymentService::class);
    $this->user = User::factory()->create();

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 15]);
    $schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->addDays(7)->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    // grand_total = 2 * 500.000 = 1.000.000, dp 30% = 300.000
    $this->booking = $this->bookings->create([
        'tour' => $tour,
        'tour_schedule_id' => $schedule->id,
        'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']],
        'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812'],
        'scheme' => 'dp',
    ]);
});

it('initiate DP membuat tagihan pending sesuai dp_amount', function () {
    $payment = $this->payments->initiate($this->booking, PaymentType::Dp, PaymentMethod::ManualTransfer, null);

    expect($payment->status)->toBe(PaymentStatus::Pending)
        ->and($payment->amount)->toBe(300_000)
        ->and($payment->code)->toStartWith('PAY-');
});

it('cash DP langsung paid dan konfirmasi booking', function () {
    $this->payments->recordCash($this->booking, PaymentType::Dp, $this->user->id);

    $this->booking->refresh();
    expect($this->booking->payment_status)->toBe(BookingPaymentStatus::DpPaid)
        ->and($this->booking->status)->toBe(BookingStatus::Confirmed);
});

it('alur upload bukti lalu verifikasi → paid & booking confirmed', function () {
    $payment = $this->payments->initiate($this->booking, PaymentType::Full, PaymentMethod::ManualTransfer, null);
    expect($payment->amount)->toBe(1_000_000);

    $this->payments->submitProof($payment, 'payment-proofs/x.jpg');
    expect($payment->refresh()->status)->toBe(PaymentStatus::WaitingVerification);

    $this->payments->verify($payment, $this->user->id);

    expect($payment->refresh()->status)->toBe(PaymentStatus::Paid)
        ->and($this->booking->refresh()->payment_status)->toBe(BookingPaymentStatus::Paid)
        ->and($this->booking->status)->toBe(BookingStatus::Confirmed);
});

it('tolak bukti → rejected dengan alasan', function () {
    $payment = $this->payments->initiate($this->booking, PaymentType::Dp, PaymentMethod::ManualTransfer, null);
    $this->payments->submitProof($payment, 'payment-proofs/x.jpg');

    $this->payments->reject($payment, $this->user->id, 'Bukti tidak jelas');

    expect($payment->refresh()->status)->toBe(PaymentStatus::Rejected)
        ->and($payment->rejected_reason)->toBe('Bukti tidak jelas');
});

it('settlement menghitung sisa setelah DP', function () {
    $this->payments->recordCash($this->booking, PaymentType::Dp, $this->user->id); // bayar 300rb

    expect($this->payments->remaining($this->booking->refresh()))->toBe(700_000)
        ->and($this->payments->amountFor($this->booking, PaymentType::Settlement))->toBe(700_000);

    $this->payments->recordCash($this->booking, PaymentType::Settlement, $this->user->id);

    expect($this->booking->refresh()->payment_status)->toBe(BookingPaymentStatus::Paid)
        ->and($this->payments->remaining($this->booking->refresh()))->toBe(0);
});

it('initiate gagal kalau tidak ada sisa tagihan', function () {
    $this->payments->recordCash($this->booking, PaymentType::Full, $this->user->id);

    expect(fn () => $this->payments->initiate($this->booking->refresh(), PaymentType::Settlement, PaymentMethod::ManualTransfer))
        ->toThrow(BookingException::class);
});
