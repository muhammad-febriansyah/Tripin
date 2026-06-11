<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\ScheduleStatus;
use App\Models\TourSchedule;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('schedules:mark-done')]
#[Description('Tandai jadwal trip yang sudah lewat sebagai selesai.')]
class MarkSchedulesDone extends Command
{
    public function handle(): int
    {
        $count = TourSchedule::query()
            ->whereDate('trip_date', '<', now()->toDateString())
            ->whereIn('status', [ScheduleStatus::Open->value, ScheduleStatus::Full->value])
            ->update(['status' => ScheduleStatus::Done->value]);

        $this->info("{$count} jadwal ditandai selesai.");

        return self::SUCCESS;
    }
}
