<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\Booking;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourSchedule;
use Database\Seeders\SettingSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

use function Pest\Laravel\get;
use function Pest\Laravel\post;

beforeEach(function () {
    $this->seed(SettingSeeder::class);
    $this->tour = Tour::factory()->create([
        'is_active' => true,
        'pricing_type' => PricingType::OpenTrip->value,
        'price_per_pax' => 300000,
        'min_pax' => 1,
        'max_pax' => 20,
    ]);
    $this->schedule = TourSchedule::factory()->create([
        'tour_id' => $this->tour->id,
        'trip_date' => now()->addDays(5)->toDateString(),
        'status' => ScheduleStatus::Open->value,
        'quota' => 20,
        'booked_pax' => 0,
    ]);
});

function bookingPayload(array $overrides = []): array
{
    return array_merge([
        'pax_count' => 2,
        'tour_schedule_id' => test()->schedule->id,
        'scheme' => 'dp',
        'method' => 'manual_transfer',
        'customer' => ['name' => 'Budi', 'phone' => '08123456789', 'email' => null],
        'passengers' => [['name' => 'Budi'], ['name' => 'Sari']],
        'rentals' => [],
    ], $overrides);
}

it('menampilkan halaman wizard booking', function () {
    get(route('booking.create', $this->tour))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/booking')->has('schedules', 1)->has('rentalItems'));
});

it('membuat booking open trip + payment dan redirect ke instruksi bayar', function () {
    $res = post(route('booking.store', $this->tour), bookingPayload());

    $booking = Booking::where('tour_schedule_id', $this->schedule->id)->first();

    expect($booking)->not->toBeNull()
        ->and($booking->status)->toBe(BookingStatus::Pending)
        ->and($booking->pax_count)->toBe(2)
        ->and($booking->subtotal_tour)->toBe(600000)
        ->and($booking->passengers()->count())->toBe(2)
        ->and($booking->payments()->where('type', PaymentType::Dp->value)->where('status', PaymentStatus::Pending->value)->exists())->toBeTrue();

    $res->assertRedirect(route('booking.payment', $booking->code));
});

it('menyertakan add-on rental dengan snapshot harga', function () {
    $item = RentalItem::factory()->create(['is_active' => true, 'price_per_trip' => 35000, 'deposit_amount' => 50000, 'stock_qty' => 10]);

    post(route('booking.store', $this->tour), bookingPayload([
        'rentals' => [['rental_item_id' => $item->id, 'qty' => 2]],
    ]))->assertRedirect();

    $booking = Booking::latest('id')->first();

    expect($booking->subtotal_rental)->toBe(70000)
        ->and($booking->deposit_total)->toBe(100000)
        ->and($booking->rentalItems()->count())->toBe(1);
});

it('memvalidasi jumlah pax sesuai batas tour', function () {
    post(route('booking.store', $this->tour), bookingPayload(['pax_count' => 99]))
        ->assertSessionHasErrors(['pax_count']);
});

it('mewajibkan jadwal untuk open trip', function () {
    post(route('booking.store', $this->tour), bookingPayload(['tour_schedule_id' => null]))
        ->assertSessionHasErrors(['tour_schedule_id']);
});

it('menolak booking melebihi sisa kuota', function () {
    $this->schedule->update(['quota' => 3]);

    post(route('booking.store', $this->tour), bookingPayload(['pax_count' => 3, 'passengers' => [['name' => 'A'], ['name' => 'B'], ['name' => 'C']]]))
        ->assertRedirect();

    // Booking kedua minta 1 lagi padahal sisa 0 (3 pending belum expired menahan kuota).
    post(route('booking.store', $this->tour), bookingPayload(['pax_count' => 1, 'passengers' => [['name' => 'D']]]))
        ->assertSessionHas('error');
});

