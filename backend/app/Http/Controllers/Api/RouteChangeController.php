<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RouteChange;
use App\Models\Trip;
use App\Services\AuditLogService;
use App\Services\FuelCalculationService;
use App\Services\NotificationService;
use Illuminate\Http\Request;

class RouteChangeController extends Controller
{
    protected FuelCalculationService $fuelCalculationService;
    protected NotificationService $notificationService;
    protected AuditLogService $auditLogService;

    public function __construct(
        FuelCalculationService $fuelCalculationService,
        NotificationService $notificationService,
        AuditLogService $auditLogService
    ) {
        $this->fuelCalculationService = $fuelCalculationService;
        $this->notificationService = $notificationService;
        $this->auditLogService = $auditLogService;
    }

    public function request(Request $request, Trip $trip)
    {
        $request->validate([
            'new_route_id' => 'required|exists:routes,id',
            'reason' => 'required|string|min:10|max:500',
            'priority' => 'required|in:LOW,MED,HIGH,CRITICAL',
        ]);

        // Check if user has permission (Distribution or Logistics)
        if (!$request->user()->isDistribution() && !$request->user()->isLogistics()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Check if trip is in a state that allows route changes
        if (!in_array($trip->status, ['PENDING_LOGISTICS', 'FUELING_ASSIGNED'])) {
            return response()->json([
                'message' => 'Route changes can only be requested for trips in PENDING_LOGISTICS or FUELING_ASSIGNED status'
            ], 422);
        }

        // Check if there's already a pending route change
        $existingPending = RouteChange::where('trip_id', $trip->id)
            ->where('status', 'PENDING')
            ->first();

        if ($existingPending) {
            return response()->json([
                'message' => 'There is already a pending route change request for this trip'
            ], 422);
        }

        $newRoute = \App\Models\Route::findOrFail($request->new_route_id);

        // Create route change request
        $routeChange = RouteChange::create([
            'trip_id' => $trip->id,
            'old_route_id' => $trip->route_id,
            'new_route_id' => $newRoute->id,
            'requested_by_user_id' => $request->user()->id,
            'reason' => $request->reason,
            'priority' => $request->priority,
            'status' => 'PENDING',
            'old_distance_km' => $trip->distance_km_snapshot,
            'old_rate_l_per_km' => $trip->rate_l_per_km_snapshot,
            'old_fuel_required_liters' => $trip->fuel_required_liters,
            'requested_at' => now(),
        ]);

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'ROUTE_CHANGE_REQUESTED',
            'App\Models\Trip',
            $trip->id,
            [
                'old_route_id' => $trip->route_id,
                'new_route_id' => $newRoute->id,
                'reason' => $request->reason,
                'priority' => $request->priority,
            ]
        );

        return response()->json($routeChange->load(['oldRoute', 'newRoute', 'requestedBy']), 201);
    }

    public function pending(Request $request)
    {
        $query = RouteChange::where('status', 'PENDING')
            ->with(['trip.truck', 'trip.driver', 'trip.route', 'oldRoute', 'newRoute', 'requestedBy'])
            ->orderByRaw("FIELD(priority, 'CRITICAL', 'HIGH', 'MED', 'LOW')")
            ->orderBy('requested_at', 'asc');

        return response()->json($query->paginate(15));
    }

    public function approve(Request $request, RouteChange $routeChange)
    {
        if (!$routeChange->isPending()) {
            return response()->json(['message' => 'Route change is not pending'], 422);
        }

        $trip = $routeChange->trip;
        $newRoute = $routeChange->newRoute;

        // Recalculate fuel requirements
        $calculation = $this->fuelCalculationService->calculateFuelRequired(
            $newRoute,
            $trip->load_type
        );

        // Update route change with new calculations
        $routeChange->update([
            'new_distance_km' => $calculation['distance_km'],
            'new_rate_l_per_km' => $calculation['rate_l_per_km'],
            'new_fuel_required_liters' => $calculation['fuel_required_liters'],
            'approved_by_user_id' => $request->user()->id,
            'status' => 'APPROVED',
            'approved_at' => now(),
        ]);

        // Store old snapshots before updating trip
        $oldSnapshots = [
            'route_id' => $trip->route_id,
            'distance_km_snapshot' => $trip->distance_km_snapshot,
            'rate_l_per_km_snapshot' => $trip->rate_l_per_km_snapshot,
            'fuel_required_liters' => $trip->fuel_required_liters,
        ];

        // Update trip with new route and recalculated values
        $trip->update([
            'route_id' => $newRoute->id,
            'distance_km_snapshot' => $calculation['distance_km'],
            'rate_l_per_km_snapshot' => $calculation['rate_l_per_km'],
            'fuel_required_liters' => $calculation['fuel_required_liters'],
        ]);

        // Handle existing fuel order
        if ($trip->fuelOrder) {
            $fuelOrder = $trip->fuelOrder;
            
            // If fuel order is already issued, mark as superseded
            if (in_array($fuelOrder->status, ['ISSUED', 'ACKNOWLEDGED'])) {
                $fuelOrder->update(['status' => 'SUPERSEDED']);
                
                // Create new fuel order if needed (optional - can be done manually by Logistics)
                // For now, we'll just mark the old one as superseded
            }
        }

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'ROUTE_CHANGE_APPROVED',
            'App\Models\Trip',
            $trip->id,
            $oldSnapshots,
            [
                'route_id' => $trip->route_id,
                'distance_km_snapshot' => $trip->distance_km_snapshot,
                'rate_l_per_km_snapshot' => $trip->rate_l_per_km_snapshot,
                'fuel_required_liters' => $trip->fuel_required_liters,
                'route_change_id' => $routeChange->id,
            ]
        );

        // Notify affected parties
        $this->notificationService->sendRouteChangeNotification($routeChange, 'APPROVED');

        return response()->json($routeChange->load(['trip.truck', 'trip.driver', 'trip.route', 'oldRoute', 'newRoute', 'requestedBy', 'approvedBy']));
    }

    public function reject(Request $request, RouteChange $routeChange)
    {
        if (!$routeChange->isPending()) {
            return response()->json(['message' => 'Route change is not pending'], 422);
        }

        $request->validate([
            'rejection_reason' => 'required|string|min:10|max:500',
        ]);

        $routeChange->update([
            'approved_by_user_id' => $request->user()->id,
            'status' => 'REJECTED',
            'rejection_reason' => $request->rejection_reason,
            'approved_at' => now(),
        ]);

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'ROUTE_CHANGE_REJECTED',
            'App\Models\Trip',
            $routeChange->trip_id,
            null,
            [
                'route_change_id' => $routeChange->id,
                'rejection_reason' => $request->rejection_reason,
            ]
        );

        // Notify requester
        $this->notificationService->sendRouteChangeNotification($routeChange, 'REJECTED');

        return response()->json($routeChange->load(['trip', 'oldRoute', 'newRoute', 'requestedBy', 'approvedBy']));
    }

    public function index(Request $request)
    {
        $query = RouteChange::with(['trip.truck', 'trip.driver', 'trip.route', 'oldRoute', 'newRoute', 'requestedBy', 'approvedBy']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('trip_id')) {
            $query->where('trip_id', $request->trip_id);
        }

        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        return response()->json($query->orderBy('requested_at', 'desc')->paginate(15));
    }

    public function show(RouteChange $routeChange)
    {
        return response()->json($routeChange->load([
            'trip.truck',
            'trip.driver',
            'trip.route',
            'trip.fuelOrder',
            'oldRoute',
            'newRoute',
            'requestedBy',
            'approvedBy'
        ]));
    }
}
