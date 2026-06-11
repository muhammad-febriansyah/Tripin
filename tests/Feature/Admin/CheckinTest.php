<?php

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Models\User;
use App\Services\BookingService;
use App\Services\PaymentService;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(SettingSeeder::class);

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');
    $this->nobody = User::factory()->create(['email_verified_at' => now()]);

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 15]);
    $this->schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    $this->booking = app(BookingService::class)->create([
        'tour' => $tour, 'tour_schedule_id' => $this->schedule->id, 'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']], 'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812'], 'scheme' => 'dp',
    ]);
    // bayar DP cash → confirmed (remaining 700rb)
    app(PaymentService::class)->recordCash($this->booking, PaymentType::Dp, $this->staff->id);
});

it('menampilkan trip hari ini untuk staff', function () {
    actingAs($this->staff)
        ->get(route('admin.checkin.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/checkin/index')->has('bookings', 1));
});

it('user tanpa permission ditolak', function () {
    actingAs($this->nobody)
        ->get(route('admin.checkin.index'))
        ->assertForbidden();
});

it('staff check-in booking confirmed', function () {
    actingAs($this->staff)
        ->post(route('admin.checkin.store', $this->booking))
        ->assertSessionHas('success');

    expect($this->booking->refresh()->status)->toBe(BookingStatus::CheckedIn);
});

it('staff terima pelunasan cash di tempat', function () {
    expect(app(PaymentService::class)->remaining($this->booking))->toBe(700_000);

    actingAs($this->staff)
        ->post(route('admin.checkin.settle', $this->booking))
        ->assertSessionHas('success');

    expect($this->booking->refresh()->payment_status)->toBe(BookingPaymentStatus::Paid);
});

it('tanggal lain tidak menampilkan trip', function () {
    actingAs($this->staff)
        ->get(route('admin.checkin.index', ['date' => now()->addDays(3)->toDateString()]))
        ->assertInertia(fn ($page) => $page->has('bookings', 0));
});
