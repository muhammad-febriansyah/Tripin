import { Head, useForm } from '@inertiajs/react';

import { Icon } from '@/components/tripin/icon';
import { PageHeader } from '@/components/tripin/page-header';
import { Btn, Field, Input } from '@/components/tripin/ui';
import { submit as checkSubmit } from '@/routes/booking/check';

export default function CekBooking() {
    const form = useForm({ code: '', phone: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(checkSubmit().url);
    };

    return (
        <>
            <Head title="Cek Booking" />

            <PageHeader
                align="center"
                breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Cek Booking' }]}
                eyebrow="Lacak Pesanan"
                title="Cek Status Booking"
                subtitle="Lacak status pembayaran dan keberangkatan trip-mu tanpa perlu login."
                image="https://images.unsplash.com/photo-1544550581-5f7ceaf7f992?q=80&w=1600&auto=format&fit=crop"
            />

            <section className="bg-[#FAFAFA] py-14">
                <div className="mx-auto max-w-lg px-6">
                    <div className="rounded-3xl border border-[var(--border-strong)] bg-white p-8 shadow-[0_24px_50px_-30px_rgba(16,40,34,.25)] md:p-10">
                        <div className="text-center">
                            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[#34D399] text-white shadow-[0_8px_18px_-6px_var(--primary-ring)]">
                                <Icon name="search" size={26} color="#fff" />
                            </span>
                            <h2 className="mt-4 text-xl font-bold text-[var(--text)]">Masukkan detail booking</h2>
                            <p className="mt-1.5 text-sm text-[var(--muted)]">Pakai kode booking & nomor HP saat memesan.</p>
                        </div>

                        <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
                            <Field label="Kode Booking" required error={form.errors.code}>
                                <Input value={form.data.code} onChange={(e) => form.setData('code', e.target.value)} placeholder="BKG-20260612-0001" />
                            </Field>
                            <Field label="Nomor HP" required error={form.errors.phone}>
                                <Input value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} placeholder="08123456789" />
                            </Field>
                            <Btn type="submit" variant="primary" size="lg" block icon="search" loading={form.processing}>
                                Cek Booking
                            </Btn>
                        </form>
                    </div>

                    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[var(--border-strong)] bg-white p-4">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-faint)] text-[var(--primary)]">
                            <Icon name="info" size={18} color="var(--primary)" />
                        </span>
                        <p className="text-sm leading-relaxed text-[var(--muted)]">
                            Kode booking dikirim ke email & WhatsApp setelah kamu memesan. Format: <span className="font-semibold text-[var(--text)]">BKG-XXXXXXXX-XXXX</span>.
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}
