<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rental_returns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_rental_item_id')->constrained()->cascadeOnDelete();
            $table->smallInteger('returned_qty')->unsigned();
            $table->string('condition'); // ReturnCondition: good, damaged, lost
            $table->unsignedBigInteger('penalty_amount')->default(0);
            $table->string('note')->nullable();
            $table->foreignId('processed_by')->constrained('users')->cascadeOnUpdate()->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rental_returns');
    }
};
