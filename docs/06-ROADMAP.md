# 06 — Roadmap Pengembangan

> Tiap fase menghasilkan sesuatu yang bisa dites end-to-end. Selesaikan fase berurutan; jangan loncat.

## Fase 1 — Fondasi
- Setup Laravel 13 starter kit React + TS + Tailwind v4 + shadcn/ui, Poppins, light mode only, `APP_LOCALE=id` + `lang/id`.
- Wayfinder, preventLazyLoading, helper `formatRupiah`, struktur folder FE/BE sesuai `05-UI-CONVENTIONS.md`.
- Migration + model + PHP Enum **semua tabel** (`01-DATABASE.md`), seeder: roles & permissions, settings default, user superadmin, data dummy tour & rental.
- Komponen reusable: DataTable, RequiredLabel, DatePicker wrapper, flash→Sonner listener, AdminLayout + PublicLayout.

## Fase 2 — Master Data (Admin)
- CRUD: kategori tour, tour (gambar/fasilitas/itinerary), kategori rental, barang rental + unit, rekening bank, settings, user & role.
- Modul jadwal trip + bulk generate.
- Log aktivitas dasar.

## Fase 3 — Booking Engine
- `RentalAvailabilityService` + `BookingService` (state machine, transaction + lock).
- Wizard booking publik 5 step + halaman list/detail tour publik.
- Booking walk-in oleh admin.
- Scheduler `ExpirePendingBookings`, `MarkSchedulesDone`.
- Modul Booking admin (DataTable + show + cancel/reschedule).

## Fase 4 — Payment
- `DuitkuService` (inquiry QRIS NQ, callback idempotent + verifikasi signature, transaction status, polling endpoint).
- Manual transfer: instruksi bayar, upload bukti via Cek Booking, modul Verifikasi Pembayaran admin.
- Halaman Cek Booking publik + pelunasan.
- Cash payment oleh admin/staff. Scheduler `ExpireQrisPayments`.
- Tes: DP → pelunasan, lunas langsung, expired, tolak bukti, callback dobel (idempotensi).

## Fase 5 — Operasional Hari H
- Modul Check-in (+ terima pelunasan cash).
- Serah terima barang (+ pemilihan unit untuk track_units).
- Pengembalian: kondisi, denda, refund deposit, update kondisi unit.
- Dashboard widget operasional.

## Fase 6 — Laporan & Polish
- Laporan pendapatan, okupansi, rental + export Excel.
- Dashboard statistik lengkap.
- Empty state, skeleton, responsive check semua halaman, audit permission per route.

## Fase 7 — Hardening & Deploy
- Rate limiting halaman publik, validasi upload, review query N+1 (Laravel Debugbar / `preventLazyLoading` log).
- Seeder produksi, dokumentasi `.env`, setup callback URL Duitku produksi.
- UAT skenario: open trip penuh, private trip, rental habis stok, barang hilang penalty > deposit, refund pembatalan H-7.

## Backlog (pasca v1)
- Notifikasi WhatsApp otomatis (bisa integrasi ChatCepat), multi-cabang, voucher/promo, review & rating tour, kalender ketersediaan rental mandiri (sewa tanpa ikut tour), aplikasi check-in mobile.
