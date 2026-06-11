@props(['rows' => []])

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e9e6; border-radius:12px; background:#f8fbfa; margin:18px 0;">
    <tr>
        <td style="padding:6px 18px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                @foreach ($rows as $label => $value)
                    <tr>
                        <td style="padding:9px 0; font-size:13px; color:#5e7670; border-bottom:{{ $loop->last ? '0' : '1px solid #edf2f0' }};">{{ $label }}</td>
                        <td align="right" style="padding:9px 0; font-size:13.5px; font-weight:600; color:#11241f; border-bottom:{{ $loop->last ? '0' : '1px solid #edf2f0' }};">{!! $value !!}</td>
                    </tr>
                @endforeach
            </table>
        </td>
    </tr>
</table>
