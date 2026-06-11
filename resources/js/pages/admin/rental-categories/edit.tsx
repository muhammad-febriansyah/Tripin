import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/rental-categories';

interface PageProps {
    category: {
        id: number;
        name: string;
        slug: string;
        is_active: boolean;
    };
}

export default function RentalCategoryEdit({ category }: PageProps) {
    const form = useForm({
        name: category.name,
        is_active: category.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(category.id).url);
    };

    return (
        <>
            <Head title="Edit Kategori Rental" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Kategori Rental', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Kategori Rental"
                description={`Perbarui data kategori "${category.name}".`}
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Nama Kategori" required error={form.errors.name}>
                    <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="Contoh: Snorkeling Gear" error={!!form.errors.name} autoFocus />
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
