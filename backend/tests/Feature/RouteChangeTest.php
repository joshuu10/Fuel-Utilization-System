<?php

namespace Tests\Feature;

use App\Models\Driver;
use App\Models\FuelRate;
use App\Models\Route;
use App\Models\RouteChange;
use App\Models\Trip;
use App\Models\Truck;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RouteChangeTest extends TestCase
{
    use RefreshDatabase;

    public function test_route_change_creates_audit_record_and_preserves_history(): void
    {
        // Setup
        $admin = User::factory()->create(['role' => 'ADMIN']);
        $distribution = User::factory()->create(['role' => 'DISTRIBUTION']);
        
        FuelRate::factory()->create([
            'active' => true,
            'effective_from' => now()->subDay(),
            'with_load_rate_l_per_km' => 0.5,
            'without_load_rate_l_per_km' => 0.3,
        ]);

        $truck = Truck::factory()->create(['status' => 'FREE']);
        $driver = Driver::factory()->create();
        $oldRoute = Route::factory()->create(['distance_km' => 100]);
        $newRoute = Route::factory()->create(['distance_km' => 150]);

        // Create trip
        $trip = Trip::factory()->create([
            'truck_id' => $truck->id,
            'driver_id' => $driver->id,
            'route_id' => $oldRoute->id,
            'assigned_by_distribution_user_id' => $distribution->id,
            'load_type' => 'WITH_LOAD',
            'distance_km_snapshot' => 100,
            'rate_l_per_km_snapshot' => 0.5,
            'fuel_required_liters' => 50,
            'status' => 'PENDING_LOGISTICS',
        ]);

        // Request route change
        $response = $this->actingAs($distribution, 'sanctum')->postJson("/api/trips/{$trip->id}/route-change-request", [
            'new_route_id' => $newRoute->id,
            'reason' => 'Road closure requires alternative route',
            'priority' => 'HIGH',
        ]);

        $response->assertStatus(201);
        $routeChange = RouteChange::where('trip_id', $trip->id)->first();
        $this->assertNotNull($routeChange);
        $this->assertEquals(100, $routeChange->old_distance_km);
        $this->assertEquals(50, $routeChange->old_fuel_required_liters);

        // Approve route change
        $response = $this->actingAs($admin, 'sanctum')->postJson("/api/route-changes/{$routeChange->id}/approve");
        $response->assertStatus(200);

        // Verify trip updated with new route and recalculated fuel
        $trip->refresh();
        $this->assertEquals($newRoute->id, $trip->route_id);
        $this->assertEquals(150, $trip->distance_km_snapshot);
        $this->assertEquals(75, $trip->fuel_required_liters); // 150 * 0.5

        // Verify old values preserved in route change record
        $routeChange->refresh();
        $this->assertEquals(100, $routeChange->old_distance_km);
        $this->assertEquals(50, $routeChange->old_fuel_required_liters);
        $this->assertEquals(150, $routeChange->new_distance_km);
        $this->assertEquals(75, $routeChange->new_fuel_required_liters);

        // Verify audit log created
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'ROUTE_CHANGE_REQUESTED',
            'entity_type' => 'App\Models\Trip',
            'entity_id' => $trip->id,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'ROUTE_CHANGE_APPROVED',
            'entity_type' => 'App\Models\Trip',
            'entity_id' => $trip->id,
        ]);
    }
}
