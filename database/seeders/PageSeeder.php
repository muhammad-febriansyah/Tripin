<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->pages() as $page) {
            Page::updateOrCreate(['slug' => $page['slug']], $page);
        }
    }

    /**
     * @return list<array{slug: string, title: string, content: string, is_active: bool}>
     */
    private function pages(): array
    {
        return [
            [
                'slug' => 'syarat-ketentuan',
                'title' => 'Syarat & Ketentuan',
                'is_active' => true,
                'content' => $this->termsContent(),
            ],
            [
                'slug' => 'kebijakan-privasi',
                'title' => 'Kebijakan Privasi',
                'is_active' => true,
                'content' => $this->privacyContent(),
            ],
            [
                'slug' => 'refund',
                'title' => 'Kebijakan Refund',
                'is_active' => true,
                'content' => $this->refundContent(),
            ],
        ];
    }

    private function refundContent(): string
    {
        return <<<'HTML'
<p>Kebijakan Refund <strong>Tripin</strong> berikut menjelaskan ketentuan pengembalian dana atas pembatalan trip maupun penyewaan perlengkapan. Kebijakan ini melengkapi Syarat &amp; Ketentuan kami.</p>

<h2>1. Pembatalan oleh Peserta</h2>
<ul>
<li>Pembatalan lebih dari <strong>7 hari</strong> sebelum keberangkatan: refund <strong>75%</strong> dari nominal yang dibayarkan.</li>
<li>Pembatalan <strong>3&ndash;7 hari</strong> sebelum keberangkatan: refund <strong>50%</strong>.</li>
<li>Pembatalan kurang dari <strong>3 hari</strong> atau <em>no-show</em>: tidak ada refund.</li>
</ul>

<h2>2. Pembatalan oleh Tripin</h2>
<blockquote>Apabila trip dibatalkan oleh Tripin karena kuota minimum tidak terpenuhi, cuaca ekstrem, atau kondisi force majeure, Peserta berhak atas refund <strong>100%</strong> atau penjadwalan ulang tanpa biaya.</blockquote>

<h2>3. Cara Pengajuan Refund</h2>
<ol>
<li>Hubungi tim layanan pelanggan melalui WhatsApp resmi dengan menyertakan <strong>kode booking</strong>.</li>
<li>Tim kami memverifikasi pengajuan dalam <strong>1&times;24 jam</strong> hari kerja.</li>
<li>Setelah disetujui, dana dikembalikan ke rekening yang sama dengan pembayaran awal.</li>
</ol>

<h2>4. Waktu Proses</h2>
<p>Proses refund membutuhkan waktu <strong>3&ndash;7 hari kerja</strong> sejak pengajuan disetujui, tergantung kebijakan bank atau penyedia pembayaran.</p>

<h2>5. Penyewaan Perlengkapan</h2>
<p>Pembatalan sewa lebih dari 2 hari sebelum tanggal pakai: refund penuh dikurangi biaya administrasi. Kurang dari 2 hari: refund 50%. Deposit dikembalikan setelah unit dicek dalam kondisi baik.</p>

<p><em>Terakhir diperbarui: Juni 2026.</em></p>
HTML;
    }

    private function termsContent(): string
    {
        return <<<'HTML'
<p>Selamat datang di <strong>Tripin</strong>. Syarat &amp; Ketentuan berikut mengatur penggunaan situs, aplikasi, serta seluruh layanan pemesanan paket open trip, private trip, dan penyewaan perlengkapan yang kami sediakan. Dengan melakukan pemesanan, Anda dianggap telah membaca, memahami, dan menyetujui seluruh ketentuan di bawah ini.</p>

<h2>1. Definisi</h2>
<ul>
<li><strong>"Kami"</strong> merujuk pada Tripin sebagai penyelenggara perjalanan wisata.</li>
<li><strong>"Peserta"</strong> adalah setiap orang yang namanya tercantum dalam pemesanan (booking).</li>
<li><strong>"Trip"</strong> adalah paket perjalanan wisata yang dijadwalkan beserta fasilitas yang tercantum di halaman detail.</li>
<li><strong>"DP"</strong> adalah uang muka yang dibayarkan untuk mengunci kuota trip.</li>
</ul>

<h2>2. Pemesanan &amp; Pembayaran</h2>
<p>Pemesanan dianggap sah setelah Peserta menerima kode booking dan menyelesaikan pembayaran sesuai metode yang tersedia.</p>
<ul>
<li>Booking dapat dilakukan dengan pembayaran penuh (lunas) atau uang muka (DP) minimal <strong>50%</strong> dari total tagihan.</li>
<li>Pelunasan DP wajib diselesaikan paling lambat <strong>3 (tiga) hari</strong> sebelum tanggal keberangkatan.</li>
<li>Bukti pembayaran wajib diunggah melalui halaman status booking agar dapat diverifikasi oleh tim kami.</li>
<li>Kuota baru terkunci setelah pembayaran terverifikasi, bukan saat pemesanan dibuat.</li>
</ul>

<h2>3. Pembatalan &amp; Pengembalian Dana</h2>
<p>Kami memahami rencana dapat berubah. Ketentuan pembatalan oleh Peserta diatur sebagai berikut:</p>
<ul>
<li>Pembatalan lebih dari <strong>7 hari</strong> sebelum keberangkatan: pengembalian dana <strong>75%</strong> dari nominal yang telah dibayarkan.</li>
<li>Pembatalan <strong>3&ndash;7 hari</strong> sebelum keberangkatan: pengembalian dana <strong>50%</strong>.</li>
<li>Pembatalan kurang dari <strong>3 hari</strong> atau tidak hadir saat keberangkatan (<em>no-show</em>): tidak ada pengembalian dana.</li>
<li>Peserta dapat mengalihkan slot kepada orang lain tanpa biaya tambahan dengan memberi tahu kami minimal 1 hari sebelumnya.</li>
</ul>
<blockquote>Apabila trip dibatalkan oleh pihak Tripin karena kuota minimum tidak terpenuhi atau kondisi tertentu, Peserta berhak atas pengembalian dana <strong>100%</strong> atau penjadwalan ulang tanpa biaya.</blockquote>

<h2>4. Penjadwalan Ulang (Reschedule)</h2>
<p>Permintaan reschedule dapat diajukan satu kali tanpa biaya selama dilakukan minimal 5 hari sebelum keberangkatan dan tersedia kuota pada jadwal baru. Reschedule di luar ketentuan tersebut dapat dikenakan biaya administrasi.</p>

<h2>5. Tanggung Jawab Peserta</h2>
<ul>
<li>Peserta wajib hadir di titik kumpul sesuai waktu yang ditentukan. Keterlambatan yang menyebabkan tertinggal rombongan menjadi tanggung jawab Peserta.</li>
<li>Peserta wajib menjaga kesehatan dan menginformasikan kondisi medis khusus sebelum keberangkatan.</li>
<li>Peserta wajib mematuhi arahan pemandu (guide), aturan keselamatan, serta menjaga kelestarian alam dan adat setempat.</li>
<li>Segala kerusakan fasilitas yang disebabkan kelalaian Peserta menjadi tanggung jawab Peserta.</li>
</ul>

<h2>6. Penyewaan Perlengkapan</h2>
<p>Untuk layanan rental (alat snorkeling, kamera aksi, tenda, dan lainnya):</p>
<ul>
<li>Barang diserahterimakan dalam kondisi baik dan wajib dikembalikan sesuai jadwal.</li>
<li>Keterlambatan pengembalian dikenakan denda harian sesuai tarif yang berlaku.</li>
<li>Kerusakan atau kehilangan unit dibebankan sesuai nilai penggantian barang.</li>
</ul>

<h2>7. Force Majeure</h2>
<p>Tripin tidak bertanggung jawab atas keterlambatan, perubahan, atau pembatalan yang disebabkan keadaan di luar kendali wajar, termasuk namun tidak terbatas pada cuaca ekstrem, bencana alam, larangan otoritas, atau kondisi laut yang membahayakan. Dalam situasi tersebut kami akan menawarkan penjadwalan ulang atau solusi terbaik yang memungkinkan.</p>

<h2>8. Perubahan Ketentuan</h2>
<p>Kami dapat memperbarui Syarat &amp; Ketentuan ini sewaktu-waktu. Versi terbaru yang berlaku adalah yang tercantum pada halaman ini. Untuk pertanyaan lebih lanjut, hubungi tim layanan pelanggan kami melalui kanal resmi Tripin.</p>

<p><em>Terakhir diperbarui: Juni 2026.</em></p>
HTML;
    }

    private function privacyContent(): string
    {
        return <<<'HTML'
<p>Privasi Anda penting bagi <strong>Tripin</strong>. Kebijakan Privasi ini menjelaskan jenis data yang kami kumpulkan, cara kami menggunakannya, serta hak Anda atas data tersebut saat menggunakan layanan pemesanan trip dan penyewaan perlengkapan kami.</p>

<h2>1. Informasi yang Kami Kumpulkan</h2>
<p>Kami mengumpulkan informasi yang Anda berikan secara langsung maupun yang terkumpul otomatis saat Anda menggunakan layanan kami:</p>
<ul>
<li><strong>Data identitas &amp; kontak:</strong> nama lengkap, nomor telepon/WhatsApp, alamat email, dan nomor identitas peserta saat diperlukan untuk keperluan trip.</li>
<li><strong>Data pemesanan:</strong> paket trip yang dipilih, tanggal keberangkatan, jumlah peserta, serta catatan kebutuhan khusus.</li>
<li><strong>Data pembayaran:</strong> bukti transfer dan informasi transaksi. Kami <em>tidak</em> menyimpan detail lengkap kartu atau kredensial perbankan Anda.</li>
<li><strong>Data teknis:</strong> alamat IP, jenis perangkat, dan aktivitas penelusuran melalui cookie untuk meningkatkan pengalaman pengguna.</li>
</ul>

<h2>2. Cara Kami Menggunakan Data</h2>
<ul>
<li>Memproses pemesanan, verifikasi pembayaran, dan mengelola keberangkatan Anda.</li>
<li>Mengirimkan konfirmasi booking, pengingat pelunasan, serta informasi penting terkait trip.</li>
<li>Memberikan dukungan pelanggan dan menanggapi pertanyaan atau keluhan.</li>
<li>Meningkatkan kualitas layanan, keamanan, dan pengembangan fitur situs.</li>
<li>Mengirimkan promosi atau penawaran hanya apabila Anda menyetujuinya.</li>
</ul>

<h2>3. Pembagian Data kepada Pihak Ketiga</h2>
<p>Kami tidak menjual data pribadi Anda. Data dapat dibagikan secara terbatas kepada:</p>
<ul>
<li>Mitra operasional di lapangan (pemandu, penyedia transportasi, dan penginapan) sebatas kebutuhan pelaksanaan trip.</li>
<li>Penyedia layanan pembayaran untuk memproses transaksi.</li>
<li>Pihak berwenang apabila diwajibkan oleh hukum yang berlaku.</li>
</ul>

<h2>4. Keamanan Data</h2>
<p>Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data Anda dari akses tidak sah, kehilangan, atau penyalahgunaan. Akses ke data internal dibatasi hanya untuk staf yang berkepentingan. Meski demikian, tidak ada metode transmisi melalui internet yang sepenuhnya aman, sehingga kami tidak dapat menjamin keamanan mutlak.</p>

<h2>5. Penyimpanan &amp; Retensi</h2>
<p>Data pemesanan disimpan selama diperlukan untuk keperluan operasional, pelaporan, dan kewajiban hukum. Setelah tidak lagi dibutuhkan, data akan dihapus atau dianonimkan secara aman.</p>

<h2>6. Cookie</h2>
<p>Situs kami menggunakan cookie untuk menjaga sesi, mengingat preferensi, dan menganalisis trafik. Anda dapat menonaktifkan cookie melalui pengaturan peramban, namun sebagian fitur situs mungkin tidak berfungsi optimal.</p>

<h2>7. Hak Anda</h2>
<ul>
<li>Meminta akses, koreksi, atau pembaruan atas data pribadi Anda.</li>
<li>Meminta penghapusan data yang tidak lagi diperlukan, sesuai batasan hukum yang berlaku.</li>
<li>Menarik persetujuan atas komunikasi pemasaran kapan saja.</li>
</ul>

<h2>8. Hubungi Kami</h2>
<p>Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini atau ingin menggunakan hak Anda atas data, silakan hubungi tim Tripin melalui kanal resmi yang tersedia di situs kami.</p>

<p><em>Terakhir diperbarui: Juni 2026.</em></p>
HTML;
    }
}
