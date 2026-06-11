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

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 10, 'name' => 'Open Pahawang']);
    $schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    $booking = app(BookingService::class)->create([
        'tour' => $tour, 'tour_schedule_id' => $schedule->id, 'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']], 'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812'], 'scheme' => 'full',
    ]);
    app(PaymentService::class)->recordCash($booking, PaymentType::Full, $this->admin->id); // paid 1jt hari ini
});

it('menampilkan laporan dengan pendapatan periode', function () {
    actingAs($this->admin)
        ->get(route('admin.reports.index', ['from' => now()->toDateString(), 'to' => now()->toDateString()]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/reports/index')
            ->where('revenue.total', 1_000_000)
            ->where('revenue.count', 1)
            ->where('occupancy.booked', 2));
});

it('staff tidak boleh akses laporan', function () {
    actingAs($this->staff)
        ->get(route('admin.reports.index'))
        ->assertForbidden();
});

it('export excel menghasilkan unduhan', function () {
    actingAs($this->admin)
        ->get(route('admin.reports.export', ['from' => now()->toDateString(), 'to' => now()->toDateString()]))
        ->assertOk()
        ->assertDownload();
});

it('periode lain pendapatan nol', function () {
    actingAs($this->admin)
        ->get(route('admin.reports.index', ['from' => now()->subMonths(2)->toDateString(), 'to' => now()->subMonths(2)->endOfMonth()->toDateString()]))
        ->assertInertia(fn ($page) => $page->where('revenue.total', 0));
});
