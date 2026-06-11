<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageUploadService
{
    /**
     * Simpan file ke public disk dengan nama ter-hash, hapus file lama bila ada.
     * Mengembalikan path relatif (untuk disimpan di DB).
     */
    public function store(UploadedFile $file, string $directory, ?string $oldPath = null): string
    {
        $this->delete($oldPath);

        $filename = Str::random(40).'.'.$file->getClientOriginalExtension();

        return $file->storeAs($directory, $filename, 'public');
    }

    /**
     * Hapus file dari public disk bila ada.
     */
    public function delete(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
