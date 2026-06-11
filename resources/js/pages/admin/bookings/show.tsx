import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import {
    Badge,
    Btn,
    Field,
    SearchSelect,
    Textarea,
} from '@/components/tripin/ui';
import { formatRupiah, formatTanggal, formatTanggalWaktu } from '@/lib/format';
import {
    cancel,
    cash,
    confirm,
    index,
    reschedule,
} from '@/routes/admin/bookings';

import { PAYMENT_VARIANT, STATUS_VARIANT } from './index';

interface Payment {
    code: string;
    type: string;
    method: string;
    amount: number;
    direction: string;
    status: string;
    created_at: string | null;
}

interface BookingDetail {
    id: number;
    code: string;
    status: string;
    status_label: string;
    payment_status: string;
    payment_status_label: string;
    pax_count: number;
    subtotal_tour: number;
    subtotal_rental: number;
    deposit_total: number;
    discount: number;
    grand_total: number;
    dp_amount: number;
    remaining: number;
    expired_at: string | null;
    cancel_reason: string | null;
    note: string | null;
    customer: { name: string; phone: string; email: string | null } | null;
    tour: string | null;
    meeting_point: string | null;
    trip_date: string | null;
    passengers: { name: string; phone: string | null; age: number | null }[];
    rental_items: {
        name: string | null;
        qty: number;
        price_snapshot: number;
        deposit_snapshot: number;
        status: string;
    }[];
    payments: Payment[];
}

const PAY_STATUS_VARIANT: Record<string, string> = {
    pending: 'muted',
    waiting_verification: 'warning',
    paid: 'success',
    rejected: 'danger',
    expired: 'danger',
    failed: 'danger',
};

function Row({
    label,
    value,
    strong,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: strong ? 15 : 13.5,
                marginBottom: strong ? 0 : 9,
            }}
        >
            <span
                style={{
                    color: strong ? 'var(--text)' : 'var(--muted)',
                    fontWeight: strong ? 600 : 400,
                }}
            >
                {label}
            </span>
            <span
                className="num"
                style={{
                    fontWeight: strong ? 700 : 500,
                    color: strong ? 'var(--primary)' : 'var(--text)',
                }}
            >
                {value}
            </span>
        </div>
    );
}

interface ScheduleOption {
    id: number;
    trip_date: string;
    remaining: number;
}

