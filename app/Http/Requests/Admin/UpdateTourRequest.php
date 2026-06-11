<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\FacilityType;
use App\Enums\PricingType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class UpdateTourRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('tours.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tour_category_id' => ['required', 'integer', Rule::exists('tour_categories', 'id')],
            'name' => ['required', 'string', 'max:150', Rule::unique('tours', 'name')->ignore($this->route('tour'))],
            'description' => ['required', 'string'],
            'pricing_type' => ['required', new Enum(PricingType::class)],
            'price_per_pax' => ['nullable', 'integer', 'min:0', 'required_if:pricing_type,open_trip'],
            'price_private' => ['nullable', 'integer', 'min:0', 'required_if:pricing_type,private_trip'],
            'min_pax' => ['required', 'integer', 'min:1'],
            'max_pax' => ['required', 'integer', 'gte:min_pax'],
            'duration_hours' => ['required', 'integer', 'min:1'],
            'meeting_point' => ['required', 'string', 'max:200'],
            'meeting_point_url' => ['nullable', 'url', 'max:500'],
            'is_active' => ['boolean'],

            'facilities' => ['array'],
            'facilities.*.name' => ['required', 'string', 'max:150'],
            'facilities.*.type' => ['required', new Enum(FacilityType::class)],

            'itineraries' => ['array'],
            'itineraries.*.time' => ['required', 'string', 'max:20'],
            'itineraries.*.activity' => ['required', 'string', 'max:200'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'tour_category_id' => 'kategori',
            'name' => 'nama tour',
            'description' => 'deskripsi',
            'pricing_type' => 'tipe harga',
            'price_per_pax' => 'harga per pax',
            'price_private' => 'harga private',
            'min_pax' => 'minimal pax',
            'max_pax' => 'maksimal pax',
            'duration_hours' => 'durasi (jam)',
            'meeting_point' => 'meeting point',
            'meeting_point_url' => 'link meeting point',
            'facilities.*.name' => 'nama fasilitas',
            'facilities.*.type' => 'tipe fasilitas',
            'itineraries.*.time' => 'waktu itinerary',
            'itineraries.*.activity' => 'aktivitas itinerary',
        ];
    }
}
