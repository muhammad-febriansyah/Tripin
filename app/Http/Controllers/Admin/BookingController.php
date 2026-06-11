<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentType;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CancelBookingRequest;
use App\Http\Requests\Admin\RecordCashPaymentRequest;
use App\Http\Requests\Admin\RescheduleBookingRequest;
use App\Http\Requests\Admin\StoreWalkInBookingRequest;
use App\Models\Booking;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['code', 'pax_count', 'grand_total', 'created_at'];

    public function __construct(
        private readonly BookingService $bookings,
        private readonly PaymentService $payments,
    ) {}

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';
        $status = (string) $request->string('status');
        $paymentStatus = (string) $request->string('payment_status');

        $bookings = Booking::query()
            ->select(['id', 'code', 'customer_id', 'tour_schedule_id', 'pax_count', 'grand_total', 'status', 'payment_status', 'created_at'])
            ->with(['customer:id,name,phone', 'tourSchedule:id,tour_id,trip_date', 'tourSchedule.tour:id,name'])
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w->where('code', 'like', "%{$search}%")
                ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', "%{$search}%")->orWhere('phone', 'like', "%{$search}%"))))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($paymentStatus !== '', fn ($q) => $q->where('payment_status', $paymentStatus))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Booking $b) => [
                'id' => $b->id,
                'code' => $b->code,
                'customer' => $b->customer?->name,
                'phone' => $b->customer?->phone,
                'tour' => $b->tourSchedule?->tour?->name,
                'trip_date' => $b->tourSchedule?->trip_date?->toIso8601String(),
                'pax_count' => $b->pax_count,
                'grand_total' => $b->grand_total,
                'status' => $b->status->value,
                'payment_status' => $b->payment_status->value,
            ]);

        return Inertia::render('admin/bookings/index', [
            'bookings' => $bookings,
            'statuses' => collect(BookingStatus::cases())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
            'paymentStatuses' => collect(BookingPaymentStatus::cases())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
            'query' => [
                'search' => $search,
                'sort' => $sort,
                'dir' => $dir,
                'status' => $status !== '' ? $status : null,
                'payment_status' => $paymentStatus !== '' ? $paymentStatus : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/bookings/create', [
            'tours' => Tour::query()->where('is_active', true)->orderBy('name')
                ->get(['id', 'name', 'pricing_type', 'min_pax', 'max_pax', 'price_per_pax', 'price_private'])
                ->map(fn ($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'pricing_type' => $t->pricing_type->value,
                    'min_pax' => $t->min_pax,
                    'max_pax' => $t->max_pax,
                    'price_per_pax' => $t->price_per_pax,
                    'price_private' => $t->price_private,
                ]),
            'schedules' => TourSchedule::query()
                ->where('status', ScheduleStatus::Open->value)
                ->whereDate('trip_date', '>=', now()->toDateString())
                ->orderBy('trip_date')
                ->get(['id', 'tour_id', 'trip_date', 'quota', 'booked_pax'])
                ->map(fn (TourSchedule $s) => [
                    'id' => $s->id,
                    'tour_id' => $s->tour_id,
                    'trip_date' => $s->trip_date->toIso8601String(),
                    'remaining' => max(0, $s->quota - $s->booked_pax),
                ]),
            'rentalItems' => RentalItem::query()->where('is_active', true)->orderBy('name')
                ->get(['id', 'name', 'price_per_trip', 'deposit_amount']),
        ]);
    }

    public function store(StoreWalkInBookingRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $tour = Tour::query()->findOrFail($data['tour_id']);

        try {
            $booking = $this->bookings->create([
                'tour' => $tour,
                'tour_schedule_id' => $data['tour_schedule_id'] ?? null,
                'trip_date' => $data['trip_date'] ?? null,
                'pax_count' => (int) $data['pax_count'],
                'passengers' => $data['passengers'] ?? [],
                'rentals' => $data['rentals'] ?? [],
                'customer' => $data['customer'],
                'scheme' => $data['scheme'] ?? 'full',
                'discount' => (int) ($data['discount'] ?? 0),
                'created_by' => $request->user()->id,
            ]);
        } catch (BookingException $e) {
            return back()->withInput()->with('error', $e->getMessage());
        }

        return redirect()->route('admin.bookings.show', $booking)->with('success', 'Booking walk-in dibuat.');
    }

    public function show(Booking $booking): Response
    {
        $booking->load([
            'customer:id,name,phone,email',
            'tourSchedule:id,tour_id,trip_date,quota,booked_pax',
            'tourSchedule.tour:id,name,meeting_point,pricing_type',
            'passengers:id,booking_id,name,phone,age',
            'rentalItems:id,booking_id,rental_item_id,qty,price_snapshot,deposit_snapshot,status',
            'rentalItems.rentalItem:id,name',
            'payments' => fn ($q) => $q->orderByDesc('created_at'),
        ]);

        return Inertia::render('admin/bookings/show', [
            'booking' => [
                'id' => $booking->id,
                'code' => $booking->code,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'payment_status' => $booking->payment_status->value,
                'payment_status_label' => $booking->payment_status->label(),
                'pax_count' => $booking->pax_count,
                'subtotal_tour' => $booking->subtotal_tour,
                'subtotal_rental' => $booking->subtotal_rental,
                'deposit_total' => $booking->deposit_total,
                'discount' => $booking->discount,
                'grand_total' => $booking->grand_total,
                'dp_amount' => $booking->dp_amount,
                'remaining' => $this->payments->remaining($booking),
                'expired_at' => $booking->expired_at?->toIso8601String(),
                'cancel_reason' => $booking->cancel_reason,
                'note' => $booking->note,
                'customer' => $booking->customer?->only(['name', 'phone', 'email']),
                'tour' => $booking->tourSchedule?->tour?->name,
                'meeting_point' => $booking->tourSchedule?->tour?->meeting_point,
                'trip_date' => $booking->tourSchedule?->trip_date?->toIso8601String(),
                'passengers' => $booking->passengers->map(fn ($p) => ['name' => $p->name, 'phone' => $p->phone, 'age' => $p->age]),
                'rental_items' => $booking->rentalItems->map(fn ($r) => [
                    'name' => $r->rentalItem?->name,
                    'qty' => $r->qty,
                    'price_snapshot' => $r->price_snapshot,
                    'deposit_snapshot' => $r->deposit_snapshot,
                    'status' => $r->status->value,
                ]),
                'payments' => $booking->payments->map(fn ($p) => [
                    'code' => $p->code,
                    'type' => $p->type->value,
                    'method' => $p->method->value,
                    'amount' => $p->amount,
                    'direction' => $p->direction->value,
                    'status' => $p->status->value,
                    'created_at' => $p->created_at?->toIso8601String(),
                ]),
            ],
            'availableSchedules' => TourSchedule::query()
                ->where('tour_id', $booking->tourSchedule?->tour_id)
                ->where('id', '!=', $booking->tour_schedule_id)
                ->where('status', ScheduleStatus::Open->value)
                ->whereDate('trip_date', '>=', now()->toDateString())
                ->orderBy('trip_date')
                ->get(['id', 'trip_date', 'quota', 'booked_pax'])
                ->map(fn (TourSchedule $s) => [
                    'id' => $s->id,
                    'trip_date' => $s->trip_date->toIso8601String(),
                    'remaining' => max(0, $s->quota - $s->booked_pax),
                ]),
            'can' => [
                'manage' => $booking->status !== BookingStatus::Completed,
            ],
        ]);
    }

    public function confirm(Booking $booking): RedirectResponse
    {
        $this->authorizeManage();

        try {
            $this->bookings->confirm($booking);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Booking dikonfirmasi.');
    }

    public function cancel(CancelBookingRequest $request, Booking $booking): RedirectResponse
    {
        try {
            $this->bookings->cancel($booking, $request->string('reason')->value(), $request->user()?->id);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Booking dibatalkan.');
    }

    public function recordCash(RecordCashPaymentRequest $request, Booking $booking): RedirectResponse
    {
        $type = PaymentType::from($request->string('type')->value());

        try {
            $this->payments->recordCash($booking, $type, $request->user()->id);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Pembayaran cash dicatat.');
    }

    public function reschedule(RescheduleBookingRequest $request, Booking $booking): RedirectResponse
    {
        try {
            $this->bookings->reschedule($booking, $request->integer('tour_schedule_id'));
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Jadwal booking diperbarui.');
    }

    private function authorizeManage(): void
    {
        if (! (request()->user()?->can('bookings.manage') ?? false)) {
            abort(403);
        }
    }
}
