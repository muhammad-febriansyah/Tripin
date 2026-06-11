<x-mail-layout :preheader="'Bukti transfer masuk untuk '.$booking->code">
    <h1 style="margin:0 0 6px; font-size:21px; font-weight:700; color:#11241f;">Bukti transfer perlu verifikasi 🧾</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        <strong>{{ $booking->customer?->name ?? '-' }}</strong> mengunggah bukti transfer. Mohon verifikasi di panel admin.
    </p>

    <x-mail-detail :rows="$rows" />

    <x-mail-button :url="$verifyUrl" label="Verifikasi Pembayaran" />
</x-mail-layout>
