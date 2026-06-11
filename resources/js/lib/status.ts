import type { StatusColor } from '@/types/enums';

/**
 * Pemetaan satu sumber warna status → kelas Tailwind Badge (light mode only).
 * color() PHP Enum mengembalikan salah satu kunci di sini.
 */
export const statusBadgeClasses: Record<StatusColor, string> = {
    gray: 'bg-gray-100 text-gray-700 border-gray-200',
    green: 'bg-green-100 text-green-700 border-green-200',
    red: 'bg-red-100 text-red-700 border-red-200',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
    orange: 'bg-orange-100 text-orange-700 border-orange-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
};

export function statusClass(color: StatusColor): string {
    return statusBadgeClasses[color] ?? statusBadgeClasses.gray;
}
