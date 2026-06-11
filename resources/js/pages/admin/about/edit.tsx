import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import { RichEditor } from '@/components/tripin/rich-editor';
import { Btn, Field, IconBtn, Input, Select, Textarea } from '@/components/tripin/ui';
import { update } from '@/routes/admin/about';

interface Stat {
    icon: string;
    value: string;
    label: string;
}
interface ValueItem {
    icon: string;
    title: string;
    description: string;
}
interface TeamMember {
    name: string;
    role: string;
    photo: string | null;
    photo_url: string | null;
    photo_upload: File | null;
    bio: string;
}
interface Milestone {
    year: string;
    title: string;
    description: string;
}

interface AboutData {
    hero_title: string;
    hero_subtitle: string;
    hero_image: string | null;
    hero_image_upload: File | null;
    story: string;
    vision: string;
    mission: string;
    stats: Stat[];
    values: ValueItem[];
    team: TeamMember[];
    milestones: Milestone[];
    cta_title: string;
    cta_subtitle: string;
    is_active: boolean;
}

interface AboutProps {
    hero_title: string;
    hero_subtitle: string | null;
    hero_image: string | null;
    hero_image_url: string | null;
    story: string | null;
    vision: string | null;
    mission: string | null;
    stats: Stat[];
    values: ValueItem[];
    team: { name: string; role: string; photo: string | null; photo_url: string | null; bio: string }[];
    milestones: Milestone[];
    cta_title: string | null;
    cta_subtitle: string | null;
    is_active: boolean;
}

const ICON_OPTIONS = ['compass', 'ship', 'anchor', 'waves', 'palmtree', 'sun', 'fish', 'mapPin', 'users', 'star', 'badgeCheck', 'shieldCheck', 'calendarDays', 'camera', 'glasses', 'package', 'clock', 'shield'];

const TABS = [
    { id: 'hero', label: 'Hero', icon: 'compass' },
    { id: 'story', label: 'Cerita & Visi', icon: 'fileText' },
    { id: 'stats', label: 'Statistik', icon: 'badgeCheck' },
    { id: 'values', label: 'Nilai', icon: 'shieldCheck' },
    { id: 'team', label: 'Tim', icon: 'users' },
    { id: 'milestones', label: 'Milestone', icon: 'calendarDays' },
    { id: 'cta', label: 'CTA & Status', icon: 'send' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function IconSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    return (
        <Select value={value} onChange={(e) => onChange(e.target.value)}>
            {!ICON_OPTIONS.includes(value) && value && <option value={value}>{value}</option>}
            {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                    {ic}
                </option>
            ))}
        </Select>
    );
}

function ImageField({ label, help, current, round, error, onPick }: { label: string; help?: string; current: string | null; round?: boolean; error?: string; onPick: (f: File | null) => void }) {
    const [preview, setPreview] = useState<string | null>(current);

    return (
        <Field label={label} help={help} error={error}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 88, height: 88, borderRadius: round ? '50%' : 12, overflow: 'hidden', background: 'var(--primary-faint)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                    {preview ? <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="camera" size={22} color="#b6c2cf" />}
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

function RepeatHeader({ title, onAdd }: { title: string; onAdd: () => void }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{title}</span>
            <Btn variant="outline" size="sm" icon="plus" onClick={onAdd}>
                Tambah
            </Btn>
        </div>
    );
}

const rowStyle: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--bg)' };

