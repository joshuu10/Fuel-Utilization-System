<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('system_configs', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('type')->default('string'); // string, number, boolean, json
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default tolerance config
        DB::table('system_configs')->insert([
            'key' => 'fuel_tolerance_percent',
            'value' => '5',
            'type' => 'number',
            'description' => 'Fuel purchase tolerance percentage (e.g., 5 means ±5%)',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('system_configs')->insert([
            'key' => 'fuel_tolerance_liters',
            'value' => '2',
            'type' => 'number',
            'description' => 'Fuel purchase tolerance in liters (absolute)',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('system_configs');
    }
};
