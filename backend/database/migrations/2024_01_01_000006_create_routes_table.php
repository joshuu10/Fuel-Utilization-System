<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('routes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique()->nullable();
            $table->string('point_a_name');
            $table->decimal('point_a_lat', 10, 8);
            $table->decimal('point_a_lng', 11, 8);
            $table->string('point_b_name');
            $table->decimal('point_b_lat', 10, 8);
            $table->decimal('point_b_lng', 11, 8);
            $table->decimal('distance_km', 10, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('routes');
    }
};

