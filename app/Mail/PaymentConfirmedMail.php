<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class PaymentConfirmedMail extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Pembayaran Dikonfirmasi — '.$this->booking->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.customer.payment-confirmed', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'statusUrl' => route('booking.payment', $this->booking->code),
        ]);
    }
}
