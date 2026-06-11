<?php

namespace Database\Factories;

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\TourSchedule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    public function definition(): array
    {
        $pax = fake()->numberBetween(1, 4);
        $pricePerPax = fake()->numberBetween(150_000, 500_000);
        $subtotalTour = $pax * $pricePerPax;

        return [
            'code' => 'BKG-'.now()->format('Ymd').'-'.fake()->unique()->numerify('####'),
            'customer_id' => Customer::factory(),
            'tour_schedule_id' => TourSchedule::factory(),
            'pax_count' => $pax,
            'price_per_pax_snapshot' => $pricePerPax,
            'price_private_snapshot' => null,
            'subtotal_tour' => $subtotalTour,
            'subtotal_rental' => 0,
            'deposit_total' => 0,
            'discount' => 0,
            'grand_total' => $subtotalTour,
            'dp_amount' => (int) round($subtotalTour * 0.3),
            'status' => BookingStatus::Pending,
            'payment_status' => BookingPaymentStatus::Unpaid,
            'expired_at' => now()->addHours(24),
            'created_by' => null,
        ];
    }

    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => BookingStatus::Confirmed,
            'payment_status' => BookingPaymentStatus::Paid,
        ]);
    }
}
