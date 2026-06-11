@props(['preheader' => null])

@php
    $settings = app(\App\Services\SettingService::class);
    $brandName = $settings->get('brand_app_name') ?: config('app.name', 'Tripin');
    $brandLogo = $settings->fileUrl('brand_logo');
    $companyAddress = $settings->get('company_address');
    $companyPhone = $settings->get('company_phone');
    $whatsapp = $settings->get('social_whatsapp');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="x-apple-disable-message-reformatting">
    <title>{{ $brandName }}</title>
</head>
<body style="margin:0; padding:0; background:#eef3f1; font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#11241f;">
    @if ($preheader)
        <div style="display:none; max-height:0; overflow:hidden; opacity:0;">{{ $preheader }}</div>
    @endif

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f1; padding:24px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px; max-width:100%; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 18px 40px -24px rgba(11,59,51,.35);">

                    {{-- Header --}}
                    <tr>
                        <td style="background:#0b3b33; padding:26px 32px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="left" style="vertical-align:middle;">
                                        @if ($brandLogo)
                                            <img src="{{ $brandLogo }}" alt="{{ $brandName }}" height="40" style="height:40px; display:block; border:0;">
                                        @else
                                            <span style="font-size:22px; font-weight:700; color:#ffffff; letter-spacing:-0.02em;">{{ $brandName }}</span>
                                        @endif
                                    </td>
                                    <td align="right" style="vertical-align:middle;">
                                        <span style="font-size:12px; font-weight:600; color:#5EEAD4; text-transform:uppercase; letter-spacing:.08em;">Trip Pantai &amp; Pulau</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr><td style="height:4px; background:linear-gradient(90deg,#0fb07c,#34d399); font-size:0; line-height:0;">&nbsp;</td></tr>

                    {{-- Body --}}
                    <tr>
                        <td style="padding:34px 32px 28px;">
                            {{ $slot }}
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td style="background:#0b3b33; padding:26px 32px;">
                            <p style="margin:0 0 6px; font-size:15px; font-weight:700; color:#ffffff;">{{ $brandName }}</p>
                            @if ($companyAddress)
                                <p style="margin:0 0 4px; font-size:13px; line-height:1.6; color:#7FCBBC;">{{ $companyAddress }}</p>
                            @endif
                            @if ($companyPhone || $whatsapp)
                                <p style="margin:0 0 14px; font-size:13px; color:#7FCBBC;">
                                    @if ($companyPhone){{ $companyPhone }}@endif
                                    @if ($companyPhone && $whatsapp) &middot; @endif
                                    @if ($whatsapp)WhatsApp {{ $whatsapp }}@endif
                                </p>
                            @endif
                            <p style="margin:0; font-size:12px; color:#5EA796;">&copy; {{ date('Y') }} {{ $brandName }}. Semua hak dilindungi.</p>
                        </td>
                    </tr>

                </table>
                <p style="margin:16px 0 0; font-size:11px; color:#8aa39c;">Email otomatis &mdash; mohon tidak membalas.</p>
            </td>
        </tr>
    </table>
</body>
</html>
