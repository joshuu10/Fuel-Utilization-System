<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Route;
use Illuminate\Http\Request;

class RouteController extends Controller
{
    public function index(Request $request)
    {
        $query = Route::query();

        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('code', 'like', '%' . $request->search . '%');
            });
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'code' => 'nullable|string|unique:routes,code',
            'point_a_name' => 'required|string',
            'point_a_lat' => 'required|numeric',
            'point_a_lng' => 'required|numeric',
            'point_b_name' => 'required|string',
            'point_b_lat' => 'required|numeric',
            'point_b_lng' => 'required|numeric',
            'distance_km' => 'required|numeric|min:0',
        ]);

        $route = Route::create($request->all());

        return response()->json($route, 201);
    }

    public function show(Route $route)
    {
        return response()->json($route->load('trips'));
    }

    public function update(Request $request, Route $route)
    {
        $request->validate([
            'name' => 'sometimes|string',
            'code' => 'sometimes|string|unique:routes,code,' . $route->id,
            'point_a_name' => 'sometimes|string',
            'point_a_lat' => 'sometimes|numeric',
            'point_a_lng' => 'sometimes|numeric',
            'point_b_name' => 'sometimes|string',
            'point_b_lat' => 'sometimes|numeric',
            'point_b_lng' => 'sometimes|numeric',
            'distance_km' => 'sometimes|numeric|min:0',
        ]);

        $route->update($request->all());

        return response()->json($route);
    }

    public function destroy(Route $route)
    {
        if ($route->trips()->exists()) {
            return response()->json(['message' => 'Cannot delete route with existing trips'], 422);
        }

        $route->delete();

        return response()->json(['message' => 'Route deleted successfully']);
    }
}

