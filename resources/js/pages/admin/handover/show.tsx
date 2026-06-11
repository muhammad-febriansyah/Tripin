import { Head, router } from '@inertiajs/react';
import * as React from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Badge, Btn } from '@/components/tripin/ui';
import { formatTanggal } from '@/lib/format';
import { index as bookingsIndex } from '@/routes/admin/bookings';
import { item as handoverItem } from '@/routes/admin/handover';

interface UnitOpt {
    id: number;
    unit_code: string;
}

interface ItemRow {
    id: number;
    name: string;
    qty: number;
    status: string;
    track_units: boolean;
    handed_units: string[];
    available_units: UnitOpt[];
}

interface PageProps {
    booking: { id: number; code: string; status: string; customer_name: string; tour_name: string; trip_date: string };
    items: ItemRow[];
}

const STATUS: Record<string, { label: string; variant: string }> = {
    reserved: { label: 'Dipesan', variant: 'warning' },
    handed_over: { label: 'Diserahkan', variant: 'info' },
    returned: { label: 'Dikembalikan', variant: 'success' },
    damaged: { label: 'Rusak', variant: 'warning' },
    lost: { label: 'Hilang', variant: 'danger' },
};

function ItemCard({ item }: { item: ItemRow }) {
    const [selected, setSelected] = React.useState<number[]>([]);
    const needUnits = item.track_units && item.status === 'reserved';
    const ready = !needUnits || selected.length === item.qty;

    const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < item.qty ? [...s, id] : s));

    const submit = () => router.post(handoverItem(item.id).url, { unit_ids: selected }, { preserveScroll: true });

    return (
        <div className="tp-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: needUnits ? 12 : 0 }}>
                <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                        {item.qty} unit{item.handed_units.length > 0 ? ` · ${item.handed_units.join(', ')}` : ''}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Badge variant={STATUS[item.status]?.variant ?? 'muted'}>{STATUS[item.status]?.label ?? item.status}</Badge>
                    {item.status === 'reserved' && (
                        <Btn variant="primary" size="sm" icon="check" disabled={!ready} onClick={submit}>
                            Serahkan
                        </Btn>
                    )}
                </div>
            </div>
            {needUnits && (
                <div>
                    <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Pilih {item.qty} unit ({selected.length} terpilih):</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {item.available_units.length === 0 && <span className="muted" style={{ fontSize: 12.5 }}>Tidak ada unit tersedia.</span>}
                        {item.available_units.map((u) => {
                            const on = selected.includes(u.id);

                            return (
                                <button key={u.id} type="button" onClick={() => toggle(u.id)} className="num" style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, border: '1px solid ' + (on ? 'var(--primary)' : 'var(--border)'), background: on ? 'var(--primary)' : '#fff', color: on ? '#fff' : 'var(--text)', cursor: 'pointer' }}>
                                    {u.unit_code}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function HandoverShow({ booking, items }: PageProps) {
    return (
        <>
            <Head title={`Serah Terima — ${booking.code}`} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Booking', href: bookingsIndex().url },
                    { title: 'Serah Terima' },
                ]}
                title={`Serah Terima — ${booking.code}`}
                description={`${booking.customer_name} · ${booking.tour_name} · ${formatTanggal(booking.trip_date)}`}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 720 }}>
                {items.length === 0 && <p className="muted">Tidak ada barang rental pada booking ini.</p>}
                {items.map((item) => (
                    <ItemCard key={item.id} item={item} />
                ))}
            </div>
        </>
    );
}
