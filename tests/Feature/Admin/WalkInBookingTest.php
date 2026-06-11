<?php

use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\Booking;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Models\User;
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

    $this->tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 350_000, 'min_pax' => 1, 'max_pax' => 15]);
    $this->schedule = TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'trip_date' => now()->addDays(7)->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);
    $this->item = RentalItem::factory()->create(['stock_qty' => 5, 'price_per_trip' => 50_000, 'deposit_amount' => 100_000, 'is_active' => true]);
});

it('menampilkan form walk-in untuk admin', function () {
    actingAs($this->admin)
        ->get(route('admin.bookings.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/bookings/create')->has('tours')->has('schedules')->has('rentalItems'));
});

it('staff tidak boleh akses form walk-in', function () {
    actingAs($this->staff)
        ->get(route('admin.bookings.create'))
        ->assertForbidden();
});

it('admin membuat booking walk-in open trip', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.store'), [
            'tour_id' => $this->tour->id,
            'tour_schedule_id' => $this->schedule->id,
            'pax_count' => 2,
            'passengers' => [['name' => 'Budi'], ['name' => 'Sari']],
            'rentals' => [['rental_item_id' => $this->item->id, 'qty' => 2]],
            'customer' => ['name' => 'Budi', 'phone' => '08123'],
            'scheme' => 'dp',
            'discount' => 0,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $booking = Booking::query()->latest('id')->first();
    expect($booking)->not->toBeNull()
        ->and($booking->created_by)->toBe($this->admin->id)
        ->and($booking->grand_total)->toBe(2 * 350_000 + 2 * 50_000 + 2 * 100_000)
        ->and($booking->rentalItems()->count())->toBe(1)
        ->and($booking->passengers()->count())->toBe(2);
});

it('memvalidasi field wajib walk-in', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.store'), ['pax_count' => 0])
        ->assertSessionHasErrors(['tour_id', 'pax_count', 'customer.name', 'customer.phone', 'scheme']);
});

it('error bisnis (kuota kurang) ditangani', function () {
    actingAs($this->admin)
        ->post(route('admin.bookings.store'), [
            'tour_id' => $this->tour->id,
            'tour_schedule_id' => $this->schedule->id,
            'pax_count' => 11,
            'customer' => ['name' => 'X', 'phone' => '08'],
            'scheme' => 'full',
        ])
        ->assertSessionHas('error');

    expect(Booking::count())->toBe(0);
});
