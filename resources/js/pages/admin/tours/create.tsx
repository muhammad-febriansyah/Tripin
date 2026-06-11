import { Head } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { TourForm  } from '@/pages/admin/tours/components/tour-form';
import type {TourFormData} from '@/pages/admin/tours/components/tour-form';
import { index, store } from '@/routes/admin/tours';

interface Category {
    id: number;
    name: string;
}

const initial: TourFormData = {
    tour_category_id: '',
    name: '',
    description: '',
    pricing_type: 'open_trip',
    price_per_pax: '',
    price_private: '',
    min_pax: '1',
    max_pax: '20',
    duration_hours: '8',
    meeting_point: '',
    meeting_point_url: '',
    is_active: true,
    facilities: [],
    itineraries: [],
};

export default function TourCreate({ categories }: { categories: Category[] }) {
    return (
        <>
            <Head title="Tambah Tour" />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Tour', href: index().url },
                    { title: 'Tambah' },
                ]}
                title="Tambah Tour"
                description="Buat paket tour baru beserta fasilitas dan itinerary."
            />

            <TourForm
                categories={categories}
                initial={initial}
                submitLabel="Simpan Tour"
                cancelHref={index().url}
                onSubmit={(form) => form.post(store().url)}
            />
        </>
    );
}
