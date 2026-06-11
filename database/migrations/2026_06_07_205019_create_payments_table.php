<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // PAY-YYYYMMDD-####
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('type'); // PaymentType
            $table->string('method'); // PaymentMethod
            $table->unsignedBigInteger('amount');
            $table->string('direction')->default('in'); // PaymentDirection
            $table->string('status')->default('pending'); // PaymentStatus
            $table->foreignId('bank_account_id')->nullable()->constrained()->nullOnDelete();
            $table->string('proof_path')->nullable();
            $table->string('duitku_reference')->nullable()->index();
            $table->string('duitku_merchant_order_id')->nullable()->unique();
            $table->text('qris_string')->nullable();
            $table->text('qris_url')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expired_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->string('rejected_reason')->nullable();
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
