<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class VehicleScanApiTest extends TestCase
{
    public function test_home_page_mounts_the_react_app(): void
    {
        $this->get('/')->assertOk()->assertSee('id="root"', false)->assertSee('name="base-path"', false);
    }

    public function test_health_reports_status(): void
    {
        config(['services.gemini.key' => 'test-key-123456']);

        $this->getJson('/api/health')
            ->assertOk()
            ->assertJson(['status' => 'ok', 'geminiConfigured' => true, 'keyPrefix' => 'test-k...']);
    }

    public function test_scan_requires_an_image(): void
    {
        $this->postJson('/api/scan-vehicle', [])
            ->assertStatus(400)
            ->assertJson(['error' => 'Vehicle image is required for analysis.']);
    }

    public function test_scan_reports_missing_api_key(): void
    {
        config(['services.gemini.key' => '']);

        $this->postJson('/api/scan-vehicle', ['imageBase64' => 'abc'])->assertStatus(502);
    }

    public function test_scan_returns_vehicle_from_gemini(): void
    {
        config(['services.gemini.key' => 'test-key-123456']);
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => json_encode(['make' => 'Toyota', 'model' => 'Aqua'])]]]]],
            ]),
        ]);

        $this->postJson('/api/scan-vehicle', ['imageBase64' => 'data:image/jpeg;base64,abc', 'mimeType' => 'image/jpeg'])
            ->assertOk()
            ->assertJson(['success' => true, 'vehicle' => ['make' => 'Toyota', 'model' => 'Aqua']]);

        Http::assertSent(fn ($request) => $request->hasHeader('x-goog-api-key', 'test-key-123456')
            && data_get($request->data(), 'contents.0.parts.0.inline_data.data') === 'abc');
    }

    public function test_scan_stops_on_invalid_key(): void
    {
        config(['services.gemini.key' => 'bad-key-123456']);
        Http::fake(['*' => Http::response(['error' => ['message' => 'API key not valid.']], 400)]);

        $this->postJson('/api/scan-vehicle', ['imageBase64' => 'abc'])
            ->assertStatus(502)
            ->assertJsonPath('details', 'API key not valid.');

        Http::assertSentCount(1); // no retries against other models
    }
}
