<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\PricingType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTourRequest;
use App\Http\Requests\Admin\UpdateTourRequest;
use App\Models\Tour;
use App\Models\TourCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TourController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['name', 'pricing_type', 'is_active', 'created_at'];

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';
        $categoryId = $request->integer('category_id');

        $tours = Tour::query()
            ->select(['id', 'tour_category_id', 'name', 'slug', 'pricing_type', 'price_per_pax', 'price_private', 'max_pax', 'is_active', 'created_at'])
            ->with('category:id,name')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->when($categoryId > 0, fn ($query) => $query->where('tour_category_id', $categoryId))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/tours/index', [
            'tours' => $tours,
            'categories' => TourCategory::query()->orderBy('name')->get(['id', 'name']),
            'query' => [
                'search' => $search,
                'sort' => $sort,
                'dir' => $dir,
                'category_id' => $categoryId > 0 ? $categoryId : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/tours/create', [
            'categories' => TourCategory::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreTourRequest $request): RedirectResponse
    {
        $tour = DB::transaction(function () use ($request) {
            $tour = Tour::create($this->tourPayload($request));
            $this->syncRelations($tour, $request);

            return $tour;
        });

        return redirect()
            ->route('admin.tours.index')
            ->with('success', "Tour \"{$tour->name}\" berhasil ditambahkan.");
    }

    public function show(Tour $tour): Response
    {
        $tour->load([
            'category:id,name',
            'facilities:id,tour_id,name,type',
            'itineraries:id,tour_id,time,activity,sort_order',
            'images:id,tour_id,path,is_cover,sort_order',
        ]);

        $tour->loadCount('schedules');

        $schedules = $tour->schedules()
            ->where('trip_date', '>=', now()->toDateString())
            ->orderBy('trip_date')
            ->limit(8)
            ->get(['id', 'trip_date', 'quota', 'booked_pax', 'status']);

        return Inertia::render('admin/tours/show', [
            'tour' => [
                'id' => $tour->id,
                'name' => $tour->name,
                'slug' => $tour->slug,
                'description' => $tour->description,
                'category' => $tour->category?->only(['id', 'name']),
                'pricing_type' => $tour->pricing_type->value,
                'pricing_type_label' => $tour->pricing_type->label(),
                'price_per_pax' => $tour->price_per_pax,
                'price_private' => $tour->price_private,
                'min_pax' => $tour->min_pax,
                'max_pax' => $tour->max_pax,
                'duration_hours' => $tour->duration_hours,
                'meeting_point' => $tour->meeting_point,
                'meeting_point_url' => $tour->meeting_point_url,
                'is_active' => $tour->is_active,
                'created_at' => $tour->created_at,
                'schedules_count' => $tour->schedules_count,
                'facilities' => $tour->facilities->map(fn ($f) => [
                    'name' => $f->name,
                    'type' => $f->type->value,
                    'type_label' => $f->type->label(),
                ])->values(),
                'itineraries' => $tour->itineraries->map(fn ($i) => [
                    'time' => $i->time,
                    'activity' => $i->activity,
                ])->values(),
                'images' => $tour->images->map(fn ($img) => [
                    'id' => $img->id,
                    'url' => Storage::disk('public')->url($img->path),
                    'is_cover' => $img->is_cover,
                ])->values(),
                'schedules' => $schedules->map(fn ($s) => [
                    'id' => $s->id,
                    'trip_date' => $s->trip_date->toDateString(),
                    'quota' => $s->quota,
                    'booked_pax' => $s->booked_pax,
                    'status' => $s->status->value,
                    'status_label' => $s->status->label(),
                ])->values(),
            ],
        ]);
    }

    public function edit(Tour $tour): Response
    {
        $tour->load([
            'facilities:id,tour_id,name,type',
            'itineraries:id,tour_id,time,activity,sort_order',
            'images:id,tour_id,path,is_cover,sort_order',
        ]);

        return Inertia::render('admin/tours/edit', [
            'images' => $tour->images->map(fn ($img) => [
                'id' => $img->id,
                'url' => Storage::disk('public')->url($img->path),
                'is_cover' => $img->is_cover,
            ])->values(),
            'tour' => [
                'id' => $tour->id,
                'tour_category_id' => $tour->tour_category_id,
                'name' => $tour->name,
                'description' => $tour->description,
                'pricing_type' => $tour->pricing_type->value,
                'price_per_pax' => $tour->price_per_pax,
                'price_private' => $tour->price_private,
                'min_pax' => $tour->min_pax,
                'max_pax' => $tour->max_pax,
                'duration_hours' => $tour->duration_hours,
                'meeting_point' => $tour->meeting_point,
                'meeting_point_url' => $tour->meeting_point_url,
                'is_active' => $tour->is_active,
                'facilities' => $tour->facilities->map(fn ($f) => ['name' => $f->name, 'type' => $f->type->value])->values(),
                'itineraries' => $tour->itineraries->map(fn ($i) => ['time' => $i->time, 'activity' => $i->activity])->values(),
            ],
            'categories' => TourCategory::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateTourRequest $request, Tour $tour): RedirectResponse
    {
        DB::transaction(function () use ($request, $tour) {
            $tour->update($this->tourPayload($request));
            $tour->facilities()->delete();
            $tour->itineraries()->delete();
            $this->syncRelations($tour, $request);
        });

        return redirect()
            ->route('admin.tours.index')
            ->with('success', "Tour \"{$tour->name}\" berhasil diperbarui.");
    }

    public function destroy(Tour $tour): RedirectResponse
    {
        if (! (request()->user()?->can('tours.manage') ?? false)) {
            abort(403);
        }

        $tour->delete();

        return redirect()
            ->route('admin.tours.index')
            ->with('success', 'Tour berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function tourPayload(StoreTourRequest|UpdateTourRequest $request): array
    {
        $data = $request->safe()->except(['facilities', 'itineraries']);
        $isOpen = $data['pricing_type'] === PricingType::OpenTrip->value;

        return [
            ...$data,
            'slug' => Str::slug($data['name']),
            'price_per_pax' => $isOpen ? (int) $data['price_per_pax'] : null,
            'price_private' => $isOpen ? null : (int) $data['price_private'],
            'is_active' => $request->boolean('is_active'),
        ];
    }

    private function syncRelations(Tour $tour, StoreTourRequest|UpdateTourRequest $request): void
    {
        $facilities = $request->validated('facilities', []);
        if (! empty($facilities)) {
            $tour->facilities()->createMany($facilities);
        }

        $itineraries = $request->validated('itineraries', []);
        foreach (array_values($itineraries) as $index => $itinerary) {
            $tour->itineraries()->create([
                'time' => $itinerary['time'],
                'activity' => $itinerary['activity'],
                'sort_order' => $index + 1,
            ]);
        }
    }
}
