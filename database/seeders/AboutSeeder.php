<?php

namespace Database\Seeders;

use App\Models\About;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class AboutSeeder extends Seeder
{
    public function run(): void
    {
        $heroImage = $this->download('https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?w=1600&q=80', 'about/hero.jpg');

        $teamPhotos = [
            $this->download('https://i.pravatar.cc/400?img=12', 'about/team/1.jpg'),
            $this->download('https://i.pravatar.cc/400?img=5', 'about/team/2.jpg'),
            $this->download('https://i.pravatar.cc/400?img=8', 'about/team/3.jpg'),
            $this->download('https://i.pravatar.cc/400?img=47', 'about/team/4.jpg'),
            $this->download('https://i.pravatar.cc/400?img=33', 'about/team/5.jpg'),
            $this->download('https://i.pravatar.cc/400?img=45', 'about/team/6.jpg'),
        ];

        About::query()->updateOrCreate(['id' => 1], [
            'hero_title' => 'Menjelajah Indonesia Bersama Tripin',
            'hero_subtitle' => 'Sejak 2016, kami merangkai pengalaman open trip & private trip terbaik ke pulau-pulau tersembunyi nusantara — aman, seru, dan ramah di kantong.',
            'hero_image' => $heroImage,
            'story' => $this->story(),
            'vision' => 'Menjadi penyelenggara perjalanan wisata bahari paling tepercaya di Indonesia, yang membuka akses setiap orang untuk menikmati keindahan nusantara secara bertanggung jawab dan berkelanjutan.',
            'mission' => $this->mission(),
            'stats' => [
                ['icon' => 'calendarDays', 'value' => '2016', 'label' => 'Tahun Berdiri'],
                ['icon' => 'ship', 'value' => '1.200+', 'label' => 'Trip Terselenggara'],
                ['icon' => 'users', 'value' => '18.500+', 'label' => 'Pelanggan Puas'],
                ['icon' => 'mapPin', 'value' => '45+', 'label' => 'Destinasi'],
                ['icon' => 'star', 'value' => '4,9/5', 'label' => 'Rating Ulasan'],
                ['icon' => 'badgeCheck', 'value' => '60+', 'label' => 'Pemandu Bersertifikat'],
            ],
            'values' => [
                ['icon' => 'shieldCheck', 'title' => 'Keselamatan Nomor Satu', 'description' => 'Setiap trip dilengkapi life jacket standar, pemandu bersertifikat, dan asuransi perjalanan. Keselamatan peserta tidak pernah kami kompromikan.'],
                ['icon' => 'waves', 'title' => 'Cinta Laut & Alam', 'description' => 'Kami menerapkan prinsip leave no trace, melarang sampah plastik sekali pakai, dan rutin mengadakan aksi bersih pantai bersama peserta.'],
                ['icon' => 'badgeCheck', 'title' => 'Harga Transparan', 'description' => 'Tidak ada biaya tersembunyi. Semua fasilitas yang termasuk dan tidak termasuk tertera jelas sebelum Anda memesan.'],
                ['icon' => 'compass', 'title' => 'Petualangan Bermakna', 'description' => 'Lebih dari sekadar foto, kami merancang itinerary agar Anda benar-benar terhubung dengan alam, budaya, dan masyarakat lokal.'],
                ['icon' => 'users', 'title' => 'Pelayanan Tulus', 'description' => 'Tim kami siaga 24/7 sebelum dan selama trip. Dari reservasi hingga pulang ke rumah, Anda tidak pernah berjalan sendiri.'],
                ['icon' => 'palmtree', 'title' => 'Dukung Wisata Lokal', 'description' => 'Kami menggandeng nelayan, homestay, dan UMKM setempat agar pariwisata membawa manfaat nyata bagi warga sekitar.'],
            ],
            'team' => [
                ['name' => 'Bayu Anggara', 'role' => 'Founder & CEO', 'photo' => $teamPhotos[0], 'bio' => 'Pencinta laut asal Lampung yang memulai Tripin dari satu perahu sewaan dan grup WhatsApp berisi 30 orang.'],
                ['name' => 'Sarah Wijaya', 'role' => 'Co-Founder & COO', 'photo' => $teamPhotos[1], 'bio' => 'Mengatur operasional lapangan dan memastikan setiap trip berjalan mulus dari titik kumpul hingga kepulangan.'],
                ['name' => 'Reza Maulana', 'role' => 'Head of Trip Experience', 'photo' => $teamPhotos[2], 'bio' => 'Merancang itinerary dan melatih para pemandu agar setiap perjalanan berkesan dan aman.'],
                ['name' => 'Dewi Lestari', 'role' => 'Customer Happiness Lead', 'photo' => $teamPhotos[3], 'bio' => 'Garda depan layanan pelanggan yang memastikan setiap pertanyaan dijawab dengan cepat dan ramah.'],
                ['name' => 'Agus Setiawan', 'role' => 'Lead Trip Guide', 'photo' => $teamPhotos[4], 'bio' => 'Pemandu senior bersertifikat dengan lebih dari 500 trip dan pengetahuan mendalam tentang perairan nusantara.'],
                ['name' => 'Nadia Putri', 'role' => 'Marketing & Partnership', 'photo' => $teamPhotos[5], 'bio' => 'Menjalin kerja sama dengan komunitas lokal dan merancang kampanye wisata yang bertanggung jawab.'],
            ],
            'milestones' => [
                ['year' => '2016', 'title' => 'Awal Perjalanan', 'description' => 'Tripin lahir di Lampung dengan trip perdana ke Pulau Pahawang bersama 30 peserta.'],
                ['year' => '2018', 'title' => 'Ekspansi Destinasi', 'description' => 'Menambah rute ke Kepulauan Seribu, Karimunjawa, dan Pulau Harapan.'],
                ['year' => '2020', 'title' => 'Bertahan di Masa Pandemi', 'description' => 'Beralih ke private trip kapasitas kecil dengan protokol kesehatan ketat demi keselamatan peserta.'],
                ['year' => '2022', 'title' => 'Platform Booking Online', 'description' => 'Meluncurkan sistem pemesanan daring sehingga peserta bisa memilih jadwal dan membayar dengan mudah.'],
                ['year' => '2024', 'title' => '15.000 Pelanggan', 'description' => 'Menembus angka 15 ribu pelanggan dengan rating ulasan rata-rata 4,9 dari 5.'],
                ['year' => '2026', 'title' => 'Wisata Berkelanjutan', 'description' => 'Meluncurkan program Tripin Hijau: netral karbon dan kemitraan resmi dengan 12 desa wisata.'],
            ],
            'cta_title' => 'Siap Memulai Petualangan Berikutnya?',
            'cta_subtitle' => 'Jelajahi paket open trip & private trip kami, atau hubungi tim Tripin untuk merancang perjalanan impian Anda.',
            'is_active' => true,
        ]);
    }

    /**
     * Unduh gambar dari internet & simpan ke disk public.
     * Kembalikan path relatif, atau null bila gagal (mis. offline).
     */
    private function download(string $url, string $path): ?string
    {
        if (Storage::disk('public')->exists($path)) {
            return $path;
        }

        try {
            $response = Http::timeout(15)->get($url);

            if ($response->successful() && $response->body() !== '') {
                Storage::disk('public')->put($path, $response->body());

                return $path;
            }
        } catch (\Throwable $e) {
            $this->command?->warn("Gagal unduh {$url}: {$e->getMessage()}");
        }

        return null;
    }

    private function story(): string
    {
        return <<<'HTML'
<p>Semuanya bermula dari kecintaan sederhana pada laut. Pada tahun 2016, sekelompok anak muda di Lampung yang gemar menjelajah pantai sadar bahwa banyak keindahan nusantara yang belum tersentuh — pulau-pulau kecil dengan air sebening kaca, terumbu karang yang masih perawan, dan senja yang tak terlupakan.</p>
<p>Dengan satu perahu sewaan dan sebuah grup WhatsApp, <strong>Tripin</strong> menyelenggarakan open trip pertamanya ke Pulau Pahawang. Dari 30 peserta pertama itu, cerita menyebar dari mulut ke mulut. Orang-orang tidak hanya pulang membawa foto, tetapi juga pengalaman yang hangat dan terorganisir dengan baik.</p>
<p>Hari ini, Tripin telah memberangkatkan lebih dari <strong>18.500 pelanggan</strong> ke puluhan destinasi di seluruh Indonesia. Namun yang tidak pernah berubah adalah semangat awal kami: membuat perjalanan yang aman, jujur, dan penuh makna — sambil menjaga alam yang kami cintai tetap lestari untuk generasi berikutnya.</p>
HTML;
    }

    private function mission(): string
    {
        return <<<'HTML'
<ul>
<li>Menyediakan pengalaman perjalanan yang aman, nyaman, dan terorganisir dengan standar pelayanan tinggi.</li>
<li>Menjaga harga tetap transparan dan terjangkau tanpa mengorbankan kualitas dan keselamatan.</li>
<li>Menerapkan praktik pariwisata berkelanjutan yang menghormati alam dan budaya lokal.</li>
<li>Memberdayakan masyarakat setempat sebagai mitra utama di setiap destinasi.</li>
<li>Terus berinovasi agar memesan perjalanan impian semudah beberapa ketukan jari.</li>
</ul>
HTML;
    }
}
