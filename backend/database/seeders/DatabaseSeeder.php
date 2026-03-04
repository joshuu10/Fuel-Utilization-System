<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            UserSeeder::class,
            DriverSeeder::class,
            TruckSeeder::class,
            RouteSeeder::class,
            FuelPointSeeder::class,
            FuelRateSeeder::class,
        ]);
    }
}

