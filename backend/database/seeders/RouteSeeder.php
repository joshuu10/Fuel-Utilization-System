<?php

namespace Database\Seeders;

use App\Models\Route;
use Illuminate\Database\Seeder;

class RouteSeeder extends Seeder
{
    public function run(): void
    {
        $routes = [
            [
                'name' => 'Lagos to Abuja',
                'code' => 'LAG-ABJ',
                'point_a_name' => 'Lagos Distribution Center',
                'point_a_lat' => 6.5244,
                'point_a_lng' => 3.3792,
                'point_b_name' => 'Abuja Distribution Center',
                'point_b_lat' => 9.0765,
                'point_b_lng' => 7.3986,
                'distance_km' => 750.5,
            ],
            [
                'name' => 'Lagos to Port Harcourt',
                'code' => 'LAG-PHC',
                'point_a_name' => 'Lagos Distribution Center',
                'point_a_lat' => 6.5244,
                'point_a_lng' => 3.3792,
                'point_b_name' => 'Port Harcourt Distribution Center',
                'point_b_lat' => 4.8156,
                'point_b_lng' => 7.0498,
                'distance_km' => 620.3,
            ],
            [
                'name' => 'Abuja to Kano',
                'code' => 'ABJ-KAN',
                'point_a_name' => 'Abuja Distribution Center',
                'point_a_lat' => 9.0765,
                'point_a_lng' => 7.3986,
                'point_b_name' => 'Kano Distribution Center',
                'point_b_lat' => 12.0022,
                'point_b_lng' => 8.5919,
                'distance_km' => 450.8,
            ],
            [
                'name' => 'Lagos to Ibadan',
                'code' => 'LAG-IBD',
                'point_a_name' => 'Lagos Distribution Center',
                'point_a_lat' => 6.5244,
                'point_a_lng' => 3.3792,
                'point_b_name' => 'Ibadan Distribution Center',
                'point_b_lat' => 7.3775,
                'point_b_lng' => 3.9470,
                'distance_km' => 150.2,
            ],
        ];

        foreach ($routes as $route) {
            Route::create($route);
        }
    }
}

