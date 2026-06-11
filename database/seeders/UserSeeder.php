<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $superadmin = User::updateOrCreate(
            ['email' => 'superadmin@tripin.test'],
            [
                'name' => 'Super Admin',
                'phone' => '081200000001',
                'password' => Hash::make('password'),
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );
        $superadmin->syncRoles('superadmin');

        $admin = User::updateOrCreate(
            ['email' => 'admin@tripin.test'],
            [
                'name' => 'Admin Tripin',
                'phone' => '081200000002',
                'password' => Hash::make('password'),
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );
        $admin->syncRoles('admin');

        $staff = User::updateOrCreate(
            ['email' => 'staff@tripin.test'],
            [
                'name' => 'Staff Operasional',
                'phone' => '081200000003',
                'password' => Hash::make('password'),
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );
        $staff->syncRoles('staff');
    }
}
