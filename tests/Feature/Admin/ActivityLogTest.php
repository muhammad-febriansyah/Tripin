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

it('menampilkan index log aktivitas dengan data', function () {
    activity()->by($this->superadmin)->event('created')->log('Menambahkan barang rental');

    actingAs($this->superadmin)
        ->get(route('admin.activity-logs.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/activity-logs/index')->has('logs.data', 1));
});

it('menolak admin biasa melihat log (superadmin only)', function () {
    actingAs($this->admin)
        ->get(route('admin.activity-logs.index'))
        ->assertForbidden();
});
