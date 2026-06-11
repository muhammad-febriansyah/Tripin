# PRD — Sistem Travel Tour Pantai/Pulau + Penyewaan Barang

> **Nama proyek (sementara):** TripBahari
> **Dokumen ini adalah index.** Baca file lain sesuai kebutuhan task.

## Daftar Dokumen

| File | Isi |
|------|-----|
| `00-OVERVIEW.md` | Visi, scope, aktor, tech stack, arsitektur |
| `01-DATABASE.md` | Skema database lengkap (±22 tabel), enum status, relasi |
| `02-FLOWS.md` | Flow booking, availability rental, check-in, pengembalian, cancel |
| `03-PAYMENT.md` | Pembayaran manual transfer + Duitku QRIS, DP/pelunasan, deposit |
| `04-MODULES.md` | Daftar modul, halaman, dan route per role |
| `05-UI-CONVENTIONS.md` | Aturan UI/UX wajib (font, komponen, form, validasi) |
| `06-ROADMAP.md` | Fase pengembangan |
| `CLAUDE.md` | Project memory untuk Claude Code (copy ke root project) |

---

## 1. Visi Produk

Sistem manajemen travel untuk operator **tour pantai & pulau** (open trip dan private trip) yang sekaligus menyewakan perlengkapan (snorkel set, fin, life jacket, GoPro, dome, dll). Customer bisa booking trip + sewa barang dalam satu transaksi, bayar via **transfer manual (verifikasi admin)** atau **Duitku QRIS (otomatis)**.

## 2. Scope

### In Scope (v1)
- Katalog paket tour + jadwal keberangkatan (open trip dengan kuota seat, private trip per grup)
- Booking publik tanpa wajib login (guest checkout, tracking via kode booking + no. HP)
- Add-on penyewaan barang per booking, stok dicek **per tanggal trip**
- Pembayaran: DP + pelunasan, metode manual transfer & Duitku QRIS
- Deposit barang sewa + denda kerusakan/kehilangan
- Panel admin: master data, verifikasi pembayaran, check-in hari H, serah terima & pengembalian barang, laporan
- Notifikasi WhatsApp (link wa.me manual dari admin, v1 tanpa API)

### Out of Scope (v1)
- Multi-cabang / multi-tenant (struktur disiapkan agar mudah di-extend)
- Aplikasi mobile
- WhatsApp API otomatis, email blast
- Marketplace multi-operator

## 3. Aktor & Role

| Role | Deskripsi |
|------|-----------|
| **Superadmin** | Full akses, kelola user & role, settings, rekening bank |
| **Admin** | Kelola tour, jadwal, rental, booking, verifikasi pembayaran, laporan |
| **Staff Operasional** | Check-in hari H, serah terima barang, pengembalian + input denda |
| **Customer (guest)** | Browse tour, booking, bayar, cek status via kode booking + no. HP |

Role & permission pakai `spatie/laravel-permission`. Customer **tidak** masuk tabel `users` — disimpan di tabel `customers` terpisah, tanpa auth (guest checkout).

## 4. Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Backend | Laravel 13 (starter kit React) |
| Frontend | React + Inertia.js + TypeScript |
| Styling | Tailwind CSS v4 + **design system Tripin `.tp`** (palette Mint Segar), **light mode only**; shadcn/ui hanya untuk primitif kompleks (Dialog/Popover/Command/Calendar/Sonner) |
| Font | Poppins (Google Fonts), satu-satunya font |
| Table | DataTable TanStack distyle `.tp` |
| Form | Inertia `useForm` + komponen `.tp` `<Field>`, validasi server-side Bahasa Indonesia |
| Toast | Sonner |
| Icons | Icon set `.tp` (`@/components/tripin/icon`, lucide-style) — wajib di semua button |
| Routing FE | Laravel Wayfinder (bukan Ziggy) |
| Payment | Duitku (QRIS dinamis, method `NQ`) + manual transfer |
| Queue/Scheduler | database driver + `schedule:work` (auto-expire booking) |
| Storage | local/public disk (bukti transfer, gambar tour) |

## 5. Arsitektur Backend

- Pattern: **Controller (tipis) → Service (logic bisnis) → Model**. Form Request untuk validasi.
- `Model::preventLazyLoading(! app()->isProduction())` di `AppServiceProvider`.
- Semua query list: **eager loading dengan column selection** (`with('tour:id,name')`).
- Harga & uang: **integer rupiah** (tanpa desimal), format di FE pakai helper `formatRupiah()`.
- Kode transaksi: `BKG-YYYYMMDD-####` (booking), `PAY-YYYYMMDD-####` (payment).
- Status booking & payment diubah hanya lewat Service (state machine, lihat `02-FLOWS.md` & `03-PAYMENT.md`).

## 6. Glossary

| Istilah | Arti |
|---------|------|
| Open trip | Paket dijual per seat, banyak customer gabung di 1 jadwal, ada kuota |
| Private trip | Paket dijual per grup/kapal, 1 booking mengunci 1 jadwal penuh |
| DP | Uang muka, persentase configurable (default 30%) |
| Deposit | Jaminan barang sewa, dikembalikan saat barang kembali dalam kondisi baik |
| Serah terima | Penyerahan barang sewa ke customer saat check-in hari H |
