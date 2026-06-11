<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'code',
        'customer_id',
        'tour_schedule_id',
        'pax_count',
        'price_per_pax_snapshot',
        'price_private_snapshot',
        'subtotal_tour',
        'subtotal_rental',
        'deposit_total',
        'discount',
        'grand_total',
        'dp_amount',
        'status',
        'payment_status',
        'expired_at',
        'checked_in_at',
        'completed_at',
        'cancelled_at',
        'cancel_reason',
        'note',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'pax_count' => 'integer',
            'price_per_pax_snapshot' => 'integer',
            'price_private_snapshot' => 'integer',
            'subtotal_tour' => 'integer',
            'subtotal_rental' => 'integer',
            'deposit_total' => 'integer',
            'discount' => 'integer',
            'grand_total' => 'integer',
            'dp_amount' => 'integer',
            'status' => BookingStatus::class,
            'payment_status' => BookingPaymentStatus::class,
            'expired_at' => 'datetime',
            'checked_in_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    /**
     * Booking yang masih "menahan" kuota & stok rental: confirmed/checked_in,
     * atau pending yang belum kadaluarsa.
     *
     * @param  Builder<Booking>  $query
     */
    public function scopeHoldingStock(Builder $query): void
    {
        $query->where(function (Builder $q): void {
            $q->whereIn('status', [BookingStatus::Confirmed, BookingStatus::CheckedIn])
                ->orWhere(function (Builder $pending): void {
                    $pending->where('status', BookingStatus::Pending)
                        ->where('expired_at', '>', now());
                });
        });
    }

    /** @return BelongsTo<Customer, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /** @return BelongsTo<TourSchedule, $this> */
    public function tourSchedule(): BelongsTo
    {
        return $this->belongsTo(TourSchedule::class);
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<BookingPassenger, $this> */
    public function passengers(): HasMany
    {
        return $this->hasMany(BookingPassenger::class);
    }

    /** @return HasMany<BookingRentalItem, $this> */
    public function rentalItems(): HasMany
    {
        return $this->hasMany(BookingRentalItem::class);
    }

    /** @return HasMany<Payment, $this> */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
