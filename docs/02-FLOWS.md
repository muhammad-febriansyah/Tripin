# 02 — Business Flows

## 1. Flow Booking Publik (Guest Checkout)

```
Browse paket → Detail tour → Pilih tanggal (jadwal open) → Isi pax & penumpang
→ Pilih add-on rental (cek stok per tanggal, real-time)
→ Isi data customer (nama, no. HP, email opsional)
→ Pilih skema bayar: DP atau Lunas
→ Pilih metode: Manual Transfer / QRIS Duitku
→ Booking dibuat (status pending, expired_at = now + booking_expiry_hours)
→ Halaman instruksi pembayaran + kode booking
```

Aturan:
- **Open trip**: validasi `pax_count ≤ quota − booked_pax` pada jadwal. Gunakan `lockForUpdate()`.
- **Private trip**: customer pilih tanggal bebas (kalender), sistem buat `tour_schedule` on-the-fly jika belum ada; jadwal yang sudah ada booking pending/confirmed tidak bisa dipilih.
- **Rental**: tiap item divalidasi `qty ≤ availableQty(item, trip_date)`.
- Snapshot semua harga & deposit ke kolom snapshot.
- `booked_pax` di jadwal **belum** ditambah saat pending — ditambah saat booking jadi `confirmed`. Tapi kuota tetap dihitung memperhitungkan pending (lihat catatan di bawah).

> **Catatan kuota & pending:** agar tidak overbooking tapi juga tidak dikunci selamanya oleh pending yang tak dibayar, perhitungan sisa kuota = `quota − booked_pax(confirmed+) − pax pending yang belum expired`. Booking expired otomatis melepas kuota & stok rental.

## 2. State Machine Booking

```
pending ──(pembayaran DP/lunas valid)──→ confirmed ──(hari H)──→ checked_in ──→ completed
   │                                         │
   ├──(expired_at lewat, scheduler)──→ expired
   └──(dibatalkan)──→ cancelled ←────────────┘ (cancel by admin, dengan alasan)
```

- Transisi hanya lewat `BookingService` (method eksplisit: `confirm()`, `checkIn()`, `complete()`, `cancel()`, `expire()`), bukan update kolom langsung.
- `confirmed`: tambah `booked_pax`, jika penuh set jadwal `full`.
- `cancelled`/`expired` dari `confirmed`: kurangi `booked_pax`, buka kembali jadwal.

## 3. State Machine Item Rental (per `booking_rental_items`)

```
reserved ──(serah terima hari H)──→ handed_over ──(pengembalian)──→ returned
                                          │                          ├→ damaged (sebagian/seluruh)
                                          │                          └→ lost
booking cancelled/expired → item ikut dilepas (tidak menghitung stok lagi)
```

## 4. Hari H — Check-in & Serah Terima (Staff Operasional)

1. Staff buka halaman **Check-in** → cari booking via kode/nama/HP atau list jadwal hari ini.
2. Validasi: `payment_status = paid` (lunas). Kalau masih `dp_paid` → tampilkan sisa tagihan, staff bisa terima pelunasan **cash** di tempat (buat payment method `cash`, status langsung `paid`).
3. Tandai hadir → booking `checked_in`.
4. Serah terima barang: per item klik "Serahkan" → status `handed_over`. Item `track_units = true` wajib pilih `unit_code` (scan/pilih dari list unit available).

## 5. Selesai Trip — Pengembalian Barang

1. Staff buka halaman **Pengembalian** booking terkait.
2. Per item: input kondisi (`good` / `damaged` / `lost`), qty, catatan, dan `penalty_amount` jika rusak/hilang.
3. Sistem hitung: `refund_deposit = deposit_total − total_penalty` (minimal 0; jika penalty > deposit, sisa jadi payment `penalty` yang harus dibayar cash/transfer).
4. Buat payment `deposit_refund` (direction `out`) → staff serahkan uang/transfer balik.
5. Semua item selesai → booking `completed`, unit `damaged/lost` di-update kondisinya di `rental_units`.

## 6. Pembatalan & Refund

- **Oleh customer (via admin)**: kebijakan refund configurable sederhana v1 — H-7 refund 100% (minus biaya admin), H-3 refund 50%, < H-3 hangus. Simpan di settings: `refund_h7_pct`, `refund_h3_pct`.
- Refund dicatat sebagai payment `direction = out`, method bebas, proses manual oleh admin.
- **Oleh operator** (cuaca buruk, kapal rusak): jadwal `cancelled` → semua booking di jadwal itu ditawarkan **reschedule** (pindah `tour_schedule_id`) atau refund 100%.

## 7. Scheduler (Laravel Task Scheduling)

| Job | Jadwal | Aksi |
|-----|--------|------|
| `ExpirePendingBookings` | every 10 min | booking `pending` dengan `expired_at < now` → `expired`; payment pending terkait → `expired` |
| `ExpireQrisPayments` | every 5 min | payment duitku `pending` lewat `expired_at` → `expired` (customer bisa generate ulang) |
| `MarkSchedulesDone` | daily 23:00 | jadwal `trip_date < today` & status open/full → `done` |
| `SettlementReminder` (opsional v1) | daily 09:00 | tandai booking `dp_paid` yang mendekati deadline pelunasan untuk follow-up admin (list di dashboard) |

## 8. Pelunasan (Settlement)

- Booking DP wajib lunas maksimal `H − settlement_deadline_days`.
- Customer buka halaman **Cek Booking** (kode + no. HP) → tombol "Bayar Pelunasan" → pilih metode lagi (manual/QRIS).
- Lewat deadline & belum lunas → muncul di dashboard admin sebagai "Perlu Follow-up"; pembatalan tetap keputusan admin (tidak auto-cancel, karena DP sudah masuk).
