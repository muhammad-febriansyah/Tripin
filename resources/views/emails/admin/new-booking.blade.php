<x-mail-layout :preheader="'Booking baru masuk: '.$booking->code">
    <h1 style="margin:0 0 6px; font-size:21px; font-weight:700; color:#11241f;">Booking baru masuk 📥</h1>
    <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#3f4a47;">
        Ada pemesanan baru dari <strong>{{ $booking->customer?->name ?? '-' }}</strong>
        @if ($booking->customer?->phone) ({{ $booking->customer->phone }}) @endif.
    </p>

    <x-mail-detail :rows="$rows" />

    <x-mail-button :url="$adminUrl" label="Buka di Admin" />
</x-mail-layout>
