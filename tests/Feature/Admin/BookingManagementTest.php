<?php

use App\Enums\BookingStatus;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Models\User;
use App\Services\BookingService;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
    $this->seed(SettingSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');
    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 15]);
    $schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->addDays(7)->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    $this->booking = app(BookingService::class)->create([
        'tour' => $tour,
        'tour_schedule_id' => $schedule->id,
        'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']],
        'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812'],
        'scheme' => 'dp',
    ]);
});

it('menampilkan index booking', function () {
    actingAs($this->admin)
        ->get(route('admin.bookings.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/bookings/index')->has('bookings.data', 1));
});

it('menampilkan detail booking', function () {
    actingAs($this->admin)
        ->get(route('admin.bookings.show', $this->booking))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/bookings/show')->where('booking.code', $this->booking->code));
});

it('staff boleh lihat tapi tidak boleh konfirmasi', function () {
    actingAs($this->staff)->get(route('admin.bookings.index'))->assertOk();

    actingAs($this->staff)
        ->post(route('admin.bookings.confirm', $this->booking))
        ->assertForbidden();
});

it('admin konfirmasi booking', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.confirm', $this->booking))
        ->assertSessionHas('success');

    expect($this->booking->refresh()->status)->toBe(BookingStatus::Confirmed);
});

it('admin batalkan booking dengan alasan', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.cancel', $this->booking), ['reason' => 'Permintaan customer'])
        ->assertSessionHas('success');

    expect($this->booking->refresh()->status)->toBe(BookingStatus::Cancelled)
        ->and($this->booking->cancel_reason)->toBe('Permintaan customer');
});

it('batalkan wajib alasan', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.cancel', $this->booking), ['reason' => ''])
        ->assertSessionHasErrors(['reason']);
});

it('admin reschedule booking ke jadwal lain', function () {
    $target = TourSchedule::factory()->create([
        'tour_id' => $this->booking->tourSchedule->tour_id,
        'trip_date' => now()->addDays(20)->toDateString(),
        'quota' => 10,
        'booked_pax' => 0,
        'status' => ScheduleStatus::Open,
    ]);

    actingAs($this->admin)
        ->post(route('admin.bookings.reschedule', $this->booking), ['tour_schedule_id' => $target->id])
        ->assertSessionHas('success');

    expect($this->booking->refresh()->tour_schedule_id)->toBe($target->id);
});

it('admin catat pembayaran cash DP', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.cash', $this->booking), ['type' => 'dp'])
        ->assertSessionHas('success');

    $this->booking->refresh();
    expect($this->booking->payment_status->value)->toBe('dp_paid')
        ->and($this->booking->status)->toBe(BookingStatus::Confirmed);
});
