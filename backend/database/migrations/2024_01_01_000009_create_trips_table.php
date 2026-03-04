<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('truck_id')->constrained()->onDelete('restrict');
            $table->foreignId('driver_id')->constrained()->onDelete('restrict');
            $table->foreignId('route_id')->constrained()->onDelete('restrict');
            $table->foreignId('assigned_by_distribution_user_id')->constrained('users')->onDelete('restrict');
            $table->enum('load_type', ['WITH_LOAD', 'WITHOUT_LOAD']);
            $table->decimal('distance_km_snapshot', 10, 2);
            $table->decimal('rate_l_per_km_snapshot', 8, 4);
            $table->decimal('fuel_required_liters', 10, 2);
            $table->enum('status', ['PENDING_LOGISTICS', 'FUELING_ASSIGNED', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED'])->default('PENDING_LOGISTICS');
            $table->timestamp('assigned_at')->useCurrent();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trips');
    }
};

