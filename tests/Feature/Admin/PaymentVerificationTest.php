<?php

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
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

    $payments = app(PaymentService::class);
    $this->payment = $payments->initiate($booking, PaymentType::Full, PaymentMethod::ManualTransfer, null);
    $payments->submitProof($this->payment, 'payment-proofs/x.jpg');
});

it('menampilkan daftar pembayaran menunggu verifikasi', function () {
    actingAs($this->admin)
        ->get(route('admin.payments.verification'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/payments/verification')->has('payments.data', 1));
});

it('staff tidak boleh akses verifikasi', function () {
    actingAs($this->staff)
        ->get(route('admin.payments.verification'))
        ->assertForbidden();
});

it('verifikasi pembayaran → paid & booking confirmed', function () {
    actingAs($this->admin)
        ->post(route('admin.payments.verify', $this->payment))
        ->assertSessionHas('success');

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)
        ->and($this->payment->booking->refresh()->payment_status->value)->toBe('paid');
});

it('tolak wajib alasan', function () {
    actingAs($this->admin)
        ->post(route('admin.payments.reject', $this->payment), ['reason' => ''])
        ->assertSessionHasErrors(['reason']);
});

it('tolak pembayaran dengan alasan', function () {
    actingAs($this->admin)
        ->post(route('admin.payments.reject', $this->payment), ['reason' => 'Nominal tidak sesuai'])
        ->assertSessionHas('success');

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Rejected)
        ->and($this->payment->rejected_reason)->toBe('Nominal tidak sesuai');
});

it('badge counter waiting verification tampil ke admin', function () {
    actingAs($this->admin)
        ->get(route('admin.bookings.index'))
        ->assertInertia(fn ($page) => $page->where('badges.payments_waiting', 1));
});
