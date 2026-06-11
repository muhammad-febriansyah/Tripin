import { Head, useForm } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/users';

interface UserData {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    role: string | null;
}

export default function UserEdit({ user, roles }: { user: UserData; roles: string[] }) {
    const form = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        role: user.role ?? '',
        password: '',
        password_confirmation: '',
        is_active: user.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update(user.id).url);
    };

    return (
        <>
            <Head title="Edit Pengguna" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'User & Role', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Pengguna"
                description={`Perbarui data akun "${user.name}".`}
            />

            <form onSubmit={submit} className="tp-card" style={{ padding: 24, maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <Field label="Nama Lengkap" required error={form.errors.name}>
                    <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} placeholder="Contoh: Rina Operator" error={!!form.errors.name} autoFocus />
                </Field>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Email" required error={form.errors.email}>
                        <Input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} placeholder="nama@tripin.id" error={!!form.errors.email} />
                    </Field>
                    <Field label="No. HP" error={form.errors.phone} help="opsional">
                        <Input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="08123456789" error={!!form.errors.phone} />
                    </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Peran" required error={form.errors.role}>
                        <Select value={form.data.role} onChange={(e) => form.setData('role', e.target.value)} placeholder="Pilih peran">
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label="Status" required error={form.errors.is_active}>
                        <Select value={form.data.is_active ? '1' : '0'} onChange={(e) => form.setData('is_active', e.target.value === '1')}>
                            <option value="1">Aktif</option>
                            <option value="0">Nonaktif</option>
                        </Select>
                    </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Field label="Kata Sandi Baru" error={form.errors.password} help="Kosongkan jika tidak ingin mengubah">
                        <Input type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} placeholder="••••••••" error={!!form.errors.password} />
                    </Field>
                    <Field label="Ulangi Kata Sandi">
                        <Input type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} placeholder="••••••••" />
                    </Field>
                </div>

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
