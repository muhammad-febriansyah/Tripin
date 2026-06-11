<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\PakasirService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PakasirCallbackController extends Controller
{
    /**
     * Webhook Pakasir (server-to-server). Idempotent.
     */
    public function __invoke(Request $request, PakasirService $pakasir): Response
    {
        $ok = $pakasir->handleWebhook($request->all());

        return response($ok ? 'OK' : 'INVALID', $ok ? 200 : 400);
    }
}
