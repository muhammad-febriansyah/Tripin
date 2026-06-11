<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder produksi: hanya role/permission, setting default, dan satu akun superadmin.
 * TANPA data dummy. Jalankan: php artisan db:seed --class=ProductionSeeder --force
 */
class ProductionSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            SettingSeeder::class,
        ]);

        $email = env('TRIPIN_SUPERADMIN_EMAIL', 'superadmin@tripin.id');
        $password = env('TRIPIN_SUPERADMIN_PASSWORD', 'password');

        $superadmin = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => env('TRIPIN_SUPERADMIN_NAME', 'Super Admin'),
                'phone' => env('TRIPIN_SUPERADMIN_PHONE', '081200000000'),
                'password' => Hash::make($password),
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );
        $superadmin->syncRoles('superadmin');
    }
}
