<?php

declare(strict_types=1);

namespace App\Http\Requests\Site;

use App\Enums\PricingType;
use App\Models\Tour;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Booking publik (guest checkout).
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Tour $tour */
        $tour = $this->route('tour');
        $isOpen = $tour->pricing_type === PricingType::OpenTrip;

        return [
            'pax_count' => ['required', 'integer', "min:{$tour->min_pax}", "max:{$tour->max_pax}"],
            'tour_schedule_id' => [
                Rule::requiredIf($isOpen),
                'integer',
                Rule::exists('tour_schedules', 'id')->where('tour_id', $tour->id),
            ],
            'trip_date' => [Rule::requiredIf(! $isOpen), 'nullable', 'date', 'after_or_equal:today'],
            'scheme' => ['required', 'in:dp,full'],
            'method' => ['required', 'in:manual_transfer,duitku_qris,pakasir_qris'],
            'bank_account_id' => ['nullable', 'integer', Rule::exists('bank_accounts', 'id')->where('is_active', true)],

            'customer' => ['required', 'array'],
            'customer.name' => ['required', 'string', 'max:100'],
            'customer.phone' => ['required', 'string', 'max:20'],
            'customer.email' => ['nullable', 'email', 'max:100'],

            'passengers' => ['required', 'array', 'min:1'],
            'passengers.*.name' => ['required', 'string', 'max:100'],
            'passengers.*.phone' => ['nullable', 'string', 'max:20'],
            'passengers.*.age' => ['nullable', 'integer', 'min:0', 'max:120'],

            'rentals' => ['array'],
            'rentals.*.rental_item_id' => ['required', 'integer', Rule::exists('rental_items', 'id')],
            'rentals.*.qty' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'pax_count' => 'jumlah peserta',
            'tour_schedule_id' => 'jadwal keberangkatan',
            'trip_date' => 'tanggal trip',
            'scheme' => 'skema pembayaran',
            'customer.name' => 'nama pemesan',
            'customer.phone' => 'nomor HP',
            'customer.email' => 'email',
            'passengers' => 'data penumpang',
            'passengers.*.name' => 'nama penumpang',
        ];
    }
}
