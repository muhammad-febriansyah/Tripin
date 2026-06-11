<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentStatus;
use App\Enums\ScheduleStatus;
use App\Exports\RevenueReportExport;
use App\Http\Controllers\Controller;
use App\Models\BookingRentalItem;
use App\Models\Payment;
use App\Models\RentalReturn;
use App\Models\TourSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    /**
     * @return array{from: string, to: string}
     */
    private function range(Request $request): array
    {
        $from = $request->date('from') ? Carbon::parse($request->string('from')->value())->toDateString() : now()->startOfMonth()->toDateString();
        $to = $request->date('to') ? Carbon::parse($request->string('to')->value())->toDateString() : now()->toDateString();

        return ['from' => $from, 'to' => $to];
    }

    public function index(Request $request): Response
    {
        ['from' => $from, 'to' => $to] = $this->range($request);

        return Inertia::render('admin/reports/index', [
            'from' => $from,
            'to' => $to,
            'revenue' => $this->revenue($from, $to),
            'occupancy' => $this->occupancy($from, $to),
            'rental' => $this->rental($from, $to),
        ]);
    }

    public function export(Request $request): BinaryFileResponse
    {
        ['from' => $from, 'to' => $to] = $this->range($request);
        $revenue = $this->revenue($from, $to);

        return Excel::download(new RevenueReportExport($revenue, $from, $to), "laporan-pendapatan-{$from}-{$to}.xlsx");
    }

    /**
     * @return array<string, mixed>
     */
    private function revenue(string $from, string $to): array
    {
        $base = fn () => Payment::query()
            ->where('status', PaymentStatus::Paid->value)
            ->where('direction', PaymentDirection::In->value)
            ->whereDate('paid_at', '>=', $from)
            ->whereDate('paid_at', '<=', $to);

        $byMethod = $base()->select('method', DB::raw('SUM(amount) as total'), DB::raw('COUNT(*) as count'))
            ->groupBy('method')->get()
            ->map(fn ($r) => ['method' => $r->method->value, 'total' => (int) $r->total, 'count' => (int) $r->count]);

        $daily = $base()->select(DB::raw('DATE(paid_at) as d'), DB::raw('SUM(amount) as total'))
            ->groupBy('d')->orderBy('d')->get()
            ->map(fn ($r) => ['date' => $r->d, 'total' => (int) $r->total]);

        $byTour = Payment::query()
            ->where('payments.status', PaymentStatus::Paid->value)
            ->where('payments.direction', PaymentDirection::In->value)
            ->whereDate('payments.paid_at', '>=', $from)
            ->whereDate('payments.paid_at', '<=', $to)
            ->join('bookings', 'bookings.id', '=', 'payments.booking_id')
            ->join('tour_schedules', 'tour_schedules.id', '=', 'bookings.tour_schedule_id')
            ->join('tours', 'tours.id', '=', 'tour_schedules.tour_id')
            ->select('tours.name', DB::raw('SUM(payments.amount) as total'))
            ->groupBy('tours.name')->orderByDesc('total')->get()
            ->map(fn ($r) => ['tour' => $r->name, 'total' => (int) $r->total]);

        return [
            'total' => (int) $base()->sum('amount'),
            'count' => (int) $base()->count(),
            'by_method' => $byMethod,
            'by_tour' => $byTour,
            'daily' => $daily,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function occupancy(string $from, string $to): array
    {
        $base = fn () => TourSchedule::query()
            ->whereDate('trip_date', '>=', $from)
            ->whereDate('trip_date', '<=', $to)
            ->where('status', '!=', ScheduleStatus::Cancelled->value);

        $quota = (int) $base()->sum('quota');
        $booked = (int) $base()->sum('booked_pax');

        $byTour = $base()
            ->join('tours', 'tours.id', '=', 'tour_schedules.tour_id')
            ->select('tours.name', DB::raw('SUM(tour_schedules.quota) as quota'), DB::raw('SUM(tour_schedules.booked_pax) as booked'), DB::raw('COUNT(*) as trips'))
            ->groupBy('tours.name')->orderByDesc('booked')->get()
            ->map(fn ($r) => [
                'tour' => $r->name,
                'quota' => (int) $r->quota,
                'booked' => (int) $r->booked,
                'trips' => (int) $r->trips,
                'rate' => $r->quota > 0 ? round($r->booked / $r->quota * 100) : 0,
            ]);

        return [
            'quota' => $quota,
            'booked' => $booked,
            'rate' => $quota > 0 ? round($booked / $quota * 100) : 0,
            'by_tour' => $byTour,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function rental(string $from, string $to): array
    {
        $topItems = BookingRentalItem::query()
            ->join('bookings', 'bookings.id', '=', 'booking_rental_items.booking_id')
            ->join('tour_schedules', 'tour_schedules.id', '=', 'bookings.tour_schedule_id')
            ->join('rental_items', 'rental_items.id', '=', 'booking_rental_items.rental_item_id')
            ->whereIn('bookings.status', [BookingStatus::Confirmed->value, BookingStatus::CheckedIn->value, BookingStatus::Completed->value])
            ->whereDate('tour_schedules.trip_date', '>=', $from)
            ->whereDate('tour_schedules.trip_date', '<=', $to)
            ->select('rental_items.name', DB::raw('SUM(booking_rental_items.qty) as qty'), DB::raw('SUM(booking_rental_items.price_snapshot * booking_rental_items.qty) as revenue'))
            ->groupBy('rental_items.name')->orderByDesc('qty')->get()
            ->map(fn ($r) => ['name' => $r->name, 'qty' => (int) $r->qty, 'revenue' => (int) $r->revenue]);

        $penalty = (int) RentalReturn::query()
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->sum('penalty_amount');

        return [
            'top_items' => $topItems,
            'revenue' => $topItems->sum('revenue'),
            'penalty' => $penalty,
        ];
    }
}
