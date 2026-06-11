import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn, Select } from '@/components/tripin/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { create, index, show } from '@/routes/admin/bookings';
import type { Paginated } from '@/types/pagination';

interface BookingRow {
    id: number;
    code: string;
    customer: string | null;
    phone: string | null;
    tour: string | null;
    trip_date: string | null;
    pax_count: number;
    grand_total: number;
    status: string;
    payment_status: string;
}

interface Opt {
    value: string;
    label: string;
}

interface PageProps {
    bookings: Paginated<BookingRow>;
    statuses: Opt[];
    paymentStatuses: Opt[];
    query: { search: string; sort: string; dir: 'asc' | 'desc'; status: string | null; payment_status: string | null };
}

export const STATUS_VARIANT: Record<string, string> = {
    pending: 'warning',
    confirmed: 'info',
    checked_in: 'primary',
    completed: 'success',
    cancelled: 'muted',
    expired: 'danger',
};

export const PAYMENT_VARIANT: Record<string, string> = {
    unpaid: 'muted',
    dp_paid: 'warning',
    paid: 'success',
    refunded: 'info',
};

export default function BookingIndex({ bookings, statuses, paymentStatuses, query }: PageProps) {
    const { can } = usePermissions();
    const reload = (patch: Record<string, string | undefined>) => {
        router.get(index().url, { ...query, ...patch, page: 1 }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const columns: ColumnDef<BookingRow, unknown>[] = [
        {
            id: 'code',
            accessorKey: 'code',
            header: 'Kode',
            cell: ({ row }) => <span className="num" style={{ fontWeight: 600 }}>{row.original.code}</span>,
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
            id: 'tour',
            header: 'Trip',
            cell: ({ row }) => (
                <div>
                    <div style={{ fontSize: 13.5 }}>{row.original.tour ?? '-'}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{formatTanggal(row.original.trip_date)} · {row.original.pax_count} pax</div>
                </div>
            ),
        },
        {
            id: 'grand_total',
            accessorKey: 'grand_total',
            header: 'Total',
            cell: ({ row }) => <span className="num">{formatRupiah(row.original.grand_total)}</span>,
        },
        {
            id: 'status',
            header: 'Status',
            cell: ({ row }) => <Badge variant={STATUS_VARIANT[row.original.status] ?? 'muted'} dot>{statuses.find((s) => s.value === row.original.status)?.label ?? row.original.status}</Badge>,
        },
        {
            id: 'payment_status',
            header: 'Bayar',
            cell: ({ row }) => <Badge variant={PAYMENT_VARIANT[row.original.payment_status] ?? 'muted'} dot>{paymentStatuses.find((s) => s.value === row.original.payment_status)?.label ?? row.original.payment_status}</Badge>,
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Btn variant="outline" size="sm" icon="eye" href={show(row.original.id).url}>
                        Detail
                    </Btn>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Booking" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Booking' }]}
                title="Booking"
                description="Semua pesanan trip — pantau status & pembayaran."
                action={
                    can('bookings.manage') ? (
                        <Btn variant="primary" icon="plus" href={create().url}>
                            Booking Walk-in
                        </Btn>
                    ) : undefined
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={bookings}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['code', 'grand_total']}
                    searchPlaceholder="Cari kode / nama / HP..."
                    emptyMessage="Belum ada booking"
                    toolbar={
                        <div style={{ display: 'flex', gap: 8 }}>
                            <div style={{ width: 160 }}>
                                <Select value={query.status ?? ''} onChange={(e) => reload({ status: e.target.value || undefined })} placeholder="Semua status">
                                    {statuses.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </Select>
                            </div>
                            <div style={{ width: 160 }}>
                                <Select value={query.payment_status ?? ''} onChange={(e) => reload({ payment_status: e.target.value || undefined })} placeholder="Semua bayar">
                                    {paymentStatuses.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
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
