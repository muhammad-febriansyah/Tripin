<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentStatus;
use App\Enums\ScheduleStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\TourSchedule;
use Carbon\CarbonImmutable;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $today = CarbonImmutable::today();

        $waitingVerifications = $this->waitingVerifications();
        $dpDeadlines = $this->dpDeadlines();
        $todayOps = $this->todayOps($today);

        return Inertia::render('admin/dashboard', [
            'stats' => $this->stats($today),
            'revenue30' => $this->revenue30($today),
            'upcoming' => $this->upcomingTrips($today),
            'waitingVerifications' => $waitingVerifications,
            'dpDeadlines' => $dpDeadlines,
            'todayOps' => $todayOps,
            'cashFlow' => $this->cashFlow($today),
            'receivables' => $this->receivables(),
            'bookingStatus' => $this->bookingStatusBreakdown(),
            'recentBookings' => $this->recentBookings(),
            'topTours' => $this->topTours($today),
            'actionNeeded' => [
                'verifications' => count($waitingVerifications),
                'dp_deadlines' => count($dpDeadlines),
                'checkin_today' => $todayOps['checkin_pending'],
            ],
        ]);
    }

    /**
     * @return array{
     *     bookings_today: int, bookings_delta: int|null,
     *     revenue_month: int, revenue_delta: int|null,
     *     pax_week: int,
     *     nearest_trip: array{name: string, trip_date: string, booked: int, quota: int}|null
     * }
     */
    private function stats(CarbonImmutable $today): array
    {
        $bookingsToday = Booking::query()->whereDate('created_at', $today)->count();
        $bookingsYesterday = Booking::query()->whereDate('created_at', $today->subDay())->count();

        $revenueMonth = $this->paidRevenue($today->startOfMonth(), $today->endOfMonth());
        $lastMonth = $today->subMonth();
        $revenueLastMonth = $this->paidRevenue($lastMonth->startOfMonth(), $lastMonth->endOfMonth());

        $paxWeek = (int) TourSchedule::query()
            ->whereBetween('trip_date', [$today->startOfWeek()->toDateString(), $today->endOfWeek()->toDateString()])
            ->sum('booked_pax');

        $nearest = TourSchedule::query()
            ->with('tour:id,name')
            ->whereIn('status', [ScheduleStatus::Open->value, ScheduleStatus::Full->value])
            ->whereDate('trip_date', '>=', $today->toDateString())
            ->orderBy('trip_date')
            ->first();

        return [
            'bookings_today' => $bookingsToday,
            'bookings_delta' => $this->delta($bookingsToday, $bookingsYesterday),
            'revenue_month' => $revenueMonth,
            'revenue_delta' => $this->delta($revenueMonth, $revenueLastMonth),
            'pax_week' => $paxWeek,
            'nearest_trip' => $nearest ? [
                'name' => $nearest->tour->name,
                'trip_date' => $nearest->trip_date->toDateString(),
                'booked' => $nearest->booked_pax,
                'quota' => $nearest->quota,
            ] : null,
        ];
    }

    /**
     * Pendapatan harian 30 hari terakhir (pembayaran masuk yang lunas).
     *
     * @return array{labels: list<string>, values: list<int>}
     */
    private function revenue30(CarbonImmutable $today): array
    {
        $start = $today->subDays(29);

        $rows = Payment::query()
            ->where('direction', PaymentDirection::In->value)
            ->where('status', PaymentStatus::Paid->value)
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$start->startOfDay(), $today->endOfDay()])
            ->selectRaw('DATE(paid_at) as d, SUM(amount) as total')
            ->groupBy('d')
            ->pluck('total', 'd');

        $labels = [];
        $values = [];
        for ($i = 0; $i < 30; $i++) {
            $date = $start->addDays($i)->toDateString();
            $labels[] = $date;
            $values[] = (int) ($rows[$date] ?? 0);
        }

        return ['labels' => $labels, 'values' => $values];
    }

    /**
     * @return list<array{trip_date: string, name: string, booked: int, quota: int}>
     */
    private function upcomingTrips(CarbonImmutable $today): array
    {
        return TourSchedule::query()
            ->with('tour:id,name')
            ->whereIn('status', [ScheduleStatus::Open->value, ScheduleStatus::Full->value])
            ->whereBetween('trip_date', [$today->toDateString(), $today->addDays(7)->toDateString()])
            ->orderBy('trip_date')
            ->limit(5)
            ->get()
            ->map(fn (TourSchedule $s) => [
                'trip_date' => $s->trip_date->toDateString(),
                'name' => $s->tour->name,
                'booked' => $s->booked_pax,
                'quota' => $s->quota,
            ])
            ->all();
    }

    /**
     * @return list<array{code: string, customer: string, amount: int}>
     */
    private function waitingVerifications(): array
    {
        return Payment::query()
            ->with('booking.customer:id,name')
            ->where('status', PaymentStatus::WaitingVerification->value)
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (Payment $p) => [
                'code' => $p->code,
                'customer' => $p->booking?->customer?->name ?? '—',
                'amount' => $p->amount,
            ])
            ->all();
    }

    /**
     * Booking pending yang DP-nya mendekati batas waktu.
     *
     * @return list<array{code: string, customer: string, amount: int, deadline: string}>
     */
    private function dpDeadlines(): array
    {
        return Booking::query()
            ->with('customer:id,name')
            ->where('status', BookingStatus::Pending->value)
            ->whereNotNull('expired_at')
            ->where('expired_at', '>=', now())
            ->orderBy('expired_at')
            ->limit(5)
            ->get()
            ->map(fn (Booking $b) => [
                'code' => $b->code,
                'customer' => $b->customer?->name ?? '—',
                'amount' => $b->dp_amount,
                'deadline' => $b->expired_at->toIso8601String(),
            ])
            ->all();
    }

    /**
     * Operasional hari ini: trip yang berangkat + jumlah check-in yang masih tertunda.
     *
     * @return array{trips: list<array{name: string, booked: int, quota: int, status: string}>, checkin_pending: int}
     */
    private function todayOps(CarbonImmutable $today): array
    {
        $trips = TourSchedule::query()
            ->with('tour:id,name')
            ->whereDate('trip_date', $today->toDateString())
            ->orderBy('id')
            ->get()
            ->map(fn (TourSchedule $s) => [
                'name' => $s->tour->name,
                'booked' => $s->booked_pax,
                'quota' => $s->quota,
                'status' => $s->status->value,
            ])
            ->all();

        $checkinPending = Booking::query()
            ->where('status', BookingStatus::Confirmed->value)
            ->whereHas('tourSchedule', fn ($q) => $q->whereDate('trip_date', $today->toDateString()))
            ->count();

        return ['trips' => $trips, 'checkin_pending' => $checkinPending];
    }

    /**
     * Arus kas bulan ini: uang masuk vs keluar (lunas) + saldo bersih.
     *
     * @return array{in: int, out: int, net: int}
     */
    private function cashFlow(CarbonImmutable $today): array
    {
        $from = $today->startOfMonth();
        $to = $today->endOfMonth();

        $in = $this->paidRevenue($from, $to, PaymentDirection::In);
        $out = $this->paidRevenue($from, $to, PaymentDirection::Out);

        return ['in' => $in, 'out' => $out, 'net' => $in - $out];
    }

    /**
     * Total sisa pelunasan booking aktif (grand total dikurangi yang sudah dibayar).
     */
    private function receivables(): int
    {
        $activeStatuses = [BookingStatus::Confirmed->value, BookingStatus::CheckedIn->value];

        $grandTotal = (int) Booking::query()
            ->whereIn('status', $activeStatuses)
            ->sum('grand_total');

        $paid = (int) Payment::query()
            ->where('direction', PaymentDirection::In->value)
            ->where('status', PaymentStatus::Paid->value)
            ->whereHas('booking', fn ($q) => $q->whereIn('status', $activeStatuses))
            ->sum('amount');

        return max($grandTotal - $paid, 0);
    }

    /**
     * Jumlah booking per status (urut sesuai alur).
     *
     * @return list<array{label: string, color: string, count: int}>
     */
    private function bookingStatusBreakdown(): array
    {
        $counts = Booking::query()
            ->selectRaw('status, COUNT(*) as c')
            ->groupBy('status')
            ->pluck('c', 'status');

        return array_map(fn (BookingStatus $s) => [
            'label' => $s->label(),
            'color' => $s->color(),
            'count' => (int) ($counts[$s->value] ?? 0),
        ], BookingStatus::cases());
    }

    /**
     * @return list<array{code: string, customer: string, tour: string, amount: int, status: string, status_label: string, created_at: string}>
     */
    private function recentBookings(): array
    {
        return Booking::query()
            ->with(['customer:id,name', 'tourSchedule.tour:id,name'])
            ->latest()
            ->limit(6)
            ->get()
            ->map(fn (Booking $b) => [
                'code' => $b->code,
                'customer' => $b->customer?->name ?? '—',
                'tour' => $b->tourSchedule?->tour?->name ?? '—',
                'amount' => $b->grand_total,
                'status' => $b->status->value,
                'status_label' => $b->status->label(),
                'created_at' => $b->created_at->toIso8601String(),
            ])
            ->all();
    }

    /**
     * Tour paling laku bulan ini (jumlah booking + total pax).
     *
     * @return list<array{name: string, bookings: int, pax: int}>
     */
    private function topTours(CarbonImmutable $today): array
    {
        return Booking::query()
            ->join('tour_schedules', 'bookings.tour_schedule_id', '=', 'tour_schedules.id')
            ->join('tours', 'tour_schedules.tour_id', '=', 'tours.id')
            ->whereBetween('bookings.created_at', [$today->startOfMonth(), $today->endOfMonth()])
            ->whereNotIn('bookings.status', [BookingStatus::Cancelled->value, BookingStatus::Expired->value])
            ->selectRaw('tours.name as name, COUNT(*) as bookings, SUM(bookings.pax_count) as pax')
            ->groupBy('tours.id', 'tours.name')
            ->orderByDesc('bookings')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'name' => (string) $row->name,
                'bookings' => (int) $row->bookings,
                'pax' => (int) $row->pax,
            ])
            ->all();
    }

    private function paidRevenue(CarbonImmutable $from, CarbonImmutable $to, PaymentDirection $direction = PaymentDirection::In): int
    {
        return (int) Payment::query()
            ->where('direction', $direction->value)
            ->where('status', PaymentStatus::Paid->value)
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$from, $to])
            ->sum('amount');
    }

    private function delta(int $current, int $previous): ?int
    {
        if ($previous === 0) {
            return null;
        }

        return (int) round((($current - $previous) / $previous) * 100);
    }
}
