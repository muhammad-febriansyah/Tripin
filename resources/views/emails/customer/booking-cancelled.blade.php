<x-mail-layout :preheader="'Booking '.$booking->code.' telah dibatalkan.'">
    <h1 style="margin:0 0 6px; font-size:22px; font-weight:700; color:#11241f;">Booking dibatalkan</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        Hai {{ $booking->customer?->name ?? 'Traveler' }}, booking kamu telah dibatalkan.
        @if ($reason)
            Alasan: <strong>{{ $reason }}</strong>.
        @endif
    </p>

    <x-mail-detail :rows="$rows" />

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px; border:1px solid #e2e9e6; border-radius:12px; background:#f8fbfa;">
        <tr>
            <td style="padding:16px 18px; font-size:13px; line-height:1.7; color:#3f4a47;">
                Jika kamu berhak atas pengembalian dana, tim kami akan memprosesnya sesuai <strong>Kebijakan Refund</strong>. Pertanyaan? Hubungi kami via WhatsApp.
            </td>
        </tr>
    </table>
</x-mail-layout>
