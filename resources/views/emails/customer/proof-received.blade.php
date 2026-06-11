<x-mail-layout :preheader="'Bukti pembayaran untuk '.$booking->code.' sudah kami terima.'">
    <h1 style="margin:0 0 6px; font-size:22px; font-weight:700; color:#11241f;">Bukti pembayaran diterima ✅</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        Hai {{ $booking->customer?->name ?? 'Traveler' }}, bukti transfer kamu sudah kami terima dan sedang diverifikasi tim kami. Kamu akan dapat email konfirmasi setelah pembayaran disetujui (biasanya &lt; 1×24 jam kerja).
    </p>

    <x-mail-detail :rows="$rows" />

    <x-mail-button :url="$statusUrl" label="Lihat Status Booking" />
</x-mail-layout>
