import * as React from 'react';

import { Btn } from '@/components/tripin/ui';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface ConfirmDialogProps {
    /** Label tombol pemicu (mis. "Hapus"). */
    triggerLabel: string;
    triggerIcon?: string;
    /** Varian tombol pemicu tp (default merah solid untuk aksi destruktif). */
    triggerVariant?: 'dangersolid' | 'danger' | 'outline' | 'primary';
    triggerSize?: 'sm' | 'lg';
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
}

/**
 * Dialog konfirmasi untuk SEMUA aksi destruktif (hapus dll). Memakai shadcn
 * AlertDialog (primitif) di dalam scope .tp, dengan tombol .tp. Tidak boleh
 * window.confirm/alert biasa.
 */
export function ConfirmDialog({
    triggerLabel,
    triggerIcon = 'trash',
    triggerVariant = 'dangersolid',
    triggerSize = 'sm',
    title = 'Anda yakin?',
    description = 'Tindakan ini tidak dapat dibatalkan.',
    confirmLabel = 'Ya, hapus',
    cancelLabel = 'Batal',
    processing = false,
    onConfirm,
}: ConfirmDialogProps) {
    const [open, setOpen] = React.useState(false);

    return (
        <>
            <Btn variant={triggerVariant} size={triggerSize} icon={triggerIcon} onClick={() => setOpen(true)}>
                {triggerLabel}
            </Btn>

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent className="tp">
                    <AlertDialogHeader>
                        <AlertDialogTitle>{title}</AlertDialogTitle>
                        <AlertDialogDescription>{description}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <Btn variant="outline" disabled={processing} onClick={() => setOpen(false)}>
                            {cancelLabel}
                        </Btn>
                        <Btn
                            variant="dangersolid"
                            icon="trash"
                            loading={processing}
                            onClick={() => {
                                onConfirm();
                                setOpen(false);
                            }}
                        >
                            {confirmLabel}
                        </Btn>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
