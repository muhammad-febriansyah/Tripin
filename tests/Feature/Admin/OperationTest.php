<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentType;
use App\Enums\RentalItemStatus;
use App\Models\Booking;
use App\Models\RentalItem;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');
});

function checkedInBookingWithItem(int $depositTotal, int $depositSnapshot, string $itemStatus = 'reserved', bool $track = false): array
{
    $booking = Booking::factory()->create([
        'status' => BookingStatus::CheckedIn->value,
        'deposit_total' => $depositTotal,
    ]);
    $rentalItem = RentalItem::factory()->create(['track_units' => $track]);
    $bri = $booking->rentalItems()->create([
        'rental_item_id' => $rentalItem->id,
        'qty' => 1,
        'price_snapshot' => 50000,
        'deposit_snapshot' => $depositSnapshot,
        'status' => $itemStatus,
    ]);

    return [$booking, $bri];
}

it('menyerahkan barang non-unit ke customer', function () {
    [, $bri] = checkedInBookingWithItem(100000, 100000, 'reserved');

    actingAs($this->staff)
        ->post(route('admin.handover.item', $bri), ['unit_ids' => []])
        ->assertRedirect();

    expect($bri->refresh()->status)->toBe(RentalItemStatus::HandedOver)
        ->and($bri->handed_over_by)->toBe($this->staff->id);
});

it('menolak serah terima bila booking belum check-in', function () {
    $booking = Booking::factory()->create(['status' => BookingStatus::Confirmed->value]);
    $item = RentalItem::factory()->create();
    $bri = $booking->rentalItems()->create([
        'rental_item_id' => $item->id, 'qty' => 1, 'price_snapshot' => 1000, 'deposit_snapshot' => 0, 'status' => 'reserved',
    ]);

    actingAs($this->staff)
        ->post(route('admin.handover.item', $bri), ['unit_ids' => []])
        ->assertSessionHas('error');

    expect($bri->refresh()->status)->toBe(RentalItemStatus::Reserved);
});

it('memproses pengembalian baik dan menyelesaikan booking dengan refund deposit penuh', function () {
    [$booking, $bri] = checkedInBookingWithItem(100000, 100000, 'handed_over');

    actingAs($this->staff)
        ->post(route('admin.returns.process', $booking), [
            'returns' => [['booking_rental_item_id' => $bri->id, 'condition' => 'good', 'returned_qty' => 1, 'penalty_amount' => 0]],
        ])
        ->assertRedirect(route('admin.returns.index'));

    expect($bri->refresh()->status)->toBe(RentalItemStatus::Returned)
        ->and($booking->refresh()->status)->toBe(BookingStatus::Completed);

    $refund = $booking->payments()->where('type', PaymentType::DepositRefund->value)->first();
    expect($refund)->not->toBeNull()
        ->and($refund->amount)->toBe(100000)
        ->and($refund->direction)->toBe(PaymentDirection::Out);
});

it('memotong refund deposit dengan denda kerusakan', function () {
    [$booking, $bri] = checkedInBookingWithItem(100000, 100000, 'handed_over');

    actingAs($this->staff)
        ->post(route('admin.returns.process', $booking), [
            'returns' => [['booking_rental_item_id' => $bri->id, 'condition' => 'damaged', 'returned_qty' => 1, 'penalty_amount' => 30000]],
        ])
        ->assertRedirect();

    expect($bri->refresh()->status)->toBe(RentalItemStatus::Damaged);
    expect($booking->payments()->where('type', PaymentType::DepositRefund->value)->first()->amount)->toBe(70000);
});

it('membuat tagihan penalty bila denda melebihi deposit', function () {
    [$booking, $bri] = checkedInBookingWithItem(50000, 50000, 'handed_over');

    actingAs($this->staff)
        ->post(route('admin.returns.process', $booking), [
            'returns' => [['booking_rental_item_id' => $bri->id, 'condition' => 'lost', 'returned_qty' => 0, 'penalty_amount' => 80000]],
        ])
        ->assertRedirect();

    expect($booking->refresh()->status)->toBe(BookingStatus::Completed)
        ->and($booking->payments()->where('type', PaymentType::DepositRefund->value)->exists())->toBeFalse()
        ->and($booking->payments()->where('type', PaymentType::Penalty->value)->first()->amount)->toBe(30000);
});

it('menampilkan halaman serah terima', function () {
    [$booking] = checkedInBookingWithItem(0, 0, 'reserved');

    actingAs($this->staff)
        ->get(route('admin.handover.show', $booking))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/handover/show')->has('items', 1));
});
