import { router } from '@inertiajs/react';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';
import { Btn, Input } from '@/components/tripin/ui';
import type { Paginated } from '@/types/pagination';

export interface DataTableProps<TData> {
    paginated: Paginated<TData>;
    columns: ColumnDef<TData, unknown>[];
    /** URL endpoint index (Wayfinder) untuk reload server-side. */
    baseUrl: string;
    query?: { search?: string; sort?: string; dir?: 'asc' | 'desc' };
    /** Kunci kolom yang boleh di-sort server-side. */
    sortableColumns?: string[];
    searchPlaceholder?: string;
    /** Filter tambahan di toolbar (Select dsb). */
    toolbar?: React.ReactNode;
    emptyMessage?: string;
    emptyAction?: React.ReactNode;
}

const RELOAD = { preserveState: true, preserveScroll: true, replace: true } as const;

export function DataTable<TData>({
    paginated,
    columns,
    baseUrl,
    query = {},
    sortableColumns = [],
    searchPlaceholder = 'Cari...',
    toolbar,
    emptyMessage = 'Belum ada data',
    emptyAction,
}: DataTableProps<TData>) {
    const [search, setSearch] = React.useState(query.search ?? '');
    const [loading, setLoading] = React.useState(false);
    const firstRender = React.useRef(true);

    const reload = React.useCallback(
        (params: Record<string, string | number | undefined>) => {
            router.get(baseUrl, { ...query, search: search || undefined, ...params }, {
                ...RELOAD,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            });
        },
        [baseUrl, query, search],
    );

    React.useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const handler = setTimeout(() => {
            router.get(baseUrl, { ...query, search: search || undefined, page: 1 }, {
                ...RELOAD,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            });
        }, 400);

        return () => clearTimeout(handler);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const toggleSort = (columnId: string) => {
        const isCurrent = query.sort === columnId;
        const nextDir: 'asc' | 'desc' = isCurrent && query.dir === 'asc' ? 'desc' : 'asc';
        reload({ sort: columnId, dir: nextDir, page: 1 });
    };

    const table = useReactTable({
        data: paginated.data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        pageCount: paginated.last_page,
    });

    const thStyle: React.CSSProperties = {
        textAlign: 'left',
        padding: '11px 14px',
        fontSize: 12,
        fontWeight: 600,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '.04em',
        whiteSpace: 'nowrap',
        borderBottom: '1px solid var(--border)',
    };
    const tdStyle: React.CSSProperties = {
        padding: '13px 14px',
        fontSize: 13.5,
        borderBottom: '1px solid var(--border)',
        verticalAlign: 'middle',
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ width: '100%', maxWidth: 320 }}>
                    <Input lead="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={searchPlaceholder} />
                </div>
                {toolbar && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>{toolbar}</div>}
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
                    <thead>
                        {table.getHeaderGroups().map((hg) => (
                            <tr key={hg.id} style={{ background: 'var(--primary-faint)' }}>
                                {hg.headers.map((header) => {
                                    const columnId = header.column.id;
                                    const canSort = sortableColumns.includes(columnId);
                                    const isSorted = query.sort === columnId;

                                    return (
                                        <th key={header.id} style={thStyle}>
                                            {header.isPlaceholder ? null : canSort ? (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSort(columnId)}
                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'none', border: 0, cursor: 'pointer', font: 'inherit', color: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit' }}
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    <Icon
                                                        name={isSorted ? 'arrowUp' : 'chevronDown'}
                                                        size={13}
                                                        color={isSorted ? 'var(--primary)' : '#b6c2cf'}
                                                        style={isSorted && query.dir === 'desc' ? { transform: 'rotate(180deg)' } : undefined}
                                                    />
                                                </button>
                                            ) : (
                                                flexRender(header.column.columnDef.header, header.getContext())
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, r) => (
                                <tr key={`sk-${r}`}>
                                    {columns.map((_, c) => (
                                        <td key={`sk-${r}-${c}`} style={tdStyle}>
                                            <div className="tp-skeleton" style={{ height: 16, borderRadius: 6 }} />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map((row) => (
                                <tr key={row.id} style={{ transition: 'background .12s' }} onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--primary-faint)')} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} style={tdStyle}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} style={{ padding: '48px 14px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--muted)' }}>
                                        <Icon name="searchX" size={34} color="#cbd5cf" />
                                        <span style={{ fontSize: 14 }}>{emptyMessage}</span>
                                        {emptyAction}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span className="muted" style={{ fontSize: 13 }}>
                    Menampilkan {paginated.from ?? 0}–{paginated.to ?? 0} dari {paginated.total} data
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Btn variant="outline" size="sm" icon="chevronLeft" disabled={paginated.current_page <= 1} onClick={() => reload({ page: paginated.current_page - 1 })}>
                        Sebelumnya
                    </Btn>
                    <span className="num" style={{ fontSize: 13, color: 'var(--muted)' }}>
                        Hal {paginated.current_page} / {paginated.last_page}
                    </span>
                    <Btn variant="outline" size="sm" iconRight="chevronRight" disabled={paginated.current_page >= paginated.last_page} onClick={() => reload({ page: paginated.current_page + 1 })}>
                        Berikutnya
                    </Btn>
                </div>
            </div>
        </div>
    );
}
