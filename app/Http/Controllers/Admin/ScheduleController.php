<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\ScheduleStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BulkScheduleRequest;
use App\Http\Requests\Admin\StoreScheduleRequest;
use App\Http\Requests\Admin\UpdateScheduleRequest;
use App\Models\Tour;
use App\Models\TourSchedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['trip_date', 'quota', 'booked_pax', 'status', 'created_at'];

    public function index(Request $request): Response
    {
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'trip_date';
        $dir = $request->string('dir')->value() === 'desc' ? 'desc' : 'asc';
        $tourId = $request->integer('tour_id');
        $month = (string) $request->string('month'); // format YYYY-MM

        $schedules = TourSchedule::query()
            ->select(['id', 'tour_id', 'trip_date', 'quota', 'booked_pax', 'status', 'note'])
            ->with('tour:id,name,pricing_type')
            ->when($tourId > 0, fn ($query) => $query->where('tour_id', $tourId))
            ->when(preg_match('/^\d{4}-\d{2}$/', $month) === 1, function ($query) use ($month) {
                [$year, $m] = explode('-', $month);
                $query->whereYear('trip_date', $year)->whereMonth('trip_date', $m);
            })
            ->orderBy($sort, $dir)
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/schedules/index', [
            'schedules' => $schedules,
            'tours' => Tour::query()->orderBy('name')->get(['id', 'name']),
            'query' => [
                'sort' => $sort,
                'dir' => $dir,
                'tour_id' => $tourId > 0 ? $tourId : null,
                'month' => $month !== '' ? $month : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/schedules/create', [
            'tours' => Tour::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'max_pax']),
        ]);
    }

    public function store(StoreScheduleRequest $request): RedirectResponse
    {
        TourSchedule::create([
            ...$request->validated(),
            'booked_pax' => 0,
        ]);

        return redirect()
            ->route('admin.schedules.index')
            ->with('success', 'Jadwal trip berhasil ditambahkan.');
    }

    public function bulkStore(BulkScheduleRequest $request): RedirectResponse
    {
        $weekdays = array_map('intval', $request->validated('weekdays'));
        $quota = (int) $request->validated('quota');
        $tourId = (int) $request->validated('tour_id');

        $cursor = Carbon::parse($request->validated('start_date'))->startOfDay();
        $end = Carbon::parse($request->validated('end_date'))->startOfDay();

        $created = 0;
        $skipped = 0;

        while ($cursor->lte($end)) {
            if (in_array($cursor->dayOfWeek, $weekdays, true)) {
                $schedule = TourSchedule::firstOrCreate(
                    ['tour_id' => $tourId, 'trip_date' => $cursor->toDateString()],
                    ['quota' => $quota, 'booked_pax' => 0, 'status' => ScheduleStatus::Open],
                );

                $schedule->wasRecentlyCreated ? $created++ : $skipped++;
            }

            $cursor->addDay();
        }

        $message = "{$created} jadwal dibuat.".($skipped > 0 ? " {$skipped} dilewati (sudah ada)." : '');

        return redirect()
            ->route('admin.schedules.index')
            ->with($created > 0 ? 'success' : 'warning', $message);
    }

    public function edit(TourSchedule $schedule): Response
    {
        $schedule->load('tour:id,name');

        return Inertia::render('admin/schedules/edit', [
            'schedule' => [
                'id' => $schedule->id,
                'tour_name' => $schedule->tour->name,
                'trip_date' => $schedule->trip_date->toDateString(),
                'quota' => $schedule->quota,
                'booked_pax' => $schedule->booked_pax,
                'status' => $schedule->status->value,
                'note' => $schedule->note,
            ],
        ]);
    }

    public function update(UpdateScheduleRequest $request, TourSchedule $schedule): RedirectResponse
    {
        $schedule->update($request->validated());

        return redirect()
            ->route('admin.schedules.index')
            ->with('success', 'Jadwal trip berhasil diperbarui.');
    }

    public function destroy(TourSchedule $schedule): RedirectResponse
    {
        if (! (request()->user()?->can('schedules.manage') ?? false)) {
            abort(403);
        }

        if ($schedule->booked_pax > 0 || $schedule->bookings()->exists()) {
            return back()->with('error', 'Jadwal tidak bisa dihapus karena sudah ada booking.');
        }

        $schedule->delete();

        return redirect()
            ->route('admin.schedules.index')
            ->with('success', 'Jadwal trip berhasil dihapus.');
    }
}
