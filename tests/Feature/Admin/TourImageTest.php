<?php

use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourImage;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
    Storage::fake('public');

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $this->tour = Tour::factory()->create(['tour_category_id' => TourCategory::factory()]);
});

it('menolak staff mengunggah gambar', function () {
    actingAs($this->staff)
        ->post(route('admin.tours.images.store', $this->tour), ['images' => [UploadedFile::fake()->image('a.jpg')]])
        ->assertForbidden();
});

it('mengunggah gambar dan menjadikan yang pertama sebagai sampul', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.images.store', $this->tour), [
            'images' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.jpg')],
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $images = $this->tour->images()->orderBy('sort_order')->get();

    expect($images)->toHaveCount(2)
        ->and($images[0]->is_cover)->toBeTrue()
        ->and($images[1]->is_cover)->toBeFalse();

    Storage::disk('public')->assertExists($images[0]->path);
});

it('tidak mengubah sampul saat menambah gambar baru', function () {
    actingAs($this->admin)->post(route('admin.tours.images.store', $this->tour), ['images' => [UploadedFile::fake()->image('a.jpg')]]);
    $first = $this->tour->images()->first();

    actingAs($this->admin)->post(route('admin.tours.images.store', $this->tour), ['images' => [UploadedFile::fake()->image('b.jpg')]]);

    expect($this->tour->images()->where('is_cover', true)->count())->toBe(1)
        ->and($first->refresh()->is_cover)->toBeTrue();
});

it('mengubah gambar sampul', function () {
    actingAs($this->admin)->post(route('admin.tours.images.store', $this->tour), [
        'images' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.jpg')],
    ]);
    $second = $this->tour->images()->orderBy('sort_order')->get()[1];

    actingAs($this->admin)
        ->put(route('admin.tour-images.cover', $second))
        ->assertRedirect();

    expect($second->refresh()->is_cover)->toBeTrue()
        ->and($this->tour->images()->where('is_cover', true)->count())->toBe(1);
});

it('menghapus gambar dan mempromosikan sampul baru', function () {
    actingAs($this->admin)->post(route('admin.tours.images.store', $this->tour), [
        'images' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.jpg')],
    ]);
    $images = $this->tour->images()->orderBy('sort_order')->get();
    $cover = $images[0];
    $other = $images[1];

    actingAs($this->admin)
        ->delete(route('admin.tour-images.destroy', $cover))
        ->assertRedirect();

    Storage::disk('public')->assertMissing($cover->path);
    expect(TourImage::find($cover->id))->toBeNull()
        ->and($other->refresh()->is_cover)->toBeTrue();
});

it('memvalidasi file harus gambar', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.images.store', $this->tour), ['images' => [UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf')]])
        ->assertSessionHasErrors(['images.0']);
});
