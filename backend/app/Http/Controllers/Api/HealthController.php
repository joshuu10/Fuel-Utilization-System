<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class HealthController extends Controller
{
    public function check(Request $request)
    {
        $status = 'ok';
        $checks = [];

        // Database check
        try {
            DB::connection()->getPdo();
            $checks['database'] = 'ok';
        } catch (\Exception $e) {
            $checks['database'] = 'error: ' . $e->getMessage();
            $status = 'error';
        }

        // Cache check
        try {
            Cache::put('health_check', 'ok', 1);
            $cacheValue = Cache::get('health_check');
            $checks['cache'] = $cacheValue === 'ok' ? 'ok' : 'error';
        } catch (\Exception $e) {
            $checks['cache'] = 'error: ' . $e->getMessage();
            $status = 'error';
        }

        // Queue check (if using database queue)
        try {
            $queueConnection = config('queue.default');
            $checks['queue'] = $queueConnection === 'database' ? 'ok' : "using {$queueConnection}";
        } catch (\Exception $e) {
            $checks['queue'] = 'error: ' . $e->getMessage();
        }

        return response()->json([
            'status' => $status,
            'version' => config('app.version', '1.0.0'),
            'environment' => config('app.env'),
            'timestamp' => now()->toIso8601String(),
            'checks' => $checks,
        ], $status === 'ok' ? 200 : 503);
    }
}
