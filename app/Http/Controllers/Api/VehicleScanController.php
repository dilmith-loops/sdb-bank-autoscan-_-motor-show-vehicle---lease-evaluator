<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiVehicleInspector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class VehicleScanController extends Controller
{
    /**
     * POST /api/scan-vehicle
     * Body: { imageBase64: string, mimeType?: string }
     */
    public function __invoke(Request $request): JsonResponse
    {
        // Gemini analysis can outlast PHP's default 30s execution limit.
        @set_time_limit(120);

        $imageBase64 = (string) $request->input('imageBase64', '');
        $mimeType = (string) $request->input('mimeType', 'image/jpeg');

        if ($imageBase64 === '') {
            return response()->json(['error' => 'Vehicle image is required for analysis.'], 400);
        }

        if (! preg_match('/^image\/[\w.+-]+$/', $mimeType)) {
            $mimeType = 'image/jpeg';
        }

        $inspector = GeminiVehicleInspector::fromConfig();

        if (! $inspector->isConfigured()) {
            Log::error('Invalid or missing GEMINI_API_KEY');

            return response()->json([
                'error' => 'Gemini API key is not configured or invalid on the server.',
                'details' => 'Please set a valid GEMINI_API_KEY (from https://aistudio.google.com/app/apikey) in .env on your server.',
            ], 502);
        }

        try {
            $vehicle = $inspector->inspect($imageBase64, $mimeType);
        } catch (RuntimeException $e) {
            Log::error('All Gemini model attempts failed: '.$e->getMessage());

            return response()->json([
                'error' => 'AI vehicle analysis is unavailable. Please check your Gemini API key.',
                'details' => $e->getMessage(),
            ], 502);
        }

        return response()->json([
            'success' => true,
            'vehicle' => $vehicle,
            'analyzedAt' => now()->toIso8601String(),
        ]);
    }
}
