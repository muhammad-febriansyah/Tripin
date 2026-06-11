import { Head } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';

interface Faq {
    id: number;
    question: string;
    answer: string;
}

function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
    return (
        <div
            className={
                'overflow-hidden rounded-2xl border bg-white transition-colors ' +
                (open ? 'border-[var(--primary-soft)] shadow-[0_16px_36px_-24px_var(--primary-ring)]' : 'border-[var(--border-strong)]')
            }
        >
            <button type="button" onClick={onToggle} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                <span className="text-[15.5px] font-semibold text-[var(--text)]">{faq.question}</span>
                <span
                    className={
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ' +
                        (open ? 'rotate-180 bg-[var(--primary)] text-white' : 'bg-[var(--primary-faint)] text-[var(--primary)]')
                    }
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </span>
            </button>
            <div className={'grid transition-all duration-300 ' + (open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                <div className="overflow-hidden">
                    <div className="px-5 pb-5 text-[14.5px] leading-relaxed whitespace-pre-line text-[var(--muted)]">{faq.answer}</div>
                </div>
            </div>
        </div>
    );
}

export default function FaqPage({ faqs }: { faqs: Faq[] }) {
    const [openId, setOpenId] = React.useState<number | null>(faqs[0]?.id ?? null);

    return (
        <>
            <Head title="FAQ — Pertanyaan Umum" />

            <PageHeader
                align="center"
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'FAQ' }]}
                eyebrow="Pusat Bantuan"
                title="Pertanyaan Umum"
                subtitle="Hal-hal yang sering ditanyakan sebelum berangkat bareng Tripin."
                image="https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=1600&auto=format&fit=crop"
            />

            <section className="bg-[#FAFAFA] py-14">
                <div className="mx-auto flex max-w-3xl flex-col gap-3 px-6">
                    {faqs.length === 0 ? (
                        <p className="text-center text-[var(--muted)]">Belum ada FAQ.</p>
                    ) : (
                        faqs.map((f) => <FaqItem key={f.id} faq={f} open={openId === f.id} onToggle={() => setOpenId((cur) => (cur === f.id ? null : f.id))} />)
                    )}

                    <div className="mt-6 overflow-hidden rounded-3xl bg-[var(--deep)] p-8 text-center">
                        <div className="text-lg font-bold text-white">Masih ada pertanyaan?</div>
                        <p className="mx-auto mt-2 max-w-md text-sm text-[#A7F3D0]">Tim kami siap bantu kapan saja lewat WhatsApp.</p>
                        <a
                            href="https://wa.me/6281234567890"
                            target="_blank"
                            rel="noreferrer"
                            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[var(--primary-soft-text)] transition-transform hover:-translate-y-0.5"
                        >
                            <Icon name="messageCircle" size={18} color="var(--primary-soft-text)" />
                            Hubungi via WhatsApp
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}
