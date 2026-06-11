<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_rental_units', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_rental_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('rental_unit_id')->constrained()->cascadeOnUpdate()->restrictOnDelete();
            $table->timestamps();

            $table->unique(['booking_rental_item_id', 'rental_unit_id'], 'bru_item_unit_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_rental_units');
    }
};
