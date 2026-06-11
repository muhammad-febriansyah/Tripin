<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Faq;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->faqs() as $i => $faq) {
            Faq::updateOrCreate(
                ['question' => $faq['question']],
                ['answer' => $faq['answer'], 'sort_order' => $i, 'is_active' => true],
            );
        }
    }

    /**
     * @return list<array{question: string, answer: string}>
     */
    private function faqs(): array
    {
        return [
            ['question' => 'Bagaimana cara memesan trip di Tripin?', 'answer' => 'Pilih trip yang kamu mau di halaman Tour, tentukan tanggal dan jumlah peserta, lalu isi data pemesan. Setelah itu lakukan pembayaran (DP atau lunas) dan unggah bukti transfer untuk diverifikasi tim kami.'],
            ['question' => 'Apakah bisa bayar DP dulu?', 'answer' => 'Bisa. Kamu dapat membayar uang muka (DP) minimal 50% dari total tagihan untuk mengunci kuota. Pelunasan wajib diselesaikan paling lambat 3 hari sebelum keberangkatan.'],
            ['question' => 'Metode pembayaran apa saja yang tersedia?', 'answer' => 'Kami menerima pembayaran via QRIS dan transfer bank manual ke rekening resmi Tripin. Semua pembayaran diverifikasi sebelum kuota terkunci.'],
            ['question' => 'Bagaimana kebijakan pembatalan dan refund?', 'answer' => 'Pembatalan lebih dari 7 hari sebelum keberangkatan mendapat refund 100%, 3–7 hari mendapat 50%, dan kurang dari 3 hari tidak ada pengembalian. Jika trip dibatalkan oleh Tripin, refund 100% atau reschedule gratis.'],
            ['question' => 'Apakah saya bisa reschedule jadwal trip?', 'answer' => 'Bisa, satu kali tanpa biaya selama diajukan minimal 5 hari sebelum keberangkatan dan kuota pada jadwal baru tersedia.'],
            ['question' => 'Perlengkapan apa yang perlu saya bawa?', 'answer' => 'Bawa pakaian ganti, sunblock, topi, dan obat pribadi. Untuk alat snorkeling, life jacket, dan kamera underwater, kamu bisa menyewanya langsung saat booking.'],
            ['question' => 'Apakah aman untuk solo traveler?', 'answer' => 'Sangat aman. Open trip kami digabung dengan peserta lain dan didampingi pemandu lokal berpengalaman, jadi kamu bisa ketemu teman baru sekaligus tetap nyaman.'],
            ['question' => 'Bagaimana kalau cuaca buruk saat hari keberangkatan?', 'answer' => 'Demi keselamatan, trip dapat dijadwalkan ulang bila kondisi laut membahayakan. Kami akan menghubungi kamu dan menawarkan reschedule atau solusi terbaik tanpa biaya tambahan.'],
        ];
    }
}
