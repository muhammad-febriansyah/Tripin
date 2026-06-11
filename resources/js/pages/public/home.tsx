import { Head, Link, router } from '@inertiajs/react';
import { motion, useInView } from 'motion/react';
import * as React from 'react';

import { DatePicker } from '@/components/date-picker';
import { TourCard } from '@/components/tripin/public';
import type { Tour as TourCardType } from '@/components/tripin/public';
import { SearchSelect } from '@/components/tripin/ui';
import { Card, Carousel } from '@/components/ui/apple-cards-carousel';
import { BackgroundBeams } from '@/components/ui/background-beams';
import { HoverEffect } from '@/components/ui/card-hover-effect';
import { Marquee } from '@/components/ui/marquee';
import WorldMap from '@/components/ui/world-map';

interface FeaturedTour extends TourCardType {
    slug: string;
    cover_url: string | null;
}

interface PageProps {
    featured: FeaturedTour[];
    categories: { name: string; slug: string }[];
    testimonials?: Testi[];
}

const SLIDES = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?auto=format&fit=crop&w=1920&q=80',
];

const SLIDE_LOCS = [
    'Pulau Pahawang, Lampung',
    'Kepulauan Seribu, Jakarta',
    'Gili Trawangan, Lombok',
    'Pulau Pari, Jakarta',
];

const HERO_CONTAINER = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const HERO_ITEM = {
    hidden: { opacity: 0, y: 22 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: 'easeOut' as const },
    },
};

const ArrowRight = ({
    size = 18,
    stroke = 'currentColor',
    w = 2,
}: {
    size?: number;
    stroke?: string;
    w?: number;
}) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </svg>
);

