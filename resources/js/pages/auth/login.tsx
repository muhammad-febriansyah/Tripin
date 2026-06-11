import { Form, Head } from '@inertiajs/react';
import * as React from 'react';
import { useState } from 'react';

import TextLink from '@/components/text-link';
import { Icon } from '@/components/tripin/icon';
import { Btn, Field, Input, Logo } from '@/components/tripin/ui';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const [show, setShow] = useState(false);

    return (
        <div className="tp" style={{ display: 'flex', minHeight: '100vh' }}>
            <Head title="Masuk" />

            {/* left visual — tropical scene */}
            <div style={{ width: '55%', position: 'relative', overflow: 'hidden', background: 'linear-gradient(165deg, #0B3B33 0%, #0C5446 52%, #0F7256 100%)' }} className="hidden lg:block">
                <Scene />
                <div style={{ position: 'relative', zIndex: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
                    <Logo size={38} dark />
                    <div>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.18)', padding: '6px 13px', borderRadius: 999, marginBottom: 22 }}>
                            <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--accent)' }} />
                            Panel Operator Tripin
                        </span>
                        <h1 style={{ fontSize: 44, color: '#fff', lineHeight: 1.1, letterSpacing: '-.03em', maxWidth: 460 }}>
                            Kelola trip-mu,
                            <br />
                            biar <span style={{ color: '#7BE0B8' }}>laut</span> yang
                            <br />
                            urus sisanya.
                        </h1>
                        <p style={{ fontSize: 15.5, color: 'rgba(255,255,255,.78)', marginTop: 18, maxWidth: 420, lineHeight: 1.6 }}>Atur jadwal, booking, pembayaran, dan perlengkapan snorkeling dalam satu dashboard.</p>
                        <div style={{ display: 'flex', gap: 28, marginTop: 30 }}>
                            {[
                                ['12rb+', 'Booking diproses'],
                                ['50+', 'Destinasi aktif'],
                                ['99,9%', 'Uptime sistem'],
                            ].map(([n, l]) => (
                                <div key={l}>
                                    <div style={{ fontSize: 21, fontWeight: 700, color: '#fff' }}>{n}</div>
                                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>{l}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.5)' }}>© 2026 Tripin Sistem Travel</div>
                </div>
            </div>

            {/* right form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, background: '#fff' }}>
                <div style={{ width: '100%', maxWidth: 380 }}>
                    <div style={{ marginBottom: 24 }} className="lg:hidden">
                        <Logo size={36} />
                    </div>
                    <h2 style={{ fontSize: 27 }}>Masuk ke Tripin</h2>
                    <p className="muted" style={{ fontSize: 14.5, marginTop: 8, marginBottom: 30 }}>Selamat datang kembali. Masuk untuk melanjutkan ke panel admin.</p>

                    {status && (
                        <div style={{ display: 'flex', gap: 10, padding: 13, background: 'var(--primary-faint)', border: '1px solid var(--primary-soft)', borderRadius: 10, marginBottom: 20, fontSize: 13, color: 'var(--primary-soft-text)', fontWeight: 500 }}>
                            {status}
                        </div>
                    )}

                    <Form {...store.form()} resetOnSuccess={['password']}>
                        {({ processing, errors }) => (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                                <Field label="Email" required error={errors.email}>
                                    <Input id="email" name="email" type="email" lead="mail" placeholder="nama@tripin.id" required autoFocus tabIndex={1} autoComplete="email" error={!!errors.email} />
                                </Field>

                                <Field label="Password" required error={errors.password}>
                                    <div style={{ position: 'relative' }}>
                                        <Input id="password" name="password" type={show ? 'text' : 'password'} placeholder="••••••••" required tabIndex={2} autoComplete="current-password" error={!!errors.password} style={{ paddingRight: 42 }} />
                                        <span onClick={() => setShow((s) => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}>
                                            <Icon name={show ? 'eyeOff' : 'eye'} size={17} />
                                        </span>
                                    </div>
                                </Field>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                                        <input type="checkbox" id="remember" name="remember" tabIndex={3} />
                                        Ingat saya
                                    </label>
                                    {canResetPassword && (
                                        <TextLink href={request()} className="text-sm" tabIndex={5}>
                                            Lupa password?
                                        </TextLink>
                                    )}
                                </div>

                                <Btn variant="primary" size="lg" block icon="logIn" type="submit" loading={processing} style={{ marginTop: 4 }}>
                                    Masuk
                                </Btn>

                                <div className="muted" style={{ fontSize: 13, textAlign: 'center' }}>
                                    Belum punya akun?{' '}
                                    <TextLink href={register()} tabIndex={5}>
                                        Daftar
                                    </TextLink>
                                </div>
                            </div>
                        )}
                    </Form>
                </div>
            </div>
        </div>
    );
}

// ── Tropical scene for the left panel (pure SVG/CSS, no photo) ──────────────
function wavePath(width: number, baseY: number, amp: number, len: number, height: number) {
    let d = `M0 ${baseY}`;
    let up = true;

    for (let x = 0; x < width; x += len) {
        d += ` q ${len / 2} ${up ? -amp : amp} ${len} 0`;
        up = !up;
    }

    d += ` L ${width} ${height} L 0 ${height} Z`;

    return d;
}

function GlassCard({ style, className, children }: { style?: React.CSSProperties; className?: string; children: React.ReactNode }) {
    return (
        <div
            className={className}
            style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '11px 14px',
                borderRadius: 14,
                background: 'rgba(255,255,255,.12)',
                border: '1px solid rgba(255,255,255,.22)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 18px 40px -18px rgba(0,0,0,.45)',
                ...style,
            }}
        >
            {children}
        </div>
    );
}

function Scene() {
    const W = 1440;
    const H = 320;

    return (
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, overflow: 'hidden' }} aria-hidden="true">
            {/* sun */}
            <div className="tp-float" style={{ position: 'absolute', top: 64, right: 96, width: 76, height: 76, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FBD58A, #F6B23C 60%, #E89A1F)', boxShadow: '0 0 60px 14px rgba(246,178,60,.45)' }} />
            {/* glows */}
            <div style={{ position: 'absolute', top: -140, right: -80, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(123,224,184,.28), transparent 65%)' }} />
            <div style={{ position: 'absolute', bottom: 120, left: -120, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,178,60,.12), transparent 65%)' }} />

            {/* floating trip cards */}
            <GlassCard className="tp-float" style={{ top: 150, right: 60, animationDelay: '.4s' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7BE0B8' }}>
                    <Icon name="palmtree" size={20} />
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Open Trip Pahawang</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.7)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="star" size={12} fill="#F6B23C" color="#F6B23C" />
                        4.9 · sisa 4 seat
                    </div>
                </div>
            </GlassCard>

            <GlassCard className="tp-float-slow" style={{ top: 320, right: 130 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7BE0B8' }}>
                    <Icon name="shieldCheck" size={18} />
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#fff' }}>
                    Pembayaran terverifikasi
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', fontWeight: 400 }}>QRIS &amp; transfer aman</div>
                </div>
            </GlassCard>

            {/* island + palm silhouette */}
            <svg viewBox="0 0 220 120" width="220" height="120" style={{ position: 'absolute', bottom: 96, right: 150, opacity: 0.9 }} preserveAspectRatio="none">
                <ellipse cx="110" cy="104" rx="92" ry="16" fill="#08302A" />
                <path d="M70 104 C66 80 70 58 78 44" fill="none" stroke="#0A4034" strokeWidth="5" strokeLinecap="round" />
                <path d="M78 44 C58 40 44 46 36 60 C52 52 66 54 80 60 Z" fill="#0A4034" />
                <path d="M78 44 C98 38 116 44 124 60 C108 52 92 54 80 60 Z" fill="#0A4034" />
                <path d="M78 44 C76 26 84 16 100 12 C90 24 84 36 82 56 Z" fill="#0A4034" />
            </svg>

            {/* layered animated waves */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H, zIndex: 2 }}>
                <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
                    <path d={wavePath(W, 150, 16, 220, H)} fill="rgba(123,224,184,.16)" />
                    <path d={wavePath(W, 196, 20, 260, H)} fill="rgba(15,176,124,.30)" />
                </svg>
                {/* drifting front wave */}
                <svg viewBox={`0 0 ${W * 2} ${H}`} width="200%" height={H} preserveAspectRatio="none" className="tp-wave-drift" style={{ position: 'absolute', left: 0, bottom: 0 }}>
                    <path d={wavePath(W * 2, 236, 22, 240, H)} fill="#0B3B33" />
                    <path d={wavePath(W * 2, 236, 22, 240, H).replace(/L .*/s, '')} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="3" />
                </svg>
            </div>
        </div>
    );
}
