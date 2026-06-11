<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRentalItemRequest extends FormRequest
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
            'rental_category_id' => ['required', 'integer', 'exists:rental_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'price_per_trip' => ['required', 'integer', 'min:0', 'max:100000000'],
            'deposit_amount' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'stock_qty' => ['required', 'integer', 'min:0', 'max:32767'],
            'track_units' => ['boolean'],
            'is_active' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'rental_category_id' => 'kategori rental',
            'name' => 'nama barang',
            'price_per_trip' => 'harga sewa per trip',
            'deposit_amount' => 'jumlah deposit',
            'stock_qty' => 'jumlah stok',
            'track_units' => 'lacak unit',
            'is_active' => 'status aktif',
            'image' => 'gambar barang',
        ];
    }
}
