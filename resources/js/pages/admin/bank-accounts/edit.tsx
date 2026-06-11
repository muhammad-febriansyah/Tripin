import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/bank-accounts';

interface PageProps {
    account: {
        id: number;
        bank_name: string;
        account_number: string;
        account_holder: string;
        is_active: boolean;
    };
}

export default function BankAccountEdit({ account }: PageProps) {
    const form = useForm({
        bank_name: account.bank_name,
        account_number: account.account_number,
        account_holder: account.account_holder,
        is_active: account.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(account.id).url);
    };

    return (
        <>
            <Head title="Edit Rekening Bank" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Rekening Bank', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Rekening Bank"
                description={`Perbarui rekening ${account.bank_name}.`}
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Nama Bank" required error={form.errors.bank_name}>
                    <Input value={form.data.bank_name} onChange={(e) => form.setData('bank_name', e.target.value)} placeholder="Contoh: BCA" error={!!form.errors.bank_name} autoFocus />
                </Field>

                <Field label="Nomor Rekening" required error={form.errors.account_number}>
                    <Input value={form.data.account_number} onChange={(e) => form.setData('account_number', e.target.value)} placeholder="Contoh: 1234567890" error={!!form.errors.account_number} />
                </Field>

                <Field label="Atas Nama" required error={form.errors.account_holder}>
                    <Input value={form.data.account_holder} onChange={(e) => form.setData('account_holder', e.target.value)} placeholder="Contoh: PT Tripin Wisata Bahari" error={!!form.errors.account_holder} />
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
