<?php

namespace App\Http\Middleware;

use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\Testimonial;
use App\Models\TourCategory;
use App\Services\SettingService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $settings = app(SettingService::class);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'brand' => [
                'name' => $settings->get('brand_app_name') ?: config('app.name'),
                'logo' => $settings->fileUrl('brand_logo'),
            ],
            'social' => $settings->group('social_'),
            'contact' => [
                'phone' => $settings->get('company_phone'),
                'address' => $settings->get('company_address'),
            ],
            'auth' => [
                'user' => $request->user(),
                'roles' => $request->user()?->getRoleNames()->all() ?? [],
                'permissions' => $request->user()?->getAllPermissions()->pluck('name')->all() ?? [],
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'info' => $request->session()->get('info'),
                'warning' => $request->session()->get('warning'),
            ],
            'nav' => [
                'tourCategories' => fn () => TourCategory::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get(['name', 'slug']),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'badges' => [
                'payments_waiting' => ($request->user()?->can('payments.verify') ?? false)
                    ? Payment::query()->where('status', PaymentStatus::WaitingVerification->value)->count()
                    : 0,
                'testimonials_pending' => ($request->user()?->can('testimonials.view') ?? false)
                    ? Testimonial::query()->where('is_approved', false)->count()
                    : 0,
            ],
        ];
    }
}
