# 05 — UI Conventions (WAJIB, berlaku semua halaman)

## 1. Tema & Design System (Tripin `.tp`)

- Font: **Poppins** (Google Fonts) — satu-satunya font.
- **Light mode only.** Tidak ada toggle theme, `<html>` tanpa class `dark`. Infrastruktur dark mode (use-appearance, appearance page) sudah dihapus.
- **Design system: Tripin `.tp`** (palette "Mint Segar") di:
  - `resources/css/tripin.css` — token & class scoped di `.tp` (`--primary #0FB07C`, `--deep`, `--accent`, `.tp-card`, `.tp-btn`, `.tp-badge`, `.tp-input`, dst).
  - `resources/js/components/tripin/` — komponen React: `Btn`, `Badge`, `Field`, `Input`, `Select`, `Textarea`, `Dropzone`, `Logo`, `Icon`, plus komponen publik (`TourCard`, `SecHead`, `Breadcrumb`).
  - **Root tiap layout dibungkus `className="tp"`** supaya token aktif.
- **Pakai komponen `.tp` dulu.** shadcn/ui hanya untuk primitif kompleks yang belum ada di `.tp`: **Dialog/AlertDialog, Popover, Command/Combobox, Calendar, Sonner**. Jangan duplikat komponen yang sudah ada di `.tp` (Button/Input/Badge/Card/Select). Jika pakai shadcn, bungkus tetap di dalam `.tp` agar font/warna konsisten.
- Icons: set **`Icon` dari `@/components/tripin/icon`** (stroke lucide-style, `name=` string). **Setiap button wajib ada icon** (`plus` tambah, `pencil` edit, `trash` hapus, `save` simpan, `arrowLeft` kembali, `search`, `eye`, `loader` saat processing).

## 2. DataTable (semua halaman list)

- **DataTable reusable berbasis TanStack Table** (`components/data-table/`), **distyle pakai `.tp`** (wrapper `.tp-card`, header `muted`, baris border `--border`, hover `--primary-faint`). Bukan style shadcn default.
- Fitur wajib: server-side pagination, search (debounce 400ms), sorting kolom, filter dropdown sesuai konteks (status, kategori, date range), kolom aksi paling kanan (`IconBtn` `.tp` ghost: `eye`/`pencil`/`trash`).
- Empty state: `Icon` + teks "Belum ada data" + `Btn` tambah (jika user berhak).
- Loading: skeleton rows (bg `--primary-faint`/abu pulse), bukan spinner fullscreen.
- Format kolom: tanggal `dd MMM yyyy` (date-fns locale `id`), uang `Rp 1.250.000` via `formatRupiah()`, status pakai **`Badge` `.tp`** (`tp-badge--{variant}`) dengan mapping satu file `lib/status.ts` → varian `.tp`.

## 3. Form

- Form handling: Inertia `useForm`. Validasi utama **server-side** via FormRequest.
- **Placeholder wajib di semua input** — contoh nyata, bukan mengulang label. (`placeholder="Contoh: Snorkel Set Dewasa"`, `placeholder="08123456789"`).
- Field dibungkus komponen **`.tp` `<Field label required error help>`**: label + tanda **`*` merah** otomatis, error tampil di bawah field, input error diberi border merah (`error` prop → `tp-input--err`).
- Input/Select/Textarea pakai **`.tp`** (`<Input>`, `<Select>`, `<Textarea>`). Tombol submit: **`<Btn loading>`** → `processing` disabled + spinner (`Icon` `loader` `tp-spin`).
- Select relasi (tour, kategori, dst) pakai `.tp` `<Select>` dengan data dari props; combobox/search kompleks boleh shadcn **Command** (dibungkus `.tp`). Bukan fetch client-side terpisah.
- Tanggal: `.tp` `<Input type="date">` untuk kasus sederhana; untuk kalender kaya pakai shadcn **Calendar + Popover** (locale `id`) di dalam wrapper `.tp`.
- Upload file: **`.tp` `<Dropzone>`** + preview, validasi tipe & ukuran di server.

## 4. Validasi Bahasa Indonesia

- Publish & pakai `lang/id/validation.php` (paket `laravel-lang/lang`), set `APP_LOCALE=id`.
- Semua FormRequest mengisi `attributes()` dengan nama field berbahasa Indonesia, contoh:

```php
public function attributes(): array
{
    return [
        'name' => 'nama barang',
        'price_per_trip' => 'harga sewa',
        'trip_date' => 'tanggal trip',
    ];
}
```

- Pesan custom untuk aturan bisnis: `"qty melebihi stok tersedia untuk tanggal tersebut"`, `"kuota jadwal tidak mencukupi"`.

## 5. Notifikasi

- **Sonner** untuk semua toast. Sukses: `toast.success('Barang rental berhasil ditambahkan')`. Gagal: `toast.error(...)`.
- Flash message dari Laravel (`session()->flash('success', ...)`) dibaca via shared props Inertia dan ditampilkan otomatis lewat satu listener di layout — tidak perlu memanggil toast manual di tiap halaman setelah redirect.
- Konfirmasi hapus/aksi destruktif: shadcn **AlertDialog** (dibungkus `.tp`; ini bukan modal CRUD, diperbolehkan).

## 6. Layout & Navigasi

- **`AdminLayout` Tripin** (`layouts/admin-layout.tsx`): sidebar deep `--deep` collapsible (toggle ☰, nav scroll internal), header sticky berisi search + pill tanggal/trip + dropdown notifikasi + dropdown user (Profil/Pengaturan/Keluar). Badge counter merah di menu "Verifikasi Pembayaran" untuk jumlah `waiting_verification`.
- **Breadcrumb otomatis** di tiap page admin (di `<main>`, diturunkan dari path + navGroups).
- Setiap halaman: heading judul + deskripsi singkat. Tombol aksi utama di kanan heading.
- Halaman Create/Edit: form dalam `.tp-card` maksimal lebar `max-w-3xl`, tombol Simpan (`Btn primary`) + Batal (`Btn outline` ke index).
- **`PublicLayout`** (`layouts/public-layout.tsx`): navbar glass + footer deep Tripin, terpisah dari admin.

## 7. Konvensi Kode FE

- TypeScript ketat: semua props halaman punya interface (`types/index.d.ts` per domain: `Tour`, `Booking`, `Payment`...).
- Struktur: `pages/admin/{modul}/{index,create,edit,show}.tsx`, komponen spesifik modul di `pages/admin/{modul}/components/`.
- Tidak ada `any`. Enum status FE mirror dari PHP Enum (satu sumber di `types/enums.ts`).
- Route via **Wayfinder**: `import { index } from '@/routes/admin/bookings'`.

## 8. Konvensi Kode BE

- `Model::preventLazyLoading(! app()->isProduction())`.
- Eager loading selalu dengan **column selection**: `Booking::with(['customer:id,name,phone', 'tourSchedule:id,tour_id,trip_date', 'tourSchedule.tour:id,name'])`.
- Logic bisnis di Service (`app/Services`), Controller hanya orkestrasi + response Inertia.
- PHP Enum untuk semua status (`app/Enums`), dengan method `label(): string` (label Bahasa Indonesia) dan `color(): string` (untuk Badge FE, dikirim via resource/props).
