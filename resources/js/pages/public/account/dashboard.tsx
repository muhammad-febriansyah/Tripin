import { Head, Link, useForm } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';

interface BookingRow {
    code: string;
    tour: string;
    tour_slug: string | null;
    trip_date: string | null;
    pax: number;
    grand_total: number;
    status: string;
    payment_status: string;
    payment_url: string;
}

interface PageProps {
    profile: { name: string; email: string };
    stats: { total: number; upcoming: number; paid: number };
    bookings: BookingRow[];
    myTestimonial: { rating: number; message: string; meta: string | null; is_approved: boolean } | null;
}

function TestimonialForm({ existing }: { existing: PageProps['myTestimonial'] }) {
    const form = useForm({ rating: existing?.rating ?? 5, message: existing?.message ?? '', meta: existing?.meta ?? '' });
    const [hover, setHover] = React.useState(0);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/akun/testimoni', { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-white p-6">
            <div className="flex items-center gap-2">
                <Icon name="star" size={18} color="#F59E0B" fill="#F59E0B" />
                <h2 className="text-lg font-bold text-[var(--text)]">{existing ? 'Testimoni kamu' : 'Bagikan pengalamanmu'}</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">{existing ? 'Edit testimoni kamu. Perubahan akan ditinjau admin sebelum tayang.' : 'Sudah pernah trip bareng Tripin? Tulis testimoni — tayang setelah disetujui admin.'}</p>

            {existing && (
                <span className={'mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ' + (existing.is_approved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>
                    <Icon name={existing.is_approved ? 'badgeCheck' : 'clock'} size={13} />
                    {existing.is_approved ? 'Tayang di halaman utama' : 'Menunggu moderasi admin'}
                </span>
            )}

            <div className="mt-4 flex items-center gap-1.5" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onMouseEnter={() => setHover(n)} onClick={() => form.setData('rating', n)} aria-label={`${n} bintang`}>
                        <Icon name="star" size={26} color="#F59E0B" fill={(hover || form.data.rating) >= n ? '#F59E0B' : 'none'} />
                    </button>
                ))}
            </div>

            <textarea
                value={form.data.message}
                onChange={(e) => form.setData('message', e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Ceritakan pengalaman trip kamu (min 10 karakter)…"
                className="mt-4 w-full rounded-xl border border-[var(--border-strong)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-ring)]"
            />
            {form.errors.message && <p className="mt-1 text-xs text-[var(--danger)]">{form.errors.message}</p>}

            <input
                value={form.data.meta}
                onChange={(e) => form.setData('meta', e.target.value)}
                maxLength={80}
                placeholder="Trip & kota (opsional) — mis. Trip Pahawang · Jakarta"
                className="mt-3 w-full rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-ring)]"
            />

            <button type="submit" disabled={form.processing} className="tp-btn tp-btn--primary mt-4">
                <Icon name="send" size={16} color="#fff" />
                {existing ? 'Perbarui Testimoni' : 'Kirim Testimoni'}
            </button>
        </form>
    );
}

const STATUS: Record<string, { label: string; cls: string }> = {
    pending: { label: 'Menunggu', cls: 'bg-amber-100 text-amber-700' },
    confirmed: { label: 'Terkonfirmasi', cls: 'bg-[var(--primary-soft)] text-[var(--primary-soft-text)]' },
    completed: { label: 'Selesai', cls: 'bg-sky-100 text-sky-700' },
    cancelled: { label: 'Dibatalkan', cls: 'bg-red-100 text-red-700' },
    expired: { label: 'Kedaluwarsa', cls: 'bg-neutral-100 text-neutral-500' },
};

const PAYMENT: Record<string, { label: string; cls: string }> = {
    unpaid: { label: 'Belum bayar', cls: 'bg-red-50 text-red-600' },
    partial: { label: 'DP terbayar', cls: 'bg-amber-50 text-amber-700' },
    paid: { label: 'Lunas', cls: 'bg-emerald-50 text-emerald-700' },
};

