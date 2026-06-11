<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\FacilityType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TourFacility extends Model
{
    protected $fillable = ['tour_id', 'name', 'type'];

    protected function casts(): array
    {
        return [
            'type' => FacilityType::class,
        ];
    }

    /** @return BelongsTo<Tour, $this> */
    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }
}
