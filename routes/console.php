<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('bookings:expire-pending')->everyTenMinutes()->withoutOverlapping();
Schedule::command('payments:expire-qris')->everyFiveMinutes()->withoutOverlapping();
Schedule::command('schedules:mark-done')->dailyAt('23:00');
