import { Head } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';

interface PageData {
    title: string;
    content: string;
    updatedAt: string | null;
}

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/<[^>]+>/g, '')
        .replace(/&[a-z]+;/g, ' ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

export default function StaticPage({ page }: { page: PageData }) {
    const { html, toc } = React.useMemo(() => {
        const items: { id: string; text: string }[] = [];
        const out = page.content.replace(/<h2>(.*?)<\/h2>/gs, (_match, inner: string) => {
            const text = inner.replace(/<[^>]+>/g, '').trim();
            const id = slugify(text);
            items.push({ id, text });

            return `<h2 id="${id}">${inner}</h2>`;
        });

        return { html: out, toc: items };
    }, [page.content]);

    const [active, setActive] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (toc.length === 0) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

                if (visible[0]) {
                    setActive(visible[0].target.id);
                }
            },
            { rootMargin: '-100px 0px -65% 0px', threshold: 0 },
        );

        toc.forEach((t) => {
            const el = document.getElementById(t.id);

            if (el) {
                observer.observe(el);
            }
        });

        return () => observer.disconnect();
    }, [toc]);

    return (
        <>
            <Head title={page.title} />

            <PageHeader breadcrumb={[{ label: 'Home', href: '/' }, { label: page.title }]} eyebrow="Informasi" title={page.title} image="https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?q=80&w=1600&auto=format&fit=crop">
                {page.updatedAt && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-sm text-[#A7F3D0] backdrop-blur">
                        <Icon name="clock" size={14} color="#A7F3D0" />
                        Diperbarui {page.updatedAt}
                    </p>
                )}
            </PageHeader>

            <section className="bg-[#FAFAFA] py-14">
                <div className="mx-auto grid max-w-5xl gap-8 px-6 lg:grid-cols-[230px_1fr]">
                    {toc.length > 1 && (
                        <aside className="hidden lg:block">
                            <div className="sticky top-28">
                                <div className="mb-3 px-3 text-xs font-bold tracking-wide text-[var(--muted)] uppercase">Daftar Isi</div>
                                <nav className="flex flex-col gap-0.5">
                                    {toc.map((t) => (
                                        <a
                                            key={t.id}
                                            href={`#${t.id}`}
                                            className={
                                                'rounded-lg border-l-2 px-3 py-1.5 text-sm transition-colors ' +
                                                (active === t.id
                                                    ? 'border-[var(--primary)] bg-[var(--primary-faint)] font-semibold text-[var(--primary-soft-text)]'
                                                    : 'border-transparent text-[var(--muted)] hover:bg-black/[0.03] hover:text-[var(--text)]')
                                            }
                                        >
                                            {t.text}
                                        </a>
                                    ))}
                                </nav>
                            </div>
                        </aside>
                    )}

                    <div className="min-w-0 rounded-3xl border border-[var(--border-strong)] bg-white p-8 shadow-[0_24px_50px_-30px_rgba(16,40,34,.25)] md:p-12">
                        <div className="tp-prose tp-prose-anchored" dangerouslySetInnerHTML={{ __html: html }} />
                    </div>
                </div>
            </section>
        </>
    );
}