function rupiah(n: number): string {
    return 'Rp ' + n.toLocaleString('id-ID');
}

function StatCard({ icon, value, label }: { icon: string; value: number; label: string }) {
    return (
        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-strong)] bg-white p-5 shadow-[0_1px_2px_rgba(16,40,34,.04),0_16px_36px_-28px_rgba(16,40,34,.2)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[#34d399] text-white">
                <Icon name={icon} size={22} color="#fff" />
            </span>
            <div>
                <div className="text-2xl font-bold text-[var(--text)]">{value}</div>
                <div className="text-xs text-[var(--muted)]">{label}</div>
            </div>
        </div>
    );
}

export default function AccountDashboard({ profile, stats, bookings, myTestimonial }: PageProps) {
    return (
        <>
            <Head title="Akun Saya" />

            <PageHeader
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Akun Saya' }]}
                eyebrow="Akun"
                title={`Hai, ${profile.name.split(' ')[0]} 👋`}
                subtitle="Kelola booking trip kamu dan lacak status pembayaran di sini."
                image="https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=1600&auto=format&fit=crop"
            />

            <section className="bg-[#FAFAFA] py-12">
                <div className="mx-auto max-w-6xl px-6">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard icon="ticket" value={stats.total} label="Total booking" />
                        <StatCard icon="calendarDays" value={stats.upcoming} label="Akan datang" />
                        <StatCard icon="badgeCheck" value={stats.paid} label="Lunas" />
                    </div>

                    <div className="mt-10 flex items-center justify-between">
                        <h2 className="text-xl font-bold tracking-tight text-[var(--text)]">Riwayat Booking</h2>
                        <Link href="/tour" className="tp-btn tp-btn--outline tp-btn--sm">
                            <Icon name="plus" size={15} />
                            Booking baru
                        </Link>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="mt-5 flex flex-col items-center rounded-2xl border border-[var(--border-strong)] bg-white py-16 text-center">
                            <Icon name="ticket" size={40} color="#cbd5cf" />
                            <p className="mt-3 text-[15px] text-[var(--muted)]">Belum ada booking. Yuk mulai jelajahi trip!</p>
                            <Link href="/tour" className="tp-btn tp-btn--primary mt-4">
                                Jelajahi Trip
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-5 flex flex-col gap-3">
                            {bookings.map((b) => {
                                const st = STATUS[b.status] ?? { label: b.status, cls: 'bg-neutral-100 text-neutral-500' };
                                const pm = PAYMENT[b.payment_status] ?? { label: b.payment_status, cls: 'bg-neutral-100 text-neutral-500' };

                                return (
                                    <div key={b.code} className="flex flex-col gap-4 rounded-2xl border border-[var(--border-strong)] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="num text-xs font-semibold text-[var(--muted)]">{b.code}</span>
                                                <span className={'rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' + st.cls}>{st.label}</span>
                                                <span className={'rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' + pm.cls}>{pm.label}</span>
                                            </div>
                                            <div className="mt-1.5 text-base font-semibold text-[var(--text)]">{b.tour}</div>
                                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--muted)]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Icon name="calendar" size={14} />
                                                    {b.trip_date ?? '-'}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Icon name="users" size={14} />
                                                    {b.pax} orang
                                                </span>
                                                <span className="font-semibold text-[var(--primary-soft-text)]">{rupiah(b.grand_total)}</span>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 gap-2">
                                            {b.payment_status !== 'paid' && b.status !== 'cancelled' && b.status !== 'expired' && (
                                                <Link href={b.payment_url} className="tp-btn tp-btn--primary tp-btn--sm">
                                                    Bayar
                                                </Link>
                                            )}
                                            <Link href={b.payment_url} className="tp-btn tp-btn--outline tp-btn--sm">
                                                Detail
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <TestimonialForm existing={myTestimonial} />
                </div>
            </section>
        </>
    );
}
