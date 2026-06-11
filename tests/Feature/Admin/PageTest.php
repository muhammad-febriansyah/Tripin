<?php

use App\Models\Page;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');
});

it('menampilkan index halaman statis untuk admin', function () {
    Page::factory()->count(2)->create();

    actingAs($this->admin)
        ->get(route('admin.pages.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/pages/index')->has('pages', 2));
});

it('menolak staff mengelola halaman statis', function () {
    $page = Page::factory()->create();

    actingAs($this->staff)
        ->get(route('admin.pages.edit', $page))
        ->assertForbidden();
});

it('menampilkan form edit halaman', function () {
    $page = Page::factory()->create(['title' => 'Syarat & Ketentuan']);

    actingAs($this->admin)
        ->get(route('admin.pages.edit', $page))
        ->assertOk()
        ->assertInertia(fn ($p) => $p->component('admin/pages/edit')->where('page.title', 'Syarat & Ketentuan'));
});

it('memperbarui judul dan isi halaman', function () {
    $page = Page::factory()->create();

    actingAs($this->admin)
        ->put(route('admin.pages.update', $page), [
            'title' => 'Kebijakan Privasi',
            'content' => '<h2>Bagian 1</h2><p>Isi kebijakan privasi.</p>',
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.pages.index'))
        ->assertSessionHas('success');

    expect($page->refresh())
        ->title->toBe('Kebijakan Privasi')
        ->content->toContain('<h2>Bagian 1</h2>')
        ->is_active->toBeTrue();
});

it('memvalidasi judul dan isi wajib diisi', function () {
    $page = Page::factory()->create();

    actingAs($this->admin)
        ->put(route('admin.pages.update', $page), ['title' => '', 'content' => ''])
        ->assertSessionHasErrors(['title', 'content']);
});
