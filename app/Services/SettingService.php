<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Setting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SettingService
{
    private const CACHE_KEY = 'settings.all';

    public function __construct(private readonly ImageUploadService $uploads) {}

    /**
     * Semua setting sebagai map key => value (di-cache).
     *
     * @return array<string, string|null>
     */
    public function all(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, fn (): array => Setting::query()->pluck('value', 'key')->all());
    }

    public function get(string $key, ?string $default = null): ?string
    {
        return $this->all()[$key] ?? $default;
    }

    /**
     * Ambil semua setting dengan prefix tertentu, kunci tanpa prefix.
     * Contoh group('social_') => ['instagram' => ..., 'facebook' => ...].
     *
     * @return array<string, string|null>
     */
    public function group(string $prefix): array
    {
        $result = [];

        foreach ($this->all() as $key => $value) {
            if (Str::startsWith($key, $prefix)) {
                $result[Str::after($key, $prefix)] = $value;
            }
        }

        return $result;
    }

    /**
     * URL publik file setting (logo/favicon/og_image), null bila kosong.
     */
    public function fileUrl(string $key): ?string
    {
        $path = $this->get($key);

        return $path ? Storage::disk('public')->url($path) : null;
    }

    /**
     * Simpan beberapa setting sekaligus.
     *
     * @param  array<string, string|null>  $values
     */
    public function set(array $values): void
    {
        foreach ($values as $key => $value) {
            Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }

        $this->forgetCache();
    }

    /**
     * Upload gambar untuk sebuah key setting (mis. brand_logo), hapus file lama.
     */
    public function putImage(string $key, UploadedFile $file, string $directory = 'settings'): string
    {
        $path = $this->uploads->store($file, $directory, $this->get($key));

        Setting::query()->updateOrCreate(['key' => $key], ['value' => $path]);
        $this->forgetCache();

        return $path;
    }

    public function forgetCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
