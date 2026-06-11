import { Link, usePage } from '@inertiajs/react';

import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const TripinMark = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="2.8" />
        <path d="M12 2.4v1.1" />
        <path d="m6.3 5.6.8.8" />
        <path d="m17.7 5.6-.8.8" />
        <path d="M3.4 9.3h1.1" />
        <path d="M19.5 9.3h1.1" />
        <path d="M3 16.4c1.2.9 2.4.9 3.6 0s2.4-.9 3.6 0 2.4.9 3.6 0 2.4-.9 3.6 0" />
        <path d="M3 20c1.2.9 2.4.9 3.6 0s2.4-.9 3.6 0 2.4.9 3.6 0 2.4-.9 3.6 0" />
    </svg>
);

function useBrand(): { name: string; logo: string | null } {
    const brand = usePage().props.brand as { name?: string; logo?: string | null } | undefined;

    return { name: brand?.name || 'Tripin', logo: brand?.logo ?? null };
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    const { name, logo } = useBrand();

    return (
        <div className="tp grid min-h-svh lg:grid-cols-2" style={{ '--color-primary': '#0fb07c', '--color-primary-foreground': '#ffffff', '--color-ring': '#0fb07c' } as React.CSSProperties}>
            {/* Left — branded hero (desktop) */}
            <div className="relative hidden overflow-hidden bg-[var(--deep)] lg:block">
                <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1400&auto=format&fit=crop"
                    alt=""
                    aria-hidden
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, rgba(8,30,26,.88) 0%, rgba(8,30,26,.55) 55%, rgba(11,59,51,.45) 100%)' }} />
                <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(15,176,124,.4), transparent 70%)' }} />

                <div className="relative flex h-full flex-col justify-between p-12">
                    <Link href={home()} className="flex items-center gap-2.5">
                        {logo ? (
                            <img src={logo} alt={name} className="h-9 w-auto object-contain brightness-0 invert" />
                        ) : (
                            <>
                                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--primary)]">
                                    <TripinMark />
                                </span>
                                <span className="text-[21px] font-bold tracking-tight text-white">{name}</span>
                            </>
                        )}
                    </Link>

                    <div>
                        <h2 className="max-w-md text-3xl leading-tight font-bold text-white">Jelajahi pulau tropis Indonesia tanpa ribet.</h2>
                        <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#A7F3D0]">Buat akun untuk kelola booking, simpan trip favorit, dan lacak status pembayaran dengan mudah.</p>
                    </div>
                </div>
            </div>

            {/* Right — form */}
            <div className="flex items-center justify-center bg-[#FAFAFA] p-6 md:p-10">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <Link href={home()} className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
                        <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--primary)] shadow-[0_4px_12px_-4px_var(--primary-ring)]">
                            <TripinMark />
                        </span>
                        <span className="text-[20px] font-bold tracking-tight text-[var(--text)]">{name}</span>
                    </Link>

                    <div className="rounded-3xl border border-[var(--border-strong)] bg-white p-8 shadow-[0_24px_50px_-30px_rgba(16,40,34,.25)] md:p-10">
                        <div className="mb-7">
                            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">{title}</h1>
                            {description && <p className="mt-1.5 text-sm text-[var(--muted)]">{description}</p>}
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
