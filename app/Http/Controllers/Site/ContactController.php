<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Services\SettingService;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function __construct(private readonly SettingService $settings) {}

    public function index(): Response
    {
        return Inertia::render('public/kontak', [
            'contact' => [
                'name' => $this->settings->get('company_name'),
                'phone' => $this->settings->get('company_phone'),
                'address' => $this->settings->get('company_address'),
                'whatsapp' => $this->settings->get('social_whatsapp'),
                'maps_embed' => $this->settings->get('google_maps_embed'),
            ],
        ]);
    }
}
