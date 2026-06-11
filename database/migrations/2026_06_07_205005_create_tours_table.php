<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tours', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_category_id')->constrained()->cascadeOnUpdate()->restrictOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->string('pricing_type'); // PricingType: open_trip, private_trip
            $table->unsignedBigInteger('price_per_pax')->nullable();
            $table->unsignedBigInteger('price_private')->nullable();
            $table->smallInteger('min_pax')->unsigned();
            $table->smallInteger('max_pax')->unsigned();
            $table->smallInteger('duration_hours')->unsigned();
            $table->string('meeting_point');
            $table->string('meeting_point_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tours');
    }
};
