<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Multimodal vehicle inspection & Sri Lankan market valuation using the Gemini REST API.
 */
class GeminiVehicleInspector
{
    private const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent';

    /**
     * Shared hosting kills long requests with its own timeout page, so each Gemini
     * call is capped hard and only two models are tried (worst case ~50s total).
     */
    private const TIMEOUT_SECONDS = 25;

    private const FALLBACK_MODELS = ['gemini-flash-latest', 'gemini-3.8-flash'];

    public function __construct(
        private readonly ?string $apiKey,
        private readonly ?string $preferredModel = null,
    ) {}

    public static function fromConfig(): self
    {
        return new self(config('services.gemini.key'), config('services.gemini.model'));
    }

    public function isConfigured(): bool
    {
        $key = trim((string) $this->apiKey);

        return $key !== '' && ! str_contains($key, 'your_actual') && ! str_contains($key, 'your-key');
    }

    /** First few characters only, for the health check. */
    public function keyPrefix(): string
    {
        return $this->isConfigured() ? substr((string) $this->apiKey, 0, 6).'...' : 'none';
    }

    /**
     * @return array<string, mixed> Decoded vehicle analysis JSON.
     *
     * @throws RuntimeException When every model attempt fails.
     */
    public function inspect(string $imageBase64, string $mimeType = 'image/jpeg'): array
    {
        $cleanBase64 = preg_replace('/^data:image\/[\w.+-]+;base64,/', '', $imageBase64);

        $payload = [
            'contents' => [[
                'parts' => [
                    ['inline_data' => ['mime_type' => $mimeType, 'data' => $cleanBase64]],
                    ['text' => self::PROMPT],
                ],
            ]],
            'generationConfig' => [
                'responseMimeType' => 'application/json',
                'temperature' => 0.2,
            ],
        ];

        $models = array_values(array_unique(array_filter([$this->preferredModel, ...self::FALLBACK_MODELS])));
        $lastError = 'Unknown Gemini error';

        foreach ($models as $model) {
            try {
                $response = Http::timeout(self::TIMEOUT_SECONDS)
                    ->withHeaders(['x-goog-api-key' => (string) $this->apiKey])
                    ->acceptJson()
                    ->post(sprintf(self::ENDPOINT, $model), $payload)
                    ->throw();

                $text = trim((string) data_get($response->json(), 'candidates.0.content.parts.0.text', ''));
                $decoded = json_decode($this->stripCodeFences($text), true);

                if (is_array($decoded)) {
                    return $decoded;
                }

                $lastError = "Model {$model} returned a non-JSON response.";
            } catch (RequestException $e) {
                $status = $e->response->status();
                $lastError = (string) (data_get($e->response->json(), 'error.message') ?: "HTTP {$status}");
                Log::warning("Gemini attempt with model {$model} failed: {$lastError}");

                // Don't keep trying other models when the key itself is rejected.
                if (in_array($status, [401, 403], true) || str_contains($lastError, 'API key')) {
                    break;
                }
            } catch (ConnectionException $e) {
                $lastError = $e->getMessage();
                Log::warning("Gemini attempt with model {$model} failed: {$lastError}");
            }
        }

        throw new RuntimeException($lastError);
    }

    private function stripCodeFences(string $text): string
    {
        return preg_replace('/^```(?:json)?\s*|\s*```$/', '', $text) ?? $text;
    }

    private const PROMPT = <<<'PROMPT'
You are an expert Senior Automotive Inspector and Valuation Appraiser for Sampath Bank PLC in Sri Lanka, operating at a major Motor Show exhibition in Colombo.
Examine this vehicle photo in detail.

Your task:
1. Identify the Make, Model, approximate Year/Generation range, Variant/Trim, and Body Type.
2. Conduct an exterior visual condition assessment: inspect paint luster, body panel alignment, wear and tear, headlamps, bumpers, cleanliness, visible modifications or flaws. Assign a condition score from 1.0 to 10.0 (where 10.0 is brand new showroom condition).
3. Estimate the CURRENT SRI LANKAN MARKET VALUE IN SRI LANKAN RUPEES (LKR) based on prevailing prices on Ikman.lk, Riyasewana, and registered vehicle importer benchmarks in Sri Lanka (accounting for prevailing import taxes, customs valuations, and local demand).
4. Provide Sri Lankan driving context: real-world fuel economy (Colombo city traffic vs highway km/l or EV range), safety rating (NCAP stars, airbags), parts availability across Sri Lankan districts, and resale value stability.

Return STRICT JSON complying with this exact structure:
{
  "make": "string (e.g. Toyota, Suzuki, Honda, BYD, Nissan, Hyundai, etc.)",
  "model": "string (e.g. Raize, Wagon R, Vezel, Atto 3, Aqua, etc.)",
  "yearRange": "string (e.g. 2021 - 2023)",
  "variantTrim": "string (e.g. Z Package Turbo, Stingray Hybrid, e:HEV Play, etc.)",
  "bodyType": "string (e.g. Compact SUV, Kei Car, Crossover, Sedan, Hatchback, 7-Seater SUV)",
  "estimatedMarketValueLKR": {
    "min": number (e.g. 9500000),
    "max": number (e.g. 10500000),
    "avg": number (e.g. 10000000),
    "recommendedOffer": number (e.g. 9800000)
  },
  "conditionScore": number (between 1.0 and 10.0, e.g. 9.2),
  "conditionSummary": "string (concise summary of vehicle visual state)",
  "inspection": {
    "paintCondition": "string (analysis of paint depth, reflection, swirl marks, or blemishes)",
    "exteriorCleanliness": "string (cleanliness and showroom detailing status)",
    "bodyworkNotes": "string (alignment of panels, hood, bumper fitment, and lamp lenses)",
    "wearAndTearScore": number (1 to 10),
    "overallConditionGrade": "Pristine / Showroom" | "Excellent" | "Good" | "Fair" | "Requires Attention"
  },
  "fuelEfficiency": {
    "cityKmPerLitre": "string (e.g. 14.0 - 16.0 km/l or km per charge)",
    "highwayKmPerLitre": "string (e.g. 18.0 - 21.0 km/l)",
    "combinedKmPerLitre": "string (e.g. 16.5 km/l)",
    "fuelType": "Petrol" | "Diesel" | "Hybrid" | "Electric" | "Plug-in Hybrid",
    "costRating": "Very Economical" | "Moderate" | "Heavy"
  },
  "safety": {
    "ratingStars": number (between 1 and 5),
    "ncapSource": "string (e.g. JNCAP 5-Star, Euro NCAP, etc.)",
    "airbagsCount": number or string,
    "keySafetyFeatures": ["string", "string", "string"]
  },
  "sriLankaContext": {
    "partsAvailability": "Very High (Islandwide)" | "Good" | "Moderate" | "Special Order",
    "resaleValueTrend": "Exceptional (High Demand)" | "Stable" | "Depreciating" | "Niche Market",
    "recommendation": "string (expert advice on running this car in Sri Lanka, road suitability, and Sampath Bank financing suitability)"
  }
}
PROMPT;
}
