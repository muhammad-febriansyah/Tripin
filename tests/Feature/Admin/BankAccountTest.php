<?php

use App\Models\BankAccount;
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

it('menampilkan index rekening untuk superadmin', function () {
    BankAccount::factory()->count(2)->create();

    actingAs($this->superadmin)
        ->get(route('admin.bank-accounts.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/bank-accounts/index')->has('accounts.data', 2));
});

it('menolak admin mengakses rekening bank', function () {
    actingAs($this->admin)
        ->get(route('admin.bank-accounts.index'))
        ->assertForbidden();
});

it('menyimpan rekening bank', function () {
    actingAs($this->superadmin)
        ->post(route('admin.bank-accounts.store'), [
            'bank_name' => 'BCA',
            'account_number' => '1234567890',
            'account_holder' => 'PT Tripin',
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.bank-accounts.index'))
        ->assertSessionHas('success');

    expect(BankAccount::where('account_number', '1234567890')->exists())->toBeTrue();
});

it('memvalidasi field wajib dengan pesan Indonesia', function () {
    actingAs($this->superadmin)
        ->post(route('admin.bank-accounts.store'), [])
        ->assertSessionHasErrors(['bank_name', 'account_number', 'account_holder']);

    expect(session('errors')->first('account_number'))->toBe('nomor rekening wajib diisi.');
});

it('memperbarui rekening bank', function () {
    $account = BankAccount::factory()->create(['bank_name' => 'BCA']);

    actingAs($this->superadmin)
        ->put(route('admin.bank-accounts.update', $account), [
            'bank_name' => 'Mandiri',
            'account_number' => $account->account_number,
            'account_holder' => $account->account_holder,
            'is_active' => false,
        ])
        ->assertRedirect(route('admin.bank-accounts.index'));

    expect($account->refresh()->bank_name)->toBe('Mandiri')->and($account->is_active)->toBeFalse();
});

it('menghapus rekening bank', function () {
    $account = BankAccount::factory()->create();

    actingAs($this->superadmin)
        ->delete(route('admin.bank-accounts.destroy', $account))
        ->assertRedirect(route('admin.bank-accounts.index'));

    expect(BankAccount::find($account->id))->toBeNull();
});
