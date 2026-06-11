<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tour_facilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('type'); // FacilityType: included, excluded
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tour_facilities');
    }
};
