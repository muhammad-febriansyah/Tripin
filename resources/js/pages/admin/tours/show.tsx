import { Head } from '@inertiajs/react';

import { AdminPageHeader } from '@/components/admin-page-header';
import { Icon } from '@/components/tripin/icon';
import { Badge, Btn, Img } from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { edit, index } from '@/routes/admin/tours';

interface Facility {
    name: string;
    type: 'included' | 'excluded';
    type_label: string;
}

interface Itinerary {
    time: string;
    activity: string;
}

interface TourImage {
    id: number;
    url: string;
    is_cover: boolean;
}

interface Schedule {
    id: number;
    trip_date: string;
    quota: number;
    booked_pax: number;
    status: string;
    status_label: string;
}

interface TourDetail {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    category: { id: number; name: string } | null;
    pricing_type: 'open_trip' | 'private_trip';
    pricing_type_label: string;
    price_per_pax: number | null;
    price_private: number | null;
    min_pax: number;
    max_pax: number;
    duration_hours: number;
    meeting_point: string | null;
    meeting_point_url: string | null;
    is_active: boolean;
    created_at: string;
    schedules_count: number;
    facilities: Facility[];
    itineraries: Itinerary[];
    images: TourImage[];
    schedules: Schedule[];
}

const SCHEDULE_BADGE: Record<string, string> = {
    open: 'success',
    full: 'amber',
    closed: 'muted',
    done: 'navy',
    cancelled: 'danger',
};

function StatItem({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    flex: '0 0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary-soft-text)',
                }}
            >
                <Icon name={icon} size={19} />
            </div>
            <div style={{ minWidth: 0 }}>
                <div className="muted" style={{ fontSize: 11.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                    {label}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{children}</div>
            </div>
        </div>
    );
}

function SectionTitle({ icon, children }: { icon: string; children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 16 }}>
            <Icon name={icon} size={18} color="var(--primary)" />
            <span style={{ fontSize: 15.5, fontWeight: 700 }}>{children}</span>
        </div>
    );
}

