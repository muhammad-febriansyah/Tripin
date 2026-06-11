import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, MoneyInput, Select } from '@/components/tripin/ui';
import { formatRupiah } from '@/lib/format';
import { index, process } from '@/routes/admin/returns';

interface ItemRow {
    id: number;
    name: string;
    qty: number;
    deposit_snapshot: number;
}

interface PageProps {
    booking: {
        id: number;
        code: string;
        customer_name: string;
        deposit_total: number;
    };
    items: ItemRow[];
}

interface ReturnLine {
    booking_rental_item_id: number;
    condition: 'good' | 'damaged' | 'lost';
    returned_qty: number;
    penalty_amount: number;
    note: string;
}

export default function ReturnShow({ booking, items }: PageProps) {
    const form = useForm<{ returns: ReturnLine[] }>({
        returns: items.map((i) => ({
            booking_rental_item_id: i.id,
            condition: 'good',
            returned_qty: i.qty,
            penalty_amount: 0,
            note: '',
        })),
    });

    const setLine = (i: number, patch: Partial<ReturnLine>) =>
        form.setData(
            'returns',
            form.data.returns.map((r, idx) =>
                idx === i ? { ...r, ...patch } : r,
            ),
        );

    const totalPenalty = form.data.returns.reduce(
        (s, r) => s + (Number(r.penalty_amount) || 0),
        0,
    );
    const refund = Math.max(0, booking.deposit_total - totalPenalty);
    const shortfall = Math.max(0, totalPenalty - booking.deposit_total);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(process(booking.id).url);
    };

    return (
        <>
            <Head title={`Pengembalian — ${booking.code}`} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Pengembalian Barang', href: index().url },
                    { title: booking.code },
                ]}
                title={`Pengembalian — ${booking.code}`}
                description={`${booking.customer_name} · Deposit ${formatRupiah(booking.deposit_total)}`}
            />

            <form
                onSubmit={submit}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    maxWidth: 820,
                }}
            >
                {items.map((item, i) => {
                    const line = form.data.returns[i];

                    return (
                        <div
                            key={item.id}
                            className="tp-card"
                            style={{
                                padding: 18,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                            }}
                        >
                            <div style={{ fontWeight: 600 }}>
                                {item.name}{' '}
                                <span
                                    className="muted"
                                    style={{ fontWeight: 400, fontSize: 12.5 }}
                                >
                                    · {item.qty} unit · deposit{' '}
                                    {formatRupiah(item.deposit_snapshot)}
                                </span>
                            </div>
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 100px 1fr',
                                    gap: 10,
                                }}
                            >
                                <Field label="Kondisi">
                                    <Select
                                        value={line.condition}
                                        onChange={(e) =>
                                            setLine(i, {
                                                condition: e.target
                                                    .value as ReturnLine['condition'],
                                            })
                                        }
                                    >
                                        <option value="good">Baik</option>
                                        <option value="damaged">Rusak</option>
                                        <option value="lost">Hilang</option>
                                    </Select>
                                </Field>
                                <Field label="Qty kembali">
                                    <Input
                                        type="number"
                                        value={line.returned_qty}
                                        onChange={(e) =>
                                            setLine(i, {
                                                returned_qty: Number(
                                                    e.target.value,
                                                ),
                                            })
                                        }
                                    />
                                </Field>
                                <Field label="Denda">
                                    <MoneyInput
                                        value={line.penalty_amount}
                                        onChange={(v) =>
                                            setLine(i, {
                                                penalty_amount: Number(v || 0),
                                            })
                                        }
                                        placeholder="0"
                                    />
                                </Field>
                            </div>
                            <Field label="Catatan">
                                <Input
                                    value={line.note}
                                    onChange={(e) =>
                                        setLine(i, { note: e.target.value })
                                    }
                                    placeholder="Opsional"
                                />
                            </Field>
                        </div>
                    );
                })}

                <div
                    className="tp-card"
                    style={{
                        padding: 18,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 14,
                        }}
                    >
                        <span className="muted">Total deposit</span>
                        <span className="num">
                            {formatRupiah(booking.deposit_total)}
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 14,
                        }}
                    >
                        <span className="muted">Total denda</span>
                        <span
                            className="num"
                            style={{ color: 'var(--danger)' }}
                        >
                            − {formatRupiah(totalPenalty)}
                        </span>
                    </div>
                    <hr className="tp-divider" />
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 15,
                            fontWeight: 600,
                        }}
                    >
                        <span>Refund deposit ke customer</span>
                        <span
                            className="num"
                            style={{ color: 'var(--primary)' }}
                        >
                            {formatRupiah(refund)}
                        </span>
                    </div>
                    {shortfall > 0 && (
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: 13.5,
                                color: 'var(--danger)',
                            }}
                        >
                            <span>Kekurangan (tagih ke customer)</span>
                            <span className="num">
                                {formatRupiah(shortfall)}
                            </span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                    <Btn
                        type="submit"
                        variant="primary"
                        icon="check"
                        loading={form.processing}
                    >
                        Proses Pengembalian & Selesaikan
                    </Btn>
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Batal
                    </Btn>
                </div>
            </form>
        </>
    );
}
