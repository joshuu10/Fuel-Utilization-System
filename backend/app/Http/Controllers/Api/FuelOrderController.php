<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FuelOrder;
use App\Models\Trip;
use App\Services\AuditLogService;
use App\Services\LocationService;
use App\Services\NotificationService;
use Illuminate\Http\Request;

class FuelOrderController extends Controller
{
    protected LocationService $locationService;
    protected NotificationService $notificationService;
    protected AuditLogService $auditLogService;

    public function __construct(
        LocationService $locationService,
        NotificationService $notificationService,
        AuditLogService $auditLogService
    ) {
        $this->locationService = $locationService;
        $this->notificationService = $notificationService;
        $this->auditLogService = $auditLogService;
    }

    public function index(Request $request)
    {
        $query = FuelOrder::with(['trip.truck', 'trip.driver', 'trip.route', 'fuelPoint']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->paginate(15));
    }

    public function create(Request $request, Trip $trip)
    {
        $request->validate([
            'fuel_point_id' => 'required|exists:fuel_points,id',
            'liters_authorized' => 'required|numeric|min:0',
            'message_channel' => 'required|in:SMS,WHATSAPP',
        ]);

        if ($trip->status !== 'PENDING_LOGISTICS') {
            return response()->json(['message' => 'Trip is not in pending logistics status'], 422);
        }

        $fuelOrder = FuelOrder::create([
            'trip_id' => $trip->id,
            'fuel_point_id' => $request->fuel_point_id,
            'liters_authorized' => $request->liters_authorized,
            'issued_by_logistics_user_id' => $request->user()->id,
            'status' => 'ISSUED',
            'message_channel' => $request->message_channel,
        ]);

        // Send notification to driver
        $sent = $this->notificationService->sendFuelOrderNotification($fuelOrder, $request->message_channel);

        // Send email to fuel station
        $this->notificationService->sendFuelOrderEmail($fuelOrder);

        $fuelOrder->update([
            'message_sent_at' => $sent ? now() : null,
        ]);

        // Update trip status
        $trip->update(['status' => 'FUELING_ASSIGNED']);

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'FUEL_ORDER_ISSUED',
            'App\Models\FuelOrder',
            $fuelOrder->id,
            null,
            [
                'trip_id' => $trip->id,
                'fuel_point_id' => $fuelOrder->fuel_point_id,
                'liters_authorized' => $fuelOrder->liters_authorized,
                'message_channel' => $fuelOrder->message_channel,
            ]
        );

        return response()->json($fuelOrder->load(['trip.truck', 'trip.driver', 'trip.route', 'fuelPoint']), 201);
    }

    public function issued(Request $request)
    {
        $query = FuelOrder::whereIn('status', ['ISSUED', 'ACKNOWLEDGED'])
            ->with(['trip.truck', 'trip.driver', 'trip.route', 'fuelPoint']);

        return response()->json($query->paginate(15));
    }
}

