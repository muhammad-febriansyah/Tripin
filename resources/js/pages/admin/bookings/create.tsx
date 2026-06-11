import { Head, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import {
    Btn,
    Field,
    Input,
    MoneyInput,
    SearchSelect,
    Select,
} from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { index, store } from '@/routes/admin/bookings';

interface TourOpt {
    id: number;
    name: string;
    pricing_type: string;
    min_pax: number;
    max_pax: number;
    price_per_pax: number;
    price_private: number;
}
interface ScheduleOpt {
    id: number;
    tour_id: number;
    trip_date: string;
    remaining: number;
}
interface RentalOpt {
    id: number;
    name: string;
    price_per_trip: number;
    deposit_amount: number;
}

interface PageProps {
    tours: TourOpt[];
    schedules: ScheduleOpt[];
    rentalItems: RentalOpt[];
}

interface Passenger {
    name: string;
    phone: string;
    age: string;
}

export default function BookingCreate({
    tours,
    schedules,
    rentalItems,
}: PageProps) {
    const [qty, setQty] = useState<Record<number, number>>({});
    const form = useForm<{
        tour_id: string;
        tour_schedule_id: string;
        trip_date: string;
        pax_count: number;
        passengers: Passenger[];
        rentals: { rental_item_id: number; qty: number }[];
        customer: { name: string; phone: string; email: string };
        scheme: string;
        discount: string;
    }>({
        tour_id: '',
        tour_schedule_id: '',
        trip_date: '',
        pax_count: 2,
        passengers: [{ name: '', phone: '', age: '' }],
        rentals: [],
        customer: { name: '', phone: '', email: '' },
        scheme: 'full',
        discount: '0',
    });

    const err = form.errors as Record<string, string | undefined>;
    const tour = tours.find((t) => String(t.id) === form.data.tour_id);
    const isPrivate = tour?.pricing_type === 'private_trip';
    const tourSchedules = schedules.filter(
        (s) => String(s.tour_id) === form.data.tour_id,
    );

    const total = useMemo(() => {
        const pax = form.data.pax_count || 0;
        const tourSub = tour
            ? isPrivate
                ? tour.price_private
                : tour.price_per_pax * pax
            : 0;
        let rentalSub = 0;
        let deposit = 0;

        for (const it of rentalItems) {
            const q = qty[it.id] ?? 0;
            rentalSub += it.price_per_trip * q;
            deposit += it.deposit_amount * q;
        }

        const disc = Number(form.data.discount) || 0;

        return {
            tourSub,
            rentalSub,
            deposit,
            grand: Math.max(0, tourSub + rentalSub + deposit - disc),
        };
    }, [
        tour,
        isPrivate,
        form.data.pax_count,
        form.data.discount,
        qty,
        rentalItems,
    ]);

    const setPassenger = (i: number, key: keyof Passenger, val: string) => {
        const next = [...form.data.passengers];
        next[i] = { ...next[i], [key]: val };
        form.setData('passengers', next);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const rentals = rentalItems
            .filter((it) => (qty[it.id] ?? 0) > 0)
            .map((it) => ({ rental_item_id: it.id, qty: qty[it.id] }));
        form.transform((d) => ({ ...d, rentals }));
        form.post(store().url);
    };

    return (
        <>
            <Head title="Booking Walk-in" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Booking', href: index().url },
                    { title: 'Walk-in' },
                ]}
                title="Booking Walk-in"
                description="Buat pesanan langsung atas nama customer."
                action={
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Kembali
                    </Btn>
                }
            />

            <form
                onSubmit={submit}
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 320px',
                    gap: 20,
                    alignItems: 'start',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 20,
                    }}
                >
                    {/* tour & jadwal */}
                    <div
                        className="tp-card"
                        style={{
                            padding: 22,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 16,
                        }}
                    >
                        <h3 style={{ fontSize: 15 }}>Trip</h3>
                        <Field label="Tour" required error={err.tour_id}>
                            <SearchSelect
                                value={form.data.tour_id}
                                placeholder="Pilih tour"
                                searchPlaceholder="Cari tour..."
                                error={!!err.tour_id}
                                options={tours.map((t) => ({
                                    value: String(t.id),
                                    label: `${t.name} (${t.pricing_type === 'open_trip' ? 'Open' : 'Private'})`,
                                }))}
                                onChange={(v) => {
                                    form.setData('tour_id', v);
                                    form.setData('tour_schedule_id', '');
                                    form.setData('trip_date', '');
                                }}
                            />
                        </Field>

                        {tour && !isPrivate && (
                            <Field
                                label="Jadwal"
                                required
                                error={err.tour_schedule_id}
                            >
                                <Select
                                    value={form.data.tour_schedule_id}
                                    onChange={(e) =>
                                        form.setData(
                                            'tour_schedule_id',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Pilih jadwal"
                                >
                                    {tourSchedules.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {formatTanggal(s.trip_date)} · sisa{' '}
                                            {s.remaining}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                        )}
                        {tour && isPrivate && (
                            <Field
                                label="Tanggal Trip"
                                required
                                error={err.trip_date}
                            >
                                <Input
                                    type="date"
                                    value={form.data.trip_date}
                                    onChange={(e) =>
                                        form.setData(
                                            'trip_date',
                                            e.target.value,
                                        )
                                    }
                                    error={!!err.trip_date}
                                />
                            </Field>
                        )}

                        <Field
                            label="Jumlah Peserta"
                            required
                            error={err.pax_count}
                            help={
                                tour
                                    ? `Min ${tour.min_pax}, maks ${tour.max_pax}`
                                    : undefined
                            }
                        >
                            <Input
                                type="number"
                                min={1}
                                value={form.data.pax_count}
                                onChange={(e) =>
                                    form.setData(
                                        'pax_count',
                                        Number(e.target.value),
                                    )
                                }
                                error={!!err.pax_count}
                            />
                        </Field>
                    </div>

                    {/* penumpang */}
                    <div className="tp-card" style={{ padding: 22 }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: 14,
                            }}
                        >
                            <h3 style={{ fontSize: 15 }}>Penumpang</h3>
                            <Btn
                                variant="ghost"
                                size="sm"
                                icon="plus"
                                onClick={() =>
                                    form.setData('passengers', [
                                        ...form.data.passengers,
                                        { name: '', phone: '', age: '' },
                                    ])
                                }
                            >
                                Tambah
                            </Btn>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                            }}
                        >
                            {form.data.passengers.map((p, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns:
                                            '2fr 1.4fr 0.8fr auto',
                                        gap: 10,
                                        alignItems: 'center',
                                    }}
                                >
                                    <Input
                                        placeholder="Nama"
                                        value={p.name}
                                        onChange={(e) =>
                                            setPassenger(
                                                i,
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        error={!!err[`passengers.${i}.name`]}
                                    />
                                    <Input
                                        placeholder="No. HP (opsional)"
                                        value={p.phone}
                                        onChange={(e) =>
                                            setPassenger(
                                                i,
                                                'phone',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Usia"
                                        value={p.age}
                                        onChange={(e) =>
                                            setPassenger(
                                                i,
                                                'age',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <button
                                        type="button"
                                        className="tp-btn tp-btn--ghost tp-btn--iconsm"
                                        style={{ color: 'var(--danger)' }}
                                        onClick={() =>
                                            form.setData(
                                                'passengers',
                                                form.data.passengers.filter(
                                                    (_, j) => j !== i,
                                                ),
                                            )
                                        }
                                    >
                                        <Icon name="trash" size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* rental */}
                    <div className="tp-card" style={{ padding: 22 }}>
                        <h3 style={{ fontSize: 15, marginBottom: 14 }}>
                            Sewa Barang (opsional)
                        </h3>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                            }}
                        >
                            {rentalItems.map((it) => (
                                <div
                                    key={it.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 12,
                                    }}
                                >
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 13.5,
                                                fontWeight: 500,
                                            }}
                                        >
                                            {it.name}
                                        </div>
                                        <div
                                            className="muted"
                                            style={{ fontSize: 12 }}
                                        >
                                            {formatRupiah(it.price_per_trip)}
                                            /trip · deposit{' '}
                                            {formatRupiah(it.deposit_amount)}
                                        </div>
                                    </div>
                                    <div style={{ width: 110 }}>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={qty[it.id] ?? 0}
                                            onChange={(e) =>
                                                setQty((q) => ({
                                                    ...q,
                                                    [it.id]: Math.max(
                                                        0,
                                                        Number(e.target.value),
                                                    ),
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                            {rentalItems.length === 0 && (
                                <span
                                    className="muted"
                                    style={{ fontSize: 13 }}
                                >
                                    Tidak ada barang rental aktif.
                                </span>
                            )}
                        </div>
                    </div>

                    {/* pemesan */}
                    <div
                        className="tp-card"
                        style={{
                            padding: 22,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 16,
                        }}
                    >
                        <h3 style={{ fontSize: 15 }}>Data Pemesan</h3>
                        <Field
                            label="Nama"
                            required
                            error={err['customer.name']}
                        >
                            <Input
                                value={form.data.customer.name}
                                onChange={(e) =>
                                    form.setData('customer', {
                                        ...form.data.customer,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="Nama lengkap"
                                error={!!err['customer.name']}
                            />
                        </Field>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: 16,
                            }}
                        >
                            <Field
                                label="No. HP"
                                required
                                error={err['customer.phone']}
                            >
                                <Input
                                    value={form.data.customer.phone}
                                    onChange={(e) =>
                                        form.setData('customer', {
                                            ...form.data.customer,
                                            phone: e.target.value,
                                        })
                                    }
                                    placeholder="08123456789"
                                    error={!!err['customer.phone']}
                                />
                            </Field>
                            <Field
                                label="Email"
                                error={err['customer.email']}
                                help="opsional"
                            >
                                <Input
                                    type="email"
                                    value={form.data.customer.email}
                                    onChange={(e) =>
                                        form.setData('customer', {
                                            ...form.data.customer,
                                            email: e.target.value,
                                        })
                                    }
                                    placeholder="email@contoh.com"
                                />
                            </Field>
                        </div>
                    </div>
                </div>

                {/* ringkasan */}
                <div
                    className="tp-card"
                    style={{
                        padding: 22,
                        position: 'sticky',
                        top: 20,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                    }}
                >
                    <h3 style={{ fontSize: 16 }}>Ringkasan</h3>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                        }}
                    >
                        <span className="muted">Subtotal tour</span>
                        <span className="num">
                            {formatRupiah(total.tourSub)}
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                        }}
                    >
                        <span className="muted">Sewa barang</span>
                        <span className="num">
                            {formatRupiah(total.rentalSub)}
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                        }}
                    >
                        <span className="muted">Deposit</span>
                        <span className="num">
                            {formatRupiah(total.deposit)}
                        </span>
                    </div>
                    <Field label="Diskon" error={err.discount}>
                        <MoneyInput
                            value={form.data.discount}
                            onChange={(v) => form.setData('discount', v)}
                            placeholder="0"
                        />
                    </Field>
                    <Field label="Skema bayar" required error={err.scheme}>
                        <Select
                            value={form.data.scheme}
                            onChange={(e) =>
                                form.setData('scheme', e.target.value)
                            }
                        >
                            <option value="full">Bayar Lunas</option>
                            <option value="dp">Bayar DP</option>
                        </Select>
                    </Field>
                    <hr className="tp-divider" />
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'baseline',
                        }}
                    >
                        <span style={{ fontWeight: 600 }}>Total</span>
                        <span
                            className="num"
                            style={{
                                fontWeight: 700,
                                fontSize: 20,
                                color: 'var(--primary)',
                            }}
                        >
                            {formatRupiah(total.grand)}
                        </span>
                    </div>
                    <p className="tp-help">
                        DP dihitung otomatis oleh server saat disimpan.
                    </p>
                    <Btn
                        type="submit"
                        variant="primary"
                        icon="save"
                        block
                        loading={form.processing}
                    >
                        Buat Booking
                    </Btn>
                </div>
            </form>
        </>
    );
}
