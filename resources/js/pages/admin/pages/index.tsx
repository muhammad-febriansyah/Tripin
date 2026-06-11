import { Head } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import { Badge, Btn } from '@/components/tripin/ui';
import { formatTanggal } from '@/lib/format';
import { edit } from '@/routes/admin/pages';

interface PageRow {
    id: number;
    slug: string;
    title: string;
    is_active: boolean;
    updated_at: string;
}

interface PageProps {
    pages: PageRow[];
}

const ICON_BY_SLUG: Record<string, string> = {
    'syarat-ketentuan': 'fileText',
    'kebijakan-privasi': 'lock',
};

export default function PagesIndex({ pages }: PageProps) {
    return (
        <>
            <Head title="Halaman Statis" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Halaman Statis' }]}
                title="Halaman Statis"
                description="Kelola konten Syarat & Ketentuan dan Kebijakan Privasi yang tampil di situs."
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {pages.map((page) => (
                    <div key={page.id} className="tp-card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 18 }}>
                        <div
                            style={{
                                width: 48,
                                height: 48,
                                borderRadius: 12,
                                flex: '0 0 auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'var(--primary-soft)',
                                color: 'var(--primary-soft-text)',
                            }}
                        >
                            <Icon name={ICON_BY_SLUG[page.slug] ?? 'fileText'} size={22} />
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span style={{ fontSize: 15.5, fontWeight: 600 }}>{page.title}</span>
                                {page.is_active ? (
                                    <Badge variant="success" dot>
                                        Terbit
                                    </Badge>
                                ) : (
                                    <Badge variant="muted" dot>
                                        Draft
                                    </Badge>
                                )}
                            </div>
                            <div className="muted" style={{ fontSize: 12.5, marginTop: 3 }}>
                                /{page.slug} · Diperbarui {formatTanggal(page.updated_at)}
                            </div>
                        </div>

                        <Btn variant="primary" size="sm" icon="pencil" href={edit(page.id).url}>
                            Edit
                        </Btn>
                    </div>
                ))}

                {pages.length === 0 && (
                    <div className="tp-card" style={{ padding: 40, textAlign: 'center' }}>
                        <span className="muted">Belum ada halaman. Jalankan seeder untuk membuat data awal.</span>
                    </div>
                )}
            </div>
        </>
    );
}
