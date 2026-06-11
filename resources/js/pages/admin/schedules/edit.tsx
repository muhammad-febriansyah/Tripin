import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DatePicker } from '@/components/date-picker';
import { Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/schedules';

interface ScheduleData {
    id: number;
    tour_name: string;
    trip_date: string;
    quota: number;
    booked_pax: number;
    status: string;
    note: string | null;
}

export default function ScheduleEdit({ schedule }: { schedule: ScheduleData }) {
    const form = useForm({
        trip_date: schedule.trip_date,
        quota: String(schedule.quota),
        status: schedule.status,
        note: schedule.note ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(schedule.id).url);
    };

    return (
        <>
            <Head title="Edit Jadwal Trip" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Jadwal Trip', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Jadwal Trip"
                description={`${schedule.tour_name} — ${schedule.booked_pax} pax sudah terisi.`}
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Tour">
                    <Input value={schedule.tour_name} disabled />
                </Field>

                <Field label="Tanggal Trip" required error={form.errors.trip_date}>
                    <DatePicker value={form.data.trip_date} onChange={(v) => form.setData('trip_date', v)} placeholder="Pilih tanggal" />
                </Field>

                <Field label="Kuota" required error={form.errors.quota} help={`Tidak boleh kurang dari ${schedule.booked_pax} (sudah terisi).`}>
                    <Input type="number" value={form.data.quota} onChange={(e) => form.setData('quota', e.target.value)} placeholder="20" error={!!form.errors.quota} />
                </Field>

                <Field label="Status" required error={form.errors.status}>
                    <Select value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                        <option value="open">Buka</option>
                        <option value="full">Penuh</option>
                        <option value="closed">Ditutup</option>
                        <option value="done">Selesai</option>
                        <option value="cancelled">Dibatalkan</option>
                    </Select>
                </Field>

                <Field label="Catatan" error={form.errors.note} help="Opsional">
                    <Input value={form.data.note} onChange={(e) => form.setData('note', e.target.value)} placeholder="Contoh: Trip spesial sunset" />
                </Field>

                <hr className="tp-divider" />
                <div style={{ display: 'flex', gap: 10 }}>
                    <Btn type="submit" variant="primary" icon="save" loading={form.processing}>
                        Simpan Perubahan
                    </Btn>
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Batal
                    </Btn>
                </div>
            </form>
        </>
    );
}
