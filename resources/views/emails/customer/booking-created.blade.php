<x-mail-layout :preheader="'Booking '.$booking->code.' diterima. Selesaikan pembayaran untuk mengunci kursi.'">
    <h1 style="margin:0 0 6px; font-size:22px; font-weight:700; color:#11241f;">Terima kasih, {{ $booking->customer?->name ?? 'Traveler' }}! 🎉</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        Booking kamu sudah kami terima. Selesaikan pembayaran agar kursi trip kamu terkunci.
    </p>

    <x-mail-detail :rows="$rows" />

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px; border:1px solid #d8f3e7; border-radius:12px; background:#f0fbf6;">
        <tr>
            <td style="padding:16px 18px;">
                <p style="margin:0; font-size:13px; color:#5e7670;">Bayar sekarang (DP)</p>
                <p style="margin:4px 0 0; font-size:24px; font-weight:700; color:#0b7b57;">{{ $dp }}</p>
                <p style="margin:6px 0 0; font-size:12px; color:#5e7670;">Total tagihan {{ $total }}. Bisa bayar DP dulu.</p>
            </td>
        </tr>
    </table>

    <x-mail-button :url="$payUrl" label="Selesaikan Pembayaran" />

    <p style="margin:18px 0 0; font-size:13px; line-height:1.6; color:#5e7670;">
        Atau lacak status booking kapan saja lewat menu <strong>Cek Booking</strong> dengan kode <strong>{{ $booking->code }}</strong>.
    </p>
</x-mail-layout>
