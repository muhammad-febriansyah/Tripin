import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
    /** Nilai tanggal dalam format ISO "yyyy-MM-dd". */
    value?: string | null;
    /** Dipanggil dengan string "yyyy-MM-dd" saat tanggal dipilih. */
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    /** Batasi tanggal yang bisa dipilih. */
    fromDate?: Date;
    toDate?: Date;
    id?: string;
    className?: string;
}

/**
 * Pemilih tanggal Tripin (shadcn Calendar + Popover), locale Indonesia,
 * menghasilkan/menerima string "yyyy-MM-dd".
 */
export function DatePicker({
    value,
    onChange,
    placeholder = 'Pilih tanggal',
    disabled = false,
    fromDate,
    toDate,
    id: inputId,
    className,
}: DatePickerProps) {
    const [open, setOpen] = React.useState(false);
    const selected = value ? parseISO(value) : undefined;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={inputId}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    className={cn('w-full justify-start text-left font-normal', !value && 'text-muted-foreground', className)}
                >
                    <CalendarIcon className="size-4" />
                    {selected ? format(selected, 'dd MMM yyyy', { locale: id }) : placeholder}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={selected}
                    defaultMonth={selected}
                    disabled={[
                        ...(fromDate ? [{ before: fromDate }] : []),
                        ...(toDate ? [{ after: toDate }] : []),
                    ]}
                    onSelect={(date) => {
                        if (date) {
                            onChange(format(date, 'yyyy-MM-dd'));
                            setOpen(false);
                        }
                    }}
                    autoFocus
                />
            </PopoverContent>
        </Popover>
    );
}
