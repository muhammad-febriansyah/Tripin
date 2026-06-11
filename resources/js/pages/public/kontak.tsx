import { Head } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import * as React from 'react';

import { PageHeader } from '@/components/tripin/page-header';

interface ContactInfo {
    name: string | null;
    phone: string | null;
    address: string | null;
    whatsapp: string | null;
    maps_embed: string | null;
}

function waLink(raw: string): string {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) {
        digits = '62' + digits.slice(1);
    }

    return `https://wa.me/${digits}`;
}

type IconName = 'phone' | 'whatsapp' | 'pin' | 'clock' | 'mail' | 'send' | 'check' | 'spark';

function Glyph({ name, size = 20 }: { name: IconName; size?: number }) {
    const paths: Record<IconName, React.ReactNode> = {
        phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
        whatsapp: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
        pin: (
            <>
                <path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
            </>
        ),
        mail: (
            <>
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </>
        ),
        send: (
            <>
                <path d="M14.54 9.46 18 6m4-4-9.06 9.06M22 2l-7 20-4-9-9-4Z" />
            </>
        ),
        check: <path d="M20 6 9 17l-5-5" />,
        spark: (
            <>
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
            </>
        ),
    };

    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            {paths[name]}
        </svg>
    );
}

interface InfoCard {
    label: string;
    value: string;
    hint?: string;
    href?: string;
    icon: IconName;
    accent: string;
}

const ENTER = {
    hidden: { opacity: 0, y: 22 },
    show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07, ease: 'easeOut' as const } }),
};

