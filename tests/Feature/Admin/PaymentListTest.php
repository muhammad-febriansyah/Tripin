<?php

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

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');
    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 15]);
    $schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->addDays(7)->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    $booking = app(BookingService::class)->create([
        'tour' => $tour, 'tour_schedule_id' => $schedule->id, 'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']], 'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812'], 'scheme' => 'full',
    ]);
    app(PaymentService::class)->recordCash($booking, PaymentType::Full, $this->admin->id);
});

it('menampilkan semua pembayaran untuk admin', function () {
    actingAs($this->admin)
        ->get(route('admin.payments.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/payments/index')->has('payments.data', 1));
});

it('staff tidak boleh akses semua pembayaran', function () {
    actingAs($this->staff)
        ->get(route('admin.payments.index'))
        ->assertForbidden();
});

it('filter status pembayaran', function () {
    actingAs($this->admin)
        ->get(route('admin.payments.index', ['status' => 'paid']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('payments.data', 1)->where('payments.data.0.status', 'paid'));
});
