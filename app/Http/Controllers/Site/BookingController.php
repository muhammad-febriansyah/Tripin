<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Site\StoreBookingRequest;
use App\Models\BankAccount;
use App\Models\Booking;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Services\BookingService;
use App\Services\DuitkuService;
use App\Services\PakasirService;
use App\Services\PaymentService;
use App\Services\RentalAvailabilityService;
use App\Services\SettingService;
use App\Support\BookingMailer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(
        private readonly BookingService $bookings,
        private readonly PaymentService $payments,
        private readonly RentalAvailabilityService $rental,
        private readonly SettingService $settings,
        private readonly DuitkuService $duitku,
        private readonly PakasirService $pakasir,
    ) {}

    public function create(Tour $tour): Response
    {
        abort_unless($tour->is_active, 404);

        $isOpen = $tour->pricing_type === PricingType::OpenTrip;

        $schedules = $tour->schedules()
            ->where('status', ScheduleStatus::Open)
            ->whereDate('trip_date', '>=', now()->toDateString())
            ->orderBy('trip_date')
            ->get()
            ->map(fn (TourSchedule $s) => [
                'id' => $s->id,
                'trip_date' => $s->trip_date->toDateString(),
                'remaining' => $this->bookings->remainingQuota($s),
            ])
            ->filter(fn ($s) => $s['remaining'] > 0)
            ->values();

        $rentalItems = RentalItem::query()
            ->where('is_active', true)
            ->with('category:id,name')
            ->orderBy('name')
            ->get(['id', 'rental_category_id', 'name', 'price_per_trip', 'deposit_amount', 'stock_qty'])
            ->map(fn (RentalItem $i) => [
                'id' => $i->id,
                'name' => $i->name,
                'category' => $i->category?->name,
                'price_per_trip' => $i->price_per_trip,
                'deposit_amount' => $i->deposit_amount,
                'stock_qty' => $i->stock_qty,
            ]);

        return Inertia::render('public/booking', [
            'tour' => [
                'slug' => $tour->slug,
                'name' => $tour->name,
                'pricing_type' => $tour->pricing_type->value,
                'price_per_pax' => $tour->price_per_pax,
                'price_private' => $tour->price_private,
                'min_pax' => $tour->min_pax,
                'max_pax' => $tour->max_pax,
                'meeting_point' => $tour->meeting_point,
            ],
            'schedules' => $schedules,
            'rentalItems' => $rentalItems,
            'banks' => BankAccount::query()->where('is_active', true)->get(['id', 'bank_name', 'account_number', 'account_holder']),
            'dpPercentage' => (int) $this->settings->get('dp_percentage', '30'),
        ]);
    }

    public function store(StoreBookingRequest $request, Tour $tour): RedirectResponse
    {
        $data = $request->validated();

        try {
            $booking = $this->bookings->create([
                'tour' => $tour,
                'pax_count' => (int) $data['pax_count'],
                'tour_schedule_id' => $data['tour_schedule_id'] ?? null,
                'trip_date' => $data['trip_date'] ?? null,
                'scheme' => $data['scheme'],
                'customer' => $data['customer'],
                'passengers' => $data['passengers'],
                'rentals' => $data['rentals'] ?? [],
            ]);

            $method = PaymentMethod::from($data['method']);

            $payment = $this->payments->initiate(
                $booking,
                $data['scheme'] === 'dp' ? PaymentType::Dp : PaymentType::Full,
                $method,
                $data['bank_account_id'] ?? null,
            );

            if ($method === PaymentMethod::DuitkuQris) {
                $this->duitku->createQris($payment);
            } elseif ($method === PaymentMethod::PakasirQris) {
                $this->pakasir->createPayment($payment);
            }
        } catch (BookingException $e) {
            return back()->withInput()->with('error', $e->getMessage());
        }

        BookingMailer::sendBookingCreated($booking);

        return redirect()
            ->route('booking.payment', $booking->code)
            ->with('success', 'Booking berhasil dibuat. Selesaikan pembayaran Anda.');
    }

    public function payment(string $code): Response
    {
        $booking = Booking::query()
            ->where('code', $code)
            ->with([
                'customer:id,name,phone,email',
                'tourSchedule:id,tour_id,trip_date',
                'tourSchedule.tour:id,name',
                'payments' => fn ($q) => $q->latest(),
            ])
            ->firstOrFail();

        return Inertia::render('public/payment', [
            'booking' => [
                'code' => $booking->code,
                'status' => $booking->status->value,
                'payment_status' => $booking->payment_status->value,
                'tour_name' => $booking->tourSchedule->tour->name,
                'trip_date' => $booking->tourSchedule->trip_date->toDateString(),
                'customer_name' => $booking->customer->name,
                'pax_count' => $booking->pax_count,
                'grand_total' => $booking->grand_total,
                'dp_amount' => $booking->dp_amount,
                'expired_at' => $booking->expired_at?->toIso8601String(),
            ],
            'payments' => $booking->payments->map(fn ($p) => [
                'code' => $p->code,
                'type' => $p->type->value,
                'method' => $p->method->value,
                'amount' => $p->amount,
                'status' => $p->status->value,
                'qris_url' => $p->qris_url,
                'expired_at' => $p->expired_at?->toIso8601String(),
            ])->values(),
            'banks' => BankAccount::query()->where('is_active', true)->get(['id', 'bank_name', 'account_number', 'account_holder']),
        ]);
    }

    /**
     * Endpoint polling status pembayaran QRIS (JSON). Sinkron ke Duitku bila callback telat.
     *
     * @return array{payment_status: string, active: bool}
     */
    public function status(string $code): array
    {
        $booking = Booking::query()->where('code', $code)->firstOrFail();

        $payment = $booking->payments()
            ->whereIn('method', [PaymentMethod::DuitkuQris->value, PaymentMethod::PakasirQris->value])
            ->where('status', PaymentStatus::Pending->value)
            ->latest()
            ->first();

        if ($payment) {
            if ($payment->method === PaymentMethod::PakasirQris) {
                $this->pakasir->syncStatus($payment);
            } else {
                $this->duitku->syncStatus($payment);
            }
            $booking->refresh();
        }

        return [
            'payment_status' => $booking->payment_status->value,
            'active' => (bool) $booking->payments()
                ->whereIn('status', [PaymentStatus::Pending->value, PaymentStatus::WaitingVerification->value])
                ->exists(),
        ];
    }

    /**
     * Cek booking publik: cocokkan kode + no HP, lalu arahkan ke halaman pembayaran.
     */
    public function check(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string'],
            'phone' => ['required', 'string'],
        ], [], ['code' => 'kode booking', 'phone' => 'nomor HP']);

        $booking = Booking::query()
            ->where('code', $validated['code'])
            ->whereHas('customer', fn ($q) => $q->where('phone', $validated['phone']))
            ->first();

        if (! $booking) {
            return back()->with('error', 'Kode booking dan nomor HP tidak cocok.');
        }

        return redirect()->route('booking.payment', $booking->code);
    }

    /**
     * Upload bukti transfer manual untuk pembayaran terkini (guard kode + HP).
     */
    public function uploadProof(Request $request, string $code): RedirectResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string'],
            'proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ], [], ['phone' => 'nomor HP', 'proof' => 'bukti transfer']);

        $booking = Booking::query()
            ->where('code', $code)
            ->whereHas('customer', fn ($q) => $q->where('phone', $validated['phone']))
            ->firstOrFail();

        $payment = $booking->payments()
            ->where('method', PaymentMethod::ManualTransfer->value)
            ->whereIn('status', [PaymentStatus::Pending->value, PaymentStatus::Rejected->value])
            ->latest()
            ->first();

        if (! $payment) {
            return back()->with('error', 'Tidak ada tagihan transfer manual yang menunggu pembayaran.');
        }

        $path = $request->file('proof')->store("payment-proofs/{$booking->code}", 'public');

        try {
            $this->payments->submitProof($payment, $path);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        BookingMailer::sendProofReceived($booking);

        return back()->with('success', 'Bukti pembayaran terkirim. Menunggu verifikasi admin.');
    }
}
