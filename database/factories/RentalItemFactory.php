<?php

namespace Database\Factories;

use App\Models\RentalCategory;
use App\Models\RentalItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RentalItem>
 */
class RentalItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'rental_category_id' => RentalCategory::factory(),
            'name' => fake()->randomElement(['Snorkel Set Dewasa', 'Fin / Kaki Katak', 'Life Jacket', 'Dry Bag 20L', 'GoPro Hero 12', 'Dome Port']),
            'image_path' => null,
            'price_per_trip' => fake()->numberBetween(20_000, 150_000),
            'deposit_amount' => fake()->randomElement([0, 50_000, 100_000, 250_000]),
            'stock_qty' => fake()->numberBetween(5, 30),
            'track_units' => false,
            'is_active' => true,
        ];
    }

    public function tracked(): static
    {
        return $this->state(fn (array $attributes) => [
            'track_units' => true,
            'deposit_amount' => 500_000,
            'stock_qty' => 5,
        ]);
    }
}