it('menampilkan halaman instruksi pembayaran lewat kode', function () {
    post(route('booking.store', $this->tour), bookingPayload());
    $booking = Booking::latest('id')->first();

    get(route('booking.payment', $booking->code))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('public/payment')->where('booking.code', $booking->code)->has('payments', 1));
});

it('cek booking dengan kode + HP cocok diarahkan ke pembayaran', function () {
    post(route('booking.store', $this->tour), bookingPayload(['customer' => ['name' => 'Budi', 'phone' => '0899', 'email' => null]]));
    $booking = Booking::latest('id')->first();

    post(route('booking.check.submit'), ['code' => $booking->code, 'phone' => '0899'])
        ->assertRedirect(route('booking.payment', $booking->code));
});

it('cek booking dengan HP salah ditolak', function () {
    post(route('booking.store', $this->tour), bookingPayload(['customer' => ['name' => 'Budi', 'phone' => '0899', 'email' => null]]));
    $booking = Booking::latest('id')->first();

    post(route('booking.check.submit'), ['code' => $booking->code, 'phone' => '0000'])
        ->assertSessionHas('error');
});

function fakeDuitkuConfig(): void
{
    config()->set('services.duitku', [
        'merchant_code' => 'DTEST',
        'api_key' => 'APIKEY',
        'base_url' => 'https://sandbox.duitku.com',
        'expiry_minutes' => 60,
        'callback_url' => 'https://app.test/api/payments/duitku/callback',
        'return_url' => 'https://app.test/cek-booking',
    ]);
}

it('booking QRIS membuat invoice Duitku dan mengisi qris_url', function () {
    fakeDuitkuConfig();
    Http::fake([
        '*/inquiry' => Http::response([
            'statusCode' => '00',
            'reference' => 'REF123',
            'qrString' => 'QR-PAYLOAD',
            'paymentUrl' => 'https://sandbox.duitku.com/pay/REF123',
        ]),
    ]);

    post(route('booking.store', $this->tour), bookingPayload(['method' => 'duitku_qris', 'scheme' => 'full']))
        ->assertRedirect();

    $booking = Booking::latest('id')->first();
    $payment = $booking->payments()->first();

    expect($payment->method)->toBe(PaymentMethod::DuitkuQris)
        ->and($payment->qris_url)->toBe('https://sandbox.duitku.com/pay/REF123')
        ->and($payment->duitku_reference)->toBe('REF123');

    get(route('booking.payment', $booking->code))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('payments.0.qris_url', 'https://sandbox.duitku.com/pay/REF123'));
});

it('endpoint status QRIS menyinkronkan pembayaran lunas dari Duitku', function () {
    fakeDuitkuConfig();
    Http::fake([
        '*/inquiry' => Http::response(['statusCode' => '00', 'reference' => 'REF9', 'qrString' => 'Q', 'paymentUrl' => 'https://x/REF9']),
        '*/transactionStatus' => Http::response(['statusCode' => '00']),
    ]);

    post(route('booking.store', $this->tour), bookingPayload(['method' => 'duitku_qris', 'scheme' => 'full']));
    $booking = Booking::latest('id')->first();

    $res = get(route('booking.status', $booking->code));
    $res->assertOk()->assertJson(['payment_status' => 'paid', 'active' => false]);

    expect($booking->payments()->first()->fresh()->status)->toBe(PaymentStatus::Paid);
});

it('mengunggah bukti transfer mengubah status payment ke waiting_verification', function () {
    Storage::fake('public');

    post(route('booking.store', $this->tour), bookingPayload(['customer' => ['name' => 'Budi', 'phone' => '0899', 'email' => null]]));
    $booking = Booking::latest('id')->first();

    post(route('booking.proof', $booking->code), [
        'phone' => '0899',
        'proof' => UploadedFile::fake()->image('bukti.jpg'),
    ])->assertSessionHas('success');

    expect($booking->payments()->first()->status)->toBe(PaymentStatus::WaitingVerification);
});
