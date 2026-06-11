<?php

use App\Enums\PricingType;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $this->category = TourCategory::factory()->create();
});

function tourPayload(array $overrides = []): array
{
    return array_merge([
        'tour_category_id' => test()->category->id,
        'name' => 'Open Trip Pahawang',
        'description' => 'Trip seharian.',
        'pricing_type' => 'open_trip',
        'price_per_pax' => 250000,
        'min_pax' => 1,
        'max_pax' => 20,
        'duration_hours' => 10,
        'meeting_point' => 'Dermaga Ketapang',
        'is_active' => true,
        'facilities' => [
            ['name' => 'Kapal PP', 'type' => 'included'],
            ['name' => 'Transport pribadi', 'type' => 'excluded'],
        ],
        'itineraries' => [
            ['time' => '08:00', 'activity' => 'Berangkat'],
            ['time' => '15:00', 'activity' => 'Pulang'],
        ],
    ], $overrides);
}

it('menampilkan index tour untuk admin', function () {
    Tour::factory()->count(2)->create(['tour_category_id' => $this->category->id]);

    actingAs($this->admin)
        ->get(route('admin.tours.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/tours/index')->has('tours.data', 2));
});

it('menolak staff membuat tour', function () {
    actingAs($this->staff)->get(route('admin.tours.create'))->assertForbidden();
});

it('menyimpan tour open trip beserta fasilitas dan itinerary', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.store'), tourPayload())
        ->assertRedirect(route('admin.tours.index'))
        ->assertSessionHas('success');

    $tour = Tour::where('name', 'Open Trip Pahawang')->first();

    expect($tour)->not->toBeNull()
        ->and($tour->slug)->toBe('open-trip-pahawang')
        ->and($tour->pricing_type)->toBe(PricingType::OpenTrip)
        ->and($tour->price_per_pax)->toBe(250000)
        ->and($tour->price_private)->toBeNull()
        ->and($tour->facilities)->toHaveCount(2)
        ->and($tour->itineraries)->toHaveCount(2)
        ->and($tour->itineraries->first()->sort_order)->toBe(1);
});

it('mewajibkan harga per pax untuk open trip', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.store'), tourPayload(['price_per_pax' => null]))
        ->assertSessionHasErrors(['price_per_pax']);
});

it('mewajibkan harga private untuk private trip', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.store'), tourPayload(['pricing_type' => 'private_trip', 'price_per_pax' => null, 'price_private' => null]))
        ->assertSessionHasErrors(['price_private']);
});

it('menyimpan private trip dengan harga private dan mengabaikan price_per_pax', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.store'), tourPayload(['pricing_type' => 'private_trip', 'price_per_pax' => null, 'price_private' => 3500000]))
        ->assertRedirect(route('admin.tours.index'));

    $tour = Tour::where('name', 'Open Trip Pahawang')->first();

    expect($tour->pricing_type)->toBe(PricingType::PrivateTrip)
        ->and($tour->price_private)->toBe(3500000)
        ->and($tour->price_per_pax)->toBeNull();
});

it('memvalidasi max_pax tidak boleh kurang dari min_pax', function () {
    actingAs($this->admin)
        ->post(route('admin.tours.store'), tourPayload(['min_pax' => 10, 'max_pax' => 5]))
        ->assertSessionHasErrors(['max_pax']);
});

it('memperbarui tour dan menyinkronkan ulang fasilitas', function () {
    actingAs($this->admin)->post(route('admin.tours.store'), tourPayload());
    $tour = Tour::where('name', 'Open Trip Pahawang')->first();

    actingAs($this->admin)
        ->put(route('admin.tours.update', $tour), tourPayload([
            'name' => 'Open Trip Pahawang Baru',
            'facilities' => [['name' => 'Snorkeling gear', 'type' => 'included']],
        ]))
        ->assertRedirect(route('admin.tours.index'));

    $tour->refresh();

    expect($tour->name)->toBe('Open Trip Pahawang Baru')
        ->and($tour->facilities()->count())->toBe(1)
        ->and($tour->facilities()->first()->name)->toBe('Snorkeling gear');
});

it('menghapus tour (soft delete)', function () {
    $tour = Tour::factory()->create(['tour_category_id' => $this->category->id]);

    actingAs($this->admin)
        ->delete(route('admin.tours.destroy', $tour))
        ->assertRedirect(route('admin.tours.index'));

    expect(Tour::find($tour->id))->toBeNull()
        ->and(Tour::withTrashed()->find($tour->id))->not->toBeNull();
});

it('menampilkan halaman detail tour untuk admin', function () {
    $tour = Tour::factory()->create(['tour_category_id' => $this->category->id, 'name' => 'Open Trip Pahawang']);
    $tour->facilities()->create(['name' => 'Kapal PP', 'type' => 'included']);
    $tour->itineraries()->create(['time' => '07.00', 'activity' => 'Kumpul di dermaga', 'sort_order' => 1]);

    actingAs($this->admin)
        ->get(route('admin.tours.show', $tour))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/tours/show')
            ->where('tour.name', 'Open Trip Pahawang')
            ->has('tour.facilities', 1)
            ->has('tour.itineraries', 1)
        );
});

it('menolak staff melihat detail tour', function () {
    $tour = Tour::factory()->create(['tour_category_id' => $this->category->id]);

    actingAs($this->staff)
        ->get(route('admin.tours.show', $tour))
        ->assertForbidden();
});
