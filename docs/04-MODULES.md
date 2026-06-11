# 04 — Modules & Pages

> Semua CRUD admin memakai **halaman Inertia terpisah** (Index / Create / Edit / Show) — **tanpa modal**. List selalu shadcn DataTable (TanStack): server-side pagination, search, sort, filter kolom relevan.

## A. Public (tanpa login)

| Halaman | Route | Isi |
|---------|-------|-----|
| Home | `/` | Hero, tour unggulan, kategori, CTA |
| List Tour | `/tour` | Grid card + filter kategori & tipe (open/private) |
| Detail Tour | `/tour/{slug}` | Galeri, deskripsi, itinerary, fasilitas include/exclude, kalender jadwal + sisa kuota, harga, tombol Booking |
| Booking (wizard) | `/tour/{slug}/booking` | Step 1 jadwal & pax → Step 2 penumpang → Step 3 add-on rental (stok real-time per tanggal) → Step 4 data customer & skema bayar → Step 5 metode pembayaran |
| Instruksi Bayar | `/booking/{code}/payment` | Rekening bank / QR Duitku + countdown + upload bukti |
| Cek Booking | `/cek-booking` | Form kode booking + no. HP → detail status, tagihan, tombol pelunasan, upload bukti |

## B. Admin Panel (prefix `/admin`, auth + role)

### Dashboard `/admin/dashboard`
- Statistik: booking hari ini, pendapatan bulan ini, trip terdekat, pax minggu ini.
- Widget aksi: pembayaran menunggu verifikasi, booking DP mendekati deadline pelunasan, barang `handed_over` belum kembali.

### Master Tour
| Modul | Route | Catatan |
|-------|-------|---------|
| Kategori Tour | `/admin/tour-categories` | CRUD sederhana |
| Tour | `/admin/tours` | CRUD + tab/section: info, gambar (multi-upload, set cover), fasilitas, itinerary |
| Jadwal Trip | `/admin/schedules` | DataTable filter bulan & tour; create bisa **bulk generate** (pilih tour, rentang tanggal, hari apa saja); kolom: tanggal, tour, kuota, terisi, status |

### Master Rental
| Modul | Route | Catatan |
|-------|-------|---------|
| Kategori Rental | `/admin/rental-categories` | |
| Barang Rental | `/admin/rental-items` | CRUD; jika `track_units` → section kelola unit (kode, kondisi) |

### Transaksi
| Modul | Route | Catatan |
|-------|-------|---------|
| Booking | `/admin/bookings` | DataTable: kode, customer, tour, tanggal trip, pax, total, status, payment_status. Show: detail lengkap + riwayat payment + item rental + tombol aksi (confirm manual, cancel + alasan, reschedule). Create = booking walk-in oleh admin |
| Verifikasi Pembayaran | `/admin/payments/verification` | List `waiting_verification`, preview bukti, Terima/Tolak (alasan wajib saat tolak) |
| Semua Pembayaran | `/admin/payments` | DataTable semua payment + filter status/metode/tipe |
| Check-in Hari Ini | `/admin/checkin` | Default filter trip hari ini; aksi check-in + terima pelunasan cash |
| Serah Terima Barang | `/admin/handover/{booking}` | List item rental booking, tombol Serahkan per item, pilih unit jika track_units |
| Pengembalian Barang | `/admin/returns` | List booking dengan item `handed_over`; form kondisi + denda; hitung refund deposit otomatis |

### Laporan `/admin/reports`
- Pendapatan per periode (per metode bayar, per tour) — filter date range, export Excel (maatwebsite/excel).
- Okupansi jadwal (kuota vs terisi).
- Rental: item terlaris, denda terkumpul, barang rusak/hilang.

### Pengaturan
| Modul | Route |
|-------|-------|
| Rekening Bank | `/admin/bank-accounts` |
| Settings | `/admin/settings` (DP %, deadline pelunasan, expiry booking, kebijakan refund, identitas usaha) |
| User & Role | `/admin/users` (superadmin only) |
| Log Aktivitas | `/admin/activity-logs` (read-only DataTable) |

## C. Konvensi Route & Controller

- Resource controller standar Laravel; nama route `admin.bookings.index` dst.
- FE memanggil route via **Wayfinder** (type-safe), bukan hardcode string.
- Semua endpoint admin di middleware `auth` + permission spatie per modul (`tours.view`, `tours.manage`, `payments.verify`, `operations.checkin`, dst — daftar permission lengkap dibuat di seeder).

## D. Mapping Role → Modul

| Modul | Superadmin | Admin | Staff |
|-------|-----------|-------|-------|
| Master tour & rental | ✓ | ✓ | – |
| Booking & verifikasi | ✓ | ✓ | lihat saja |
| Check-in, serah terima, pengembalian | ✓ | ✓ | ✓ |
| Laporan | ✓ | ✓ | – |
| Settings, user, rekening | ✓ | – | – |
