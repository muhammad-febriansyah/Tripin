import { Head, Link, usePage } from '@inertiajs/react';

import { Icon } from '@/components/tripin/icon';
import { Badge, Btn } from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';

interface Stats {
    bookings_today: number;
    bookings_delta: number | null;
    revenue_month: number;
    revenue_delta: number | null;
    pax_week: number;
    nearest_trip: { name: string; trip_date: string; booked: number; quota: number } | null;
}

interface Props {
    stats: Stats;
    revenue30: { labels: string[]; values: number[] };
    upcoming: { trip_date: string; name: string; booked: number; quota: number }[];
    waitingVerifications: { code: string; customer: string; amount: number }[];
    dpDeadlines: { code: string; customer: string; amount: number; deadline: string }[];
    todayOps: { trips: { name: string; booked: number; quota: number; status: string }[]; checkin_pending: number };
    cashFlow: { in: number; out: number; net: number };
    receivables: number;
    bookingStatus: { label: string; color: string; count: number }[];
    recentBookings: { code: string; customer: string; tour: string; amount: number; status: string; status_label: string; created_at: string }[];
    topTours: { name: string; bookings: number; pax: number }[];
    actionNeeded: { verifications: number; dp_deadlines: number; checkin_today: number };
}

// Warna enum (yellow/blue/...) → varian badge .tp-badge--*.
const BADGE_VARIANT: Record<string, string> = {
    yellow: 'warning',
    blue: 'info',
    purple: 'navy',
    green: 'success',
    red: 'danger',
    gray: 'muted',
    orange: 'amber',
};

function AreaChart({ data, height = 210, color = 'var(--primary)' }: { data: number[]; height?: number; color?: string }) {
    const W = 640;
    const H = height;
    const pad = 8;
    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const span = max - min || 1;
    const x = (i: number) => pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2);
    const y = (v: number) => H - 10 - ((v - min) / span) * (H - 34);
    const line = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    const area = `${line} L${x(data.length - 1).toFixed(1)} ${H} L${x(0).toFixed(1)} ${H} Z`;

    return (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height, display: 'block' }}>
            <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0FB07C" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#0FB07C" stopOpacity="0" />
                </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((g) => (
                <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#EEF3F1" strokeWidth="1" />
            ))}
            <path d={area} fill="url(#areaFill)" />
            <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {data.map((v, i) => (i === data.length - 1 ? <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="#fff" stroke={color} strokeWidth="2.5" /> : null))}
        </svg>
    );
}

function StatCard({ icon, label, value, delta, sub, accent }: { icon: string; label: string; value: string; delta?: number | null; sub?: string; accent?: boolean }) {
    const up = (delta ?? 0) >= 0;
    return (
        <div className="tp-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span className="muted" style={{ fontSize: 13, fontWeight: 500 }}>
                    {label}
                </span>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: accent ? 'var(--accent-soft)' : 'var(--primary-soft)', color: accent ? 'var(--accent-soft-text)' : 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={icon} size={19} />
                </div>
            </div>
            <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.02em' }} className="num">
                {value}
            </div>
            {delta !== undefined && delta !== null ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 10 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600, color: up ? 'var(--success)' : 'var(--danger)', background: up ? '#DCFCE7' : '#FEE2E2', padding: '3px 8px', borderRadius: 999 }}>
                        <Icon name={up ? 'trendingUp' : 'trendingDown'} size={13} />
                        {up ? '+' : ''}{delta}%
                    </span>
                    <span className="muted" style={{ fontSize: 12 }}>
                        {sub}
                    </span>
                </div>
            ) : (
                sub && (
                    <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>
                        {sub}
                    </div>
                )
            )}
        </div>
    );
}

function CardHead({ title, href }: { title: string; href?: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <h3 style={{ fontSize: 15.5 }}>{title}</h3>
            {href && (
                <Link href={href} style={{ fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    Lihat semua
                    <Icon name="arrowRight" size={13} />
                </Link>
            )}
        </div>
    );
}

function MiniRow({ cells, action }: { cells: React.ReactNode; action: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: '1px solid var(--border)' }}>
            {cells}
            <div style={{ marginLeft: 'auto' }}>{action}</div>
        </div>
    );
}

