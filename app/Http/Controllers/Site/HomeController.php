<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\PricingType;
use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Models\Tour;
use App\Models\TourCategory;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $featured = Tour::query()
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'coverImage:id,tour_id,path'])
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (Tour $tour): array => $this->toCard($tour))
            ->values();

        $testimonials = Testimonial::query()
            ->where('is_approved', true)
            ->latest()
            ->take(12)
            ->get()
            ->map(fn (Testimonial $t): array => [
                'name' => $t->name,
                'meta' => $t->meta,
                'rating' => $t->rating,
                'quote' => $t->message,
                'img' => $t->avatar_url,
            ])
            ->values();

        return Inertia::render('public/home', [
            'featured' => $featured,
            'categories' => TourCategory::query()->where('is_active', true)->orderBy('name')->get(['name', 'slug']),
            'testimonials' => $testimonials,
        ]);
    }

    /**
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
