import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, Select, Textarea } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/faqs';

interface FaqData {
    id: number;
    question: string;
    answer: string;
    sort_order: number;
    is_active: boolean;
}

export default function FaqEdit({ faq }: { faq: FaqData }) {
    const form = useForm({
        question: faq.question,
        answer: faq.answer,
        sort_order: String(faq.sort_order),
        is_active: faq.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(faq.id).url);
    };

    return (
        <>
            <Head title="Edit FAQ" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'FAQ', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit FAQ"
                description="Perbarui pertanyaan & jawaban."
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Pertanyaan" required error={form.errors.question}>
                    <Input value={form.data.question} onChange={(e) => form.setData('question', e.target.value)} error={!!form.errors.question} autoFocus />
                </Field>

                <Field label="Jawaban" required error={form.errors.answer}>
                    <Textarea value={form.data.answer} onChange={(e) => form.setData('answer', e.target.value)} rows={5} error={!!form.errors.answer} />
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
