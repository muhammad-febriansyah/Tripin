<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Support\BookingMailData;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class AdminProofUploadedMail extends Mailable
{
    public function __construct(public Booking $booking) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: '[Admin] Bukti Transfer Masuk — '.$this->booking->code);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.admin.proof-uploaded', with: [
            'booking' => $this->booking,
            'rows' => BookingMailData::rows($this->booking),
            'verifyUrl' => url('/admin/payments/verification'),
        ]);
    }
}