function Hero({
    categories,
    featured,
}: {
    categories: { name: string; slug: string }[];
    featured: FeaturedTour[];
}) {
    const [active, setActive] = React.useState(0);
    const [dest, setDest] = React.useState('');
    const [date, setDate] = React.useState('');

    const slides = React.useMemo(() => {
        const fromDb = featured
            .filter((f) => f.cover_url)
            .map((f) => ({
                src: f.cover_url as string,
                loc: f.point || f.name,
                href: f.href,
            }));

        return fromDb.length > 0
            ? fromDb
            : SLIDES.map((src, i) => ({
                  src,
                  loc: SLIDE_LOCS[i],
                  href: '/tour',
              }));
    }, [featured]);

    React.useEffect(() => {
        const id = window.setInterval(
            () => setActive((a) => (a + 1) % slides.length),
            5500,
        );

        return () => window.clearInterval(id);
    }, [slides.length]);

    const go = (target: string, when: string = date) =>
        router.get(
            '/tour',
            {
                ...(target ? { category: target } : {}),
                ...(when ? { date: when } : {}),
            },
            { preserveScroll: false },
        );

    return (
        <section
            style={{
                position: 'relative',
                minHeight: 'clamp(640px,93vh,920px)',
                overflow: 'hidden',
                background: '#081E1A',
                display: 'flex',
                alignItems: 'center',
            }}
        >
            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                {slides.map((s, i) => (
                    <div
                        key={s.src + i}
                        className={
                            'fl-slide' +
                            (i === active ? ' fl-slide-active' : '')
                        }
                    >
                        <img src={s.src} alt={s.loc} />
                    </div>
                ))}
            </div>
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    background:
                        'linear-gradient(100deg, rgba(6,28,24,.85) 0%, rgba(6,28,24,.58) 36%, rgba(6,28,24,.16) 68%, rgba(6,28,24,.34) 100%)',
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    background:
                        'linear-gradient(to top, rgba(6,28,24,.6) 0%, rgba(6,28,24,0) 32%)',
                }}
            />

            <button
                onClick={() =>
                    setActive((a) => (a - 1 + slides.length) % slides.length)
                }
                className="fl-heroarrow"
                aria-label="Sebelumnya"
                style={{ left: 26 }}
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m15 18-6-6 6-6" />
                </svg>
            </button>
            <button
                onClick={() => setActive((a) => (a + 1) % slides.length)}
                className="fl-heroarrow"
                aria-label="Berikutnya"
                style={{ right: 26 }}
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="m9 18 6-6-6-6" />
                </svg>
            </button>

            <div
                style={{
                    position: 'relative',
                    zIndex: 3,
                    width: '100%',
                    maxWidth: 1200,
                    margin: '0 auto',
                    padding: '118px 40px 78px',
                }}
            >
                <motion.div
                    variants={HERO_CONTAINER}
                    initial="hidden"
                    animate="show"
                    style={{ maxWidth: 660 }}
                >
                    <motion.span
                        variants={HERO_ITEM}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            background: 'rgba(255,255,255,.14)',
                            color: '#fff',
                            border: '1px solid rgba(255,255,255,.28)',
                            borderRadius: 999,
                            padding: '7px 14px',
                            fontSize: 13,
                            fontWeight: 600,
                            backdropFilter: 'blur(4px)',
                        }}
                    >
                        <span
                            style={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                background: '#5EEAD4',
                                display: 'inline-block',
                            }}
                        />
                        Open trip &amp; private trip se-Indonesia
                    </motion.span>

                    <motion.h1
                        variants={HERO_ITEM}
                        className="fl-h1"
                        style={{
                            margin: '22px 0 0',
                            fontSize: 56,
                            lineHeight: 1.08,
                            fontWeight: 700,
                            letterSpacing: '-.03em',
                            color: '#fff',
                            textShadow: '0 2px 30px rgba(0,0,0,.25)',
                        }}
                    >
                        Jelajahi <span style={{ color: '#5EEAD4' }}>Pulau</span>
                        , Tanpa Ribet
                    </motion.h1>

                    <motion.p
                        variants={HERO_ITEM}
                        style={{
                            margin: '18px 0 0',
                            fontSize: 18,
                            lineHeight: 1.6,
                            color: 'rgba(255,255,255,.86)',
                            maxWidth: 480,
                        }}
                    >
                        Booking tour pantai &amp; pulau tropis Indonesia plus
                        sewa perlengkapan snorkeling — semua dalam satu tempat.
                    </motion.p>

                    <motion.div
                        variants={HERO_ITEM}
                        style={{
                            marginTop: 30,
                            background: '#fff',
                            border: '1px solid #E4E4E7',
                            borderRadius: 16,
                            padding: 16,
                            boxShadow: '0 18px 40px -22px rgba(24,24,27,.22)',
                        }}
                    >
                        <div
                            className="fl-search-fields"
                            style={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                gap: 12,
                            }}
                        >
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <label
                                    style={{
                                        display: 'block',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        color: '#71717A',
                                        margin: '0 0 6px 2px',
                                    }}
                                >
                                    Tujuan
                                </label>
                                <SearchSelect
                                    value={dest}
                                    onChange={(v) => setDest(v)}
                                    placeholder="Semua tujuan"
                                    searchPlaceholder="Cari tujuan..."
                                    style={{ height: 44 }}
                                    options={[
                                        { value: '', label: 'Semua tujuan' },
                                        ...categories.map((c) => ({
                                            value: c.slug,
                                            label: c.name,
                                        })),
                                    ]}
                                />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <label
                                    style={{
                                        display: 'block',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        color: '#71717A',
                                        margin: '0 0 6px 2px',
                                    }}
                                >
                                    Tanggal
                                </label>
                                <DatePicker
                                    value={date}
                                    onChange={(v) => setDate(v)}
                                    fromDate={new Date()}
                                    placeholder="Pilih tanggal"
                                    className="h-11 border-[#E4E4E7] bg-white"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => go(dest)}
                                className="tp-btn tp-btn--primary"
                                style={{
                                    flex: '0 0 auto',
                                    height: 44,
                                    padding: '0 22px',
                                }}
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.3-4.3" />
                                </svg>
                                Cari Trip
                            </button>
                        </div>
                    </motion.div>

                    <motion.div
                        variants={HERO_ITEM}
                        style={{
                            marginTop: 16,
                            fontSize: 14,
                            color: 'rgba(255,255,255,.78)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 7,
                            alignItems: 'center',
                        }}
                    >
                        <span style={{ fontWeight: 500 }}>Populer:</span>
                        <Link className="fl-herolink" href="/tour">
                            Pahawang
                        </Link>
                        <span style={{ color: 'rgba(255,255,255,.4)' }}>·</span>
                        <Link className="fl-herolink" href="/tour">
                            Gili Trawangan
                        </Link>
                        <span style={{ color: 'rgba(255,255,255,.4)' }}>·</span>
                        <Link className="fl-herolink" href="/tour">
                            Pari
                        </Link>
                    </motion.div>

                    <motion.div
                        variants={HERO_ITEM}
                        style={{
                            marginTop: 40,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 20,
                            flexWrap: 'wrap',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 9,
                            }}
                        >
                            {slides.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActive(i)}
                                    aria-label={`Slide ${i + 1}`}
                                    className={
                                        'fl-dot' +
                                        (i === active ? ' fl-dot-active' : '')
                                    }
                                />
                            ))}
                        </div>
                        <span
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 7,
                                fontSize: 13.5,
                                fontWeight: 500,
                                color: 'rgba(255,255,255,.82)',
                            }}
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#5EEAD4"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                            {slides[active]?.loc}
                        </span>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}

