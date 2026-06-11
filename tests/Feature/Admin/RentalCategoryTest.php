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
});

it('menampilkan index kategori rental', function () {
    RentalCategory::factory()->count(2)->create();

    actingAs($this->admin)
        ->get(route('admin.rental-categories.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/rental-categories/index')->has('categories.data', 2));
});

it('menolak staff membuat kategori rental', function () {
    actingAs($this->staff)
        ->get(route('admin.rental-categories.create'))
        ->assertForbidden();
});

it('menyimpan kategori rental dan membuat slug', function () {
    actingAs($this->admin)
        ->post(route('admin.rental-categories.store'), ['name' => 'Snorkeling Gear', 'is_active' => true])
        ->assertRedirect(route('admin.rental-categories.index'))
        ->assertSessionHas('success');

    expect(RentalCategory::where('slug', 'snorkeling-gear')->exists())->toBeTrue();
});

it('memvalidasi nama wajib (Indonesia)', function () {
    actingAs($this->admin)
        ->post(route('admin.rental-categories.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);

    expect(session('errors')->first('name'))->toBe('nama kategori wajib diisi.');
});

it('memperbarui kategori rental', function () {
    $category = RentalCategory::factory()->create(['name' => 'Lama']);

    actingAs($this->admin)
        ->put(route('admin.rental-categories.update', $category), ['name' => 'Baru', 'is_active' => false])
        ->assertRedirect(route('admin.rental-categories.index'));

    expect($category->refresh()->name)->toBe('Baru')->and($category->is_active)->toBeFalse();
});

it('mencegah hapus kategori yang dipakai barang', function () {
    $category = RentalCategory::factory()->create();
    RentalItem::factory()->create(['rental_category_id' => $category->id]);

    actingAs($this->admin)
        ->delete(route('admin.rental-categories.destroy', $category))
        ->assertSessionHas('error');

    expect(RentalCategory::find($category->id))->not->toBeNull();
});

it('menghapus kategori rental kosong', function () {
    $category = RentalCategory::factory()->create();

    actingAs($this->admin)
        ->delete(route('admin.rental-categories.destroy', $category))
        ->assertRedirect(route('admin.rental-categories.index'));

    expect(RentalCategory::find($category->id))->toBeNull();
});