export default function TourShow({ tour }: { tour: TourDetail }) {
    const cover = tour.images.find((i) => i.is_cover) ?? tour.images[0] ?? null;
    const gallery = tour.images.filter((i) => i.id !== cover?.id);
    const included = tour.facilities.filter((f) => f.type === 'included');
    const excluded = tour.facilities.filter((f) => f.type === 'excluded');
    const price = tour.pricing_type === 'open_trip' ? tour.price_per_pax : tour.price_private;

    return (
        <>
            <Head title={tour.name} />

            <AdminPageHeader
                breadcrumbs={[
                    { title: 'Dashboard', href: '/admin/dashboard' },
                    { title: 'Tour', href: index().url },
                    { title: tour.name },
                ]}
                title={tour.name}
                description={tour.category ? `Kategori: ${tour.category.name}` : 'Tanpa kategori'}
                action={
                    <div style={{ display: 'flex', gap: 10 }}>
                        <Btn variant="outline" icon="arrowLeft" href={index().url}>
                            Kembali
                        </Btn>
                        <Btn variant="primary" icon="pencil" href={edit(tour.id).url}>
                            Edit Tour
                        </Btn>
                    </div>
                }
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 20, alignItems: 'start' }}>
                {/* ── Kolom kiri ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
                    {/* Galeri */}
                    <div className="tp-card" style={{ padding: 16 }}>
                        <Img src={cover?.url} ratio="16 / 9" radius={12} label="Belum ada gambar" />
                        {gallery.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 10 }}>
                                {gallery.map((img) => (
                                    <Img key={img.id} src={img.url} ratio="1 / 1" radius={10} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Deskripsi */}
                    <div className="tp-card" style={{ padding: 24 }}>
                        <SectionTitle icon="fileText">Deskripsi</SectionTitle>
                        {tour.description ? (
                            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--text)', whiteSpace: 'pre-line', margin: 0 }}>{tour.description}</p>
                        ) : (
                            <span className="muted">Belum ada deskripsi.</span>
                        )}
                    </div>

                    {/* Fasilitas */}
                    <div className="tp-card" style={{ padding: 24 }}>
                        <SectionTitle icon="badgeCheck">Fasilitas</SectionTitle>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary-soft-text)', marginBottom: 10 }}>Termasuk</div>
                                {included.length > 0 ? (
                                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
                                        {included.map((f, i) => (
                                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
                                                <Icon name="circleCheck" size={16} color="var(--primary)" />
                                                {f.name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <span className="muted" style={{ fontSize: 13 }}>-</span>
                                )}
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', marginBottom: 10 }}>Tidak Termasuk</div>
                                {excluded.length > 0 ? (
                                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
                                        {excluded.map((f, i) => (
                                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: 'var(--muted)' }}>
                                                <Icon name="xCircle" size={16} color="var(--muted)" />
                                                {f.name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <span className="muted" style={{ fontSize: 13 }}>-</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Itinerary */}
                    <div className="tp-card" style={{ padding: 24 }}>
                        <SectionTitle icon="clock">Itinerary</SectionTitle>
                        {tour.itineraries.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {tour.itineraries.map((it, i) => (
                                    <div key={i} style={{ display: 'flex', gap: 14 }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: '0 0 auto' }}>
                                            <span style={{ width: 11, height: 11, borderRadius: 6, background: 'var(--primary)', marginTop: 4 }} />
                                            {i < tour.itineraries.length - 1 && <span style={{ flex: 1, width: 2, background: 'var(--border)', margin: '4px 0' }} />}
                                        </div>
                                        <div style={{ paddingBottom: i < tour.itineraries.length - 1 ? 18 : 0 }}>
                                            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary-soft-text)' }}>{it.time}</div>
                                            <div style={{ fontSize: 14, marginTop: 2 }}>{it.activity}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <span className="muted">Belum ada itinerary.</span>
                        )}
                    </div>
                </div>

                {/* ── Kolom kanan ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Ringkasan */}
                    <div className="tp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            {tour.pricing_type === 'open_trip' ? (
                                <Badge variant="primarysoft">{tour.pricing_type_label}</Badge>
                            ) : (
                                <Badge variant="navy">{tour.pricing_type_label}</Badge>
                            )}
                            {tour.is_active ? (
                                <Badge variant="success" dot>
                                    Aktif
                                </Badge>
                            ) : (
                                <Badge variant="muted" dot>
                                    Nonaktif
                                </Badge>
                            )}
                        </div>

                        <div>
                            <div className="muted" style={{ fontSize: 11.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em' }}>Harga</div>
                            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary-soft-text)', marginTop: 4 }}>
                                {formatRupiah(price)}
                                {tour.pricing_type === 'open_trip' && <span className="muted" style={{ fontSize: 14, fontWeight: 500 }}> /pax</span>}
                            </div>
                        </div>

                        <hr className="tp-divider" />

                        <StatItem icon="users" label="Kapasitas">
                            {tour.min_pax}&ndash;{tour.max_pax} pax
                        </StatItem>
                        <StatItem icon="clock" label="Durasi">
                            {tour.duration_hours} jam
                        </StatItem>
                        <StatItem icon="mapPin" label="Titik Kumpul">
                            {tour.meeting_point_url ? (
                                <a href={tour.meeting_point_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                                    {tour.meeting_point ?? 'Lihat peta'}
                                </a>
                            ) : (
                                (tour.meeting_point ?? '-')
                            )}
                        </StatItem>
                        <StatItem icon="calendarDays" label="Dibuat">
                            {formatTanggal(tour.created_at)}
                        </StatItem>
                    </div>

                    {/* Jadwal mendatang */}
                    <div className="tp-card" style={{ padding: 24 }}>
                        <SectionTitle icon="calendarDays">Jadwal Mendatang</SectionTitle>
                        {tour.schedules.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {tour.schedules.map((s) => (
                                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px', borderRadius: 10, background: 'var(--bg)' }}>
                                        <div>
                                            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{formatTanggal(s.trip_date)}</div>
                                            <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                                                {s.booked_pax}/{s.quota} pax terisi
                                            </div>
                                        </div>
                                        <Badge variant={SCHEDULE_BADGE[s.status] ?? 'muted'}>{s.status_label}</Badge>
                                    </div>
                                ))}
                                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                                    Total {tour.schedules_count} jadwal terdaftar.
                                </div>
                            </div>
                        ) : (
                            <span className="muted">Belum ada jadwal mendatang.</span>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
