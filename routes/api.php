<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\VehicleScanController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);
Route::post('/scan-vehicle', VehicleScanController::class);
