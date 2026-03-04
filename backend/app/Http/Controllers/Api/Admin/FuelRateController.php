<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\FuelRate;
use Illuminate\Http\Request;

class FuelRateController extends Controller
{
    public function index(Request $request)
    {
        $query = FuelRate::query();

        if ($request->has('active')) {
            $query->where('active', $request->boolean('active'));
        }

        return response()->json($query->orderBy('effective_from', 'desc')->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'with_load_rate_l_per_km' => 'required|numeric|min:0',
            'without_load_rate_l_per_km' => 'required|numeric|min:0',
            'effective_from' => 'required|date',
            'active' => 'boolean',
        ]);

        // Deactivate all existing rates if this one is active
        if ($request->boolean('active', true)) {
            FuelRate::where('active', true)->update(['active' => false]);
        }

        $fuelRate = FuelRate::create($request->all());

        return response()->json($fuelRate, 201);
    }

    public function show(FuelRate $fuelRate)
    {
        return response()->json($fuelRate);
    }

    public function update(Request $request, FuelRate $fuelRate)
    {
        $request->validate([
            'with_load_rate_l_per_km' => 'sometimes|numeric|min:0',
            'without_load_rate_l_per_km' => 'sometimes|numeric|min:0',
            'effective_from' => 'sometimes|date',
            'active' => 'boolean',
        ]);

        // If activating this rate, deactivate others
        if ($request->has('active') && $request->boolean('active') && !$fuelRate->active) {
            FuelRate::where('active', true)->where('id', '!=', $fuelRate->id)->update(['active' => false]);
        }

        $fuelRate->update($request->all());

        return response()->json($fuelRate);
    }

    public function destroy(FuelRate $fuelRate)
    {
        $fuelRate->delete();

        return response()->json(['message' => 'Fuel rate deleted successfully']);
    }

    public function getActive()
    {
        $rate = FuelRate::getActiveRate();

        if (!$rate) {
            return response()->json(['message' => 'No active fuel rate found'], 404);
        }

        return response()->json($rate);
    }
}

