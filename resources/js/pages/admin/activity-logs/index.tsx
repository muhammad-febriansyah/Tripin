import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Select } from '@/components/tripin/ui';
import { formatTanggalWaktu } from '@/lib/format';
import { index } from '@/routes/admin/activity-logs';
import type { Paginated } from '@/types/pagination';

interface ActivityRow {
    id: number;
    description: string | null;
    event: string | null;
    log_name: string | null;
    subject: string | null;
    causer: string | null;
    created_at: string | null;
}

interface PageProps {
    logs: Paginated<ActivityRow>;
    events: string[];
    query: { search: string; dir: 'asc' | 'desc'; event: string | null };
}

const EVENT_VARIANT: Record<string, string> = {
    created: 'success',
    updated: 'info',
    deleted: 'danger',
    restored: 'warning',
};

export default function ActivityLogIndex({ logs, events, query }: PageProps) {
    const columns: ColumnDef<ActivityRow, unknown>[] = [
        {
            id: 'created_at',
            header: 'Waktu',
            cell: ({ row }) => <span className="num muted" style={{ whiteSpace: 'nowrap' }}>{formatTanggalWaktu(row.original.created_at)}</span>,
        },
        {
            id: 'description',
            header: 'Aktivitas',
            cell: ({ row }) => <span style={{ fontWeight: 500 }}>{row.original.description ?? '-'}</span>,
        },
        {
            id: 'event',
            header: 'Event',
            cell: ({ row }) =>
                row.original.event ? (
                    <Badge variant={EVENT_VARIANT[row.original.event] ?? 'muted'}>{row.original.event}</Badge>
                ) : (
                    <span className="muted">-</span>
                ),
        },
        {
            id: 'subject',
            header: 'Modul',
            cell: ({ row }) => <span className="muted">{row.original.subject ?? row.original.log_name ?? '-'}</span>,
        },
        {
            id: 'causer',
            header: 'Oleh',
            cell: ({ row }) => <span>{row.original.causer ?? 'Sistem'}</span>,
        },
    ];

    const filterEvent = (value: string) => {
        router.get(
            index().url,
            { ...query, event: value || undefined, page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Log Aktivitas" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Log Aktivitas' },
                ]}
                title="Log Aktivitas"
                description="Riwayat aktivitas operator pada sistem (hanya baca)."
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={logs}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    searchPlaceholder="Cari aktivitas..."
                    emptyMessage="Belum ada aktivitas tercatat"
                    toolbar={
                        <div style={{ width: 200 }}>
                            <Select value={query.event ?? ''} onChange={(e) => filterEvent(e.target.value)} placeholder="Semua event">
                                {events.map((ev) => (
                                    <option key={ev} value={ev}>
                                        {ev}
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
