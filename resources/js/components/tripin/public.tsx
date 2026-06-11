import { Link } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from './icon';
import { Badge, Btn, Img } from './ui';

export interface Tour {
    name: string;
    cat: string;
    seats?: number | null;
    dur: string;
    point: string;
    price: string;
    unit?: string;
    full?: boolean;
    rating?: string;
    href?: string;
    cover?: string | null;
}

// Key component — tour card
export function TourCard({ name, cat, seats, dur, point, price, unit = '/orang', full, rating = '4.9', href = '/tour/1', cover, w }: Tour & { w?: number | string }) {
    const card = (
        <div className={'tp-card' + (full ? '' : ' tp-card--hover')} style={{ width: w, overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: full ? 'default' : 'pointer', height: '100%' }}>
            <div style={{ position: 'relative' }}>
                <Img src={cover} alt={name} label="FOTO PANTAI 16:10" ratio="16/10" />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,59,51,0) 55%, rgba(11,59,51,.45))' }} />
                <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 7 }}>
                    <span style={{ background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(4px)', color: 'var(--primary-soft-text)', fontSize: 11.5, fontWeight: 600, padding: '4px 11px', borderRadius: 999 }}>{cat}</span>
                </div>
                {seats != null && (
                    <div style={{ position: 'absolute', top: 12, right: 12 }}>
                        <Badge variant="amber" icon="users">
                            Sisa {seats} kursi
                        </Badge>
                    </div>
                )}
                {!full && (
                    <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'inline-flex', alignItems: 'center', gap: 5, color: '#fff', fontSize: 12.5, fontWeight: 600 }}>
                        <Icon name="star" size={13} fill="#F6B23C" color="#F6B23C" />
                        {rating}
                    </div>
                )}
                {full && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(11,59,51,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ background: '#fff', color: 'var(--text)', fontSize: 13, fontWeight: 600, padding: '6px 16px', borderRadius: 999 }}>Penuh</span>
                    </div>
                )}
            </div>
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                <div style={{ fontSize: 16.5, fontWeight: 600, lineHeight: 1.32, letterSpacing: '-.01em' }}>{name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--muted)', fontSize: 12.5 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Icon name="clock" size={14} />
                        {dur}
                    </span>
                    <span style={{ width: 3, height: 3, borderRadius: 2, background: '#cbd5cf' }} />
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                        <Icon name="mapPin" size={14} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{point}</span>
                    </span>
                </div>
                <hr className="tp-divider" />
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
                    <div>
                        <div className="muted" style={{ fontSize: 11.5 }}>mulai</div>
                        <div style={{ color: 'var(--primary-soft-text)', fontWeight: 700, fontSize: 18 }} className="num">
                            Rp {price}
                            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>{unit}</span>
                        </div>
                    </div>
                    <span className="tp-btn tp-btn--primary tp-btn--sm" style={{ paddingRight: 10 }}>
                        Lihat
                        <Icon name="arrowRight" size={15} />
                    </span>
                </div>
            </div>
        </div>
    );

    if (full) {
        return card;
    }

    return (
        <Link href={href} style={{ color: 'inherit', display: 'block', height: '100%' }}>
            {card}
        </Link>
    );
}

export function CTAStrip() {
    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}>
            <div style={{ background: 'var(--deep)', borderRadius: 26, padding: '52px 56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: -100, right: 80, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.3), transparent 70%)' }} />
                <div style={{ position: 'absolute', bottom: -140, left: -40, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,178,60,.16), transparent 70%)' }} />
                <div style={{ position: 'relative' }}>
                    <div style={{ fontSize: 30, fontWeight: 700, color: '#fff', letterSpacing: '-.02em' }}>Siap berangkat?</div>
                    <div style={{ fontSize: 15.5, color: 'rgba(255,255,255,.78)', marginTop: 6 }}>Pesan trip impianmu sekarang, kuota terbatas setiap minggu.</div>
                </div>
                <Btn variant="white" size="lg" icon="calendarCheck" href="/tour" style={{ position: 'relative' }}>
                    Booking Sekarang
                </Btn>
            </div>
        </div>
    );
}

export function SecHead({ kicker, title, sub, center }: { kicker?: string; title: string; sub?: string; center?: boolean }) {
    return (
        <div style={{ textAlign: center ? 'center' : 'left', marginBottom: 28 }}>
            {kicker && (
                <div className="tp-eyebrow" style={{ marginBottom: 10 }}>
                    {kicker}
                </div>
            )}
            <h2 style={{ fontSize: 32 }}>{title}</h2>
            {sub && <p className="muted" style={{ fontSize: 15.5, marginTop: 10, maxWidth: center ? 560 : 'none', marginInline: center ? 'auto' : 0, lineHeight: 1.6 }}>{sub}</p>}
        </div>
    );
}

export function Breadcrumb({ items }: { items: string[] }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
            {items.map((it, i) => (
                <React.Fragment key={i}>
                    {i > 0 && <Icon name="chevronRight" size={13} color="#cbd5e1" />}
                    <span style={{ color: i === items.length - 1 ? 'var(--text)' : 'var(--muted)', fontWeight: i === items.length - 1 ? 500 : 400 }}>{it}</span>
                </React.Fragment>
            ))}
        </div>
    );
}