function Field({
    label,
    required,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: (props: { onFocus: () => void; onBlur: () => void; focused: boolean; invalid: boolean }) => React.ReactNode;
}) {
    const [focused, setFocused] = React.useState(false);

    return (
        <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text)', margin: '0 0 6px' }}>
                {label}
                {required && <span style={{ color: 'var(--primary)', marginLeft: 3 }}>*</span>}
            </label>
            {children({ onFocus: () => setFocused(true), onBlur: () => setFocused(false), focused, invalid: !!error })}
            {error && (
                <p role="alert" style={{ margin: '6px 0 0', fontSize: 12.5, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 8v4M12 16h.01" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
}

function inputStyle(focused: boolean, invalid: boolean): React.CSSProperties {
    const border = invalid ? '#DC2626' : focused ? 'var(--primary)' : 'var(--border-strong)';

    return {
        width: '100%',
        padding: '0 14px',
        height: 48,
        border: `1.5px solid ${border}`,
        borderRadius: 12,
        fontSize: 15,
        outline: 'none',
        background: '#fff',
        transition: 'border-color .18s ease, box-shadow .18s ease',
        boxShadow: focused ? '0 0 0 4px rgba(15,176,124,.12)' : 'none',
    };
}

export default function ContactPage({ contact }: { contact: ContactInfo }) {
    const reduce = useReducedMotion();
    const [name, setName] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [errors, setErrors] = React.useState<{ name?: string; message?: string }>({});
    const [sent, setSent] = React.useState(false);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const next: { name?: string; message?: string } = {};
        if (!name.trim()) {
            next.name = 'Nama wajib diisi.';
        }
        if (message.trim().length < 5) {
            next.message = 'Tulis pesan minimal 5 karakter.';
        }
        setErrors(next);
        if (Object.keys(next).length > 0 || !contact.whatsapp) {
            return;
        }
        const text = `Halo ${contact.name || 'Tripin'}, saya ${name}${phone ? ` (${phone})` : ''}.\n\n${message}`;
        window.open(`${waLink(contact.whatsapp)}?text=${encodeURIComponent(text)}`, '_blank');
        setSent(true);
    };

    const cards: InfoCard[] = [
        contact.whatsapp && {
            label: 'WhatsApp',
            value: contact.whatsapp,
            hint: 'Balasan tercepat — chat langsung tim kami',
            href: waLink(contact.whatsapp),
            icon: 'whatsapp' as const,
            accent: '#22C55E',
        },
        contact.phone && {
            label: 'Telepon',
            value: contact.phone,
            hint: 'Senin–Sabtu, 08.00–20.00 WIB',
            href: `tel:${contact.phone.replace(/\s/g, '')}`,
            icon: 'phone' as const,
            accent: 'var(--primary)',
        },
        contact.address && {
            label: 'Kantor',
            value: contact.address,
            hint: 'Kunjungi kami untuk konsultasi trip',
            href: undefined,
            icon: 'pin' as const,
            accent: '#F59E0B',
        },
        {
            label: 'Jam Operasional',
            value: 'Senin – Sabtu',
            hint: '08.00 – 20.00 WIB · Minggu libur',
            href: undefined,
            icon: 'clock' as const,
            accent: '#0EA5E9',
        },
    ].filter(Boolean) as InfoCard[];

    const m = (i: number) =>
        reduce
            ? {}
            : { variants: ENTER, custom: i, initial: 'hidden' as const, whileInView: 'show' as const, viewport: { once: true, margin: '-60px' } };

    return (
        <>
            <Head title="Kontak" />

            <PageHeader
                eyebrow="Kontak"
                title="Ada pertanyaan? Tim kami siap bantu"
                subtitle="Konsultasi trip, pesan custom, atau partnership — pilih kanal yang paling nyaman buat kamu. Balas cepat di jam kerja."
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Kontak' }]}
            >
                <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {contact.whatsapp && (
                        <a href={waLink(contact.whatsapp)} target="_blank" rel="noreferrer" className="tp-btn tp-btn--primary" style={{ height: 46, padding: '0 20px' }}>
                            <Glyph name="whatsapp" size={18} />
                            Chat WhatsApp
                        </a>
                    )}
                    {contact.phone && (
                        <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="tp-btn" style={{ height: 46, padding: '0 20px', background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.28)', color: '#fff', backdropFilter: 'blur(4px)' }}>
                            <Glyph name="phone" size={18} />
                            {contact.phone}
                        </a>
                    )}
                </div>
            </PageHeader>

            <section style={{ position: 'relative', background: 'var(--primary-faint)', padding: '72px 0', overflow: 'hidden' }}>
                <div className="pointer-events-none" style={{ position: 'absolute', top: -120, right: -80, width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.16), transparent 70%)' }} />
                <div className="pointer-events-none" style={{ position: 'absolute', bottom: -140, left: -100, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,.12), transparent 70%)' }} />

                <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}>
                    <div className="fl-kontak-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 36, alignItems: 'start' }}>
                        {/* Left — info cards */}
                        <div>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--primary-soft-text)' }}>
                                <Glyph name="spark" size={15} />
                                Kanal Kontak
                            </span>
                            <h2 style={{ margin: '10px 0 22px', fontSize: 27, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--text)' }}>Hubungi lewat kanal favoritmu</h2>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="fl-kontak-cards">
                                {cards.map((c, i) => {
                                    const inner = (
                                        <motion.div
                                            {...m(i)}
                                            whileHover={reduce ? undefined : { y: -4 }}
                                            transition={{ duration: 0.18 }}
                                            style={{
                                                height: '100%',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 12,
                                                background: '#fff',
                                                border: '1px solid var(--border-strong)',
                                                borderRadius: 18,
                                                padding: 20,
                                                boxShadow: '0 12px 28px -22px rgba(11,59,51,.4)',
                                                cursor: c.href ? 'pointer' : 'default',
                                            }}
                                        >
                                            <span style={{ display: 'inline-flex', height: 46, width: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 13, background: 'color-mix(in srgb, ' + c.accent + ' 14%, white)', color: c.accent }}>
                                                <Glyph name={c.icon} />
                                            </span>
                                            <div>
                                                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{c.label}</div>
                                                <div style={{ marginTop: 3, fontSize: 16, fontWeight: 700, color: 'var(--text)', lineHeight: 1.35 }}>{c.value}</div>
                                                {c.hint && <div style={{ marginTop: 6, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{c.hint}</div>}
                                            </div>
                                        </motion.div>
                                    );

                                    return c.href ? (
                                        <a key={c.label} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" style={{ textDecoration: 'none', display: 'block', height: '100%' }} aria-label={`${c.label}: ${c.value}`}>
                                            {inner}
                                        </a>
                                    ) : (
                                        <div key={c.label} style={{ height: '100%' }}>
                                            {inner}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Right — form */}
                        <motion.div {...m(2)}>
                            <form
                                onSubmit={submit}
                                style={{
                                    position: 'relative',
                                    background: '#fff',
                                    border: '1px solid var(--border-strong)',
                                    borderRadius: 24,
                                    padding: 30,
                                    boxShadow: '0 30px 60px -36px rgba(11,59,51,.45)',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
                                    <span style={{ display: 'inline-flex', height: 44, width: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 13, background: 'var(--primary-faint)', color: 'var(--primary)' }}>
                                        <Glyph name="send" />
                                    </span>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.01em' }}>Kirim pesan</h3>
                                        <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>Isi form, kami balas via WhatsApp.</p>
                                    </div>
                                </div>

                                {sent ? (
                                    <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12, padding: '28px 8px' }}>
                                        <span style={{ display: 'inline-flex', height: 56, width: 56, alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'rgba(34,197,94,.14)', color: '#16A34A' }}>
                                            <Glyph name="check" size={28} />
                                        </span>
                                        <div>
                                            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>WhatsApp terbuka!</div>
                                            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)', maxWidth: 320 }}>Lanjutkan kirim pesanmu di WhatsApp. Tidak terbuka otomatis?</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSent(false);
                                                setName('');
                                                setPhone('');
                                                setMessage('');
                                            }}
                                            className="tp-btn tp-btn--outline"
                                            style={{ height: 44, padding: '0 18px' }}
                                        >
                                            Tulis pesan lagi
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gap: 16 }}>
                                        <Field label="Nama" required error={errors.name}>
                                            {({ onFocus, onBlur, focused, invalid }) => (
                                                <input
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    onFocus={onFocus}
                                                    onBlur={onBlur}
                                                    placeholder="Nama lengkap kamu"
                                                    autoComplete="name"
                                                    style={inputStyle(focused, invalid)}
                                                />
                                            )}
                                        </Field>

                                        <Field label="No. HP / Email">
                                            {({ onFocus, onBlur, focused, invalid }) => (
                                                <input
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    onFocus={onFocus}
                                                    onBlur={onBlur}
                                                    placeholder="08xx atau email@kamu.com"
                                                    autoComplete="tel"
                                                    style={inputStyle(focused, invalid)}
                                                />
                                            )}
                                        </Field>

                                        <Field label="Pesan" required error={errors.message}>
                                            {({ onFocus, onBlur, focused, invalid }) => (
                                                <textarea
                                                    value={message}
                                                    onChange={(e) => setMessage(e.target.value)}
                                                    onFocus={onFocus}
                                                    onBlur={onBlur}
                                                    rows={5}
                                                    placeholder="Mau tanya soal trip apa? Tujuan, tanggal, jumlah orang…"
                                                    style={{ ...inputStyle(focused, invalid), height: 'auto', padding: '12px 14px', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.55 }}
                                                />
                                            )}
                                        </Field>

                                        <button type="submit" className="tp-btn tp-btn--primary" style={{ height: 50, justifyContent: 'center', fontSize: 15 }} disabled={!contact.whatsapp}>
                                            <Glyph name="whatsapp" size={18} />
                                            {contact.whatsapp ? 'Kirim via WhatsApp' : 'WhatsApp belum tersedia'}
                                        </button>
                                        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                                <rect width="18" height="11" x="3" y="11" rx="2" />
                                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                            </svg>
                                            Data kamu aman, tidak dibagikan ke pihak lain.
                                        </p>
                                    </div>
                                )}
                            </form>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Map */}
            {contact.maps_embed && (
                <section style={{ background: '#fff', padding: '0 0 80px' }}>
                    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}>
                        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 24, border: '1px solid var(--border-strong)', boxShadow: '0 30px 60px -40px rgba(11,59,51,.5)' }}>
                            <div style={{ aspectRatio: '21/9', minHeight: 320 }} dangerouslySetInnerHTML={{ __html: contact.maps_embed }} />
                            {contact.address && (
                                <div
                                    className="fl-map-card"
                                    style={{
                                        position: 'absolute',
                                        left: 24,
                                        bottom: 24,
                                        maxWidth: 320,
                                        background: 'rgba(255,255,255,.96)',
                                        backdropFilter: 'blur(6px)',
                                        border: '1px solid var(--border-strong)',
                                        borderRadius: 16,
                                        padding: 18,
                                        boxShadow: '0 18px 40px -24px rgba(11,59,51,.5)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--primary)' }}>
                                        <Glyph name="pin" size={18} />
                                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: 'var(--primary-soft-text)' }}>Lokasi Kantor</span>
                                    </div>
                                    <p style={{ margin: '8px 0 0', fontSize: 14.5, fontWeight: 600, color: 'var(--text)', lineHeight: 1.5 }}>{contact.address}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
