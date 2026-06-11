<?php

use App\Models\Setting;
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

it('menampilkan halaman pengaturan', function () {
    actingAs($this->superadmin)
        ->get(route('admin.settings.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/settings/index')->has('settings')->has('files'));
});

it('menolak admin biasa membuka pengaturan (superadmin only)', function () {
    actingAs($this->admin)
        ->get(route('admin.settings.edit'))
        ->assertForbidden();
});

it('menyimpan pengaturan', function () {
    actingAs($this->superadmin)
        ->put(route('admin.settings.update'), [
            'dp_percentage' => 45,
            'settlement_deadline_days' => 5,
            'booking_expiry_hours' => 12,
            'company_name' => 'PT Tripin Bahari',
            'brand_app_name' => 'Tripin',
            'social_whatsapp' => '6281234567890',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Setting::get('dp_percentage'))->toBe('45')
        ->and(Setting::get('company_name'))->toBe('PT Tripin Bahari')
        ->and(Setting::get('social_whatsapp'))->toBe('6281234567890');
});

it('memvalidasi field wajib (Indonesia)', function () {
    actingAs($this->superadmin)
        ->put(route('admin.settings.update'), [
            'dp_percentage' => 150,
            'company_name' => '',
            'brand_app_name' => '',
        ])
        ->assertSessionHasErrors(['dp_percentage', 'settlement_deadline_days', 'booking_expiry_hours', 'company_name', 'brand_app_name']);

    expect(session('errors')->first('company_name'))->toBe('nama usaha wajib diisi.');
});
