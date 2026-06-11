<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\RentalCategoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RentalCategory extends Model
{
    /** @use HasFactory<RentalCategoryFactory> */
    use HasFactory;

    protected $fillable = ['name', 'slug', 'is_active'];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /** @return HasMany<RentalItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(RentalItem::class);
    }
}
