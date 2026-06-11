<?php

use App\Models\Faq;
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

it('menampilkan index FAQ untuk admin', function () {
    Faq::factory()->count(3)->create();

    actingAs($this->admin)
        ->get(route('admin.faqs.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/faqs/index')->has('faqs.data', 3));
});

it('menolak staff mengelola FAQ', function () {
    actingAs($this->staff)
        ->get(route('admin.faqs.create'))
        ->assertForbidden();
});

it('menyimpan FAQ baru', function () {
    actingAs($this->admin)
        ->post(route('admin.faqs.store'), [
            'question' => 'Bagaimana cara booking?',
            'answer' => 'Pilih trip lalu bayar.',
            'sort_order' => 2,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.faqs.index'))
        ->assertSessionHas('success');

    expect(Faq::where('question', 'Bagaimana cara booking?')->where('sort_order', 2)->exists())->toBeTrue();
});

it('memvalidasi pertanyaan & jawaban wajib', function () {
    actingAs($this->admin)
        ->post(route('admin.faqs.store'), ['question' => '', 'answer' => ''])
        ->assertSessionHasErrors(['question', 'answer']);
});

it('memperbarui FAQ', function () {
    $faq = Faq::factory()->create(['question' => 'Lama?']);

    actingAs($this->admin)
        ->put(route('admin.faqs.update', $faq), [
            'question' => 'Berapa lama?',
            'answer' => 'Sehari penuh.',
            'sort_order' => 0,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.faqs.index'));

    expect($faq->refresh()->question)->toBe('Berapa lama?');
});

it('menghapus FAQ', function () {
    $faq = Faq::factory()->create();

    actingAs($this->admin)
        ->delete(route('admin.faqs.destroy', $faq))
        ->assertRedirect(route('admin.faqs.index'));

    expect(Faq::find($faq->id))->toBeNull();
});

it('menampilkan halaman FAQ publik dengan hanya FAQ aktif terurut', function () {
    Faq::factory()->create(['question' => 'Aktif', 'sort_order' => 1, 'is_active' => true]);
    Faq::factory()->create(['question' => 'Nonaktif', 'is_active' => false]);

    $this->get(route('faq'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/faq')->has('faqs', 1));
});
