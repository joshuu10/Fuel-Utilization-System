<?php

namespace Tests\Feature;

use App\Models\FuelRate;
use App\Models\Route;
use App\Services\FuelCalculationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FuelCalculationTest extends TestCase
{
    use RefreshDatabase;

    protected FuelCalculationService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new FuelCalculationService();
    }

    public function test_calculates_fuel_with_load_correctly(): void
    {
        // Create active fuel rate
        $rate = FuelRate::create([
            'with_load_rate_l_per_km' => 0.5,
            'without_load_rate_l_per_km' => 0.3,
            'effective_from' => now()->subDay(),
            'active' => true,
        ]);

        // Create route
        $route = Route::create([
            'name' => 'Test Route',
            'code' => 'TR001',
            'point_a_name' => 'Point A',
            'point_a_lat' => 0.0,
            'point_a_lng' => 0.0,
            'point_b_name' => 'Point B',
            'point_b_lat' => 1.0,
            'point_b_lng' => 1.0,
            'distance_km' => 100,
        ]);

        $result = $this->service->calculateFuelRequired($route, 'WITH_LOAD');

        $this->assertEquals(100, $result['distance_km']);
        $this->assertEquals(0.5, $result['rate_l_per_km']);
        $this->assertEquals(50.0, $result['fuel_required_liters']);
    }

    public function test_calculates_fuel_without_load_correctly(): void
    {
        // Create active fuel rate
        $rate = FuelRate::create([
            'with_load_rate_l_per_km' => 0.5,
            'without_load_rate_l_per_km' => 0.3,
            'effective_from' => now()->subDay(),
            'active' => true,
        ]);

        // Create route
        $route = Route::create([
            'name' => 'Test Route',
            'code' => 'TR001',
            'point_a_name' => 'Point A',
            'point_a_lat' => 0.0,
            'point_a_lng' => 0.0,
            'point_b_name' => 'Point B',
            'point_b_lat' => 1.0,
            'point_b_lng' => 1.0,
            'distance_km' => 100,
        ]);

        $result = $this->service->calculateFuelRequired($route, 'WITHOUT_LOAD');

        $this->assertEquals(100, $result['distance_km']);
        $this->assertEquals(0.3, $result['rate_l_per_km']);
        $this->assertEquals(30.0, $result['fuel_required_liters']);
    }

    public function test_throws_exception_when_no_active_rate(): void
    {
        $route = Route::create([
            'name' => 'Test Route',
            'code' => 'TR001',
            'point_a_name' => 'Point A',
            'point_a_lat' => 0.0,
            'point_a_lng' => 0.0,
            'point_b_name' => 'Point B',
            'point_b_lat' => 1.0,
            'point_b_lng' => 1.0,
            'distance_km' => 100,
        ]);

        $this->expectException(\Exception::class);
        $this->expectExceptionMessage('No active fuel rate found');

        $this->service->calculateFuelRequired($route, 'WITH_LOAD');
    }
}
