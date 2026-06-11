<?php

use App\Http\Controllers\PakasirCallbackController;
use Illuminate\Support\Facades\Route;

// Webhook Pakasir (server-to-server, tanpa CSRF/auth).
// Prefix /api otomatis → URL akhir: /api/payments/pakasir/callback
Route::post('/payments/pakasir/callback', PakasirCallbackController::class)->name('pakasir.callback');
