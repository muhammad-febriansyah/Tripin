import { Head, useForm } from '@inertiajs/react';
import * as React from 'react';

import { DatePicker } from '@/components/date-picker';
import { BankLogo } from '@/components/tripin/bank-logo';
import { Icon } from '@/components/tripin/icon';
import { Breadcrumb } from '@/components/tripin/public';
import { Btn, Field, Input } from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { cn } from '@/lib/utils';
import { store } from '@/routes/booking';

interface ScheduleOpt {
    id: number;
    trip_date: string;
    remaining: number;
}

interface RentalItemOpt {
    id: number;
    name: string;
    category: string | null;
    price_per_trip: number;
    deposit_amount: number;
    stock_qty: number;
}

interface Bank {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
}

interface TourInfo {
    slug: string;
    name: string;
    pricing_type: 'open_trip' | 'private_trip';
    price_per_pax: number | null;
    price_private: number | null;
    min_pax: number;
    max_pax: number;
    meeting_point: string;
}

interface PageProps {
    tour: TourInfo;
    schedules: ScheduleOpt[];
    rentalItems: RentalItemOpt[];
    banks: Bank[];
    dpPercentage: number;
}

interface Passenger {
    name: string;
    phone: string;
    age: string;
}

interface BookingForm {
    pax_count: number;
    tour_schedule_id: number | null;
    trip_date: string;
    scheme: 'dp' | 'full';
    method: 'manual_transfer' | 'pakasir_qris';
    bank_account_id: number | null;
    customer: { name: string; phone: string; email: string };
    passengers: Passenger[];
    rentals: { rental_item_id: number; qty: number }[];
}

const STEPS = ['Jadwal & Peserta', 'Data Peserta', 'Sewa Alat', 'Data Pemesan', 'Pembayaran'];

