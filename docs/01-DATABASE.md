# 01 — Database Schema

> Konvensi global: semua tabel punya `id` (bigint auto increment), `created_at`, `updated_at`. Soft delete (`deleted_at`) hanya di tabel yang ditandai. Uang = **unsignedBigInteger rupiah**. Enum disimpan sebagai string + cast PHP Enum.

## Kelompok Tabel

1. **Auth & master** — users, roles/permissions (spatie), settings, bank_accounts
2. **Tour** — tour_categories, tours, tour_images, tour_facilities, tour_itineraries, tour_schedules
3. **Rental** — rental_categories, rental_items, rental_units
4. **Booking** — customers, bookings, booking_passengers, booking_rental_items, rental_returns
5. **Payment** — payments
6. **Log** — activity_logs

---

## 1. Auth & Master

### users
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| name | string | |
| email | string unique | |
| password | string | |
| phone | string nullable | |
| is_active | boolean default true | |

Role via spatie: `superadmin`, `admin`, `staff`.

### settings (key-value)
| Kolom | Tipe |
|-------|------|
| key | string unique |
| value | text |

Key wajib: `dp_percentage` (default 30), `settlement_deadline_days` (pelunasan maksimal H-berapa, default 3), `booking_expiry_hours` (booking pending kadaluarsa, default 24), `company_name`, `company_phone`, `company_address`.

### bank_accounts (untuk manual transfer)
| Kolom | Tipe |
|-------|------|
| bank_name | string (BCA, BRI, Mandiri...) |
| account_number | string |
| account_holder | string |
| is_active | boolean default true |

---

## 2. Tour

### tour_categories
`name`, `slug` unique, `is_active`.

### tours (soft delete)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| tour_category_id | FK | |
| name | string | |
| slug | string unique | |
| description | text | |
| pricing_type | enum: `open_trip`, `private_trip` | |
| price_per_pax | bigint nullable | wajib jika open_trip |
| price_private | bigint nullable | harga flat per grup, wajib jika private_trip |
| min_pax | smallint | |
| max_pax | smallint | kuota default jadwal (open) / kapasitas kapal (private) |
| duration_hours | smallint | |
| meeting_point | string | |
| meeting_point_url | string nullable | link Google Maps |
| is_active | boolean | |

### tour_images
`tour_id` FK, `path`, `is_cover` boolean, `sort_order` smallint.

### tour_facilities
`tour_id` FK, `name` (mis. "Kapal PP", "Makan siang", "Dokumentasi drone"), `type` enum: `included`, `excluded`.

### tour_itineraries
`tour_id` FK, `time` (string "08:00"), `activity` string, `sort_order`.

### tour_schedules
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| tour_id | FK | |
| trip_date | date | index bersama tour_id (unique: tour_id + trip_date) |
| quota | smallint | copy dari max_pax, bisa di-override per jadwal |
| booked_pax | smallint default 0 | denormalized counter, update via Service dalam transaction |
| status | enum: `open`, `full`, `closed`, `done`, `cancelled` | |
| note | string nullable | |

> Private trip: 1 booking confirmed → status jadwal langsung `full`.

---

## 3. Rental

### rental_categories
`name`, `slug` unique, `is_active`.

### rental_items (soft delete)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| rental_category_id | FK | |
| name | string | mis. "Snorkel Set Dewasa", "GoPro Hero 12" |
| image_path | string nullable | |
| price_per_trip | bigint | harga sewa per trip (bukan per jam) |
| deposit_amount | bigint default 0 | 0 = tanpa deposit |
| stock_qty | smallint | total unit dimiliki |
| track_units | boolean default false | true = wajib pilih unit spesifik saat serah terima |
| is_active | boolean | |

### rental_units (hanya untuk item `track_units = true`, mis. GoPro)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| rental_item_id | FK | |
| unit_code | string unique | mis. "GP12-001" |
| condition | enum: `good`, `damaged`, `lost`, `maintenance` | |
| is_active | boolean | |

---

## 4. Booking

### customers
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| name | string | |
| phone | string index | identitas utama guest (format 08xx, dinormalisasi) |
| email | string nullable | |

> Dedup by phone: kalau phone sudah ada, pakai record lama dan update nama.

