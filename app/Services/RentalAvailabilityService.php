<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\RentalItemStatus;
use App\Models\BookingRentalItem;
use App\Models\RentalItem;
use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Hitung ketersediaan stok barang rental PER TANGGAL TRIP.
 *
 * Stok bukan dihitung dari kolom stock_qty mentah, tapi:
 * tersedia = stock_qty − qty yang sedang dipakai booking aktif pada tanggal itu.
 */
class RentalAvailabilityService
{
    /**
     * Qty barang yang sedang "terpakai" pada tanggal trip tertentu:
     * item berstatus reserved/handed_over milik booking yang masih aktif
     * (pending belum kedaluwarsa, confirmed, atau checked_in).
     */
    public function reservedQty(RentalItem $item, string|Carbon $tripDate, ?int $excludeBookingId = null): int
    {
        $date = Carbon::parse($tripDate)->toDateString();

        return (int) BookingRentalItem::query()
            ->where('rental_item_id', $item->id)
            ->whereIn('status', [RentalItemStatus::Reserved->value, RentalItemStatus::HandedOver->value])
            ->whereHas('booking', function (Builder $query) use ($date, $excludeBookingId): void {
                $query
                    ->when($excludeBookingId, fn (Builder $q) => $q->where('id', '!=', $excludeBookingId))
                    ->where(function (Builder $q): void {
                        $q->whereIn('status', [BookingStatus::Confirmed->value, BookingStatus::CheckedIn->value])
                            ->orWhere(function (Builder $pending): void {
                                $pending->where('status', BookingStatus::Pending->value)
                                    ->where('expired_at', '>', now());
                            });
                    })
                    ->whereHas('tourSchedule', fn (Builder $s) => $s->whereDate('trip_date', $date));
            })
            ->sum('qty');
    }

    /**
     * Sisa qty yang masih bisa disewa pada tanggal trip (tidak pernah negatif).
     */
    public function availableQty(RentalItem $item, string|Carbon $tripDate, ?int $excludeBookingId = null): int
    {
        return max(0, $item->stock_qty - $this->reservedQty($item, $tripDate, $excludeBookingId));
    }
}
