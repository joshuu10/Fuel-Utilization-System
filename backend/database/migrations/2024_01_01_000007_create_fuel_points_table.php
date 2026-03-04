<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fuel_points', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('type', ['FUEL_STATION', 'SUBSTATION']);
            $table->decimal('lat', 10, 8);
            $table->decimal('lng', 11, 8);
            $table->text('address')->nullable();
            $table->text('description')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_points');
    }
};

