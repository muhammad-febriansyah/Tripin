import { usePage } from '@inertiajs/react';
import * as React from 'react';
import { toast } from 'sonner';

/**
 * Membaca flash message dari shared props Inertia dan menampilkannya via Sonner.
 * Dipasang sekali di root app — halaman cukup mengirim session flash dari controller.
 */
export function FlashListener() {
    const { flash } = usePage().props;

    React.useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }

        if (flash?.error) {
            toast.error(flash.error);
        }

        if (flash?.info) {
            toast.info(flash.info);
        }

        if (flash?.warning) {
            toast.warning(flash.warning);
        }
    }, [flash]);

    return null;
}
