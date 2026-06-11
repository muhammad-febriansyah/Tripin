<?php

use App\Enums\UnitCondition;
use App\Models\RentalItem;
use App\Models\RentalUnit;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $this->item = RentalItem::factory()->tracked()->create();
});

it('menampilkan halaman kelola unit', function () {
    RentalUnit::factory()->count(2)->create(['rental_item_id' => $this->item->id]);

    actingAs($this->admin)
        ->get(route('admin.rental-items.units.index', $this->item))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/rental-items/units/index')->has('units', 2));
});

it('menolak staff menambah unit', function () {
    actingAs($this->staff)
        ->post(route('admin.rental-items.units.store', $this->item), ['unit_code' => 'GP12-001', 'condition' => 'good', 'is_active' => true])
        ->assertForbidden();
});

it('menambah unit', function () {
    actingAs($this->admin)
        ->post(route('admin.rental-items.units.store', $this->item), ['unit_code' => 'GP12-001', 'condition' => 'good', 'is_active' => true])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    expect(RentalUnit::where('unit_code', 'GP12-001')->where('rental_item_id', $this->item->id)->exists())->toBeTrue();
});

it('memvalidasi kode unit unik', function () {
    RentalUnit::factory()->create(['rental_item_id' => $this->item->id, 'unit_code' => 'DUP-1']);

    actingAs($this->admin)
        ->post(route('admin.rental-items.units.store', $this->item), ['unit_code' => 'DUP-1', 'condition' => 'good'])
        ->assertSessionHasErrors(['unit_code']);
});

it('memperbarui kondisi unit', function () {
    $unit = RentalUnit::factory()->create(['rental_item_id' => $this->item->id, 'condition' => UnitCondition::Good]);

    actingAs($this->admin)
        ->put(route('admin.rental-items.units.update', [$this->item, $unit]), ['condition' => 'damaged', 'is_active' => false])
        ->assertSessionHas('success');

    $unit->refresh();
    expect($unit->condition)->toBe(UnitCondition::Damaged)->and($unit->is_active)->toBeFalse();
});

it('menghapus unit', function () {
    $unit = RentalUnit::factory()->create(['rental_item_id' => $this->item->id]);

    actingAs($this->admin)
        ->delete(route('admin.rental-items.units.destroy', [$this->item, $unit]))
        ->assertSessionHas('success');

    expect(RentalUnit::find($unit->id))->toBeNull();
});
