import { Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';

import { FlashListener } from '@/components/flash-listener';
import {
    MobileNav,
    MobileNavHeader,
    MobileNavMenu,
    MobileNavToggle,
    NavBody,
} from '@/components/ui/resizable-navbar';
import { cn } from '@/lib/utils';

const TripinMark = ({ size = 22 }: { size?: number }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="12" cy="8" r="2.8" />
        <path d="M12 2.4v1.1" />
        <path d="m6.3 5.6.8.8" />
        <path d="m17.7 5.6-.8.8" />
        <path d="M3.4 9.3h1.1" />
        <path d="M19.5 9.3h1.1" />
        <path d="M3 16.4c1.2.9 2.4.9 3.6 0s2.4-.9 3.6 0 2.4.9 3.6 0 2.4-.9 3.6 0" />
        <path d="M3 20c1.2.9 2.4.9 3.6 0s2.4-.9 3.6 0 2.4.9 3.6 0 2.4-.9 3.6 0" />
    </svg>
);

interface TourCategory {
    name: string;
    slug: string;
}

const PROFIL_LINKS: {
    name: string;
    link: string;
    desc: string;
    icon: React.ReactNode;
}[] = [
    {
        name: 'Tentang Kami',
        link: '/tentang-kami',
        desc: 'Kenali tim & misi Tripin',
        icon: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
                <path d="M16 3.1a4 4 0 0 1 0 7.8" />
            </>
        ),
    },
    {
        name: 'Syarat & Ketentuan',
        link: '/halaman/syarat-ketentuan',
        desc: 'Aturan pemesanan trip',
        icon: (
            <>
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v5h5" />
                <path d="M8 13h8" />
                <path d="M8 17h6" />
            </>
        ),
    },
    {
        name: 'Kebijakan Privasi',
        link: '/halaman/kebijakan-privasi',
        desc: 'Perlindungan data kamu',
        icon: (
            <>
                <path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.5 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
    },
    {
        name: 'Kebijakan Refund',
        link: '/halaman/refund',
        desc: 'Ketentuan pengembalian dana',
        icon: (
            <>
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l3 2" />
            </>
        ),
    },
];

const Chevron = () => (
    <svg
        className="fl-nav-caret"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="m6 9 6 6 6-6" />
    </svg>
);

const PinIcon = () => (
    <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--primary)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flex: '0 0 auto' }}
    >
        <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
    </svg>
);

// Ikon untuk baris menu mobile (path saja, dibungkus <svg> di MRow).
const MENU_ICONS: Record<string, React.ReactNode> = {
    home: (
        <>
            <path d="M3 9.5 12 3l9 6.5" />
            <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" />
            <path d="M9 21v-6h6v6" />
        </>
    ),
    trips: (
        <>
            <path d="M3 7h18" />
            <path d="M6 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
            <rect x="3" y="7" width="18" height="14" rx="2" />
        </>
    ),
    pin: (
        <>
            <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
        </>
    ),
    contact: (
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
    ),
};

// Satu baris menu mobile: ikon-kotak + label (+ desc) + chevron, dengan state aktif.
function MRow({
    href,
    label,
    desc,
    icon,
    active,
    onNav,
}: {
    href: string;
    label: string;
    desc?: string;
    icon: React.ReactNode;
    active?: boolean;
    onNav: () => void;
}) {
    return (
        <Link
            href={href}
            onClick={onNav}
            aria-current={active ? 'page' : undefined}
            className={cn(
                'group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors active:scale-[0.99]',
                active ? 'bg-[var(--primary-faint)]' : 'hover:bg-black/[0.04]',
            )}
        >
            <span
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                    active
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--primary-faint)] text-[var(--primary)]',
                )}
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {icon}
                </svg>
            </span>
            <span className="min-w-0 flex-1">
                <span
                    className={cn(
                        'block text-[15px] leading-tight font-semibold',
                        active
                            ? 'text-[var(--primary-soft-text)]!'
                            : 'text-neutral-800!',
                    )}
                >
                    {label}
                </span>
                {desc && (
                    <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">
                        {desc}
                    </span>
                )}
            </span>
            <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={cn(
                    'shrink-0 transition-transform group-hover:translate-x-0.5',
                    active ? 'text-[var(--primary)]' : 'text-neutral-300',
                )}
            >
                <path d="m9 18 6-6-6-6" />
            </svg>
        </Link>
    );
}

