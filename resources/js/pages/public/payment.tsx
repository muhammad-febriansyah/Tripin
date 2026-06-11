import { Head, router, useForm } from '@inertiajs/react';
import * as React from 'react';

import { BankLogo } from '@/components/tripin/bank-logo';
import { Icon } from '@/components/tripin/icon';
import { Breadcrumb } from '@/components/tripin/public';
import { Btn, Field, Input } from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { proof, status } from '@/routes/booking';

interface BookingInfo {
    code: string;
    status: string;
    payment_status: string;
    tour_name: string;
    trip_date: string;
    customer_name: string;
    pax_count: number;
    grand_total: number;
    dp_amount: number;
    expired_at: string | null;
}

interface PaymentRow {
    code: string;
    type: string;
    method: string;
    amount: number;
    status: string;
    qris_url: string | null;
    expired_at: string | null;
}

interface Bank {
    id: number;
    bank_name: string;
    account_number: string;
    account_holder: string;
}

const PAYMENT_STATUS: Record<string, { label: string; variant: string }> = {
    pending: { label: 'Menunggu Pembayaran', variant: 'warning' },
    waiting_verification: { label: 'Menunggu Verifikasi', variant: 'info' },
    paid: { label: 'Lunas', variant: 'success' },
    failed: { label: 'Gagal', variant: 'danger' },
    expired: { label: 'Kadaluarsa', variant: 'muted' },
    rejected: { label: 'Ditolak', variant: 'danger' },
};

