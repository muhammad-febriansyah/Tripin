<?php

use App\Enums\BookingPaymentStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Exceptions\BookingException;
use App\Models\Tour;
use App\Models\TourSchedule;
use App\Services\BookingService;
use App\Services\DuitkuService;
use App\Services\PaymentService;
use Database\Seeders\SettingSeeder;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->seed(SettingSeeder::class);
    config()->set('services.duitku', [
        'merchant_code' => 'DTEST',
        'api_key' => 'APIKEY',
        'base_url' => 'https://sandbox.duitku.com',
        'expiry_minutes' => 60,
        'callback_url' => 'https://app.test/api/payments/duitku/callback',
        'return_url' => 'https://app.test/cek-booking',
    ]);

    $tour = Tour::factory()->create(['pricing_type' => PricingType::OpenTrip, 'price_per_pax' => 500_000, 'min_pax' => 1, 'max_pax' => 15]);
    $schedule = TourSchedule::factory()->create(['tour_id' => $tour->id, 'trip_date' => now()->addDays(7)->toDateString(), 'quota' => 10, 'booked_pax' => 0, 'status' => ScheduleStatus::Open]);

    $this->booking = app(BookingService::class)->create([
        'tour' => $tour, 'tour_schedule_id' => $schedule->id, 'pax_count' => 2,
        'passengers' => [['name' => 'A'], ['name' => 'B']], 'rentals' => [],
        'customer' => ['name' => 'Budi', 'phone' => '0812', 'email' => 'budi@x.id'], 'scheme' => 'full',
    ]);

    $this->payment = app(PaymentService::class)->initiate($this->booking, PaymentType::Full, PaymentMethod::DuitkuQris, null);
    $this->duitku = app(DuitkuService::class);
});

function callbackSig(string $orderId, int $amount): string
{
    return md5('DTEST'.$amount.$orderId.'APIKEY');
}

it('createQris mengisi qris dari respons Duitku', function () {
    Http::fake(['*/inquiry' => Http::response(['statusCode' => '00', 'reference' => 'REF1', 'qrString' => 'QR123', 'paymentUrl' => 'https://pay/x'], 200)]);

    $this->duitku->createQris($this->payment);

    $this->payment->refresh();
    expect($this->payment->method)->toBe(PaymentMethod::DuitkuQris)
        ->and($this->payment->duitku_reference)->toBe('REF1')
        ->and($this->payment->qris_string)->toBe('QR123')
        ->and($this->payment->qris_url)->toBe('https://pay/x')
        ->and($this->payment->expired_at)->not->toBeNull();
});

it('createQris gagal kalau statusCode bukan 00', function () {
    Http::fake(['*/inquiry' => Http::response(['statusCode' => '01', 'statusMessage' => 'invalid'], 200)]);

    expect(fn () => $this->duitku->createQris($this->payment))->toThrow(BookingException::class);
});

it('verifikasi signature callback', function () {
    $ok = ['merchantOrderId' => $this->payment->code, 'amount' => $this->payment->amount, 'signature' => callbackSig($this->payment->code, $this->payment->amount)];
    $bad = ['merchantOrderId' => $this->payment->code, 'amount' => $this->payment->amount, 'signature' => 'salah'];

    expect($this->duitku->verifyCallbackSignature($ok))->toBeTrue()
        ->and($this->duitku->verifyCallbackSignature($bad))->toBeFalse();
});

it('callback resultCode 00 menandai paid & konfirmasi booking', function () {
    $ok = $this->duitku->handleCallback([
        'merchantOrderId' => $this->payment->code,
        'amount' => $this->payment->amount,
        'resultCode' => '00',
        'reference' => 'REF9',
        'signature' => callbackSig($this->payment->code, $this->payment->amount),
    ]);

    expect($ok)->toBeTrue()
        ->and($this->payment->refresh()->status)->toBe(PaymentStatus::Paid)
        ->and($this->booking->refresh()->payment_status)->toBe(BookingPaymentStatus::Paid);
});

it('callback idempotent (sudah paid tidak diproses ulang)', function () {
    $payload = [
        'merchantOrderId' => $this->payment->code, 'amount' => $this->payment->amount,
        'resultCode' => '00', 'signature' => callbackSig($this->payment->code, $this->payment->amount),
    ];
    $this->duitku->handleCallback($payload);
    $paidAt = $this->payment->refresh()->paid_at;

    expect($this->duitku->handleCallback($payload))->toBeTrue()
        ->and($this->payment->refresh()->paid_at->equalTo($paidAt))->toBeTrue();
});

it('callback signature salah ditolak', function () {
    $ok = $this->duitku->handleCallback([
        'merchantOrderId' => $this->payment->code, 'amount' => $this->payment->amount,
        'resultCode' => '00', 'signature' => 'ngawur',
    ]);

    expect($ok)->toBeFalse()
        ->and($this->payment->refresh()->status)->toBe(PaymentStatus::Pending);
});

it('endpoint callback balas 200 saat valid', function () {
    $this->post('/api/payments/duitku/callback', [
        'merchantOrderId' => $this->payment->code, 'amount' => $this->payment->amount,
        'resultCode' => '00', 'signature' => callbackSig($this->payment->code, $this->payment->amount),
    ])->assertOk();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('command expire-qris mengkadaluarsakan QR lewat waktu', function () {
    $this->payment->update(['method' => PaymentMethod::DuitkuQris->value, 'status' => PaymentStatus::Pending->value, 'expired_at' => now()->subMinute()]);

    $this->artisan('payments:expire-qris')->assertSuccessful();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Expired);
});

it('syncStatus menandai payment lunas saat Duitku balas 00', function () {
    $this->payment->update(['method' => PaymentMethod::DuitkuQris->value, 'status' => PaymentStatus::Pending->value]);
    Http::fake(['*/transactionStatus' => Http::response(['statusCode' => '00'])]);

    $status = $this->duitku->syncStatus($this->payment);

    expect($status)->toBe('paid')
        ->and($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('syncStatus menandai gagal saat Duitku balas 02', function () {
    $this->payment->update(['method' => PaymentMethod::DuitkuQris->value, 'status' => PaymentStatus::Pending->value]);
    Http::fake(['*/transactionStatus' => Http::response(['statusCode' => '02'])]);

    $status = $this->duitku->syncStatus($this->payment);

    expect($status)->toBe('failed')
        ->and($this->payment->refresh()->status)->toBe(PaymentStatus::Failed);
});
