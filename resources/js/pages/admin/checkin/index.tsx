import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/tripin/icon';
import { Badge } from '@/components/tripin/ui';
import { formatRupiah } from '@/lib/format';
import { index, settle, store } from '@/routes/admin/checkin';

interface BookingRow {
    id: number;
    code: string;
    customer: string | null;
    phone: string | null;
    tour: string | null;
    pax_count: number;
    status: string;
    payment_status: string;
    remaining: number;
}

interface PageProps {
    bookings: BookingRow[];
    date: string;
    search: string;
}

export default function CheckinIndex({ bookings, date, search }: PageProps) {
    const [q, setQ] = useState(search);

    const reload = (patch: Record<string, string>) =>
        router.get(index().url, { date, search: q, ...patch }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <>
            <Head title="Check-in Hari Ini" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Check-in' }]}
                title="Check-in Hari Ini"
                description="Tandai kehadiran peserta trip & terima pelunasan di tempat."
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                    <input type="date" className="tp-input" style={{ width: 180 }} value={date} onChange={(e) => reload({ date: e.target.value })} />
                    <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 360 }}>
                        <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9fb0aa' }}><Icon name="search" size={16} /></span>
                        <input
                            className="tp-input"
                            style={{ paddingLeft: 38 }}
                            placeholder="Cari kode / nama / HP..."
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && reload({})}
                        />
                    </div>
                </div>

                {bookings.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', color: 'var(--muted)' }}>
                        <Icon name="clipboard" size={36} color="#cbd5cf" />
                        <p style={{ marginTop: 10 }}>Tidak ada trip terkonfirmasi pada tanggal ini.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {bookings.map((b) => (
                            <div key={b.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 16, border: '1px solid var(--border)', borderRadius: 12, flexWrap: 'wrap' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span className="num" style={{ fontWeight: 600 }}>{b.code}</span>
                                        {b.status === 'checked_in' ? (
                                            <Badge variant="primary" dot>Sudah Check-in</Badge>
                                        ) : (
                                            <Badge variant="info" dot>Terkonfirmasi</Badge>
                                        )}
                                        {b.remaining > 0 && <Badge variant="warning">Sisa {formatRupiah(b.remaining)}</Badge>}
                                    </div>
                                    <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                                        {b.customer} · {b.phone} · {b.tour} · {b.pax_count} pax
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {b.remaining > 0 && (
                                        <ConfirmDialog
                                            triggerLabel="Pelunasan Cash"
                                            triggerVariant="outline"
                                            triggerIcon="wallet"
                                            triggerSize="sm"
                                            title="Terima pelunasan cash?"
                                            description={`Terima ${formatRupiah(b.remaining)} tunai untuk ${b.code}.`}
                                            confirmLabel="Ya, terima"
                                            onConfirm={() => router.post(settle(b.id).url, {}, { preserveScroll: true })}
                                        />
                                    )}
                                    {b.status !== 'checked_in' && (
                                        <ConfirmDialog
                                            triggerLabel="Check-in"
                                            triggerVariant="primary"
                                            triggerIcon="check"
                                            triggerSize="sm"
                                            title="Check-in peserta?"
                                            description={`Tandai ${b.code} sudah hadir.`}
                                            confirmLabel="Ya, check-in"
                                            onConfirm={() => router.post(store(b.id).url, {}, { preserveScroll: true })}
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
