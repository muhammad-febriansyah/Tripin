<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('settings.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'dp_percentage' => ['required', 'integer', 'min:0', 'max:100'],
            'settlement_deadline_days' => ['required', 'integer', 'min:1', 'max:90'],
            'booking_expiry_hours' => ['required', 'integer', 'min:1', 'max:168'],

            'company_name' => ['required', 'string', 'max:150'],
            'company_phone' => ['nullable', 'string', 'max:30'],
            'company_address' => ['nullable', 'string', 'max:500'],

            'brand_app_name' => ['required', 'string', 'max:100'],

            'seo_title' => ['nullable', 'string', 'max:160'],
            'seo_description' => ['nullable', 'string', 'max:300'],
            'seo_keywords' => ['nullable', 'string', 'max:300'],

            'social_instagram' => ['nullable', 'string', 'max:150'],
            'social_facebook' => ['nullable', 'string', 'max:150'],
            'social_tiktok' => ['nullable', 'string', 'max:150'],
            'social_youtube' => ['nullable', 'string', 'max:150'],
            'social_whatsapp' => ['nullable', 'string', 'max:30'],
            'social_x' => ['nullable', 'string', 'max:150'],

            'google_maps_embed' => ['nullable', 'string', 'max:2000'],
            'google_analytics_id' => ['nullable', 'string', 'max:50'],
            'google_tag_manager_id' => ['nullable', 'string', 'max:50'],
            'google_site_verification' => ['nullable', 'string', 'max:150'],

            'brand_logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'brand_favicon' => ['nullable', 'image', 'mimes:png,ico,svg', 'max:1024'],
            'seo_og_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'dp_percentage' => 'persentase DP',
            'settlement_deadline_days' => 'batas hari pelunasan',
            'booking_expiry_hours' => 'kedaluwarsa booking (jam)',
            'company_name' => 'nama usaha',
            'company_phone' => 'telepon usaha',
            'company_address' => 'alamat usaha',
            'brand_app_name' => 'nama aplikasi',
            'brand_logo' => 'logo',
            'brand_favicon' => 'favicon',
            'seo_title' => 'judul SEO',
            'seo_description' => 'deskripsi SEO',
            'seo_keywords' => 'keyword SEO',
            'seo_og_image' => 'gambar OG',
            'social_whatsapp' => 'WhatsApp',
            'google_maps_embed' => 'embed Google Maps',
        ];
    }
}
