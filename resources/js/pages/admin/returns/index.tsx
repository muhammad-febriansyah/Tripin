import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DataTable } from '@/components/tripin/data-table';
import { Btn } from '@/components/tripin/ui';
import { formatRupiah } from '@/lib/format';
import { index, show } from '@/routes/admin/returns';
import type { Paginated } from '@/types/pagination';

interface BookingRow {
    id: number;
    code: string;
    deposit_total: number;
    customer: { name: string; phone: string } | null;
    tour_schedule: { tour: { name: string } | null } | null;
}

interface PageProps {
    bookings: Paginated<BookingRow>;
    query: { search: string | null };
}

export default function ReturnIndex({ bookings, query }: PageProps) {
    const columns: ColumnDef<BookingRow, unknown>[] = [
        { id: 'code', accessorKey: 'code', header: 'Kode', cell: ({ row }) => <span className="num" style={{ fontWeight: 600 }}>{row.original.code}</span> },
        { id: 'customer', header: 'Customer', cell: ({ row }) => row.original.customer?.name ?? '-' },
        { id: 'tour', header: 'Tour', cell: ({ row }) => row.original.tour_schedule?.tour?.name ?? '-' },
        { id: 'deposit', header: 'Deposit', cell: ({ row }) => <span className="num">{formatRupiah(row.original.deposit_total)}</span> },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Btn variant="primary" size="sm" icon="packageCheck" href={show(row.original.id).url}>
                        Proses
                    </Btn>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Pengembalian Barang" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Pengembalian Barang' },
                ]}
                title="Pengembalian Barang"
                description="Booking yang sudah check-in dengan barang sewa belum kembali."
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={bookings}
                    columns={columns}
                    baseUrl={index().url}
                    query={{ search: query.search ?? undefined }}
                    searchPlaceholder="Cari kode / nama..."
                    emptyMessage="Tidak ada barang yang perlu dikembalikan"
                />
            </div>
        </>
    );
}
