<?php

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Models\User;
use App\Services\BookingService;
use App\Services\PaymentService;
use App\Services\RentalAvailabilityService;
use Database\Seeders\SettingSeeder;

beforeEach(function () {
    $this->seed(SettingSeeder::class);
    $this->service = app(BookingService::class);

    $this->tour = Tour::factory()->create([
        'pricing_type' => PricingType::OpenTrip,
        'price_per_pax' => 350_000,
        'min_pax' => 1,
        'max_pax' => 15,
    ]);

    $this->schedule = TourSchedule::factory()->create([
        'tour_id' => $this->tour->id,
        'trip_date' => now()->addDays(7)->toDateString(),
        'quota' => 10,
        'booked_pax' => 0,
        'status' => ScheduleStatus::Open,
    ]);

    $this->item = RentalItem::factory()->create([
        'stock_qty' => 5,
        'price_per_trip' => 50_000,
        'deposit_amount' => 100_000,
        'is_active' => true,
    ]);
});

function makeBooking(array $override = []): Booking
{
    return test()->service->create(array_merge([
        'tour' => test()->tour,
        'tour_schedule_id' => test()->schedule->id,
        'pax_count' => 2,
        'passengers' => [['name' => 'Budi'], ['name' => 'Sari']],
        'rentals' => [['rental_item_id' => test()->item->id, 'qty' => 2]],
        'customer' => ['name' => 'Budi Santoso', 'phone' => '08123456789'],
        'scheme' => 'dp',
    ], $override));
}

it('membuat booking open trip dengan snapshot & total benar', function () {
    $booking = makeBooking();

    expect($booking->status)->toBe(BookingStatus::Pending)
        ->and($booking->payment_status)->toBe(BookingPaymentStatus::Unpaid)
        ->and($booking->code)->toStartWith('BKG-')
        ->and($booking->subtotal_tour)->toBe(700_000)
        ->and($booking->subtotal_rental)->toBe(100_000)
        ->and($booking->deposit_total)->toBe(200_000)
        ->and($booking->grand_total)->toBe(1_000_000)
        ->and($booking->dp_amount)->toBe(300_000)
        ->and($booking->passengers()->count())->toBe(2)
        ->and($booking->rentalItems()->count())->toBe(1)
        ->and($booking->expired_at)->not->toBeNull();
});

it('menghitung stok rental tersedia per tanggal', function () {
    $avail = app(RentalAvailabilityService::class);

    expect($avail->availableQty($this->item, $this->schedule->trip_date))->toBe(5);

    makeBooking(); // pakai 2

    expect($avail->availableQty($this->item, $this->schedule->trip_date))->toBe(3);
});

it('menolak booking jika stok rental tidak cukup', function () {
    makeBooking(['rentals' => [['rental_item_id' => $this->item->id, 'qty' => 5]]]); // sisa 0

    expect(fn () => makeBooking(['rentals' => [['rental_item_id' => $this->item->id, 'qty' => 1]]]))
        ->toThrow(BookingException::class);
});

it('menolak booking jika kuota tidak cukup', function () {
    expect(fn () => makeBooking(['pax_count' => 11, 'passengers' => []]))
        ->toThrow(BookingException::class, 'Kuota jadwal tidak mencukupi.');
});

it('menolak pax di luar rentang tour', function () {
    expect(fn () => makeBooking(['pax_count' => 20]))->toThrow(BookingException::class);
});

it('sisa kuota memperhitungkan booking pending', function () {
    makeBooking(['pax_count' => 3, 'rentals' => []]);

    expect($this->service->remainingQuota($this->schedule->refresh()))->toBe(7);
});

it('confirm menambah booked_pax dan menandai penuh', function () {
    $booking = makeBooking(['pax_count' => 10, 'rentals' => []]);
    $this->service->confirm($booking);

    $this->schedule->refresh();
    expect($this->schedule->booked_pax)->toBe(10)
        ->and($this->schedule->status)->toBe(ScheduleStatus::Full);
});

it('pembayaran DP otomatis konfirmasi booking', function () {
    $booking = makeBooking();

    Payment::create([
        'code' => 'PAY-TEST-0001',
        'booking_id' => $booking->id,
        'type' => 'dp',
        'method' => 'manual_transfer',
        'amount' => 300_000,
        'direction' => 'in',
        'status' => 'paid',
    ]);

    $this->service->syncPaymentStatus($booking->refresh());

    expect($booking->refresh()->payment_status)->toBe(BookingPaymentStatus::DpPaid)
        ->and($booking->status)->toBe(BookingStatus::Confirmed)
        ->and($this->schedule->refresh()->booked_pax)->toBe(2);
});

it('pembayaran lunas menandai paid', function () {
    $booking = makeBooking();

    Payment::create([
        'code' => 'PAY-TEST-0002', 'booking_id' => $booking->id, 'type' => 'full',
        'method' => 'manual_transfer', 'amount' => 1_000_000, 'direction' => 'in', 'status' => 'paid',
    ]);

    $this->service->syncPaymentStatus($booking->refresh());

    expect($booking->refresh()->payment_status)->toBe(BookingPaymentStatus::Paid)
        ->and($booking->status)->toBe(BookingStatus::Confirmed);
});

