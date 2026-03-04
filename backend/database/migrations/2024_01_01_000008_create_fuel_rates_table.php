<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fuel_rates', function (Blueprint $table) {
            $table->id();
            $table->decimal('with_load_rate_l_per_km', 8, 4);
            $table->decimal('without_load_rate_l_per_km', 8, 4);
            $table->datetime('effective_from');
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_rates');
    }
};

