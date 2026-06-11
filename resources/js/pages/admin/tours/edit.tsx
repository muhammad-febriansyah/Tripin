import { Head } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { TourForm } from '@/pages/admin/tours/components/tour-form';
import type { FacilityRow, ItineraryRow, TourFormData } from '@/pages/admin/tours/components/tour-form';
import { TourImages  } from '@/pages/admin/tours/components/tour-images';
import type {TourImageItem} from '@/pages/admin/tours/components/tour-images';
import { index, update } from '@/routes/admin/tours';

interface Category {
    id: number;
    name: string;
}

interface TourData {
    id: number;
    tour_category_id: number;
    name: string;
    description: string;
    pricing_type: 'open_trip' | 'private_trip';
    price_per_pax: number | null;
    price_private: number | null;
    min_pax: number;
    max_pax: number;
    duration_hours: number;
    meeting_point: string;
    meeting_point_url: string | null;
    is_active: boolean;
    facilities: FacilityRow[];
    itineraries: ItineraryRow[];
}

export default function TourEdit({ tour, categories, images }: { tour: TourData; categories: Category[]; images: TourImageItem[] }) {
    const initial: TourFormData = {
        tour_category_id: String(tour.tour_category_id),
        name: tour.name,
        description: tour.description,
        pricing_type: tour.pricing_type,
        price_per_pax: tour.price_per_pax != null ? String(tour.price_per_pax) : '',
        price_private: tour.price_private != null ? String(tour.price_private) : '',
        min_pax: String(tour.min_pax),
        max_pax: String(tour.max_pax),
        duration_hours: String(tour.duration_hours),
        meeting_point: tour.meeting_point,
        meeting_point_url: tour.meeting_point_url ?? '',
        is_active: tour.is_active,
        facilities: tour.facilities,
        itineraries: tour.itineraries,
    };

    return (
        <>
            <Head title="Edit Tour" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Tour', href: index().url },
                    { title: 'Edit' },
                ]}
                title="Edit Tour"
                description={`Perbarui paket "${tour.name}".`}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <TourForm
                    categories={categories}
                    initial={initial}
                    submitLabel="Simpan Perubahan"
                    cancelHref={index().url}
                    onSubmit={(form) => form.put(update(tour.id).url)}
                />
                <TourImages tourId={tour.id} images={images} />
            </div>
        </>
    );
}