it('cancel dari confirmed melepas kuota', function () {
    $booking = makeBooking(['pax_count' => 4, 'rentals' => []]);
    $this->service->confirm($booking);
    expect($this->schedule->refresh()->booked_pax)->toBe(4);

    $this->service->cancel($booking, 'Cuaca buruk');

    expect($booking->refresh()->status)->toBe(BookingStatus::Cancelled)
        ->and($booking->cancel_reason)->toBe('Cuaca buruk')
        ->and($this->schedule->refresh()->booked_pax)->toBe(0);
});

it('expire booking pending', function () {
    $booking = makeBooking(['rentals' => []]);
    $this->service->expire($booking);

    expect($booking->refresh()->status)->toBe(BookingStatus::Expired);
});

it('reschedule booking confirmed memindahkan kuota', function () {
    $booking = makeBooking(['pax_count' => 3, 'rentals' => []]);
    $this->service->confirm($booking);
    expect($this->schedule->refresh()->booked_pax)->toBe(3);

    $target = TourSchedule::factory()->create([
        'tour_id' => $this->tour->id,
        'trip_date' => now()->addDays(14)->toDateString(),
        'quota' => 10,
        'booked_pax' => 0,
        'status' => ScheduleStatus::Open,
    ]);

    $this->service->reschedule($booking, $target->id);

    expect($booking->refresh()->tour_schedule_id)->toBe($target->id)
        ->and($this->schedule->refresh()->booked_pax)->toBe(0)
        ->and($target->refresh()->booked_pax)->toBe(3);
});

it('reschedule ditolak kalau kuota tujuan kurang', function () {
    $booking = makeBooking(['pax_count' => 5, 'rentals' => []]);
    $this->service->confirm($booking);

    $target = TourSchedule::factory()->create([
        'tour_id' => $this->tour->id,
        'trip_date' => now()->addDays(14)->toDateString(),
        'quota' => 3,
        'booked_pax' => 0,
        'status' => ScheduleStatus::Open,
    ]);

    expect(fn () => $this->service->reschedule($booking, $target->id))
        ->toThrow(BookingException::class, 'Kuota jadwal tujuan tidak mencukupi.');
});

it('membuat private trip & blokir tanggal dobel', function () {
    $private = Tour::factory()->create([
        'pricing_type' => PricingType::PrivateTrip,
        'price_private' => 4_500_000,
        'min_pax' => 1,
        'max_pax' => 20,
    ]);

    $date = now()->addDays(10)->toDateString();
    $booking = $this->service->create([
        'tour' => $private,
        'trip_date' => $date,
        'pax_count' => 6,
        'passengers' => [],
        'rentals' => [],
        'customer' => ['name' => 'Grup A', 'phone' => '08999'],
        'scheme' => 'full',
    ]);

    expect($booking->subtotal_tour)->toBe(4_500_000)
        ->and($booking->grand_total)->toBe(4_500_000)
        ->and(TourSchedule::where('tour_id', $private->id)->whereDate('trip_date', $date)->exists())->toBeTrue();

    expect(fn () => $this->service->create([
        'tour' => $private, 'trip_date' => $date, 'pax_count' => 4,
        'passengers' => [], 'rentals' => [],
        'customer' => ['name' => 'Grup B', 'phone' => '08111'], 'scheme' => 'full',
    ]))->toThrow(BookingException::class);
});

/**
 * Buat booking berbayar DP pada jadwal H-{$daysAhead}, lalu batalkan.
 */
function cancelPaidBookingAt(int $daysAhead): Booking
{
    $schedule = TourSchedule::factory()->create([
        'tour_id' => test()->tour->id,
        'trip_date' => now()->addDays($daysAhead)->toDateString(),
        'quota' => 10,
        'booked_pax' => 0,
        'status' => ScheduleStatus::Open,
    ]);

    $user = User::factory()->create();
    $booking = makeBooking(['tour_schedule_id' => $schedule->id, 'rentals' => []]);
    app(PaymentService::class)->recordCash($booking, PaymentType::Dp, $user->id);

    test()->service->cancel($booking->refresh(), 'Customer batal', $user->id);

    return $booking->refresh();
}

it('refund pembatalan H-7 ke atas mengembalikan 100% dana terbayar', function () {
    $booking = cancelPaidBookingAt(8);
    $refund = $booking->payments()->where('type', PaymentType::Refund->value)->first();

    expect($booking->status)->toBe(BookingStatus::Cancelled)
        ->and($booking->payment_status)->toBe(BookingPaymentStatus::Refunded)
        ->and($refund)->not->toBeNull()
        ->and($refund->direction->value)->toBe('out')
        ->and((int) $refund->amount)->toBe($booking->dp_amount);
});

it('refund pembatalan H-5 mengembalikan 50% dana terbayar', function () {
    $booking = cancelPaidBookingAt(5);
    $refund = $booking->payments()->where('type', PaymentType::Refund->value)->first();

    expect($booking->payment_status)->toBe(BookingPaymentStatus::Refunded)
        ->and((int) $refund->amount)->toBe(intdiv($booking->dp_amount, 2));
});

it('pembatalan di bawah H-3 menghanguskan dana (tanpa refund)', function () {
    $booking = cancelPaidBookingAt(1);

    expect($booking->status)->toBe(BookingStatus::Cancelled)
        ->and($booking->payments()->where('type', PaymentType::Refund->value)->exists())->toBeFalse()
        ->and($booking->payment_status)->not->toBe(BookingPaymentStatus::Refunded);
});
