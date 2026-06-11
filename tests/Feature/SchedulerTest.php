<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\ScheduleStatus;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\TourSchedule;
use Illuminate\Support\Carbon;

it('mengkadaluarsakan booking pending yang lewat batas dan payment terkait', function () {
    $expiredBooking = Booking::factory()->create([
        'status' => BookingStatus::Pending->value,
        'expired_at' => now()->subHour(),
    ]);
    Payment::create([
        'code' => 'PAY-X-1',
        'booking_id' => $expiredBooking->id,
        'type' => PaymentType::Dp->value,
        'method' => PaymentMethod::ManualTransfer->value,
        'amount' => 100000,
        'direction' => 'in',
        'status' => PaymentStatus::Pending->value,
    ]);

    $stillValid = Booking::factory()->create([
        'status' => BookingStatus::Pending->value,
        'expired_at' => now()->addHour(),
    ]);

    $this->artisan('bookings:expire-pending')->assertSuccessful();

    expect($expiredBooking->refresh()->status)->toBe(BookingStatus::Expired)
        ->and($expiredBooking->payments()->first()->status)->toBe(PaymentStatus::Expired)
        ->and($stillValid->refresh()->status)->toBe(BookingStatus::Pending);
});

it('menandai jadwal lewat sebagai selesai, jadwal mendatang tetap', function () {
    $past = TourSchedule::factory()->create([
        'trip_date' => Carbon::today()->subDays(2)->toDateString(),
        'status' => ScheduleStatus::Open->value,
    ]);
    $future = TourSchedule::factory()->create([
        'trip_date' => Carbon::today()->addDays(2)->toDateString(),
        'status' => ScheduleStatus::Open->value,
    ]);

    $this->artisan('schedules:mark-done')->assertSuccessful();

    expect($past->refresh()->status)->toBe(ScheduleStatus::Done)
        ->and($future->refresh()->status)->toBe(ScheduleStatus::Open);
});

it('mengkadaluarsakan QRIS pending yang lewat masa berlaku, sisanya tetap', function () {
    $booking = Booking::factory()->create();

    $expired = Payment::create([
        'code' => 'PAY-Q-1', 'booking_id' => $booking->id, 'type' => PaymentType::Full->value,
        'method' => PaymentMethod::DuitkuQris->value, 'amount' => 500000, 'direction' => 'in',
        'status' => PaymentStatus::Pending->value, 'expired_at' => now()->subMinutes(5),
    ]);
    $valid = Payment::create([
        'code' => 'PAY-Q-2', 'booking_id' => $booking->id, 'type' => PaymentType::Full->value,
        'method' => PaymentMethod::DuitkuQris->value, 'amount' => 500000, 'direction' => 'in',
        'status' => PaymentStatus::Pending->value, 'expired_at' => now()->addMinutes(30),
    ]);

    $this->artisan('payments:expire-qris')->assertSuccessful();

    expect($expired->refresh()->status)->toBe(PaymentStatus::Expired)
        ->and($valid->refresh()->status)->toBe(PaymentStatus::Pending);
});

it('tidak menyentuh jadwal yang sudah dibatalkan', function () {
    $cancelled = TourSchedule::factory()->create([
        'trip_date' => Carbon::today()->subDays(2)->toDateString(),
        'status' => ScheduleStatus::Cancelled->value,
    ]);

    $this->artisan('schedules:mark-done')->assertSuccessful();

    expect($cancelled->refresh()->status)->toBe(ScheduleStatus::Cancelled);
});
