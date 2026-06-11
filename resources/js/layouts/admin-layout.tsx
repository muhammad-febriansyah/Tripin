import { Link, usePage } from '@inertiajs/react';
import * as React from 'react';

import { FlashListener } from '@/components/flash-listener';
import { Icon } from '@/components/tripin/icon';
import { Logo } from '@/components/tripin/ui';
import { usePermissions } from '@/hooks/use-permissions';

interface NavItem {
    label: string;
    href: string;
    icon: string;
    permission?: string;
    badge?: number;
    badgeKey?: string;
}

interface NavGroup {
    label: string;
    items: NavItem[];
}

const navGroups: NavGroup[] = [
    {
        label: 'Utama',
        items: [{ label: 'Dashboard', href: '/admin/dashboard', icon: 'layoutDashboard' }],
    },
    {
        label: 'Master',
        items: [
            { label: 'Kategori Tour', href: '/admin/tour-categories', icon: 'tags', permission: 'tour-categories.view' },
            { label: 'Tour', href: '/admin/tours', icon: 'palmtree', permission: 'tours.view' },
            { label: 'Jadwal Trip', href: '/admin/schedules', icon: 'calendarDays', permission: 'schedules.view' },
            { label: 'Kategori Rental', href: '/admin/rental-categories', icon: 'tags', permission: 'rental-categories.view' },
            { label: 'Barang Rental', href: '/admin/rental-items', icon: 'backpack', permission: 'rental-items.view' },
        ],
    },
    {
        label: 'Transaksi',
        items: [
            { label: 'Booking', href: '/admin/bookings', icon: 'bookOpen', permission: 'bookings.view' },
            { label: 'Verifikasi Pembayaran', href: '/admin/payments/verification', icon: 'badgeCheck', permission: 'payments.verify', badgeKey: 'payments_waiting' },
            { label: 'Semua Pembayaran', href: '/admin/payments', icon: 'wallet', permission: 'payments.view' },
        ],
    },
    {
        label: 'Operasional',
        items: [
            { label: 'Check-in Hari Ini', href: '/admin/checkin', icon: 'clipboard', permission: 'operations.checkin' },
            { label: 'Pengembalian Barang', href: '/admin/returns', icon: 'packageCheck', permission: 'operations.return' },
        ],
    },
    {
        label: 'Laporan',
        items: [{ label: 'Laporan', href: '/admin/reports', icon: 'barChart', permission: 'reports.view' }],
    },
    {
        label: 'Konten',
        items: [
            { label: 'Tentang Kami', href: '/admin/about', icon: 'compass', permission: 'pages.view' },
            { label: 'Halaman Statis', href: '/admin/pages', icon: 'fileText', permission: 'pages.view' },
            { label: 'FAQ', href: '/admin/faqs', icon: 'helpCircle', permission: 'faqs.view' },
            { label: 'Testimoni', href: '/admin/testimonials', icon: 'quote', permission: 'testimonials.view', badgeKey: 'testimonials_pending' },
        ],
    },
    {
        label: 'Pengaturan',
        items: [
            { label: 'Rekening Bank', href: '/admin/bank-accounts', icon: 'landmark', permission: 'bank-accounts.manage' },
            { label: 'Pengaturan', href: '/admin/settings', icon: 'settings', permission: 'settings.manage' },
            { label: 'User & Role', href: '/admin/users', icon: 'users', permission: 'users.manage' },
            { label: 'Log Aktivitas', href: '/admin/activity-logs', icon: 'history', permission: 'activity-logs.view' },
        ],
    },
];

