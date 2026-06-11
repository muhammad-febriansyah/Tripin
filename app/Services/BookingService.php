<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentDirection;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\RentalItemStatus;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Support\BookingMailer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class BookingService
{
    public function __construct(
        private readonly RentalAvailabilityService $rental,
        private readonly SettingService $settings,
    ) {}

    /**
     * Sisa kuota seat sebuah jadwal open trip.
     * = quota − booked_pax(confirmed+) − pax pending yang belum kedaluwarsa.
     */
    public function remainingQuota(TourSchedule $schedule): int
    {
        $pendingPax = (int) Booking::query()
            ->where('tour_schedule_id', $schedule->id)
            ->where('status', BookingStatus::Pending->value)
            ->where('expired_at', '>', now())
            ->sum('pax_count');

        return max(0, $schedule->quota - $schedule->booked_pax - $pendingPax);
    }

    /**
     * Buat booking baru (guest/walk-in). Semua dalam transaction + lock jadwal & barang.
     *
     * @param  array{
     *   tour: Tour,
     *   tour_schedule_id?: int|null,
     *   trip_date?: string|null,
     *   pax_count: int,
     *   passengers?: array<int, array{name: string, phone?: string|null, age?: int|null}>,
     *   rentals?: array<int, array{rental_item_id: int, qty: int}>,
     *   customer: array{name: string, phone: string, email?: string|null},
     *   scheme?: string,
     *   discount?: int,
     *   created_by?: int|null,
     * }  $data
     */
    public function create(array $data): Booking
    {
        return DB::transaction(function () use ($data): Booking {
            $tour = $data['tour'];
            $pax = (int) $data['pax_count'];

            if ($pax < $tour->min_pax || $pax > $tour->max_pax) {
                throw new BookingException("Jumlah peserta harus antara {$tour->min_pax} dan {$tour->max_pax} orang.");
            }

            $schedule = $this->resolveSchedule($tour, $data, $pax);

            // ── Snapshot harga tour ────────────────────────────────────────
            $pricePerPax = null;
            $pricePrivate = null;
            if ($tour->pricing_type === PricingType::OpenTrip) {
                $pricePerPax = (int) $tour->price_per_pax;
                $subtotalTour = $pricePerPax * $pax;
            } else {
                $pricePrivate = (int) $tour->price_private;
                $subtotalTour = $pricePrivate;
            }

            // ── Validasi & snapshot rental ─────────────────────────────────
            $rentals = $data['rentals'] ?? [];
            $subtotalRental = 0;
            $depositTotal = 0;
            $rentalRows = [];

            if ($rentals !== []) {
                $ids = array_values(array_unique(array_map(fn ($r) => (int) $r['rental_item_id'], $rentals)));
                /** @var Collection<int, RentalItem> $items */
                $items = RentalItem::query()->whereIn('id', $ids)->lockForUpdate()->get()->keyBy('id');

                foreach ($rentals as $row) {
                    $qty = (int) $row['qty'];
                    if ($qty < 1) {
                        continue;
                    }

                    $item = $items->get((int) $row['rental_item_id']);
                    if (! $item || ! $item->is_active) {
                        throw new BookingException('Barang rental tidak tersedia.');
                    }

                    $available = $this->rental->availableQty($item, $schedule->trip_date);
                    if ($qty > $available) {
                        throw new BookingException("Stok {$item->name} tidak mencukupi untuk tanggal tersebut (tersisa {$available}).");
                    }

                    $subtotalRental += $item->price_per_trip * $qty;
                    $depositTotal += $item->deposit_amount * $qty;
                    $rentalRows[] = [
                        'rental_item_id' => $item->id,
                        'qty' => $qty,
                        'price_snapshot' => $item->price_per_trip,
                        'deposit_snapshot' => $item->deposit_amount,
                        'status' => RentalItemStatus::Reserved->value,
                    ];
                }
            }

            // ── Totals ─────────────────────────────────────────────────────
            $discount = max(0, (int) ($data['discount'] ?? 0));
            $discount = min($discount, $subtotalTour + $subtotalRental);
            $grandTotal = $subtotalTour + $subtotalRental + $depositTotal - $discount;

            $scheme = ($data['scheme'] ?? 'full') === 'dp' ? 'dp' : 'full';
            $dpPct = (int) $this->settings->get('dp_percentage', '30');
            $dpAmount = $scheme === 'dp' ? (int) ceil($grandTotal * $dpPct / 100) : $grandTotal;

            $expiryHours = (int) $this->settings->get('booking_expiry_hours', '24');

            // ── Customer (guest, dedupe by phone) ──────────────────────────
            $customer = Customer::query()->updateOrCreate(
                ['phone' => $data['customer']['phone']],
                ['name' => $data['customer']['name'], 'email' => $data['customer']['email'] ?? null],
            );

            // ── Booking ────────────────────────────────────────────────────
            $booking = Booking::query()->create([
                'code' => $this->generateCode(),
                'customer_id' => $customer->id,
                'tour_schedule_id' => $schedule->id,
                'pax_count' => $pax,
                'price_per_pax_snapshot' => $pricePerPax,
                'price_private_snapshot' => $pricePrivate,
                'subtotal_tour' => $subtotalTour,
                'subtotal_rental' => $subtotalRental,
                'deposit_total' => $depositTotal,
                'discount' => $discount,
                'grand_total' => $grandTotal,
                'dp_amount' => $dpAmount,
                'status' => BookingStatus::Pending->value,
                'payment_status' => BookingPaymentStatus::Unpaid->value,
                'expired_at' => now()->addHours($expiryHours),
                'note' => $data['note'] ?? null,
                'created_by' => $data['created_by'] ?? null,
            ]);

            foreach (($data['passengers'] ?? []) as $p) {
                $booking->passengers()->create([
                    'name' => $p['name'],
                    'phone' => $p['phone'] ?? null,
                    'age' => $p['age'] ?? null,
                ]);
            }

            foreach ($rentalRows as $row) {
                $booking->rentalItems()->create($row);
            }

            return $booking;
        });
    }

    /**
     * Resolusi jadwal: open trip pakai jadwal existing (lock + cek kuota),
     * private trip buat/ambil jadwal untuk tanggal pilihan (lock, harus belum dipakai).
     *
     * @param  array<string, mixed>  $data
     */
    private function resolveSchedule(Tour $tour, array $data, int $pax): TourSchedule
    {
        if ($tour->pricing_type === PricingType::OpenTrip) {
            $scheduleId = $data['tour_schedule_id'] ?? null;
            if (! $scheduleId) {
                throw new BookingException('Jadwal keberangkatan wajib dipilih.');
            }

            $schedule = TourSchedule::query()->whereKey($scheduleId)->lockForUpdate()->first();
            if (! $schedule || $schedule->tour_id !== $tour->id) {
                throw new BookingException('Jadwal tidak ditemukan.');
            }
            if ($schedule->status !== ScheduleStatus::Open) {
                throw new BookingException('Jadwal sudah ditutup atau penuh.');
            }
            if ($schedule->trip_date->isBefore(Carbon::today())) {
                throw new BookingException('Jadwal sudah lewat.');
            }
            if ($this->remainingQuota($schedule) < $pax) {
                throw new BookingException('Kuota jadwal tidak mencukupi.');
            }

            return $schedule;
        }

        // Private trip
        $tripDate = $data['trip_date'] ?? null;
        if (! $tripDate) {
            throw new BookingException('Tanggal trip wajib dipilih.');
        }
        $date = Carbon::parse($tripDate);
        if ($date->isBefore(Carbon::today())) {
            throw new BookingException('Tanggal trip tidak boleh di masa lalu.');
        }

        $schedule = TourSchedule::query()
            ->where('tour_id', $tour->id)
            ->whereDate('trip_date', $date->toDateString())
            ->lockForUpdate()
            ->first();

        if ($schedule) {
            $taken = Booking::query()
                ->where('tour_schedule_id', $schedule->id)
                ->where(function ($q) {
                    $q->whereIn('status', [BookingStatus::Confirmed->value, BookingStatus::CheckedIn->value, BookingStatus::Completed->value])
                        ->orWhere(fn ($p) => $p->where('status', BookingStatus::Pending->value)->where('expired_at', '>', now()));
                })
                ->exists();

            if ($taken) {
                throw new BookingException('Tanggal ini sudah dipesan untuk private trip.');
            }

            return $schedule;
        }

        return TourSchedule::query()->create([
            'tour_id' => $tour->id,
            'trip_date' => $date->toDateString(),
            'quota' => $tour->max_pax,
            'booked_pax' => 0,
            'status' => ScheduleStatus::Open->value,
        ]);
    }

    public function confirm(Booking $booking): Booking
    {
        if ($booking->status !== BookingStatus::Pending) {
            throw new BookingException('Hanya booking pending yang bisa dikonfirmasi.');
        }

        return DB::transaction(function () use ($booking): Booking {
            $schedule = TourSchedule::query()->whereKey($booking->tour_schedule_id)->lockForUpdate()->first();
            $schedule->booked_pax += $booking->pax_count;
            if ($schedule->booked_pax >= $schedule->quota) {
                $schedule->status = ScheduleStatus::Full->value;
            }
            $schedule->save();

            $booking->status = BookingStatus::Confirmed->value;
            $booking->save();

            return $booking;
        });
    }

    public function checkIn(Booking $booking): Booking
    {
        if ($booking->status !== BookingStatus::Confirmed) {
            throw new BookingException('Hanya booking terkonfirmasi yang bisa check-in.');
        }

        $booking->status = BookingStatus::CheckedIn->value;
        $booking->checked_in_at = now();
        $booking->save();

        return $booking;
    }

    public function complete(Booking $booking): Booking
    {
        if ($booking->status !== BookingStatus::CheckedIn) {
            throw new BookingException('Hanya booking yang sudah check-in yang bisa diselesaikan.');
        }

        $booking->status = BookingStatus::Completed->value;
        $booking->completed_at = now();
        $booking->save();

        return $booking;
    }

    public function cancel(Booking $booking, string $reason, ?int $userId = null): Booking
    {
        if (in_array($booking->status, [BookingStatus::Completed, BookingStatus::Cancelled, BookingStatus::Expired], true)) {
            throw new BookingException('Booking ini tidak bisa dibatalkan.');
        }

        $booking = DB::transaction(function () use ($booking, $reason, $userId): Booking {
            $this->releaseScheduleIfCounted($booking);
            $this->issueCancellationRefund($booking, $userId);

            $booking->status = BookingStatus::Cancelled->value;
            $booking->cancelled_at = now();
            $booking->cancel_reason = $reason;
            $booking->save();

            return $booking;
        });

        BookingMailer::sendBookingCancelled($booking, $reason);

        return $booking;
    }

    /**
     * Persentase refund pembatalan sesuai jarak hari ke tanggal trip.
     * H-7+ → refund_h7_pct, H-3..H-6 → refund_h3_pct, < H-3 → hangus (0).
     */
    public function refundPercentageFor(Booking $booking): int
    {
        $schedule = $booking->relationLoaded('tourSchedule')
            ? $booking->tourSchedule
            : TourSchedule::query()->whereKey($booking->tour_schedule_id)->first();

        if (! $schedule) {
            return 0;
        }

        $days = (int) Carbon::today()->diffInDays(Carbon::parse($schedule->trip_date)->startOfDay(), false);

        if ($days >= 7) {
            return (int) $this->settings->get('refund_h7_pct', '0');
        }
        if ($days >= 3) {
            return (int) $this->settings->get('refund_h3_pct', '0');
        }

        return 0;
    }

    /**
     * Catat refund pembatalan (payment direction out) sebesar net terbayar × persentase kebijakan.
     */
    private function issueCancellationRefund(Booking $booking, ?int $userId): void
    {
        $paidIn = (int) $booking->payments()
            ->where('status', PaymentStatus::Paid->value)
            ->where('direction', PaymentDirection::In->value)
            ->sum('amount');

        $refundedOut = (int) $booking->payments()
            ->where('status', PaymentStatus::Paid->value)
            ->where('direction', PaymentDirection::Out->value)
            ->sum('amount');

        $net = $paidIn - $refundedOut;
        if ($net <= 0) {
            return;
        }

        $refund = intdiv($net * $this->refundPercentageFor($booking), 100);
        if ($refund <= 0) {
            return;
        }

        $booking->payments()->create([
            'code' => $this->generatePaymentCode(),
            'type' => PaymentType::Refund->value,
            'method' => PaymentMethod::Cash->value,
            'amount' => $refund,
            'direction' => PaymentDirection::Out->value,
            'status' => PaymentStatus::Paid->value,
            'paid_at' => now(),
            'verified_by' => $userId,
            'verified_at' => now(),
        ]);

        $booking->payment_status = BookingPaymentStatus::Refunded->value;
    }

    private function generatePaymentCode(): string
    {
        $prefix = 'PAY-'.now()->format('Ymd').'-';
        $count = Payment::query()->where('code', 'like', $prefix.'%')->count();

        return $prefix.str_pad((string) ($count + 1), 4, '0', STR_PAD_LEFT);
    }

    /**
     * Pindahkan booking ke jadwal lain (tour sama). Sesuaikan kuota bila sudah dihitung.
     */
    public function reschedule(Booking $booking, int $newScheduleId): Booking
    {
        if (in_array($booking->status, [BookingStatus::Completed, BookingStatus::Cancelled, BookingStatus::Expired], true)) {
            throw new BookingException('Booking ini tidak bisa dijadwalkan ulang.');
        }

        return DB::transaction(function () use ($booking, $newScheduleId): Booking {
            $old = TourSchedule::query()->whereKey($booking->tour_schedule_id)->lockForUpdate()->first();
            $new = TourSchedule::query()->whereKey($newScheduleId)->lockForUpdate()->first();

            if (! $new) {
                throw new BookingException('Jadwal tujuan tidak ditemukan.');
            }
            if ($new->id === $old->id) {
                throw new BookingException('Jadwal tujuan sama dengan jadwal saat ini.');
            }
            if ($new->tour_id !== $old->tour_id) {
                throw new BookingException('Jadwal tujuan harus dari tour yang sama.');
            }
            if ($new->status !== ScheduleStatus::Open) {
                throw new BookingException('Jadwal tujuan sudah ditutup atau penuh.');
            }
            if ($new->trip_date->isBefore(Carbon::today())) {
                throw new BookingException('Jadwal tujuan sudah lewat.');
            }
            if ($this->remainingQuota($new) < $booking->pax_count) {
                throw new BookingException('Kuota jadwal tujuan tidak mencukupi.');
            }

            $counted = in_array($booking->status, [BookingStatus::Confirmed, BookingStatus::CheckedIn], true);
            if ($counted) {
                $old->booked_pax = max(0, $old->booked_pax - $booking->pax_count);
                if ($old->status === ScheduleStatus::Full) {
                    $old->status = ScheduleStatus::Open->value;
                }
                $old->save();

                $new->booked_pax += $booking->pax_count;
                if ($new->booked_pax >= $new->quota) {
                    $new->status = ScheduleStatus::Full->value;
                }
                $new->save();
            }

            $booking->tour_schedule_id = $new->id;
            $booking->save();

            return $booking;
        });
    }

    public function expire(Booking $booking): Booking
    {
        if ($booking->status !== BookingStatus::Pending) {
            throw new BookingException('Hanya booking pending yang bisa kedaluwarsa.');
        }

        $booking->status = BookingStatus::Expired->value;
        $booking->save();

        return $booking;
    }

    /**
     * Lepas kuota jadwal jika booking sebelumnya sudah menghitung seat (confirmed/checked_in).
     */
    private function releaseScheduleIfCounted(Booking $booking): void
    {
        if (! in_array($booking->status, [BookingStatus::Confirmed, BookingStatus::CheckedIn], true)) {
            return;
        }

        $schedule = TourSchedule::query()->whereKey($booking->tour_schedule_id)->lockForUpdate()->first();
        $schedule->booked_pax = max(0, $schedule->booked_pax - $booking->pax_count);
        if ($schedule->status === ScheduleStatus::Full) {
            $schedule->status = ScheduleStatus::Open->value;
        }
        $schedule->save();
    }

    /**
     * Hitung ulang payment_status dari payment yang sudah paid; auto-confirm bila perlu.
     */
    public function syncPaymentStatus(Booking $booking): Booking
    {
        $paidIn = (int) $booking->payments()
            ->where('status', PaymentStatus::Paid->value)
            ->where('direction', PaymentDirection::In->value)
            ->sum('amount');

        if ($paidIn >= $booking->grand_total && $booking->grand_total > 0) {
            $booking->payment_status = BookingPaymentStatus::Paid->value;
        } elseif ($paidIn >= $booking->dp_amount && $paidIn > 0) {
            $booking->payment_status = BookingPaymentStatus::DpPaid->value;
        } else {
            $booking->payment_status = BookingPaymentStatus::Unpaid->value;
        }
        $booking->save();

        if (
            $booking->status === BookingStatus::Pending
            && in_array($booking->payment_status, [BookingPaymentStatus::DpPaid, BookingPaymentStatus::Paid], true)
        ) {
            $this->confirm($booking);
        }

        return $booking;
    }

    private function generateCode(): string
    {
        $prefix = 'BKG-'.now()->format('Ymd').'-';
        $count = Booking::query()->where('code', 'like', $prefix.'%')->count();

        return $prefix.str_pad((string) ($count + 1), 4, '0', STR_PAD_LEFT);
    }
}
