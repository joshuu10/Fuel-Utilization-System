<?php

namespace Database\Seeders;

use App\Models\FuelRate;
use Illuminate\Database\Seeder;

class FuelRateSeeder extends Seeder
{
    public function run(): void
    {
        FuelRate::create([
            'with_load_rate_l_per_km' => 0.5,
            'without_load_rate_l_per_km' => 0.4,
            'effective_from' => now(),
            'active' => true,
        ]);
    }
}

