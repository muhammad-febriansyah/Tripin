<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\ScheduleStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('schedules.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'tour_id' => ['required', 'integer', Rule::exists('tours', 'id')],
            'trip_date' => [
                'required',
                'date',
                'after_or_equal:today',
                Rule::unique('tour_schedules', 'trip_date')->where('tour_id', $this->integer('tour_id')),
            ],
            'quota' => ['required', 'integer', 'min:1'],
            'status' => ['required', new Enum(ScheduleStatus::class)],
            'note' => ['nullable', 'string', 'max:200'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'tour_id' => 'tour',
            'trip_date' => 'tanggal trip',
            'quota' => 'kuota',
            'status' => 'status',
            'note' => 'catatan',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'trip_date.unique' => 'Jadwal untuk tour dan tanggal tersebut sudah ada.',
        ];
    }
}
