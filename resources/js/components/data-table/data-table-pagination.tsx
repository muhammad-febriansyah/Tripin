import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types/pagination';

interface DataTablePaginationProps {
    paginated: Paginated<unknown>;
    onPage: (page: number) => void;
}

export function DataTablePagination({ paginated, onPage }: DataTablePaginationProps) {
    const { current_page, last_page, from, to, total } = paginated;

    return (
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="text-muted-foreground text-sm">
                Menampilkan {from ?? 0}–{to ?? 0} dari {total} data
            </p>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={current_page <= 1}
                    onClick={() => onPage(current_page - 1)}
                >
                    <ChevronLeft className="size-4" />
                    Sebelumnya
                </Button>
                <span className="text-sm">
                    Hal {current_page} / {last_page}
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={current_page >= last_page}
                    onClick={() => onPage(current_page + 1)}
                >
                    Berikutnya
                    <ChevronRight className="size-4" />
                </Button>
            </div>
        </div>
    );
}
