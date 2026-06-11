<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class AdminNewBookingMail extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: '[Admin] Booking Baru — '.$this->booking->code);
    }

    public function content(): Content
    {
        $this->booking->loadMissing('customer');

        return new Content(view: 'emails.admin.new-booking', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'adminUrl' => url('/admin/bookings/'.$this->booking->id),
        ]);
    }
}
