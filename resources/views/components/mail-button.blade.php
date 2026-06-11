@props(['url', 'label'])

<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0;">
    <tr>
        <td align="center" style="border-radius:10px; background:#0fb07c;">
            <a href="{{ $url }}" target="_blank" style="display:inline-block; padding:13px 28px; color:#ffffff; font-size:15px; font-weight:700; text-decoration:none; border-radius:10px;">{{ $label }}</a>
        </td>
    </tr>
</table>
