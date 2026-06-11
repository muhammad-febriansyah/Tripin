import { Head, useForm } from '@inertiajs/react';
import * as React from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DatePicker } from '@/components/date-picker';
import {
    Btn,
    Field,
    Input,
    SearchSelect,
    Select,
} from '@/components/tripin/ui';
import { bulk, index, store } from '@/routes/admin/schedules';

interface Tour {
    id: number;
    name: string;
    max_pax: number;
}

const WEEKDAYS = [
    { value: 1, label: 'Sen' },
    { value: 2, label: 'Sel' },
    { value: 3, label: 'Rab' },
    { value: 4, label: 'Kam' },
    { value: 5, label: 'Jum' },
    { value: 6, label: 'Sab' },
    { value: 0, label: 'Min' },
];

export default function ScheduleCreate({ tours }: { tours: Tour[] }) {
    const [mode, setMode] = React.useState<'single' | 'bulk'>('single');

    const single = useForm({
        tour_id: '',
        trip_date: '',
        quota: '',
        status: 'open',
        note: '',
    });
    const bulkForm = useForm<{
        tour_id: string;
        start_date: string;
        end_date: string;
        weekdays: number[];
        quota: string;
    }>({
        tour_id: '',
        start_date: '',
        end_date: '',
        weekdays: [],
        quota: '',
    });

    const quotaFor = (tourId: string) => {
        const tour = tours.find((t) => String(t.id) === tourId);

        return tour ? String(tour.max_pax) : '';
    };

    const toggleWeekday = (value: number) => {
        const set = new Set(bulkForm.data.weekdays);

        if (set.has(value)) {
            set.delete(value);
        } else {
            set.add(value);
        }

        bulkForm.setData('weekdays', Array.from(set));
    };

    return (
        <>
            <Head title="Tambah Jadwal Trip" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Jadwal Trip', href: index().url },
                    { title: 'Tambah' },
                ]}
                title="Tambah Jadwal Trip"
                description="Buat satu jadwal, atau bulk generate banyak tanggal sekaligus."
            />

            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                <Btn
                    variant={mode === 'single' ? 'primary' : 'outline'}
                    icon="calendarPlus"
                    onClick={() => setMode('single')}
                >
                    Satu Jadwal
                </Btn>
                <Btn
                    variant={mode === 'bulk' ? 'primary' : 'outline'}
                    icon="calendarDays"
                    onClick={() => setMode('bulk')}
                >
                    Bulk Generate
                </Btn>
            </div>

            {mode === 'single' ? (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        single.post(store().url);
                    }}
                    className="tp-card"
                    style={{
                        padding: 24,
                        maxWidth: 720,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 18,
                    }}
                >
                    <Field label="Tour" required error={single.errors.tour_id}>
                        <SearchSelect
                            value={single.data.tour_id}
                            placeholder="Pilih tour"
                            searchPlaceholder="Cari tour..."
                            error={!!single.errors.tour_id}
                            options={tours.map((t) => ({
                                value: String(t.id),
                                label: t.name,
                            }))}
                            onChange={(v) => {
                                single.setData('tour_id', v);
                                single.setData('quota', quotaFor(v));
                            }}
                        />
                    </Field>

                    <Field
                        label="Tanggal Trip"
                        required
                        error={single.errors.trip_date}
                    >
                        <DatePicker
                            value={single.data.trip_date}
                            onChange={(v) => single.setData('trip_date', v)}
                            fromDate={new Date()}
                            placeholder="Pilih tanggal trip"
                        />
                    </Field>

                    <Field label="Kuota" required error={single.errors.quota}>
                        <Input
                            type="number"
                            value={single.data.quota}
                            onChange={(e) =>
                                single.setData('quota', e.target.value)
                            }
                            placeholder="20"
                            error={!!single.errors.quota}
                        />
                    </Field>

                    <Field label="Status" required error={single.errors.status}>
                        <Select
                            value={single.data.status}
                            onChange={(e) =>
                                single.setData('status', e.target.value)
                            }
                        >
                            <option value="open">Buka</option>
                            <option value="closed">Ditutup</option>
                        </Select>
                    </Field>

                    <Field
                        label="Catatan"
                        error={single.errors.note}
                        help="Opsional"
                    >
                        <Input
                            value={single.data.note}
                            onChange={(e) =>
                                single.setData('note', e.target.value)
                            }
                            placeholder="Contoh: Trip spesial sunset"
                        />
                    </Field>

                    <hr className="tp-divider" />
                    <div style={{ display: 'flex', gap: 10 }}>
                        <Btn
                            type="submit"
                            variant="primary"
                            icon="save"
                            loading={single.processing}
                        >
                            Simpan Jadwal
                        </Btn>
                        <Btn
                            variant="outline"
                            icon="arrowLeft"
                            href={index().url}
                        >
                            Batal
                        </Btn>
                    </div>
                </form>
            ) : (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        bulkForm.post(bulk().url);
                    }}
                    className="tp-card"
                    style={{
                        padding: 24,
                        maxWidth: 720,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 18,
                    }}
                >
                    <Field
                        label="Tour"
                        required
                        error={bulkForm.errors.tour_id}
                    >
                        <SearchSelect
                            value={bulkForm.data.tour_id}
                            placeholder="Pilih tour"
                            searchPlaceholder="Cari tour..."
                            error={!!bulkForm.errors.tour_id}
                            options={tours.map((t) => ({
                                value: String(t.id),
                                label: t.name,
                            }))}
                            onChange={(v) => {
                                bulkForm.setData('tour_id', v);
                                bulkForm.setData('quota', quotaFor(v));
                            }}
                        />
                    </Field>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2,1fr)',
                            gap: 16,
                        }}
                    >
                        <Field
                            label="Tanggal Mulai"
                            required
                            error={bulkForm.errors.start_date}
                        >
                            <DatePicker
                                value={bulkForm.data.start_date}
                                onChange={(v) =>
                                    bulkForm.setData('start_date', v)
                                }
                                fromDate={new Date()}
                                placeholder="Mulai"
                            />
                        </Field>
                        <Field
                            label="Tanggal Selesai"
                            required
                            error={bulkForm.errors.end_date}
                        >
                            <DatePicker
                                value={bulkForm.data.end_date}
                                onChange={(v) =>
                                    bulkForm.setData('end_date', v)
                                }
                                fromDate={new Date()}
                                placeholder="Selesai"
                            />
                        </Field>
                    </div>

                    <Field
                        label="Hari"
                        required
                        error={bulkForm.errors.weekdays}
                    >
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 8,
                            }}
                        >
                            {WEEKDAYS.map((d) => {
                                const on = bulkForm.data.weekdays.includes(
                                    d.value,
                                );

                                return (
                                    <button
                                        key={d.value}
                                        type="button"
                                        onClick={() => toggleWeekday(d.value)}
                                        style={{
                                            minWidth: 52,
                                            height: 38,
                                            borderRadius: 9,
                                            border:
                                                '1px solid ' +
                                                (on
                                                    ? 'var(--primary)'
                                                    : 'var(--border)'),
                                            background: on
                                                ? 'var(--primary)'
                                                : '#fff',
                                            color: on ? '#fff' : 'var(--text)',
                                            fontWeight: 600,
                                            fontSize: 13,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {d.label}
                                    </button>
                                );
                            })}
                        </div>
                    </Field>

                    <Field
                        label="Kuota per Jadwal"
                        required
                        error={bulkForm.errors.quota}
                    >
                        <Input
                            type="number"
                            value={bulkForm.data.quota}
                            onChange={(e) =>
                                bulkForm.setData('quota', e.target.value)
                            }
                            placeholder="20"
                            error={!!bulkForm.errors.quota}
                        />
                    </Field>

                    <hr className="tp-divider" />
                    <div style={{ display: 'flex', gap: 10 }}>
                        <Btn
                            type="submit"
                            variant="primary"
                            icon="calendarPlus"
                            loading={bulkForm.processing}
                        >
                            Generate Jadwal
                        </Btn>
                        <Btn
                            variant="outline"
                            icon="arrowLeft"
                            href={index().url}
                        >
                            Batal
                        </Btn>
                    </div>
                </form>
            )}
        </>
    );
}
