<?php

namespace Database\Factories;

use App\Enums\ScheduleStatus;
use App\Models\Tour;
use App\Models\TourSchedule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TourSchedule>
 */
class TourScheduleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'tour_id' => Tour::factory(),
            'trip_date' => fake()->dateTimeBetween('now', '+2 months')->format('Y-m-d'),
            'quota' => 20,
            'booked_pax' => 0,
            'status' => ScheduleStatus::Open,
            'note' => null,
        ];
    }
}