function Sidebar({ currentPath }: { currentPath: string }) {
    const { can } = usePermissions();
    const badges = (usePage().props as { badges?: Record<string, number> }).badges ?? {};

    // Item aktif = href terpanjang yang cocok, agar /admin/payments/verification
    // tidak ikut menyalakan /admin/payments (prefix yang lebih pendek).
    const activeHref = navGroups
        .flatMap((g) => g.items.map((i) => i.href))
        .filter((href) => currentPath === href || currentPath.startsWith(href + '/'))
        .sort((a, b) => b.length - a.length)[0];

    return (
        <aside style={{ width: 264, background: 'var(--deep)', flex: '0 0 auto', display: 'flex', flexDirection: 'column', height: '100vh' }}>
            <div style={{ height: 72, flex: '0 0 auto', display: 'flex', alignItems: 'center', padding: '0 22px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                <Logo size={32} dark />
            </div>
            <nav style={{ flex: 1, minHeight: 0, padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
                {navGroups.map((group) => {
                    const items = group.items.filter((i) => !i.permission || can(i.permission));

                    if (items.length === 0) {
                        return null;
                    }

                    return (
                        <div key={group.label}>
                            <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,.4)', padding: '0 10px 8px' }}>{group.label}</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {items.map((item) => {
                                    const on = item.href === activeHref;
                                    const badge = item.badgeKey ? (badges[item.badgeKey] ?? 0) : item.badge;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 11,
                                                padding: '9px 11px',
                                                borderRadius: 9,
                                                position: 'relative',
                                                background: on ? 'rgba(255,255,255,.12)' : 'transparent',
                                                color: on ? '#fff' : 'rgba(255,255,255,.66)',
                                                fontWeight: on ? 600 : 500,
                                                fontSize: 13.5,
                                            }}
                                        >
                                            {on && <span style={{ position: 'absolute', left: -14, top: 7, bottom: 7, width: 3, borderRadius: 2, background: 'var(--primary)' }} />}
                                            <Icon name={item.icon} size={17.5} color={on ? '#7BE0B8' : 'rgba(255,255,255,.6)'} />
                                            <span style={{ flex: 1 }}>{item.label}</span>
                                            {!!badge && badge > 0 && (
                                                <span style={{ background: 'var(--danger)', color: '#fff', fontSize: 10.5, fontWeight: 700, minWidth: 18, height: 18, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{badge}</span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
}

function UserMenu({ name, initials, avatarUrl }: { name: string; initials: string; avatarUrl?: string | null }) {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!open) {
            return;
        }

        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDown);

        return () => document.removeEventListener('mousedown', onDown);
    }, [open]);

    const items: { label: string; icon: string; href: string; method?: 'post' }[] = [
        { label: 'Profil', icon: 'user', href: '/settings/profile' },
        { label: 'Pengaturan', icon: 'settings', href: '/settings/security' },
    ];

    return (
        <div ref={ref} style={{ position: 'relative' }}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'transparent', border: 0, cursor: 'pointer', padding: '4px 6px', borderRadius: 10 }}
            >
                {avatarUrl ? (
                    <img src={avatarUrl} alt={name} style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover', background: 'var(--primary-soft)' }} />
                ) : (
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13.5 }}>{initials}</div>
                )}
                <div style={{ lineHeight: 1.2, textAlign: 'left' }} className="tp-user-meta">
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{name}</div>
                    <div className="muted" style={{ fontSize: 11.5 }}>Operator</div>
                </div>
                <Icon name="chevronDown" size={15} color="var(--muted)" style={{ transition: 'transform .15s', transform: open ? 'rotate(180deg)' : 'none' }} />
            </button>

            {open && (
                <div
                    className="tp-card"
                    style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 220, padding: 6, boxShadow: 'var(--sh-md)', zIndex: 50 }}
                >
                    <div style={{ padding: '8px 10px 10px' }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{name}</div>
                        <div className="muted" style={{ fontSize: 11.5 }}>Operator</div>
                    </div>
                    <hr className="tp-divider" />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 6 }}>
                        {items.map((it) => (
                            <Link
                                key={it.href}
                                href={it.href}
                                onClick={() => setOpen(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 8, fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}
                                className="tp-menu-item"
                            >
                                <Icon name={it.icon} size={16} color="var(--muted)" />
                                {it.label}
                            </Link>
                        ))}
                        <hr className="tp-divider" style={{ margin: '6px 0' }} />
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            onClick={() => setOpen(false)}
                            className="tp-menu-item"
                            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', borderRadius: 8, fontSize: 13.5, fontWeight: 500, color: 'var(--danger)', background: 'transparent', border: 0, cursor: 'pointer', width: '100%', textAlign: 'left' }}
                        >
                            <Icon name="logout" size={16} color="var(--danger)" />
                            Keluar
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}

const NOTIFS: { icon: string; accent?: boolean; title: string; desc: string; time: string; unread: boolean }[] = [
    { icon: 'badgeCheck', title: 'Pembayaran menunggu verifikasi', desc: 'BKG-20260607-0012 · Rp 285.000', time: '2 mnt', unread: true },
    { icon: 'bookOpen', title: 'Booking baru masuk', desc: 'Open Trip Pulau Pahawang · 2 pax', time: '18 mnt', unread: true },
    { icon: 'packageCheck', accent: true, title: 'Barang telat dikembalikan', desc: 'GoPro Hero 12 · telat 2 hari', time: '1 jam', unread: true },
    { icon: 'clock', title: 'DP mendekati deadline', desc: 'BKG-0009 · jatuh tempo 21 Jun', time: '3 jam', unread: false },
];

function NotifMenu() {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef<HTMLDivElement>(null);
    const unread = NOTIFS.filter((n) => n.unread).length;

    React.useEffect(() => {
        if (!open) {
            return;
        }

        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDown);

        return () => document.removeEventListener('mousedown', onDown);
    }, [open]);

    return (
        <div ref={ref} style={{ position: 'relative' }}>
            <button className="tp-btn tp-btn--ghost tp-btn--icon" style={{ position: 'relative' }} type="button" title="Notifikasi" onClick={() => setOpen((o) => !o)}>
                <Icon name="bell" size={19} />
                {unread > 0 && <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: 4, background: 'var(--danger)', border: '1.5px solid #fff' }} />}
            </button>

            {open && (
                <div className="tp-card" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 348, padding: 0, overflow: 'hidden', boxShadow: 'var(--sh-md)', zIndex: 50 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14.5, fontWeight: 600 }}>Notifikasi</span>
                            {unread > 0 && <span className="tp-badge tp-badge--primary">{unread} baru</span>}
                        </div>
                        <a style={{ fontSize: 12.5, fontWeight: 600 }}>Tandai dibaca</a>
                    </div>
                    <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                        {NOTIFS.map((n, i) => (
                            <div key={i} className="tp-menu-item" style={{ display: 'flex', gap: 12, padding: '12px 16px', cursor: 'pointer', background: n.unread ? 'var(--primary-faint)' : '#fff', borderBottom: '1px solid var(--border)' }}>
                                <div style={{ width: 36, height: 36, borderRadius: 10, flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: n.accent ? 'var(--accent-soft)' : 'var(--primary-soft)', color: n.accent ? 'var(--accent-soft-text)' : 'var(--primary-soft-text)' }}>
                                    <Icon name={n.icon} size={18} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.3 }}>{n.title}</div>
                                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{n.desc}</div>
                                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{n.time} lalu</div>
                                </div>
                                {n.unread && <span style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--primary)', flex: '0 0 auto', marginTop: 6 }} />}
                            </div>
                        ))}
                    </div>
                    <div style={{ padding: 10, textAlign: 'center' }}>
                        <a style={{ fontSize: 13, fontWeight: 600 }}>Lihat semua notifikasi</a>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const page = usePage();
    const auth = (page.props as { auth?: { user?: { name?: string; avatar_url?: string | null } } }).auth;
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : page.url;
    const name = auth?.user?.name ?? 'Admin';
    const initials = name
        .split(' ')
        .map((w) => w.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();
    const todayLabel = new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const [sidebarOpen, setSidebarOpen] = React.useState(true);

    return (
        <div className="tp" style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
            <FlashListener />
            <div style={{ width: sidebarOpen ? 264 : 0, flex: '0 0 auto', overflow: 'hidden', transition: 'width .22s ease' }}>
                <Sidebar currentPath={currentPath} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh' }}>
                <header style={{ height: 72, background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '0 28px', flex: '0 0 auto' }}>
                    {/* left: toggle + search */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                        <button className="tp-btn tp-btn--ghost tp-btn--icon" type="button" title={sidebarOpen ? 'Sembunyikan menu' : 'Tampilkan menu'} onClick={() => setSidebarOpen((o) => !o)} style={{ flex: '0 0 auto' }}>
                            <Icon name="menu" size={20} />
                        </button>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: 400, maxWidth: '32vw' }}>
                            <span style={{ position: 'absolute', left: 13, color: '#9fb0aa', display: 'flex', pointerEvents: 'none' }}>
                                <Icon name="search" size={17} />
                            </span>
                            <input
                                className="tp-input"
                                placeholder="Cari booking, tour, atau pelanggan…"
                                style={{ height: 42, paddingLeft: 40, paddingRight: 52, background: 'var(--bg)' }}
                            />
                            <span style={{ position: 'absolute', right: 10, display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: 11, fontWeight: 600, color: 'var(--muted)', background: '#fff', border: '1px solid var(--border)', borderRadius: 6, padding: '2px 6px' }}>⌘K</span>
                        </div>
                    </div>

                    {/* right cluster */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div className="tp-pill-date" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', borderRadius: 999, background: 'var(--primary-faint)', border: '1px solid var(--primary-soft)', color: 'var(--primary-soft-text)', fontSize: 13, fontWeight: 600 }}>
                            <Icon name="calendarDays" size={15} />
                            {todayLabel}
                        </div>
                        <div className="tp-pill-trip" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', borderRadius: 999, background: 'var(--accent-soft)', border: '1px solid #f3d79a', color: 'var(--accent-soft-text)', fontSize: 13, fontWeight: 600 }}>
                            <Icon name="ship" size={15} />
                            3 trip hari ini
                        </div>

                        <NotifMenu />
                        <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
                        <UserMenu name={name} initials={initials} avatarUrl={auth?.user?.avatar_url} />
                    </div>
                </header>
                <main style={{ padding: 28, flex: 1, minHeight: 0, overflowY: 'auto' }}>
                    {children}
                </main>
            </div>
        </div>
    );
}
