import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, Select, Textarea } from '@/components/tripin/ui';
import { index, store } from '@/routes/admin/faqs';

export default function FaqCreate() {
    const form = useForm({
        question: '',
        answer: '',
        sort_order: '0',
        is_active: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(store().url);
    };

    return (
        <>
            <Head title="Tambah FAQ" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'FAQ', href: index().url },
                    { title: 'Tambah' },
                ]}
                title="Tambah FAQ"
                description="Buat pertanyaan & jawaban baru untuk halaman bantuan."
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Pertanyaan" required error={form.errors.question}>
                    <Input value={form.data.question} onChange={(e) => form.setData('question', e.target.value)} placeholder="Contoh: Bagaimana cara memesan trip?" error={!!form.errors.question} autoFocus />
                </Field>

                <Field label="Jawaban" required error={form.errors.answer}>
                    <Textarea value={form.data.answer} onChange={(e) => form.setData('answer', e.target.value)} rows={5} placeholder="Tulis jawaban lengkap di sini..." error={!!form.errors.answer} />
                </Field>

                <Field label="Urutan" help="Angka kecil tampil lebih dulu." error={form.errors.sort_order}>
                    <Input type="number" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} error={!!form.errors.sort_order} />
                </Field>

                <Field label="Status" required error={form.errors.is_active}>
                    <Select value={form.data.is_active ? '1' : '0'} onChange={(e) => form.setData('is_active', e.target.value === '1')}>
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </Select>
                </Field>

                <hr className="tp-divider" />

                <div style={{ display: 'flex', gap: 10 }}>
                    <Btn type="submit" variant="primary" icon="save" loading={form.processing}>
                        Simpan
                    </Btn>
                    <Btn variant="outline" icon="arrowLeft" href={index().url}>
                        Batal
                    </Btn>
                </div>
            </form>
        </>
    );
}
