<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\PaymentType;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class CheckinController extends Controller
{
    public function __construct(
        private readonly BookingService $bookings,
        private readonly PaymentService $payments,
    ) {}

    public function index(Request $request): Response
    {
        $date = $request->date('date') ? Carbon::parse($request->string('date')->value())->toDateString() : now()->toDateString();
        $search = (string) $request->string('search');

        $bookings = Booking::query()
            ->select(['id', 'code', 'customer_id', 'tour_schedule_id', 'pax_count', 'grand_total', 'status', 'payment_status'])
            ->with(['customer:id,name,phone', 'tourSchedule:id,tour_id,trip_date', 'tourSchedule.tour:id,name'])
            ->whereIn('status', [BookingStatus::Confirmed->value, BookingStatus::CheckedIn->value])
            ->whereHas('tourSchedule', fn ($q) => $q->whereDate('trip_date', $date))
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w->where('code', 'like', "%{$search}%")
                ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', "%{$search}%")->orWhere('phone', 'like', "%{$search}%"))))
            ->orderBy('code')
            ->get()
            ->map(fn (Booking $b) => [
                'id' => $b->id,
                'code' => $b->code,
                'customer' => $b->customer?->name,
                'phone' => $b->customer?->phone,
                'tour' => $b->tourSchedule?->tour?->name,
                'pax_count' => $b->pax_count,
                'status' => $b->status->value,
                'payment_status' => $b->payment_status->value,
                'remaining' => $this->payments->remaining($b),
            ]);

        return Inertia::render('admin/checkin/index', [
            'bookings' => $bookings,
            'date' => $date,
            'search' => $search,
        ]);
    }

    public function checkin(Booking $booking): RedirectResponse
    {
        try {
            $this->bookings->checkIn($booking);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', "Check-in {$booking->code} berhasil.");
    }

    public function settle(Booking $booking): RedirectResponse
    {
        try {
            $this->payments->recordCash($booking, PaymentType::Settlement, request()->user()->id);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Pelunasan cash diterima.');
    }
}
