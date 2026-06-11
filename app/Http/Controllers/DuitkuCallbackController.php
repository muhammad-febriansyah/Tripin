<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\DuitkuService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class DuitkuCallbackController extends Controller
{
    /**
     * Callback Duitku (server-to-server). Idempotent, balas 200 cepat.
     */
    public function __invoke(Request $request, DuitkuService $duitku): Response
    {
        $ok = $duitku->handleCallback($request->all());

        return response($ok ? 'OK' : 'INVALID', $ok ? 200 : 400);
    }
}