function useBrand(): { name: string; logo: string | null } {
    const brand = usePage().props.brand as
        | { name?: string; logo?: string | null }
        | undefined;

    return { name: brand?.name || 'Tripin', logo: brand?.logo ?? null };
}

function useTourCategories(): TourCategory[] {
    const page = usePage<{ nav?: { tourCategories?: TourCategory[] } }>();

    return page.props.nav?.tourCategories ?? [];
}

function Logo({ light = false }: { light?: boolean }) {
    const { name, logo } = useBrand();

    return (
        <Link href="/" className="relative z-20 flex items-center gap-2.5">
            {logo ? (
                <img
                    src={logo}
                    alt={name}
                    className="h-11 w-auto object-contain"
                />
            ) : (
                <>
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--primary)] shadow-[0_4px_12px_-4px_var(--primary-ring)]">
                        <TripinMark />
                    </span>
                    <span
                        className={cn(
                            'text-[21px] font-bold tracking-[-0.02em]',
                            light ? 'text-white' : 'text-[var(--text)]',
                        )}
                    >
                        {name}
                    </span>
                </>
            )}
        </Link>
    );
}

function DesktopNav({
    light,
    categories,
}: {
    light: boolean;
    categories: TourCategory[];
}) {
    const [open, setOpen] = React.useState<null | 'profil' | 'tour'>(null);
    const path = usePage().url.split('?')[0];
    const activeCls = light
        ? 'bg-white/20 text-white! font-semibold'
        : 'bg-[var(--primary-faint)] text-[var(--primary-soft-text)]! font-semibold';

    const isHome = path === '/';
    const isTour = path === '/tour' || path.startsWith('/tour/');
    const isKontak = path.startsWith('/kontak');
    const isProfil = PROFIL_LINKS.some((p) => path === p.link.split('#')[0]);

    const linkCls = cn(
        'relative rounded-full px-4 py-2 text-sm font-medium transition-colors',
        light
            ? 'text-white/90! hover:bg-white/15 hover:text-white!'
            : 'text-neutral-700! hover:bg-black/[0.06] hover:text-neutral-900!',
    );
    const triggerCls = cn(
        'relative flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-colors',
        light
            ? 'text-white/90! hover:bg-white/15 hover:text-white!'
            : 'text-neutral-700! hover:bg-black/[0.06] hover:text-neutral-900!',
    );

    return (
        <div
            className="absolute inset-0 hidden items-center justify-center lg:flex"
            onMouseLeave={() => setOpen(null)}
        >
            <div className="flex items-center gap-1">
                <Link
                    href="/"
                    className={cn(linkCls, isHome && activeCls)}
                    aria-current={isHome ? 'page' : undefined}
                >
                    Home
                </Link>

                {/* Profil dropdown */}
                <div
                    className="relative"
                    onMouseEnter={() => setOpen('profil')}
                >
                    <button
                        type="button"
                        className={cn(
                            triggerCls,
                            (open === 'profil' || isProfil) && 'fl-nav-open',
                            isProfil && activeCls,
                        )}
                    >
                        Profil
                        <Chevron />
                    </button>
                    <AnimatePresence>
                        {open === 'profil' && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 8 }}
                                transition={{ duration: 0.16 }}
                                className="absolute top-full left-1/2 mt-3 w-80 -translate-x-1/2"
                            >
                                <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-white p-2 shadow-[0_20px_50px_-20px_rgba(16,40,34,.35)]">
                                    {PROFIL_LINKS.map((p) => (
                                        <Link
                                            key={p.link}
                                            href={p.link}
                                            className="group/item flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--primary-faint)]"
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-faint)] text-[var(--primary)]">
                                                <svg
                                                    width="19"
                                                    height="19"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={2}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    {p.icon}
                                                </svg>
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-semibold text-[var(--text)]">
                                                    {p.name}
                                                </span>
                                                <span className="block text-xs text-[var(--muted)]">
                                                    {p.desc}
                                                </span>
                                            </span>
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="var(--primary)"
                                                strokeWidth={2}
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="-translate-x-1 text-[var(--primary)] opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100"
                                            >
                                                <path d="M5 12h14" />
                                                <path d="m12 5 7 7-7 7" />
                                            </svg>
                                        </Link>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Tour mega menu */}
                <div className="relative" onMouseEnter={() => setOpen('tour')}>
                    <Link
                        href="/tour"
                        className={cn(
                            triggerCls,
                            (open === 'tour' || isTour) && 'fl-nav-open',
                            isTour && activeCls,
                        )}
                        aria-current={isTour ? 'page' : undefined}
                    >
                        Tour
                        <Chevron />
                    </Link>
                    <AnimatePresence>
                        {open === 'tour' && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 8 }}
                                transition={{ duration: 0.16 }}
                                className="absolute top-full left-1/2 mt-3 w-[660px] max-w-[92vw] -translate-x-1/2"
                            >
                                <div className="flex overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-white shadow-[0_20px_50px_-20px_rgba(16,40,34,.35)]">
                                    <div className="flex-1 p-4">
                                        <div className="px-2 pb-2 text-xs font-bold tracking-wide text-[var(--primary-soft-text)] uppercase">
                                            Kategori Tour
                                        </div>
                                        {categories.length > 0 ? (
                                            <div className="grid grid-cols-2 gap-1">
                                                {categories
                                                    .slice(0, 6)
                                                    .map((c) => (
                                                        <Link
                                                            key={c.slug}
                                                            href={`/tour?category=${c.slug}`}
                                                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--primary-faint)]"
                                                        >
                                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-faint)]">
                                                                <PinIcon />
                                                            </span>
                                                            <span className="truncate text-sm font-medium text-[var(--text)]">
                                                                {c.name}
                                                            </span>
                                                        </Link>
                                                    ))}
                                            </div>
                                        ) : (
                                            <div className="px-3 py-4 text-sm text-[var(--muted)]">
                                                Belum ada kategori.
                                            </div>
                                        )}
                                        <Link
                                            href="/tour"
                                            className="mt-2 flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[var(--primary-soft-text)] transition-colors hover:text-[var(--primary)]"
                                        >
                                            Lihat semua trip
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth={2}
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M5 12h14" />
                                                <path d="m12 5 7 7-7 7" />
                                            </svg>
                                        </Link>
                                    </div>

                                    <Link
                                        href="/tour"
                                        className="group/promo relative w-[240px] shrink-0 overflow-hidden"
                                    >
                                        <img
                                            src="https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=600&auto=format&fit=crop"
                                            alt="Open trip"
                                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/promo:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                                        <div className="relative flex h-full flex-col justify-end p-4">
                                            <span className="w-fit rounded-full bg-[var(--primary)] px-2.5 py-1 text-[11px] font-bold text-white">
                                                Paling dicari
                                            </span>
                                            <div className="mt-2 text-lg leading-tight font-bold text-white">
                                                Open Trip Pahawang
                                            </div>
                                            <div className="mt-1 text-xs text-white/85">
                                                Mulai Rp 350rb / orang
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <Link
                    href="/kontak"
                    className={cn(linkCls, isKontak && activeCls)}
                    aria-current={isKontak ? 'page' : undefined}
                >
                    Kontak
                </Link>
            </div>
        </div>
    );
}

