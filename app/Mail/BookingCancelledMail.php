<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class BookingCancelledMail extends Mailable
{
    public function __construct(public Booking $booking, public ?string $reason = null) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Booking Dibatalkan — '.$this->booking->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.customer.booking-cancelled', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'reason' => $this->reason,
        ]);
    }
}
