<?php

namespace App\Http\Controllers\Api\Driver;

use App\Http\Controllers\Controller;
use App\Models\Trip;
use Illuminate\Http\Request;

class DriverTripController extends Controller
{
    public function current(Request $request)
    {
        $driver = $request->user()->driver;

        if (!$driver) {
            return response()->json(['message' => 'Driver profile not found'], 404);
        }

        $trip = Trip::where('driver_id', $driver->id)
            ->whereIn('status', ['PENDING_LOGISTICS', 'FUELING_ASSIGNED', 'IN_TRANSIT'])
            ->with(['truck', 'route', 'fuelOrder.fuelPoint', 'updates'])
            ->latest()
            ->first();

        if (!$trip) {
            return response()->json(['message' => 'No active trip found'], 404);
        }

        return response()->json($trip);
    }

    public function updateStatus(Request $request, Trip $trip)
    {
        $request->validate([
            'update_type' => 'required|in:ARRIVED_STATION,REFUELED,CHECKPOINT,ARRIVED_DESTINATION,NOTE',
            'message' => 'nullable|string',
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
        ]);

        // Verify driver owns this trip
        if ($trip->driver_id !== $request->user()->driver->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $update = $trip->updates()->create([
            'update_type' => $request->update_type,
            'message' => $request->message,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'created_by_user_id' => $request->user()->id,
        ]);

        // Auto-update trip status based on update type
        if ($request->update_type === 'ARRIVED_DESTINATION') {
            $trip->update([
                'status' => 'COMPLETED',
                'completed_at' => now(),
            ]);
            $trip->truck->update(['status' => 'FREE']);
        } elseif ($request->update_type === 'REFUELED' && $trip->status === 'FUELING_ASSIGNED') {
            $trip->update(['status' => 'IN_TRANSIT']);
            if (!$trip->started_at) {
                $trip->update(['started_at' => now()]);
            }
        }

        return response()->json($update->load('createdBy'));
    }
}

