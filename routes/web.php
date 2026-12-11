<?php

use Illuminate\Support\Facades\Route;

// Single-page React app (resources/js). All screens live client-side.
Route::view('/', 'app')->name('home');
