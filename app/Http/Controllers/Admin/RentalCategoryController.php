<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreRentalCategoryRequest;
use App\Http\Requests\Admin\UpdateRentalCategoryRequest;
use App\Models\RentalCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RentalCategoryController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['name', 'is_active', 'created_at'];

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';

        $categories = RentalCategory::query()
            ->select(['id', 'name', 'slug', 'is_active', 'created_at'])
            ->withCount('items')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/rental-categories/index', [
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
        return Inertia::render('admin/rental-categories/create');
    }

    public function store(StoreRentalCategoryRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = Str::slug($data['name']);
        $data['is_active'] = $request->boolean('is_active');

        RentalCategory::create($data);

        return redirect()
            ->route('admin.rental-categories.index')
            ->with('success', 'Kategori rental berhasil ditambahkan.');
    }

    public function edit(RentalCategory $rentalCategory): Response
    {
        return Inertia::render('admin/rental-categories/edit', [
            'category' => $rentalCategory->only(['id', 'name', 'slug', 'is_active']),
        ]);
    }

    public function update(UpdateRentalCategoryRequest $request, RentalCategory $rentalCategory): RedirectResponse
    {
        $data = $request->validated();
        $data['slug'] = Str::slug($data['name']);
        $data['is_active'] = $request->boolean('is_active');

        $rentalCategory->update($data);

        return redirect()
            ->route('admin.rental-categories.index')
            ->with('success', 'Kategori rental berhasil diperbarui.');
    }

    public function destroy(RentalCategory $rentalCategory): RedirectResponse
    {
        if (! (request()->user()?->can('rental-categories.manage') ?? false)) {
            abort(403);
        }

        if ($rentalCategory->items()->exists()) {
            return back()->with('error', 'Kategori tidak bisa dihapus karena masih dipakai barang rental.');
        }

        $rentalCategory->delete();

        return redirect()
            ->route('admin.rental-categories.index')
            ->with('success', 'Kategori rental berhasil dihapus.');
    }
}
