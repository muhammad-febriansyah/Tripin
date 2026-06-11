<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Light mode only: latar selalu putih sesuai aturan UI Tripin --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }
        </style>

        {{-- Favicon: dari settings DB (brand_favicon) bila ada, fallback ke file statis --}}
        @if (!empty($seo['favicon']))
            <link rel="icon" href="{{ $seo['favicon'] }}" type="{{ $seo['favicon_type'] }}">
            <link rel="apple-touch-icon" href="{{ $seo['favicon'] }}">
        @else
            <link rel="icon" href="/favicon.ico" sizes="any">
            <link rel="icon" href="/favicon.svg" type="image/svg+xml">
            <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        @endif

        {{-- Nama brand dari DB untuk suffix <title> sisi klien (dibaca app.tsx) --}}
        <meta name="app-name" content="{{ $seo['brand_name'] }}">

        {{-- SEO meta: dari settings DB --}}
        @if (!empty($seo['description']))
            <meta name="description" content="{{ $seo['description'] }}">
        @endif
        @if (!empty($seo['keywords']))
            <meta name="keywords" content="{{ $seo['keywords'] }}">
        @endif

        {{-- Open Graph / Twitter --}}
        <meta property="og:site_name" content="{{ $seo['brand_name'] }}">
        <meta property="og:title" content="{{ $seo['title'] }}">
        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ url()->current() }}">
        @if (!empty($seo['description']))
            <meta property="og:description" content="{{ $seo['description'] }}">
        @endif
        @if (!empty($seo['og_image']))
            <meta property="og:image" content="{{ $seo['og_image'] }}">
            <meta name="twitter:card" content="summary_large_image">
        @else
            <meta name="twitter:card" content="summary">
        @endif
        <meta name="twitter:title" content="{{ $seo['title'] }}">
        @if (!empty($seo['description']))
            <meta name="twitter:description" content="{{ $seo['description'] }}">
        @endif

        {{-- Font Poppins (satu-satunya font) --}}
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $seo['title'] }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
