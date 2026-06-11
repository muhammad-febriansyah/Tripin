<?php

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\RentalItemStatus;
use App\Enums\ReturnCondition;
use App\Enums\ScheduleStatus;
use App\Enums\UnitCondition;
use App\Models\Booking;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\DemoDataSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingSeeder;
use Database\Seeders\UserSeeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

use function Pest\Laravel\seed;

$enums = [
    PricingType::class,
    ScheduleStatus::class,
    BookingStatus::class,
    BookingPaymentStatus::class,
    RentalItemStatus::class,
    UnitCondition::class,
    ReturnCondition::class,
    PaymentType::class,
    PaymentMethod::class,
    PaymentDirection::class,
    PaymentStatus::class,
];

it('memberi label dan warna Indonesia untuk setiap case enum', function (string $enum) {
    $validColors = ['gray', 'green', 'red', 'yellow', 'blue', 'orange', 'purple'];

    foreach ($enum::cases() as $case) {
        expect($case->label())->toBeString()->not->toBeEmpty();
        expect($case->color())->toBeIn($validColors);
    }
})->with($enums);

it('menyimpan uang booking sebagai integer rupiah', function () {
    $booking = Booking::factory()->create([
        'grand_total' => 1_250_000,
        'dp_amount' => 375_000,
    ]);

    expect($booking->refresh()->grand_total)->toBe(1_250_000)
        ->and($booking->dp_amount)->toBe(375_000)
        ->and($booking->status)->toBe(BookingStatus::Pending);
});

it('men-seed role, permission, dan setting default', function () {
    seed([RolePermissionSeeder::class, SettingSeeder::class]);

    expect(Role::count())->toBe(4)
        ->and(Permission::count())->toBe(28)
        ->and(Setting::get('dp_percentage'))->toBe('30')
        ->and(Setting::get('company_name'))->toBe('Tripin');
});

it('memberi permission sesuai matriks role', function () {
    seed([RolePermissionSeeder::class, SettingSeeder::class, UserSeeder::class, DemoDataSeeder::class]);

    $superadmin = User::where('email', 'superadmin@tripin.test')->first();
    $admin = User::where('email', 'admin@tripin.test')->first();
    $staff = User::where('email', 'staff@tripin.test')->first();

    expect($superadmin->can('settings.manage'))->toBeTrue()
        ->and($admin->can('settings.manage'))->toBeFalse()
        ->and($admin->can('bookings.manage'))->toBeTrue()
        ->and($staff->can('operations.checkin'))->toBeTrue()
        ->and($staff->can('bookings.manage'))->toBeFalse();
});
