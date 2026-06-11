import { Badge } from '@/components/ui/badge';
import { statusClass } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { StatusColor } from '@/types/enums';

interface StatusBadgeProps {
    label: string;
    color: StatusColor;
    className?: string;
}

/**
 * Badge status berwarna konsisten. `label` & `color` berasal dari PHP Enum
 * (label() & color()) yang dikirim backend.
 */
export function StatusBadge({ label, color, className }: StatusBadgeProps) {
    return (
        <Badge variant="outline" className={cn(statusClass(color), className)}>
            {label}
        </Badge>
    );
}
