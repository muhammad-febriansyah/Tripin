<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            // Bisnis & booking
            'dp_percentage' => '30',
            'settlement_deadline_days' => '3',
            'booking_expiry_hours' => '24',
            'refund_h7_pct' => '100',
            'refund_h3_pct' => '50',
            'company_name' => 'Tripin',
            'company_phone' => '081234567890',
            'company_address' => 'Jl. Pantai Indah No. 1, Jakarta',

            // Branding
            'brand_app_name' => 'Tripin',
            'brand_logo' => null,
            'brand_favicon' => null,

            // SEO meta
            'seo_title' => 'Tripin — Open Trip & Private Trip Pantai/Pulau',
            'seo_description' => 'Booking trip pantai & pulau plus sewa perlengkapan snorkeling dalam satu transaksi. Bayar transfer atau QRIS.',
            'seo_keywords' => 'open trip, private trip, snorkeling, sewa alat snorkeling, wisata pantai, wisata pulau',
            'seo_og_image' => null,

            // Sosial media
            'social_instagram' => '',
            'social_facebook' => '',
            'social_tiktok' => '',
            'social_youtube' => '',
            'social_whatsapp' => '6281234567890',
            'social_x' => '',

            // Embed & verifikasi Google
            'google_maps_embed' => '',
            'google_analytics_id' => '',
            'google_tag_manager_id' => '',
            'google_site_verification' => '',
        ];

        foreach ($defaults as $key => $value) {
            // Jangan timpa nilai yang sudah diisi admin saat re-seed.
            Setting::firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
