import { router } from '@inertiajs/react';
import * as React from 'react';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Icon } from '@/components/tripin/icon';
import { Btn } from '@/components/tripin/ui';
import { cover, destroy } from '@/routes/admin/tour-images';
import { store as storeImages } from '@/routes/admin/tours/images';

export interface TourImageItem {
    id: number;
    url: string;
    is_cover: boolean;
}

export function TourImages({ tourId, images }: { tourId: number; images: TourImageItem[] }) {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = React.useState(false);

    const upload = (files: FileList | null) => {
        if (!files || files.length === 0) {
            return;
        }

        router.post(
            storeImages(tourId).url,
            { images: Array.from(files) },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setUploading(true),
                onFinish: () => {
                    setUploading(false);

                    if (inputRef.current) {
                        inputRef.current.value = '';
                    }
                },
            },
        );
    };

    return (
        <div className="tp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 880 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 15.5, fontWeight: 600 }}>Galeri Gambar</div>
                <Btn variant="outline" size="sm" icon="upload" loading={uploading} onClick={() => inputRef.current?.click()}>
                    Unggah Gambar
                </Btn>
                <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
            </div>

            {images.length === 0 ? (
                <div
                    onClick={() => inputRef.current?.click()}
                    style={{ border: '1.5px dashed #cbd5e1', borderRadius: 12, background: '#f8fafc', padding: 32, textAlign: 'center', color: 'var(--muted)', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
                >
                    <Icon name="camera" size={26} color="#b6c2cf" />
                    <span style={{ fontSize: 13 }}>Belum ada gambar. Klik untuk unggah (jpg/png/webp, maks 2MB).</span>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
                    {images.map((img) => (
                        <div key={img.id} className="tp-card" style={{ overflow: 'hidden', padding: 0, position: 'relative' }}>
                            <div style={{ position: 'relative', aspectRatio: '16/10', background: '#eef3f1' }}>
                                <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                                {img.is_cover && (
                                    <span style={{ position: 'absolute', top: 8, left: 8, background: 'var(--primary)', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                        <Icon name="star" size={11} fill="#fff" color="#fff" />
                                        Sampul
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: 6, padding: 8 }}>
                                {!img.is_cover && (
                                    <Btn
                                        variant="outline"
                                        size="sm"
                                        icon="star"
                                        onClick={() => router.put(cover(img.id).url, {}, { preserveScroll: true })}
                                    >
                                        Sampul
                                    </Btn>
                                )}
                                <ConfirmDialog
                                    triggerLabel="Hapus"
                                    title="Hapus gambar?"
                                    description="Gambar ini akan dihapus permanen."
                                    onConfirm={() => router.delete(destroy(img.id).url, { preserveScroll: true })}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
