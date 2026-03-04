<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fuel_purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fuel_order_id')->constrained()->onDelete('restrict');
            $table->decimal('liters_purchased', 10, 2);
            $table->decimal('price_per_liter', 10, 2);
            $table->decimal('total_cost', 12, 2);
            $table->timestamp('purchased_at');
            $table->foreignId('recorded_by_records_user_id')->constrained('users')->onDelete('restrict');
            $table->string('receipt_ref')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_purchases');
    }
};

