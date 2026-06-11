/**
 * Cerminan PHP Enum di app/Enums. Satu sumber kebenaran untuk nilai status FE.
 * Label & warna untuk Badge dikirim dari backend bila perlu, tapi nilai string
 * harus selalu cocok dengan enum PHP.
 */

export type StatusColor = 'gray' | 'green' | 'red' | 'yellow' | 'blue' | 'orange' | 'purple';

export type PricingType = 'open_trip' | 'private_trip';

export type ScheduleStatus = 'open' | 'full' | 'closed' | 'done' | 'cancelled';

export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'expired';

export type BookingPaymentStatus = 'unpaid' | 'dp_paid' | 'paid' | 'refunded';

export type FacilityType = 'included' | 'excluded';

export type RentalItemStatus = 'reserved' | 'handed_over' | 'returned' | 'damaged' | 'lost';

export type UnitCondition = 'good' | 'damaged' | 'lost' | 'maintenance';

export type ReturnCondition = 'good' | 'damaged' | 'lost';

export type PaymentType = 'dp' | 'settlement' | 'full' | 'penalty' | 'deposit_refund' | 'refund';

export type PaymentMethod = 'manual_transfer' | 'duitku_qris' | 'cash';

export type PaymentDirection = 'in' | 'out';

export type PaymentStatus = 'pending' | 'waiting_verification' | 'paid' | 'failed' | 'expired' | 'rejected';

/**
 * Bentuk umum status terserialisasi dari backend: nilai + label Indonesia + warna Badge.
 */
export interface EnumOption<T extends string = string> {
    value: T;
    label: string;
    color: StatusColor;
}
