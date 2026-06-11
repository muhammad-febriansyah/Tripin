import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Badge, Btn, Field, Input, Select } from '@/components/tripin/ui';
import { index as itemsIndex } from '@/routes/admin/rental-items';
import { destroy, store, update } from '@/routes/admin/rental-items/units';

interface ConditionOption {
    value: string;
    label: string;
}

interface UnitRow {
    id: number;
    unit_code: string;
    condition: string;
    condition_label: string;
    is_active: boolean;
}

interface PageProps {
    item: { id: number; name: string; stock_qty: number; track_units: boolean };
    units: UnitRow[];
    conditions: ConditionOption[];
}

const CONDITION_VARIANT: Record<string, string> = {
    good: 'success',
    damaged: 'warning',
    lost: 'danger',
    maintenance: 'muted',
};

function UnitRowItem({ item, unit, conditions }: { item: PageProps['item']; unit: UnitRow; conditions: ConditionOption[] }) {
    const [condition, setCondition] = useState(unit.condition);
    const [active, setActive] = useState(unit.is_active);

    const save = (next: { condition?: string; is_active?: boolean }) => {
        const payload = { condition: next.condition ?? condition, is_active: next.is_active ?? active };
        router.put(update([item.id, unit.id]).url, payload, { preserveScroll: true, preserveState: true });
    };

    return (
        <tr style={{ borderBottom: '1px solid var(--border)' }}>
            <td style={{ padding: '12px 14px' }}>
                <span className="num" style={{ fontWeight: 600 }}>{unit.unit_code}</span>
            </td>
            <td style={{ padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Badge variant={CONDITION_VARIANT[condition] ?? 'muted'} dot>
                        {conditions.find((c) => c.value === condition)?.label ?? condition}
                    </Badge>
                    <div style={{ width: 150 }}>
                        <Select
                            value={condition}
                            onChange={(e) => {
                                setCondition(e.target.value);
                                save({ condition: e.target.value });
                            }}
                        >
                            {conditions.map((c) => (
                                <option key={c.value} value={c.value}>
                                    {c.label}
                                </option>
                            ))}
                        </Select>
                    </div>
                </div>
            </td>
            <td style={{ padding: '12px 14px' }}>
                <div style={{ width: 130 }}>
                    <Select
                        value={active ? '1' : '0'}
                        onChange={(e) => {
                            const next = e.target.value === '1';
                            setActive(next);
                            save({ is_active: next });
                        }}
                    >
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </Select>
                </div>
            </td>
            <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                <ConfirmDialog
                    triggerLabel="Hapus"
                    triggerSize="sm"
                    title="Hapus unit?"
                    description={`Unit "${unit.unit_code}" akan dihapus permanen. Lanjutkan?`}
                    onConfirm={() => router.delete(destroy([item.id, unit.id]).url, { preserveScroll: true })}
                />
            </td>
        </tr>
    );
}

export default function RentalUnitIndex({ item, units, conditions }: PageProps) {
    const form = useForm({ unit_code: '', condition: 'good', is_active: true });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(store(item.id).url, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <>
            <Head title={`Kelola Unit — ${item.name}`} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Barang Rental', href: itemsIndex().url },
                    { title: item.name },
                    { title: 'Unit' },
                ]}
                title={`Kelola Unit — ${item.name}`}
                description={`${units.length} unit terdaftar · stok ${item.stock_qty}. Ubah kondisi/status langsung di tabel.`}
                action={
                    <Btn variant="outline" icon="arrowLeft" href={itemsIndex().url}>
                        Kembali
                    </Btn>
                }
            />

            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>
                {/* add unit */}
                <form onSubmit={submit} className="tp-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <h3 style={{ fontSize: 16 }}>Tambah Unit</h3>
                    <Field label="Kode Unit" required error={form.errors.unit_code}>
                        <Input value={form.data.unit_code} onChange={(e) => form.setData('unit_code', e.target.value)} placeholder="Contoh: GP12-001" error={!!form.errors.unit_code} autoFocus />
                    </Field>
                    <Field label="Kondisi" required error={form.errors.condition}>
                        <Select value={form.data.condition} onChange={(e) => form.setData('condition', e.target.value)}>
                            {conditions.map((c) => (
                                <option key={c.value} value={c.value}>
                                    {c.label}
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
                    <Btn type="submit" variant="primary" icon="plus" block loading={form.processing}>
                        Tambah Unit
                    </Btn>
                </form>

                {/* unit list */}
                <div className="tp-card" style={{ padding: 20 }}>
                    {units.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                        {['Kode Unit', 'Kondisi', 'Status', ''].map((h, i) => (
                                            <th key={i} style={{ textAlign: i === 3 ? 'right' : 'left', padding: '11px 14px', fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {units.map((u) => (
                                        <UnitRowItem key={u.id} item={item} unit={u} conditions={conditions} />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '48px 0', color: 'var(--muted)' }}>
                            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--primary-faint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Badge variant="muted">0</Badge>
                            </div>
                            <span>Belum ada unit. Tambahkan unit di samping.</span>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
