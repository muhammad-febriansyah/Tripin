<?php

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->superadmin = User::factory()->create(['email_verified_at' => now()]);
    $this->superadmin->assignRole('superadmin');

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');
});

it('menampilkan index pengguna', function () {
    actingAs($this->superadmin)
        ->get(route('admin.users.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/users/index')->has('users.data'));
});

it('menolak admin biasa mengelola pengguna (superadmin only)', function () {
    actingAs($this->admin)
        ->get(route('admin.users.index'))
        ->assertForbidden();
});

it('menyimpan pengguna baru dengan peran', function () {
    actingAs($this->superadmin)
        ->post(route('admin.users.store'), [
            'name' => 'Rina Operator',
            'email' => 'rina@tripin.id',
            'phone' => '08123456789',
            'role' => 'staff',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
            'is_active' => true,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.users.index'))
        ->assertSessionHas('success');

    $user = User::where('email', 'rina@tripin.id')->first();
    expect($user)->not->toBeNull()
        ->and($user->hasRole('staff'))->toBeTrue()
        ->and($user->email_verified_at)->not->toBeNull();
});

it('memvalidasi field wajib (Indonesia)', function () {
    actingAs($this->superadmin)
        ->post(route('admin.users.store'), ['name' => '', 'email' => '', 'role' => ''])
        ->assertSessionHasErrors(['name', 'email', 'role', 'password']);

    expect(session('errors')->first('name'))->toBe('nama wajib diisi.');
});

it('memperbarui pengguna dan ganti peran tanpa ubah sandi', function () {
    $user = User::factory()->create(['name' => 'Lama']);
    $user->assignRole('staff');

    actingAs($this->superadmin)
        ->put(route('admin.users.update', $user), [
            'name' => 'Baru',
            'email' => $user->email,
            'role' => 'admin',
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.users.index'));

    $user->refresh();
    expect($user->name)->toBe('Baru')
        ->and($user->hasRole('admin'))->toBeTrue()
        ->and($user->hasRole('staff'))->toBeFalse();
});

it('mencegah hapus akun sendiri', function () {
    actingAs($this->superadmin)
        ->delete(route('admin.users.destroy', $this->superadmin))
        ->assertSessionHas('error');

    expect(User::find($this->superadmin->id))->not->toBeNull();
});

it('menghapus pengguna lain', function () {
    $target = User::factory()->create();
    $target->assignRole('staff');

    actingAs($this->superadmin)
        ->delete(route('admin.users.destroy', $target))
        ->assertRedirect(route('admin.users.index'));

    expect(User::find($target->id))->toBeNull();
});
