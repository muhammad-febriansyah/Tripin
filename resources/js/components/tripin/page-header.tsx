import { Link } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from './icon';

interface Crumb {
    label: string;
    href?: string;
}

interface PageHeaderProps {
    title: string;
    subtitle?: string | null;
    breadcrumb?: Crumb[];
    eyebrow?: string;
    /** Background image URL. Defaults to a tropical beach. */
    image?: string;
    align?: 'left' | 'center';
    children?: React.ReactNode;
}

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?q=80&w=1600&auto=format&fit=crop';

export function PageHeader({ title, subtitle, breadcrumb = [], eyebrow, image = DEFAULT_IMAGE, align = 'left', children }: PageHeaderProps) {
    const centered = align === 'center';

    return (
        <section className="relative overflow-hidden bg-[var(--deep)] pt-32 pb-16 md:pt-36 md:pb-20">
            {/* Background photo */}
            <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" loading="eager" />
            {/* Brand green overlay keeps text readable + on-brand */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(110deg, rgba(8,30,26,.95) 0%, rgba(8,30,26,.86) 42%, rgba(11,59,51,.62) 100%)' }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,30,26,.75) 0%, rgba(8,30,26,0) 45%)' }} />
            {/* Glow + dot texture */}
            <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(15,176,124,.45), transparent 70%)' }} />
            <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)', backgroundSize: '30px 30px' }} />

            <div className={'relative mx-auto max-w-6xl px-6 ' + (centered ? 'text-center' : '')}>
                {breadcrumb.length > 0 && (
                    <nav className={'flex items-center gap-2 text-sm ' + (centered ? 'justify-center' : '')}>
                        {breadcrumb.map((c, i) => (
                            <React.Fragment key={c.label}>
                                {i > 0 && <Icon name="chevronRight" size={14} color="rgba(255,255,255,.4)" />}
                                {c.href ? (
                                    <Link href={c.href} className="text-white/70! transition-colors hover:text-white!">
                                        {c.label}
                                    </Link>
                                ) : (
                                    <span className="font-medium text-white">{c.label}</span>
                                )}
                            </React.Fragment>
                        ))}
                    </nav>
                )}

                {eyebrow && (
                    <span className={'mt-5 inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-bold tracking-wide text-[#A7F3D0] uppercase backdrop-blur ' + (centered ? '' : '')}>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
                        {eyebrow}
                    </span>
                )}

                <h1 className={'mt-5 text-3xl font-bold tracking-tight text-white md:text-[46px] md:leading-[1.06] ' + (centered ? 'mx-auto max-w-2xl' : '')}>{title}</h1>
                {subtitle && <p className={'mt-4 text-base leading-relaxed text-[#A7F3D0] md:text-lg ' + (centered ? 'mx-auto max-w-xl' : 'max-w-xl')}>{subtitle}</p>}

                {children && <div className={'mt-6 ' + (centered ? 'flex justify-center' : '')}>{children}</div>}
            </div>
        </section>
    );
}
