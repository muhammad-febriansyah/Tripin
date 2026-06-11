import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { RichEditor } from '@/components/tripin/rich-editor';
import { Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/pages';

interface PageProps {
    page: {
        id: number;
        slug: string;
        title: string;
        content: string;
        is_active: boolean;
    };
}

export default function PageEdit({ page }: PageProps) {
    const form = useForm({
        title: page.title,
        content: page.content,
        is_active: page.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(page.id).url);
    };

    return (
        <>
            <Head title={`Edit ${page.title}`} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Halaman Statis', href: index().url },
                    { title: 'Edit' },
                ]}
                title={`Edit: ${page.title}`}
                description={`Perbarui judul dan isi halaman /${page.slug}.`}
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Judul Halaman" required error={form.errors.title}>
                    <Input
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        placeholder="Contoh: Syarat & Ketentuan"
                        error={!!form.errors.title}
                        autoFocus
                    />
                </Field>

                <Field label="Isi Halaman" required error={form.errors.content}>
                    <RichEditor value={form.data.content} onChange={(html) => form.setData('content', html)} error={!!form.errors.content} />
                </Field>

                <Field label="Status" required error={form.errors.is_active}>
                    <Select value={form.data.is_active ? '1' : '0'} onChange={(e) => form.setData('is_active', e.target.value === '1')}>
                        <option value="1">Terbit</option>
                        <option value="0">Draft</option>
                    </Select>
                </Field>

                <hr className="tp-divider" />

                <div style={{ display: 'flex', gap: 10 }}>
                    <Btn type="submit" variant="primary" icon="save" loading={form.processing}>
                        Simpan Perubahan
                    </Btn>
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Batal
                    </Btn>
                </div>
            </form>
        </>
    );
}
