import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataTable } from '@/components/tripin/data-table';
import { Badge, Btn, Input, SearchSelect } from '@/components/tripin/ui';
import { formatTanggal } from '@/lib/format';
import { create, destroy, edit, index } from '@/routes/admin/schedules';
import type { Paginated } from '@/types/pagination';

type ScheduleStatus = 'open' | 'full' | 'closed' | 'done' | 'cancelled';

const STATUS: Record<ScheduleStatus, { label: string; variant: string }> = {
    open: { label: 'Buka', variant: 'success' },
    full: { label: 'Penuh', variant: 'amber' },
    closed: { label: 'Ditutup', variant: 'muted' },
    done: { label: 'Selesai', variant: 'navy' },
    cancelled: { label: 'Dibatalkan', variant: 'danger' },
};

interface ScheduleRow {
    id: number;
    trip_date: string;
    quota: number;
    booked_pax: number;
    status: ScheduleStatus;
    note: string | null;
    tour: { id: number; name: string } | null;
}

interface PageProps {
    schedules: Paginated<ScheduleRow>;
    tours: { id: number; name: string }[];
    query: {
        sort: string;
        dir: 'asc' | 'desc';
        tour_id: number | null;
        month: string | null;
    };
}

export default function ScheduleIndex({ schedules, tours, query }: PageProps) {
    const reload = (patch: Record<string, string | number | undefined>) =>
        router.get(
            index().url,
            { ...query, ...patch, page: 1 },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const columns: ColumnDef<ScheduleRow, unknown>[] = [
        {
            id: 'trip_date',
            accessorKey: 'trip_date',
            header: 'Tanggal',
            cell: ({ row }) => (
                <span style={{ fontWeight: 600 }}>
                    {formatTanggal(row.original.trip_date)}
                </span>
            ),
        },
        {
            id: 'tour',
            header: 'Tour',
            cell: ({ row }) => row.original.tour?.name ?? '-',
        },
        {
            id: 'quota',
            accessorKey: 'quota',
            header: 'Kuota',
            cell: ({ row }) => (
                <span className="num">{row.original.quota}</span>
            ),
        },
        {
            id: 'booked_pax',
            accessorKey: 'booked_pax',
            header: 'Terisi',
            cell: ({ row }) => (
                <span
                    className="num"
                    style={{
                        color:
                            row.original.booked_pax >= row.original.quota
                                ? 'var(--accent-soft-text)'
                                : 'var(--muted)',
                    }}
                >
                    {row.original.booked_pax}/{row.original.quota}
                </span>
            ),
        },
        {
            id: 'status',
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <Badge variant={STATUS[row.original.status].variant}>
                    {STATUS[row.original.status].label}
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
                        title="Hapus jadwal?"
                        description={`Jadwal ${row.original.tour?.name ?? ''} tanggal ${formatTanggal(row.original.trip_date)} akan dihapus. Lanjutkan?`}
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

    return (
        <>
            <Head title="Jadwal Trip" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Jadwal Trip' },
                ]}
                title="Jadwal Trip"
                description="Kelola jadwal keberangkatan tour. Gunakan bulk generate untuk membuat banyak tanggal sekaligus."
                action={
                    <Btn
                        variant="primary"
                        icon="calendarPlus"
                        href={create().url}
                    >
                        Tambah Jadwal
                    </Btn>
                }
            />

            <div className="tp-card" style={{ padding: 20 }}>
                <DataTable
                    paginated={schedules}
                    columns={columns}
                    baseUrl={index().url}
                    query={query}
                    sortableColumns={[
                        'trip_date',
                        'quota',
                        'booked_pax',
                        'status',
                    ]}
                    searchPlaceholder="Cari..."
                    emptyMessage="Belum ada jadwal trip"
                    emptyAction={
                        <Btn
                            variant="primary"
                            size="sm"
                            icon="calendarPlus"
                            href={create().url}
                        >
                            Tambah Jadwal
                        </Btn>
                    }
                    toolbar={
                        <>
                            <div style={{ width: 200 }}>
                                <SearchSelect
                                    value={
                                        query.tour_id
                                            ? String(query.tour_id)
                                            : ''
                                    }
                                    placeholder="Semua tour"
                                    searchPlaceholder="Cari tour..."
                                    onChange={(v) =>
                                        reload({ tour_id: v || undefined })
                                    }
                                    options={[
                                        { value: '', label: 'Semua tour' },
                                        ...tours.map((t) => ({
                                            value: String(t.id),
                                            label: t.name,
                                        })),
                                    ]}
                                />
                            </div>
                            <div style={{ width: 160 }}>
                                <Input
                                    type="month"
                                    value={query.month ?? ''}
                                    onChange={(e) =>
                                        reload({
                                            month: e.target.value || undefined,
                                        })
                                    }
                                />
                            </div>
                        </>
                    }
                />
            </div>
        </>
    );
}
