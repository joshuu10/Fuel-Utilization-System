<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Admin\TruckController;
use App\Http\Controllers\Api\Admin\DriverController;
use App\Http\Controllers\Api\Admin\RouteController;
use App\Http\Controllers\Api\Admin\FuelPointController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\FuelRateController;
use App\Http\Controllers\Api\TripController;
use App\Http\Controllers\Api\FuelOrderController;
use App\Http\Controllers\Api\FuelPurchaseController;
use App\Http\Controllers\Api\Driver\DriverTripController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\OutboxController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\RouteChangeController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [HealthController::class, 'check']);

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/auth/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    // Admin routes
    Route::prefix('admin')->middleware('role:ADMIN')->group(function () {
        Route::apiResource('trucks', TruckController::class);
        Route::apiResource('drivers', DriverController::class);
        Route::apiResource('routes', RouteController::class);
        Route::apiResource('fuel-points', FuelPointController::class);
        Route::apiResource('users', UserController::class);
        Route::apiResource('fuel-rates', FuelRateController::class);
        Route::get('fuel-rates/active/current', [FuelRateController::class, 'getActive']);
    });

    // Distribution routes
    Route::middleware('role:DISTRIBUTION')->group(function () {
        Route::apiResource('trips', TripController::class)->except(['update', 'destroy']);
        Route::post('trips/{trip}/route-change-request', [RouteChangeController::class, 'request']);
        
        // Read-only access to master data for trip assignment
        Route::get('trucks', [TruckController::class, 'index']);
        Route::get('drivers', [DriverController::class, 'index']);
        Route::get('routes', [RouteController::class, 'index']);
        Route::get('fuel-rates/active/current', [FuelRateController::class, 'getActive']);
    });

    // Logistics routes
    Route::middleware('role:LOGISTICS')->group(function () {
        Route::get('trips/pending', [TripController::class, 'pending']);
        Route::post('trips/{trip}/fuel-order', [FuelOrderController::class, 'create']);
        Route::get('fuel-orders', [FuelOrderController::class, 'index']);
        Route::post('trips/{trip}/route-change-request', [RouteChangeController::class, 'request']);
    });

    // Nearest fuel points (available to Logistics)
    Route::middleware('role:LOGISTICS')->get('fuel-points/nearest', [FuelPointController::class, 'nearest']);

    // Records routes
    Route::middleware('role:RECORDS')->group(function () {
        Route::get('fuel-orders/issued', [FuelOrderController::class, 'issued']);
        Route::post('fuel-orders/{fuelOrder}/purchase', [FuelPurchaseController::class, 'store']);
        Route::get('fuel-purchases', [FuelPurchaseController::class, 'index']);
    });

    // Driver routes
    Route::prefix('driver')->middleware('role:DRIVER')->group(function () {
        Route::get('trips/current', [DriverTripController::class, 'current']);
        Route::post('trips/{trip}/updates', [DriverTripController::class, 'updateStatus']);
    });

    // Reports (Admin only)
    Route::prefix('reports')->middleware('role:ADMIN')->group(function () {
        Route::get('truck-status', [ReportController::class, 'truckStatus']);
        Route::get('fuel-variance', [ReportController::class, 'fuelVariance']);
        Route::get('cost-summary', [ReportController::class, 'costSummary']);
        Route::get('route-changes', [ReportController::class, 'routeChanges']);
        Route::get('exceptions', [ReportController::class, 'exceptions']);
        Route::get('export/csv', [ReportController::class, 'exportCsv']);
    });

    // Route Change Management (Admin)
    Route::prefix('route-changes')->middleware('role:ADMIN')->group(function () {
        Route::get('pending', [RouteChangeController::class, 'pending']);
        Route::post('{routeChange}/approve', [RouteChangeController::class, 'approve']);
        Route::post('{routeChange}/reject', [RouteChangeController::class, 'reject']);
        Route::get('{routeChange}', [RouteChangeController::class, 'show']);
    });

    // Route Changes (view all - for reports)
    Route::get('route-changes', [RouteChangeController::class, 'index'])->middleware('role:ADMIN');

    // Outbox Messages (Admin/Support)
    Route::prefix('outbox')->middleware('role:ADMIN')->group(function () {
        Route::get('messages', [OutboxController::class, 'index']);
        Route::get('messages/{outboxMessage}', [OutboxController::class, 'show']);
        Route::post('messages/{outboxMessage}/retry', [OutboxController::class, 'retry']);
    });

    // Common trip routes
    Route::get('trips', [TripController::class, 'index']);
    Route::get('trips/{trip}', [TripController::class, 'show']);
    Route::patch('trips/{trip}/status', [TripController::class, 'updateStatus']);
});

