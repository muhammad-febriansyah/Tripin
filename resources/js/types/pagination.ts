/**
 * Bentuk paginator Laravel (length-aware) yang dikirim ke FE.
 */
export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

/**
 * Parameter query tabel server-side yang dibaca controller.
 */
export interface TableQuery {
    search?: string;
    sort?: string;
    dir?: 'asc' | 'desc';
    page?: number;
    per_page?: number;
    [key: string]: string | number | undefined;
}