export default function Booking({ tour, schedules, rentalItems, banks, dpPercentage }: PageProps) {
    const isOpen = tour.pricing_type === 'open_trip';
    const [step, setStep] = React.useState(0);
    const [qtyMap, setQtyMap] = React.useState<Record<number, number>>({});

    const form = useForm<BookingForm>({
        pax_count: tour.min_pax,
        tour_schedule_id: null,
        trip_date: '',
        scheme: 'dp',
        method: 'manual_transfer',
        bank_account_id: banks[0]?.id ?? null,
        customer: { name: '', phone: '', email: '' },
        passengers: Array.from({ length: tour.min_pax }, () => ({ name: '', phone: '', age: '' })),
        rentals: [],
    });
    const { data, setData, processing, errors } = form;

    const setPax = (n: number) => {
        const pax = Math.max(tour.min_pax, Math.min(tour.max_pax, n));
        const passengers = Array.from({ length: pax }, (_, i) => data.passengers[i] ?? { name: '', phone: '', age: '' });
        setData((d) => ({ ...d, pax_count: pax, passengers }));
    };

    const unitPrice = isOpen ? (tour.price_per_pax ?? 0) : (tour.price_private ?? 0);
    const subtotalTour = isOpen ? unitPrice * data.pax_count : unitPrice;
    const rentalLines = rentalItems.filter((i) => (qtyMap[i.id] ?? 0) > 0);
    const subtotalRental = rentalLines.reduce((s, i) => s + i.price_per_trip * qtyMap[i.id], 0);
    const depositTotal = rentalLines.reduce((s, i) => s + i.deposit_amount * qtyMap[i.id], 0);
    const grandTotal = subtotalTour + subtotalRental + depositTotal;
    const payNow = data.scheme === 'dp' ? Math.ceil((grandTotal * dpPercentage) / 100) : grandTotal;

    const canNext = (): boolean => {
        if (step === 0) {
            return isOpen ? !!data.tour_schedule_id : !!data.trip_date;
        }

        if (step === 1) {
            return data.passengers.every((p) => p.name.trim() !== '');
        }

        if (step === 3) {
            return data.customer.name.trim() !== '' && data.customer.phone.trim() !== '';
        }

        return true;
    };

    const submit = () => {
        form.transform((d) => ({
            ...d,
            rentals: rentalItems.filter((i) => (qtyMap[i.id] ?? 0) > 0).map((i) => ({ rental_item_id: i.id, qty: qtyMap[i.id] })),
        }));
        form.post(store(tour.slug).url);
    };

    return (
        <>
            <Head title={`Booking — ${tour.name}`} />
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 56px 64px' }}>
                <Breadcrumb items={['Beranda', 'Tour', tour.name, 'Booking']} />
                <h1 style={{ fontSize: 30, marginTop: 14, marginBottom: 4 }}>Booking {tour.name}</h1>
                <p className="muted" style={{ fontSize: 14, marginBottom: 24 }}>{tour.meeting_point}</p>

                <div className="mb-8 flex flex-wrap items-center gap-y-3">
                    {STEPS.map((s, i) => {
                        const done = i < step;
                        const active = i === step;

                        return (
                            <React.Fragment key={s}>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={cn(
                                            'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all',
                                            done || active ? 'bg-[var(--primary)] text-white' : 'bg-[#e2e8f0] text-[var(--muted)]',
                                            active && 'ring-4 ring-[var(--primary-ring)]',
                                        )}
                                    >
                                        {done ? <Icon name="check" size={15} color="#fff" /> : i + 1}
                                    </span>
                                    <span className={cn('text-[13px]', active ? 'font-semibold text-[var(--text)]' : done ? 'font-medium text-[var(--text)]' : 'text-[var(--muted)]')}>{s}</span>
                                </div>
                                {i < STEPS.length - 1 && <span className={cn('mx-2 h-0.5 w-6 flex-none rounded-full', done ? 'bg-[var(--primary)]' : 'bg-[var(--border-strong)]')} />}
                            </React.Fragment>
                        );
                    })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>
                    <div className="tp-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
                        {step === 0 && (
                            <>
                                <h3 style={{ fontSize: 17 }}>Pilih jadwal & jumlah peserta</h3>
                                {isOpen ? (
                                    <Field label="Jadwal keberangkatan" required error={errors.tour_schedule_id}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            {schedules.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada jadwal tersedia.</span>}
                                            {schedules.map((s) => {
                                                const on = data.tour_schedule_id === s.id;

                                                return (
                                                    <button
                                                        key={s.id}
                                                        type="button"
                                                        onClick={() => setData('tour_schedule_id', s.id)}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 12, border: '1px solid ' + (on ? 'var(--primary)' : 'var(--border)'), background: on ? 'var(--primary-faint)' : '#fff', cursor: 'pointer', textAlign: 'left' }}
                                                    >
                                                        <span
                                                            style={{
                                                                display: 'flex',
                                                                height: 20,
                                                                width: 20,
                                                                flexShrink: 0,
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                borderRadius: '50%',
                                                                border: '2px solid ' + (on ? 'var(--primary)' : 'var(--border-strong)'),
                                                                background: on ? 'var(--primary)' : '#fff',
                                                            }}
                                                        >
                                                            {on && <Icon name="check" size={12} color="#fff" />}
                                                        </span>
                                                        <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{formatTanggal(s.trip_date)}</span>
                                                        <span className="num" style={{ fontSize: 12.5, color: s.remaining <= 5 ? 'var(--warning)' : 'var(--primary-soft-text)', fontWeight: 600 }}>{s.remaining} kursi tersisa</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </Field>
                                ) : (
                                    <Field label="Tanggal trip" required error={errors.trip_date}>
                                        <DatePicker value={data.trip_date} onChange={(v) => setData('trip_date', v)} fromDate={new Date()} placeholder="Pilih tanggal" />
                                    </Field>
                                )}

                                <Field label="Jumlah peserta" required error={errors.pax_count}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                        <Btn variant="outline" size="sm" icon="minus" onClick={() => setPax(data.pax_count - 1)} />
                                        <span className="num" style={{ fontSize: 18, fontWeight: 600, minWidth: 60, textAlign: 'center' }}>{data.pax_count} orang</span>
                                        <Btn variant="outline" size="sm" icon="plus" onClick={() => setPax(data.pax_count + 1)} />
                                    </div>
                                </Field>
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <h3 style={{ fontSize: 17 }}>Data peserta</h3>
                                {data.passengers.map((p, i) => (
                                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 80px', gap: 10 }}>
                                        <Field label={`Peserta ${i + 1}`} required={i === 0} error={(errors as Record<string, string>)[`passengers.${i}.name`]}>
                                            <Input value={p.name} onChange={(e) => setData('passengers', data.passengers.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} placeholder="Nama lengkap" />
                                        </Field>
                                        <Field label="No. HP">
                                            <Input value={p.phone} onChange={(e) => setData('passengers', data.passengers.map((x, idx) => (idx === i ? { ...x, phone: e.target.value } : x)))} placeholder="08xxx (opsional)" />
                                        </Field>
                                        <Field label="Usia">
                                            <Input type="number" value={p.age} onChange={(e) => setData('passengers', data.passengers.map((x, idx) => (idx === i ? { ...x, age: e.target.value } : x)))} placeholder="—" />
                                        </Field>
                                    </div>
                                ))}
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <h3 style={{ fontSize: 17 }}>Sewa perlengkapan (opsional)</h3>
                                {rentalItems.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Tidak ada barang rental.</span>}
                                {rentalItems.map((item) => {
                                    const qty = qtyMap[item.id] ?? 0;

                                    return (
                                        <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                                                <div className="muted" style={{ fontSize: 12.5 }}>
                                                    {formatRupiah(item.price_per_trip)}/trip{item.deposit_amount > 0 ? ` · deposit ${formatRupiah(item.deposit_amount)}` : ''}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <Btn variant="outline" size="sm" icon="minus" onClick={() => setQtyMap((m) => ({ ...m, [item.id]: Math.max(0, (m[item.id] ?? 0) - 1) }))} />
                                                <span className="num" style={{ minWidth: 24, textAlign: 'center' }}>{qty}</span>
                                                <Btn variant="outline" size="sm" icon="plus" onClick={() => setQtyMap((m) => ({ ...m, [item.id]: Math.min(item.stock_qty, (m[item.id] ?? 0) + 1) }))} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </>
                        )}

                        {step === 3 && (
                            <>
                                <h3 style={{ fontSize: 17 }}>Data pemesan</h3>
                                <Field label="Nama" required error={(errors as Record<string, string>)['customer.name']}>
                                    <Input value={data.customer.name} onChange={(e) => setData('customer', { ...data.customer, name: e.target.value })} placeholder="Nama lengkap pemesan" />
                                </Field>
                                <Field label="No. HP" required error={(errors as Record<string, string>)['customer.phone']}>
                                    <Input value={data.customer.phone} onChange={(e) => setData('customer', { ...data.customer, phone: e.target.value })} placeholder="08123456789" />
                                </Field>
                                <Field label="Email" error={(errors as Record<string, string>)['customer.email']} help="Opsional, untuk kirim e-tiket">
                                    <Input type="email" value={data.customer.email} onChange={(e) => setData('customer', { ...data.customer, email: e.target.value })} placeholder="email@contoh.com" />
                                </Field>
                                <Field label="Skema pembayaran" required>
                                    <div style={{ display: 'flex', gap: 10 }}>
                                        {([['dp', `Bayar DP ${dpPercentage}%`], ['full', 'Bayar Lunas']] as const).map(([v, label]) => (
                                            <button key={v} type="button" onClick={() => setData('scheme', v)} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '1px solid ' + (data.scheme === v ? 'var(--primary)' : 'var(--border)'), background: data.scheme === v ? 'var(--primary-faint)' : '#fff', fontWeight: 600, fontSize: 13.5, cursor: 'pointer' }}>
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </Field>
                            </>
                        )}

                        {step === 4 && (
                            <>
                                <h3 style={{ fontSize: 17 }}>Metode pembayaran</h3>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    {([['manual_transfer', 'Transfer Bank', 'landmark'], ['pakasir_qris', 'QRIS / VA', 'qr']] as const).map(([v, label, ic]) => (
                                        <button key={v} type="button" onClick={() => setData('method', v)} style={{ flex: 1, padding: '16px', borderRadius: 10, border: '1px solid ' + (data.method === v ? 'var(--primary)' : 'var(--border)'), background: data.method === v ? 'var(--primary-faint)' : '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                            <Icon name={ic} size={22} color="var(--primary)" />
                                            <span style={{ fontWeight: 600, fontSize: 13.5 }}>{label}</span>
                                        </button>
                                    ))}
                                </div>
                                {data.method === 'manual_transfer' && (
                                    <Field label="Rekening tujuan" required error={errors.bank_account_id}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            {banks.map((b) => {
                                                const on = data.bank_account_id === b.id;

                                                return (
                                                    <button
                                                        key={b.id}
                                                        type="button"
                                                        onClick={() => setData('bank_account_id', b.id)}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, border: '1px solid ' + (on ? 'var(--primary)' : 'var(--border)'), background: on ? 'var(--primary-faint)' : '#fff', cursor: 'pointer', textAlign: 'left' }}
                                                    >
                                                        <BankLogo name={b.bank_name} />
                                                        <span style={{ flex: 1, minWidth: 0 }}>
                                                            <span style={{ display: 'block', fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{b.bank_name}</span>
                                                            <span className="num" style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>
                                                                {b.account_number} · a.n. {b.account_holder}
                                                            </span>
                                                        </span>
                                                        <span
                                                            style={{
                                                                display: 'flex',
                                                                height: 20,
                                                                width: 20,
                                                                flexShrink: 0,
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                borderRadius: '50%',
                                                                border: '2px solid ' + (on ? 'var(--primary)' : 'var(--border-strong)'),
                                                                background: on ? 'var(--primary)' : '#fff',
                                                            }}
                                                        >
                                                            {on && <Icon name="check" size={12} color="#fff" />}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </Field>
                                )}
                            </>
                        )}

                        <hr className="tp-divider" />
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Btn variant="outline" icon="arrowLeft" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                                Kembali
                            </Btn>
                            {step < STEPS.length - 1 ? (
                                <Btn variant="primary" iconRight="arrowRight" disabled={!canNext()} onClick={() => setStep((s) => s + 1)}>
                                    Lanjut
                                </Btn>
                            ) : (
                                <Btn variant="primary" icon="check" loading={processing} onClick={submit}>
                                    Buat Booking
                                </Btn>
                            )}
                        </div>
                    </div>

                    <div className="tp-card" style={{ padding: 22, position: 'sticky', top: 90 }}>
                        <h3 style={{ fontSize: 15.5, marginBottom: 14 }}>Ringkasan</h3>
                        <Row label={isOpen ? `${data.pax_count} orang × ${formatRupiah(unitPrice)}` : 'Private trip'} value={formatRupiah(subtotalTour)} />
                        {subtotalRental > 0 && <Row label="Sewa alat" value={formatRupiah(subtotalRental)} />}
                        {depositTotal > 0 && <Row label="Deposit alat" value={formatRupiah(depositTotal)} />}
                        <hr className="tp-divider" style={{ margin: '12px 0' }} />
                        <Row label="Total" value={formatRupiah(grandTotal)} bold />
                        <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--primary-faint)', borderRadius: 10 }}>
                            <div className="muted" style={{ fontSize: 12 }}>Bayar sekarang ({data.scheme === 'dp' ? `DP ${dpPercentage}%` : 'Lunas'})</div>
                            <div className="num" style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)' }}>{formatRupiah(payNow)}</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <span style={{ fontSize: bold ? 15 : 13.5, fontWeight: bold ? 600 : 400, color: bold ? 'var(--text)' : 'var(--muted)' }}>{label}</span>
            <span className="num" style={{ fontSize: bold ? 17 : 14, fontWeight: bold ? 700 : 500, color: bold ? 'var(--primary)' : 'var(--text)' }}>{value}</span>
        </div>
    );
}
