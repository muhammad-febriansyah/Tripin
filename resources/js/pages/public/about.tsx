import { Head, Link } from '@inertiajs/react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';
import { Timeline } from '@/components/ui/timeline';

interface Stat {
    icon: string;
    label: string;
    value: string;
}
interface Value {
    icon: string;
    title: string;
    description: string;
}
interface Member {
    name: string;
    role: string;
    photo_url: string | null;
    bio: string;
}
interface Milestone {
    year: string;
    title: string;
    description: string;
}
interface About {
    hero_title: string;
    hero_subtitle: string | null;
    hero_image_url: string | null;
    story: string | null;
    vision: string | null;
    mission: string | null;
    stats: Stat[];
    values: Value[];
    team: Member[];
    milestones: Milestone[];
    cta_title: string | null;
    cta_subtitle: string | null;
}

const CHIP = 'flex items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[#34D399] text-white shadow-[0_8px_18px_-6px_var(--primary-ring)]';
const CARD = 'rounded-2xl border border-[var(--border-strong)] bg-white shadow-[0_1px_2px_rgba(16,40,34,.04),0_16px_36px_-24px_rgba(16,40,34,.22)]';

function Eyebrow({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-faint)] px-3 py-1 text-xs font-bold tracking-wide text-[var(--primary-soft-text)] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
            {children}
        </span>
    );
}

