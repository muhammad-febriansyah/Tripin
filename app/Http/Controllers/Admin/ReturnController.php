<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\RentalItemStatus;
use App\Enums\ReturnCondition;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingRentalItem;
use App\Services\OperationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReturnController extends Controller
{
    public function __construct(private readonly OperationService $operations) {}

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');

        $bookings = Booking::query()
            ->select(['id', 'code', 'customer_id', 'tour_schedule_id', 'status', 'deposit_total'])
            ->with(['customer:id,name,phone', 'tourSchedule:id,tour_id,trip_date', 'tourSchedule.tour:id,name'])
            ->where('status', BookingStatus::CheckedIn)
            ->whereHas('rentalItems', fn ($q) => $q->where('status', RentalItemStatus::HandedOver))
            ->when($search !== '', fn ($q) => $q->where(function ($w) use ($search) {
                $w->where('code', 'like', "%{$search}%")
                    ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', "%{$search}%"));
            }))
            ->orderBy('checked_in_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/returns/index', [
            'bookings' => $bookings,
            'query' => ['search' => $search ?: null],
        ]);
    }

    public function show(Booking $booking): Response
    {
        $booking->load([
            'customer:id,name,phone',
            'rentalItems' => fn ($q) => $q->where('status', RentalItemStatus::HandedOver),
            'rentalItems.rentalItem:id,name',
        ]);

        return Inertia::render('admin/returns/show', [
            'booking' => [
                'id' => $booking->id,
                'code' => $booking->code,
                'customer_name' => $booking->customer->name,
                'deposit_total' => $booking->deposit_total,
            ],
            'items' => $booking->rentalItems->map(fn (BookingRentalItem $i) => [
                'id' => $i->id,
                'name' => $i->rentalItem->name,
                'qty' => $i->qty,
                'deposit_snapshot' => $i->deposit_snapshot,
            ])->values(),
        ]);
    }

    public function process(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'returns' => ['required', 'array', 'min:1'],
            'returns.*.booking_rental_item_id' => ['required', 'integer'],
            'returns.*.condition' => ['required', 'in:good,damaged,lost'],
            'returns.*.returned_qty' => ['required', 'integer', 'min:0'],
            'returns.*.penalty_amount' => ['nullable', 'integer', 'min:0'],
            'returns.*.note' => ['nullable', 'string', 'max:200'],
        ], [], [
            'returns.*.condition' => 'kondisi barang',
            'returns.*.returned_qty' => 'jumlah dikembalikan',
        ]);

        try {
            foreach ($validated['returns'] as $row) {
                $item = $booking->rentalItems()->whereKey($row['booking_rental_item_id'])->firstOrFail();
                $this->operations->returnItem(
                    $item,
                    ReturnCondition::from($row['condition']),
                    (int) $row['returned_qty'],
                    (int) ($row['penalty_amount'] ?? 0),
                    $row['note'] ?? null,
                    $request->user()->id,
                );
            }

            $this->operations->completeIfAllReturned($booking);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return redirect()
            ->route('admin.returns.index')
            ->with('success', "Pengembalian {$booking->code} selesai diproses.");
    }
}
