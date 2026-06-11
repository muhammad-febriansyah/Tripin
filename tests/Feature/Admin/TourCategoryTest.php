<?php

use App\Models\Tour;
use App\Models\TourCategory;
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

it('menampilkan index kategori tour untuk admin', function () {
    TourCategory::factory()->count(3)->create();

    actingAs($this->admin)
        ->get(route('admin.tour-categories.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/tour-categories/index')->has('categories.data', 3));
});

it('menolak staff mengelola kategori tour', function () {
    actingAs($this->staff)
        ->get(route('admin.tour-categories.create'))
        ->assertForbidden();
});

it('menyimpan kategori tour baru', function () {
    actingAs($this->admin)
        ->post(route('admin.tour-categories.store'), ['name' => 'Open Trip Pulau', 'is_active' => true])
        ->assertRedirect(route('admin.tour-categories.index'))
        ->assertSessionHas('success');

    expect(TourCategory::where('name', 'Open Trip Pulau')->where('slug', 'open-trip-pulau')->exists())->toBeTrue();
});

it('memvalidasi nama wajib dengan pesan Indonesia', function () {
    actingAs($this->admin)
        ->post(route('admin.tour-categories.store'), ['name' => ''])
        ->assertSessionHasErrors(['name']);

    expect(session('errors')->first('name'))->toBe('nama kategori wajib diisi.');
});

it('menolak nama kategori duplikat', function () {
    TourCategory::factory()->create(['name' => 'Pantai']);

    actingAs($this->admin)
        ->post(route('admin.tour-categories.store'), ['name' => 'Pantai'])
        ->assertSessionHasErrors(['name']);
});

it('memperbarui kategori tour', function () {
    $category = TourCategory::factory()->create(['name' => 'Lama']);

    actingAs($this->admin)
        ->put(route('admin.tour-categories.update', $category), ['name' => 'Baru', 'is_active' => false])
        ->assertRedirect(route('admin.tour-categories.index'));

    expect($category->refresh()->name)->toBe('Baru')
        ->and($category->slug)->toBe('baru')
        ->and($category->is_active)->toBeFalse();
});

it('menghapus kategori tanpa tour', function () {
    $category = TourCategory::factory()->create();

    actingAs($this->admin)
        ->delete(route('admin.tour-categories.destroy', $category))
        ->assertRedirect(route('admin.tour-categories.index'));

    expect(TourCategory::find($category->id))->toBeNull();
});

it('mencegah hapus kategori yang masih dipakai tour', function () {
    $category = TourCategory::factory()->create();
    Tour::factory()->create(['tour_category_id' => $category->id]);

    actingAs($this->admin)
        ->delete(route('admin.tour-categories.destroy', $category))
        ->assertSessionHas('error');

    expect(TourCategory::find($category->id))->not->toBeNull();
});
