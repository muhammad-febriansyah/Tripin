<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\UnitCondition;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreRentalUnitRequest;
use App\Http\Requests\Admin\UpdateRentalUnitRequest;
use App\Models\RentalItem;
use App\Models\RentalUnit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class RentalUnitController extends Controller
{
    public function index(RentalItem $rentalItem): Response
    {
        $units = $rentalItem->units()
            ->select(['id', 'rental_item_id', 'unit_code', 'condition', 'is_active', 'created_at'])
            ->orderBy('unit_code')
            ->get()
            ->map(fn (RentalUnit $unit) => [
                'id' => $unit->id,
                'unit_code' => $unit->unit_code,
                'condition' => $unit->condition->value,
                'condition_label' => $unit->condition->label(),
                'is_active' => $unit->is_active,
            ]);

        return Inertia::render('admin/rental-items/units/index', [
            'item' => $rentalItem->only(['id', 'name', 'stock_qty', 'track_units']),
            'units' => $units,
            'conditions' => collect(UnitCondition::cases())->map(fn (UnitCondition $c) => ['value' => $c->value, 'label' => $c->label()]),
        ]);
    }

    public function store(StoreRentalUnitRequest $request, RentalItem $rentalItem): RedirectResponse
    {
        $data = $request->validated();

        $rentalItem->units()->create([
            'unit_code' => $data['unit_code'],
            'condition' => $data['condition'],
            'is_active' => $request->boolean('is_active'),
        ]);

        return back()->with('success', 'Unit berhasil ditambahkan.');
    }

    public function update(UpdateRentalUnitRequest $request, RentalItem $rentalItem, RentalUnit $unit): RedirectResponse
    {
        abort_unless($unit->rental_item_id === $rentalItem->id, 404);

        $data = $request->validated();

        $unit->update([
            'condition' => $data['condition'],
            'is_active' => $request->boolean('is_active'),
        ]);

        return back()->with('success', 'Unit berhasil diperbarui.');
    }

    public function destroy(RentalItem $rentalItem, RentalUnit $unit): RedirectResponse
    {
        if (! (request()->user()?->can('rental-items.manage') ?? false)) {
            abort(403);
        }

        abort_unless($unit->rental_item_id === $rentalItem->id, 404);

        if (DB::table('booking_rental_units')->where('rental_unit_id', $unit->id)->exists()) {
            return back()->with('error', 'Unit tidak bisa dihapus karena sudah dipakai pada booking.');
        }

        $unit->delete();

        return back()->with('success', 'Unit berhasil dihapus.');
    }
}
