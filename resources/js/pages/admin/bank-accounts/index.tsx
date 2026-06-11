import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn } from '@/components/tripin/ui';
import { create, destroy, edit, index } from '@/routes/admin/bank-accounts';
import type { Paginated } from '@/types/pagination';

interface BankAccountRow {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
    is_active: boolean;
}

interface PageProps {
    accounts: Paginated<BankAccountRow>;
    query: { search: string; sort: string; dir: 'asc' | 'desc' };
}

export default function BankAccountIndex({ accounts, query }: PageProps) {
    const columns: ColumnDef<BankAccountRow, unknown>[] = [
        {
            id: 'bank_name',
            accessorKey: 'bank_name',
            header: 'Bank',
            cell: ({ row }) => <span style={{ fontWeight: 600 }}>{row.original.bank_name}</span>,
        },
        {
            id: 'account_number',
            header: 'No. Rekening',
            cell: ({ row }) => <span className="num">{row.original.account_number}</span>,
        },
        {
            id: 'account_holder',
            accessorKey: 'account_holder',
            header: 'Atas Nama',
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
                        title="Hapus rekening bank?"
                        description={`Rekening ${row.original.bank_name} a.n. ${row.original.account_holder} akan dihapus. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Rekening Bank" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Rekening Bank' },
                ]}
                title="Rekening Bank"
                description="Daftar rekening tujuan transfer manual untuk pembayaran customer."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah Rekening
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={accounts}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['bank_name', 'account_holder', 'is_active', 'created_at']}
                    searchPlaceholder="Cari bank / no. rekening / nama..."
                    emptyMessage="Belum ada rekening bank"
                    emptyAction={
                        <Btn variant="primary" size="sm" icon="plus" href={create().url}>
                            Tambah Rekening
                        </Btn>
                    }
                />
            </div>
        </>
    );
}