export default function BookingShow({
    booking,
    availableSchedules,
    can,
}: {
    booking: BookingDetail;
    availableSchedules: ScheduleOption[];
    can: { manage: boolean };
}) {
    const [cancelOpen, setCancelOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [reschedOpen, setReschedOpen] = useState(false);
    const [targetSchedule, setTargetSchedule] = useState('');

    const post = (url: string, data: Record<string, string> = {}) =>
        router.post(url, data, { preserveScroll: true });
    const isPaid = booking.payment_status === 'paid';
    const cancellable = !['completed', 'cancelled', 'expired'].includes(
        booking.status,
    );

    return (
        <>
            <Head title={`Booking ${booking.code}`} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Booking', href: index().url },
                    { title: booking.code },
                ]}
                title={booking.code}
                description={`${booking.tour ?? '-'} · ${formatTanggal(booking.trip_date)} · ${booking.pax_count} pax`}
                action={
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Kembali
                    </Btn>
                }
            />

            {/* status + actions */}
            <div
                className="tp-card"
                style={{
                    padding: 20,
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    flexWrap: 'wrap',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Badge
                        variant={STATUS_VARIANT[booking.status] ?? 'muted'}
                        dot
                    >
                        {booking.status_label}
                    </Badge>
                    <Badge
                        variant={
                            PAYMENT_VARIANT[booking.payment_status] ?? 'muted'
                        }
                        dot
                    >
                        {booking.payment_status_label}
                    </Badge>
                </div>
                {can.manage && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {booking.status === 'pending' && (
                            <Btn
                                variant="primary"
                                size="sm"
                                icon="check"
                                onClick={() => post(confirm(booking.id).url)}
                            >
                                Konfirmasi
                            </Btn>
                        )}
                        {!isPaid && booking.payment_status === 'unpaid' && (
                            <>
                                <Btn
                                    variant="outline"
                                    size="sm"
                                    icon="wallet"
                                    onClick={() =>
                                        post(cash(booking.id).url, {
                                            type: 'dp',
                                        })
                                    }
                                >
                                    Cash DP
                                </Btn>
                                <Btn
                                    variant="outline"
                                    size="sm"
                                    icon="wallet"
                                    onClick={() =>
                                        post(cash(booking.id).url, {
                                            type: 'full',
                                        })
                                    }
                                >
                                    Cash Lunas
                                </Btn>
                            </>
                        )}
                        {booking.payment_status === 'dp_paid' && (
                            <Btn
                                variant="outline"
                                size="sm"
                                icon="wallet"
                                onClick={() =>
                                    post(cash(booking.id).url, {
                                        type: 'settlement',
                                    })
                                }
                            >
                                Cash Pelunasan
                            </Btn>
                        )}
                        {cancellable && availableSchedules.length > 0 && (
                            <Btn
                                variant="outline"
                                size="sm"
                                icon="calendarClock"
                                onClick={() => setReschedOpen((o) => !o)}
                            >
                                Reschedule
                            </Btn>
                        )}
                        {cancellable && (
                            <Btn
                                variant="danger"
                                size="sm"
                                icon="x"
                                onClick={() => setCancelOpen((o) => !o)}
                            >
                                Batalkan
                            </Btn>
                        )}
                    </div>
                )}
            </div>

            {reschedOpen && can.manage && (
                <div
                    className="tp-card"
                    style={{ padding: 20, marginBottom: 20 }}
                >
                    <Field label="Pindah ke jadwal" required>
                        <SearchSelect
                            value={targetSchedule}
                            onChange={(v) => setTargetSchedule(v)}
                            placeholder="Pilih jadwal tujuan"
                            searchPlaceholder="Cari tanggal jadwal..."
                            options={availableSchedules.map((s) => ({
                                value: String(s.id),
                                label: `${formatTanggal(s.trip_date)} · sisa ${s.remaining} seat`,
                            }))}
                        />
                    </Field>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <Btn
                            variant="primary"
                            size="sm"
                            icon="calendarCheck"
                            disabled={!targetSchedule}
                            onClick={() =>
                                post(reschedule(booking.id).url, {
                                    tour_schedule_id: targetSchedule,
                                })
                            }
                        >
                            Pindahkan
                        </Btn>
                        <Btn
                            variant="ghost"
                            size="sm"
                            onClick={() => setReschedOpen(false)}
                        >
                            Tutup
                        </Btn>
                    </div>
                </div>
            )}

            {cancelOpen && can.manage && (
                <div
                    className="tp-card"
                    style={{
                        padding: 20,
                        marginBottom: 20,
                        borderColor: '#f6caca',
                    }}
                >
                    <Field label="Alasan pembatalan" required>
                        <Textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Contoh: Permintaan customer / cuaca buruk"
                            rows={2}
                        />
                    </Field>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <ConfirmDialog
                            triggerLabel="Konfirmasi Pembatalan"
                            triggerVariant="dangersolid"
                            triggerSize="sm"
                            title="Batalkan booking?"
                            description="Kuota & barang akan dilepas. Tindakan ini tidak bisa dibatalkan."
                            onConfirm={() =>
                                post(cancel(booking.id).url, { reason })
                            }
                        />
                        <Btn
                            variant="ghost"
                            size="sm"
                            onClick={() => setCancelOpen(false)}
                        >
                            Tutup
                        </Btn>
                    </div>
                </div>
            )}

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 360px',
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
                    {/* customer + trip */}
                    <div className="tp-card" style={{ padding: 22 }}>
                        <h3 style={{ fontSize: 15, marginBottom: 16 }}>
                            Pemesan & Trip
                        </h3>
                        {[
                            ['Nama', booking.customer?.name ?? '-'],
                            ['No. HP', booking.customer?.phone ?? '-'],
                            ['Email', booking.customer?.email ?? '-'],
                            ['Tour', booking.tour ?? '-'],
                            ['Tanggal', formatTanggal(booking.trip_date)],
                            ['Meeting point', booking.meeting_point ?? '-'],
                        ].map(([k, v]) => (
                            <div
                                key={k}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontSize: 13.5,
                                    marginBottom: 10,
                                }}
                            >
                                <span className="muted">{k}</span>
                                <span
                                    style={{
                                        fontWeight: 500,
                                        textAlign: 'right',
                                    }}
                                >
                                    {v}
                                </span>
                            </div>
                        ))}
                        {booking.cancel_reason && (
                            <div
                                style={{
                                    marginTop: 8,
                                    padding: 12,
                                    background: '#fef2f2',
                                    borderRadius: 10,
                                    fontSize: 13,
                                    color: '#b91c1c',
                                }}
                            >
                                Alasan batal: {booking.cancel_reason}
                            </div>
                        )}
                    </div>

                    {/* passengers */}
                    <div className="tp-card" style={{ padding: 22 }}>
                        <h3 style={{ fontSize: 15, marginBottom: 14 }}>
                            Penumpang ({booking.passengers.length})
                        </h3>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                            }}
                        >
                            {booking.passengers.map((p, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        fontSize: 13.5,
                                        paddingBottom: 8,
                                        borderBottom: '1px solid var(--border)',
                                    }}
                                >
                                    <span style={{ fontWeight: 500 }}>
                                        {i + 1}. {p.name}
                                    </span>
                                    <span className="muted">
                                        {p.phone ?? '-'}
                                        {p.age ? ` · ${p.age} th` : ''}
                                    </span>
                                </div>
                            ))}
                            {booking.passengers.length === 0 && (
                                <span
                                    className="muted"
                                    style={{ fontSize: 13 }}
                                >
                                    Tidak ada data penumpang.
                                </span>
                            )}
                        </div>
                    </div>

                    {/* rental */}
                    {booking.rental_items.length > 0 && (
                        <div className="tp-card" style={{ padding: 22 }}>
                            <h3 style={{ fontSize: 15, marginBottom: 14 }}>
                                Barang Sewa
                            </h3>
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 10,
                                }}
                            >
                                {booking.rental_items.map((r, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            fontSize: 13.5,
                                        }}
                                    >
                                        <span>
                                            {r.name} × {r.qty}
                                        </span>
                                        <span className="num muted">
                                            {formatRupiah(
                                                r.price_snapshot * r.qty,
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* payments */}
                    <div className="tp-card" style={{ padding: 22 }}>
                        <h3 style={{ fontSize: 15, marginBottom: 14 }}>
                            Riwayat Pembayaran
                        </h3>
                        <div
                            style={{ display: 'flex', flexDirection: 'column' }}
                        >
                            {booking.payments.map((p) => (
                                <div
                                    key={p.code}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns:
                                            '1.2fr 1fr 1fr auto',
                                        gap: 10,
                                        alignItems: 'center',
                                        padding: '10px 0',
                                        borderBottom: '1px solid var(--border)',
                                        fontSize: 13,
                                    }}
                                >
                                    <span
                                        className="num"
                                        style={{ fontWeight: 600 }}
                                    >
                                        {p.code}
                                    </span>
                                    <span className="muted">
                                        {p.type} · {p.method}
                                    </span>
                                    <span className="num">
                                        {p.direction === 'out' ? '−' : ''}
                                        {formatRupiah(p.amount)}
                                    </span>
                                    <Badge
                                        variant={
                                            PAY_STATUS_VARIANT[p.status] ??
                                            'muted'
                                        }
                                    >
                                        {p.status}
                                    </Badge>
                                </div>
                            ))}
                            {booking.payments.length === 0 && (
                                <span
                                    className="muted"
                                    style={{ fontSize: 13 }}
                                >
                                    Belum ada pembayaran.
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* billing summary */}
                <div
                    className="tp-card"
                    style={{ padding: 22, position: 'sticky', top: 20 }}
                >
                    <h3 style={{ fontSize: 16, marginBottom: 16 }}>
                        Rincian Tagihan
                    </h3>
                    <Row
                        label="Subtotal tour"
                        value={formatRupiah(booking.subtotal_tour)}
                    />
                    <Row
                        label="Sewa barang"
                        value={formatRupiah(booking.subtotal_rental)}
                    />
                    <Row
                        label="Deposit"
                        value={formatRupiah(booking.deposit_total)}
                    />
                    {booking.discount > 0 && (
                        <Row
                            label="Diskon"
                            value={`− ${formatRupiah(booking.discount)}`}
                        />
                    )}
                    <hr className="tp-divider" style={{ margin: '12px 0' }} />
                    <Row
                        label="Total"
                        value={formatRupiah(booking.grand_total)}
                        strong
                    />
                    <div
                        style={{
                            marginTop: 14,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 9,
                        }}
                    >
                        <Row
                            label="DP"
                            value={formatRupiah(booking.dp_amount)}
                        />
                        <Row
                            label="Sisa tagihan"
                            value={formatRupiah(booking.remaining)}
                        />
                    </div>
                    {booking.expired_at && booking.status === 'pending' && (
                        <p className="tp-help" style={{ marginTop: 12 }}>
                            Kedaluwarsa:{' '}
                            {formatTanggalWaktu(booking.expired_at)}
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