const CATS = [
    {
        title: 'Snorkeling',
        sub: 'Spot terumbu terbaik',
        slug: 'snorkeling-lombok',
        icon: (
            <>
                <path d="M2 6c.9.7 1.8.7 2.7 0s1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0" />
                <path d="M2 12c.9.7 1.8.7 2.7 0s1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0" />
                <path d="M2 18c.9.7 1.8.7 2.7 0s1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0 1.8.7 2.7 0 1.8-.7 2.7 0" />
            </>
        ),
    },
    {
        title: 'Open Trip',
        sub: 'Gabung rombongan seru',
        slug: 'open-trip-lombok',
        icon: (
            <>
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </>
        ),
    },
    {
        title: 'Air Terjun',
        sub: 'Sejuk di tengah hutan',
        slug: 'air-terjun-lombok',
        icon: (
            <>
                <path d="M12 10V2" />
                <path d="m4.9 10.9 1.4 1.4" />
                <path d="M2 18h2" />
                <path d="M20 18h2" />
                <path d="m19.1 10.9-1.4 1.4" />
                <path d="M22 22H2" />
                <path d="m8 6 4-4 4 4" />
                <path d="M16 18a4 4 0 0 0-8 0" />
            </>
        ),
    },
    {
        title: 'Private Trip',
        sub: 'Sewa kapal sendiri',
        slug: 'private-trip-lombok',
        icon: (
            <>
                <path d="M12 22V8" />
                <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
                <circle cx="12" cy="5" r="3" />
            </>
        ),
    },
];