function useAuthUser(): { name: string; avatar_url?: string | null } | null {
    const auth = usePage().props.auth as
        | { user?: { name: string; avatar_url?: string | null } | null }
        | undefined;

    return auth?.user ?? null;
}

function Avatar({
    name,
    url,
    size = 28,
}: {
    name: string;
    url?: string | null;
    size?: number;
}) {
    if (url) {
        return (
            <img
                src={url}
                alt={name}
                style={{ height: size, width: size }}
                className="shrink-0 rounded-full object-cover"
            />
        );
    }

    return (
        <span
            style={{ height: size, width: size }}
            className="flex shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-bold text-white"
        >
            {name.charAt(0).toUpperCase()}
        </span>
    );
}

function AuthButtons({ light }: { light: boolean }) {
    const user = useAuthUser();
    const [open, setOpen] = React.useState(false);

    if (user) {
        return (
            <div className="relative z-20" onMouseLeave={() => setOpen(false)}>
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    onMouseEnter={() => setOpen(true)}
                    className={cn(
                        'flex items-center gap-2 rounded-full border py-1 pr-2 pl-1 text-sm font-semibold transition-colors',
                        light
                            ? 'border-white/40 text-white! hover:bg-white/15'
                            : 'border-[var(--border-strong)] text-[var(--text)]! hover:bg-[var(--primary-faint)]',
                    )}
                >
                    <Avatar name={user.name} url={user.avatar_url} />
                    <span className="max-w-[90px] truncate">
                        {user.name.split(' ')[0]}
                    </span>
                    <svg
                        className={cn(
                            'transition-transform',
                            open && 'rotate-180',
                        )}
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>
                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.16 }}
                            className="absolute top-full right-0 mt-3 w-60"
                        >
                            <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-white shadow-[0_20px_50px_-20px_rgba(16,40,34,.35)]">
                                <div className="flex items-center gap-3 border-b border-[var(--border)] p-3">
                                    <Avatar
                                        name={user.name}
                                        url={user.avatar_url}
                                        size={40}
                                    />
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-semibold text-[var(--text)]">
                                            {user.name}
                                        </div>
                                        <div className="truncate text-xs text-[var(--muted)]">
                                            Akun Tripin
                                        </div>
                                    </div>
                                </div>
                                <div className="p-1.5">
                                    <Link
                                        href="/akun"
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--text)] transition-colors hover:bg-[var(--primary-faint)]"
                                    >
                                        <svg
                                            width="17"
                                            height="17"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <rect
                                                width="7"
                                                height="9"
                                                x="3"
                                                y="3"
                                                rx="1"
                                            />
                                            <rect
                                                width="7"
                                                height="5"
                                                x="14"
                                                y="3"
                                                rx="1"
                                            />
                                            <rect
                                                width="7"
                                                height="9"
                                                x="14"
                                                y="12"
                                                rx="1"
                                            />
                                            <rect
                                                width="7"
                                                height="5"
                                                x="3"
                                                y="16"
                                                rx="1"
                                            />
                                        </svg>
                                        Dashboard
                                    </Link>
                                    <Link
                                        href="/akun/profil"
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--text)] transition-colors hover:bg-[var(--primary-faint)]"
                                    >
                                        <svg
                                            width="17"
                                            height="17"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                        Edit Profil
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => router.post('/logout')}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--danger)] transition-colors hover:bg-red-50"
                                    >
                                        <svg
                                            width="17"
                                            height="17"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                            <path d="m16 17 5-5-5-5" />
                                            <path d="M21 12H9" />
                                        </svg>
                                        Keluar
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div className="relative z-20 flex items-center gap-2">
            <Link
                href="/login"
                className={cn(
                    'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                    light
                        ? 'border-white/40 text-white! hover:border-white hover:bg-white/15'
                        : 'border-[var(--border-strong)] text-[var(--primary-soft-text)]! hover:border-[var(--primary)] hover:bg-[var(--primary-faint)]',
                )}
            >
                Masuk
            </Link>
            <Link
                href="/register"
                className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white! shadow-[0_1px_2px_rgba(11,59,51,0.14),0_8px_18px_-6px_var(--primary-ring)] transition-colors hover:bg-[var(--primary-hover)]"
            >
                Daftar
            </Link>
        </div>
    );
}

