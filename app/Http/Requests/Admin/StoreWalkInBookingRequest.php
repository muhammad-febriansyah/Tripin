<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWalkInBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('bookings.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tour_id' => ['required', 'integer', 'exists:tours,id'],
            'tour_schedule_id' => ['nullable', 'integer', 'exists:tour_schedules,id'],
            'trip_date' => ['nullable', 'date', 'after_or_equal:today'],
            'pax_count' => ['required', 'integer', 'min:1', 'max:100'],

            'passengers' => ['array'],
            'passengers.*.name' => ['required', 'string', 'max:100'],
            'passengers.*.phone' => ['nullable', 'string', 'max:20'],
            'passengers.*.age' => ['nullable', 'integer', 'min:0', 'max:120'],

            'rentals' => ['array'],
            'rentals.*.rental_item_id' => ['required', 'integer', 'exists:rental_items,id'],
            'rentals.*.qty' => ['required', 'integer', 'min:1', 'max:100'],

            'customer' => ['required', 'array'],
            'customer.name' => ['required', 'string', 'max:100'],
            'customer.phone' => ['required', 'string', 'max:20'],
            'customer.email' => ['nullable', 'email', 'max:150'],

            'scheme' => ['required', Rule::in(['dp', 'full'])],
            'discount' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'tour_id' => 'tour',
            'tour_schedule_id' => 'jadwal',
            'trip_date' => 'tanggal trip',
            'pax_count' => 'jumlah peserta',
            'customer.name' => 'nama pemesan',
            'customer.phone' => 'no. HP pemesan',
            'customer.email' => 'email pemesan',
            'scheme' => 'skema pembayaran',
        ];
    }
}
