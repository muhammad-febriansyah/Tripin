<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTourImageRequest;
use App\Models\Tour;
use App\Models\TourImage;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class TourImageController extends Controller
{
    public function __construct(private readonly ImageUploadService $images) {}

    public function store(StoreTourImageRequest $request, Tour $tour): RedirectResponse
    {
        DB::transaction(function () use ($request, $tour) {
            $nextSort = (int) $tour->images()->max('sort_order');
            $hasCover = $tour->images()->where('is_cover', true)->exists();

            foreach ($request->file('images') as $file) {
                $path = $this->images->store($file, "tours/{$tour->id}");

                $tour->images()->create([
                    'path' => $path,
                    'is_cover' => ! $hasCover,
                    'sort_order' => ++$nextSort,
                ]);

                $hasCover = true;
            }
        });

        return back()->with('success', 'Gambar berhasil diunggah.');
    }

    public function setCover(TourImage $tourImage): RedirectResponse
    {
        if (! (request()->user()?->can('tours.manage') ?? false)) {
            abort(403);
        }

        DB::transaction(function () use ($tourImage) {
            TourImage::query()->where('tour_id', $tourImage->tour_id)->update(['is_cover' => false]);
            $tourImage->update(['is_cover' => true]);
        });

        return back()->with('success', 'Gambar sampul diperbarui.');
    }

    public function destroy(TourImage $tourImage): RedirectResponse
    {
        if (! (request()->user()?->can('tours.manage') ?? false)) {
            abort(403);
        }

        DB::transaction(function () use ($tourImage) {
            $wasCover = $tourImage->is_cover;
            $tourId = $tourImage->tour_id;

            $this->images->delete($tourImage->path);
            $tourImage->delete();

            // Jika sampul terhapus, promosikan gambar tersisa pertama jadi sampul.
            if ($wasCover) {
                $next = TourImage::query()->where('tour_id', $tourId)->orderBy('sort_order')->first();
                $next?->update(['is_cover' => true]);
            }
        });

        return back()->with('success', 'Gambar berhasil dihapus.');
    }
}
