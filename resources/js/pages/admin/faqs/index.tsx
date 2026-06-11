import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn } from '@/components/tripin/ui';
import { create, destroy, edit, index } from '@/routes/admin/faqs';
import type { Paginated } from '@/types/pagination';

interface FaqRow {
    id: number;
    question: string;
    sort_order: number;
    is_active: boolean;
    created_at: string;
}

interface PageProps {
    faqs: Paginated<FaqRow>;
    query: { search: string; sort: string; dir: 'asc' | 'desc' };
}

export default function FaqIndex({ faqs, query }: PageProps) {
    const columns: ColumnDef<FaqRow, unknown>[] = [
        {
            id: 'sort_order',
            accessorKey: 'sort_order',
            header: 'Urutan',
            cell: ({ row }) => <span className="num muted">{row.original.sort_order}</span>,
        },
        {
            id: 'question',
            accessorKey: 'question',
            header: 'Pertanyaan',
            cell: ({ row }) => <span style={{ fontWeight: 600 }}>{row.original.question}</span>,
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
                    <Btn variant="primary" size="sm" icon="pencil" href={edit(row.original.id).url}>
                        Edit
                    </Btn>
                    <ConfirmDialog
                        triggerLabel="Hapus"
                        title="Hapus FAQ?"
                        description={`Pertanyaan "${row.original.question}" akan dihapus permanen. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="FAQ" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'FAQ' },
                ]}
                title="FAQ"
                description="Kelola pertanyaan yang sering diajukan pelanggan."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah FAQ
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={faqs}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['question', 'sort_order', 'is_active']}
                    searchPlaceholder="Cari pertanyaan..."
                    emptyMessage="Belum ada FAQ"
                    emptyAction={
                        <Btn variant="primary" size="sm" icon="plus" href={create().url}>
                            Tambah FAQ
                        </Btn>
                    }
                />
            </div>
        </>
    );
}
