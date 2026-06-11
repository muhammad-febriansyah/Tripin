<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\UnitCondition;
use Database\Factories\RentalUnitFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentalUnit extends Model
{
    /** @use HasFactory<RentalUnitFactory> */
    use HasFactory;

    protected $fillable = ['rental_item_id', 'unit_code', 'condition', 'is_active'];

    protected function casts(): array
    {
        return [
            'condition' => UnitCondition::class,
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<RentalItem, $this> */
    public function item(): BelongsTo
    {
        return $this->belongsTo(RentalItem::class, 'rental_item_id');
    }
}
