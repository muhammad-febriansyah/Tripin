<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ProofReceivedMail extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Bukti Pembayaran Diterima — '.$this->booking->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.customer.proof-received', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'statusUrl' => route('booking.payment', $this->booking->code),
        ]);
    }
}
