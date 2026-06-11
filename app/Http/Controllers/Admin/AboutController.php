<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAboutRequest;
use App\Models\About;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function edit(): Response
    {
        $about = About::current();

        return Inertia::render('admin/about/edit', [
            'about' => [
                'hero_title' => $about->hero_title,
                'hero_subtitle' => $about->hero_subtitle,
                'hero_image' => $about->hero_image,
                'hero_image_url' => $this->url($about->hero_image),
                'story' => $about->story,
                'vision' => $about->vision,
                'mission' => $about->mission,
                'stats' => $about->stats ?? [],
                'values' => $about->values ?? [],
                'team' => collect($about->team ?? [])->map(fn (array $m) => [
                    'name' => $m['name'] ?? '',
                    'role' => $m['role'] ?? '',
                    'photo' => $m['photo'] ?? null,
                    'photo_url' => $this->url($m['photo'] ?? null),
                    'bio' => $m['bio'] ?? '',
                ])->values()->all(),
                'milestones' => $about->milestones ?? [],
                'cta_title' => $about->cta_title,
                'cta_subtitle' => $about->cta_subtitle,
                'is_active' => $about->is_active,
            ],
        ]);
    }

    public function update(UpdateAboutRequest $request): RedirectResponse
    {
        $about = About::current();
        $data = $request->safe()->except(['hero_image_upload', 'team']);

        // Hero image: pakai upload baru bila ada, jika tidak pertahankan path lama.
        if ($request->hasFile('hero_image_upload')) {
            $this->deleteFile($about->hero_image);
            $data['hero_image'] = $request->file('hero_image_upload')->store('about', 'public');
        }

        // Tim: resolve foto per anggota (upload baru menang atas path lama).
        $team = [];
        foreach ($request->validated('team', []) as $i => $member) {
            $photo = $member['photo'] ?? null;

            if ($request->hasFile("team.{$i}.photo_upload")) {
                $photo = $request->file("team.{$i}.photo_upload")->store('about/team', 'public');
            }

            $team[] = [
                'name' => $member['name'],
                'role' => $member['role'],
                'photo' => $photo,
                'bio' => $member['bio'] ?? null,
            ];
        }
        $data['team'] = $team;
        $data['is_active'] = $request->boolean('is_active');

        $about->update($data);

        return redirect()
            ->route('admin.about.edit')
            ->with('success', 'Halaman Tentang Kami berhasil diperbarui.');
    }

    private function url(?string $path): ?string
    {
        return $path ? Storage::disk('public')->url($path) : null;
    }

    private function deleteFile(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
