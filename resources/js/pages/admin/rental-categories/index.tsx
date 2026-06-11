import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn } from '@/components/tripin/ui';
import { formatTanggal } from '@/lib/format';
import { create, destroy, edit, index } from '@/routes/admin/rental-categories';
import type { Paginated } from '@/types/pagination';

interface RentalCategoryRow {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
    items_count: number;
    created_at: string;
}

interface PageProps {
    categories: Paginated<RentalCategoryRow>;
    query: { search: string; sort: string; dir: 'asc' | 'desc' };
}

export default function RentalCategoryIndex({ categories, query }: PageProps) {
    const columns: ColumnDef<RentalCategoryRow, unknown>[] = [
        {
            id: 'name',
            accessorKey: 'name',
            header: 'Nama Kategori',
            cell: ({ row }) => <span style={{ fontWeight: 600 }}>{row.original.name}</span>,
        },
        {
            id: 'items_count',
            header: 'Jumlah Barang',
            cell: ({ row }) => <span className="num">{row.original.items_count}</span>,
        },
        {
            id: 'is_active',
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) =>
                row.original.is_active ? (
                    <Badge variant="success" dot>
                        Aktif
                    </Badge>
                ) : (
                    <Badge variant="muted" dot>
                        Nonaktif
                    </Badge>
                ),
        },
        {
            id: 'created_at',
            accessorKey: 'created_at',
            header: 'Dibuat',
            cell: ({ row }) => <span className="muted">{formatTanggal(row.original.created_at)}</span>,
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <Btn variant="primary" size="sm" icon="pencil" href={edit(row.original.id).url}>
                        Edit
                    </Btn>
                    <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus kategori rental?"
                        description={`Kategori "${row.original.name}" akan dihapus permanen. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Kategori Rental" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Kategori Rental' },
                ]}
                title="Kategori Rental"
                description="Kelola kategori barang sewa (snorkeling gear, kamera, dll)."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah Kategori
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={categories}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['name', 'is_active', 'created_at']}
                    searchPlaceholder="Cari nama kategori..."
                    emptyMessage="Belum ada kategori rental"
                    emptyAction={
                        <Btn variant="primary" size="sm" icon="plus" href={create().url}>
                            Tambah Kategori
                        </Btn>
                    }
                />
            </div>
        </>
    );
}
