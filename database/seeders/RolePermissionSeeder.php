<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Daftar permission per modul.
     *
     * @var list<string>
     */
    protected array $permissions = [
        // Master tour
        'tours.view', 'tours.manage',
        'tour-categories.view', 'tour-categories.manage',
        'schedules.view', 'schedules.manage',
        // Master rental
        'rental-categories.view', 'rental-categories.manage',
        'rental-items.view', 'rental-items.manage',
        // Transaksi
        'bookings.view', 'bookings.manage',
        'payments.view', 'payments.verify',
        // Operasional hari H
        'operations.checkin', 'operations.handover', 'operations.return',
        // Laporan
        'reports.view',
        // Konten halaman statis
        'pages.view', 'pages.manage',
        'faqs.view', 'faqs.manage',
        'testimonials.view', 'testimonials.manage',
        // Pengaturan
        'bank-accounts.manage', 'settings.manage', 'users.manage', 'activity-logs.view',
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach ($this->permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $superadmin = Role::findOrCreate('superadmin', 'web');
        $admin = Role::findOrCreate('admin', 'web');
        $staff = Role::findOrCreate('staff', 'web');
        // Customer: akun publik, tanpa permission admin.
        Role::findOrCreate('customer', 'web');

        // Superadmin: semua permission.
        $superadmin->syncPermissions(Permission::all());

        // Admin: semua kecuali settings/user/rekening/log.
        $admin->syncPermissions(array_diff($this->permissions, [
            'bank-accounts.manage', 'settings.manage', 'users.manage', 'activity-logs.view',
        ]));

        // Staff: operasional + lihat booking saja.
        $staff->syncPermissions([
            'bookings.view',
            'schedules.view',
            'rental-items.view',
            'operations.checkin', 'operations.handover', 'operations.return',
        ]);
    }
}