function dayParts(date: string): [string, string] {
    const dt = new Date(date);
    return [String(dt.getDate()), dt.toLocaleDateString('id-ID', { month: 'short' })];
}

function deadlineLabel(iso: string): string {
    const dt = new Date(iso);
    return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function greeting(): string {
    const h = new Date().getHours();
    if (h < 11) {
        return 'Selamat pagi';
    }
    if (h < 15) {
        return 'Selamat siang';
    }
    if (h < 19) {
        return 'Selamat sore';
    }
    return 'Selamat malam';
}

function todayLabel(): string {
    return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// Strip "perlu tindakan": pill jumlah tugas yang menunggu, link ke halamannya.
function ActionPill({ icon, count, label, href, tone }: { icon: string; count: number; label: string; href: string; tone: 'danger' | 'amber' | 'primary' }) {
    const c =
        tone === 'danger'
            ? { bg: '#FEE2E2', fg: 'var(--danger)' }
            : tone === 'amber'
              ? { bg: '#FEF3C7', fg: '#B45309' }
              : { bg: 'var(--primary-soft)', fg: 'var(--primary-soft-text)' };
    return (
        <Link href={href} className="tp-card" style={{ flex: 1, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={icon} size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
                <div className="num" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.1 }}>
                    {count}
                </div>
                <div className="muted" style={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {label}
                </div>
            </div>
            <Icon name="arrowRight" size={15} color="var(--muted)" />
        </Link>
    );
}

function MoneyLine({ label, value, color, icon }: { label: string; value: number; color?: string; icon: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0' }}>
            <Icon name={icon} size={16} color={color ?? 'var(--muted)'} />
            <span style={{ fontSize: 13 }} className="muted">
                {label}
            </span>
            <span className="num" style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 600, color }}>
                {formatRupiah(value)}
            </span>
        </div>
    );
}

export default function Dashboard({ stats, revenue30, upcoming, waitingVerifications, dpDeadlines, todayOps, cashFlow, receivables, bookingStatus, recentBookings, topTours, actionNeeded }: Props) {
    const totalRevenue30 = revenue30.values.reduce((a, b) => a + b, 0);
    const user = usePage().props.auth?.user as { name?: string } | undefined;
    const firstName = (user?.name ?? '').split(' ')[0] || 'Admin';
    const totalBookings = bookingStatus.reduce((a, b) => a + b.count, 0);
    const pills = [
        { icon: 'badgeCheck', count: actionNeeded.verifications, label: 'Menunggu verifikasi', href: '/admin/payments/verification', tone: 'amber' as const },
        { icon: 'clock', count: actionNeeded.dp_deadlines, label: 'DP mendekati deadline', href: '/admin/bookings', tone: 'danger' as const },
        { icon: 'logIn', count: actionNeeded.checkin_today, label: 'Check-in hari ini', href: '/admin/checkin', tone: 'primary' as const },
    ].filter((p) => p.count > 0);

    return (
        <>
            <Head title="Dashboard" />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                    <h1 style={{ fontSize: 25 }}>{greeting()}, {firstName} 👋</h1>
                    <p className="muted" style={{ fontSize: 14, marginTop: 5 }}>{todayLabel()} · ringkasan operasional Tripin.</p>
                </div>
                <Link href="/admin/reports">
                    <Btn variant="outline" icon="download">
                        Lihat Laporan
                    </Btn>
                </Link>
            </div>

            {pills.length > 0 && (
                <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
                    {pills.map((p) => (
                        <ActionPill key={p.label} {...p} />
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 18 }}>
                <StatCard icon="calendarCheck" label="Booking Hari Ini" value={String(stats.bookings_today)} delta={stats.bookings_delta} sub="vs kemarin" />
                <StatCard icon="wallet" label="Pendapatan Bulan Ini" value={formatRupiah(stats.revenue_month)} delta={stats.revenue_delta} sub="vs bulan lalu" />
                <StatCard icon="users" label="Pax Minggu Ini" value={String(stats.pax_week)} sub="trip minggu ini" />
                {stats.nearest_trip ? (
                    <StatCard icon="ship" label="Trip Terdekat" value={stats.nearest_trip.name} sub={`${formatTanggal(stats.nearest_trip.trip_date)} · ${stats.nearest_trip.booked}/${stats.nearest_trip.quota} pax`} accent />
                ) : (
                    <StatCard icon="ship" label="Trip Terdekat" value="—" sub="belum ada jadwal" accent />
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, marginBottom: 18 }}>
                <div className="tp-card" style={{ padding: 22 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
                        <div>
                            <h3 style={{ fontSize: 15.5 }}>Pendapatan 30 Hari</h3>
                            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }} className="num">
                                {formatRupiah(totalRevenue30)}
                            </div>
                        </div>
                        {stats.revenue_delta !== null && (
                            <Badge variant={stats.revenue_delta >= 0 ? 'success' : 'danger'} icon={stats.revenue_delta >= 0 ? 'trendingUp' : 'trendingDown'}>
                                {stats.revenue_delta >= 0 ? '+' : ''}{stats.revenue_delta}% MoM
                            </Badge>
                        )}
                    </div>
                    <AreaChart data={revenue30.values} height={210} />
                </div>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Trip 7 Hari ke Depan" />
                    <div style={{ marginTop: 8 }}>
                        {upcoming.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada trip dalam 7 hari ke depan.</p>}
                        {upcoming.map((t) => {
                            const [day, mon] = dayParts(t.trip_date);
                            const full = t.booked >= t.quota;
                            return (
                                <div key={t.trip_date + t.name} style={{ padding: '11px 0', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--primary-faint)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                                                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary-soft-text)' }}>{day}</span>
                                                <span style={{ fontSize: 8.5, color: 'var(--muted)' }}>{mon}</span>
                                            </div>
                                            <div style={{ fontSize: 12.5, fontWeight: 600, maxWidth: 130, lineHeight: 1.3 }}>{t.name}</div>
                                        </div>
                                        <span className="num" style={{ fontSize: 12, fontWeight: 600, color: full ? 'var(--accent-soft-text)' : 'var(--muted)' }}>
                                            {t.booked}/{t.quota}
                                        </span>
                                    </div>
                                    <div style={{ height: 4, borderRadius: 2, background: '#EEF3F1', marginTop: 8, overflow: 'hidden' }}>
                                        <div style={{ width: `${Math.min((t.booked / Math.max(t.quota, 1)) * 100, 100)}%`, height: '100%', background: full ? 'var(--accent)' : 'var(--primary)' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 18 }}>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Operasional Hari Ini" href="/admin/schedules" />
                    <div style={{ marginTop: 8 }}>
                        {todayOps.trips.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Tidak ada trip berangkat hari ini.</p>}
                        {todayOps.trips.map((t, i) => {
                            const full = t.booked >= t.quota;
                            return (
                                <div key={t.name + i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--primary-faint)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Icon name="ship" size={17} />
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</span>
                                    <span className="num" style={{ fontSize: 12, fontWeight: 600, color: full ? 'var(--accent-soft-text)' : 'var(--muted)' }}>
                                        {t.booked}/{t.quota}
                                    </span>
                                </div>
                            );
                        })}
                        {todayOps.checkin_pending > 0 && (
                            <Link href="/admin/checkin" style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 12, fontSize: 12.5, fontWeight: 600, color: 'var(--primary-soft-text)' }}>
                                <Icon name="logIn" size={15} />
                                {todayOps.checkin_pending} tamu belum check-in
                                <Icon name="arrowRight" size={13} />
                            </Link>
                        )}
                    </div>
                </div>

                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Arus Kas Bulan Ini" href="/admin/payments" />
                    <div style={{ marginTop: 10 }}>
                        <MoneyLine label="Uang masuk" value={cashFlow.in} color="var(--success)" icon="trendingUp" />
                        <MoneyLine label="Uang keluar" value={cashFlow.out} color="var(--danger)" icon="trendingDown" />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 0 0', marginTop: 6, borderTop: '1px solid var(--border)' }}>
                            <Icon name="wallet" size={17} color="var(--primary)" />
                            <span style={{ fontSize: 13, fontWeight: 600 }}>Saldo bersih</span>
                            <span className="num" style={{ marginLeft: 'auto', fontSize: 18, fontWeight: 700, color: cashFlow.net >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                                {formatRupiah(cashFlow.net)}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Piutang & Booking" href="/admin/bookings" />
                    <div style={{ marginTop: 6 }}>
                        <span className="muted" style={{ fontSize: 12.5 }}>Sisa pelunasan booking aktif</span>
                        <div className="num" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-.02em', color: receivables > 0 ? 'var(--accent-soft-text)' : 'var(--text)', marginTop: 2 }}>
                            {formatRupiah(receivables)}
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 14 }}>
                        {bookingStatus.filter((s) => s.count > 0).map((s) => (
                            <Badge key={s.label} variant={BADGE_VARIANT[s.color] ?? 'muted'}>
                                {s.label} {s.count}
                            </Badge>
                        ))}
                        {totalBookings === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada booking.</span>}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Menunggu Verifikasi" href="/admin/payments/verification" />
                    <div style={{ marginTop: 8 }}>
                        {waitingVerifications.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Tidak ada pembayaran menunggu verifikasi.</p>}
                        {waitingVerifications.map((p) => (
                            <MiniRow
                                key={p.code}
                                cells={
                                    <>
                                        <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                            {p.code}
                                        </span>
                                        <span style={{ fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.customer}</span>
                                        <span className="num muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                                            {formatRupiah(p.amount)}
                                        </span>
                                    </>
                                }
                                action={
                                    <Link href="/admin/payments/verification">
                                        <Btn variant="outline" size="sm" icon="badgeCheck">
                                            Verifikasi
                                        </Btn>
                                    </Link>
                                }
                            />
                        ))}
                    </div>
                </div>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="DP Mendekati Deadline" href="/admin/bookings" />
                    <div style={{ marginTop: 8 }}>
                        {dpDeadlines.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Tidak ada DP mendekati deadline.</p>}
                        {dpDeadlines.map((b) => (
                            <MiniRow
                                key={b.code}
                                cells={
                                    <>
                                        <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                            {b.code}
                                        </span>
                                        <span style={{ fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.customer}</span>
                                        <span className="num" style={{ fontSize: 12.5, color: 'var(--danger)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                            {formatRupiah(b.amount)}
                                        </span>
                                    </>
                                }
                                action={
                                    <span style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                                        <Icon name="clock" size={13} />
                                        {deadlineLabel(b.deadline)}
                                    </span>
                                }
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 18 }}>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Booking Terbaru" href="/admin/bookings" />
                    <div style={{ marginTop: 8 }}>
                        {recentBookings.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada booking.</p>}
                        {recentBookings.map((b) => (
                            <MiniRow
                                key={b.code}
                                cells={
                                    <>
                                        <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                            {b.code}
                                        </span>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.customer}</div>
                                            <div className="muted" style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.tour}</div>
                                        </div>
                                        <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                            {formatRupiah(b.amount)}
                                        </span>
                                    </>
                                }
                                action={<Badge variant={BADGE_VARIANT[bookingStatus.find((s) => s.label === b.status_label)?.color ?? 'gray'] ?? 'muted'}>{b.status_label}</Badge>}
                            />
                        ))}
                    </div>
                </div>
                <div className="tp-card" style={{ padding: 22 }}>
                    <CardHead title="Tour Terlaris Bulan Ini" href="/admin/reports" />
                    <div style={{ marginTop: 8 }}>
                        {topTours.length === 0 && <p className="muted" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada booking bulan ini.</p>}
                        {topTours.map((t, i) => (
                            <div key={t.name + i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                <span className="num" style={{ width: 22, height: 22, borderRadius: 7, background: i === 0 ? 'var(--accent-soft)' : 'var(--primary-faint)', color: i === 0 ? 'var(--accent-soft-text)' : 'var(--primary-soft-text)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {i + 1}
                                </span>
                                <span style={{ fontSize: 13, fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</span>
                                <span className="num muted" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                                    {t.bookings} booking · {t.pax} pax
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
