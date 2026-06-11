import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Icon } from '@/components/tripin/icon';
import { Badge, Btn } from '@/components/tripin/ui';
import { approve, destroy, index, unapprove } from '@/routes/admin/testimonials';
import type { Paginated } from '@/types/pagination';

interface TestimonialRow {
    id: number;
    name: string;
    meta: string | null;
    avatar_url: string | null;
    rating: number;
    message: string;
    is_approved: boolean;
    created_at: string | null;
}

interface PageProps {
    testimonials: Paginated<TestimonialRow>;
    query: { search: string; status: string; sort: string; dir: 'asc' | 'desc' };
    counts: { pending: number; approved: number };
}

function Stars({ rating }: { rating: number }) {
    return (
        <span style={{ display: 'inline-flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map((n) => (
                <Icon key={n} name="star" size={14} color="#F59E0B" fill={rating >= n ? '#F59E0B' : 'none'} />
            ))}
        </span>
    );
}

export default function TestimonialIndex({ testimonials, query, counts }: PageProps) {
    const filterTo = (status: string) => {
        router.get(index().url, { search: query.search || undefined, status: status || undefined }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const tabs: { value: string; label: string; count?: number }[] = [
        { value: '', label: 'Semua' },
        { value: 'pending', label: 'Menunggu', count: counts.pending },
        { value: 'approved', label: 'Tayang', count: counts.approved },
    ];

    const columns: ColumnDef<TestimonialRow, unknown>[] = [
        {
            id: 'name',
            accessorKey: 'name',
            header: 'Pelanggan',
            cell: ({ row }) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {row.original.avatar_url ? (
                        <img src={row.original.avatar_url} alt={row.original.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                        <span style={{ display: 'flex', width: 36, height: 36, borderRadius: '50%', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', fontWeight: 700, fontSize: 14 }}>
                            {row.original.name.charAt(0).toUpperCase()}
                        </span>
                    )}
                    <div>
                        <div style={{ fontWeight: 600 }}>{row.original.name}</div>
                        {row.original.meta && <div className="muted" style={{ fontSize: 12 }}>{row.original.meta}</div>}
                    </div>
                </div>
            ),
        },
        {
            id: 'rating',
            accessorKey: 'rating',
            header: 'Rating',
            cell: ({ row }) => <Stars rating={row.original.rating} />,
        },
        {
            id: 'message',
            header: 'Testimoni',
            cell: ({ row }) => (
                <span style={{ display: 'block', maxWidth: 360, color: 'var(--muted)', fontSize: 13 }}>{row.original.message}</span>
            ),
        },
        {
            id: 'is_approved',
            accessorKey: 'is_approved',
            header: 'Status',
            cell: ({ row }) =>
                row.original.is_approved ? (
                    <Badge variant="success" dot>
                        Tayang
                    </Badge>
                ) : (
                    <Badge variant="amber" dot>
                        Menunggu
                    </Badge>
                ),
        },
        {
            id: 'created_at',
            accessorKey: 'created_at',
            header: 'Tanggal',
            cell: ({ row }) => <span className="muted num">{row.original.created_at ?? '-'}</span>,
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    {row.original.is_approved ? (
                        <Btn variant="outline" size="sm" icon="eyeOff" onClick={() => router.post(unapprove(row.original.id).url, {}, { preserveScroll: true })}>
                            Sembunyikan
                        </Btn>
                    ) : (
                        <Btn variant="primary" size="sm" icon="check" onClick={() => router.post(approve(row.original.id).url, {}, { preserveScroll: true })}>
                            Tayangkan
                        </Btn>
                    )}
                    <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus testimoni?"
                        description={`Testimoni dari "${row.original.name}" akan dihapus permanen. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Testimoni" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Testimoni' },
                ]}
                title="Testimoni"
                description="Moderasi testimoni pelanggan sebelum tayang di halaman utama."
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={testimonials}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['name', 'rating', 'is_approved', 'created_at']}
                    searchPlaceholder="Cari nama atau isi testimoni..."
                    emptyMessage="Belum ada testimoni"
                    toolbar={
                        <div style={{ display: 'flex', gap: 6 }}>
                            {tabs.map((t) => {
                                const active = query.status === t.value;

                                return (
                                    <Link
                                        key={t.value || 'all'}
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            filterTo(t.value);
                                        }}
                                        className={`tp-btn tp-btn--sm ${active ? 'tp-btn--primary' : 'tp-btn--outline'}`}
                                    >
                                        {t.label}
                                        {typeof t.count === 'number' && (
                                            <span style={{ marginLeft: 6, fontVariantNumeric: 'tabular-nums', opacity: 0.85 }}>{t.count}</span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    }
                />
            </div>
        </>
    );
}
