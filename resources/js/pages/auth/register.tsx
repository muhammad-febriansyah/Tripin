import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';

import TextLink from '@/components/text-link';
import { AuthScene } from '@/components/tripin/auth-scene';
import { Icon } from '@/components/tripin/icon';
import { Btn, Field, Input, Logo } from '@/components/tripin/ui';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    const [show, setShow] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    return (
        <div className="tp" style={{ display: 'flex', minHeight: '100vh' }}>
            <Head title="Daftar" />

            {/* left visual — tropical scene */}
            <div style={{ width: '55%', position: 'relative', overflow: 'hidden', background: 'linear-gradient(165deg, #0B3B33 0%, #0C5446 52%, #0F7256 100%)' }} className="hidden lg:block">
                <AuthScene />
                <div style={{ position: 'relative', zIndex: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
                    <Logo size={38} dark />
                    <div>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.18)', padding: '6px 13px', borderRadius: 999, marginBottom: 22 }}>
                            <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--accent)' }} />
                            Gabung Tripin
                        </span>
                        <h1 style={{ fontSize: 44, color: '#fff', lineHeight: 1.1, letterSpacing: '-.03em', maxWidth: 460 }}>
                            Mulai jelajahi
                            <br />
                            <span style={{ color: '#7BE0B8' }}>pulau</span> tropis
                            <br />
                            Indonesia.
                        </h1>
                        <p style={{ fontSize: 15.5, color: 'rgba(255,255,255,.78)', marginTop: 18, maxWidth: 420, lineHeight: 1.6 }}>Buat akun untuk kelola booking, simpan trip favorit, dan lacak status pembayaran dengan mudah.</p>
                        <div style={{ display: 'flex', gap: 28, marginTop: 30 }}>
                            {[
                                ['12rb+', 'Traveler puas'],
                                ['60+', 'Destinasi pulau'],
                                ['4.9/5', 'Rating ulasan'],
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
                <div style={{ width: '100%', maxWidth: 400 }}>
                    <div style={{ marginBottom: 24 }} className="lg:hidden">
                        <Logo size={36} />
                    </div>
                    <h2 style={{ fontSize: 27 }}>Buat akun Tripin</h2>
                    <p className="muted" style={{ fontSize: 14.5, marginTop: 8, marginBottom: 30 }}>Isi data di bawah untuk membuat akun barumu.</p>

                    <Form {...store.form()} resetOnSuccess={['password', 'password_confirmation']}>
                        {({ processing, errors }) => (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                                <Field label="Nama lengkap" required error={errors.name}>
                                    <Input id="name" name="name" type="text" lead="user" placeholder="Nama lengkap kamu" required autoFocus tabIndex={1} autoComplete="name" error={!!errors.name} />
                                </Field>

                                <Field label="Email" required error={errors.email}>
                                    <Input id="email" name="email" type="email" lead="mail" placeholder="nama@email.com" required tabIndex={2} autoComplete="email" error={!!errors.email} />
                                </Field>

                                <Field label="Password" required error={errors.password}>
                                    <div style={{ position: 'relative' }}>
                                        <Input id="password" name="password" type={show ? 'text' : 'password'} placeholder="••••••••" required tabIndex={3} autoComplete="new-password" error={!!errors.password} passwordrules={passwordRules} style={{ paddingRight: 42 }} />
                                        <span onClick={() => setShow((s) => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}>
                                            <Icon name={show ? 'eyeOff' : 'eye'} size={17} />
                                        </span>
                                    </div>
                                </Field>

                                <Field label="Konfirmasi password" required error={errors.password_confirmation}>
                                    <div style={{ position: 'relative' }}>
                                        <Input id="password_confirmation" name="password_confirmation" type={showConfirm ? 'text' : 'password'} placeholder="••••••••" required tabIndex={4} autoComplete="new-password" error={!!errors.password_confirmation} passwordrules={passwordRules} style={{ paddingRight: 42 }} />
                                        <span onClick={() => setShowConfirm((s) => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}>
                                            <Icon name={showConfirm ? 'eyeOff' : 'eye'} size={17} />
                                        </span>
                                    </div>
                                </Field>

                                <Btn variant="primary" size="lg" block icon="user" type="submit" loading={processing} style={{ marginTop: 4 }}>
                                    Buat Akun
                                </Btn>

                                <div className="muted" style={{ fontSize: 13, textAlign: 'center' }}>
                                    Sudah punya akun?{' '}
                                    <TextLink href={login()} tabIndex={6}>
                                        Masuk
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