function Navbar() {
    const { url } = usePage();
    const categories = useTourCategories();
    const user = useAuthUser();
    const path = url.split('?')[0];
    const isHome = url === '/' || url.startsWith('/?') || url.startsWith('/#');
    const mSection =
        'mt-3 mb-0.5 w-full px-2 text-[11px] font-bold tracking-[0.08em] text-[var(--muted)] uppercase';
    const [scrolled, setScrolled] = React.useState(false);
    const [menuOpen, setMenuOpen] = React.useState(false);

    React.useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 100);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Light (white) text only while floating over the hero; dark once shrunk or off-home.
    const light = isHome && !scrolled;
    // Non-home pages have no hero to overlay: keep a solid white bar at rest (full width), only shrink on scroll.
    const restBg =
        !isHome && !scrolled
            ? 'bg-white/95 shadow-[0_8px_30px_-16px_rgba(16,40,34,.18)]'
            : '';

    return (
        <div className="fixed inset-x-0 top-2 z-50 w-full">
            <NavBody visible={scrolled} className={restBg}>
                <Logo light={light} />
                <DesktopNav light={light} categories={categories} />
                <AuthButtons light={light} />
            </NavBody>

            <MobileNav visible={scrolled} className={restBg}>
                <MobileNavHeader>
                    <Logo light={light && !menuOpen} />
                    <span
                        className={cn(
                            light && !menuOpen
                                ? 'text-white'
                                : 'text-neutral-800',
                        )}
                    >
                        <MobileNavToggle
                            isOpen={menuOpen}
                            onClick={() => setMenuOpen((o) => !o)}
                        />
                    </span>
                </MobileNavHeader>

                <MobileNavMenu
                    isOpen={menuOpen}
                    onClose={() => setMenuOpen(false)}
                    className="tp"
                >
                    {user && (
                        <div className="mb-1 flex w-full items-center gap-3 rounded-2xl bg-[var(--primary-faint)] p-3">
                            <Avatar
                                name={user.name}
                                url={user.avatar_url}
                                size={42}
                            />
                            <div className="min-w-0">
                                <div className="truncate text-sm font-bold text-[var(--text)]">
                                    {user.name}
                                </div>
                                <div className="truncate text-xs text-[var(--muted)]">
                                    Selamat datang kembali 👋
                                </div>
                            </div>
                        </div>
                    )}

                    <MRow
                        href="/"
                        label="Home"
                        icon={MENU_ICONS.home}
                        active={path === '/'}
                        onNav={() => setMenuOpen(false)}
                    />

                    <div className={mSection}>Profil</div>
                    {PROFIL_LINKS.map((p) => (
                        <MRow
                            key={p.link}
                            href={p.link}
                            label={p.name}
                            desc={p.desc}
                            icon={p.icon}
                            active={path === p.link.split('#')[0]}
                            onNav={() => setMenuOpen(false)}
                        />
                    ))}

                    <div className={mSection}>Tour</div>
                    <MRow
                        href="/tour"
                        label="Semua Trip"
                        desc="Lihat semua destinasi"
                        icon={MENU_ICONS.trips}
                        active={path === '/tour'}
                        onNav={() => setMenuOpen(false)}
                    />
                    {categories.map((c) => (
                        <MRow
                            key={c.slug}
                            href={`/tour?category=${c.slug}`}
                            label={c.name}
                            icon={MENU_ICONS.pin}
                            onNav={() => setMenuOpen(false)}
                        />
                    ))}

                    <div className={mSection}>Bantuan</div>
                    <MRow
                        href="/kontak"
                        label="Kontak"
                        desc="Hubungi tim Tripin"
                        icon={MENU_ICONS.contact}
                        active={path.startsWith('/kontak')}
                        onNav={() => setMenuOpen(false)}
                    />

                    <div className="mt-5 flex w-full flex-col gap-2.5 border-t border-[var(--border)] pt-4">
                        {user ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        router.visit('/akun');
                                    }}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_8px_20px_-8px_var(--primary-ring)] transition-transform active:scale-[0.98]"
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    Akun Saya
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] text-sm font-semibold text-neutral-700 transition-colors hover:bg-black/[0.03] active:scale-[0.98]"
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <path d="m16 17 5-5-5-5" />
                                        <path d="M21 12H9" />
                                    </svg>
                                    Keluar
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        router.visit('/register');
                                    }}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_8px_20px_-8px_var(--primary-ring)] transition-transform active:scale-[0.98]"
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M19 8v6" />
                                        <path d="M22 11h-6" />
                                    </svg>
                                    Daftar Gratis
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        router.visit('/login');
                                    }}
                                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] text-sm font-semibold text-neutral-700 transition-colors hover:bg-black/[0.03] active:scale-[0.98]"
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                        <path d="m10 17 5-5-5-5" />
                                        <path d="M15 12H3" />
                                    </svg>
                                    Masuk
                                </button>
                            </>
                        )}
                    </div>
                </MobileNavMenu>
            </MobileNav>
        </div>
    );
}