export default function AboutEdit({ about }: { about: AboutProps }) {
    const [tab, setTab] = useState<TabId>('hero');
    const form = useForm<AboutData>({
        hero_title: about.hero_title ?? '',
        hero_subtitle: about.hero_subtitle ?? '',
        hero_image: about.hero_image ?? null,
        hero_image_upload: null,
        story: about.story ?? '',
        vision: about.vision ?? '',
        mission: about.mission ?? '',
        stats: about.stats ?? [],
        values: about.values ?? [],
        team: (about.team ?? []).map((m) => ({ ...m, photo_upload: null })),
        milestones: about.milestones ?? [],
        cta_title: about.cta_title ?? '',
        cta_subtitle: about.cta_subtitle ?? '',
        is_active: about.is_active ?? true,
    });
    const { data, setData, processing } = form;
    const err = form.errors as Record<string, string | undefined>;

    const add = <K extends 'stats' | 'values' | 'team' | 'milestones'>(key: K, blank: AboutData[K][number]) => setData(key, [...data[key], blank] as never);
    const remove = <K extends 'stats' | 'values' | 'team' | 'milestones'>(key: K, i: number) => setData(key, data[key].filter((_, idx) => idx !== i) as never);
    const patch = <K extends 'stats' | 'values' | 'team' | 'milestones'>(key: K, i: number, p: Partial<AboutData[K][number]>) =>
        setData(key, data[key].map((row, idx) => (idx === i ? { ...row, ...p } : row)) as never);

    const submit = (e?: React.FormEvent) => {
        e?.preventDefault();
        form.transform((d) => ({ ...d, _method: 'put' }));
        form.post(update().url, { forceFormData: true });
    };

    return (
        <>
            <Head title="Tentang Kami" />

            <AdminPageHeader
                breadcrumbs={[{ title: 'Dashboard', href: '/admin/dashboard' }, { title: 'Tentang Kami' }]}
                title="Tentang Kami"
                description="Kelola konten profil perusahaan lewat tab di bawah. Semua tab disimpan sekaligus."
                action={
                    <Btn variant="primary" icon="save" loading={processing} onClick={() => submit()}>
                        Simpan
                    </Btn>
                }
            />

            <form onSubmit={submit} className="tp-card" style={{ maxWidth: 920, overflow: 'hidden' }}>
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
                    {tab === 'hero' && (
                        <>
                            <Field label="Judul Hero" required error={err.hero_title}>
                                <Input value={data.hero_title} onChange={(e) => setData('hero_title', e.target.value)} placeholder="Menjelajah Indonesia Bersama Tripin" error={!!err.hero_title} />
                            </Field>
                            <Field label="Subjudul Hero" error={err.hero_subtitle}>
                                <Textarea rows={2} value={data.hero_subtitle} onChange={(e) => setData('hero_subtitle', e.target.value)} placeholder="Kalimat pembuka singkat..." />
                            </Field>
                            <ImageField label="Gambar Hero" help="JPG / PNG / WEBP, maks 4 MB" current={about.hero_image_url} error={err.hero_image_upload} onPick={(f) => setData('hero_image_upload', f)} />
                        </>
                    )}

                    {tab === 'story' && (
                        <>
                            <Field label="Cerita Perusahaan" error={err.story}>
                                <RichEditor value={data.story} onChange={(html) => setData('story', html)} placeholder="Tulis kisah perjalanan perusahaan..." minHeight={240} />
                            </Field>
                            <Field label="Visi" error={err.vision}>
                                <Textarea rows={3} value={data.vision} onChange={(e) => setData('vision', e.target.value)} placeholder="Pernyataan visi perusahaan..." />
                            </Field>
                            <Field label="Misi" error={err.mission} help="Boleh berupa daftar poin.">
                                <RichEditor value={data.mission} onChange={(html) => setData('mission', html)} placeholder="Poin-poin misi..." minHeight={180} />
                            </Field>
                        </>
                    )}

                    {tab === 'stats' && (
                        <>
                            <RepeatHeader title="Statistik Pencapaian" onAdd={() => add('stats', { icon: 'star', value: '', label: '' })} />
                            {data.stats.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada statistik.</span>}
                            {data.stats.map((s, i) => (
                                <div key={i} style={{ display: 'grid', gridTemplateColumns: '150px 150px 1fr auto', gap: 10, alignItems: 'center' }}>
                                    <IconSelect value={s.icon} onChange={(v) => patch('stats', i, { icon: v })} />
                                    <Input value={s.value} onChange={(e) => patch('stats', i, { value: e.target.value })} placeholder="1.200+" error={!!err[`stats.${i}.value`]} />
                                    <Input value={s.label} onChange={(e) => patch('stats', i, { label: e.target.value })} placeholder="Trip Terselenggara" error={!!err[`stats.${i}.label`]} />
                                    <IconBtn icon="trash" danger title="Hapus" onClick={() => remove('stats', i)} />
                                </div>
                            ))}
                        </>
                    )}

                    {tab === 'values' && (
                        <>
                            <RepeatHeader title="Nilai Perusahaan" onAdd={() => add('values', { icon: 'compass', title: '', description: '' })} />
                            {data.values.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada nilai.</span>}
                            {data.values.map((v, i) => (
                                <div key={i} style={rowStyle}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr auto', gap: 10, alignItems: 'center' }}>
                                        <IconSelect value={v.icon} onChange={(val) => patch('values', i, { icon: val })} />
                                        <Input value={v.title} onChange={(e) => patch('values', i, { title: e.target.value })} placeholder="Judul nilai" error={!!err[`values.${i}.title`]} />
                                        <IconBtn icon="trash" danger title="Hapus" onClick={() => remove('values', i)} />
                                    </div>
                                    <Textarea rows={2} value={v.description} onChange={(e) => patch('values', i, { description: e.target.value })} placeholder="Deskripsi nilai..." error={!!err[`values.${i}.description`]} />
                                </div>
                            ))}
                        </>
                    )}

                    {tab === 'team' && (
                        <>
                            <RepeatHeader title="Anggota Tim" onAdd={() => add('team', { name: '', role: '', photo: null, photo_url: null, photo_upload: null, bio: '' })} />
                            {data.team.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada anggota tim.</span>}
                            {data.team.map((m, i) => (
                                <div key={i} style={rowStyle}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'center' }}>
                                        <Input value={m.name} onChange={(e) => patch('team', i, { name: e.target.value })} placeholder="Nama lengkap" error={!!err[`team.${i}.name`]} />
                                        <Input value={m.role} onChange={(e) => patch('team', i, { role: e.target.value })} placeholder="Jabatan" error={!!err[`team.${i}.role`]} />
                                        <IconBtn icon="trash" danger title="Hapus" onClick={() => remove('team', i)} />
                                    </div>
                                    <ImageField label="Foto" round help="JPG / PNG, maks 4 MB" current={m.photo_url} error={err[`team.${i}.photo_upload`]} onPick={(f) => patch('team', i, { photo_upload: f })} />
                                    <Textarea rows={2} value={m.bio} onChange={(e) => patch('team', i, { bio: e.target.value })} placeholder="Bio singkat (opsional)..." />
                                </div>
                            ))}
                        </>
                    )}

                    {tab === 'milestones' && (
                        <>
                            <RepeatHeader title="Milestone Perusahaan" onAdd={() => add('milestones', { year: '', title: '', description: '' })} />
                            {data.milestones.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Belum ada milestone.</span>}
                            {data.milestones.map((m, i) => (
                                <div key={i} style={rowStyle}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 10, alignItems: 'center' }}>
                                        <Input value={m.year} onChange={(e) => patch('milestones', i, { year: e.target.value })} placeholder="2016" error={!!err[`milestones.${i}.year`]} />
                                        <Input value={m.title} onChange={(e) => patch('milestones', i, { title: e.target.value })} placeholder="Judul tonggak" error={!!err[`milestones.${i}.title`]} />
                                        <IconBtn icon="trash" danger title="Hapus" onClick={() => remove('milestones', i)} />
                                    </div>
                                    <Textarea rows={2} value={m.description} onChange={(e) => patch('milestones', i, { description: e.target.value })} placeholder="Deskripsi (opsional)..." />
                                </div>
                            ))}
                        </>
                    )}

                    {tab === 'cta' && (
                        <>
                            <Field label="Judul CTA" error={err.cta_title}>
                                <Input value={data.cta_title} onChange={(e) => setData('cta_title', e.target.value)} placeholder="Siap Memulai Petualangan Berikutnya?" />
                            </Field>
                            <Field label="Subjudul CTA" error={err.cta_subtitle}>
                                <Textarea rows={2} value={data.cta_subtitle} onChange={(e) => setData('cta_subtitle', e.target.value)} placeholder="Kalimat ajakan..." />
                            </Field>
                            <Field label="Status Halaman" required error={err.is_active}>
                                <Select value={data.is_active ? '1' : '0'} onChange={(e) => setData('is_active', e.target.value === '1')}>
                                    <option value="1">Aktif (tampil di situs)</option>
                                    <option value="0">Nonaktif</option>
                                </Select>
                            </Field>
                        </>
                    )}
                </div>

                <div style={{ display: 'flex', gap: 10, padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--bg)' }}>
                    <Btn type="submit" variant="primary" icon="save" loading={processing}>
                        Simpan Perubahan
                    </Btn>
                </div>
            </form>
        </>
    );
}
