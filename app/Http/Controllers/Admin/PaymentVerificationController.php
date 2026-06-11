<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Exceptions\BookingException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectPaymentRequest;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PaymentVerificationController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function index(): Response
    {
        $items = Payment::query()
            ->where('status', PaymentStatus::WaitingVerification->value)
            ->with(['booking:id,code,customer_id,grand_total', 'booking.customer:id,name,phone'])
            ->orderBy('created_at')
            ->paginate(10)
            ->through(fn (Payment $p) => [
                'id' => $p->id,
                'code' => $p->code,
                'type' => $p->type->value,
                'amount' => $p->amount,
                'proof_url' => $p->proof_path ? Storage::disk('public')->url($p->proof_path) : null,
                'created_at' => $p->created_at?->toIso8601String(),
                'booking_code' => $p->booking?->code,
                'booking_id' => $p->booking?->id,
                'customer' => $p->booking?->customer?->name,
                'phone' => $p->booking?->customer?->phone,
            ]);

        return Inertia::render('admin/payments/verification', [
            'payments' => $items,
        ]);
    }

    public function verify(Payment $payment): RedirectResponse
    {
        try {
            $this->payments->verify($payment, request()->user()->id);
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Pembayaran diverifikasi.');
    }

    public function reject(RejectPaymentRequest $request, Payment $payment): RedirectResponse
    {
        try {
            $this->payments->reject($payment, $request->user()->id, $request->string('reason')->value());
        } catch (BookingException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', 'Pembayaran ditolak.');
    }
}
