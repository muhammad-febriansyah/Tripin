<?php

use App\Models\About;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');
});

it('menampilkan form Tentang Kami untuk admin dan membuat baris singleton', function () {
    expect(About::count())->toBe(0);

    actingAs($this->admin)
        ->get(route('admin.about.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/about/edit')->has('about'));

    expect(About::count())->toBe(1);
});

it('menolak staff mengakses Tentang Kami', function () {
    actingAs($this->staff)
        ->get(route('admin.about.edit'))
        ->assertForbidden();
});

it('memperbarui konten Tentang Kami beserta seksi berulang', function () {
    About::current();

    actingAs($this->admin)
        ->put(route('admin.about.update'), [
            'hero_title' => 'Tentang Tripin',
            'hero_subtitle' => 'Travel partner terpercaya.',
            'story' => '<p>Cerita kami.</p>',
            'vision' => 'Visi kami.',
            'mission' => '<ul><li>Misi 1</li></ul>',
            'stats' => [
                ['icon' => 'ship', 'value' => '1.200+', 'label' => 'Trip'],
                ['icon' => 'users', 'value' => '18.500+', 'label' => 'Pelanggan'],
            ],
            'values' => [
                ['icon' => 'shieldCheck', 'title' => 'Aman', 'description' => 'Keselamatan utama.'],
            ],
            'team' => [
                ['name' => 'Bayu', 'role' => 'CEO', 'photo' => null, 'bio' => 'Founder.'],
            ],
            'milestones' => [
                ['year' => '2016', 'title' => 'Mulai', 'description' => 'Trip pertama.'],
            ],
            'cta_title' => 'Ayo jelajah',
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.about.edit'))
        ->assertSessionHas('success');

    $about = About::current()->refresh();

    expect($about->hero_title)->toBe('Tentang Tripin')
        ->and($about->stats)->toHaveCount(2)
        ->and($about->stats[0]['value'])->toBe('1.200+')
        ->and($about->team[0]['name'])->toBe('Bayu')
        ->and($about->milestones[0]['year'])->toBe('2016');
});

it('memvalidasi judul hero wajib dan struktur statistik', function () {
    About::current();

    actingAs($this->admin)
        ->put(route('admin.about.update'), [
            'hero_title' => '',
            'stats' => [['icon' => 'ship', 'value' => '', 'label' => 'Trip']],
        ])
        ->assertSessionHasErrors(['hero_title', 'stats.0.value']);
});

it('mengunggah gambar hero dan foto tim ke storage', function () {
    Storage::fake('public');
    About::current();

    actingAs($this->admin)
        ->put(route('admin.about.update'), [
            'hero_title' => 'Tentang Tripin',
            'hero_image_upload' => UploadedFile::fake()->image('hero.jpg', 800, 450),
            'team' => [
                ['name' => 'Bayu', 'role' => 'CEO', 'photo' => null, 'photo_upload' => UploadedFile::fake()->image('bayu.jpg', 300, 300), 'bio' => 'Founder.'],
            ],
        ])
        ->assertRedirect(route('admin.about.edit'))
        ->assertSessionHas('success');

    $about = About::current()->refresh();

    expect($about->hero_image)->not->toBeNull()
        ->and($about->team[0]['photo'])->not->toBeNull();

    Storage::disk('public')->assertExists($about->hero_image);
    Storage::disk('public')->assertExists($about->team[0]['photo']);
});
