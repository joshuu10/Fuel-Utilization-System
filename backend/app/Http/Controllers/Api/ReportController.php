<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Truck;
use App\Models\FuelPurchase;
use App\Models\RouteChange;
use App\Models\Trip;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function truckStatus()
    {
        $statuses = Truck::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->pluck('count', 'status');

        return response()->json([
            'FREE' => $statuses->get('FREE', 0),
            'ON_ROUTE' => $statuses->get('ON_ROUTE', 0),
            'IN_SERVICE' => $statuses->get('IN_SERVICE', 0),
            'total' => Truck::count(),
        ]);
    }

    public function fuelVariance(Request $request)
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

        $purchases = $query->get();

        $variance = $purchases->map(function ($purchase) {
            return [
                'id' => $purchase->id,
                'truck' => $purchase->fuelOrder->trip->truck->plate_no,
                'driver' => $purchase->fuelOrder->trip->driver->name,
                'route' => $purchase->fuelOrder->trip->route->name,
                'fuel_station' => $purchase->fuelOrder->fuelPoint->name,
                'authorized_liters' => $purchase->fuelOrder->liters_authorized,
                'purchased_liters' => $purchase->liters_purchased,
                'variance_liters' => $purchase->variance,
                'variance_percent' => round($purchase->variance_percent, 2),
                'purchased_at' => $purchase->purchased_at,
            ];
        });

        return response()->json([
            'data' => $variance,
            'summary' => [
                'total_authorized' => $purchases->sum(function ($p) { return $p->fuelOrder->liters_authorized; }),
                'total_purchased' => $purchases->sum('liters_purchased'),
                'total_variance' => $purchases->sum(function ($p) { return $p->variance; }),
                'average_variance_percent' => $purchases->avg(function ($p) { return $p->variance_percent; }),
            ],
        ]);
    }

    public function costSummary(Request $request)
    {
        $query = FuelPurchase::query();

        $period = $request->input('period', 'daily'); // daily, weekly, monthly

        if ($request->has('date_from')) {
            $query->whereDate('purchased_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('purchased_at', '<=', $request->date_to);
        }

        switch ($period) {
            case 'weekly':
                $groupBy = DB::raw('YEAR(purchased_at), WEEK(purchased_at)');
                $query->select(DB::raw('YEAR(purchased_at) as year, WEEK(purchased_at) as week, SUM(total_cost) as total_cost, SUM(liters_purchased) as total_liters, COUNT(*) as count'))
                    ->groupBy('year', 'week');
                break;
            case 'monthly':
                $query->select(DB::raw('YEAR(purchased_at) as year, MONTH(purchased_at) as month, SUM(total_cost) as total_cost, SUM(liters_purchased) as total_liters, COUNT(*) as count'))
                    ->groupBy('year', 'month');
                break;
            default: // daily
                $query->select(DB::raw('DATE(purchased_at) as date, SUM(total_cost) as total_cost, SUM(liters_purchased) as total_liters, COUNT(*) as count'))
                    ->groupBy('date');
        }

        $summary = $query->get();

        return response()->json([
            'period' => $period,
            'data' => $summary,
            'grand_total' => [
                'total_cost' => $summary->sum('total_cost'),
                'total_liters' => $summary->sum('total_liters'),
                'total_transactions' => $summary->sum('count'),
            ],
        ]);
    }

    public function exportCsv(Request $request)
    {
        $type = $request->input('type', 'variance'); // variance, cost

        if ($type === 'variance') {
            $data = $this->fuelVariance($request)->getData(true);
            $rows = $data['data'];
            
            $csv = "Truck,Driver,Route,Fuel Station,Authorized (L),Purchased (L),Variance (L),Variance (%),Date\n";
            foreach ($rows as $row) {
                $csv .= sprintf(
                    "%s,%s,%s,%s,%.2f,%.2f,%.2f,%.2f,%s\n",
                    $row['truck'],
                    $row['driver'],
                    $row['route'],
                    $row['fuel_station'],
                    $row['authorized_liters'],
                    $row['purchased_liters'],
                    $row['variance_liters'],
                    $row['variance_percent'],
                    $row['purchased_at']
                );
            }
        } else {
            $data = $this->costSummary($request)->getData(true);
            $rows = $data['data'];
            
            $csv = "Period,Total Cost,Total Liters,Transactions\n";
            foreach ($rows as $row) {
                $period = $data['period'] === 'daily' ? $row['date'] : 
                         ($data['period'] === 'weekly' ? "Week {$row['week']}, {$row['year']}" : 
                         "{$row['month']}/{$row['year']}");
                $csv .= sprintf(
                    "%s,%.2f,%.2f,%d\n",
                    $period,
                    $row['total_cost'],
                    $row['total_liters'],
                    $row['count']
                );
            }
        }

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $type . '_report_' . date('Y-m-d') . '.csv"',
        ]);
    }

    public function routeChanges(Request $request)
    {
        $query = RouteChange::with([
            'trip.truck',
            'trip.driver',
            'oldRoute',
            'newRoute',
            'requestedBy',
            'approvedBy'
        ]);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->has('date_from')) {
            $query->whereDate('requested_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('requested_at', '<=', $request->date_to);
        }

        $routeChanges = $query->orderBy('requested_at', 'desc')->get();

        $data = $routeChanges->map(function ($rc) {
            return [
                'id' => $rc->id,
                'trip_id' => $rc->trip_id,
                'truck' => $rc->trip->truck->plate_no ?? 'N/A',
                'driver' => $rc->trip->driver->name ?? 'N/A',
                'old_route' => $rc->oldRoute->name ?? 'N/A',
                'new_route' => $rc->newRoute->name ?? 'N/A',
                'old_fuel_required' => $rc->old_fuel_required_liters,
                'new_fuel_required' => $rc->new_fuel_required_liters,
                'fuel_difference' => $rc->new_fuel_required_liters 
                    ? ($rc->new_fuel_required_liters - $rc->old_fuel_required_liters) 
                    : null,
                'reason' => $rc->reason,
                'priority' => $rc->priority,
                'status' => $rc->status,
                'requested_by' => $rc->requestedBy->name ?? 'N/A',
                'approved_by' => $rc->approvedBy->name ?? null,
                'requested_at' => $rc->requested_at,
                'approved_at' => $rc->approved_at,
            ];
        });

        return response()->json([
            'data' => $data,
            'summary' => [
                'total' => $routeChanges->count(),
                'pending' => $routeChanges->where('status', 'PENDING')->count(),
                'approved' => $routeChanges->where('status', 'APPROVED')->count(),
                'rejected' => $routeChanges->where('status', 'REJECTED')->count(),
            ],
        ]);
    }

    public function exceptions(Request $request)
    {
        $exceptions = [];

        // Over-tolerance fuel purchases
        $overTolerancePurchases = FuelPurchase::where('is_exception', true)
            ->with(['fuelOrder.trip.truck', 'fuelOrder.trip.driver', 'fuelOrder.trip.route', 'fuelOrder.fuelPoint'])
            ->get();

        foreach ($overTolerancePurchases as $purchase) {
            $exceptions[] = [
                'type' => 'FUEL_PURCHASE_EXCEPTION',
                'exception_type' => $purchase->exception_type,
                'trip_id' => $purchase->fuelOrder->trip_id,
                'truck' => $purchase->fuelOrder->trip->truck->plate_no ?? 'N/A',
                'driver' => $purchase->fuelOrder->trip->driver->name ?? 'N/A',
                'route' => $purchase->fuelOrder->trip->route->name ?? 'N/A',
                'fuel_station' => $purchase->fuelOrder->fuelPoint->name ?? 'N/A',
                'authorized_liters' => $purchase->fuelOrder->liters_authorized,
                'purchased_liters' => $purchase->liters_purchased,
                'variance' => $purchase->variance,
                'exception_notes' => $purchase->exception_notes,
                'purchased_at' => $purchase->purchased_at,
            ];
        }

        // Missing purchases (fuel orders issued but no purchase recorded)
        $missingPurchases = \App\Models\FuelOrder::whereIn('status', ['ISSUED', 'ACKNOWLEDGED'])
            ->whereDoesntHave('fuelPurchase')
            ->where('created_at', '<', now()->subHours(24)) // Older than 24 hours
            ->with(['trip.truck', 'trip.driver', 'trip.route', 'fuelPoint'])
            ->get();

        foreach ($missingPurchases as $order) {
            $exceptions[] = [
                'type' => 'MISSING_PURCHASE',
                'trip_id' => $order->trip_id,
                'truck' => $order->trip->truck->plate_no ?? 'N/A',
                'driver' => $order->trip->driver->name ?? 'N/A',
                'route' => $order->trip->route->name ?? 'N/A',
                'fuel_station' => $order->fuelPoint->name ?? 'N/A',
                'liters_authorized' => $order->liters_authorized,
                'issued_at' => $order->created_at,
                'hours_since_issue' => $order->created_at->diffInHours(now()),
            ];
        }

        // Missing updates (trips in transit for too long without updates)
        $missingUpdates = Trip::where('status', 'IN_TRANSIT')
            ->where('started_at', '<', now()->subDays(2)) // Started more than 2 days ago
            ->whereDoesntHave('updates', function ($q) {
                $q->where('created_at', '>', now()->subHours(12));
            })
            ->with(['truck', 'driver', 'route'])
            ->get();

        foreach ($missingUpdates as $trip) {
            $exceptions[] = [
                'type' => 'MISSING_UPDATE',
                'trip_id' => $trip->id,
                'truck' => $trip->truck->plate_no ?? 'N/A',
                'driver' => $trip->driver->name ?? 'N/A',
                'route' => $trip->route->name ?? 'N/A',
                'started_at' => $trip->started_at,
                'hours_since_start' => $trip->started_at->diffInHours(now()),
            ];
        }

        // Canceled trips (for reporting)
        $canceledTrips = Trip::where('status', 'CANCELLED')
            ->when($request->has('date_from'), function ($q) use ($request) {
                $q->whereDate('updated_at', '>=', $request->date_from);
            })
            ->when($request->has('date_to'), function ($q) use ($request) {
                $q->whereDate('updated_at', '<=', $request->date_to);
            })
            ->with(['truck', 'driver', 'route'])
            ->get();

        foreach ($canceledTrips as $trip) {
            $exceptions[] = [
                'type' => 'CANCELLED_TRIP',
                'trip_id' => $trip->id,
                'truck' => $trip->truck->plate_no ?? 'N/A',
                'driver' => $trip->driver->name ?? 'N/A',
                'route' => $trip->route->name ?? 'N/A',
                'canceled_at' => $trip->updated_at,
            ];
        }

        // Apply filters
        if ($request->has('type')) {
            $exceptions = array_filter($exceptions, function ($e) use ($request) {
                return $e['type'] === $request->type;
            });
        }

        return response()->json([
            'data' => array_values($exceptions),
            'summary' => [
                'total' => count($exceptions),
                'fuel_purchase_exceptions' => count(array_filter($exceptions, fn($e) => $e['type'] === 'FUEL_PURCHASE_EXCEPTION')),
                'missing_purchases' => count(array_filter($exceptions, fn($e) => $e['type'] === 'MISSING_PURCHASE')),
                'missing_updates' => count(array_filter($exceptions, fn($e) => $e['type'] === 'MISSING_UPDATE')),
                'canceled_trips' => count(array_filter($exceptions, fn($e) => $e['type'] === 'CANCELLED_TRIP')),
            ],
        ]);
    }
}