### bookings (soft delete)
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| code | string unique | `BKG-YYYYMMDD-####` |
| customer_id | FK | |
| tour_schedule_id | FK | |
| pax_count | smallint | |
| price_per_pax_snapshot | bigint nullable | snapshot saat booking (open trip) |
| price_private_snapshot | bigint nullable | snapshot (private trip) |
| subtotal_tour | bigint | |
| subtotal_rental | bigint | |
| deposit_total | bigint | total deposit barang sewa |
| discount | bigint default 0 | |
| grand_total | bigint | subtotal_tour + subtotal_rental + deposit_total − discount |
| dp_amount | bigint | dihitung dari dp_percentage saat booking dibuat |
| status | enum, lihat bawah | index |
| payment_status | enum: `unpaid`, `dp_paid`, `paid`, `refunded` | index |
| expired_at | timestamp nullable | pending lebih dari ini → auto cancel |
| checked_in_at | timestamp nullable | |
| completed_at | timestamp nullable | |
| cancelled_at / cancel_reason | timestamp / string nullable | |
| note | text nullable | |
| created_by | FK users nullable | null = booking publik, terisi = dibuat admin |

**Enum status booking:** `pending` → `confirmed` (DP/lunas terverifikasi) → `checked_in` → `completed`; bisa ke `cancelled` dari pending/confirmed; `expired` dari pending.

### booking_passengers
`booking_id` FK, `name`, `phone` nullable, `age` smallint nullable. Penumpang pertama = data customer.

### booking_rental_items
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| booking_id | FK | |
| rental_item_id | FK | |
| qty | smallint | |
| price_snapshot | bigint | harga per unit saat booking |
| deposit_snapshot | bigint | deposit per unit saat booking |
| status | enum: `reserved`, `handed_over`, `returned`, `damaged`, `lost` | |
| handed_over_at / handed_over_by | timestamp / FK users nullable | |

> Unique: `booking_id + rental_item_id`.

### booking_rental_units (pivot, hanya item track_units)
`booking_rental_item_id` FK, `rental_unit_id` FK — unit mana yang diserahkan, diisi saat serah terima.

### rental_returns
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| booking_rental_item_id | FK | |
| returned_qty | smallint | |
| condition | enum: `good`, `damaged`, `lost` | |
| penalty_amount | bigint default 0 | denda kerusakan/kehilangan |
| note | string nullable | |
| processed_by | FK users | |

---

## 5. Payment

### payments
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| code | string unique | `PAY-YYYYMMDD-####` |
| booking_id | FK | |
| type | enum: `dp`, `settlement`, `full`, `penalty`, `deposit_refund` | |
| method | enum: `manual_transfer`, `duitku_qris`, `cash` | |
| amount | bigint | deposit_refund & refund dicatat positif, arah dibedakan `direction` |
| direction | enum: `in`, `out` | out = refund deposit / refund cancel |
| status | enum: `pending`, `waiting_verification`, `paid`, `failed`, `expired`, `rejected` | index |
| bank_account_id | FK nullable | tujuan transfer manual |
| proof_path | string nullable | bukti transfer manual |
| duitku_reference | string nullable index | |
| duitku_merchant_order_id | string nullable unique | |
| qris_string / qris_url | text nullable | |
| paid_at | timestamp nullable | |
| expired_at | timestamp nullable | masa berlaku QRIS / batas upload bukti |
| verified_by / verified_at | FK users / timestamp nullable | manual transfer |
| rejected_reason | string nullable | |

---

## 6. Log

### activity_logs
`user_id` FK nullable, `action` string, `subject_type`, `subject_id`, `description`, `ip_address`. (Boleh pakai `spatie/laravel-activitylog`.)

---

## Index & Constraint Penting

- `tour_schedules`: unique `(tour_id, trip_date)`
- `bookings`: index `(tour_schedule_id, status)` — dipakai cek kuota & stok rental
- `booking_rental_items`: index `(rental_item_id, status)`
- `payments`: index `(booking_id, status)`
- Semua perubahan `booked_pax` & pembuatan booking dibungkus `DB::transaction` + `lockForUpdate()` pada `tour_schedules` (cegah race kuota).

## Query Availability Rental (acuan implementasi)

Stok tersedia item X pada tanggal D:

```
tersedia = rental_items.stock_qty
         − SUM(booking_rental_items.qty)
           WHERE rental_item_id = X
           AND status IN (reserved, handed_over)
           AND booking.status IN (pending, confirmed, checked_in)
           AND booking.tour_schedule.trip_date = D
```

Implement sebagai method `RentalAvailabilityService::availableQty(int $itemId, Carbon $date): int` dan dipakai di validasi FormRequest booking + ditampilkan real-time di halaman booking publik.
