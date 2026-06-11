<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\UnitCondition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class UpdateRentalUnitRequest extends FormRequest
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
            'condition' => 'kondisi',
            'is_active' => 'status aktif',
        ];
    }
}
