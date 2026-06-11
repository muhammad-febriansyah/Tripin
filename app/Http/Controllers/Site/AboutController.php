<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\About;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function index(): Response
    {
        $about = About::current();

        abort_unless($about->is_active, 404);

        return Inertia::render('public/about', [
            'about' => [
                'hero_title' => $about->hero_title,
                'hero_subtitle' => $about->hero_subtitle,
                'hero_image_url' => $this->url($about->hero_image),
                'story' => $about->story,
                'vision' => $about->vision,
                'mission' => $about->mission,
                'stats' => $about->stats ?? [],
                'values' => $about->values ?? [],
                'team' => collect($about->team ?? [])->map(fn (array $m) => [
                    'name' => $m['name'] ?? '',
                    'role' => $m['role'] ?? '',
                    'photo_url' => $this->url($m['photo'] ?? null),
                    'bio' => $m['bio'] ?? '',
                ])->values()->all(),
                'milestones' => $about->milestones ?? [],
                'cta_title' => $about->cta_title,
                'cta_subtitle' => $about->cta_subtitle,
            ],
        ]);
    }

    private function url(?string $path): ?string
    {
        return $path ? Storage::disk('public')->url($path) : null;
    }
}