interface SocialLinks {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    youtube?: string;
    whatsapp?: string;
    x?: string;
}

/** Urutan + ikon tiap platform; hanya yang punya value di DB yang dirender. */
const SOCIAL_ICONS: {
    key: keyof SocialLinks;
    label: string;
    icon: React.ReactNode;
}[] = [
    {
        key: 'instagram',
        label: 'Instagram',
        icon: (
            <>
                <rect width="20" height="20" x="2" y="2" rx="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </>
        ),
    },
    {
        key: 'facebook',
        label: 'Facebook',
        icon: (
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        ),
    },
    {
        key: 'tiktok',
        label: 'TikTok',
        icon: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
    },
    {
        key: 'youtube',
        label: 'YouTube',
        icon: (
            <>
                <path d="M22 8a2.8 2.8 0 0 0-2-2c-1.8-.5-9-.5-9-.5s-7.2 0-9 .5a2.8 2.8 0 0 0-2 2 29 29 0 0 0-.5 5 29 29 0 0 0 .5 5 2.8 2.8 0 0 0 2 2c1.8.5 9 .5 9 .5s7.2 0 9-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-5 29 29 0 0 0-.5-5z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
            </>
        ),
    },
    {
        key: 'x',
        label: 'X',
        icon: <path d="M4 4l16 16M20 4L4 20" />,
    },
];

