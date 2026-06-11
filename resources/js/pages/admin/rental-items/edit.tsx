import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/admin-page-header';
import {
    Btn,
    Field,
    Input,
    MoneyInput,
    SearchSelect,
    Select,
} from '@/components/tripin/ui';
import { index, update } from '@/routes/admin/rental-items';

interface CategoryOption {
    id: number;
    name: string;
}

interface RentalItem {
    id: number;
    rental_category_id: number;
    name: string;
    price_per_trip: number;
    deposit_amount: number;
    stock_qty: number;
    track_units: boolean;
    is_active: boolean;
}

interface PageProps {
    item: RentalItem;
    imageUrl: string | null;
    categories: CategoryOption[];
}

export default function RentalItemEdit({
    item,
    imageUrl,
    categories,
}: PageProps) {
    const [preview, setPreview] = useState<string | null>(imageUrl);
    const form = useForm<{
        rental_category_id: string;
        name: string;
        price_per_trip: string;
        deposit_amount: string;
        stock_qty: string;
        track_units: boolean;
        is_active: boolean;
        image: File | null;
    }>({
        rental_category_id: String(item.rental_category_id),
        name: item.name,
        price_per_trip: String(item.price_per_trip),
        deposit_amount: String(item.deposit_amount),
        stock_qty: String(item.stock_qty),
        track_units: item.track_units,
        is_active: item.is_active,
        image: null,
    });

    const onImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        form.setData('image', file);

        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({ ...data, _method: 'put' }));
        form.post(update(item.id).url, { forceFormData: true });
    };

    return (
        <>
            <Head title="Edit Barang Rental" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Barang Rental', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Barang Rental"
                description={`Perbarui data barang "${item.name}".`}
            />

            <form
                onSubmit={submit}
                className="tp-card"
                style={{
                    padding: 24,
                    maxWidth: 720,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                }}
            >
                <Field
                    label="Kategori Rental"
                    required
                    error={form.errors.rental_category_id}
                >
                    <SearchSelect
                        value={form.data.rental_category_id}
                        onChange={(v) => form.setData('rental_category_id', v)}
                        options={categories.map((c) => ({
                            value: String(c.id),
                            label: c.name,
                        }))}
                        placeholder="Pilih kategori"
                        searchPlaceholder="Cari kategori..."
                        error={!!form.errors.rental_category_id}
                    />
                </Field>

                <Field label="Nama Barang" required error={form.errors.name}>
                    <Input
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        placeholder="Contoh: Snorkel Set Dewasa"
                        error={!!form.errors.name}
                        autoFocus
                    />
                </Field>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 16,
                    }}
                >
                    <Field
                        label="Harga Sewa / trip"
                        required
                        error={form.errors.price_per_trip}
                    >
                        <MoneyInput
                            value={form.data.price_per_trip}
                            onChange={(v) => form.setData('price_per_trip', v)}
                            placeholder="50.000"
                            error={!!form.errors.price_per_trip}
                        />
                    </Field>
                    <Field
                        label="Deposit"
                        error={form.errors.deposit_amount}
                        help="Jaminan, dikembalikan saat barang kembali baik"
                    >
                        <MoneyInput
                            value={form.data.deposit_amount}
                            onChange={(v) => form.setData('deposit_amount', v)}
                            placeholder="100.000"
                            error={!!form.errors.deposit_amount}
                        />
                    </Field>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 16,
                    }}
                >
                    <Field
                        label="Jumlah Stok"
                        required
                        error={form.errors.stock_qty}
                    >
                        <Input
                            type="number"
                            min={0}
                            value={form.data.stock_qty}
                            onChange={(e) =>
                                form.setData('stock_qty', e.target.value)
                            }
                            placeholder="10"
                            error={!!form.errors.stock_qty}
                        />
                    </Field>
                    <Field
                        label="Lacak Unit"
                        error={form.errors.track_units}
                        help="Aktif jika tiap unit punya kode & kondisi"
                    >
                        <Select
                            value={form.data.track_units ? '1' : '0'}
                            onChange={(e) =>
                                form.setData(
                                    'track_units',
                                    e.target.value === '1',
                                )
                            }
                        >
                            <option value="0">Tidak</option>
                            <option value="1">Ya</option>
                        </Select>
                    </Field>
                </div>

                <Field label="Status" required error={form.errors.is_active}>
                    <Select
                        value={form.data.is_active ? '1' : '0'}
                        onChange={(e) =>
                            form.setData('is_active', e.target.value === '1')
                        }
                    >
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </Select>
                </Field>

                <Field
                    label="Gambar Barang"
                    error={form.errors.image}
                    help="Kosongkan jika tidak ingin mengganti. JPG / PNG / WEBP, maks 5 MB"
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                        }}
                    >
                        <div
                            style={{
                                width: 72,
                                height: 72,
                                borderRadius: 12,
                                overflow: 'hidden',
                                background: 'var(--primary-faint)',
                                border: '1px solid var(--border)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flex: '0 0 auto',
                            }}
                        >
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="preview"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                    }}
                                />
                            ) : (
                                <span
                                    className="muted"
                                    style={{ fontSize: 11 }}
                                >
                                    IMG
                                </span>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={onImage}
                            style={{ fontSize: 13 }}
                        />
                    </div>
                </Field>

                <hr className="tp-divider" />

                <div style={{ display: 'flex', gap: 10 }}>
                    <Btn
                        type="submit"
                        variant="primary"
                        icon="save"
                        loading={form.processing}
                    >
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
