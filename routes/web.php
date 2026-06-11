<?php

use App\Http\Controllers\Admin\AboutController;
use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\BankAccountController;
use App\Http\Controllers\Admin\BookingController;
use App\Http\Controllers\Admin\CheckinController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\HandoverController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PaymentVerificationController;
use App\Http\Controllers\Admin\RentalCategoryController;
use App\Http\Controllers\Admin\RentalItemController;
use App\Http\Controllers\Admin\RentalUnitController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ReturnController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Admin\TourCategoryController;
use App\Http\Controllers\Admin\TourController;
use App\Http\Controllers\Admin\TourImageController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\DuitkuCallbackController;
use App\Http\Controllers\Site\AboutController as SiteAboutController;
use App\Http\Controllers\Site\AccountController as SiteAccountController;
use App\Http\Controllers\Site\BookingController as SiteBookingController;
use App\Http\Controllers\Site\ContactController as SiteContactController;
use App\Http\Controllers\Site\FaqController as SiteFaqController;
use App\Http\Controllers\Site\HomeController as SiteHomeController;
use App\Http\Controllers\Site\PageController as SitePageController;
use App\Http\Controllers\Site\TourController as SiteTourController;
use Illuminate\Support\Facades\Route;

// Public site (Tripin)
Route::get('/', [SiteHomeController::class, 'index'])->name('home');
Route::get('/tour', [SiteTourController::class, 'index'])->name('tour.index');
Route::get('/tour/{tour:slug}', [SiteTourController::class, 'show'])->name('tour.show');
Route::get('/tour/{tour:slug}/booking', [SiteBookingController::class, 'create'])->name('booking.create');
Route::post('/tour/{tour:slug}/booking', [SiteBookingController::class, 'store'])
    ->middleware('throttle:booking-store')->name('booking.store');
Route::get('/booking/{code}/payment', [SiteBookingController::class, 'payment'])->name('booking.payment');
Route::get('/booking/{code}/status', [SiteBookingController::class, 'status'])
    ->middleware('throttle:60,1')->name('booking.status');
Route::post('/booking/{code}/proof', [SiteBookingController::class, 'uploadProof'])
    ->middleware('throttle:booking-proof')->name('booking.proof');
Route::get('/faq', [SiteFaqController::class, 'index'])->name('faq');
Route::get('/halaman/{page:slug}', [SitePageController::class, 'show'])->name('page.show');
Route::get('/tentang-kami', [SiteAboutController::class, 'index'])->name('about');
Route::get('/kontak', [SiteContactController::class, 'index'])->name('contact');
Route::inertia('/cek-booking', 'public/cek-booking')->name('booking.check');
Route::post('/cek-booking', [SiteBookingController::class, 'check'])
    ->middleware('throttle:booking-check')->name('booking.check.submit');

// Callback Duitku (server-to-server, tanpa CSRF/auth)
Route::post('/api/payments/duitku/callback', DuitkuCallbackController::class)->name('duitku.callback');

// Dashboard masuk: staff → panel admin, customer → akun.
Route::get('dashboard', function () {
    $user = auth()->user();

    return $user && $user->hasAnyRole(['superadmin', 'admin', 'staff'])
        ? redirect('/admin/dashboard')
        : redirect()->route('account.dashboard');
})->middleware('auth')->name('dashboard');

// Area customer (akun)
Route::middleware(['auth'])->prefix('akun')->name('account.')->group(function () {
    Route::get('/', [SiteAccountController::class, 'dashboard'])->name('dashboard');
    Route::get('/profil', [SiteAccountController::class, 'profile'])->name('profile');
    Route::put('/profil', [SiteAccountController::class, 'updateProfile'])->name('profile.update');
    Route::put('/profil/password', [SiteAccountController::class, 'updatePassword'])->name('password.update');
    Route::post('/testimoni', [SiteAccountController::class, 'storeTestimonial'])->name('testimonial.store');
});

