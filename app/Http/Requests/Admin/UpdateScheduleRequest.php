<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\ScheduleStatus;
use App\Models\TourSchedule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class UpdateScheduleRequest extends FormRequest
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
        /** @var TourSchedule $schedule */
        $schedule = $this->route('schedule');

        return [
            'trip_date' => [
                'required',
                'date',
                Rule::unique('tour_schedules', 'trip_date')
                    ->where('tour_id', $schedule->tour_id)
                    ->ignore($schedule->id),
            ],
            'quota' => ['required', 'integer', 'min:1', 'gte:'.$schedule->booked_pax],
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
            'quota.gte' => 'Kuota tidak boleh kurang dari jumlah pax yang sudah terisi.',
        ];
    }
}
