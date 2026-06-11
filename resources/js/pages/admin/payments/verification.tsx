import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Btn, Field, Textarea } from '@/components/tripin/ui';
import { formatRupiah, formatTanggalWaktu } from '@/lib/format';
import { show } from '@/routes/admin/bookings';
import { reject, verification, verify } from '@/routes/admin/payments';
import type { Paginated } from '@/types/pagination';

interface PaymentRow {
    id: number;
    code: string;
    type: string;
    amount: number;
    proof_url: string | null;
    created_at: string | null;
    booking_code: string | null;
    booking_id: number | null;
    customer: string | null;
    phone: string | null;
}

export default function PaymentVerification({ payments }: { payments: Paginated<PaymentRow> }) {
    const [rejecting, setRejecting] = useState<PaymentRow | null>(null);
    const [reason, setReason] = useState('');

    const columns: ColumnDef<PaymentRow, unknown>[] = [
        {
            id: 'code',
            header: 'Pembayaran',
            cell: ({ row }) => (
                <div>
                    <div className="num" style={{ fontWeight: 600 }}>{row.original.code}</div>
                    <div className="muted" style={{ fontSize: 12, textTransform: 'capitalize' }}>{row.original.type}</div>
                </div>
            ),
        },
        {
            id: 'booking',
            header: 'Booking',
            cell: ({ row }) =>
                row.original.booking_id ? (
                    <Link href={show(row.original.booking_id).url} className="num" style={{ fontWeight: 600 }}>
                        {row.original.booking_code}
                    </Link>
                ) : (
                    <span className="muted">-</span>
                ),
        },
        {
            id: 'customer',
            header: 'Customer',
            cell: ({ row }) => (
                <div>
                    <div style={{ fontWeight: 500 }}>{row.original.customer ?? '-'}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{row.original.phone}</div>
                </div>
            ),
        },
        {
            id: 'amount',
            header: 'Nominal',
            cell: ({ row }) => <span className="num">{formatRupiah(row.original.amount)}</span>,
        },
        {
            id: 'proof',
            header: 'Bukti',
            cell: ({ row }) =>
                row.original.proof_url ? (
                    <a href={row.original.proof_url} target="_blank" rel="noreferrer" className="tp-btn tp-btn--outline tp-btn--sm" style={{ textDecoration: 'none' }}>
                        Lihat Bukti
                    </a>
                ) : (
                    <span className="muted" style={{ fontSize: 12 }}>Tanpa bukti</span>
                ),
        },
        {
            id: 'created_at',
            header: 'Masuk',
            cell: ({ row }) => <span className="num muted" style={{ fontSize: 12 }}>{formatTanggalWaktu(row.original.created_at)}</span>,
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <ConfirmDialog
                        triggerLabel="Terima"
                        triggerVariant="primary"
                        triggerIcon="badgeCheck"
                        triggerSize="sm"
                        title="Terima pembayaran?"
                        description={`Pembayaran ${row.original.code} (${formatRupiah(row.original.amount)}) akan ditandai lunas & booking diperbarui.`}
                        confirmLabel="Ya, terima"
                        onConfirm={() => router.post(verify(row.original.id).url, {}, { preserveScroll: true })}
                    />
                    <Btn variant="danger" size="sm" icon="x" onClick={() => {
 setRejecting(row.original); setReason(''); 
}}>
                        Tolak
                    </Btn>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Verifikasi Pembayaran" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Verifikasi Pembayaran' }]}
                title="Verifikasi Pembayaran"
                description="Tinjau bukti transfer manual lalu terima atau tolak."
            />

            {rejecting && (
                <div className="tp-card" style={{ padding: 20, marginBottom: 20, borderColor: '#f6caca' }}>
                    <h3 style={{ fontSize: 15, marginBottom: 12 }}>Tolak pembayaran {rejecting.code}</h3>
                    <Field label="Alasan penolakan" required>
                        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: nominal tidak sesuai / bukti tidak jelas" rows={2} />
                    </Field>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <ConfirmDialog
                            triggerLabel="Konfirmasi Tolak"
                            triggerVariant="dangersolid"
                            triggerSize="sm"
                            title="Tolak pembayaran?"
                            description="Customer bisa mengunggah ulang bukti."
                            onConfirm={() => {
                                router.post(reject(rejecting.id).url, { reason }, { preserveScroll: true, onSuccess: () => setRejecting(null) });
                            }}
                        />
                        <Btn variant="ghost" size="sm" onClick={() => setRejecting(null)}>
                            Batal
                        </Btn>
                    </div>
                </div>
            )}

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={payments}
                    columns={columns}
                    baseUrl={verification().url}
                    emptyMessage="Tidak ada pembayaran menunggu verifikasi"
                />
            </div>
        </>
    );
}
