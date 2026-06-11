<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingRequest;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    /**
     * Key teks (non-file) yang dikelola lewat form.
     *
     * @var list<string>
     */
    private const TEXT_KEYS = [
        'dp_percentage', 'settlement_deadline_days', 'booking_expiry_hours',
        'company_name', 'company_phone', 'company_address',
        'brand_app_name',
        'seo_title', 'seo_description', 'seo_keywords',
        'social_instagram', 'social_facebook', 'social_tiktok', 'social_youtube', 'social_whatsapp', 'social_x',
        'google_maps_embed', 'google_analytics_id', 'google_tag_manager_id', 'google_site_verification',
    ];

    /**
     * @var list<string>
     */
    private const FILE_KEYS = ['brand_logo', 'brand_favicon', 'seo_og_image'];

    public function __construct(private readonly SettingService $settings) {}

    public function edit(): Response
    {
        $all = $this->settings->all();

        $values = [];
        foreach (self::TEXT_KEYS as $key) {
            $values[$key] = $all[$key] ?? '';
        }

        return Inertia::render('admin/settings/index', [
            'settings' => $values,
            'files' => [
                'brand_logo' => $this->settings->fileUrl('brand_logo'),
                'brand_favicon' => $this->settings->fileUrl('brand_favicon'),
                'seo_og_image' => $this->settings->fileUrl('seo_og_image'),
            ],
        ]);
    }

    public function update(UpdateSettingRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $text = [];
        foreach (self::TEXT_KEYS as $key) {
            $text[$key] = $data[$key] ?? null;
        }
        $this->settings->set($text);

        foreach (self::FILE_KEYS as $key) {
            if ($request->hasFile($key)) {
                $this->settings->putImage($key, $request->file($key));
            }
        }

        return back()->with('success', 'Pengaturan berhasil disimpan.');
    }
}
