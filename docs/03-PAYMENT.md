# 03 — Payment (Manual Transfer + Duitku QRIS)

## 1. Skema Tagihan

Setiap booking punya 1–2 tagihan utama:

| Skema | Payment yang dibuat |
|-------|---------------------|
| Bayar lunas | 1 payment `type = full`, amount = `grand_total` |
| Bayar DP | payment `type = dp` (amount = `dp_amount`), lalu payment `type = settlement` (amount = sisa) dibuat saat customer mulai pelunasan |

`payment_status` booking diturunkan dari payments yang `paid`:
- total paid = 0 → `unpaid`
- total paid ≥ dp_amount tapi < grand_total → `dp_paid`
- total paid ≥ grand_total → `paid`

> Deposit barang ikut dalam `grand_total` (dibayar di muka), dikembalikan via payment `deposit_refund` saat barang kembali. Alternatif deposit cash di lokasi **tidak dipakai** di v1 supaya flow seragam.

## 2. Manual Transfer

```
Customer pilih "Transfer Bank"
→ payment dibuat status pending, tampilkan list bank_accounts aktif + nominal + kode booking
→ Customer transfer, lalu upload bukti (jpg/png/pdf, max 2MB) di halaman Cek Booking
→ status payment → waiting_verification
→ Admin buka modul Verifikasi Pembayaran → lihat bukti → Terima / Tolak
   ├─ Terima: status paid, paid_at = now, verified_by/at terisi → BookingService re-evaluate payment_status & confirm booking
   └─ Tolak: status rejected + rejected_reason → customer bisa upload ulang (payment baru status pending)
```

Aturan:
- `expired_at` payment manual = `expired_at` booking (selama booking belum expired, masih boleh upload).
- Upload bukti memakai form publik tanpa login: akses via kode booking + no. HP (verifikasi kecocokan keduanya).
- Notifikasi Sonner di sisi admin tidak cukup — tampilkan **badge counter** jumlah `waiting_verification` di sidebar.

## 3. Duitku QRIS (method `NQ`)

### Create Invoice
- Endpoint: `POST {DUITKU_BASE_URL}/webapi/api/merchant/v2/inquiry`
- `merchantOrderId` = `payments.code` (unique) — **bukan** kode booking, karena 1 booking bisa >1 payment.
- `paymentAmount` = amount, `paymentMethod` = `NQ`, `expiryPeriod` dari settings (default 60 menit).
- Signature inquiry: `md5(merchantCode + merchantOrderId + paymentAmount + apiKey)`.
- Simpan `duitku_reference`, `qris_string`/`paymentUrl`, `expired_at`.
- FE render QR dari `qris_string` (lib `qrcode.react`) + countdown + tombol "Cek Status".

### Callback
- Route: `POST /api/payments/duitku/callback` — **exclude CSRF**, throttle longgar.
- Validasi signature callback: `md5(merchantCode + amount + merchantOrderId + apiKey)`; mismatch → 400 + log.
- **Idempotent**: jika payment sudah `paid`, balas 200 tanpa proses ulang.
- `resultCode = 00` → tandai paid → `BookingService::onPaymentPaid()` (confirm booking bila memenuhi).
- Selalu balas 200 cepat; proses berat (jika ada) lempar ke queue.

### Return URL & Polling
- `returnUrl` → halaman Cek Booking.
- Karena callback bisa delay, sediakan endpoint `GET /bookings/{code}/payments/{payCode}/status` untuk polling FE tiap 5 detik selama QR tampil. Status final tetap dari callback / transaction check API Duitku (`/webapi/api/merchant/transactionStatus`), bukan klaim FE.

### Konfigurasi (.env)
```
DUITKU_MERCHANT_CODE=
DUITKU_API_KEY=
DUITKU_BASE_URL=https://sandbox.duitku.com   # produksi: https://passport.duitku.com
DUITKU_EXPIRY_MINUTES=60
DUITKU_CALLBACK_URL=${APP_URL}/api/payments/duitku/callback
```

Implement sebagai `DuitkuService` (create, checkStatus, verifySignature) — pola yang sama dengan integrasi Duitku di proyek photobooth/PMB.

## 4. Cash (hanya admin/staff)

- Dipakai saat pelunasan di lokasi hari H atau booking walk-in yang dibuat admin.
- Payment dibuat langsung `paid`, `verified_by` = user yang input.

## 5. Denda & Refund Deposit

| Kasus | Payment |
|-------|---------|
| Barang kembali baik | `deposit_refund`, direction `out`, amount = deposit item terkait |
| Rusak/hilang, penalty ≤ deposit | `deposit_refund` out sebesar `deposit − penalty` (jika > 0) |
| Penalty > deposit | `penalty`, direction `in`, amount = kekurangan, method cash/manual |

## 6. Matriks Status Payment

| Status | Manual | Duitku | Cash |
|--------|--------|--------|------|
| pending | menunggu upload bukti | QR aktif menunggu scan | — |
| waiting_verification | bukti terupload | — | — |
| paid | diverifikasi admin | callback 00 | langsung |
| rejected | bukti ditolak | — | — |
| expired | booking expired | QR kadaluarsa | — |
| failed | — | callback gagal | — |

## 7. Keamanan

- Semua perhitungan nominal di server; FE tidak pernah mengirim amount.
- File bukti disimpan di `storage/app/public/payment-proofs/{booking_code}/`, nama file di-hash.
- Halaman publik Cek Booking: rate limit 10 req/menit per IP, dan wajib pasangan kode booking + no. HP yang cocok.
