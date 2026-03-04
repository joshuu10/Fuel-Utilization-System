<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTripRequest;
use App\Models\Trip;
use App\Services\AuditLogService;
use App\Services\FuelCalculationService;
use Illuminate\Http\Request;

class TripController extends Controller
{
    protected FuelCalculationService $fuelCalculationService;
    protected AuditLogService $auditLogService;

    public function __construct(FuelCalculationService $fuelCalculationService, AuditLogService $auditLogService)
    {
        $this->fuelCalculationService = $fuelCalculationService;
        $this->auditLogService = $auditLogService;
    }

    public function index(Request $request)
    {
        $query = Trip::with(['truck', 'driver', 'route', 'fuelOrder.fuelPoint']);

        // Role-based filtering
        if ($request->user()->isDriver()) {
            $query->where('driver_id', $request->user()->driver->id ?? 0);
        } elseif ($request->user()->isDistribution()) {
            $query->where('assigned_by_distribution_user_id', $request->user()->id);
        } elseif ($request->user()->isLogistics()) {
            $query->whereIn('status', ['PENDING_LOGISTICS', 'FUELING_ASSIGNED']);
        }

        // Status filter
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreTripRequest $request)
    {
        $truck = \App\Models\Truck::findOrFail($request->truck_id);
        
        if (!$truck->isFree()) {
            return response()->json(['message' => 'Truck is not available'], 422);
        }

        $route = \App\Models\Route::findOrFail($request->route_id);
        $calculation = $this->fuelCalculationService->calculateFuelRequired($route, $request->load_type);

        $trip = Trip::create([
            'truck_id' => $request->truck_id,
            'driver_id' => $request->driver_id,
            'route_id' => $request->route_id,
            'assigned_by_distribution_user_id' => $request->user()->id,
            'load_type' => $request->load_type,
            'distance_km_snapshot' => $calculation['distance_km'],
            'rate_l_per_km_snapshot' => $calculation['rate_l_per_km'],
            'fuel_required_liters' => $calculation['fuel_required_liters'],
            'status' => 'PENDING_LOGISTICS',
            'assigned_at' => now(),
        ]);

        // Update truck status
        $truck->update(['status' => 'ON_ROUTE']);

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'TRIP_CREATED',
            'App\Models\Trip',
            $trip->id,
            null,
            [
                'truck_id' => $trip->truck_id,
                'driver_id' => $trip->driver_id,
                'route_id' => $trip->route_id,
                'load_type' => $trip->load_type,
                'fuel_required_liters' => $trip->fuel_required_liters,
            ]
        );

        return response()->json($trip->load(['truck', 'driver', 'route']), 201);
    }

    public function show(Trip $trip)
    {
        return response()->json($trip->load(['truck', 'driver', 'route', 'fuelOrder.fuelPoint', 'fuelOrder.fuelPurchase', 'updates.createdBy']));
    }

    public function pending(Request $request)
    {
        $trips = Trip::where('status', 'PENDING_LOGISTICS')
            ->with(['truck', 'driver', 'route'])
            ->paginate(15);

        return response()->json($trips);
    }

    public function updateStatus(Request $request, Trip $trip)
    {
        $request->validate([
            'status' => 'required|in:PENDING_LOGISTICS,FUELING_ASSIGNED,IN_TRANSIT,COMPLETED,CANCELLED',
        ]);

        $oldStatus = $trip->status;
        $trip->update(['status' => $request->status]);

        // Update timestamps
        if ($request->status === 'IN_TRANSIT' && !$trip->started_at) {
            $trip->update(['started_at' => now()]);
        }

        if ($request->status === 'COMPLETED') {
            $trip->update(['completed_at' => now()]);
            $trip->truck->update(['status' => 'FREE']);
        }

        if ($request->status === 'CANCELLED') {
            $trip->truck->update(['status' => 'FREE']);
        }

        return response()->json($trip->load(['truck', 'driver', 'route']));
    }
}

