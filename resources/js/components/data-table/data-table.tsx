import { router } from '@inertiajs/react';
import { flexRender, getCoreRowModel, useReactTable  } from '@tanstack/react-table';
import type {ColumnDef} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown, Search } from 'lucide-react';
import * as React from 'react';

import { DataTablePagination } from '@/components/data-table/data-table-pagination';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/pagination';

export interface DataTableProps<TData> {
    /** Data terpaginasi dari Laravel. */
    paginated: Paginated<TData>;
    /** Definisi kolom TanStack. `id`/`accessorKey` dipakai sebagai kunci sort server-side. */
    columns: ColumnDef<TData, unknown>[];
    /** URL endpoint index (mis. dari Wayfinder) untuk reload server-side. */
    baseUrl: string;
    /** Nilai query saat ini (search/sort/dir) agar input ter-kontrol. */
    query?: { search?: string; sort?: string; dir?: 'asc' | 'desc' };
    /** Kolom yang boleh di-sort server-side (kunci). */
    sortableColumns?: string[];
    searchPlaceholder?: string;
    /** Elemen filter tambahan (Select dsb) di toolbar. */
    toolbar?: React.ReactNode;
    /** Pesan empty state. */
    emptyMessage?: string;
    /** Aksi di empty state (mis. tombol Tambah). */
    emptyAction?: React.ReactNode;
}

const RELOAD_OPTIONS = { preserveState: true, preserveScroll: true, replace: true } as const;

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
                ...RELOAD_OPTIONS,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            });
        },
        [baseUrl, query, search],
    );

    // Debounce pencarian 400ms.
    React.useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const handler = setTimeout(() => {
            router.get(baseUrl, { ...query, search: search || undefined, page: 1 }, {
                ...RELOAD_OPTIONS,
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

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="pl-8"
                    />
                </div>
                {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const columnId = header.column.id;
                                    const canSort = sortableColumns.includes(columnId);
                                    const isSorted = query.sort === columnId;

                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : canSort ? (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSort(columnId)}
                                                    className="hover:text-foreground inline-flex items-center gap-1"
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    {isSorted ? (
                                                        query.dir === 'asc' ? (
                                                            <ArrowUp className="size-3.5" />
                                                        ) : (
                                                            <ArrowDown className="size-3.5" />
                                                        )
                                                    ) : (
                                                        <ChevronsUpDown className="size-3.5 opacity-50" />
                                                    )}
                                                </button>
                                            ) : (
                                                flexRender(header.column.columnDef.header, header.getContext())
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, rowIndex) => (
                                <TableRow key={`skeleton-${rowIndex}`}>
                                    {columns.map((_, colIndex) => (
                                        <TableCell key={`skeleton-${rowIndex}-${colIndex}`}>
                                            <Skeleton className="h-5 w-full" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className={cn('h-32 text-center')}>
                                    <div className="text-muted-foreground flex flex-col items-center justify-center gap-3">
                                        <Search className="size-8 opacity-40" />
                                        <span>{emptyMessage}</span>
                                        {emptyAction}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <DataTablePagination paginated={paginated} onPage={(page) => reload({ page })} />
        </div>
    );
}