function useSocial(): SocialLinks {
    return (usePage().props.social as SocialLinks | undefined) ?? {};
}

interface ContactInfo {
    phone?: string | null;
    address?: string | null;
}

function useContact(): ContactInfo {
    return (usePage().props.contact as ContactInfo | undefined) ?? {};
}

/** Normalisasi nomor WhatsApp jadi format wa.me (hapus non-digit, 0 depan -> 62). */
function waLink(raw: string): string {
    let digits = raw.replace(/\D/g, '');

    if (digits.startsWith('0')) {
        digits = '62' + digits.slice(1);
    }

    return `https://wa.me/${digits}`;
}

function Footer() {
    const { name: brandName, logo: brandLogo } = useBrand();
    const social = useSocial();
    const contact = useContact();
    const categories = useTourCategories();
    const socialLinks = SOCIAL_ICONS.filter(
        (s) => (social[s.key] ?? '').trim() !== '',
    );

    const exploreItems =
        categories.length > 0
            ? [
                  ...categories.slice(0, 5).map((c) => ({
                      label: c.name,
                      href: `/tour?category=${c.slug}`,
                  })),
                  { label: 'Semua Tour', href: '/tour' },
              ]
            : [{ label: 'Semua Tour', href: '/tour' }];

    const cols: { title: string; items: { label: string; href: string }[] }[] =
        [
            {
                title: 'Perusahaan',
                items: [
                    { label: 'Tentang Kami', href: '/tentang-kami' },
                    { label: 'Kontak', href: '/kontak' },
                    { label: 'FAQ', href: '/faq' },
                    { label: 'Cek Booking', href: '/cek-booking' },
                ],
            },
            {
                title: 'Bantuan & Kebijakan',
                items: [
                    { label: 'Kebijakan Refund', href: '/halaman/refund' },
                    {
                        label: 'Syarat & Ketentuan',
                        href: '/halaman/syarat-ketentuan',
                    },
                    {
                        label: 'Kebijakan Privasi',
                        href: '/halaman/kebijakan-privasi',
                    },
                ],
            },
            {
                title: 'Jelajahi',
                items: exploreItems,
            },
        ];

    return (
        <footer
            className="relative overflow-hidden border-t border-white/[0.08]"
            style={{ background: 'var(--deep)' }}
        >
            <div
                className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[640px] -translate-x-1/2 rounded-full"
                style={{
                    background:
                        'radial-gradient(circle, rgba(15,176,124,.22), transparent 70%)',
                }}
            />
            <div className="relative mx-auto max-w-[1200px] px-10 pt-16 pb-9">
                {/* Newsletter band */}
                <div className="mb-12 grid items-center gap-6 border-b border-white/10 pb-12 md:grid-cols-2">
                    <div>
                        <h3 className="text-2xl font-bold tracking-tight text-white">
                            Dapat info trip & promo duluan
                        </h3>
                        <p className="mt-2 text-[15px] text-[#7FCBBC]">
                            Langganan newsletter — tips trip, jadwal open trip
                            baru, dan diskon spesial langsung ke email kamu.
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => e.preventDefault()}
                        className="flex w-full gap-2.5 md:justify-end"
                    >
                        <input
                            type="email"
                            required
                            placeholder="Email kamu"
                            className="h-12 w-full max-w-sm rounded-xl border border-white/15 bg-white/[0.06] px-4 text-[15px] text-white placeholder:text-white/45 focus:border-[var(--primary)] focus:bg-white/10 focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="h-12 shrink-0 rounded-xl bg-[var(--primary)] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                        >
                            Langganan
                        </button>
                    </form>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:gap-12">
                    <div className="col-span-2 md:col-span-1">
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 11,
                            }}
                        >
                            {brandLogo ? (
                                <img
                                    src={brandLogo}
                                    alt={brandName}
                                    style={{
                                        height: 54,
                                        width: 'auto',
                                        objectFit: 'contain',
                                    }}
                                />
                            ) : (
                                <>
                                    <span className="fl-logo-box">
                                        <TripinMark />
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: 700,
                                            fontSize: 21,
                                            color: '#fff',
                                            letterSpacing: '-.02em',
                                        }}
                                    >
                                        {brandName}
                                    </span>
                                </>
                            )}
                        </div>
                        <p
                            style={{
                                margin: '16px 0 0',
                                fontSize: 14,
                                lineHeight: 1.6,
                                color: '#7FCBBC',
                                maxWidth: 280,
                            }}
                        >
                            Platform booking tour pantai &amp; pulau Indonesia.
                            Open trip, private trip, dan sewa perlengkapan
                            snorkeling.
                        </p>

                        <div
                            style={{
                                marginTop: 18,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 11,
                                maxWidth: 300,
                            }}
                        >
                            {contact.address && (
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: 10,
                                        fontSize: 13.5,
                                        lineHeight: 1.5,
                                        color: '#9FD9CB',
                                    }}
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#34D399"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{
                                            flex: '0 0 auto',
                                            marginTop: 1,
                                        }}
                                    >
                                        <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </svg>
                                    <span>{contact.address}</span>
                                </div>
                            )}
                            {contact.phone && (
                                <a
                                    href={`tel:${contact.phone.replace(/\s/g, '')}`}
                                    style={{
                                        display: 'flex',
                                        gap: 10,
                                        fontSize: 13.5,
                                        color: '#9FD9CB',
                                        alignItems: 'center',
                                    }}
                                    className="fl-footlink"
                                >
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#34D399"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{ flex: '0 0 auto' }}
                                    >
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                                    </svg>
                                    <span>{contact.phone}</span>
                                </a>
                            )}
                            <div
                                style={{
                                    display: 'flex',
                                    gap: 10,
                                    fontSize: 13.5,
                                    color: '#9FD9CB',
                                    alignItems: 'center',
                                }}
                            >
                                <svg
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#34D399"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    style={{ flex: '0 0 auto' }}
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 6v6l4 2" />
                                </svg>
                                <span>Senin–Sabtu · 08.00–20.00 WIB</span>
                            </div>
                        </div>

                        {social.whatsapp && (
                            <a
                                href={waLink(social.whatsapp)}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    marginTop: 18,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 9,
                                    background: 'rgba(255,255,255,.08)',
                                    border: '1px solid rgba(255,255,255,.14)',
                                    borderRadius: 10,
                                    padding: '11px 15px',
                                    color: '#fff',
                                    fontSize: 14,
                                    fontWeight: 600,
                                }}
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#34D399"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                                </svg>
                                WhatsApp {social.whatsapp}
                            </a>
                        )}
                        {socialLinks.length > 0 && (
                            <div className="mt-5 flex items-center gap-2.5">
                                {socialLinks.map((s) => (
                                    <a
                                        key={s.key}
                                        href={social[s.key]}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={s.label}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-white/80 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                    >
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            {s.icon}
                                        </svg>
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    {cols.map((c) => (
                        <div key={c.title}>
                            <div
                                style={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: '#fff',
                                    textTransform: 'uppercase',
                                    letterSpacing: '.06em',
                                    marginBottom: 16,
                                }}
                            >
                                {c.title}
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 11,
                                }}
                            >
                                {c.items.map((i) => (
                                    <Link
                                        key={i.label}
                                        href={i.href}
                                        className="fl-footlink"
                                    >
                                        {i.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div
                    style={{
                        height: 1,
                        background: 'rgba(255,255,255,.1)',
                        margin: '40px 0 24px',
                    }}
                />

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 18,
                        flexWrap: 'wrap',
                    }}
                >
                    <span style={{ fontSize: 13, color: '#5EA796' }}>
                        © 2026 {brandName}. Semua hak dilindungi.
                    </span>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 18,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Link
                            href="/halaman/syarat-ketentuan"
                            className="fl-footlink"
                            style={{ fontSize: 13 }}
                        >
                            Syarat
                        </Link>
                        <Link
                            href="/halaman/kebijakan-privasi"
                            className="fl-footlink"
                            style={{ fontSize: 13 }}
                        >
                            Privasi
                        </Link>
                        <Link
                            href="/halaman/refund"
                            className="fl-footlink"
                            style={{ fontSize: 13 }}
                        >
                            Refund
                        </Link>
                        <button
                            type="button"
                            onClick={() =>
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                            }
                            className="flex items-center gap-1.5 text-[13px] font-medium text-[#7FCBBC] transition-colors hover:text-white"
                        >
                            Ke atas
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="m18 15-6-6-6 6" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { url } = usePage();
    const isHome = url === '/' || url.startsWith('/?') || url.startsWith('/#');

    return (
        <div
            className="tp"
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                background: '#fff',
            }}
        >
            <FlashListener />
            <Navbar />
            <main style={{ flex: 1, paddingTop: isHome ? 0 : 72 }}>
                {children}
            </main>
            <Footer />
        </div>
    );
}
