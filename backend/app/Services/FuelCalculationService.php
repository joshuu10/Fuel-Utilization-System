<?php

namespace App\Services;

use App\Models\FuelRate;
use App\Models\Route;

class FuelCalculationService
{
    public function calculateFuelRequired(Route $route, string $loadType): array
    {
        $rate = FuelRate::getActiveRate();
        
        if (!$rate) {
            throw new \Exception('No active fuel rate found. Please configure fuel rates first.');
        }

        $ratePerKm = $loadType === 'WITH_LOAD' 
            ? $rate->with_load_rate_l_per_km 
            : $rate->without_load_rate_l_per_km;

        $fuelRequired = $route->distance_km * $ratePerKm;

        return [
            'distance_km' => $route->distance_km,
            'rate_l_per_km' => $ratePerKm,
            'fuel_required_liters' => round($fuelRequired, 2),
            'rate_snapshot' => [
                'with_load_rate' => $rate->with_load_rate_l_per_km,
                'without_load_rate' => $rate->without_load_rate_l_per_km,
                'effective_from' => $rate->effective_from,
            ],
        ];
    }
}

