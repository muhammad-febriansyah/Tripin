<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // BKG-YYYYMMDD-####
            $table->foreignId('customer_id')->constrained()->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('tour_schedule_id')->constrained()->cascadeOnUpdate()->restrictOnDelete();
            $table->smallInteger('pax_count')->unsigned();
            $table->unsignedBigInteger('price_per_pax_snapshot')->nullable();
            $table->unsignedBigInteger('price_private_snapshot')->nullable();
            $table->unsignedBigInteger('subtotal_tour')->default(0);
            $table->unsignedBigInteger('subtotal_rental')->default(0);
            $table->unsignedBigInteger('deposit_total')->default(0);
            $table->unsignedBigInteger('discount')->default(0);
            $table->unsignedBigInteger('grand_total')->default(0);
            $table->unsignedBigInteger('dp_amount')->default(0);
            $table->string('status')->default('pending'); // BookingStatus
            $table->string('payment_status')->default('unpaid'); // BookingPaymentStatus
            $table->timestamp('expired_at')->nullable();
            $table->timestamp('checked_in_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->string('cancel_reason')->nullable();
            $table->text('note')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['tour_schedule_id', 'status']);
            $table->index('status');
            $table->index('payment_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
