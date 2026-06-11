import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { exportMethod, index } from '@/routes/admin/reports';

interface Revenue {
    total: number;
    count: number;
    by_method: { method: string; total: number; count: number }[];
    by_tour: { tour: string; total: number }[];
    daily: { date: string; total: number }[];
}
interface Occupancy {
    quota: number;
    booked: number;
    rate: number;
    by_tour: { tour: string; quota: number; booked: number; trips: number; rate: number }[];
}
interface Rental {
    top_items: { name: string; qty: number; revenue: number }[];
    revenue: number;
    penalty: number;
}
interface PageProps {
    from: string;
    to: string;
    revenue: Revenue;
    occupancy: Occupancy;
    rental: Rental;
}

const METHOD_LABEL: Record<string, string> = {
    manual_transfer: 'Transfer Manual',
    duitku_qris: 'QRIS Duitku',
    cash: 'Cash',
};

const TABS = [
    { id: 'revenue', label: 'Pendapatan', icon: 'wallet' },
    { id: 'occupancy', label: 'Okupansi', icon: 'users' },
    { id: 'rental', label: 'Rental', icon: 'backpack' },
] as const;

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
    return (
        <div className="tp-card" style={{ padding: 18, flex: 1 }}>
            <div className="muted" style={{ fontSize: 13 }}>{label}</div>
            <div className="num" style={{ fontSize: 24, fontWeight: 700, marginTop: 6, color: accent ? 'var(--primary)' : 'var(--text)' }}>{value}</div>
        </div>
    );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
    return (
        <div className="tp-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        {head.map((h, i) => (
                            <th key={i} style={{ textAlign: i === 0 ? 'left' : 'right', padding: '11px 16px', fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr><td colSpan={head.length} style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>Tidak ada data.</td></tr>
                    ) : rows.map((r, ri) => (
                        <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                            {r.map((c, ci) => (
                                <td key={ci} className={ci === 0 ? '' : 'num'} style={{ padding: '11px 16px', fontSize: 13.5, textAlign: ci === 0 ? 'left' : 'right', fontWeight: ci === 0 ? 500 : 400 }}>{c}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function ReportIndex({ from, to, revenue, occupancy, rental }: PageProps) {
    const [tab, setTab] = useState<(typeof TABS)[number]['id']>('revenue');
    const [range, setRange] = useState({ from, to });

    const apply = (patch: Partial<typeof range>) => {
        const next = { ...range, ...patch };
        setRange(next);
        router.get(index().url, next, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Laporan" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Laporan' }]}
                title="Laporan"
                description="Pendapatan, okupansi jadwal, dan rental dalam periode terpilih."
                action={
                    <a className="tp-btn tp-btn--outline" href={`${exportMethod().url}?from=${range.from}&to=${range.to}`} style={{ textDecoration: 'none' }}>
                        <Icon name="download" size={16} />
                        Export Excel
                    </a>
                }
            />

            {/* range + tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
                <input type="date" className="tp-input" style={{ width: 170 }} value={range.from} onChange={(e) => apply({ from: e.target.value })} />
                <span className="muted">s/d</span>
                <input type="date" className="tp-input" style={{ width: 170 }} value={range.to} onChange={(e) => apply({ to: e.target.value })} />
            </div>

            <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
                {TABS.map((t) => (
                    <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 16px', fontSize: 13.5, fontWeight: tab === t.id ? 600 : 500, background: 'transparent', border: 0, cursor: 'pointer', marginBottom: -1, color: tab === t.id ? 'var(--primary)' : 'var(--muted)', borderBottom: `2px solid ${tab === t.id ? 'var(--primary)' : 'transparent'}` }}>
                        <Icon name={t.icon} size={15} />
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'revenue' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <Stat label="Total Pendapatan" value={formatRupiah(revenue.total)} accent />
                        <Stat label="Jumlah Transaksi" value={String(revenue.count)} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                        <Table head={['Metode', 'Jumlah', 'Transaksi']} rows={revenue.by_method.map((m) => [METHOD_LABEL[m.method] ?? m.method, formatRupiah(m.total), m.count])} />
                        <Table head={['Tour', 'Pendapatan']} rows={revenue.by_tour.map((t) => [t.tour, formatRupiah(t.total)])} />
                    </div>
                </div>
            )}

            {tab === 'occupancy' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <Stat label="Total Kuota" value={String(occupancy.quota)} />
                        <Stat label="Terisi" value={String(occupancy.booked)} />
                        <Stat label="Okupansi" value={`${occupancy.rate}%`} accent />
                    </div>
                    <Table head={['Tour', 'Trip', 'Kuota', 'Terisi', 'Okupansi']} rows={occupancy.by_tour.map((t) => [t.tour, t.trips, t.quota, t.booked, `${t.rate}%`])} />
                </div>
            )}

            {tab === 'rental' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <Stat label="Pendapatan Rental" value={formatRupiah(rental.revenue)} accent />
                        <Stat label="Denda Terkumpul" value={formatRupiah(rental.penalty)} />
                    </div>
                    <Table head={['Barang', 'Qty Disewa', 'Pendapatan']} rows={rental.top_items.map((i) => [i.name, i.qty, formatRupiah(i.revenue)])} />
                </div>
            )}

            <p className="tp-help" style={{ marginTop: 16 }}>Periode: {formatTanggal(from)} – {formatTanggal(to)}. Pendapatan dihitung dari pembayaran berstatus lunas.</p>
        </>
    );
}
