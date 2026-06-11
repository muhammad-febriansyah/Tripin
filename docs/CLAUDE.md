# CLAUDE.md — TripBahari (Sistem Travel Tour + Rental)

> Project memory untuk Claude Code. Dokumen detail ada di folder `docs/`:
> `00-OVERVIEW.md`, `01-DATABASE.md`, `02-FLOWS.md`, `03-PAYMENT.md`, `04-MODULES.md`, `05-UI-CONVENTIONS.md`, `06-ROADMAP.md`. **Baca dokumen relevan sebelum mengerjakan task.**

## Proyek
Sistem booking tour pantai/pulau (open trip & private trip) + penyewaan barang per trip. Pembayaran manual transfer (verifikasi admin) + Duitku QRIS (`NQ`). Guest checkout (tanpa login customer), panel admin dengan role spatie (superadmin/admin/staff).

## Stack
Laravel 13 + React + Inertia + TypeScript + Tailwind v4. **Design system Tripin `.tp`** (light, Poppins, palette Mint Segar) di `resources/css/tripin.css` + `resources/js/components/tripin/` — komponen utama UI. shadcn/ui HANYA untuk primitif kompleks (Dialog/AlertDialog, Popover, Command, Calendar, Sonner). Wayfinder (bukan Ziggy). DataTable TanStack distyle `.tp`. Icon set `.tp` (lucide-style). date-fns locale `id`.

## Aturan WAJIB — jangan dilanggar
1. **Light mode only**, font **Poppins** saja. Tidak ada `dark:`.
2. Semua CRUD = **halaman Inertia terpisah** (index/create/edit/show). **Tanpa modal** untuk form. AlertDialog hanya untuk konfirmasi hapus.
3. Semua list pakai komponen **DataTable** reusable (TanStack) **distyle `.tp`**: server-side pagination, search debounce, sort, filter.
4. Form: Inertia `useForm`; **placeholder wajib di semua input** (contoh nyata); field pakai `.tp` **`<Field required>`** (tanda `*` merah otomatis); error di bawah field.
5. Validasi **server-side Bahasa Indonesia**: `APP_LOCALE=id`, `lang/id/validation.php`, FormRequest selalu isi `attributes()` berbahasa Indonesia.
6. Toast pakai **Sonner**; flash Laravel dibaca otomatis oleh listener di layout.
7. **Semua button (`.tp` `<Btn>`) wajib ada icon** dari `@/components/tripin/icon` (`plus`/`pencil`/`trash`/`save`/`arrowLeft`/`loader` saat processing).
8. Uang = **integer rupiah**, tampilkan via `formatRupiah()`. Tanggal `dd MMM yyyy`.
9. Eager loading **selalu dengan column selection**; `Model::preventLazyLoading()` aktif di non-produksi. Dilarang query di loop.
10. Logic bisnis di **Service** (`app/Services`), status diubah hanya lewat method Service (state machine di `docs/02-FLOWS.md`). Controller tipis.
11. Status = **PHP Enum** (`app/Enums`) dengan `label()` Indonesia + `color()`; FE mirror di `types/enums.ts`. Tidak ada `any` di TS.
12. Stok rental dihitung **per tanggal trip** via `RentalAvailabilityService::availableQty()` — jangan pernah cek `stock_qty` mentah.
13. Booking + kuota jadwal selalu dalam `DB::transaction` + `lockForUpdate()` pada `tour_schedules`.
14. Snapshot harga & deposit ke kolom `*_snapshot` saat booking dibuat; jangan join harga master untuk transaksi lama.
15. Callback Duitku: verifikasi signature, **idempotent**, balas 200 cepat. `merchantOrderId` = kode payment, bukan kode booking.
16. Nominal pembayaran dihitung di server; FE tidak pernah mengirim amount.

## Kode & Struktur
- FE: `pages/admin/{modul}/{index,create,edit,show}.tsx`, `pages/public/...`, komponen modul di subfolder `components/`.
- BE: `app/Services`, `app/Enums`, FormRequest per aksi, resource controller, route name `admin.*`.
- Kode transaksi: `BKG-YYYYMMDD-####`, `PAY-YYYYMMDD-####`.

## Perintah
```bash
composer dev          # serve + queue + vite (sesuaikan)
php artisan migrate:fresh --seed
php artisan schedule:work
npm run types         # tsc --noEmit
```
