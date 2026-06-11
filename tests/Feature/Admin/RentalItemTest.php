<?php

use App\Models\RentalCategory;
use App\Models\RentalItem;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $this->category = RentalCategory::factory()->create(['is_active' => true]);
});

it('menampilkan index barang rental', function () {
    RentalItem::factory()->count(3)->create(['rental_category_id' => $this->category->id]);

    actingAs($this->admin)
        ->get(route('admin.rental-items.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/rental-items/index')->has('items.data', 3));
});

it('menolak staff membuat barang rental', function () {
    actingAs($this->staff)
        ->get(route('admin.rental-items.create'))
        ->assertForbidden();
});

it('menyimpan barang rental', function () {
    actingAs($this->admin)
        ->post(route('admin.rental-items.store'), [
            'rental_category_id' => $this->category->id,
            'name' => 'Snorkel Set Dewasa',
            'price_per_trip' => 50_000,
            'deposit_amount' => 100_000,
            'stock_qty' => 10,
            'track_units' => false,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.rental-items.index'))
        ->assertSessionHas('success');

    expect(RentalItem::where('name', 'Snorkel Set Dewasa')->where('price_per_trip', 50_000)->exists())->toBeTrue();
});

it('memvalidasi field wajib (Indonesia)', function () {
    actingAs($this->admin)
        ->post(route('admin.rental-items.store'), ['name' => '', 'stock_qty' => ''])
        ->assertSessionHasErrors(['rental_category_id', 'name', 'price_per_trip', 'stock_qty']);

    expect(session('errors')->first('name'))->toBe('nama barang wajib diisi.');
});

it('memperbarui barang rental', function () {
    $item = RentalItem::factory()->create(['rental_category_id' => $this->category->id, 'name' => 'Lama', 'stock_qty' => 5]);

    actingAs($this->admin)
        ->put(route('admin.rental-items.update', $item), [
            'rental_category_id' => $this->category->id,
            'name' => 'Baru',
            'price_per_trip' => 75_000,
            'deposit_amount' => 0,
            'stock_qty' => 12,
            'track_units' => false,
            'is_active' => false,
        ])
        ->assertRedirect(route('admin.rental-items.index'));

    $item->refresh();
    expect($item->name)->toBe('Baru')
        ->and($item->stock_qty)->toBe(12)
        ->and($item->is_active)->toBeFalse();
});

it('menghapus barang rental', function () {
    $item = RentalItem::factory()->create(['rental_category_id' => $this->category->id]);

    actingAs($this->admin)
        ->delete(route('admin.rental-items.destroy', $item))
        ->assertRedirect(route('admin.rental-items.index'));

    expect(RentalItem::find($item->id))->toBeNull();
});
