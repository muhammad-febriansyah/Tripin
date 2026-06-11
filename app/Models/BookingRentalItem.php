<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\RentalItemStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BookingRentalItem extends Model
{
    protected $fillable = [
        'booking_id',
        'rental_item_id',
        'qty',
        'price_snapshot',
        'deposit_snapshot',
        'status',
        'handed_over_at',
        'handed_over_by',
    ];

    protected function casts(): array
    {
        return [
            'qty' => 'integer',
            'price_snapshot' => 'integer',
            'deposit_snapshot' => 'integer',
            'status' => RentalItemStatus::class,
            'handed_over_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Booking, $this> */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /** @return BelongsTo<RentalItem, $this> */
    public function rentalItem(): BelongsTo
    {
        return $this->belongsTo(RentalItem::class);
    }

    /** @return BelongsTo<User, $this> */
    public function handedOverBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handed_over_by');
    }

    /** @return BelongsToMany<RentalUnit, $this> */
    public function units(): BelongsToMany
    {
        return $this->belongsToMany(RentalUnit::class, 'booking_rental_units')->withTimestamps();
    }

    /** @return HasMany<RentalReturn, $this> */
    public function returns(): HasMany
    {
        return $this->hasMany(RentalReturn::class);
    }
}
