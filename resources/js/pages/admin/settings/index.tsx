import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import { Btn, Field, Input, Textarea } from '@/components/tripin/ui';
import { update } from '@/routes/admin/settings';

type SettingsMap = Record<string, string>;

interface PageProps {
    settings: SettingsMap;
    files: { brand_logo: string | null; brand_favicon: string | null; seo_og_image: string | null };
}

const TABS = [
    { id: 'booking', label: 'Booking', icon: 'calendarCheck' },
    { id: 'usaha', label: 'Identitas Usaha', icon: 'landmark' },
    { id: 'brand', label: 'Brand', icon: 'palmtree' },
    { id: 'seo', label: 'SEO', icon: 'search' },
    { id: 'social', label: 'Sosial Media', icon: 'messageCircle' },
    { id: 'google', label: 'Google', icon: 'mapPin' },
] as const;

type TabId = (typeof TABS)[number]['id'];

interface FormShape {
    dp_percentage: string;
    settlement_deadline_days: string;
    booking_expiry_hours: string;
    company_name: string;
    company_phone: string;
    company_address: string;
    brand_app_name: string;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    social_instagram: string;
    social_facebook: string;
    social_tiktok: string;
    social_youtube: string;
    social_whatsapp: string;
    social_x: string;
    google_maps_embed: string;
    google_analytics_id: string;
    google_tag_manager_id: string;
    google_site_verification: string;
    brand_logo: File | null;
    brand_favicon: File | null;
    seo_og_image: File | null;
}

const TEXT_KEYS: (keyof FormShape)[] = [
    'dp_percentage', 'settlement_deadline_days', 'booking_expiry_hours',
    'company_name', 'company_phone', 'company_address', 'brand_app_name',
    'seo_title', 'seo_description', 'seo_keywords',
    'social_instagram', 'social_facebook', 'social_tiktok', 'social_youtube', 'social_whatsapp', 'social_x',
    'google_maps_embed', 'google_analytics_id', 'google_tag_manager_id', 'google_site_verification',
];

function ImageField({ label, help, current, error, onPick }: { label: string; help?: string; current: string | null; error?: string; onPick: (f: File | null) => void }) {
    const [preview, setPreview] = useState<string | null>(current);

    return (
        <Field label={label} help={help} error={error}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden', background: 'var(--primary-faint)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                    {preview ? <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span className="muted" style={{ fontSize: 11 }}>IMG</span>}
                </div>
                <input
                    type="file"
                    accept="image/*"
                    style={{ fontSize: 13 }}
                    onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        onPick(file);

                        if (file) {
                            setPreview(URL.createObjectURL(file));
                        }
                    }}
                />
            </div>
        </Field>
    );
}

