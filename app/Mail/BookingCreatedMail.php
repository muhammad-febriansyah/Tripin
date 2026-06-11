<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class BookingCreatedMail extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Booking Diterima — '.$this->booking->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.customer.booking-created', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'payUrl' => route('booking.payment', $this->booking->code),
            'dp' => BookingMailData::rupiah((int) $this->booking->dp_amount),
            'total' => BookingMailData::rupiah((int) $this->booking->grand_total),
        ]);
    }
}
