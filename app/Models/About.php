<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class About extends Model
{
    protected $fillable = [
        'hero_title',
        'hero_subtitle',
        'hero_image',
        'story',
        'vision',
        'mission',
        'stats',
        'values',
        'team',
        'milestones',
        'cta_title',
        'cta_subtitle',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'stats' => 'array',
            'values' => 'array',
            'team' => 'array',
            'milestones' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Ambil baris singleton "Tentang Kami" (buat bila belum ada).
     */
    public static function current(): self
    {
        return static::query()->firstOrCreate([], [
            'hero_title' => 'Tentang Kami',
        ]);
    }
}