export default function SettingsIndex({ settings, files }: PageProps) {
    const [tab, setTab] = useState<TabId>('booking');
    const form = useForm<FormShape>({
        ...(Object.fromEntries(TEXT_KEYS.map((k) => [k, settings[k] ?? ''])) as Record<string, string>),
        brand_logo: null,
        brand_favicon: null,
        seo_og_image: null,
    } as FormShape);

    const set = (key: string, value: string) => form.setData(key as keyof FormShape, value as FormShape[keyof FormShape]);
    const err = form.errors as Record<string, string | undefined>;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({ ...data, _method: 'put' }));
        form.post(update().url, { forceFormData: true });
    };

    return (
        <>
            <Head title="Pengaturan" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Pengaturan' },
                ]}
                title="Pengaturan"
                description="Konfigurasi sistem, identitas usaha, brand, SEO, dan integrasi."
            />

            <form onSubmit={submit} className="tp-card" style={{ maxWidth: 820, overflow: 'hidden' }}>
                {/* tabs */}
                <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', padding: '0 8px', overflowX: 'auto' }}>
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 7,
                                padding: '14px 16px',
                                fontSize: 13.5,
                                fontWeight: tab === t.id ? 600 : 500,
                                whiteSpace: 'nowrap',
                                background: 'transparent',
                                border: 0,
                                cursor: 'pointer',
                                marginBottom: -1,
                                color: tab === t.id ? 'var(--primary)' : 'var(--muted)',
                                borderBottom: `2px solid ${tab === t.id ? 'var(--primary)' : 'transparent'}`,
                            }}
                        >
                            <Icon name={t.icon} size={15} />
                            {t.label}
                        </button>
                    ))}
                </div>

                <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {tab === 'booking' && (
                        <>
                            <Field label="Persentase DP (%)" required error={err.dp_percentage} help="Uang muka default saat booking">
                                <Input type="number" min={0} max={100} value={form.data.dp_percentage} onChange={(e) => set('dp_percentage', e.target.value)} placeholder="30" error={!!err.dp_percentage} />
                            </Field>
                            <Field label="Batas Pelunasan (hari)" required error={err.settlement_deadline_days} help="Hari sebelum trip untuk melunasi sisa pembayaran">
                                <Input type="number" min={1} value={form.data.settlement_deadline_days} onChange={(e) => set('settlement_deadline_days', e.target.value)} placeholder="7" error={!!err.settlement_deadline_days} />
                            </Field>
                            <Field label="Kedaluwarsa Booking (jam)" required error={err.booking_expiry_hours} help="Booking belum dibayar otomatis dibatalkan setelah ini">
                                <Input type="number" min={1} value={form.data.booking_expiry_hours} onChange={(e) => set('booking_expiry_hours', e.target.value)} placeholder="24" error={!!err.booking_expiry_hours} />
                            </Field>
                        </>
                    )}

                    {tab === 'usaha' && (
                        <>
                            <Field label="Nama Usaha" required error={err.company_name}>
                                <Input value={form.data.company_name} onChange={(e) => set('company_name', e.target.value)} placeholder="Contoh: PT Tripin Bahari" error={!!err.company_name} />
                            </Field>
                            <Field label="Telepon Usaha" error={err.company_phone}>
                                <Input value={form.data.company_phone} onChange={(e) => set('company_phone', e.target.value)} placeholder="0812-3456-7890" error={!!err.company_phone} />
                            </Field>
                            <Field label="Alamat Usaha" error={err.company_address}>
                                <Textarea value={form.data.company_address} onChange={(e) => set('company_address', e.target.value)} placeholder="Alamat lengkap kantor / meeting point" error={!!err.company_address} />
                            </Field>
                        </>
                    )}

                    {tab === 'brand' && (
                        <>
                            <Field label="Nama Aplikasi" required error={err.brand_app_name}>
                                <Input value={form.data.brand_app_name} onChange={(e) => set('brand_app_name', e.target.value)} placeholder="Tripin" error={!!err.brand_app_name} />
                            </Field>
                            <ImageField label="Logo" help="PNG / SVG / WEBP, maks 2 MB" current={files.brand_logo} error={err.brand_logo} onPick={(f) => form.setData('brand_logo', f)} />
                            <ImageField label="Favicon" help="PNG / ICO / SVG, maks 1 MB" current={files.brand_favicon} error={err.brand_favicon} onPick={(f) => form.setData('brand_favicon', f)} />
                        </>
                    )}

                    {tab === 'seo' && (
                        <>
                            <Field label="Judul SEO" error={err.seo_title} help="Title default halaman publik">
                                <Input value={form.data.seo_title} onChange={(e) => set('seo_title', e.target.value)} placeholder="Tripin — Open Trip & Private Trip Pulau" error={!!err.seo_title} />
                            </Field>
                            <Field label="Deskripsi SEO" error={err.seo_description}>
                                <Textarea value={form.data.seo_description} onChange={(e) => set('seo_description', e.target.value)} placeholder="Deskripsi singkat untuk mesin pencari" error={!!err.seo_description} />
                            </Field>
                            <Field label="Keyword SEO" error={err.seo_keywords} help="Pisahkan dengan koma">
                                <Input value={form.data.seo_keywords} onChange={(e) => set('seo_keywords', e.target.value)} placeholder="open trip, snorkeling, pulau" error={!!err.seo_keywords} />
                            </Field>
                            <ImageField label="Gambar OG (share)" help="JPG / PNG / WEBP, maks 5 MB" current={files.seo_og_image} error={err.seo_og_image} onPick={(f) => form.setData('seo_og_image', f)} />
                        </>
                    )}

                    {tab === 'social' && (
                        <>
                            <Field label="WhatsApp" error={err.social_whatsapp} help="Nomor tanpa +, contoh 6281234567890">
                                <Input value={form.data.social_whatsapp} onChange={(e) => set('social_whatsapp', e.target.value)} placeholder="6281234567890" error={!!err.social_whatsapp} />
                            </Field>
                            <Field label="Instagram" error={err.social_instagram}>
                                <Input value={form.data.social_instagram} onChange={(e) => set('social_instagram', e.target.value)} placeholder="https://instagram.com/tripin" />
                            </Field>
                            <Field label="Facebook" error={err.social_facebook}>
                                <Input value={form.data.social_facebook} onChange={(e) => set('social_facebook', e.target.value)} placeholder="https://facebook.com/tripin" />
                            </Field>
                            <Field label="TikTok" error={err.social_tiktok}>
                                <Input value={form.data.social_tiktok} onChange={(e) => set('social_tiktok', e.target.value)} placeholder="https://tiktok.com/@tripin" />
                            </Field>
                            <Field label="YouTube" error={err.social_youtube}>
                                <Input value={form.data.social_youtube} onChange={(e) => set('social_youtube', e.target.value)} placeholder="https://youtube.com/@tripin" />
                            </Field>
                            <Field label="X / Twitter" error={err.social_x}>
                                <Input value={form.data.social_x} onChange={(e) => set('social_x', e.target.value)} placeholder="https://x.com/tripin" />
                            </Field>
                        </>
                    )}

                    {tab === 'google' && (
                        <>
                            <Field label="Embed Google Maps" error={err.google_maps_embed} help="Kode iframe embed lokasi">
                                <Textarea value={form.data.google_maps_embed} onChange={(e) => set('google_maps_embed', e.target.value)} placeholder="<iframe src=...></iframe>" rows={4} error={!!err.google_maps_embed} />
                            </Field>
                            <Field label="Google Analytics ID" error={err.google_analytics_id}>
                                <Input value={form.data.google_analytics_id} onChange={(e) => set('google_analytics_id', e.target.value)} placeholder="G-XXXXXXXXXX" error={!!err.google_analytics_id} />
                            </Field>
                            <Field label="Google Tag Manager ID" error={err.google_tag_manager_id}>
                                <Input value={form.data.google_tag_manager_id} onChange={(e) => set('google_tag_manager_id', e.target.value)} placeholder="GTM-XXXXXXX" error={!!err.google_tag_manager_id} />
                            </Field>
                            <Field label="Site Verification" error={err.google_site_verification} help="Meta tag verifikasi Google Search Console">
                                <Input value={form.data.google_site_verification} onChange={(e) => set('google_site_verification', e.target.value)} placeholder="xxxxxxxxxxxxxxxx" error={!!err.google_site_verification} />
                            </Field>
                        </>
                    )}
                </div>

                <div style={{ display: 'flex', gap: 10, padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--bg)' }}>
                    <Btn type="submit" variant="primary" icon="save" loading={form.processing}>
                        Simpan Pengaturan
                    </Btn>
                </div>
            </form>
        </>
    );
}
