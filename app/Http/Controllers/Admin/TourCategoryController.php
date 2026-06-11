<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTourCategoryRequest;
use App\Http\Requests\Admin\UpdateTourCategoryRequest;
use App\Models\TourCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TourCategoryController extends Controller
{
    /**
     * Kolom yang boleh di-sort server-side.
     *
     * @var list<string>
     */
    private const SORTABLE = ['name', 'is_active', 'created_at'];

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';

        $categories = TourCategory::query()
            ->select(['id', 'name', 'slug', 'is_active', 'created_at'])
            ->withCount('tours')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/tour-categories/index', [
            'categories' => $categories,
            'query' => [
                'search' => $search,
                'sort' => $sort,
                'dir' => $dir,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/tour-categories/create');
    }

    public function store(StoreTourCategoryRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = Str::slug($data['name']);
        $data['is_active'] = $request->boolean('is_active');

        TourCategory::create($data);

        return redirect()
            ->route('admin.tour-categories.index')
            ->with('success', 'Kategori tour berhasil ditambahkan.');
    }

    public function edit(TourCategory $tourCategory): Response
    {
        return Inertia::render('admin/tour-categories/edit', [
            'category' => $tourCategory->only(['id', 'name', 'slug', 'is_active']),
        ]);
    }

    public function update(UpdateTourCategoryRequest $request, TourCategory $tourCategory): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = Str::slug($data['name']);
        $data['is_active'] = $request->boolean('is_active');

        $tourCategory->update($data);

        return redirect()
            ->route('admin.tour-categories.index')
            ->with('success', 'Kategori tour berhasil diperbarui.');
    }

    public function destroy(TourCategory $tourCategory): RedirectResponse
    {
        if (! $this->authorizeManage($tourCategory)) {
            abort(403);
        }

        if ($tourCategory->tours()->exists()) {
            return back()->with('error', 'Kategori tidak bisa dihapus karena masih dipakai tour.');
        }

        $tourCategory->delete();

        return redirect()
            ->route('admin.tour-categories.index')
            ->with('success', 'Kategori tour berhasil dihapus.');
    }

    private function authorizeManage(TourCategory $category): bool
    {
        return request()->user()?->can('tour-categories.manage') ?? false;
    }
}
