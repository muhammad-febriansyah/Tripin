<?php

use App\Models\Setting;
use App\Models\User;
use App\Services\SettingService;
use Database\Seeders\SettingSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\seed;

beforeEach(function () {
    $this->service = app(SettingService::class);
});

it('men-seed key SEO, branding, sosmed, dan google embed', function () {
    seed(SettingSeeder::class);

    $expected = [
        'seo_title', 'seo_description', 'seo_keywords', 'seo_og_image',
        'brand_app_name', 'brand_logo', 'brand_favicon',
        'social_instagram', 'social_facebook', 'social_tiktok', 'social_youtube', 'social_whatsapp', 'social_x',
        'google_maps_embed', 'google_analytics_id', 'google_tag_manager_id', 'google_site_verification',
    ];

    foreach ($expected as $key) {
        expect(Setting::query()->where('key', $key)->exists())->toBeTrue("key {$key} harus ada");
    }
});

it('membaca setting per grup tanpa prefix', function () {
    Setting::put('social_instagram', '@tripin');
    Setting::put('social_facebook', 'tripin.id');
    $this->service->forgetCache();

    $social = $this->service->group('social_');

    expect($social)->toHaveKeys(['instagram', 'facebook'])
        ->and($social['instagram'])->toBe('@tripin');
});

it('menyimpan banyak setting sekaligus dan membersihkan cache', function () {
    $this->service->set([
        'seo_title' => 'Judul Baru',
        'social_whatsapp' => '628111',
    ]);

    expect($this->service->get('seo_title'))->toBe('Judul Baru')
        ->and($this->service->get('social_whatsapp'))->toBe('628111');
});

it('tidak menimpa setting yang sudah diisi saat re-seed', function () {
    Setting::put('seo_title', 'Punya Admin');

    seed(SettingSeeder::class);

    expect(Setting::get('seo_title'))->toBe('Punya Admin');
});

it('mengunggah logo ke public disk dan menyimpan path', function () {
    Storage::fake('public');

    $path = $this->service->putImage('brand_logo', UploadedFile::fake()->image('logo.png'));

    Storage::disk('public')->assertExists($path);
    expect($this->service->get('brand_logo'))->toBe($path)
        ->and($this->service->fileUrl('brand_logo'))->toContain($path);
});

it('mengganti logo lama menghapus file sebelumnya', function () {
    Storage::fake('public');

    $first = $this->service->putImage('brand_logo', UploadedFile::fake()->image('a.png'));
    $second = $this->service->putImage('brand_logo', UploadedFile::fake()->image('b.png'));

    Storage::disk('public')->assertMissing($first);
    Storage::disk('public')->assertExists($second);
});

it('mengekspos avatar_url null saat user belum punya avatar', function () {
    $user = User::factory()->create(['avatar' => null]);

    expect($user->avatar_url)->toBeNull();
});

it('mengekspos avatar_url ketika avatar diisi', function () {
    Storage::fake('public');
    $user = User::factory()->create(['avatar' => 'avatars/foo.png']);

    expect($user->avatar_url)->toContain('avatars/foo.png');
});
