<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_rental_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('rental_item_id')->constrained()->cascadeOnUpdate()->restrictOnDelete();
            $table->smallInteger('qty')->unsigned();
            $table->unsignedBigInteger('price_snapshot');
            $table->unsignedBigInteger('deposit_snapshot')->default(0);
            $table->string('status')->default('reserved'); // RentalItemStatus
            $table->timestamp('handed_over_at')->nullable();
            $table->foreignId('handed_over_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['booking_id', 'rental_item_id']);
            $table->index(['rental_item_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_rental_items');
    }
};
