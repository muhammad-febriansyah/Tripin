<?php

use App\Enums\PricingType;
use App\Models\Tour;

use function Pest\Laravel\post;

it('membatasi percobaan cek booking untuk cegah enumerasi', function () {
    foreach (range(1, 10) as $i) {
        post(route('booking.check.submit'), ['code' => 'BKG-X', 'phone' => '0810'])
            ->assertStatus(302);
    }

    post(route('booking.check.submit'), ['code' => 'BKG-X', 'phone' => '0810'])
        ->assertStatus(429);
});

it('membatasi pembuatan booking publik dari satu IP', function () {
    $tour = Tour::factory()->create([
        'is_active' => true,
        'pricing_type' => PricingType::OpenTrip->value,
    ]);

    foreach (range(1, 8) as $i) {
        post(route('booking.store', $tour->slug), []);
    }

    post(route('booking.store', $tour->slug), [])->assertStatus(429);
});
