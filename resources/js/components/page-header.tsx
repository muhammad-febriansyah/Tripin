import * as React from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    /** Tombol aksi utama di kanan heading. */
    action?: React.ReactNode;
}

/**
 * Heading halaman admin: judul + deskripsi singkat + slot aksi kanan.
 */
export function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-2xl font-semibold">{title}</h1>
                {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
            </div>
            {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
    );
}
