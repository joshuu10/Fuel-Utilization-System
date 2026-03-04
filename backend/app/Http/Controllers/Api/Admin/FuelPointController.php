<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\FuelPoint;
use App\Services\LocationService;
use Illuminate\Http\Request;

class FuelPointController extends Controller
{
    protected LocationService $locationService;

    public function __construct(LocationService $locationService)
    {
        $this->locationService = $locationService;
    }

    public function index(Request $request)
    {
        $query = FuelPoint::query();

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('active')) {
            $query->where('active', $request->boolean('active'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'type' => 'required|in:FUEL_STATION,SUBSTATION',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'address' => 'nullable|string',
            'description' => 'nullable|string',
            'active' => 'boolean',
        ]);

        $fuelPoint = FuelPoint::create($request->all());

        return response()->json($fuelPoint, 201);
    }

    public function show(FuelPoint $fuelPoint)
    {
        return response()->json($fuelPoint->load('fuelOrders'));
    }

    public function update(Request $request, FuelPoint $fuelPoint)
    {
        $request->validate([
            'name' => 'sometimes|string',
            'type' => 'sometimes|in:FUEL_STATION,SUBSTATION',
            'lat' => 'sometimes|numeric',
            'lng' => 'sometimes|numeric',
            'address' => 'nullable|string',
            'description' => 'nullable|string',
            'active' => 'boolean',
        ]);

        $fuelPoint->update($request->all());

        return response()->json($fuelPoint);
    }

    public function destroy(FuelPoint $fuelPoint)
    {
        if ($fuelPoint->fuelOrders()->exists()) {
            return response()->json(['message' => 'Cannot delete fuel point with existing orders'], 422);
        }

        $fuelPoint->delete();

        return response()->json(['message' => 'Fuel point deleted successfully']);
    }

    public function nearest(Request $request)
    {
        $request->validate([
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'limit' => 'nullable|integer|min:1|max:20',
        ]);

        $nearest = $this->locationService->findNearestFuelPoints(
            $request->lat,
            $request->lng,
            $request->input('limit', 10)
        );

        return response()->json($nearest);
    }
}

