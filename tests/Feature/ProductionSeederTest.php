<?php

use App\Models\Setting;
use App\Models\Tour;
use App\Models\User;
use Database\Seeders\ProductionSeeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

use function Pest\Laravel\seed;

it('men-seed role, permission, setting, dan satu superadmin tanpa data dummy', function () {
    seed(ProductionSeeder::class);

    expect(Role::count())->toBe(4)
        ->and(Permission::count())->toBe(28)
        ->and(Setting::get('dp_percentage'))->toBe('30')
        ->and(Tour::count())->toBe(0);

    $admin = User::where('email', 'superadmin@tripin.id')->first();
    expect($admin)->not->toBeNull()
        ->and($admin->hasRole('superadmin'))->toBeTrue()
        ->and($admin->email_verified_at)->not->toBeNull();
});

it('idempotent saat dijalankan ulang', function () {
    seed(ProductionSeeder::class);
    seed(ProductionSeeder::class);

    expect(User::where('email', 'superadmin@tripin.id')->count())->toBe(1)
        ->and(Role::count())->toBe(4);
});