function Story({ about }: { about: About }) {
    if (!about.story && !about.hero_image_url) {
        return null;
    }

    return (
        <section className="bg-white py-20">
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
                <div>
                    <Eyebrow>Cerita Kami</Eyebrow>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text)] md:text-[34px]">{about.hero_title}</h2>
                    {about.story && <div className="tp-prose mt-5" dangerouslySetInnerHTML={{ __html: about.story }} />}
                </div>
                {about.hero_image_url && (
                    <div className="relative">
                        <div className="absolute -top-4 -left-4 h-24 w-24 rounded-2xl bg-[var(--primary-faint)]" />
                        <div className="relative overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(11,59,51,.45)]">
                            <img src={about.hero_image_url} alt={about.hero_title} className="h-full max-h-[460px] w-full object-cover" loading="lazy" />
                        </div>
                        <div className="absolute -right-4 -bottom-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_18px_40px_-18px_rgba(16,40,34,.4)]">
                            <span className={cnSize(CHIP, 'h-11 w-11')}>
                                <Icon name="star" size={20} color="#fff" fill="#fff" />
                            </span>
                            <div>
                                <div className="text-lg font-bold text-[var(--text)]">4,9/5</div>
                                <div className="text-xs text-[var(--muted)]">18.500+ traveler</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

function Stats({ stats }: { stats: Stat[] }) {
    if (stats.length === 0) {
        return null;
    }

    return (
        <section className="bg-white pb-8">
            <div className="mx-auto max-w-6xl px-6">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--border)] shadow-[0_24px_50px_-30px_rgba(16,40,34,.3)] md:grid-cols-3 lg:grid-cols-6">
                    {stats.map((s) => (
                        <div key={s.label} className="flex flex-col items-center bg-white px-4 py-8 text-center">
                            <span className={cnSize(CHIP, 'h-12 w-12')}>
                                <Icon name={s.icon} size={22} color="#fff" />
                            </span>
                            <div className="mt-3 text-2xl font-bold text-[var(--text)]">{s.value}</div>
                            <div className="mt-0.5 text-xs text-[var(--muted)]">{s.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function VisionMission({ about }: { about: About }) {
    if (!about.vision && !about.mission) {
        return null;
    }

    return (
        <section className="bg-white py-20">
            <div className="mx-auto grid max-w-6xl items-start gap-6 px-6 md:grid-cols-2">
                {about.vision && (
                    <div className={cn(CARD, 'relative overflow-hidden p-8')}>
                        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[var(--primary-faint)]" />
                        <span className={cnSize(CHIP, 'relative h-12 w-12')}>
                            <Icon name="eye" size={24} color="#fff" />
                        </span>
                        <h3 className="relative mt-5 text-xl font-bold text-[var(--text)]">Visi</h3>
                        <p className="relative mt-3 leading-relaxed text-[var(--muted)]">{about.vision}</p>
                    </div>
                )}
                {about.mission && (
                    <div className="relative overflow-hidden rounded-2xl bg-[var(--deep)] p-8 text-white shadow-[0_24px_50px_-28px_rgba(11,59,51,.6)]">
                        <div className="pointer-events-none absolute -top-12 -right-8 h-40 w-40 rounded-full" style={{ background: 'radial-gradient(circle, rgba(15,176,124,.4), transparent 70%)' }} />
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                            <Icon name="compass" size={24} color="#fff" />
                        </span>
                        <h3 className="relative mt-5 text-xl font-bold">Misi</h3>
                        <div className="tp-prose tp-prose-invert relative mt-3" dangerouslySetInnerHTML={{ __html: about.mission ?? '' }} />
                    </div>
                )}
            </div>
        </section>
    );
}

function Values({ values }: { values: Value[] }) {
    if (values.length === 0) {
        return null;
    }

    return (
        <section className="bg-[#FAFAFA] py-20">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mx-auto max-w-xl text-center">
                    <Eyebrow>Nilai Kami</Eyebrow>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text)] md:text-[34px]">Prinsip yang kami pegang</h2>
                </div>
                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {values.map((v) => (
                        <div key={v.title} className={cn(CARD, 'group relative overflow-hidden p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_28px_50px_-26px_var(--primary-ring)]')}>
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 scale-x-0 bg-gradient-to-r from-[var(--primary)] to-[#34D399] transition-transform duration-300 group-hover:scale-x-100" />
                            <span className={cnSize(CHIP, 'h-12 w-12')}>
                                <Icon name={v.icon} size={24} color="#fff" />
                            </span>
                            <h3 className="mt-5 text-lg font-semibold text-[var(--text)]">{v.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{v.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Team({ team }: { team: Member[] }) {
    if (team.length === 0) {
        return null;
    }

    return (
        <section className="bg-white py-20">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mx-auto max-w-xl text-center">
                    <Eyebrow>Tim Kami</Eyebrow>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text)] md:text-[34px]">Orang-orang di balik Tripin</h2>
                </div>
                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {team.map((m) => (
                        <div key={m.name} className={cn(CARD, 'group overflow-hidden')}>
                            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[var(--primary-faint)] to-[#d8f3e7]">
                                {m.photo_url ? (
                                    <img src={m.photo_url} alt={m.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center">
                                        <Icon name="user" size={52} color="var(--primary)" />
                                    </div>
                                )}
                                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--primary-soft-text)] backdrop-blur">{m.role}</span>
                            </div>
                            <div className="p-5">
                                <div className="text-base font-semibold text-[var(--text)]">{m.name}</div>
                                {m.bio && <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{m.bio}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Milestones({ milestones }: { milestones: Milestone[] }) {
    if (milestones.length === 0) {
        return null;
    }

    const data = milestones.map((m) => ({
        title: m.year,
        content: (
            <div className={cn(CARD, 'p-6')}>
                <h4 className="text-xl font-bold text-[var(--text)]">{m.title}</h4>
                <p className="mt-2 leading-relaxed text-[var(--muted)]">{m.description}</p>
            </div>
        ),
    }));

    return (
        <section className="bg-[#FAFAFA] pt-16 pb-4">
            <div className="mx-auto max-w-6xl px-6 text-center">
                <Eyebrow>Perjalanan Kami</Eyebrow>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text)] md:text-[34px]">Dari satu perahu sewaan</h2>
            </div>
            <Timeline data={data} />
        </section>
    );
}

function Cta({ about }: { about: About }) {
    if (!about.cta_title) {
        return null;
    }

    return (
        <section className="bg-[#FAFAFA] pb-20">
            <div className="mx-auto max-w-6xl px-6">
                <div className="relative overflow-hidden rounded-[28px] bg-[var(--deep)] px-8 py-16 text-center md:px-16">
                    <div className="pointer-events-none absolute -top-20 left-1/2 h-56 w-[480px] -translate-x-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(15,176,124,.35), transparent 70%)' }} />
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.05]"
                        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)', backgroundSize: '26px 26px' }}
                    />
                    <div className="relative">
                        <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{about.cta_title}</h2>
                        {about.cta_subtitle && <p className="mx-auto mt-4 max-w-xl text-[#A7F3D0]">{about.cta_subtitle}</p>}
                        <Link
                            href="/tour"
                            className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-bold text-[var(--primary-soft-text)] shadow-[0_18px_40px_-16px_rgba(0,0,0,.5)] transition-transform hover:-translate-y-0.5"
                        >
                            Jelajahi Trip
                            <Icon name="arrowRight" size={18} color="var(--primary-soft-text)" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

function cn(...parts: string[]): string {
    return parts.filter(Boolean).join(' ');
}
function cnSize(base: string, size: string): string {
    return `${base} ${size}`;
}

export default function AboutPage({ about }: { about: About }) {
    return (
        <>
            <Head title="Tentang Kami" />
            <PageHeader
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Tentang Kami' }]}
                eyebrow="Profil"
                title="Tentang Kami"
                subtitle={about.hero_subtitle}
                image={about.hero_image_url ?? 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop'}
            />
            <Story about={about} />
            <Stats stats={about.stats} />
            <VisionMission about={about} />
            <Values values={about.values} />
            <Team team={about.team} />
            <Milestones milestones={about.milestones} />
            <Cta about={about} />
        </>
    );
}