export default function Payment({ booking, payments, banks }: { booking: BookingInfo; payments: PaymentRow[]; banks: Bank[] }) {
    const active = payments.find((p) => p.status === 'pending' || p.status === 'waiting_verification');
    const isManual = active?.method === 'manual_transfer';
    const isQris = active?.method === 'duitku_qris' || active?.method === 'pakasir_qris';

    const form = useForm<{ phone: string; proof: File | null }>({ phone: '', proof: null });
    const fileRef = React.useRef<HTMLInputElement>(null);

    const upload = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(proof(booking.code).url, { forceFormData: true });
    };

    // Polling status QRIS: cek ke Duitku tiap 7 detik; bila lunas, reload halaman.
    React.useEffect(() => {
        if (!isQris || active?.status !== 'pending') {
            return;
        }

        const timer = window.setInterval(() => {
            fetch(status(booking.code).url, { headers: { Accept: 'application/json' } })
                .then((r) => r.json())
                .then((d: { payment_status: string; active: boolean }) => {
                    if (d.payment_status !== 'pending' || !d.active) {
                        router.reload({ only: ['booking', 'payments'] });
                    }
                })
                .catch(() => {});
        }, 7000);

        return () => window.clearInterval(timer);
    }, [isQris, active?.status, booking.code]);

    return (
        <>
            <Head title={`Pembayaran — ${booking.code}`} />
            <div style={{ maxWidth: 760, margin: '0 auto', padding: '28px 24px 64px' }}>
                <Breadcrumb items={['Beranda', 'Cek Booking', booking.code]} />

                <div className="tp-card" style={{ padding: 28, marginTop: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                        <div>
                            <div className="muted" style={{ fontSize: 12.5 }}>Kode Booking</div>
                            <div className="num" style={{ fontSize: 22, fontWeight: 700 }}>{booking.code}</div>
                        </div>
                        <span className={`tp-badge tp-badge--${PAYMENT_STATUS[booking.payment_status]?.variant ?? 'muted'}`}>
                            {PAYMENT_STATUS[booking.payment_status]?.label ?? booking.payment_status}
                        </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13.5 }}>
                        <Info label="Tour" value={booking.tour_name} />
                        <Info label="Tanggal Trip" value={formatTanggal(booking.trip_date)} />
                        <Info label="Pemesan" value={booking.customer_name} />
                        <Info label="Jumlah Peserta" value={`${booking.pax_count} orang`} />
                        <Info label="Total" value={formatRupiah(booking.grand_total)} />
                        <Info label="DP" value={formatRupiah(booking.dp_amount)} />
                    </div>
                </div>

                {active ? (
                    <div className="tp-card" style={{ padding: 28, marginTop: 18 }}>
                        <h3 style={{ fontSize: 17, marginBottom: 4 }}>Selesaikan Pembayaran</h3>
                        <p className="muted" style={{ fontSize: 13.5, marginBottom: 18 }}>
                            Nominal: <strong className="num" style={{ color: 'var(--primary)' }}>{formatRupiah(active.amount)}</strong> ({active.type === 'dp' ? 'DP' : active.type === 'settlement' ? 'Pelunasan' : 'Lunas'})
                        </p>

                        {isManual ? (
                            <>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
                                    {banks.map((b) => (
                                        <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', border: '1px solid var(--border)', borderRadius: 12 }}>
                                            <BankLogo name={b.bank_name} />
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{b.bank_name}</div>
                                                <div className="num" style={{ fontSize: 14, color: 'var(--primary-soft-text)', fontWeight: 600 }}>{b.account_number}</div>
                                                <div className="muted" style={{ fontSize: 12 }}>a.n. {b.account_holder}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {active.status === 'waiting_verification' ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: '#e0f2fe', borderRadius: 10, color: '#0369a1', fontSize: 13.5 }}>
                                        <Icon name="clock" size={18} />
                                        Bukti sudah diterima, menunggu verifikasi admin.
                                    </div>
                                ) : (
                                    <form onSubmit={upload} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                        <div style={{ fontWeight: 600, fontSize: 14 }}>Upload Bukti Transfer</div>
                                        <Field label="Nomor HP (verifikasi)" required error={form.errors.phone}>
                                            <Input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="08123456789" />
                                        </Field>
                                        <Field label="File bukti (jpg/png/pdf, maks 2MB)" required error={form.errors.proof}>
                                            <input ref={fileRef} type="file" accept="image/*,application/pdf" onChange={(e) => form.setData('proof', e.target.files?.[0] ?? null)} />
                                        </Field>
                                        <Btn type="submit" variant="primary" icon="upload" loading={form.processing}>
                                            Kirim Bukti
                                        </Btn>
                                    </form>
                                )}
                            </>
                        ) : isQris ? (
                            <div style={{ textAlign: 'center', padding: 20 }}>
                                <div style={{ width: 96, height: 96, margin: '0 auto 16px', borderRadius: 18, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon name="qr" size={48} />
                                </div>
                                <p className="muted" style={{ fontSize: 13.5, marginBottom: 16, maxWidth: 360, marginInline: 'auto' }}>
                                    Klik tombol di bawah untuk membuka halaman pembayaran, lalu scan QRIS atau bayar via Virtual Account. Status terupdate otomatis setelah pembayaran.
                                </p>
                                {active?.qris_url ? (
                                    <a href={active.qris_url} target="_blank" rel="noopener noreferrer">
                                        <Btn variant="primary" icon="arrowUpRight">Bayar via QRIS</Btn>
                                    </a>
                                ) : (
                                    <p style={{ fontSize: 13, color: 'var(--danger)' }}>Tautan pembayaran QRIS belum tersedia. Muat ulang halaman.</p>
                                )}
                                {active?.expired_at ? (
                                    <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Bayar sebelum {formatTanggal(active.expired_at)} pukul {new Date(active.expired_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}.</p>
                                ) : null}
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 14, fontSize: 12.5, color: 'var(--muted)' }}>
                                    <Icon name="loader" size={13} className="tp-spin" />
                                    Menunggu pembayaran…
                                </div>
                            </div>
                        ) : null}
                    </div>
                ) : (
                    <div className="tp-card" style={{ padding: 28, marginTop: 18, textAlign: 'center', color: 'var(--muted)' }}>
                        <Icon name="circleCheck" size={36} color="var(--success)" />
                        <p style={{ marginTop: 12, fontSize: 14.5 }}>Tidak ada tagihan aktif. Status pembayaran: {PAYMENT_STATUS[booking.payment_status]?.label}.</p>
                    </div>
                )}
            </div>
        </>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <div className="muted" style={{ fontSize: 12 }}>{label}</div>
            <div style={{ fontWeight: 500 }}>{value}</div>
        </div>
    );
}
