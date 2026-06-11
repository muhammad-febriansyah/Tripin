<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\RentalItemStatus;
use App\Enums\UnitCondition;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingRentalItem;
use App\Models\RentalUnit;
use App\Services\OperationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HandoverController extends Controller
{
    public function __construct(private readonly OperationService $operations) {}

    public function show(Booking $booking): Response
    {
        $booking->load([
            'customer:id,name,phone',
            'tourSchedule:id,tour_id,trip_date',
            'tourSchedule.tour:id,name',
            'rentalItems.rentalItem:id,name,track_units',
            'rentalItems.units:id,unit_code',
        ]);

        // Unit yang sedang dipegang booking lain (handed_over) — tidak boleh dipilih.
        $busyUnitIds = BookingRentalItem::query()
            ->where('status', RentalItemStatus::HandedOver)
            ->where('id', '!=', 0)
            ->with('units:id')
            ->get()
            ->flatMap(fn ($i) => $i->units->pluck('id'))
            ->all();

        $items = $booking->rentalItems->map(function (BookingRentalItem $item) use ($busyUnitIds) {
            $availableUnits = [];
            if ($item->rentalItem->track_units && $item->status === RentalItemStatus::Reserved) {
                $availableUnits = RentalUnit::query()
                    ->where('rental_item_id', $item->rental_item_id)
                    ->where('condition', UnitCondition::Good)
                    ->where('is_active', true)
                    ->whereNotIn('id', $busyUnitIds)
                    ->orderBy('unit_code')
                    ->get(['id', 'unit_code'])
                    ->all();
            }

            return [
                'id' => $item->id,
                'name' => $item->rentalItem->name,
                'qty' => $item->qty,
                'status' => $item->status->value,
                'track_units' => $item->rentalItem->track_units,
                'handed_units' => $item->units->pluck('unit_code')->all(),
                'available_units' => $availableUnits,
            ];
        });

        return Inertia::render('admin/handover/show', [
            'booking' => [
                'id' => $booking->id,
                'code' => $booking->code,
                'status' => $booking->status->value,
                'customer_name' => $booking->customer->name,
                'tour_name' => $booking->tourSchedule->tour->name,
                'trip_date' => $booking->tourSchedule->trip_date->toDateString(),
            ],
            'items' => $items,
        ]);
    }

    public function handOver(Request $request, BookingRentalItem $bookingRentalItem): RedirectResponse
    {
        $validated = $request->validate([
            'unit_ids' => ['array'],
            'unit_ids.*' => ['integer'],
        ]);

        try {
            $this->operations->handOver($bookingRentalItem, $request->user()->id, $validated['unit_ids'] ?? []);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Barang berhasil diserahkan.');
    }
}
