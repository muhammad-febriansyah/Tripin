<?php

namespace App\Providers;

use App\Services\SettingService;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiters();
        $this->shareSeo();
    }

    /**
     * Bagikan data SEO & favicon (dari settings DB) ke root view Inertia.
     */
    protected function shareSeo(): void
    {
        View::composer('app', function ($view): void {
            $settings = app(SettingService::class);

            $favicon = $settings->fileUrl('brand_favicon');
            $brandName = $settings->get('brand_app_name') ?: config('app.name');

            // OG image: pakai gambar OG khusus bila ada, jika tidak fallback ke logo, lalu favicon.
            $ogImage = $settings->fileUrl('seo_og_image')
                ?: $settings->fileUrl('brand_logo')
                ?: $favicon;

            $view->with('seo', [
                'title' => $settings->get('seo_title') ?: $brandName,
                'description' => $settings->get('seo_description'),
                'keywords' => $settings->get('seo_keywords'),
                'og_image' => $ogImage,
                'favicon' => $favicon,
                'favicon_type' => $favicon ? $this->mimeFromUrl($favicon) : null,
                'brand_name' => $brandName,
            ]);
        });
    }

    /**
     * Tebak MIME image dari ekstensi URL favicon.
     */
    protected function mimeFromUrl(string $url): string
    {
        return match (strtolower(pathinfo(parse_url($url, PHP_URL_PATH) ?: '', PATHINFO_EXTENSION))) {
            'svg' => 'image/svg+xml',
            'ico' => 'image/x-icon',
            'jpg', 'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            default => 'image/png',
        };
    }

    /**
     * Configure named rate limiters for public-facing endpoints.
     */
    protected function configureRateLimiters(): void
    {
        // Pembuatan booking publik: cegah spam yang mengunci kuota/stok.
        RateLimiter::for('booking-store', function (Request $request): Limit {
            return Limit::perMinute(8)->by($request->ip());
        });

        // Upload bukti bayar: batasi unggahan file.
        RateLimiter::for('booking-proof', function (Request $request): Limit {
            return Limit::perMinute(6)->by($request->ip());
        });

        // Cek booking (kode + HP): cegah enumerasi.
        RateLimiter::for('booking-check', function (Request $request): Limit {
            return Limit::perMinute(10)->by($request->ip());
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        Model::preventLazyLoading(! app()->isProduction());
        Model::unguard(false);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
