import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Select } from '@/components/tripin/ui';
import { formatRupiah, formatTanggalWaktu } from '@/lib/format';
import { show } from '@/routes/admin/bookings';
import { index } from '@/routes/admin/payments';
import type { Paginated } from '@/types/pagination';

interface PaymentRow {
    id: number;
    code: string;
    booking_code: string | null;
    booking_id: number | null;
    customer: string | null;
    type: string;
    method: string;
    amount: number;
    direction: string;
    status: string;
    paid_at: string | null;
    created_at: string | null;
}

interface Opt {
    value: string;
    label: string;
}

interface PageProps {
    payments: Paginated<PaymentRow>;
    statuses: Opt[];
    methods: Opt[];
    types: Opt[];
    query: { search: string; sort: string; dir: 'asc' | 'desc'; status: string | null; method: string | null };
}

const PAY_STATUS_VARIANT: Record<string, string> = {
    pending: 'muted',
    waiting_verification: 'warning',
    paid: 'success',
    rejected: 'danger',
    expired: 'danger',
    failed: 'danger',
};

export default function PaymentIndex({ payments, statuses, methods, types, query }: PageProps) {
    const reload = (patch: Record<string, string | undefined>) =>
        router.get(index().url, { ...query, ...patch, page: 1 }, { preserveState: true, preserveScroll: true, replace: true });

    const labelOf = (list: Opt[], v: string) => list.find((o) => o.value === v)?.label ?? v;

    const columns: ColumnDef<PaymentRow, unknown>[] = [
        {
            id: 'code',
            accessorKey: 'code',
            header: 'Kode',
            cell: ({ row }) => (
                <div>
                    <div className="num" style={{ fontWeight: 600 }}>{row.original.code}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{labelOf(types, row.original.type)}</div>
                </div>
            ),
        },
        {
            id: 'booking',
            header: 'Booking',
            cell: ({ row }) =>
                row.original.booking_id ? (
                    <Link href={show(row.original.booking_id).url}>
                        <div className="num" style={{ fontWeight: 600 }}>{row.original.booking_code}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{row.original.customer}</div>
                    </Link>
                ) : (
                    <span className="muted">-</span>
                ),
        },
        {
            id: 'method',
            header: 'Metode',
            cell: ({ row }) => <span style={{ fontSize: 13 }}>{labelOf(methods, row.original.method)}</span>,
        },
        {
            id: 'amount',
            accessorKey: 'amount',
            header: 'Nominal',
            cell: ({ row }) => (
                <span className="num" style={{ color: row.original.direction === 'out' ? 'var(--danger)' : 'var(--text)' }}>
                    {row.original.direction === 'out' ? '− ' : ''}
                    {formatRupiah(row.original.amount)}
                </span>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            cell: ({ row }) => <Badge variant={PAY_STATUS_VARIANT[row.original.status] ?? 'muted'} dot>{labelOf(statuses, row.original.status)}</Badge>,
        },
        {
            id: 'created_at',
            header: 'Waktu',
            cell: ({ row }) => <span className="num muted" style={{ fontSize: 12 }}>{formatTanggalWaktu(row.original.paid_at ?? row.original.created_at)}</span>,
        },
    ];

    return (
        <>
            <Head title="Semua Pembayaran" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Semua Pembayaran' }]}
                title="Semua Pembayaran"
                description="Riwayat seluruh transaksi pembayaran masuk & keluar."
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={payments}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['code', 'amount']}
                    searchPlaceholder="Cari kode pembayaran / booking..."
                    emptyMessage="Belum ada pembayaran"
                    toolbar={
                        <div style={{ display: 'flex', gap: 8 }}>
                            <div style={{ width: 170 }}>
                                <Select value={query.status ?? ''} onChange={(e) => reload({ status: e.target.value || undefined })} placeholder="Semua status">
                                    {statuses.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </Select>
                            </div>
                            <div style={{ width: 160 }}>
                                <Select value={query.method ?? ''} onChange={(e) => reload({ method: e.target.value || undefined })} placeholder="Semua metode">
                                    {methods.map((m) => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </Select>
                            </div>
                        </div>
                    }
                />
            </div>
        </>
    );
}
