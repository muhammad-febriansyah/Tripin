<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ReturnCondition;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentalReturn extends Model
{
    protected $fillable = [
        'booking_rental_item_id',
        'returned_qty',
        'condition',
        'penalty_amount',
        'note',
        'processed_by',
    ];

    protected function casts(): array
    {
        return [
            'returned_qty' => 'integer',
            'condition' => ReturnCondition::class,
            'penalty_amount' => 'integer',
        ];
    }

    /** @return BelongsTo<BookingRentalItem, $this> */
    public function bookingRentalItem(): BelongsTo
    {
        return $this->belongsTo(BookingRentalItem::class);
    }

    /** @return BelongsTo<User, $this> */
    public function processedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }
}
