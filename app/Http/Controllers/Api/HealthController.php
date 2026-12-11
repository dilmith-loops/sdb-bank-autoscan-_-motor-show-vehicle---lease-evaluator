<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiVehicleInspector;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    /** GET /api/health */
    public function __invoke(): JsonResponse
    {
        $inspector = GeminiVehicleInspector::fromConfig();

        return response()->json([
            'status' => 'ok',
            'service' => 'Sampath Bank AutoScan Backend',
            'timestamp' => now()->toIso8601String(),
            'geminiConfigured' => $inspector->isConfigured(),
            'keyPrefix' => $inspector->keyPrefix(),
            'php' => PHP_VERSION,
        ]);
    }
}
