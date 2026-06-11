<?php

declare(strict_types=1);

namespace App\Enums;

enum ScheduleStatus: string
{
    case Open = 'open';
    case Full = 'full';
    case Closed = 'closed';
    case Done = 'done';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Open => 'Buka',
            self::Full => 'Penuh',
            self::Closed => 'Ditutup',
            self::Done => 'Selesai',
            self::Cancelled => 'Dibatalkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Open => 'green',
            self::Full => 'orange',
            self::Closed => 'gray',
            self::Done => 'blue',
            self::Cancelled => 'red',
        };
    }
}
