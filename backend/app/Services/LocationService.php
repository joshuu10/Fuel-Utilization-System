<?php

namespace App\Services;

use App\Models\FuelPoint;

class LocationService
{
    /**
     * Calculate distance between two points using Haversine formula
     * Returns distance in kilometers
     */
    public function calculateDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadius = 6371; // Earth's radius in kilometers

        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2) +
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
             sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return round($earthRadius * $c, 2);
    }

    /**
     * Find nearest fuel points to given coordinates
     */
    public function findNearestFuelPoints(float $lat, float $lng, int $limit = 10): array
    {
        $fuelPoints = FuelPoint::active()->get();

        $pointsWithDistance = $fuelPoints->map(function ($point) use ($lat, $lng) {
            $distance = $this->calculateDistance($lat, $lng, $point->lat, $point->lng);
            return [
                'fuel_point' => $point,
                'distance_km' => $distance,
            ];
        })->sortBy('distance_km')->take($limit);

        return $pointsWithDistance->values()->all();
    }
}

