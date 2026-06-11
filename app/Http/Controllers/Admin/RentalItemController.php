<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreRentalItemRequest;
use App\Http\Requests\Admin\UpdateRentalItemRequest;
use App\Models\RentalCategory;
use App\Models\RentalItem;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RentalItemController extends Controller
{
    /**
     * @var list<string>
     */
    private const SORTABLE = ['name', 'price_per_trip', 'stock_qty', 'is_active', 'created_at'];

    public function __construct(private readonly ImageUploadService $images) {}

    public function index(Request $request): Response
    {
        $search = (string) $request->string('search');
        $sort = in_array($request->string('sort')->value(), self::SORTABLE, true) ? $request->string('sort')->value() : 'created_at';
        $dir = $request->string('dir')->value() === 'asc' ? 'asc' : 'desc';
        $categoryId = $request->integer('category_id');

        $items = RentalItem::query()
            ->select(['id', 'rental_category_id', 'name', 'image_path', 'price_per_trip', 'deposit_amount', 'stock_qty', 'track_units', 'is_active', 'created_at'])
            ->with('category:id,name')
            ->withCount('units')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->when($categoryId > 0, fn ($query) => $query->where('rental_category_id', $categoryId))
            ->orderBy($sort, $dir)
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/rental-items/index', [
            'items' => $items,
            'categories' => RentalCategory::query()->orderBy('name')->get(['id', 'name']),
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
        return Inertia::render('admin/rental-items/create', [
            'categories' => RentalCategory::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(StoreRentalItemRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['track_units'] = $request->boolean('track_units');
        $data['is_active'] = $request->boolean('is_active');
        $data['deposit_amount'] = (int) ($data['deposit_amount'] ?? 0);

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->images->store($request->file('image'), 'rental-items');
        }
        unset($data['image']);

        RentalItem::create($data);

        return redirect()
            ->route('admin.rental-items.index')
            ->with('success', 'Barang rental berhasil ditambahkan.');
    }

    public function edit(RentalItem $rentalItem): Response
    {
        return Inertia::render('admin/rental-items/edit', [
            'item' => $rentalItem->only(['id', 'rental_category_id', 'name', 'image_path', 'price_per_trip', 'deposit_amount', 'stock_qty', 'track_units', 'is_active']),
            'imageUrl' => $rentalItem->image_path ? asset('storage/'.$rentalItem->image_path) : null,
            'categories' => RentalCategory::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateRentalItemRequest $request, RentalItem $rentalItem): RedirectResponse
    {
        $data = $request->validated();
        $data['track_units'] = $request->boolean('track_units');
        $data['is_active'] = $request->boolean('is_active');
        $data['deposit_amount'] = (int) ($data['deposit_amount'] ?? 0);

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->images->store($request->file('image'), 'rental-items', $rentalItem->image_path);
        }
        unset($data['image']);

        $rentalItem->update($data);

        return redirect()
            ->route('admin.rental-items.index')
            ->with('success', 'Barang rental berhasil diperbarui.');
    }

    public function destroy(RentalItem $rentalItem): RedirectResponse
    {
        if (! (request()->user()?->can('rental-items.manage') ?? false)) {
            abort(403);
        }

        if ($rentalItem->bookingItems()->exists()) {
            return back()->with('error', 'Barang tidak bisa dihapus karena sudah dipakai pada booking.');
        }

        $this->images->delete($rentalItem->image_path);
        $rentalItem->delete();

        return redirect()
            ->route('admin.rental-items.index')
            ->with('success', 'Barang rental berhasil dihapus.');
    }
}
