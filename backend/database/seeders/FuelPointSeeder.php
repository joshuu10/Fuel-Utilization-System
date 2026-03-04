<?php

namespace Database\Seeders;

use App\Models\FuelPoint;
use Illuminate\Database\Seeder;

class FuelPointSeeder extends Seeder
{
    public function run(): void
    {
        $fuelPoints = [
            [
                'name' => 'Main Fuel Station Lagos',
                'type' => 'FUEL_STATION',
                'lat' => 6.5244,
                'lng' => 3.3792,
                'address' => 'Lagos Main Road, Lagos',
                'active' => true,
            ],
            [
                'name' => 'Substation Ikeja',
                'type' => 'SUBSTATION',
                'lat' => 6.5244,
                'lng' => 3.3792,
                'address' => 'Ikeja Industrial Area, Lagos',
                'active' => true,
            ],
            [
                'name' => 'Main Fuel Station Abuja',
                'type' => 'FUEL_STATION',
                'lat' => 9.0765,
                'lng' => 7.3986,
                'address' => 'Central Business District, Abuja',
                'active' => true,
            ],
            [
                'name' => 'Substation Wuse',
                'type' => 'SUBSTATION',
                'lat' => 9.0765,
                'lng' => 7.3986,
                'address' => 'Wuse Zone 5, Abuja',
                'active' => true,
            ],
            [
                'name' => 'Main Fuel Station Port Harcourt',
                'type' => 'FUEL_STATION',
                'lat' => 4.8156,
                'lng' => 7.0498,
                'address' => 'Port Harcourt Expressway',
                'active' => true,
            ],
        ];

        foreach ($fuelPoints as $point) {
            FuelPoint::create($point);
        }
    }
}

