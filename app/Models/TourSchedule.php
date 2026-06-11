<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ScheduleStatus;
use Database\Factories\TourScheduleFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class TourSchedule extends Model
{
    /** @use HasFactory<TourScheduleFactory> */
    use HasFactory;

    protected $fillable = ['tour_id', 'trip_date', 'quota', 'booked_pax', 'status', 'note'];

    protected function casts(): array
    {
        return [
            'quota' => 'integer',
            'booked_pax' => 'integer',
            'status' => ScheduleStatus::class,
        ];
    }

    /**
     * Simpan trip_date sebagai date-only (Y-m-d) agar konsisten di MySQL & SQLite,
     * tapi tetap kembalikan Carbon saat dibaca.
     *
     * @return Attribute<Carbon, string>
     */
    protected function tripDate(): Attribute
    {
        return Attribute::make(
            get: fn (string $value): Carbon => Carbon::parse($value),
            set: fn (string|Carbon $value): string => Carbon::parse($value)->toDateString(),
        );
    }

    /** @return BelongsTo<Tour, $this> */
    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }

    /** @return HasMany<Booking, $this> */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
