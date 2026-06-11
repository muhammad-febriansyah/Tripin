<?php

namespace Database\Factories;

use App\Enums\PricingType;
use App\Models\Tour;
use App\Models\TourCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Tour>
 */
class TourFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->randomElement(['Trip Pulau Pahawang', 'Open Trip Pantai Tanjung Aan', 'Snorkeling Pulau Pari', 'Private Trip Gili Nanggu', 'Island Hopping Labengki']).' '.fake()->numberBetween(1, 99);

        return [
            'tour_category_id' => TourCategory::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 99999),
            'description' => fake()->paragraphs(3, true),
            'pricing_type' => PricingType::OpenTrip,
            'price_per_pax' => fake()->numberBetween(150_000, 750_000),
            'price_private' => null,
            'min_pax' => 1,
            'max_pax' => 20,
            'duration_hours' => fake()->randomElement([6, 8, 10, 12]),
            'meeting_point' => fake()->randomElement(['Dermaga Ketapang', 'Pelabuhan Sari Ringgung', 'Meeting Point Pantai Sanur']),
            'meeting_point_url' => 'https://maps.google.com/?q='.fake()->latitude().','.fake()->longitude(),
            'is_active' => true,
        ];
    }

    public function private(): static
    {
        return $this->state(fn (array $attributes) => [
            'pricing_type' => PricingType::PrivateTrip,
            'price_per_pax' => null,
            'price_private' => fake()->numberBetween(2_500_000, 8_000_000),
        ]);
    }
}
