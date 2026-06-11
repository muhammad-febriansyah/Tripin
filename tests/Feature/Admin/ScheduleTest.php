<?php

use App\Enums\ScheduleStatus;
use App\Models\Tour;
use App\Models\TourCategory;
use App\Models\TourSchedule;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Carbon;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);

    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole('admin');

    $this->staff = User::factory()->create(['email_verified_at' => now()]);
    $this->staff->assignRole('staff');

    $this->tour = Tour::factory()->create(['tour_category_id' => TourCategory::factory(), 'max_pax' => 20]);
});

it('menampilkan index jadwal (staff boleh lihat)', function () {
    TourSchedule::factory()->count(3)->create(['tour_id' => $this->tour->id]);

    actingAs($this->staff)
        ->get(route('admin.schedules.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/schedules/index')->has('schedules.data', 3));
});

it('menolak staff membuat jadwal', function () {
    actingAs($this->staff)->get(route('admin.schedules.create'))->assertForbidden();
});

it('menyimpan satu jadwal', function () {
    $date = Carbon::today()->addDays(5)->toDateString();

    actingAs($this->admin)
        ->post(route('admin.schedules.store'), [
            'tour_id' => $this->tour->id,
            'trip_date' => $date,
            'quota' => 20,
            'status' => 'open',
        ])
        ->assertRedirect(route('admin.schedules.index'))
        ->assertSessionHas('success');

    expect(TourSchedule::where('tour_id', $this->tour->id)->where('trip_date', $date)->exists())->toBeTrue();
});

it('menolak jadwal duplikat tour dan tanggal sama', function () {
    $date = Carbon::today()->addDays(5)->toDateString();
    TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'trip_date' => $date]);

    actingAs($this->admin)
        ->post(route('admin.schedules.store'), ['tour_id' => $this->tour->id, 'trip_date' => $date, 'quota' => 20, 'status' => 'open'])
        ->assertSessionHasErrors(['trip_date']);
});

it('bulk generate membuat jadwal sesuai hari yang dipilih', function () {
    $start = Carbon::today();
    $weekday = $start->dayOfWeek;

    actingAs($this->admin)
        ->post(route('admin.schedules.bulk'), [
            'tour_id' => $this->tour->id,
            'start_date' => $start->toDateString(),
            'end_date' => $start->copy()->addDays(13)->toDateString(),
            'weekdays' => [$weekday],
            'quota' => 15,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    // Rentang 14 hari, satu weekday → 2 tanggal (hari ini + 7 hari).
    expect(TourSchedule::where('tour_id', $this->tour->id)->count())->toBe(2);
});

it('bulk generate melewati jadwal yang sudah ada', function () {
    $start = Carbon::today();
    $weekday = $start->dayOfWeek;
    TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'trip_date' => $start->toDateString()]);

    actingAs($this->admin)
        ->post(route('admin.schedules.bulk'), [
            'tour_id' => $this->tour->id,
            'start_date' => $start->toDateString(),
            'end_date' => $start->copy()->addDays(13)->toDateString(),
            'weekdays' => [$weekday],
            'quota' => 15,
        ])
        ->assertRedirect(route('admin.schedules.index'));

    // Total tetap 2 (1 lama + 1 baru), tidak duplikat.
    expect(TourSchedule::where('tour_id', $this->tour->id)->count())->toBe(2);
});

it('mewajibkan minimal satu hari pada bulk generate', function () {
    actingAs($this->admin)
        ->post(route('admin.schedules.bulk'), [
            'tour_id' => $this->tour->id,
            'start_date' => Carbon::today()->toDateString(),
            'end_date' => Carbon::today()->addDays(7)->toDateString(),
            'weekdays' => [],
            'quota' => 15,
        ])
        ->assertSessionHasErrors(['weekdays']);
});

it('memperbarui jadwal', function () {
    $schedule = TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'quota' => 20, 'booked_pax' => 0]);

    actingAs($this->admin)
        ->put(route('admin.schedules.update', $schedule), [
            'trip_date' => $schedule->trip_date->toDateString(),
            'quota' => 25,
            'status' => 'closed',
        ])
        ->assertRedirect(route('admin.schedules.index'));

    expect($schedule->refresh()->quota)->toBe(25)->and($schedule->status)->toBe(ScheduleStatus::Closed);
});

it('menolak kuota kurang dari pax terisi', function () {
    $schedule = TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'quota' => 20, 'booked_pax' => 10]);

    actingAs($this->admin)
        ->put(route('admin.schedules.update', $schedule), [
            'trip_date' => $schedule->trip_date->toDateString(),
            'quota' => 5,
            'status' => 'open',
        ])
        ->assertSessionHasErrors(['quota']);
});

it('mencegah hapus jadwal yang sudah terisi', function () {
    $schedule = TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'booked_pax' => 3]);

    actingAs($this->admin)
        ->delete(route('admin.schedules.destroy', $schedule))
        ->assertSessionHas('error');

    expect(TourSchedule::find($schedule->id))->not->toBeNull();
});

it('menghapus jadwal kosong', function () {
    $schedule = TourSchedule::factory()->create(['tour_id' => $this->tour->id, 'booked_pax' => 0]);

    actingAs($this->admin)
        ->delete(route('admin.schedules.destroy', $schedule))
        ->assertRedirect(route('admin.schedules.index'));

    expect(TourSchedule::find($schedule->id))->toBeNull();
});
