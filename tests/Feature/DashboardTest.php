<?php

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');
});

test('guests are redirected to the login page', function () {
    $response = $this->get(route('admin.dashboard'));
    $response->assertRedirect(route('login'));
});

test('the dashboard alias redirects to the admin dashboard', function () {
    $this->actingAs($this->admin);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect('/admin/dashboard');
});

test('authenticated users can visit the admin dashboard', function () {
    $this->actingAs($this->admin);

    $response = $this->get(route('admin.dashboard'));
    $response->assertOk();
});

test('the dashboard renders real summary props', function () {
    $this->actingAs($this->admin);

    $this->get(route('admin.dashboard'))
        ->assertInertia(fn ($page) => $page
            ->component('admin/dashboard')
            ->has('stats.bookings_today')
            ->has('stats.revenue_month')
            ->has('revenue30.values', 30)
            ->has('upcoming')
            ->has('waitingVerifications')
            ->has('dpDeadlines'));
});
