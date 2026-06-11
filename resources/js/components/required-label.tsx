import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface RequiredLabelProps extends ComponentProps<typeof Label> {
    required?: boolean;
}

/**
 * Label form standar Tripin. Field wajib ditandai bintang merah.
 */
export function RequiredLabel({ required = false, children, className, ...props }: RequiredLabelProps) {
    return (
        <Label className={cn(className)} {...props}>
            {children}
            {required && <span className="text-red-500">*</span>}
        </Label>
    );
}
