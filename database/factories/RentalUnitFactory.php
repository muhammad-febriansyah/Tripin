<?php

namespace Database\Factories;

use App\Enums\UnitCondition;
use App\Models\RentalItem;
use App\Models\RentalUnit;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<RentalUnit>
 */
class RentalUnitFactory extends Factory
{
    public function definition(): array
    {
        return [
            'rental_item_id' => RentalItem::factory()->tracked(),
            'unit_code' => strtoupper(Str::random(4)).'-'.fake()->unique()->numberBetween(1, 9999),
            'condition' => UnitCondition::Good,
            'is_active' => true,
        ];
    }
}
