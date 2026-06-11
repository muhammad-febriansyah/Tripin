<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\RentalItem;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Signature('rental:reimage')]
#[Description('Ganti gambar barang rental dengan foto sesuai nama (LoremFlickr by keyword).')]
class ReimageRentalItems extends Command
{
    /**
     * Peta nama barang → keyword foto.
     *
     * @var array<string, string>
     */
    private array $keywords = [
        'Masker Snorkel Dewasa' => 'snorkel,mask',
        'Fin / Kaki Katak' => 'diving',
        'Life Jacket Dewasa' => 'life,jacket',
        'Life Jacket Anak' => 'snorkeling',
        'Snorkel Set Lengkap' => 'snorkeling',
        'Underwater Camera' => 'diving',
        'Wetsuit Dewasa' => 'diving',
        'Dry Bag 20L' => 'backpack',
        'Sepatu Karang' => 'shoes',
        'Pelampung Donat' => 'snorkeling',
        'Tenda Dome 4 Orang' => 'tent,camping',
        'Sleeping Bag' => 'camping',
        'Matras Gulung' => 'camping',
        'Carrier 60L' => 'hiking,backpack',
        'Kompor Portable' => 'camping',
        'Nesting Cooking Set' => 'camping,cookware',
        'Headlamp LED' => 'flashlight',
        'Trekking Pole' => 'hiking',
        'Jaket Gunung' => 'jacket',
        'Hammock' => 'hammock',
        // legacy DemoDataSeeder
        'Snorkel Set Dewasa' => 'snorkeling',
        'GoPro Hero 12' => 'diving',
    ];

    private const FALLBACK = 'camping';

    public function handle(): int
    {
        $lock = 1;

        foreach (RentalItem::all() as $item) {
            $keyword = $this->keywords[$item->name] ?? Str::slug($item->name, ',');

            $body = $this->fetchWithRetry($keyword, $lock);

            if ($body === null && $keyword !== self::FALLBACK) {
                $body = $this->fetchWithRetry(self::FALLBACK, $lock);
                $keyword .= ' (fallback)';
            }
            $lock++;

            if ($body === null) {
                $this->warn("Lewati: {$item->name} (gagal setelah beberapa percobaan)");

                continue;
            }

            $old = $item->image_path;
            $path = 'rental-items/'.Str::random(40).'.jpg';
            Storage::disk('public')->put($path, $body);
            $item->update(['image_path' => $path]);

            if ($old && Storage::disk('public')->exists($old)) {
                Storage::disk('public')->delete($old);
            }

            $this->info("OK: {$item->name} → {$keyword}");
            usleep(700_000); // jeda hindari rate-limit LoremFlickr
        }

        return self::SUCCESS;
    }

    /**
     * Coba unduh hingga 5x dengan backoff (LoremFlickr suka 500 saat burst).
     */
    private function fetchWithRetry(string $keyword, int $lock): ?string
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            try {
                $res = Http::timeout(25)->get("https://loremflickr.com/600/450/{$keyword}?lock={$lock}");
                if ($res->successful() && strlen($res->body()) > 1000) {
                    return $res->body();
                }
            } catch (\Throwable) {
                // lanjut retry
            }
            usleep(900_000 * $attempt);
        }

        return null;
    }
}
