<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('route_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->onDelete('cascade');
            $table->foreignId('old_route_id')->constrained('routes')->onDelete('restrict');
            $table->foreignId('new_route_id')->constrained('routes')->onDelete('restrict');
            $table->foreignId('requested_by_user_id')->constrained('users')->onDelete('restrict');
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users')->onDelete('restrict');
            $table->text('reason');
            $table->enum('priority', ['LOW', 'MED', 'HIGH', 'CRITICAL'])->default('MED');
            $table->enum('status', ['PENDING', 'APPROVED', 'REJECTED'])->default('PENDING');
            $table->decimal('old_distance_km', 10, 2);
            $table->decimal('old_rate_l_per_km', 8, 4);
            $table->decimal('old_fuel_required_liters', 10, 2);
            $table->decimal('new_distance_km', 10, 2)->nullable();
            $table->decimal('new_rate_l_per_km', 8, 4)->nullable();
            $table->decimal('new_fuel_required_liters', 10, 2)->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('requested_at')->useCurrent();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('route_changes');
    }
};
