import { Head, router } from '@inertiajs/react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';
import { TourCard } from '@/components/tripin/public';
import { Select } from '@/components/tripin/ui';
import { index } from '@/routes/tour';
import type { Paginated } from '@/types/pagination';

interface TourCardData {
    slug: string;
    name: string;
    cat: string;
    dur: string;
    point: string;
    price: string;
    unit: string;
    cover_url: string | null;
    href: string;
}

interface Category {
    name: string;
    slug: string;
}

interface PageProps {
    tours: Paginated<TourCardData>;
    categories: Category[];
    query: { search: string | null; category: string | null; type: string | null; sort: string | null };
}

export default function Tours({ tours, categories, query }: PageProps) {
    const go = (patch: Record<string, string | undefined>) =>
        router.get(index().url, { ...query, ...patch, page: 1 }, { preserveState: true, preserveScroll: true, replace: true });

    const goPage = (page: number) =>
        router.get(index().url, { ...query, page }, { preserveState: true, preserveScroll: true });

    const types: { value: string; label: string }[] = [
        { value: '', label: 'Semua' },
        { value: 'open_trip', label: 'Open Trip' },
        { value: 'private_trip', label: 'Private Trip' },
    ];

    return (
        <>
            <Head title="Semua Trip" />

            <PageHeader
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Tour' }]}
                eyebrow="Katalog Trip"
                title="Semua Trip"
                subtitle={`Pilih dari ${tours.total} trip pantai & pulau Indonesia — open trip maupun private trip.`}
                image="https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=1600&auto=format&fit=crop"
            />

            <section className="bg-[#FAFAFA] py-12">
                <div className="mx-auto max-w-6xl px-6">
                    <div className="rounded-2xl border border-[var(--border-strong)] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(16,40,34,.3)]">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => go({ category: undefined })}
                                className={'tp-badge ' + (!query.category ? 'tp-badge--primary' : 'tp-badge--outline')}
                                style={{ height: 34, padding: '0 16px', fontSize: 13.5, cursor: 'pointer' }}
                            >
                                Semua
                            </button>
                            {categories.map((c) => (
                                <button
                                    key={c.slug}
                                    type="button"
                                    onClick={() => go({ category: c.slug })}
                                    className={'tp-badge ' + (query.category === c.slug ? 'tp-badge--primary' : 'tp-badge--outline')}
                                    style={{ height: 34, padding: '0 16px', fontSize: 13.5, cursor: 'pointer' }}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                            <div className="inline-flex rounded-[9px] bg-[#f1f5f9] p-[3px]">
                                {types.map((t) => {
                                    const active = (query.type ?? '') === t.value;

                                    return (
                                        <button
                                            key={t.value}
                                            type="button"
                                            onClick={() => go({ type: t.value || undefined })}
                                            className="rounded-[7px] px-4 py-[7px] text-[13.5px] font-medium transition-colors"
                                            style={{ background: active ? '#fff' : 'transparent', color: active ? 'var(--primary)' : 'var(--muted)', boxShadow: active ? '0 1px 2px rgba(0,0,0,.06)' : 'none' }}
                                        >
                                            {t.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="text-[13px] text-[var(--muted)]">Urutkan</span>
                                <div style={{ width: 190 }}>
                                    <Select value={query.sort ?? ''} onChange={(e) => go({ sort: e.target.value || undefined })}>
                                        <option value="">Terbaru</option>
                                        <option value="price_asc">Harga termurah</option>
                                        <option value="price_desc">Harga tertinggi</option>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6">
                        {tours.data.length === 0 ? (
                            <div className="flex flex-col items-center rounded-2xl border border-[var(--border-strong)] bg-white py-20 text-center text-[var(--muted)]">
                                <Icon name="searchX" size={40} color="#cbd5cf" />
                                <p className="mt-3 text-[15px]">Tidak ada trip yang cocok dengan filter.</p>
                                <button type="button" onClick={() => go({ category: undefined, type: undefined })} className="tp-btn tp-btn--outline tp-btn--sm mt-4">
                                    Reset filter
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {tours.data.map((t) => (
                                    <TourCard key={t.slug} name={t.name} cat={t.cat} dur={t.dur} point={t.point} price={t.price} unit={t.unit} href={t.href} cover={t.cover_url} />
                                ))}
                            </div>
                        )}
                    </div>

                    {tours.last_page > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 40 }}>
                        <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 36, height: 36 }} type="button" disabled={tours.current_page <= 1} onClick={() => goPage(tours.current_page - 1)}>
                            <Icon name="chevronLeft" size={16} />
                        </button>
                        {Array.from({ length: tours.last_page }, (_, i) => i + 1).map((n) => (
                            <button key={n} className={'tp-btn tp-btn--' + (n === tours.current_page ? 'primary' : 'outline')} style={{ width: 36, height: 36, padding: 0 }} type="button" onClick={() => goPage(n)}>
                                {n}
                            </button>
                        ))}
                        <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 36, height: 36 }} type="button" disabled={tours.current_page >= tours.last_page} onClick={() => goPage(tours.current_page + 1)}>
                            <Icon name="chevronRight" size={16} />
                        </button>
                    </div>
                    )}
                </div>
            </section>
        </>
    );
}
