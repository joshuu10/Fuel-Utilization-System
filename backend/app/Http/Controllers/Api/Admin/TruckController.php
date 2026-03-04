<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Truck;
use Illuminate\Http\Request;

class TruckController extends Controller
{
    public function index(Request $request)
    {
        $query = Truck::query();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'plate_no' => 'required|string|unique:trucks,plate_no',
            'model' => 'nullable|string',
            'current_lat' => 'nullable|numeric',
            'current_lng' => 'nullable|numeric',
            'current_location_text' => 'nullable|string',
            'status' => 'required|in:FREE,ON_ROUTE,IN_SERVICE',
        ]);

        $truck = Truck::create($request->all());

        return response()->json($truck, 201);
    }

    public function show(Truck $truck)
    {
        return response()->json($truck->load('trips'));
    }

    public function update(Request $request, Truck $truck)
    {
        $request->validate([
            'plate_no' => 'sometimes|string|unique:trucks,plate_no,' . $truck->id,
            'model' => 'nullable|string',
            'current_lat' => 'nullable|numeric',
            'current_lng' => 'nullable|numeric',
            'current_location_text' => 'nullable|string',
            'status' => 'sometimes|in:FREE,ON_ROUTE,IN_SERVICE',
        ]);

        $truck->update($request->all());

        return response()->json($truck);
    }

    public function destroy(Truck $truck)
    {
        if ($truck->trips()->exists()) {
            return response()->json(['message' => 'Cannot delete truck with existing trips'], 422);
        }

        $truck->delete();

        return response()->json(['message' => 'Truck deleted successfully']);
    }
}

