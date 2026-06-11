<?php

namespace Database\Factories;

use App\Models\RentalCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<RentalCategory>
 */
class RentalCategoryFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->randomElement(['Snorkeling Gear', 'Kamera & Aksesori', 'Keselamatan', 'Perlengkapan Pantai']);

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 9999),
            'is_active' => true,
        ];
    }
}
