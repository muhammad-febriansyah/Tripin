<?php

namespace Database\Seeders;

use App\Enums\FacilityType;
use App\Enums\PricingType;
use App\Enums\ScheduleStatus;
use App\Enums\UnitCondition;
use App\Models\BankAccount;
use App\Models\RentalCategory;
use App\Models\RentalItem;
use App\Models\RentalUnit;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourSchedule;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedBankAccounts();
        $this->seedTours();
        $this->seedRentals();
    }

    protected function seedBankAccounts(): void
    {
        BankAccount::query()->firstOrCreate(
            ['account_number' => '1234567890'],
            ['bank_name' => 'BCA', 'account_holder' => 'PT Tripin Wisata Bahari', 'is_active' => true],
        );
        BankAccount::query()->firstOrCreate(
            ['account_number' => '0987654321'],
            ['bank_name' => 'Mandiri', 'account_holder' => 'PT Tripin Wisata Bahari', 'is_active' => true],
        );
    }

    protected function seedTours(): void
    {
        $pantai = TourCategory::query()->firstOrCreate(['slug' => 'pantai'], ['name' => 'Pantai', 'is_active' => true]);
        $pulau = TourCategory::query()->firstOrCreate(['slug' => 'pulau'], ['name' => 'Pulau', 'is_active' => true]);

        $openTrip = Tour::query()->firstOrCreate(
            ['slug' => 'open-trip-pulau-pahawang'],
            [
                'tour_category_id' => $pulau->id,
                'name' => 'Open Trip Pulau Pahawang',
                'description' => 'Open trip seharian menyusuri Pulau Pahawang Besar & Kecil, snorkeling di taman nugget, dan singgah di pasir timbul.',
                'pricing_type' => PricingType::OpenTrip,
                'price_per_pax' => 250_000,
                'min_pax' => 1,
                'max_pax' => 20,
                'duration_hours' => 10,
                'meeting_point' => 'Dermaga Ketapang, Lampung',
                'meeting_point_url' => 'https://maps.google.com/?q=-5.59,105.45',
                'is_active' => true,
            ],
        );

        $privateTrip = Tour::query()->firstOrCreate(
            ['slug' => 'private-trip-gili-nanggu'],
            [
                'tour_category_id' => $pantai->id,
                'name' => 'Private Trip Gili Nanggu',
                'description' => 'Private trip eksklusif satu kapal untuk grup Anda menjelajah Gili Nanggu, Gili Sudak, dan Gili Kedis.',
                'pricing_type' => PricingType::PrivateTrip,
                'price_private' => 3_500_000,
                'min_pax' => 1,
                'max_pax' => 12,
                'duration_hours' => 8,
                'meeting_point' => 'Pelabuhan Tawun, Lombok',
                'meeting_point_url' => 'https://maps.google.com/?q=-8.72,116.05',
                'is_active' => true,
            ],
        );

        foreach ([$openTrip, $privateTrip] as $tour) {
            if ($tour->facilities()->doesntExist()) {
                $tour->facilities()->createMany([
                    ['name' => 'Kapal PP', 'type' => FacilityType::Included],
                    ['name' => 'Makan siang', 'type' => FacilityType::Included],
                    ['name' => 'Dokumentasi drone', 'type' => FacilityType::Included],
                    ['name' => 'Tiket masuk wisata', 'type' => FacilityType::Included],
                    ['name' => 'Transportasi ke meeting point', 'type' => FacilityType::Excluded],
                    ['name' => 'Pengeluaran pribadi', 'type' => FacilityType::Excluded],
                ]);
            }

            if ($tour->itineraries()->doesntExist()) {
                $tour->itineraries()->createMany([
                    ['time' => '07:00', 'activity' => 'Kumpul di meeting point & briefing', 'sort_order' => 1],
                    ['time' => '08:00', 'activity' => 'Berangkat dengan kapal', 'sort_order' => 2],
                    ['time' => '10:00', 'activity' => 'Snorkeling spot pertama', 'sort_order' => 3],
                    ['time' => '12:00', 'activity' => 'Makan siang di pulau', 'sort_order' => 4],
                    ['time' => '15:00', 'activity' => 'Kembali ke dermaga', 'sort_order' => 5],
                ]);
            }
        }

        // Jadwal open trip: 5 tanggal mendatang.
        for ($i = 1; $i <= 5; $i++) {
            $date = Carbon::today()->addDays($i * 3);
            TourSchedule::query()->firstOrCreate(
                ['tour_id' => $openTrip->id, 'trip_date' => $date->toDateString()],
                ['quota' => $openTrip->max_pax, 'booked_pax' => 0, 'status' => ScheduleStatus::Open],
            );
        }
    }

    protected function seedRentals(): void
    {
        $gear = RentalCategory::query()->firstOrCreate(['slug' => 'snorkeling-gear'], ['name' => 'Snorkeling Gear', 'is_active' => true]);
        $kamera = RentalCategory::query()->firstOrCreate(['slug' => 'kamera'], ['name' => 'Kamera & Aksesori', 'is_active' => true]);

        RentalItem::query()->firstOrCreate(
            ['name' => 'Snorkel Set Dewasa'],
            ['rental_category_id' => $gear->id, 'price_per_trip' => 35_000, 'deposit_amount' => 50_000, 'stock_qty' => 25, 'track_units' => false, 'is_active' => true],
        );
        RentalItem::query()->firstOrCreate(
            ['name' => 'Life Jacket'],
            ['rental_category_id' => $gear->id, 'price_per_trip' => 20_000, 'deposit_amount' => 0, 'stock_qty' => 30, 'track_units' => false, 'is_active' => true],
        );

        $gopro = RentalItem::query()->firstOrCreate(
            ['name' => 'GoPro Hero 12'],
            ['rental_category_id' => $kamera->id, 'price_per_trip' => 150_000, 'deposit_amount' => 500_000, 'stock_qty' => 5, 'track_units' => true, 'is_active' => true],
        );

        if ($gopro->units()->doesntExist()) {
            for ($i = 1; $i <= $gopro->stock_qty; $i++) {
                RentalUnit::query()->create([
                    'rental_item_id' => $gopro->id,
                    'unit_code' => 'GP12-'.str_pad((string) $i, 3, '0', STR_PAD_LEFT),
                    'condition' => UnitCondition::Good,
                    'is_active' => true,
                ]);
            }
        }
    }
}
