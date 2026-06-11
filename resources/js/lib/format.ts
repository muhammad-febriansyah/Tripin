import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * Format angka rupiah integer menjadi string "Rp 1.250.000".
 */
export function formatRupiah(amount: number | string | null | undefined): string {
    const value = typeof amount === 'string' ? Number(amount) : (amount ?? 0);

    if (Number.isNaN(value)) {
        return 'Rp 0';
    }

    return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(value));
}

/**
 * Format tanggal ISO menjadi "07 Jun 2026".
 */
export function formatTanggal(value: string | Date | null | undefined): string {
    if (!value) {
        return '-';
    }

    const date = typeof value === 'string' ? parseISO(value) : value;

    return format(date, 'dd MMM yyyy', { locale: id });
}

/**
 * Format tanggal + waktu menjadi "07 Jun 2026 14:30".
 */
export function formatTanggalWaktu(value: string | Date | null | undefined): string {
    if (!value) {
        return '-';
    }

    const date = typeof value === 'string' ? parseISO(value) : value;

    return format(date, 'dd MMM yyyy HH:mm', { locale: id });
}
