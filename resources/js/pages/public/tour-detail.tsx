import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';

import { Icon } from '@/components/tripin/icon';
import { Breadcrumb } from '@/components/tripin/public';
import { Badge, Btn } from '@/components/tripin/ui';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { create as bookingCreate } from '@/routes/booking';

interface Facility {
    name: string;
    type: 'included' | 'excluded';
}

interface Itinerary {
    time: string;
    activity: string;
}

interface ScheduleOpt {
    id: number;
    trip_date: string;
    remaining: number;
    quota: number;
}

interface TourData {
    slug: string;
    name: string;
    category: string | null;
    description: string;
    pricing_type: 'open_trip' | 'private_trip';
    price: number;
    unit: string;
    min_pax: number;
    max_pax: number;
    duration_hours: number;
    meeting_point: string;
    meeting_point_url: string | null;
    images: string[];
    facilities: Facility[];
    itineraries: Itinerary[];
}

function Lightbox({ images, index, alt, onClose, onPrev, onNext }: { images: string[]; index: number; alt: string; onClose: () => void; onPrev: () => void; onNext: () => void }) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }

            if (e.key === 'ArrowLeft') {
                onPrev();
            }

            if (e.key === 'ArrowRight') {
                onNext();
            }
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose, onPrev, onNext]);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
            <button type="button" onClick={onClose} aria-label="Tutup" className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
                <Icon name="x" size={22} color="#fff" />
            </button>
            {images.length > 1 && (
                <>
                    <button type="button" onClick={(e) => {
 e.stopPropagation(); onPrev(); 
}} aria-label="Sebelumnya" className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 md:left-8">
                        <Icon name="chevronLeft" size={24} color="#fff" />
                    </button>
                    <button type="button" onClick={(e) => {
 e.stopPropagation(); onNext(); 
}} aria-label="Berikutnya" className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 md:right-8">
                        <Icon name="chevronRight" size={24} color="#fff" />
                    </button>
                </>
            )}
            <motion.img
                key={index}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                src={images[index]}
                alt={alt}
                className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />
            <span className="absolute bottom-6 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
                {index + 1} / {images.length}
            </span>
        </motion.div>
    );
}

