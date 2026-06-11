import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn, Select } from '@/components/tripin/ui';
import { create, destroy, edit, index } from '@/routes/admin/users';
import type { Paginated } from '@/types/pagination';

interface UserRow {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    avatar_url: string | null;
    role: string | null;
    created_at: string | null;
}

interface PageProps {
    users: Paginated<UserRow>;
    roles: string[];
    query: { search: string; sort: string; dir: 'asc' | 'desc'; role: string | null };
}

const ROLE_VARIANT: Record<string, string> = {
    superadmin: 'primary',
    admin: 'info',
    staff: 'muted',
};

const initials = (name: string) =>
    name
        .split(' ')
        .map((w) => w.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();

export default function UserIndex({ users, roles, query }: PageProps) {
    const columns: ColumnDef<UserRow, unknown>[] = [
        {
            id: 'name',
            accessorKey: 'name',
            header: 'Pengguna',
            cell: ({ row }) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {row.original.avatar_url ? (
                        <img src={row.original.avatar_url} alt={row.original.name} style={{ width: 38, height: 38, borderRadius: 10, flex: '0 0 auto', objectFit: 'cover', background: 'var(--primary-soft)' }} />
                    ) : (
                        <div style={{ width: 38, height: 38, borderRadius: 10, flex: '0 0 auto', background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13 }}>
                            {initials(row.original.name)}
                        </div>
                    )}
                    <div>
                        <div style={{ fontWeight: 600 }}>{row.original.name}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{row.original.email}</div>
                    </div>
                </div>
            ),
        },
        {
            id: 'role',
            header: 'Peran',
            cell: ({ row }) =>
                row.original.role ? <Badge variant={ROLE_VARIANT[row.original.role] ?? 'muted'}>{row.original.role}</Badge> : <span className="muted">-</span>,
        },
        {
            id: 'phone',
            header: 'No. HP',
            cell: ({ row }) => <span className="num muted">{row.original.phone ?? '-'}</span>,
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
                        title="Hapus pengguna?"
                        description={`Akun "${row.original.name}" akan dihapus permanen. Lanjutkan?`}
                        onConfirm={() => router.delete(destroy(row.original.id).url, { preserveScroll: true })}
                    />
                </div>
            ),
        },
    ];

    const filterRole = (value: string) => {
        router.get(
            index().url,
            { ...query, role: value || undefined, page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="User & Role" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'User & Role' },
                ]}
                title="User & Role"
                description="Kelola akun operator dan peran aksesnya."
                action={
                    <Btn variant="primary" icon="plus" href={create().url}>
                        Tambah Pengguna
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={users}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={['name', 'email', 'is_active']}
                    searchPlaceholder="Cari nama atau email..."
                    emptyMessage="Belum ada pengguna"
                    emptyAction={
                        <Btn variant="primary" size="sm" icon="plus" href={create().url}>
                            Tambah Pengguna
                        </Btn>
                    }
                    toolbar={
                        <div style={{ width: 180 }}>
                            <Select value={query.role ?? ''} onChange={(e) => filterRole(e.target.value)} placeholder="Semua peran">
                                {roles.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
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
