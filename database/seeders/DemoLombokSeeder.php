<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\BookingPaymentStatus;
use App\Enums\BookingStatus;
use App\Enums\FacilityType;
use App\Enums\PaymentDirection;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PaymentType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Models\BankAccount;
use App\Models\Booking;
use App\Models\BookingPassenger;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\RentalCategory;
use App\Models\RentalItem;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourFacility;
use App\Models\TourImage;
use App\Models\TourItinerary;
use App\Models\TourSchedule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DemoLombokSeeder extends Seeder
{
    /**
     * Pool foto Unsplash valid (beach/island/travel) untuk tour & rental.
     *
     * @var list<string>
     */
    private array $unsplashIds = [
        '1559827260-dc66d52bef19', '1518684079-3c830dcef090', '1573790387438-4da905039392',
        '1537956965359-7573183d1f57', '1544644181-1484b3fdfc62', '1516483638261-f4dbaf036963',
        '1505228395891-9a51e7e86bf6', '1540202404-a2f29016b523', '1530789253388-582c481c54b0',
        '1518509562904-e7ef99cdcc86', '1506905925346-21bda4d32df4', '1551918120-9739cb430c6d',
        '1604999565976-8913ad2ddb7c', '1558005530-a7958896ec60', '1507525428034-b723cf961d3e',
        '1519046904884-53103b34b206', '1471922694854-ff1b63b20054', '1502209524164-acea936639a2',
        '1455587734955-081b22074882', '1507699622108-4be3abd695ad', '1468413253725-0d5181091126',
        '1493558103817-58b2924bce98', '1535262412227-85541e910204', '1439066615861-d1af74d74000',
        '1473116763249-2faaef81ccda', '1582719508461-905c673771fd', '1552733407-5d5c46c3bb3b',
        '1528127269322-539801943592', '1505881502353-a1986add3762', '1559827291-72ee739d0d9a',
        '1521295121783-8a321d551ad2', '1535827841776-24afc1e255ac', '1547471080-7cc2caa01a7e',
        '1559825481-12a05cc00344',
    ];

    private int $imgCounter = 0;

    public function run(): void
    {
        $this->command->info('Seeding data demo Lombok (download gambar Unsplash + avatar DiceBear)...');

        $categories = $this->seedTourCategories();
        $tours = $this->seedTours($categories);
        $this->seedSchedules($tours);
        $this->seedUsers();
        $customers = $this->seedCustomers();
        $this->seedRentals();
        $this->seedBookings($customers);

        $this->command->info('Selesai. Data demo Lombok siap dicek.');
    }

    /**
     * Download gambar & simpan ke public disk. Fallback ke picsum bila gagal.
     */
    private function downloadImage(string $directory, string $url, string $ext = 'jpg'): ?string
    {
        $filename = Str::random(40).'.'.$ext;
        $path = $directory.'/'.$filename;

        try {
            $res = Http::timeout(20)->retry(2, 500)->get($url);
            if ($res->successful() && strlen($res->body()) > 1000) {
                Storage::disk('public')->put($path, $res->body());

                return $path;
            }
        } catch (\Throwable $e) {
            // jatuh ke fallback
        }

        try {
            $seed = Str::random(8);
            $fallback = Http::timeout(20)->get("https://picsum.photos/seed/{$seed}/1200/800");
            if ($fallback->successful()) {
                Storage::disk('public')->put($path, $fallback->body());

                return $path;
            }
        } catch (\Throwable $e) {
            // menyerah
        }

        return null;
    }

    /**
     * Foto by keyword (LoremFlickr — gambar Flickr ter-tag, cocok dengan judul barang).
     */
    private function loremFlickrUrl(string $keyword): string
    {
        $this->imgCounter++;

        return "https://loremflickr.com/600/450/{$keyword}?lock={$this->imgCounter}";
    }

    private function unsplashUrl(int $w = 1200): string
    {
        $id = $this->unsplashIds[$this->imgCounter % count($this->unsplashIds)];
        $this->imgCounter++;

        return "https://images.unsplash.com/photo-{$id}?w={$w}&q=80&fm=jpg&fit=crop";
    }

    /** @return array<string, TourCategory> */
    private function seedTourCategories(): array
    {
        $names = ['Open Trip', 'Private Trip', 'Snorkeling', 'Air Terjun', 'Pendakian', 'Pantai'];
        $out = [];
        foreach ($names as $name) {
            $out[$name] = TourCategory::firstOrCreate(
                ['slug' => Str::slug($name.' Lombok')],
                ['name' => $name.' Lombok', 'is_active' => true],
            );
        }

        return $out;
    }

    /**
     * @param  array<string, TourCategory>  $categories
     * @return list<Tour>
     */
    private function seedTours(array $categories): array
    {
        /** @var list<array{name:string,cat:string,price:int,type:PricingType,mp:string,dur:int}> $data */
        $data = [
            ['name' => 'Open Trip Gili Trawangan 1 Hari', 'cat' => 'Open Trip', 'price' => 275000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Bangsal', 'dur' => 9],
            ['name' => 'Open Trip Gili Air Santai', 'cat' => 'Open Trip', 'price' => 250000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Bangsal', 'dur' => 8],
            ['name' => 'Snorkeling 3 Gili Full Day', 'cat' => 'Snorkeling', 'price' => 300000, 'type' => PricingType::OpenTrip, 'mp' => 'Teluk Nare', 'dur' => 8],
            ['name' => 'Private Trip Pink Beach Lombok', 'cat' => 'Private Trip', 'price' => 1800000, 'type' => PricingType::PrivateTrip, 'mp' => 'Hotel Pickup Mataram', 'dur' => 10],
            ['name' => 'Air Terjun Tiu Kelep & Sendang Gile', 'cat' => 'Air Terjun', 'price' => 350000, 'type' => PricingType::OpenTrip, 'mp' => 'Senaru Lombok Utara', 'dur' => 7],
            ['name' => 'Sunset Bukit Merese & Tanjung Aan', 'cat' => 'Pantai', 'price' => 200000, 'type' => PricingType::OpenTrip, 'mp' => 'Kuta Mandalika', 'dur' => 5],
            ['name' => 'Pendakian Rinjani Sembalun 2H1M', 'cat' => 'Pendakian', 'price' => 1500000, 'type' => PricingType::OpenTrip, 'mp' => 'Basecamp Sembalun', 'dur' => 36],
            ['name' => 'Pantai Selong Belanak Surf', 'cat' => 'Pantai', 'price' => 225000, 'type' => PricingType::OpenTrip, 'mp' => 'Kuta Mandalika', 'dur' => 6],
            ['name' => 'Trip Pulau Kenawa & Gili Balu', 'cat' => 'Open Trip', 'price' => 450000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Poto Tano', 'dur' => 10],
            ['name' => 'Gili Nanggu Sekotong Private', 'cat' => 'Private Trip', 'price' => 1500000, 'type' => PricingType::PrivateTrip, 'mp' => 'Pelabuhan Tawun', 'dur' => 8],
            ['name' => 'Air Terjun Benang Kelambu', 'cat' => 'Air Terjun', 'price' => 275000, 'type' => PricingType::OpenTrip, 'mp' => 'Aik Berik Lombok Tengah', 'dur' => 6],
            ['name' => 'Pantai Pink Sekotong Eksplor', 'cat' => 'Pantai', 'price' => 320000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Tembowong', 'dur' => 9],
            ['name' => 'Malimbu Hill & Pantai Nipah', 'cat' => 'Pantai', 'price' => 180000, 'type' => PricingType::OpenTrip, 'mp' => 'Senggigi', 'dur' => 5],
            ['name' => 'Desa Adat Sade & Sukarara', 'cat' => 'Open Trip', 'price' => 175000, 'type' => PricingType::OpenTrip, 'mp' => 'Kota Mataram', 'dur' => 6],
            ['name' => 'Open Trip Gili Meno Honeymoon', 'cat' => 'Open Trip', 'price' => 290000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Bangsal', 'dur' => 8],
            ['name' => 'Snorkeling Gili Kondo Lombok Timur', 'cat' => 'Snorkeling', 'price' => 260000, 'type' => PricingType::OpenTrip, 'mp' => 'Pelabuhan Kayangan', 'dur' => 7],
            ['name' => 'Private Trip Sembalun Rinjani Village', 'cat' => 'Private Trip', 'price' => 1650000, 'type' => PricingType::PrivateTrip, 'mp' => 'Hotel Pickup Sembalun', 'dur' => 10],
            ['name' => 'Surf Trip Desert Point Bangko-Bangko', 'cat' => 'Pantai', 'price' => 400000, 'type' => PricingType::OpenTrip, 'mp' => 'Sekotong Barat', 'dur' => 8],
            ['name' => 'City Tour Mataram & Kuliner Sasak', 'cat' => 'Open Trip', 'price' => 150000, 'type' => PricingType::OpenTrip, 'mp' => 'Kota Mataram', 'dur' => 5],
            ['name' => 'Air Terjun Mangku Sakti Hidden Gem', 'cat' => 'Air Terjun', 'price' => 380000, 'type' => PricingType::OpenTrip, 'mp' => 'Sembalun Bumbung', 'dur' => 8],
        ];

        $facilitiesIncluded = ['Transport AC', 'Guide lokal', 'Tiket masuk', 'Makan siang', 'Air mineral', 'Dokumentasi', 'Alat snorkeling', 'Asuransi perjalanan'];
        $facilitiesExcluded = ['Pengeluaran pribadi', 'Tips guide', 'Tiket pesawat'];

        $tours = [];
        foreach ($data as $i => $d) {
            /** @var TourCategory $cat */
            $cat = $categories[$d['cat']];

            // Idempotent: lewati bila tour sudah ada (hindari re-download saat re-run).
            $existing = Tour::where('name', $d['name'])->first();
            if ($existing !== null) {
                $tours[] = $existing;

                continue;
            }

            $tour = Tour::create([
                'tour_category_id' => $cat->id,
                'name' => $d['name'],
                'slug' => Str::slug($d['name']).'-'.Str::random(4),
                'description' => "Nikmati pengalaman {$d['name']} di Lombok bersama Tripin. Paket lengkap dengan pemandu berpengalaman, spot foto terbaik, dan kenyamanan perjalanan. Cocok untuk liburan keluarga maupun rombongan. Pesona alam Lombok menanti Anda dengan laut biru jernih dan pasir putih memukau.",
                'pricing_type' => $d['type'],
                'price_per_pax' => $d['type'] === PricingType::OpenTrip ? $d['price'] : null,
                'price_private' => $d['type'] === PricingType::PrivateTrip ? $d['price'] : null,
                'min_pax' => $d['type'] === PricingType::PrivateTrip ? 2 : 1,
                'max_pax' => $d['type'] === PricingType::PrivateTrip ? 8 : 20,
                'duration_hours' => $d['dur'],
                'meeting_point' => $d['mp'],
                'meeting_point_url' => 'https://maps.google.com/?q='.urlencode($d['mp'].' Lombok'),
                'is_active' => true,
            ]);

            // 3 gambar per tour: 1 cover + 2 galeri
            for ($s = 0; $s < 3; $s++) {
                $path = $this->downloadImage('tours/'.$tour->id, $this->unsplashUrl());
                if ($path !== null) {
                    TourImage::create([
                        'tour_id' => $tour->id,
                        'path' => $path,
                        'is_cover' => $s === 0,
                        'sort_order' => $s,
                    ]);
                }
            }

            // Fasilitas
            foreach (array_slice($facilitiesIncluded, 0, random_int(4, 6)) as $f) {
                TourFacility::create(['tour_id' => $tour->id, 'name' => $f, 'type' => FacilityType::Included]);
            }
            foreach ($facilitiesExcluded as $f) {
                TourFacility::create(['tour_id' => $tour->id, 'name' => $f, 'type' => FacilityType::Excluded]);
            }

            // Itinerary
            $steps = [
                ['07.00', 'Penjemputan di meeting point'],
                ['08.30', 'Perjalanan menuju lokasi'],
                ['10.00', 'Eksplorasi & aktivitas utama'],
                ['12.30', 'Makan siang'],
                ['14.00', 'Spot foto & santai'],
                ['16.30', 'Perjalanan kembali'],
            ];
            foreach ($steps as $idx => [$time, $act]) {
                TourItinerary::create(['tour_id' => $tour->id, 'time' => $time, 'activity' => $act, 'sort_order' => $idx]);
            }

            $tours[] = $tour;
            $this->command->getOutput()->write('.');
        }
        $this->command->getOutput()->writeln(' tours OK');

        return $tours;
    }

    /** @param list<Tour> $tours */
    private function seedSchedules(array $tours): void
    {
        foreach ($tours as $tour) {
            for ($i = 0; $i < 4; $i++) {
                $date = now()->addDays(($i + 1) * 7 + random_int(0, 3))->format('Y-m-d');
                TourSchedule::firstOrCreate(
                    ['tour_id' => $tour->id, 'trip_date' => $date],
                    [
                        'quota' => $tour->max_pax,
                        'booked_pax' => 0,
                        'status' => ScheduleStatus::Open,
                    ],
                );
            }
        }
    }

    private function seedUsers(): void
    {
        $names = [
            'Budi Santoso', 'Siti Aminah', 'Wayan Sukarta', 'Dewi Lestari', 'Ahmad Fauzi',
            'Ni Made Ayu', 'Rizky Pratama', 'Putri Handayani', 'Eko Wibowo', 'Lalu Ardiansyah',
            'Baiq Nurul', 'Gede Pasek', 'Indah Permata', 'Hendra Gunawan', 'Maya Sari',
            'Komang Adi', 'Fitri Ramadhani', 'Yoga Saputra', 'Rina Wati', 'Dimas Prakoso',
        ];

        foreach ($names as $i => $name) {
            $avatarUrl = 'https://api.dicebear.com/9.x/avataaars/png?seed='.urlencode($name).'&size=200';
            $avatarPath = $this->downloadImage('avatars', $avatarUrl, 'png');

            User::firstOrCreate(
                ['email' => 'staff'.($i + 1).'@tripin.test'],
                [
                    'name' => $name,
                    'phone' => '08'.fake()->numerify('##########'),
                    'is_active' => true,
                    'avatar' => $avatarPath,
                    'email_verified_at' => now(),
                    'password' => bcrypt('password'),
                ],
            );
            $this->command->getOutput()->write('.');
        }
        $this->command->getOutput()->writeln(' users OK');
    }

    /** @return list<Customer> */
    private function seedCustomers(): array
    {
        $names = [
            'Andi Wijaya', 'Sri Wahyuni', 'Bagus Pranoto', 'Citra Dewi', 'Doni Kurniawan',
            'Erna Susanti', 'Fajar Nugroho', 'Gita Anjani', 'Hadi Suryanto', 'Intan Permatasari',
            'Joko Susilo', 'Kartika Sari', 'Lukman Hakim', 'Mega Wulandari', 'Nanda Pratiwi',
            'Oka Mahendra', 'Putra Ramadhan', 'Qori Amelia', 'Reza Fahlevi', 'Sinta Bella',
        ];

        $customers = [];
        foreach ($names as $i => $name) {
            $customers[] = Customer::firstOrCreate(
                ['email' => Str::slug($name, '.').'@gmail.com'],
                ['name' => $name, 'phone' => '08'.fake()->numerify('##########')],
            );
        }

        return $customers;
    }

    private function seedRentals(): void
    {
        $catSnorkel = RentalCategory::firstOrCreate(['slug' => 'alat-snorkeling'], ['name' => 'Alat Snorkeling', 'is_active' => true]);
        $catCamping = RentalCategory::firstOrCreate(['slug' => 'alat-camping'], ['name' => 'Alat Camping', 'is_active' => true]);

        /** @var list<array{name:string,cat:RentalCategory,price:int,dep:int,stock:int,kw:string}> $items */
        $items = [
            ['name' => 'Masker Snorkel Dewasa', 'cat' => $catSnorkel, 'price' => 25000, 'dep' => 50000, 'stock' => 40, 'kw' => 'snorkel,mask'],
            ['name' => 'Fin / Kaki Katak', 'cat' => $catSnorkel, 'price' => 30000, 'dep' => 60000, 'stock' => 35, 'kw' => 'diving,fins'],
            ['name' => 'Life Jacket Dewasa', 'cat' => $catSnorkel, 'price' => 20000, 'dep' => 75000, 'stock' => 50, 'kw' => 'life,jacket'],
            ['name' => 'Life Jacket Anak', 'cat' => $catSnorkel, 'price' => 15000, 'dep' => 50000, 'stock' => 30, 'kw' => 'life,vest'],
            ['name' => 'Snorkel Set Lengkap', 'cat' => $catSnorkel, 'price' => 50000, 'dep' => 100000, 'stock' => 25, 'kw' => 'snorkeling,gear'],
            ['name' => 'Underwater Camera', 'cat' => $catSnorkel, 'price' => 75000, 'dep' => 500000, 'stock' => 10, 'kw' => 'underwater,camera'],
            ['name' => 'Wetsuit Dewasa', 'cat' => $catSnorkel, 'price' => 60000, 'dep' => 150000, 'stock' => 15, 'kw' => 'wetsuit'],
            ['name' => 'Dry Bag 20L', 'cat' => $catSnorkel, 'price' => 20000, 'dep' => 40000, 'stock' => 30, 'kw' => 'dry,bag'],
            ['name' => 'Sepatu Karang', 'cat' => $catSnorkel, 'price' => 18000, 'dep' => 35000, 'stock' => 40, 'kw' => 'water,shoes'],
            ['name' => 'Pelampung Donat', 'cat' => $catSnorkel, 'price' => 25000, 'dep' => 50000, 'stock' => 20, 'kw' => 'swim,ring'],
            ['name' => 'Tenda Dome 4 Orang', 'cat' => $catCamping, 'price' => 80000, 'dep' => 200000, 'stock' => 20, 'kw' => 'tent,camping'],
            ['name' => 'Sleeping Bag', 'cat' => $catCamping, 'price' => 25000, 'dep' => 50000, 'stock' => 40, 'kw' => 'sleeping,bag'],
            ['name' => 'Matras Gulung', 'cat' => $catCamping, 'price' => 15000, 'dep' => 30000, 'stock' => 50, 'kw' => 'camping,mat'],
            ['name' => 'Carrier 60L', 'cat' => $catCamping, 'price' => 50000, 'dep' => 150000, 'stock' => 18, 'kw' => 'hiking,backpack'],
            ['name' => 'Kompor Portable', 'cat' => $catCamping, 'price' => 30000, 'dep' => 80000, 'stock' => 25, 'kw' => 'camping,stove'],
            ['name' => 'Nesting Cooking Set', 'cat' => $catCamping, 'price' => 25000, 'dep' => 60000, 'stock' => 22, 'kw' => 'camping,cookware'],
            ['name' => 'Headlamp LED', 'cat' => $catCamping, 'price' => 15000, 'dep' => 40000, 'stock' => 35, 'kw' => 'headlamp'],
            ['name' => 'Trekking Pole', 'cat' => $catCamping, 'price' => 20000, 'dep' => 50000, 'stock' => 28, 'kw' => 'trekking,pole'],
            ['name' => 'Jaket Gunung', 'cat' => $catCamping, 'price' => 35000, 'dep' => 100000, 'stock' => 24, 'kw' => 'outdoor,jacket'],
            ['name' => 'Hammock', 'cat' => $catCamping, 'price' => 20000, 'dep' => 45000, 'stock' => 30, 'kw' => 'hammock'],
        ];

        foreach ($items as $it) {
            $path = $this->downloadImage('rental-items', $this->loremFlickrUrl($it['kw']), 'jpg');
            RentalItem::firstOrCreate(
                ['name' => $it['name']],
                [
                    'rental_category_id' => $it['cat']->id,
                    'image_path' => $path,
                    'price_per_trip' => $it['price'],
                    'deposit_amount' => $it['dep'],
                    'stock_qty' => $it['stock'],
                    'track_units' => false,
                    'is_active' => true,
                ],
            );
            $this->command->getOutput()->write('.');
        }
        $this->command->getOutput()->writeln(' rentals OK');
    }

    /** @param list<Customer> $customers */
    private function seedBookings(array $customers): void
    {
        $schedules = TourSchedule::with('tour')->where('status', ScheduleStatus::Open)->inRandomOrder()->limit(20)->get();
        $bank = BankAccount::query()->where('is_active', true)->first();

        foreach ($schedules as $i => $schedule) {
            /** @var Tour $tour */
            $tour = $schedule->tour;
            $customer = $customers[$i % count($customers)];
            $pax = random_int(1, min(4, (int) $schedule->quota));
            $pricePerPax = $tour->pricing_type === PricingType::OpenTrip ? (int) $tour->price_per_pax : (int) $tour->price_private;
            $subtotal = $tour->pricing_type === PricingType::OpenTrip ? $pax * $pricePerPax : $pricePerPax;

            // Sebar status: ~40% confirmed/paid, 30% pending, 20% completed, 10% cancelled
            $roll = $i % 10;
            [$status, $payStatus, $bookPayStatus] = match (true) {
                $roll < 4 => [BookingStatus::Confirmed, PaymentStatus::Paid, BookingPaymentStatus::Paid],
                $roll < 7 => [BookingStatus::Pending, PaymentStatus::Pending, BookingPaymentStatus::Unpaid],
                $roll < 9 => [BookingStatus::Completed, PaymentStatus::Paid, BookingPaymentStatus::Paid],
                default => [BookingStatus::Cancelled, PaymentStatus::Expired, BookingPaymentStatus::Unpaid],
            };

            $code = 'BKG-'.now()->format('Ymd').'-'.str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT);
            if (Booking::where('code', $code)->exists()) {
                continue;
            }

            $booking = Booking::create([
                'code' => $code,
                'customer_id' => $customer->id,
                'tour_schedule_id' => $schedule->id,
                'pax_count' => $pax,
                'price_per_pax_snapshot' => $tour->pricing_type === PricingType::OpenTrip ? $pricePerPax : null,
                'price_private_snapshot' => $tour->pricing_type === PricingType::PrivateTrip ? $pricePerPax : null,
                'subtotal_tour' => $subtotal,
                'subtotal_rental' => 0,
                'deposit_total' => 0,
                'discount' => 0,
                'grand_total' => $subtotal,
                'dp_amount' => (int) round($subtotal * 0.3),
                'status' => $status,
                'payment_status' => $bookPayStatus,
                'expired_at' => now()->addHours(24),
                'checked_in_at' => $status === BookingStatus::Completed ? now()->subDays(2) : null,
                'completed_at' => $status === BookingStatus::Completed ? now()->subDays(2) : null,
                'cancelled_at' => $status === BookingStatus::Cancelled ? now()->subDay() : null,
                'cancel_reason' => $status === BookingStatus::Cancelled ? 'Dibatalkan pelanggan' : null,
                'created_by' => null,
            ]);

            // Penumpang
            for ($p = 0; $p < $pax; $p++) {
                BookingPassenger::create([
                    'booking_id' => $booking->id,
                    'name' => $p === 0 ? $customer->name : fake()->name(),
                    'phone' => $p === 0 ? $customer->phone : '08'.fake()->numerify('##########'),
                    'age' => random_int(18, 55),
                ]);
            }

            // Pembayaran untuk booking yang sudah bayar
            if (in_array($status, [BookingStatus::Confirmed, BookingStatus::Completed], true)) {
                Payment::create([
                    'code' => 'PAY-'.now()->format('Ymd').'-'.str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                    'booking_id' => $booking->id,
                    'type' => PaymentType::Full,
                    'method' => PaymentMethod::ManualTransfer,
                    'amount' => $subtotal,
                    'direction' => PaymentDirection::In,
                    'status' => PaymentStatus::Paid,
                    'bank_account_id' => $bank?->id,
                    'paid_at' => now()->subDays(random_int(1, 5)),
                    'verified_at' => now()->subDays(random_int(1, 5)),
                ]);
            }

            // Update kuota schedule
            if (in_array($status, [BookingStatus::Confirmed, BookingStatus::Completed, BookingStatus::Pending], true)) {
                $schedule->increment('booked_pax', $pax);
            }
            $this->command->getOutput()->write('.');
        }
        $this->command->getOutput()->writeln(' bookings OK');
    }
}
