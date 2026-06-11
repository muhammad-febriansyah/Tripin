import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn, SearchSelect } from '@/components/tripin/ui';
import { formatRupiah } from '@/lib/format';
import { create, destroy, edit, index } from '@/routes/admin/rental-items';
import { index as unitsIndex } from '@/routes/admin/rental-items/units';
import type { Paginated } from '@/types/pagination';

interface RentalItemRow {
    id: number;
    name: string;
    image_path: string | null;
    price_per_trip: number;
    deposit_amount: number;
    stock_qty: number;
    track_units: boolean;
    is_active: boolean;
    units_count: number;
    category: { id: number; name: string } | null;
}

interface CategoryOption {
    id: number;
    name: string;
}

interface PageProps {
    items: Paginated<RentalItemRow>;
    categories: CategoryOption[];
    query: {
        search: string;
        sort: string;
        dir: 'asc' | 'desc';
        category_id: number | null;
    };
}

export default function RentalItemIndex({
    items,
    categories,
    query,
}: PageProps) {
    const columns: ColumnDef<RentalItemRow, unknown>[] = [
        {
            id: 'name',
            accessorKey: 'name',
            header: 'Barang',
            cell: ({ row }) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                        style={{
                            width: 40,
                            height: 40,
                            borderRadius: 9,
                            flex: '0 0 auto',
                            overflow: 'hidden',
                            background: 'var(--primary-faint)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {row.original.image_path ? (
                            <img
                                src={`/storage/${row.original.image_path}`}
                                alt={row.original.name}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                }}
                            />
                        ) : (
                            <span className="muted" style={{ fontSize: 10 }}>
                                IMG
                            </span>
                        )}
                    </div>
                    <div>
                        <div style={{ fontWeight: 600 }}>
                            {row.original.name}
                        </div>
                        <div className="muted" style={{ fontSize: 12 }}>
                            {row.original.category?.name ?? '-'}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            id: 'price_per_trip',
            accessorKey: 'price_per_trip',
            header: 'Harga / trip',
            cell: ({ row }) => (
                <span className="num">
                    {formatRupiah(row.original.price_per_trip)}
                </span>
            ),
        },
        {
            id: 'deposit_amount',
            header: 'Deposit',
            cell: ({ row }) => (
                <span className="num muted">
                    {formatRupiah(row.original.deposit_amount)}
                </span>
            ),
        },
        {
            id: 'stock_qty',
            accessorKey: 'stock_qty',
            header: 'Stok',
            cell: ({ row }) => (
                <span className="num">
                    {row.original.stock_qty}
                    {row.original.track_units && (
                        <Badge variant="info" style={{ marginLeft: 8 }}>
                            {row.original.units_count} unit
                        </Badge>
                    )}
                </span>
            ),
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
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div
                    style={{
                        display: 'flex',
                        gap: 8,
                        justifyContent: 'flex-end',
                    }}
                >
                    {row.original.track_units && (
                        <Btn
                            variant="outline"
                            size="sm"
                            icon="backpack"
                            href={unitsIndex(row.original.id).url}
                        >
                            Unit
                        </Btn>
                    )}
                    <Btn
                        variant="primary"
                        size="sm"
                        icon="pencil"
                        href={edit(row.original.id).url}
                    >
                        Edit
                    </Btn>
                    <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus barang rental?"
                        description={`Barang "${row.original.name}" akan dihapus permanen. Lanjutkan?`}
                        onConfirm={() =>
                            router.delete(destroy(row.original.id).url, {
                                preserveScroll: true,
                            })
                        }
                    />
                </div>
            ),
        },
    ];

    const filterCategory = (value: string) => {
        router.get(
            index().url,
            { ...query, category_id: value || undefined, page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Barang Rental" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Barang Rental' },
                ]}
                title="Barang Rental"
                description="Kelola perlengkapan sewa (snorkel set, fin, life jacket, GoPro, dll)."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah Barang
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={items}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={[
                        'name',
                        'price_per_trip',
                        'stock_qty',
                        'is_active',
                    ]}
                    searchPlaceholder="Cari nama barang..."
                    emptyMessage="Belum ada barang rental"
                    emptyAction={
                        <Btn
                            variant="primary"
                            size="sm"
                            icon="plus"
                            href={create().url}
                        >
                            Tambah Barang
                        </Btn>
                    }
                    toolbar={
                        <div style={{ width: 220 }}>
                            <SearchSelect
                                value={
                                    query.category_id
                                        ? String(query.category_id)
                                        : ''
                                }
                                onChange={(v) => filterCategory(v)}
                                placeholder="Semua kategori"
                                searchPlaceholder="Cari kategori..."
                                options={[
                                    { value: '', label: 'Semua kategori' },
                                    ...categories.map((c) => ({
                                        value: String(c.id),
                                        label: c.name,
                                    })),
                                ]}
                            />
                        </div>
                    }
                />
            </div>
        </>
    );
}
