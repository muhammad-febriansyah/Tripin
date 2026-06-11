import { usePage } from '@inertiajs/react';

/**
 * Akses role & permission user dari shared props Inertia.
 */
export function usePermissions() {
    const { auth } = usePage().props;
    const permissions = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];

    return {
        permissions,
        roles,
        can: (permission: string) => permissions.includes(permission),
        canAny: (...needed: string[]) => needed.some((p) => permissions.includes(p)),
        hasRole: (role: string) => roles.includes(role),
    };
}
