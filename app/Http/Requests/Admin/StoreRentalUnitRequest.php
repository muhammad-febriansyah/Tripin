<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\UnitCondition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class StoreRentalUnitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('rental-items.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'unit_code' => ['required', 'string', 'max:50', Rule::unique('rental_units', 'unit_code')],
            'condition' => ['required', new Enum(UnitCondition::class)],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'unit_code' => 'kode unit',
            'condition' => 'kondisi',
            'is_active' => 'status aktif',
        ];
    }
}
