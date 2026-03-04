<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fuel_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->onDelete('cascade');
            $table->foreignId('fuel_point_id')->constrained()->onDelete('restrict');
            $table->decimal('liters_authorized', 10, 2);
            $table->foreignId('issued_by_logistics_user_id')->constrained('users')->onDelete('restrict');
            $table->enum('status', ['ISSUED', 'ACKNOWLEDGED', 'FUELED', 'SUPERSEDED'])->default('ISSUED');
            $table->enum('message_channel', ['SMS', 'WHATSAPP'])->default('SMS');
            $table->timestamp('message_sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_orders');
    }
};

