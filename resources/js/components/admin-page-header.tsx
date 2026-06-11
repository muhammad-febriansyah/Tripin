import { Link } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';

export interface AdminBreadcrumb {
    title: string;
    href?: string;
}

interface AdminPageHeaderProps {
    breadcrumbs: AdminBreadcrumb[];
    title: string;
    description?: string;
    /** Tombol aksi utama di kanan heading. */
    action?: React.ReactNode;
}

/**
 * Header standar halaman admin: breadcrumb .tp (wajib di semua halaman) +
 * judul + deskripsi + slot aksi kanan.
 */
export function AdminPageHeader({ breadcrumbs, title, description, action }: AdminPageHeaderProps) {
    return (
        <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12 }}>
                {breadcrumbs.map((item, i) => {
                    const isLast = i === breadcrumbs.length - 1;

                    return (
                        <React.Fragment key={`${item.title}-${i}`}>
                            {i > 0 && <Icon name="chevronRight" size={13} color="#cbd5e1" />}
                            {isLast || !item.href ? (
                                <span style={{ color: 'var(--text)', fontWeight: 500 }}>{item.title}</span>
                            ) : (
                                <Link href={item.href} style={{ color: 'var(--muted)', fontWeight: 400 }}>
                                    {item.title}
                                </Link>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div>
                    <h1 style={{ fontSize: 25 }}>{title}</h1>
                    {description && (
                        <p className="muted" style={{ fontSize: 14, marginTop: 5 }}>
                            {description}
                        </p>
                    )}
                </div>
                {action && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>{action}</div>}
            </div>
        </div>
    );
}
