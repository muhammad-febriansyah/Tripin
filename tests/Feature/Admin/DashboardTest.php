<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\TourSchedule;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Str;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');
});

function makePaidPayment(PaymentDirection $direction, int $amount, ?Booking $booking = null): Payment
{
    return Payment::create([
        'code' => 'PY-'.Str::upper(Str::random(8)),
        'booking_id' => ($booking ?? Booking::factory()->create())->id,
        'type' => 'full',
        'method' => 'cash',
        'amount' => $amount,
        'direction' => $direction->value,
        'status' => PaymentStatus::Paid->value,
        'paid_at' => now(),
    ]);
}

it('menampilkan dashboard dengan semua prop ringkasan', function () {
    actingAs($this->staff)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/dashboard')
            ->has('stats')
            ->has('todayOps')
            ->has('cashFlow')
            ->has('receivables')
            ->has('bookingStatus')
            ->has('recentBookings')
            ->has('topTours')
            ->has('actionNeeded')
        );
});

it('menghitung arus kas bersih dari pembayaran masuk dikurangi keluar', function () {
    makePaidPayment(PaymentDirection::In, 500000);
    makePaidPayment(PaymentDirection::Out, 200000);

    actingAs($this->staff)
        ->get(route('admin.dashboard'))
        ->assertInertia(fn ($page) => $page
            ->where('cashFlow.in', 500000)
            ->where('cashFlow.out', 200000)
            ->where('cashFlow.net', 300000)
        );
});

it('menghitung sisa pelunasan booking aktif sebagai piutang', function () {
    $booking = Booking::factory()->create([
        'status' => BookingStatus::Confirmed->value,
        'grand_total' => 1000000,
    ]);
    makePaidPayment(PaymentDirection::In, 300000, $booking);

    actingAs($this->staff)
        ->get(route('admin.dashboard'))
        ->assertInertia(fn ($page) => $page->where('receivables', 700000));
});

it('menandai trip yang berangkat hari ini di operasional', function () {
    TourSchedule::factory()->create(['trip_date' => today()->toDateString()]);

    actingAs($this->staff)
        ->get(route('admin.dashboard'))
        ->assertInertia(fn ($page) => $page->has('todayOps.trips', 1));
});
