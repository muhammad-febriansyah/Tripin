<x-mail-layout :preheader="'Pembayaran '.$booking->code.' dikonfirmasi. Sampai jumpa di trip!'">
    <h1 style="margin:0 0 6px; font-size:22px; font-weight:700; color:#0b7b57;">Pembayaran dikonfirmasi! 🌊</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        Hai {{ $booking->customer?->name ?? 'Traveler' }}, pembayaran kamu sudah lunas/terkonfirmasi. Kursi trip kamu resmi terkunci. Simpan email ini sebagai bukti pemesanan.
    </p>

    <x-mail-detail :rows="$rows" />

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px; border:1px solid #d8f3e7; border-radius:12px; background:#f0fbf6;">
        <tr>
            <td style="padding:16px 18px; font-size:13px; line-height:1.7; color:#3f4a47;">
                <strong style="color:#0b7b57;">Yang perlu disiapkan:</strong><br>
                • Datang ke meeting point tepat waktu.<br>
                • Bawa kode booking <strong>{{ $booking->code }}</strong> & identitas.<br>
                • Cek ulang barang bawaan sesuai itinerary.
            </td>
        </tr>
    </table>

    <x-mail-button :url="$statusUrl" label="Lihat Detail Booking" />
</x-mail-layout>
