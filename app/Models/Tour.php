<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PricingType;
use Database\Factories\TourFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tour extends Model
{
    /** @use HasFactory<TourFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'tour_category_id',
        'name',
        'slug',
        'description',
        'pricing_type',
        'price_per_pax',
        'price_private',
        'min_pax',
        'max_pax',
        'duration_hours',
        'meeting_point',
        'meeting_point_url',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'pricing_type' => PricingType::class,
            'price_per_pax' => 'integer',
            'price_private' => 'integer',
            'min_pax' => 'integer',
            'max_pax' => 'integer',
            'duration_hours' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<TourCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(TourCategory::class, 'tour_category_id');
    }

    /** @return HasMany<TourImage, $this> */
    public function images(): HasMany
    {
        return $this->hasMany(TourImage::class)->orderBy('sort_order');
    }

    /** @return HasOne<TourImage, $this> */
    public function coverImage(): HasOne
    {
        return $this->hasOne(TourImage::class)->where('is_cover', true);
    }

    /** @return HasMany<TourFacility, $this> */
    public function facilities(): HasMany
    {
        return $this->hasMany(TourFacility::class);
    }

    /** @return HasMany<TourItinerary, $this> */
    public function itineraries(): HasMany
    {
        return $this->hasMany(TourItinerary::class)->orderBy('sort_order');
    }

    /** @return HasMany<TourSchedule, $this> */
    public function schedules(): HasMany
    {
        return $this->hasMany(TourSchedule::class);
    }
}
