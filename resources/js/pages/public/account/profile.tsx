import { Head, useForm } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';
import { Btn, Field, Input } from '@/components/tripin/ui';

interface Profile {
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
}

export default function AccountProfile({ profile }: { profile: Profile }) {
    const [preview, setPreview] = React.useState<string | null>(null);
    const fileRef = React.useRef<HTMLInputElement>(null);

    const form = useForm<{ name: string; email: string; phone: string; avatar: File | null }>({
        name: profile.name,
        email: profile.email,
        phone: profile.phone ?? '',
        avatar: null,
    });

    const pwForm = useForm({ current_password: '', password: '', password_confirmation: '' });

    const [showPw, setShowPw] = React.useState(false);

    const onAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        form.setData('avatar', file);
        setPreview(file ? URL.createObjectURL(file) : null);
    };

    const submitProfile = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, _method: 'put' }));
        form.post('/akun/profil', { forceFormData: true, preserveScroll: true, onSuccess: () => setPreview(null) });
    };

    const submitPassword = (e: React.FormEvent) => {
        e.preventDefault();
        pwForm.transform((d) => ({ ...d, _method: 'put' }));
        pwForm.post('/akun/profil/password', { preserveScroll: true, onSuccess: () => pwForm.reset() });
    };

    const avatarSrc = preview ?? profile.avatar_url;

    return (
        <>
            <Head title="Edit Profil" />

            <PageHeader
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Akun Saya', href: '/akun' }, { label: 'Edit Profil' }]}
                eyebrow="Akun"
                title="Edit Profil"
                subtitle="Perbarui data diri, foto, dan password akunmu."
                image="https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=1600&auto=format&fit=crop"
            />

            <section className="bg-[#FAFAFA] py-12">
                <div className="mx-auto grid max-w-4xl gap-6 px-6 lg:grid-cols-5">
                    {/* Profil */}
                    <form onSubmit={submitProfile} className="rounded-2xl border border-[var(--border-strong)] bg-white p-7 shadow-[0_1px_2px_rgba(16,40,34,.04),0_16px_36px_-28px_rgba(16,40,34,.2)] lg:col-span-3">
                        <h2 className="text-lg font-bold text-[var(--text)]">Data Diri</h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">Foto & informasi akunmu.</p>

                        <div className="mt-6 flex items-center gap-5">
                            {avatarSrc ? (
                                <img src={avatarSrc} alt={profile.name} className="h-20 w-20 shrink-0 rounded-full border border-[var(--border-strong)] object-cover" />
                            ) : (
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-2xl font-bold text-white">{profile.name.charAt(0).toUpperCase()}</div>
                            )}
                            <div>
                                <button type="button" onClick={() => fileRef.current?.click()} className="tp-btn tp-btn--outline tp-btn--sm">
                                    <Icon name="camera" size={15} />
                                    Ubah Foto
                                </button>
                                <p className="mt-2 text-xs text-[var(--muted)]">JPG/PNG, maks 2MB.</p>
                                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onAvatar} />
                            </div>
                        </div>
                        {form.errors.avatar && <p className="mt-2 text-xs text-[var(--danger)]">{form.errors.avatar}</p>}

                        <div className="mt-6 flex flex-col gap-4">
                            <Field label="Nama lengkap" required error={form.errors.name}>
                                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="Nama kamu" />
                            </Field>
                            <Field label="Email" required error={form.errors.email}>
                                <Input type="email" lead="mail" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} placeholder="email@kamu.com" />
                            </Field>
                            <Field label="No. HP" error={form.errors.phone}>
                                <Input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="08xxxxxxxxxx" />
                            </Field>
                        </div>

                        <Btn variant="primary" size="lg" type="submit" icon="save" loading={form.processing} style={{ marginTop: 20 }}>
                            Simpan Perubahan
                        </Btn>
                    </form>

                    {/* Password */}
                    <form onSubmit={submitPassword} className="h-fit rounded-2xl border border-[var(--border-strong)] bg-white p-7 shadow-[0_1px_2px_rgba(16,40,34,.04),0_16px_36px_-28px_rgba(16,40,34,.2)] lg:col-span-2">
                        <h2 className="text-lg font-bold text-[var(--text)]">Keamanan</h2>
                        <p className="mt-1 text-sm text-[var(--muted)]">Ganti password akun.</p>

                        <div className="mt-6 flex flex-col gap-4">
                            <Field label="Password saat ini" required error={pwForm.errors.current_password}>
                                <Input type="password" value={pwForm.data.current_password} onChange={(e) => pwForm.setData('current_password', e.target.value)} placeholder="••••••••" />
                            </Field>
                            <Field label="Password baru" required error={pwForm.errors.password}>
                                <div style={{ position: 'relative' }}>
                                    <Input type={showPw ? 'text' : 'password'} value={pwForm.data.password} onChange={(e) => pwForm.setData('password', e.target.value)} placeholder="••••••••" style={{ paddingRight: 42 }} />
                                    <span onClick={() => setShowPw((s) => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}>
                                        <Icon name={showPw ? 'eyeOff' : 'eye'} size={17} />
                                    </span>
                                </div>
                            </Field>
                            <Field label="Konfirmasi password baru" required>
                                <Input type={showPw ? 'text' : 'password'} value={pwForm.data.password_confirmation} onChange={(e) => pwForm.setData('password_confirmation', e.target.value)} placeholder="••••••••" />
                            </Field>
                        </div>

                        <Btn variant="outline" size="lg" type="submit" icon="lock" loading={pwForm.processing} style={{ marginTop: 20, width: '100%', justifyContent: 'center' }}>
                            Ubah Password
                        </Btn>
                    </form>
                </div>
            </section>
        </>
    );
}