// Admin (hanya staff)
Route::middleware(['auth', 'verified', 'role:superadmin|admin|staff'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Master: Kategori Tour
    Route::get('tour-categories', [TourCategoryController::class, 'index'])
        ->middleware('permission:tour-categories.view')->name('tour-categories.index');
    Route::middleware('permission:tour-categories.manage')->group(function () {
        Route::get('tour-categories/create', [TourCategoryController::class, 'create'])->name('tour-categories.create');
        Route::post('tour-categories', [TourCategoryController::class, 'store'])->name('tour-categories.store');
        Route::get('tour-categories/{tour_category}/edit', [TourCategoryController::class, 'edit'])->name('tour-categories.edit');
        Route::put('tour-categories/{tour_category}', [TourCategoryController::class, 'update'])->name('tour-categories.update');
        Route::delete('tour-categories/{tour_category}', [TourCategoryController::class, 'destroy'])->name('tour-categories.destroy');
    });

    // Master: Tour
    Route::get('tours', [TourController::class, 'index'])
        ->middleware('permission:tours.view')->name('tours.index');
    Route::get('tours/{tour}', [TourController::class, 'show'])
        ->whereNumber('tour')->middleware('permission:tours.view')->name('tours.show');
    Route::middleware('permission:tours.manage')->group(function () {
        Route::get('tours/create', [TourController::class, 'create'])->name('tours.create');
        Route::post('tours', [TourController::class, 'store'])->name('tours.store');
        Route::get('tours/{tour}/edit', [TourController::class, 'edit'])->name('tours.edit');
        Route::put('tours/{tour}', [TourController::class, 'update'])->name('tours.update');
        Route::delete('tours/{tour}', [TourController::class, 'destroy'])->name('tours.destroy');

        // Gambar Tour
        Route::post('tours/{tour}/images', [TourImageController::class, 'store'])->name('tours.images.store');
        Route::put('tour-images/{tourImage}/cover', [TourImageController::class, 'setCover'])->name('tour-images.cover');
        Route::delete('tour-images/{tourImage}', [TourImageController::class, 'destroy'])->name('tour-images.destroy');
    });

    // Master: Jadwal Trip
    Route::get('schedules', [ScheduleController::class, 'index'])
        ->middleware('permission:schedules.view')->name('schedules.index');
    Route::middleware('permission:schedules.manage')->group(function () {
        Route::get('schedules/create', [ScheduleController::class, 'create'])->name('schedules.create');
        Route::post('schedules', [ScheduleController::class, 'store'])->name('schedules.store');
        Route::post('schedules/bulk', [ScheduleController::class, 'bulkStore'])->name('schedules.bulk');
        Route::get('schedules/{schedule}/edit', [ScheduleController::class, 'edit'])->name('schedules.edit');
        Route::put('schedules/{schedule}', [ScheduleController::class, 'update'])->name('schedules.update');
        Route::delete('schedules/{schedule}', [ScheduleController::class, 'destroy'])->name('schedules.destroy');
    });

    // Master: Kategori Rental
    Route::get('rental-categories', [RentalCategoryController::class, 'index'])
        ->middleware('permission:rental-categories.view')->name('rental-categories.index');
    Route::middleware('permission:rental-categories.manage')->group(function () {
        Route::get('rental-categories/create', [RentalCategoryController::class, 'create'])->name('rental-categories.create');
        Route::post('rental-categories', [RentalCategoryController::class, 'store'])->name('rental-categories.store');
        Route::get('rental-categories/{rental_category}/edit', [RentalCategoryController::class, 'edit'])->name('rental-categories.edit');
        Route::put('rental-categories/{rental_category}', [RentalCategoryController::class, 'update'])->name('rental-categories.update');
        Route::delete('rental-categories/{rental_category}', [RentalCategoryController::class, 'destroy'])->name('rental-categories.destroy');
    });

    // Master: Barang Rental
    Route::get('rental-items', [RentalItemController::class, 'index'])
        ->middleware('permission:rental-items.view')->name('rental-items.index');
    Route::middleware('permission:rental-items.manage')->group(function () {
        Route::get('rental-items/create', [RentalItemController::class, 'create'])->name('rental-items.create');
        Route::post('rental-items', [RentalItemController::class, 'store'])->name('rental-items.store');
        Route::get('rental-items/{rental_item}/edit', [RentalItemController::class, 'edit'])->name('rental-items.edit');
        Route::put('rental-items/{rental_item}', [RentalItemController::class, 'update'])->name('rental-items.update');
        Route::delete('rental-items/{rental_item}', [RentalItemController::class, 'destroy'])->name('rental-items.destroy');

        // Kelola unit (barang dengan track_units)
        Route::get('rental-items/{rental_item}/units', [RentalUnitController::class, 'index'])->name('rental-items.units.index');
        Route::post('rental-items/{rental_item}/units', [RentalUnitController::class, 'store'])->name('rental-items.units.store');
        Route::put('rental-items/{rental_item}/units/{unit}', [RentalUnitController::class, 'update'])->name('rental-items.units.update');
        Route::delete('rental-items/{rental_item}/units/{unit}', [RentalUnitController::class, 'destroy'])->name('rental-items.units.destroy');
    });

    // Transaksi: Booking
    Route::middleware('permission:bookings.view')->group(function () {
        Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
        Route::middleware('permission:bookings.manage')->group(function () {
            Route::get('bookings/create', [BookingController::class, 'create'])->name('bookings.create');
            Route::post('bookings', [BookingController::class, 'store'])->name('bookings.store');
        });
        Route::get('bookings/{booking}', [BookingController::class, 'show'])->name('bookings.show');
        Route::post('bookings/{booking}/confirm', [BookingController::class, 'confirm'])->name('bookings.confirm');
        Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel'])->name('bookings.cancel');
        Route::post('bookings/{booking}/cash', [BookingController::class, 'recordCash'])->name('bookings.cash');
        Route::post('bookings/{booking}/reschedule', [BookingController::class, 'reschedule'])->name('bookings.reschedule');
    });

    // Transaksi: Semua Pembayaran (read-only)
    Route::get('payments', [PaymentController::class, 'index'])
        ->middleware('permission:payments.view')->name('payments.index');

    // Transaksi: Verifikasi Pembayaran
    Route::middleware('permission:payments.verify')->group(function () {
        Route::get('payments/verification', [PaymentVerificationController::class, 'index'])->name('payments.verification');
        Route::post('payments/{payment}/verify', [PaymentVerificationController::class, 'verify'])->name('payments.verify');
        Route::post('payments/{payment}/reject', [PaymentVerificationController::class, 'reject'])->name('payments.reject');
    });

    // Operasional: Check-in Hari Ini
    Route::middleware('permission:operations.checkin')->group(function () {
        Route::get('checkin', [CheckinController::class, 'index'])->name('checkin.index');
        Route::post('checkin/{booking}', [CheckinController::class, 'checkin'])->name('checkin.store');
        Route::post('checkin/{booking}/settle', [CheckinController::class, 'settle'])->name('checkin.settle');
    });

    // Operasional: Serah Terima Barang
    Route::middleware('permission:operations.handover')->group(function () {
        Route::get('handover/{booking}', [HandoverController::class, 'show'])->name('handover.show');
        Route::post('handover/items/{bookingRentalItem}', [HandoverController::class, 'handOver'])->name('handover.item');
    });

    // Operasional: Pengembalian Barang
    Route::middleware('permission:operations.return')->group(function () {
        Route::get('returns', [ReturnController::class, 'index'])->name('returns.index');
        Route::get('returns/{booking}', [ReturnController::class, 'show'])->name('returns.show');
        Route::post('returns/{booking}', [ReturnController::class, 'process'])->name('returns.process');
    });

    // Laporan
    Route::middleware('permission:reports.view')->group(function () {
        Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
        Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');
    });

    // Pengaturan: Rekening Bank (superadmin)
    Route::middleware('permission:bank-accounts.manage')->group(function () {
        Route::get('bank-accounts', [BankAccountController::class, 'index'])->name('bank-accounts.index');
        Route::get('bank-accounts/create', [BankAccountController::class, 'create'])->name('bank-accounts.create');
        Route::post('bank-accounts', [BankAccountController::class, 'store'])->name('bank-accounts.store');
        Route::get('bank-accounts/{bank_account}/edit', [BankAccountController::class, 'edit'])->name('bank-accounts.edit');
        Route::put('bank-accounts/{bank_account}', [BankAccountController::class, 'update'])->name('bank-accounts.update');
        Route::delete('bank-accounts/{bank_account}', [BankAccountController::class, 'destroy'])->name('bank-accounts.destroy');
    });

    // Pengaturan: User & Role (superadmin)
    Route::middleware('permission:users.manage')->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::get('users/create', [UserController::class, 'create'])->name('users.create');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::get('users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    });

    // Pengaturan: Settings (superadmin)
    Route::middleware('permission:settings.manage')->group(function () {
        Route::get('settings', [SettingController::class, 'edit'])->name('settings.edit');
        Route::put('settings', [SettingController::class, 'update'])->name('settings.update');
    });

    // Konten: Halaman Statis (Syarat & Ketentuan, Kebijakan Privasi)
    Route::get('pages', [PageController::class, 'index'])
        ->middleware('permission:pages.view')->name('pages.index');
    Route::middleware('permission:pages.manage')->group(function () {
        Route::get('pages/{page}/edit', [PageController::class, 'edit'])->name('pages.edit');
        Route::put('pages/{page}', [PageController::class, 'update'])->name('pages.update');
    });

    // Konten: Tentang Kami (singleton terstruktur)
    Route::get('about', [AboutController::class, 'edit'])
        ->middleware('permission:pages.view')->name('about.edit');
    Route::put('about', [AboutController::class, 'update'])
        ->middleware('permission:pages.manage')->name('about.update');

    // Konten: FAQ
    Route::get('faqs', [FaqController::class, 'index'])
        ->middleware('permission:faqs.view')->name('faqs.index');
    Route::middleware('permission:faqs.manage')->group(function () {
        Route::get('faqs/create', [FaqController::class, 'create'])->name('faqs.create');
        Route::post('faqs', [FaqController::class, 'store'])->name('faqs.store');
        Route::get('faqs/{faq}/edit', [FaqController::class, 'edit'])->name('faqs.edit');
        Route::put('faqs/{faq}', [FaqController::class, 'update'])->name('faqs.update');
        Route::delete('faqs/{faq}', [FaqController::class, 'destroy'])->name('faqs.destroy');
    });

    // Konten: Testimoni (moderasi)
    Route::get('testimonials', [TestimonialController::class, 'index'])
        ->middleware('permission:testimonials.view')->name('testimonials.index');
    Route::middleware('permission:testimonials.manage')->group(function () {
        Route::post('testimonials/{testimonial}/approve', [TestimonialController::class, 'approve'])->name('testimonials.approve');
        Route::post('testimonials/{testimonial}/unapprove', [TestimonialController::class, 'unapprove'])->name('testimonials.unapprove');
        Route::delete('testimonials/{testimonial}', [TestimonialController::class, 'destroy'])->name('testimonials.destroy');
    });

    // Pengaturan: Log Aktivitas (read-only)
    Route::get('activity-logs', [ActivityLogController::class, 'index'])
        ->middleware('permission:activity-logs.view')->name('activity-logs.index');
});

require __DIR__.'/settings.php';