function Gallery({ images, alt }: { images: string[]; alt: string }) {
    const [active, setActive] = useState(0);
    const [lightbox, setLightbox] = useState(false);

    if (images.length === 0) {
        return (
            <div className="flex aspect-[16/9] w-full items-center justify-center rounded-2xl bg-[var(--primary-faint)] text-[var(--primary)]">
                <Icon name="camera" size={40} color="var(--primary)" />
            </div>
        );
    }

    return (
        <div>
            <button type="button" onClick={() => setLightbox(true)} className="group relative block aspect-[16/9] w-full overflow-hidden rounded-2xl">
                <img src={images[active]} alt={alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                    <Icon name="search" size={14} color="#fff" />
                    Perbesar
                </span>
            </button>

            {images.length > 1 && (
                <div className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
                    {images.map((url, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => setActive(i)}
                            className={
                                'h-20 w-28 shrink-0 overflow-hidden rounded-xl transition ' +
                                (i === active ? 'ring-2 ring-[var(--primary)] ring-offset-2' : 'opacity-70 hover:opacity-100')
                            }
                        >
                            <img src={url} alt={`${alt} ${i + 1}`} className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {lightbox && (
                    <Lightbox
                        images={images}
                        index={active}
                        alt={alt}
                        onClose={() => setLightbox(false)}
                        onPrev={() => setActive((a) => (a - 1 + images.length) % images.length)}
                        onNext={() => setActive((a) => (a + 1) % images.length)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

export default function TourDetail({ tour, schedules }: { tour: TourData; schedules: ScheduleOpt[] }) {
    const tabs = ['Deskripsi', 'Rencana Perjalanan', 'Fasilitas'];
    const [tab, setTab] = useState('Deskripsi');
    const isOpen = tour.pricing_type === 'open_trip';
    const included = tour.facilities.filter((f) => f.type === 'included');
    const excluded = tour.facilities.filter((f) => f.type === 'excluded');

    return (
        <>
            <Head title={tour.name} />
            <div style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 56px 64px' }}>
                <Breadcrumb items={['Beranda', 'Tour', tour.name]} />
                <div style={{ marginTop: 18 }}>
                    <Gallery images={tour.images} alt={tour.name} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 40, marginTop: 34, alignItems: 'start' }}>
                    <div>
                        <div style={{ marginBottom: 26 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                                <Badge variant="primary">{isOpen ? 'Open Trip' : 'Private Trip'}</Badge>
                                {tour.category && <Badge variant="muted">{tour.category}</Badge>}
                            </div>
                            <h1 style={{ fontSize: 32, lineHeight: 1.2 }}>{tour.name}</h1>
                            <div style={{ display: 'flex', gap: 26, marginTop: 16, color: 'var(--muted)', fontSize: 14, flexWrap: 'wrap' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                                    <Icon name="clock" size={16} />
                                    {tour.duration_hours} jam
                                </span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                                    <Icon name="mapPin" size={16} />
                                    {tour.meeting_point}
                                    {tour.meeting_point_url && (
                                        <a href={tour.meeting_point_url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 4 }}>
                                            · Lihat Maps
                                        </a>
                                    )}
                                </span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                                    <Icon name="users" size={16} />
                                    {tour.min_pax}–{tour.max_pax} orang
                                </span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
                            {tabs.map((t) => (
                                <span
                                    key={t}
                                    onClick={() => setTab(t)}
                                    style={{ padding: '12px 18px', fontSize: 14.5, fontWeight: 500, cursor: 'pointer', marginBottom: -1, color: t === tab ? 'var(--primary)' : 'var(--muted)', borderBottom: `2px solid ${t === tab ? 'var(--primary)' : 'transparent'}` }}
                                >
                                    {t}
                                </span>
                            ))}
                        </div>

                        {tab === 'Deskripsi' && (
                            <p style={{ fontSize: 15, lineHeight: 1.8, color: '#334155', whiteSpace: 'pre-line' }}>{tour.description}</p>
                        )}

                        {tab === 'Rencana Perjalanan' && (
                            <div>
                                {tour.itineraries.length === 0 ? (
                                    <p className="muted">Rencana perjalanan belum tersedia.</p>
                                ) : (
                                    <div className="relative">
                                        <div className="absolute top-5 bottom-5 left-[23px] w-0.5 bg-[var(--border-strong)]" />
                                        <div className="flex flex-col gap-3">
                                            {tour.itineraries.map((it, i) => (
                                                <div key={i} className="relative flex items-center gap-4">
                                                    <div className="num relative z-10 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary-soft-text)] ring-4 ring-white">
                                                        {it.time}
                                                    </div>
                                                    <div className="flex-1 rounded-xl border border-[var(--border-strong)] bg-white px-4 py-3 text-[14.5px] font-medium text-[var(--text)] transition-all hover:border-[var(--primary-soft)] hover:shadow-[0_8px_20px_-14px_var(--primary-ring)]">
                                                        {it.activity}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {tab === 'Fasilitas' && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)', marginBottom: 12 }}>Termasuk</div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                                        {included.map((x) => (
                                            <div key={x.name} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                                                <Icon name="check" size={16} color="var(--success)" />
                                                {x.name}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 12 }}>Tidak Termasuk</div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                                        {excluded.map((x) => (
                                            <div key={x.name} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: 'var(--muted)' }}>
                                                <Icon name="x" size={16} color="#94a3b8" />
                                                {x.name}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {isOpen && (
                            <div className="tp-card" style={{ padding: 22, marginTop: 32 }}>
                                <h3 style={{ fontSize: 17, marginBottom: 4 }}>Jadwal keberangkatan terdekat</h3>
                                <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>Angka menunjukkan sisa kuota kursi.</p>
                                {schedules.length === 0 ? (
                                    <p className="muted" style={{ fontSize: 13.5 }}>Belum ada jadwal tersedia.</p>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                                        {schedules.map((s) => (
                                            <div key={s.id} style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border)', background: s.remaining === 0 ? '#f8fafc' : 'var(--primary-faint)' }}>
                                                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{formatTanggal(s.trip_date)}</div>
                                                <div className="num" style={{ fontSize: 12, color: s.remaining === 0 ? 'var(--muted)' : 'var(--primary-soft-text)' }}>
                                                    {s.remaining === 0 ? 'Penuh' : `${s.remaining} sisa`}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Booking card */}
                    <div className="tp-card" style={{ padding: 22, position: 'sticky', top: 90, width: 360 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                            <span className="num" style={{ fontSize: 28, fontWeight: 600, color: 'var(--primary)' }}>
                                {formatRupiah(tour.price)}
                            </span>
                            <span className="muted" style={{ fontSize: 13 }}>{tour.unit}</span>
                        </div>
                        <hr className="tp-divider" style={{ margin: '18px 0' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: 'var(--muted)', marginBottom: 18 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                <Icon name="users" size={15} color="var(--primary)" />
                                {tour.min_pax}–{tour.max_pax} peserta
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                <Icon name="calendarCheck" size={15} color="var(--primary)" />
                                {isOpen ? `${schedules.length} jadwal tersedia` : 'Pilih tanggal bebas'}
                            </span>
                        </div>
                        <Btn variant="primary" size="lg" block icon="calendarCheck" href={bookingCreate(tour.slug).url}>
                            Booking Sekarang
                        </Btn>
                        <p className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 12 }}>Bisa bayar DP dulu · Konfirmasi cepat</p>
                    </div>
                </div>
            </div>
        </>
    );
}