function CategoryStrip() {
    return (
        <section style={{ background: '#fff' }}>
            <div
                style={{
                    maxWidth: 1200,
                    margin: '0 auto',
                    padding: '40px 40px 8px',
                }}
            >
                <div
                    className="fl-cat-strip"
                    style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}
                >
                    {CATS.map((c) => (
                        <Link
                            key={c.title}
                            href={`/tour?category=${c.slug}`}
                            className="fl-cat-pill"
                            style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 13,
                                padding: '16px 18px',
                                border: '1px solid var(--border-strong)',
                                borderRadius: 14,
                                background: '#fff',
                                cursor: 'pointer',
                            }}
                        >
                            <span
                                style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 11,
                                    background: 'var(--primary-faint)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flex: '0 0 auto',
                                }}
                            >
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="var(--primary)"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    {c.icon}
                                </svg>
                            </span>
                            <div style={{ lineHeight: 1.3 }}>
                                <div
                                    style={{
                                        fontSize: 15,
                                        fontWeight: 600,
                                        color: 'var(--text)',
                                    }}
                                >
                                    {c.title}
                                </div>
                                <div
                                    style={{
                                        fontSize: 12.5,
                                        color: 'var(--muted)',
                                    }}
                                >
                                    {c.sub}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Featured({ featured }: { featured: FeaturedTour[] }) {
    return (
        <section id="tour" style={{ background: '#fff', padding: '96px 0' }}>
            <div
                style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}
            >
                <div
                    className="fl-secthead"
                    style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: 20,
                        marginBottom: 40,
                    }}
                >
                    <div>
                        <h2
                            style={{
                                margin: 0,
                                fontSize: 32,
                                fontWeight: 700,
                                letterSpacing: '-.02em',
                                color: 'var(--text)',
                            }}
                        >
                            Tour Unggulan
                        </h2>
                        <p
                            style={{
                                margin: '10px 0 0',
                                fontSize: 16,
                                color: 'var(--muted)',
                            }}
                        >
                            Trip paling dicari bulan ini, siap kamu pesan.
                        </p>
                    </div>
                    <Link
                        href="/tour"
                        className="fl-ghost"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            color: 'var(--primary-soft-text)',
                            fontWeight: 600,
                            fontSize: 15,
                        }}
                    >
                        Lihat semua
                        <ArrowRight />
                    </Link>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3,1fr)',
                        gap: 26,
                    }}
                    className="fl-tour-grid"
                >
                    {featured.map((t, i) => (
                        <motion.div
                            key={t.slug}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{
                                duration: 0.5,
                                delay: i * 0.08,
                                ease: 'easeOut',
                            }}
                        >
                            <TourCard
                                name={t.name}
                                cat={t.cat}
                                dur={t.dur}
                                point={t.point}
                                price={t.price}
                                unit={t.unit}
                                href={t.href}
                                cover={t.cover_url}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

const STEPS = [
    {
        title: 'Pilih Trip',
        desc: 'Cari tujuan, tanggal, dan tipe trip yang pas buat kamu.',
        icon: (
            <>
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
            </>
        ),
    },
    {
        title: 'Booking & Bayar',
        desc: 'Amankan kursi dengan pembayaran aman lewat QRIS atau transfer.',
        icon: (
            <>
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4" />
                <path d="M8 2v4" />
                <path d="M3 10h18" />
                <path d="m9 16 2 2 4-4" />
            </>
        ),
    },
    {
        title: 'Berangkat',
        desc: 'Datang ke meeting point, sisanya pemandu lokal yang urus.',
        icon: (
            <>
                <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                <path d="M19.4 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.9 5.3 2.8 7.8" />
                <path d="M12 10V5" />
                <path d="M12 2v1" />
            </>
        ),
    },
];

function HowTo() {
    return (
        <section
            id="tentang"
            style={{ background: 'var(--primary-faint)', padding: '96px 0' }}
        >
            <div
                style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}
            >
                <div
                    style={{
                        textAlign: 'center',
                        maxWidth: 560,
                        margin: '0 auto 48px',
                    }}
                >
                    <h2
                        style={{
                            margin: 0,
                            fontSize: 32,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: 'var(--text)',
                        }}
                    >
                        Cara Pesan
                    </h2>
                    <p
                        style={{
                            margin: '10px 0 0',
                            fontSize: 16,
                            color: '#52525B',
                        }}
                    >
                        Tiga langkah simpel dari rebahan sampai nyebur ke laut.
                    </p>
                </div>
                <div className="relative grid gap-6 md:grid-cols-3 md:gap-7">
                    <div className="absolute top-9 right-[16.6%] left-[16.6%] hidden border-t-2 border-dashed border-[var(--primary-soft)] md:block" />
                    {STEPS.map((s, i) => (
                        <div
                            key={s.title}
                            className="group relative rounded-2xl border border-[var(--border-strong)] bg-white/70 px-6 py-8 text-center backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--primary-soft)] hover:shadow-[0_18px_40px_-22px_var(--primary-ring)]"
                        >
                            <div className="relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-[var(--primary)] shadow-[0_14px_28px_-12px_var(--primary-ring)] transition-transform duration-200 group-hover:scale-105">
                                <svg
                                    width="30"
                                    height="30"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    {s.icon}
                                </svg>
                                <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--primary-soft)] bg-white text-[13px] font-bold text-[var(--primary-soft-text)]">
                                    {i + 1}
                                </span>
                            </div>
                            <h3 className="mt-5 text-lg font-semibold text-[var(--text)]">
                                {s.title}
                            </h3>
                            <p className="mx-auto mt-2 max-w-[280px] text-[14.5px] leading-relaxed text-[#52525B]">
                                {s.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

const WHY = [
    {
        title: 'Pembayaran Aman',
        desc: 'Transaksi terenkripsi, refund jelas kalau trip batal.',
        icon: (
            <>
                <path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.5 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
    },
    {
        title: 'Jadwal Pasti',
        desc: 'Keberangkatan terkonfirmasi, tanpa drama jam karet.',
        icon: (
            <>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
            </>
        ),
    },
    {
        title: 'Perlengkapan Lengkap',
        desc: 'Sewa snorkel, life vest, dan kamera underwater sekalian.',
        icon: (
            <>
                <path d="M11 21.7a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7z" />
                <path d="M12 22V12" />
                <path d="m3.3 7 8.7 5 8.7-5" />
            </>
        ),
    },
    {
        title: 'Pemandu Lokal',
        desc: 'Guide ramah yang hafal spot foto dan terumbu terbaik.',
        icon: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
                <path d="M16 3.1a4 4 0 0 1 0 7.8" />
            </>
        ),
    },
];

function WhyTripin() {
    return (
        <section style={{ background: '#fff', padding: '96px 0' }}>
            <div
                style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}
            >
                <div style={{ maxWidth: 560, margin: '0 0 44px' }}>
                    <h2
                        style={{
                            margin: 0,
                            fontSize: 32,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: 'var(--text)',
                        }}
                    >
                        Kenapa Tripin
                    </h2>
                    <p
                        style={{
                            margin: '10px 0 0',
                            fontSize: 16,
                            color: 'var(--muted)',
                        }}
                    >
                        Hal-hal kecil yang bikin liburanmu tenang dari awal
                        sampai pulang.
                    </p>
                </div>
                <HoverEffect
                    className="gap-2 py-2 lg:grid-cols-4"
                    items={WHY.map((w) => ({
                        title: w.title,
                        description: w.desc,
                        icon: w.icon,
                    }))}
                />
            </div>
        </section>
    );
}

interface Testi {
    quote: string;
    name: string;
    meta: string | null;
    img: string | null;
    rating?: number;
}

const TESTI: Testi[] = [
    {
        quote: 'Pahawang-nya jernih banget, guide-nya sat-set dan ramah. Booking gampang, harga sesuai. Pasti balik lagi!',
        name: 'Sarah Wijaya',
        meta: 'Trip Pahawang · Jakarta',
        img: 'https://randomuser.me/api/portraits/women/68.jpg',
    },
    {
        quote: 'Private charter buat ulang tahun pacar, dapet sunset terbaik seumur hidup. Tim Tripin detail dan on-time.',
        name: 'Budi Prasetyo',
        meta: 'Private Charter · Bandung',
        img: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
    {
        quote: 'Solo traveler aman bareng open trip Tripin. Ketemu temen baru, alat snorkel lengkap, semua well-organized.',
        name: 'Maria Kusuma',
        meta: 'Open Trip Pari · Surabaya',
        img: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
    {
        quote: 'Gili Trawangan bareng keluarga lancar dari jemput sampai pulang. Anak-anak happy, ortu tenang.',
        name: 'Andre Saputra',
        meta: 'Open Trip Gili · Yogyakarta',
        img: 'https://randomuser.me/api/portraits/men/75.jpg',
    },
    {
        quote: 'Harga transparan, nggak ada biaya siluman. Foto underwater dari guide bonus dan hasilnya keren.',
        name: 'Dewi Lestari',
        meta: 'Trip Karimunjawa · Semarang',
        img: 'https://randomuser.me/api/portraits/women/65.jpg',
    },
    {
        quote: 'Pertama kali snorkeling dipandu sabar banget. Sewa alatnya bersih dan komplit. Recommended!',
        name: 'Rizky Ramadhan',
        meta: 'Open Trip Pahawang · Bekasi',
        img: 'https://randomuser.me/api/portraits/men/47.jpg',
    },
];

function TestiCard({ t }: { t: Testi }) {
    return (
        <figure className="w-[340px] shrink-0 rounded-2xl border border-[var(--border-strong)] bg-white p-6">
            <Stars />
            <blockquote className="m-0 text-[15px] leading-relaxed text-[#27272A]">
                &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-[18px] flex items-center gap-3">
                {t.img ? (
                    <img
                        src={t.img}
                        alt={t.name}
                        loading="lazy"
                        className="h-[42px] w-[42px] rounded-full object-cover"
                    />
                ) : (
                    <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white">
                        {t.name.charAt(0).toUpperCase()}
                    </span>
                )}
                <div className="leading-tight">
                    <div className="text-[14.5px] font-semibold text-[var(--text)]">
                        {t.name}
                    </div>
                    <div className="text-[12.5px] text-[var(--muted)]">
                        {t.meta}
                    </div>
                </div>
            </figcaption>
        </figure>
    );
}

const Stars = () => (
    <div style={{ display: 'flex', gap: 3, marginBottom: 14 }}>
        {Array.from({ length: 5 }).map((_, i) => (
            <svg
                key={i}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="#F59E0B"
                stroke="#F59E0B"
                strokeWidth={1.5}
                strokeLinejoin="round"
            >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
        ))}
    </div>
);

function Testimonials({ items }: { items?: Testi[] }) {
    const data = items && items.length > 0 ? items : TESTI;

    return (
        <section
            style={{
                background: '#FAFAFA',
                borderTop: '1px solid #F4F4F5',
                padding: '96px 0',
            }}
        >
            <div
                style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}
            >
                <div
                    style={{
                        textAlign: 'center',
                        maxWidth: 560,
                        margin: '0 auto 44px',
                    }}
                >
                    <h2
                        style={{
                            margin: 0,
                            fontSize: 32,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: 'var(--text)',
                        }}
                    >
                        Kata Mereka
                    </h2>
                    <p
                        style={{
                            margin: '10px 0 0',
                            fontSize: 16,
                            color: 'var(--muted)',
                        }}
                    >
                        Ribuan traveler sudah berlayar bareng Tripin.
                    </p>
                </div>
            </div>

            <div className="relative mt-2 flex w-full flex-col gap-4 overflow-hidden">
                <Marquee
                    pauseOnHover
                    className="[--duration:38s] [--gap:1.25rem]"
                >
                    {data.map((t, i) => (
                        <TestiCard key={t.name + i} t={t} />
                    ))}
                </Marquee>
                <Marquee
                    reverse
                    pauseOnHover
                    className="[--duration:38s] [--gap:1.25rem]"
                >
                    {data
                        .slice()
                        .reverse()
                        .map((t, i) => (
                            <TestiCard key={t.name + i + 'r'} t={t} />
                        ))}
                </Marquee>
                <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-[#FAFAFA]" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-[#FAFAFA]" />
            </div>
        </section>
    );
}

function CtaStrip() {
    return (
        <section
            style={{
                background: 'var(--deep)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <BackgroundBeams className="opacity-40" />
            <div
                style={{
                    position: 'relative',
                    maxWidth: 1200,
                    margin: '0 auto',
                    padding: '72px 40px',
                    textAlign: 'center',
                }}
            >
                <h2
                    className="fl-cta-h"
                    style={{
                        margin: 0,
                        fontSize: 38,
                        fontWeight: 700,
                        letterSpacing: '-.02em',
                        color: '#fff',
                    }}
                >
                    Siap berangkat?
                </h2>
                <p
                    style={{
                        margin: '14px auto 0',
                        fontSize: 17,
                        color: '#A7F3D0',
                        maxWidth: 480,
                    }}
                >
                    Pilih trip impianmu hari ini — kursi terbatas, laut menanti.
                </p>
                <Link
                    href="/tour"
                    className="fl-white-btn"
                    style={{
                        marginTop: 28,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 9,
                        height: 50,
                        padding: '0 26px',
                        borderRadius: 10,
                        background: '#fff',
                        color: 'var(--primary-soft-text)',
                        fontWeight: 700,
                        fontSize: 16,
                        boxShadow: '0 18px 40px -16px rgba(0,0,0,.5)',
                    }}
                >
                    Jelajahi Semua Trip
                    <ArrowRight
                        size={19}
                        stroke="var(--primary-soft-text)"
                        w={2.2}
                    />
                </Link>
            </div>
        </section>
    );
}

const STATS = [
    { target: 12000, decimals: 0, suffix: '+', label: 'Traveler puas' },
    { target: 60, decimals: 0, suffix: '+', label: 'Destinasi pulau' },
    { target: 4.9, decimals: 1, suffix: '/5', label: 'Rating ulasan' },
    { target: 8, decimals: 0, suffix: ' thn', label: 'Pengalaman trip' },
];

function Counter({
    target,
    decimals = 0,
    suffix = '',
}: {
    target: number;
    decimals?: number;
    suffix?: string;
}) {
    const ref = React.useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const [val, setVal] = React.useState(0);

    React.useEffect(() => {
        if (!inView) {
            return;
        }

        let raf = 0;
        let startTs = 0;
        const duration = 1400;
        const tick = (ts: number) => {
            if (!startTs) {
                startTs = ts;
            }

            const p = Math.min(1, (ts - startTs) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(target * eased);

            if (p < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                setVal(target);
            }
        };
        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [inView, target]);

    const display =
        decimals > 0
            ? val.toFixed(decimals)
            : Math.round(val).toLocaleString('id-ID');

    return (
        <span ref={ref}>
            {display}
            {suffix}
        </span>
    );
}

function StatsBar() {
    return (
        <section
            style={{
                background: '#fff',
                borderBottom: '1px solid var(--border-strong)',
            }}
        >
            <div
                style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}
            >
                <div className="fl-stats-grid" style={{ display: 'grid' }}>
                    {STATS.map((s, i) => (
                        <div
                            key={s.label}
                            style={{
                                textAlign: 'center',
                                padding: '34px 16px',
                                borderLeft:
                                    i === 0
                                        ? 'none'
                                        : '1px solid var(--border)',
                            }}
                        >
                            <div
                                className="num"
                                style={{
                                    fontSize: 34,
                                    fontWeight: 700,
                                    letterSpacing: '-.02em',
                                    color: 'var(--primary)',
                                }}
                            >
                                <Counter
                                    target={s.target}
                                    decimals={s.decimals}
                                    suffix={s.suffix}
                                />
                            </div>
                            <div
                                style={{
                                    marginTop: 6,
                                    fontSize: 14,
                                    color: 'var(--muted)',
                                }}
                            >
                                {s.label}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

const MAP_DOTS = [
    {
        start: { lat: -6.21, lng: 106.85, label: 'Jakarta' },
        end: { lat: -5.65, lng: 105.2, label: 'Pahawang' },
    },
    { start: { lat: -6.21, lng: 106.85 }, end: { lat: -5.86, lng: 106.6 } },
    { start: { lat: -6.21, lng: 106.85 }, end: { lat: -5.87, lng: 110.43 } },
    { start: { lat: -6.21, lng: 106.85 }, end: { lat: -8.35, lng: 116.05 } },
    { start: { lat: -6.21, lng: 106.85 }, end: { lat: -8.49, lng: 119.89 } },
    { start: { lat: -6.21, lng: 106.85 }, end: { lat: -0.23, lng: 130.52 } },
];

function Jangkauan() {
    return (
        <section
            style={{ background: 'var(--primary-faint)', padding: '96px 0' }}
        >
            <div
                style={{ maxWidth: 1100, margin: '0 auto', padding: '0 40px' }}
            >
                <div
                    style={{
                        textAlign: 'center',
                        maxWidth: 600,
                        margin: '0 auto 12px',
                    }}
                >
                    <span
                        style={{
                            display: 'inline-block',
                            fontSize: 13,
                            fontWeight: 700,
                            letterSpacing: '.08em',
                            textTransform: 'uppercase',
                            color: 'var(--primary-soft-text)',
                        }}
                    >
                        Se-Indonesia
                    </span>
                    <h2
                        style={{
                            margin: '8px 0 0',
                            fontSize: 32,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: 'var(--text)',
                        }}
                    >
                        Dari Jakarta ke{' '}
                        <span style={{ color: 'var(--primary)' }}>
                            pulau favoritmu
                        </span>
                    </h2>
                    <p
                        style={{
                            margin: '10px 0 0',
                            fontSize: 16,
                            color: 'var(--muted)',
                        }}
                    >
                        Open trip & private trip menjangkau destinasi pantai dan
                        pulau dari ujung barat sampai timur Nusantara.
                    </p>
                </div>
                <WorldMap dots={MAP_DOTS} lineColor="#0fb07c" />
            </div>
        </section>
    );
}

interface GaleriItem {
    category: string;
    title: string;
    slug: string;
    src: string;
    gallery: string[];
    desc: string;
    highlights: string[];
    duration: string;
    priceFrom: string;
}

function GaleriContent({ item }: { item: GaleriItem }) {
    return (
        <div className="mx-auto max-w-3xl">
            <img
                src={item.src}
                alt={item.title}
                className="h-72 w-full rounded-2xl object-cover md:h-96"
                loading="lazy"
            />

            <p className="mt-6 text-[15px] leading-relaxed text-neutral-700 md:text-base">
                {item.desc}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {item.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary-soft-text)]">
                            <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={3}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M20 6 9 17l-5-5" />
                            </svg>
                        </span>
                        <span className="text-sm text-neutral-700">{h}</span>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
                {item.gallery.map((g, i) => (
                    <img
                        key={i}
                        src={g}
                        alt={`${item.title} ${i + 1}`}
                        className="h-24 w-full rounded-xl object-cover md:h-28"
                        loading="lazy"
                    />
                ))}
            </div>

            <div className="mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--primary-faint)] p-5 sm:flex-row sm:items-center">
                <div>
                    <div className="text-xs font-semibold tracking-wide text-[var(--muted)] uppercase">
                        {item.duration}
                    </div>
                    <div className="mt-1 text-xl font-bold text-[var(--text)]">
                        Mulai {item.priceFrom}
                        <span className="text-sm font-normal text-[var(--muted)]">
                            {' '}
                            /orang
                        </span>
                    </div>
                </div>
                <Link
                    href={`/tour?category=${item.slug}`}
                    className="tp-btn tp-btn--primary shrink-0"
                >
                    Lihat trip
                    <ArrowRight size={17} stroke="#fff" w={2.2} />
                </Link>
            </div>
        </div>
    );
}

const GALERI: GaleriItem[] = [
    {
        category: 'Lampung',
        title: 'Pulau Pahawang',
        slug: 'pahawang',
        src: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Air jernih, taman nemo, dan pasir timbul ikonik. Open trip akhir pekan paling laris dari Jakarta — cocok untuk pemula maupun pecinta snorkeling.',
        highlights: [
            'Snorkeling 4 spot',
            'Pasir timbul',
            'Taman Nemo & cumi',
            'Sewa alat termasuk',
        ],
        duration: '2 Hari 1 Malam',
        priceFrom: 'Rp 350.000',
    },
    {
        category: 'NTB',
        title: 'Gili Trawangan',
        slug: 'gili-trawangan',
        src: 'https://images.unsplash.com/photo-1502209524164-acea936639a2?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Pulau tanpa kendaraan bermotor dengan sunset terbaik dan spot diving kelas dunia. Tersedia paket open trip dan private charter.',
        highlights: [
            'Diving & freediving',
            'Sunset cidomo tour',
            'Glass bottom boat',
            'Nightlife & beach club',
        ],
        duration: '3 Hari 2 Malam',
        priceFrom: 'Rp 1.250.000',
    },
    {
        category: 'Jepara',
        title: 'Karimunjawa',
        slug: 'karimunjawa',
        src: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Gugusan 27 pulau dengan terumbu karang sehat, hutan mangrove, dan penangkaran hiu. Surga snorkeling di Laut Jawa.',
        highlights: [
            'Hopping 5 pulau',
            'Penangkaran hiu',
            'Tracking mangrove',
            'BBQ seafood di pantai',
        ],
        duration: '3 Hari 2 Malam',
        priceFrom: 'Rp 950.000',
    },
    {
        category: 'Jakarta',
        title: 'Pulau Pari',
        slug: 'pulau-pari',
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Kepulauan Seribu yang dekat dan ramah budget. Pantai Pasir Perawan dan sunset Bukit Matahari jadi favorit trip sehari.',
        highlights: [
            'Pantai Pasir Perawan',
            'Sunset Bukit Matahari',
            'Sepeda keliling pulau',
            'Cocok one day trip',
        ],
        duration: '1 Hari (One Day)',
        priceFrom: 'Rp 250.000',
    },
    {
        category: 'NTT',
        title: 'Labuan Bajo',
        slug: 'labuan-bajo',
        src: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1502209524164-acea936639a2?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Gerbang Komodo, Pink Beach, dan Pulau Padar. Private trip kapal phinisi untuk pengalaman sailing tak terlupakan.',
        highlights: [
            'Komodo & Pulau Padar',
            'Pink Beach',
            'Sailing kapal phinisi',
            'Manta point snorkeling',
        ],
        duration: '4 Hari 3 Malam',
        priceFrom: 'Rp 3.200.000',
    },
    {
        category: 'Papua Barat',
        title: 'Raja Ampat',
        slug: 'raja-ampat',
        src: 'https://images.unsplash.com/photo-1516815231560-8f41ec531527?q=80&w=1200&auto=format&fit=crop',
        gallery: [
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?q=80&w=600&auto=format&fit=crop',
        ],
        desc: 'Biodiversitas laut tertinggi di dunia. Wayag, manta point, dan desa wisata. Trip premium untuk diver sejati.',
        highlights: [
            'Viewpoint Wayag',
            'Manta point diving',
            'Desa wisata Arborek',
            'Piaynemo & laguna',
        ],
        duration: '5 Hari 4 Malam',
        priceFrom: 'Rp 6.500.000',
    },
];

function Galeri() {
    const cards = GALERI.map((g, i) => (
        <Card
            key={g.title}
            index={i}
            layout
            card={{
                src: g.src,
                title: g.title,
                category: g.category,
                content: <GaleriContent item={g} />,
            }}
        />
    ));

    return (
        <section style={{ background: '#fff', paddingTop: 88 }}>
            <div className="mx-auto max-w-7xl px-4">
                <div style={{ maxWidth: 600 }}>
                    <span
                        style={{
                            display: 'inline-block',
                            fontSize: 13,
                            fontWeight: 700,
                            letterSpacing: '.08em',
                            textTransform: 'uppercase',
                            color: 'var(--primary-soft-text)',
                        }}
                    >
                        Galeri
                    </span>
                    <h2
                        style={{
                            margin: '8px 0 0',
                            fontSize: 32,
                            fontWeight: 700,
                            letterSpacing: '-.02em',
                            color: 'var(--text)',
                        }}
                    >
                        Intip destinasi favorit traveler
                    </h2>
                    <p
                        style={{
                            margin: '10px 0 0',
                            fontSize: 16,
                            color: 'var(--muted)',
                        }}
                    >
                        Geser untuk lihat lebih banyak — klik kartu untuk detail
                        destinasi.
                    </p>
                </div>
            </div>
            <Carousel items={cards} />
        </section>
    );
}

const MITRA = [
    { label: 'QRIS', src: '/images/payments/qris.svg' },
    { label: 'BCA', src: '/images/payments/bca.svg' },
    { label: 'Mandiri', src: '/images/payments/mandiri.svg' },
    { label: 'BNI', src: '/images/payments/bni.svg' },
    { label: 'GoPay', src: '/images/payments/gopay.svg' },
    { label: 'OVO', src: '/images/payments/ovo.svg' },
    { label: 'DANA', src: '/images/payments/dana.png' },
    { label: 'ShopeePay', src: '/images/payments/shopeepay.svg' },
    { label: 'VISA', src: '/images/payments/visa.svg' },
    { label: 'Mastercard', src: '/images/payments/mastercard.svg' },
];

function Mitra() {
    return (
        <section
            style={{
                background: '#fff',
                padding: '56px 0',
                borderTop: '1px solid #F4F4F5',
            }}
        >
            <p
                style={{
                    textAlign: 'center',
                    margin: '0 0 28px',
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '.08em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                }}
            >
                Pembayaran aman & terpercaya
            </p>
            <div className="relative w-full overflow-hidden">
                <Marquee
                    pauseOnHover
                    className="[--duration:30s] [--gap:2.5rem]"
                >
                    {MITRA.map((m) => (
                        <span
                            key={m.label}
                            className="flex h-12 min-w-[120px] items-center justify-center rounded-xl border border-[var(--border-strong)] bg-white px-6"
                        >
                            <img
                                src={m.src}
                                alt={m.label}
                                title={m.label}
                                className="max-h-7 w-auto object-contain"
                                loading="lazy"
                            />
                        </span>
                    ))}
                </Marquee>
                <div className="pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-white" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-1/5 bg-gradient-to-l from-white" />
            </div>
        </section>
    );
}

export default function Home({
    featured,
    categories,
    testimonials,
}: PageProps) {
    return (
        <>
            <Head title="Beranda" />
            <Hero categories={categories} featured={featured} />
            <StatsBar />
            <CategoryStrip />
            <Featured featured={featured} />
            <Jangkauan />
            <Galeri />
            <HowTo />
            <WhyTripin />
            <Testimonials items={testimonials} />
            <Mitra />
            <CtaStrip />
        </>
    );
}
