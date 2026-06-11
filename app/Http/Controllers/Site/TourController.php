<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Http\Controllers\Controller;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourSchedule;
use App\Services\BookingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TourController extends Controller
{
    public function __construct(private readonly BookingService $bookings) {}

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $categorySlug = (string) $request->string('category');
        $type = (string) $request->string('type');
        $sort = $request->string('sort')->value();
        $date = (string) $request->string('date');
        $hasDate = preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) === 1;

        $tours = Tour::query()
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'coverImage:id,tour_id,path'])
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->when($categorySlug !== '', fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $categorySlug)))
            ->when($hasDate, fn ($q) => $q->whereHas('schedules', fn ($s) => $s
                ->whereDate('trip_date', $date)
                ->whereIn('status', [ScheduleStatus::Open, ScheduleStatus::Full])))
            ->when(in_array($type, ['open_trip', 'private_trip'], true), fn ($q) => $q->where('pricing_type', $type))
            ->when($sort === 'price_asc', fn ($q) => $q->orderByRaw('COALESCE(price_per_pax, price_private) asc'))
            ->when($sort === 'price_desc', fn ($q) => $q->orderByRaw('COALESCE(price_per_pax, price_private) desc'))
            ->when(! in_array($sort, ['price_asc', 'price_desc'], true), fn ($q) => $q->latest())
            ->paginate(9)
            ->withQueryString()
            ->through(fn (Tour $tour) => $this->toCard($tour));

        return Inertia::render('public/tours', [
            'tours' => $tours,
            'categories' => TourCategory::query()->where('is_active', true)->orderBy('name')->get(['name', 'slug']),
            'query' => [
                'search' => $search ?: null,
                'category' => $categorySlug ?: null,
                'type' => $type ?: null,
                'sort' => $sort ?: null,
                'date' => $hasDate ? $date : null,
            ],
        ]);
    }

    public function show(Tour $tour): Response
    {
        abort_unless($tour->is_active, 404);

        $tour->load([
            'category:id,name,slug',
            'images:id,tour_id,path,is_cover,sort_order',
            'facilities:id,tour_id,name,type',
            'itineraries:id,tour_id,time,activity,sort_order',
        ]);

        $isOpen = $tour->pricing_type === PricingType::OpenTrip;

        $schedules = $tour->schedules()
            ->whereIn('status', [ScheduleStatus::Open, ScheduleStatus::Full])
            ->whereDate('trip_date', '>=', now()->toDateString())
            ->orderBy('trip_date')
            ->get()
            ->map(fn (TourSchedule $s) => [
                'id' => $s->id,
                'trip_date' => $s->trip_date->toDateString(),
                'remaining' => $isOpen ? $this->bookings->remainingQuota($s) : ($this->bookings->remainingQuota($s) > 0 ? 1 : 0),
                'quota' => $s->quota,
            ])
            ->values();

        return Inertia::render('public/tour-detail', [
            'tour' => [
                'slug' => $tour->slug,
                'name' => $tour->name,
                'category' => $tour->category?->name,
                'description' => $tour->description,
                'pricing_type' => $tour->pricing_type->value,
                'price' => $isOpen ? $tour->price_per_pax : $tour->price_private,
                'unit' => $isOpen ? '/orang' : '/grup',
                'min_pax' => $tour->min_pax,
                'max_pax' => $tour->max_pax,
                'duration_hours' => $tour->duration_hours,
                'meeting_point' => $tour->meeting_point,
                'meeting_point_url' => $tour->meeting_point_url,
                'images' => $tour->images->map(fn ($i) => Storage::disk('public')->url($i->path))->values(),
                'facilities' => $tour->facilities->map(fn ($f) => ['name' => $f->name, 'type' => $f->type->value])->values(),
                'itineraries' => $tour->itineraries->map(fn ($i) => ['time' => $i->time, 'activity' => $i->activity])->values(),
            ],
            'schedules' => $schedules,
        ]);
    }

    /**
     * Bentuk ringkas tour untuk kartu daftar (cocok dgn komponen TourCard).
     *
     * @return array<string, mixed>
     */
    private function toCard(Tour $tour): array
    {
        $isOpen = $tour->pricing_type === PricingType::OpenTrip;
        $price = $isOpen ? $tour->price_per_pax : $tour->price_private;

        return [
            'slug' => $tour->slug,
            'name' => $tour->name,
            'cat' => $tour->category?->name ?? 'Tour',
            'dur' => $tour->duration_hours.' jam',
            'point' => $tour->meeting_point,
            'price' => number_format((int) $price, 0, ',', '.'),
            'unit' => $isOpen ? '/orang' : '/grup',
            'cover_url' => $tour->coverImage ? Storage::disk('public')->url($tour->coverImage->path) : null,
            'href' => "/tour/{$tour->slug}",
        ];
    }
}
