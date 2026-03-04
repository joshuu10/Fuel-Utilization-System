<?php

namespace Tests\Feature;

use App\Models\FuelOrder;
use App\Models\FuelPurchase;
use App\Models\FuelRate;
use App\Models\Route;
use App\Models\SystemConfig;
use App\Models\Trip;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VarianceExceptionTest extends TestCase
{
    use RefreshDatabase;

    public function test_variance_exceptions_computed_correctly(): void
    {
        // Setup tolerance config
        SystemConfig::set('fuel_tolerance_percent', 5);
        SystemConfig::set('fuel_tolerance_liters', 2);

        $recordsUser = User::factory()->create(['role' => 'RECORDS']);
        
        FuelRate::factory()->create([
            'active' => true,
            'effective_from' => now()->subDay(),
        ]);

        $trip = Trip::factory()->create();
        $fuelOrder = FuelOrder::factory()->create([
            'trip_id' => $trip->id,
            'liters_authorized' => 100,
        ]);

        // Purchase within tolerance
        $response = $this->actingAs($recordsUser, 'sanctum')->postJson("/api/fuel-orders/{$fuelOrder->id}/purchase", [
            'liters_purchased' => 102, // Within 5% tolerance
            'price_per_liter' => 1.5,
            'purchased_at' => now(),
            'receipt_ref' => 'REC001',
        ]);

        $response->assertStatus(201);
        $purchase = FuelPurchase::first();
        $this->assertFalse($purchase->is_exception);

        // Purchase exceeding tolerance
        $fuelOrder2 = FuelOrder::factory()->create([
            'trip_id' => $trip->id,
            'liters_authorized' => 100,
        ]);

        $response = $this->actingAs($recordsUser, 'sanctum')->postJson("/api/fuel-orders/{$fuelOrder2->id}/purchase", [
            'liters_purchased' => 110, // Exceeds 5% tolerance (max 105)
            'price_per_liter' => 1.5,
            'purchased_at' => now(),
            'receipt_ref' => 'REC002',
        ]);

        $response->assertStatus(201);
        $purchase2 = FuelPurchase::where('fuel_order_id', $fuelOrder2->id)->first();
        $this->assertTrue($purchase2->is_exception);
        $this->assertEquals('OVER_TOLERANCE', $purchase2->exception_type);
        $this->assertNotNull($purchase2->exception_notes);

        // Purchase without receipt
        $fuelOrder3 = FuelOrder::factory()->create([
            'trip_id' => $trip->id,
            'liters_authorized' => 100,
        ]);

        $response = $this->actingAs($recordsUser, 'sanctum')->postJson("/api/fuel-orders/{$fuelOrder3->id}/purchase", [
            'liters_purchased' => 100,
            'price_per_liter' => 1.5,
            'purchased_at' => now(),
            'receipt_ref' => '', // Missing receipt
        ]);

        $response->assertStatus(201);
        $purchase3 = FuelPurchase::where('fuel_order_id', $fuelOrder3->id)->first();
        $this->assertTrue($purchase3->is_exception);
        $this->assertStringContainsString('MISSING_RECEIPT', $purchase3->exception_type);
    }
}
