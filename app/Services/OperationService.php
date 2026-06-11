<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\PaymentDirection;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\RentalItemStatus;
use App\Enums\ReturnCondition;
use App\Enums\UnitCondition;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Models\BookingRentalItem;
use App\Models\Payment;
use App\Models\RentalUnit;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class OperationService
{
    public function __construct(private readonly BookingService $bookings) {}

    /**
     * Serahkan barang rental ke customer saat hari H.
     *
     * @param  list<int>  $unitIds  Wajib untuk item track_units (jumlah = qty).
     */
    public function handOver(BookingRentalItem $item, int $userId, array $unitIds = []): BookingRentalItem
    {
        return DB::transaction(function () use ($item, $userId, $unitIds): BookingRentalItem {
            $item->loadMissing('booking', 'rentalItem');

            if ($item->booking->status->value !== 'checked_in') {
                throw new BookingException('Booking harus check-in dulu sebelum serah terima barang.');
            }
            if ($item->status !== RentalItemStatus::Reserved) {
                throw new BookingException('Barang ini sudah diserahkan atau dikembalikan.');
            }

            if ($item->rentalItem->track_units) {
                $unitIds = array_values(array_unique(array_map('intval', $unitIds)));
                if (count($unitIds) !== $item->qty) {
                    throw new BookingException("Pilih tepat {$item->qty} unit untuk diserahkan.");
                }

                $units = RentalUnit::query()
                    ->whereIn('id', $unitIds)
                    ->where('rental_item_id', $item->rental_item_id)
                    ->lockForUpdate()
                    ->get();

                if ($units->count() !== count($unitIds)) {
                    throw new BookingException('Sebagian unit tidak valid.');
                }
                foreach ($units as $unit) {
                    if ($unit->condition !== UnitCondition::Good || ! $unit->is_active) {
                        throw new BookingException("Unit {$unit->unit_code} tidak siap diserahkan.");
                    }
                }

                $item->units()->sync($unitIds);
            }

            $item->status = RentalItemStatus::HandedOver->value;
            $item->handed_over_at = now();
            $item->handed_over_by = $userId;
            $item->save();

            return $item;
        });
    }

    /**
     * Proses pengembalian satu item rental (kondisi + qty + denda).
     */
    public function returnItem(BookingRentalItem $item, ReturnCondition $condition, int $returnedQty, int $penaltyAmount, ?string $note, int $userId): BookingRentalItem
    {
        return DB::transaction(function () use ($item, $condition, $returnedQty, $penaltyAmount, $note, $userId): BookingRentalItem {
            if ($item->status !== RentalItemStatus::HandedOver) {
                throw new BookingException('Hanya barang yang sudah diserahkan yang bisa dikembalikan.');
            }

            $item->returns()->create([
                'returned_qty' => $returnedQty,
                'condition' => $condition->value,
                'penalty_amount' => max(0, $penaltyAmount),
                'note' => $note,
                'processed_by' => $userId,
            ]);

            $item->status = match ($condition) {
                ReturnCondition::Good => RentalItemStatus::Returned->value,
                ReturnCondition::Damaged => RentalItemStatus::Damaged->value,
                ReturnCondition::Lost => RentalItemStatus::Lost->value,
            };
            $item->save();

            // Update kondisi unit fisik (item track_units).
            if ($item->loadMissing('rentalItem')->rentalItem->track_units) {
                $unitCondition = match ($condition) {
                    ReturnCondition::Good => UnitCondition::Good->value,
                    ReturnCondition::Damaged => UnitCondition::Damaged->value,
                    ReturnCondition::Lost => UnitCondition::Lost->value,
                };
                $item->units()->each(fn (RentalUnit $u) => $u->update(['condition' => $unitCondition]));
            }

            return $item;
        });
    }

    /**
     * Selesaikan booking bila semua barang sudah dikembalikan; hitung refund deposit
     * (deposit_total − total denda). Jika denda > deposit, sisanya jadi tagihan penalty.
     */
    public function completeIfAllReturned(Booking $booking): Booking
    {
        return DB::transaction(function () use ($booking): Booking {
            $booking->loadMissing('rentalItems.returns');

            $outstanding = $booking->rentalItems
                ->whereIn('status', [RentalItemStatus::Reserved, RentalItemStatus::HandedOver])
                ->count();

            if ($outstanding > 0) {
                throw new BookingException('Masih ada barang yang belum dikembalikan.');
            }

            $totalPenalty = (int) $booking->rentalItems->flatMap->returns->sum('penalty_amount');
            $depositTotal = (int) $booking->deposit_total;

            $refund = max(0, $depositTotal - $totalPenalty);
            if ($refund > 0) {
                $this->makePayment($booking, PaymentType::DepositRefund, PaymentDirection::Out, $refund);
            }

            $shortfall = max(0, $totalPenalty - $depositTotal);
            if ($shortfall > 0) {
                $this->makePayment($booking, PaymentType::Penalty, PaymentDirection::In, $shortfall);
            }

            return $this->bookings->complete($booking);
        });
    }

    private function makePayment(Booking $booking, PaymentType $type, PaymentDirection $direction, int $amount): Payment
    {
        return $booking->payments()->create([
            'code' => 'PAY-'.now()->format('Ymd').'-'.str_pad((string) (Payment::query()->whereDate('created_at', Carbon::today())->count() + 1), 4, '0', STR_PAD_LEFT),
            'type' => $type->value,
            'method' => PaymentMethod::Cash->value,
            'amount' => $amount,
            'direction' => $direction->value,
            'status' => PaymentStatus::Paid->value,
            'paid_at' => now(),
        ]);
    }
}
