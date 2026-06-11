<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Testimonial;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function profile(): Response
    {
        $user = auth()->user();

        return Inertia::render('public/account/profile', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'avatar_url' => $user->avatar_url,
            ],
        ]);
    }

    public function updateProfile(Request $request, ImageUploadService $uploads): RedirectResponse
    {
        $user = auth()->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:100', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:20'],
            'avatar' => ['nullable', 'image', 'max:2048'],
        ]);

        if ($request->hasFile('avatar')) {
            $user->avatar = $uploads->store($request->file('avatar'), 'avatars', $user->avatar);
        }

        $user->fill(['name' => $data['name'], 'email' => $data['email'], 'phone' => $data['phone'] ?? null])->save();

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = auth()->user();

        $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user->update(['password' => Hash::make($request->string('password')->value())]);

        return back()->with('success', 'Password berhasil diperbarui.');
    }

    public function storeTestimonial(Request $request): RedirectResponse
    {
        $user = auth()->user();

        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'message' => ['required', 'string', 'min:10', 'max:500'],
            'meta' => ['nullable', 'string', 'max:80'],
        ]);

        Testimonial::updateOrCreate(
            ['user_id' => $user->id],
            [
                'name' => $user->name,
                'avatar' => $user->avatar,
                'meta' => $data['meta'] ?? null,
                'rating' => $data['rating'],
                'message' => $data['message'],
                'is_approved' => false, // menunggu moderasi admin sebelum tayang
            ],
        );

        return back()->with('success', 'Terima kasih! Testimoni kamu menunggu moderasi admin sebelum tayang.');
    }

    public function dashboard(): Response
    {
        $user = auth()->user();

        $bookings = Booking::query()
            ->whereHas('customer', fn ($q) => $q->where('email', $user->email))
            ->with(['tourSchedule.tour:id,name,slug'])
            ->latest()
            ->get();

        $now = now();

        $testimonial = Testimonial::query()->where('user_id', $user->id)->first();

        return Inertia::render('public/account/dashboard', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'myTestimonial' => $testimonial ? [
                'rating' => $testimonial->rating,
                'message' => $testimonial->message,
                'meta' => $testimonial->meta,
                'is_approved' => $testimonial->is_approved,
            ] : null,
            'stats' => [
                'total' => $bookings->count(),
                'upcoming' => $bookings->filter(fn ($b) => $b->tourSchedule?->trip_date && $b->tourSchedule->trip_date->gte($now) && $b->status->value !== 'cancelled')->count(),
                'paid' => $bookings->filter(fn ($b) => $b->payment_status->value === 'paid')->count(),
            ],
            'bookings' => $bookings->map(fn (Booking $b) => [
                'code' => $b->code,
                'tour' => $b->tourSchedule?->tour?->name ?? '-',
                'tour_slug' => $b->tourSchedule?->tour?->slug,
                'trip_date' => $b->tourSchedule?->trip_date?->translatedFormat('d M Y'),
                'pax' => $b->pax_count,
                'grand_total' => (int) $b->grand_total,
                'status' => $b->status->value,
                'payment_status' => $b->payment_status->value,
                'payment_url' => route('booking.payment', $b->code),
            ])->values(),
        ]);
    }
}
