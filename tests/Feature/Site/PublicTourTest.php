<?php

use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourSchedule;

use function Pest\Laravel\get;

it('menampilkan daftar tour aktif di halaman publik', function () {
    $cat = TourCategory::factory()->create();
    Tour::factory()->count(2)->create(['tour_category_id' => $cat->id, 'is_active' => true]);
    Tour::factory()->create(['tour_category_id' => $cat->id, 'is_active' => false]);

    get(route('tour.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/tours')->has('tours.data', 2));
});

it('memfilter tour publik berdasarkan tipe', function () {
    $cat = TourCategory::factory()->create();
    Tour::factory()->create(['tour_category_id' => $cat->id, 'pricing_type' => PricingType::OpenTrip->value, 'is_active' => true]);
    Tour::factory()->private()->create(['tour_category_id' => $cat->id, 'is_active' => true]);

    get(route('tour.index', ['type' => 'private_trip']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('tours.data', 1));
});

it('memfilter tour publik berdasarkan tanggal jadwal', function () {
    $cat = TourCategory::factory()->create();
    $tanggal = now()->addDays(5)->toDateString();

    $adaJadwal = Tour::factory()->create(['tour_category_id' => $cat->id, 'is_active' => true]);
    TourSchedule::factory()->create([
        'tour_id' => $adaJadwal->id,
        'trip_date' => $tanggal,
        'status' => ScheduleStatus::Open->value,
    ]);

    // Tour lain hanya punya jadwal di tanggal berbeda.
    $tanpaJadwal = Tour::factory()->create(['tour_category_id' => $cat->id, 'is_active' => true]);
    TourSchedule::factory()->create([
        'tour_id' => $tanpaJadwal->id,
        'trip_date' => now()->addDays(20)->toDateString(),
        'status' => ScheduleStatus::Open->value,
    ]);

    get(route('tour.index', ['date' => $tanggal]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('tours.data', 1)
            ->where('tours.data.0.slug', $adaJadwal->slug)
            ->where('query.date', $tanggal));
});

it('mengabaikan filter tanggal yang formatnya tidak valid', function () {
    $cat = TourCategory::factory()->create();
    Tour::factory()->count(2)->create(['tour_category_id' => $cat->id, 'is_active' => true]);

    get(route('tour.index', ['date' => 'bukan-tanggal']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('tours.data', 2)->where('query.date', null));
});

it('menampilkan detail tour beserta jadwal mendatang', function () {
    $tour = Tour::factory()->create(['is_active' => true, 'pricing_type' => PricingType::OpenTrip->value]);
    TourSchedule::factory()->create([
        'tour_id' => $tour->id,
        'trip_date' => now()->addDays(3)->toDateString(),
        'status' => ScheduleStatus::Open->value,
        'quota' => 20,
        'booked_pax' => 5,
    ]);

    get(route('tour.show', $tour))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/tour-detail')
            ->where('tour.slug', $tour->slug)
            ->has('schedules', 1)
            ->where('schedules.0.remaining', 15));
});

it('mengembalikan 404 untuk tour nonaktif', function () {
    $tour = Tour::factory()->create(['is_active' => false]);

    get(route('tour.show', $tour))->assertNotFound();
});
