<?php

namespace Tests\Feature;

use App\Models\Driver;
use App\Models\Route;
use App\Models\Truck;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TruckAssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_cannot_assign_non_free_truck(): void
    {
        $user = User::factory()->create(['role' => 'DISTRIBUTION']);
        $truck = Truck::factory()->create(['status' => 'ON_ROUTE']);
        $driver = Driver::factory()->create();
        $route = Route::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/trips', [
            'truck_id' => $truck->id,
            'driver_id' => $driver->id,
            'route_id' => $route->id,
            'load_type' => 'WITH_LOAD',
        ]);

        $response->assertStatus(422);
        $response->assertJson(['message' => 'Truck is not available']);
    }

    public function test_can_assign_free_truck(): void
    {
        // Create active fuel rate first
        \App\Models\FuelRate::factory()->create([
            'active' => true,
            'effective_from' => now()->subDay(),
        ]);

        $user = User::factory()->create(['role' => 'DISTRIBUTION']);
        $truck = Truck::factory()->create(['status' => 'FREE']);
        $driver = Driver::factory()->create();
        $route = Route::factory()->create(['distance_km' => 100]);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/trips', [
            'truck_id' => $truck->id,
            'driver_id' => $driver->id,
            'route_id' => $route->id,
            'load_type' => 'WITH_LOAD',
        ]);

        $response->assertStatus(201);
        $this->assertEquals('ON_ROUTE', $truck->fresh()->status);
    }
}
