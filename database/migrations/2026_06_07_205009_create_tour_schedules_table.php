<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tour_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_id')->constrained()->cascadeOnDelete();
            $table->date('trip_date');
            $table->smallInteger('quota')->unsigned();
            $table->smallInteger('booked_pax')->unsigned()->default(0);
            $table->string('status')->default('open'); // ScheduleStatus
            $table->string('note')->nullable();
            $table->timestamps();

            $table->unique(['tour_id', 'trip_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tour_schedules');
    }
};
