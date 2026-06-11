<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\RentalItemFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class RentalItem extends Model
{
    /** @use HasFactory<RentalItemFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'rental_category_id',
        'name',
        'image_path',
        'price_per_trip',
        'deposit_amount',
        'stock_qty',
        'track_units',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price_per_trip' => 'integer',
            'deposit_amount' => 'integer',
            'stock_qty' => 'integer',
            'track_units' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<RentalCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(RentalCategory::class, 'rental_category_id');
    }

    /** @return HasMany<RentalUnit, $this> */
    public function units(): HasMany
    {
        return $this->hasMany(RentalUnit::class);
    }

    /** @return HasMany<BookingRentalItem, $this> */
    public function bookingItems(): HasMany
    {
        return $this->hasMany(BookingRentalItem::class);
    }
}
