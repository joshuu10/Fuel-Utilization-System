<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FuelOrder;
use App\Models\FuelPurchase;
use App\Models\SystemConfig;
use App\Services\AuditLogService;
use Illuminate\Http\Request;

class FuelPurchaseController extends Controller
{
    protected AuditLogService $auditLogService;

    public function __construct(AuditLogService $auditLogService)
    {
        $this->auditLogService = $auditLogService;
    }

    public function index(Request $request)
    {
        $query = FuelPurchase::with(['fuelOrder.trip.truck', 'fuelOrder.trip.driver', 'fuelOrder.trip.route', 'fuelOrder.fuelPoint']);

        if ($request->has('date_from')) {
            $query->whereDate('purchased_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('purchased_at', '<=', $request->date_to);
        }

        if ($request->has('truck_id')) {
            $query->whereHas('fuelOrder.trip', function ($q) use ($request) {
                $q->where('truck_id', $request->truck_id);
            });
        }

        return response()->json($query->orderBy('purchased_at', 'desc')->paginate(15));
    }

    public function store(Request $request, FuelOrder $fuelOrder)
    {
        $request->validate([
            'liters_purchased' => 'required|numeric|min:0',
            'price_per_liter' => 'required|numeric|min:0',
            'purchased_at' => 'required|date',
            'receipt_ref' => 'nullable|string',
        ]);

        // Check tolerance
        $tolerancePercent = SystemConfig::get('fuel_tolerance_percent', 5);
        $toleranceLiters = SystemConfig::get('fuel_tolerance_liters', 2);
        
        $variance = $request->liters_purchased - $fuelOrder->liters_authorized;
        $variancePercent = ($fuelOrder->liters_authorized > 0) 
            ? abs(($variance / $fuelOrder->liters_authorized) * 100) 
            : 0;
        
        $maxAllowedPercent = $fuelOrder->liters_authorized * (1 + $tolerancePercent / 100);
        $minAllowedPercent = $fuelOrder->liters_authorized * (1 - $tolerancePercent / 100);
        $maxAllowedLiters = $fuelOrder->liters_authorized + $toleranceLiters;
        $minAllowedLiters = $fuelOrder->liters_authorized - $toleranceLiters;

        // Check if exceeds tolerance (either percent or absolute)
        $exceedsTolerance = $request->liters_purchased > $maxAllowedPercent 
            || $request->liters_purchased < $minAllowedPercent
            || $request->liters_purchased > $maxAllowedLiters
            || $request->liters_purchased < $minAllowedLiters;

        // Determine exception type
        $isException = $exceedsTolerance || empty($request->receipt_ref);
        $exceptionType = null;
        $exceptionNotes = null;

        if ($isException) {
            if ($exceedsTolerance) {
                $exceptionType = $request->liters_purchased > $fuelOrder->liters_authorized ? 'OVER_TOLERANCE' : 'UNDER_TOLERANCE';
                $exceptionNotes = sprintf(
                    'Variance: %.2fL (%.2f%%). Tolerance: ±%.2f%% or ±%.2fL',
                    $variance,
                    $variancePercent,
                    $tolerancePercent,
                    $toleranceLiters
                );
            }
            if (empty($request->receipt_ref)) {
                $exceptionType = $exceptionType ? $exceptionType . ',MISSING_RECEIPT' : 'MISSING_RECEIPT';
                $exceptionNotes = ($exceptionNotes ? $exceptionNotes . '. ' : '') . 'Receipt reference not provided';
            }
        }

        $totalCost = $request->liters_purchased * $request->price_per_liter;

        $purchase = FuelPurchase::create([
            'fuel_order_id' => $fuelOrder->id,
            'liters_purchased' => $request->liters_purchased,
            'price_per_liter' => $request->price_per_liter,
            'total_cost' => $totalCost,
            'purchased_at' => $request->purchased_at,
            'recorded_by_records_user_id' => $request->user()->id,
            'receipt_ref' => $request->receipt_ref,
            'is_exception' => $isException,
            'exception_type' => $exceptionType,
            'exception_notes' => $exceptionNotes,
        ]);

        // Log audit trail
        $this->auditLogService->log(
            $request->user()->id,
            'FUEL_PURCHASE_RECORDED',
            'App\Models\FuelPurchase',
            $purchase->id,
            null,
            [
                'fuel_order_id' => $fuelOrder->id,
                'liters_purchased' => $request->liters_purchased,
                'liters_authorized' => $fuelOrder->liters_authorized,
                'variance' => $variance,
                'is_exception' => $isException,
            ]
        );

        // Update fuel order status
        $fuelOrder->update(['status' => 'FUELED']);

        return response()->json($purchase->load(['fuelOrder.trip.truck', 'fuelOrder.trip.driver', 'fuelOrder.fuelPoint']), 201);
    }
}

