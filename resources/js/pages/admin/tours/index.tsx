import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn, Select } from '@/components/tripin/ui';
import { formatRupiah } from '@/lib/format';
import { create, destroy, edit, index, show } from '@/routes/admin/tours';
import type { Paginated } from '@/types/pagination';

interface TourRow {
    id: number;
    name: string;
    slug: string;
    pricing_type: 'open_trip' | 'private_trip';
    price_per_pax: number | null;
    price_private: number | null;
    max_pax: number;
    is_active: boolean;
    category: { id: number; name: string } | null;
}

interface Category {
    id: number;
    name: string;
}

interface PageProps {
    tours: Paginated<TourRow>;
    categories: Category[];
    query: { search: string; sort: string; dir: 'asc' | 'desc'; category_id: number | null };
}

export default function TourIndex({ tours, categories, query }: PageProps) {
    const columns: ColumnDef<TourRow, unknown>[] = [
        {
            id: 'name',
            accessorKey: 'name',
            header: 'Nama Tour',
            cell: ({ row }) => (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 600 }}>{row.original.name}</span>
                    <span className="muted" style={{ fontSize: 12 }}>
                        {row.original.category?.name ?? '-'}
                    </span>
                </div>
            ),
        },
        {
            id: 'pricing_type',
            accessorKey: 'pricing_type',
            header: 'Tipe',
            cell: ({ row }) =>
                row.original.pricing_type === 'open_trip' ? (
                    <Badge variant="primarysoft">Open Trip</Badge>
                ) : (
                    <Badge variant="navy">Private Trip</Badge>
                ),
        },
        {
            id: 'price',
            header: 'Harga',
            cell: ({ row }) =>
                row.original.pricing_type === 'open_trip' ? (
                    <span className="num">
                        {formatRupiah(row.original.price_per_pax)}
                        <span className="muted" style={{ fontSize: 12 }}>
                            /pax
                        </span>
                    </span>
                ) : (
                    <span className="num">{formatRupiah(row.original.price_private)}</span>
                ),
        },
        {
            id: 'max_pax',
            header: 'Kapasitas',
            cell: ({ row }) => (
                <span className="num">
                    {row.original.max_pax} <span className="muted" style={{ fontSize: 12 }}>pax</span>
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
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <Btn variant="outline" size="sm" icon="eye" href={show(row.original.id).url}>
                        Detail
                    </Btn>
                    <Btn variant="primary" size="sm" icon="pencil" href={edit(row.original.id).url}>
                        Edit
                    </Btn>
                    <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus tour?"
                        description={`Tour "${row.original.name}" akan dihapus. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Tour" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Tour' },
                ]}
                title="Tour"
                description="Kelola paket tour (open trip & private trip) beserta fasilitas dan itinerary."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah Tour
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={tours}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['name', 'pricing_type', 'is_active', 'created_at']}
                    searchPlaceholder="Cari nama tour..."
                    emptyMessage="Belum ada tour"
                    emptyAction={
                        <Btn variant="primary" size="sm" icon="plus" href={create().url}>
                            Tambah Tour
                        </Btn>
                    }
                    toolbar={
                        <div style={{ width: 200 }}>
                            <Select
                                value={query.category_id ? String(query.category_id) : ''}
                                placeholder="Semua kategori"
                                onChange={(e) =>
                                    router.get(
                                        index().url,
                                        { ...query, category_id: e.target.value || undefined, page: 1 },
                                        { preserveState: true, preserveScroll: true, replace: true },
                                    )
                                }
                            >
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </Select>
                        </div>
                    }
                />
            </div>
        </>
    );
}
