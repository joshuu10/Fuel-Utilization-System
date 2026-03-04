<?php

namespace Database\Seeders;

use App\Models\Truck;
use Illuminate\Database\Seeder;

class TruckSeeder extends Seeder
{
    public function run(): void
    {
        $trucks = [
            ['plate_no' => 'TRK-001', 'model' => 'Mercedes Actros', 'status' => 'FREE', 'current_lat' => 6.5244, 'current_lng' => 3.3792],
            ['plate_no' => 'TRK-002', 'model' => 'Volvo FH16', 'status' => 'FREE', 'current_lat' => 6.5244, 'current_lng' => 3.3792],
            ['plate_no' => 'TRK-003', 'model' => 'Scania R730', 'status' => 'FREE', 'current_lat' => 6.5244, 'current_lng' => 3.3792],
            ['plate_no' => 'TRK-004', 'model' => 'MAN TGX', 'status' => 'FREE', 'current_lat' => 6.5244, 'current_lng' => 3.3792],
            ['plate_no' => 'TRK-005', 'model' => 'Iveco Stralis', 'status' => 'FREE', 'current_lat' => 6.5244, 'current_lng' => 3.3792],
        ];

        foreach ($trucks as $truck) {
            Truck::create($truck);
        }
    }
}

