<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['name', 'rating', 'is_approved', 'created_at'];

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $status = $request->string('status')->value();
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';

        $testimonials = Testimonial::query()
            ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('message', 'like', "%{$search}%")))
            ->when($status === 'pending', fn ($query) => $query->where('is_approved', false))
            ->when($status === 'approved', fn ($query) => $query->where('is_approved', true))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Testimonial $t): array => [
                'id' => $t->id,
                'name' => $t->name,
                'meta' => $t->meta,
                'avatar_url' => $t->avatar_url,
                'rating' => $t->rating,
                'message' => $t->message,
                'is_approved' => $t->is_approved,
                'created_at' => $t->created_at?->translatedFormat('d M Y'),
            ]);

        return Inertia::render('admin/testimonials/index', [
            'testimonials' => $testimonials,
            'query' => [
                'search' => $search,
                'status' => in_array($status, ['pending', 'approved'], true) ? $status : '',
                'sort' => $sort,
                'dir' => $dir,
            ],
            'counts' => [
                'pending' => Testimonial::query()->where('is_approved', false)->count(),
                'approved' => Testimonial::query()->where('is_approved', true)->count(),
            ],
        ]);
    }

    public function approve(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->update(['is_approved' => true]);

        return back()->with('success', 'Testimoni ditayangkan.');
    }

    public function unapprove(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->update(['is_approved' => false]);

        return back()->with('success', 'Testimoni disembunyikan dari halaman utama.');
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->delete();

        return back()->with('success', 'Testimoni dihapus.');
    }
}
