// page-booking.jsx — Booking wizard (5 desktop steps + 2 mobile frames)

const STEPS = ['Jadwal', 'Penumpang', 'Sewa Barang', 'Data Pemesan', 'Pembayaran'];

function Stepper({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', maxWidth: 720, margin: '0 auto' }}>
      {STEPS.map((s, i) => {
        const done = i < current, active = i === current;
        return (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, flex: '0 0 auto' }}>
              <div style={{ width: 34, height: 34, borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600,
                background: done || active ? 'var(--primary)' : '#fff', color: done || active ? '#fff' : 'var(--muted)',
                border: `1.5px solid ${done || active ? 'var(--primary)' : 'var(--border)'}` }}>
                {done ? <Icon name="check" size={16} /> : i + 1}
              </div>
              <span style={{ fontSize: 12, fontWeight: active ? 600 : 500, color: active ? 'var(--text)' : 'var(--muted)', whiteSpace: 'nowrap' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < current ? 'var(--primary)' : 'var(--border)', margin: '0 8px', marginBottom: 22 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function SummaryRow({ label, value, muted, strong }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: strong ? 15 : 13.5, marginBottom: strong ? 0 : 9 }}>
      <span style={{ color: muted ? 'var(--muted)' : 'var(--text)', fontWeight: strong ? 600 : 400 }}>{label}</span>
      <span className="num" style={{ fontWeight: strong ? 600 : 500, color: strong ? 'var(--primary)' : 'var(--text)', fontSize: strong ? 20 : 13.5 }}>{value}</span>
    </div>
  );
}

function SummaryCard({ withRental, discount }) {
  return (
    <div className="tp-card" style={{ padding: 22, position: 'sticky', top: 24, width: 340 }}>
      <h3 style={{ fontSize: 16, marginBottom: 16 }}>Ringkasan Biaya</h3>
      <div style={{ display: 'flex', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
        <Img label="" style={{ width: 56, height: 56, borderRadius: 10, flex: '0 0 auto' }} />
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.3 }}>Open Trip Pulau Pahawang</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}><Icon name="calendar" size={12} />14 Jun 2026 · 2 pax</div>
        </div>
      </div>
      <SummaryRow label="Subtotal tour (2 × 350rb)" value="Rp 700.000" />
      {withRental && <SummaryRow label="Subtotal sewa barang" value="Rp 100.000" />}
      {withRental && <SummaryRow label="Deposit barang" value="Rp 200.000" muted />}
      {discount && <SummaryRow label="Diskon" value="− Rp 50.000" muted />}
      <hr className="tp-divider" style={{ margin: '14px 0' }} />
      <SummaryRow label="Total" value={withRental ? 'Rp 950.000' : 'Rp 700.000'} strong />
      {withRental && <p className="tp-help" style={{ marginTop: 12 }}>Deposit dikembalikan setelah barang dikembalikan dalam kondisi baik.</p>}
    </div>
  );
}

function WizardShell({ step, children, nextLabel = 'Lanjut', summaryRental, summaryDiscount }) {
  return (
    <div className="tp">
      <header style={{ height: 64, background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 56px', justifyContent: 'space-between' }}>
        <Logo size={32} />
        <a style={{ fontSize: 13.5, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="x" size={15} />Keluar</a>
      </header>
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '24px 56px 12px' }}><Stepper current={step} /></div>
      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 56px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 40, alignItems: 'start' }}>
          <div>{children}</div>
          <SummaryCard withRental={summaryRental} discount={summaryDiscount} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
          <Btn variant="outline" icon="arrowLeft">Kembali</Btn>
          <Btn variant="primary" iconRight={nextLabel === 'Lanjut' ? 'arrowRight' : undefined} icon={nextLabel !== 'Lanjut' ? 'calendarCheck' : undefined} loading={nextLabel === 'loading'}>{nextLabel === 'loading' ? 'Menyimpan...' : nextLabel}</Btn>
        </div>
      </div>
    </div>
  );
}

function StepHead({ n, title, sub }) {
  return <div style={{ marginBottom: 22 }}><h2 style={{ fontSize: 22 }}>{title}</h2>{sub && <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>{sub}</p>}</div>;
}

// Step 1
function Step1() {
  return (
    <WizardShell step={0}>
      <StepHead title="Pilih jadwal & jumlah peserta" sub="Tentukan tanggal keberangkatan dan berapa orang yang ikut." />
      <div className="tp-card" style={{ padding: 24 }}><Calendar selected={14} /></div>
      <div className="tp-card" style={{ padding: 24, marginTop: 20 }}>
        <div className="tp-label" style={{ marginBottom: 10 }}>Jumlah peserta</div>
        <PaxStepper value={2} min="Minimal 2 pax · sisa kuota 8 seat untuk tanggal ini" />
      </div>
    </WizardShell>
  );
}

// Step 2
function PassengerRow({ n, owner }) {
  return (
    <div className="tp-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>{n}</div>
          <span style={{ fontWeight: 600, fontSize: 14.5 }}>Penumpang {n}</span>
          {owner && <Badge variant="primarysoft">Pemesan</Badge>}
        </div>
        {!owner && <button className="tp-btn tp-btn--ghost tp-btn--iconsm" style={{ color: 'var(--danger)' }}><Icon name="trash" size={16} /></button>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr', gap: 14 }}>
        <Field label="Nama Lengkap" required><Input placeholder="Contoh: Budi Santoso" /></Field>
        <Field label="No. HP" help="opsional"><Input placeholder="08123456789" /></Field>
        <Field label="Usia"><Input placeholder="28" /></Field>
      </div>
    </div>
  );
}
function Step2() {
  return (
    <WizardShell step={1}>
      <StepHead title="Data penumpang" sub="Isi nama setiap peserta sesuai identitas. Penumpang 1 otomatis menjadi pemesan." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <PassengerRow n={1} owner />
        <PassengerRow n={2} />
      </div>
      <button className="tp-btn tp-btn--ghost" style={{ marginTop: 16, color: 'var(--primary)' }}><Icon name="plus" size={16} />Tambah Penumpang</button>
    </WizardShell>
  );
}

// Step 3
function RentalItem({ name, price, deposit, avail, total, disabled, qty }) {
  return (
    <div className="tp-card" style={{ padding: 16, position: 'relative', opacity: disabled ? 1 : 1 }}>
      {disabled && <div style={{ position: 'absolute', inset: 0, background: 'rgba(248,250,252,.82)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}><Badge variant="muted">Stok habis untuk tanggal ini</Badge></div>}
      <div style={{ display: 'flex', gap: 14 }}>
        <Img label="" style={{ width: 64, height: 64, borderRadius: 10, flex: '0 0 auto' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>{name}</div>
          <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 14, marginTop: 3, whiteSpace: 'nowrap' }} className="num">Rp {price}<span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 12 }}>/trip</span></div>
          <div className="muted" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>Deposit Rp {deposit}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
          <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 30, height: 30 }}><Icon name="minus" size={14} /></button>
          <span style={{ width: 22, textAlign: 'center', fontWeight: 600 }} className="num">{qty || 0}</span>
          <button className="tp-btn tp-btn--primary tp-btn--iconsm" style={{ width: 30, height: 30 }}><Icon name="plus" size={14} /></button>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', marginBottom: 5 }}><span>Tersedia {avail} dari {total}</span></div>
        <div style={{ height: 5, borderRadius: 3, background: '#f1f5f9', overflow: 'hidden' }}><div style={{ width: `${(avail / total) * 100}%`, height: '100%', background: avail === 0 ? '#cbd5e1' : 'var(--primary)' }} /></div>
      </div>
    </div>
  );
}
function Step3() {
  return (
    <WizardShell step={2} summaryRental>
      <StepHead title="Sewa perlengkapan (opsional)" sub="Lengkapi tripmu dengan perlengkapan snorkeling. Bisa dilewati." />
      <div style={{ display: 'flex', gap: 12, padding: 14, background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, marginBottom: 20 }}>
        <Icon name="info" size={18} color="var(--info)" />
        <span style={{ fontSize: 13, color: '#1e40af', lineHeight: 1.5 }}>Deposit dikembalikan penuh setelah barang dikembalikan dalam kondisi baik.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <RentalItem name="Snorkel Set Dewasa" price="50.000" deposit="100.000" avail={6} total={10} qty={2} />
        <RentalItem name="GoPro Hero 12" price="120.000" deposit="500.000" avail={3} total={5} />
        <RentalItem name="Life Jacket" price="25.000" deposit="50.000" avail={9} total={12} />
        <RentalItem name="Fin / Kaki Katak" price="35.000" deposit="75.000" avail={0} total={8} disabled />
      </div>
    </WizardShell>
  );
}

// Step 4
function PayScheme({ title, price, sub, badge, selected }) {
  return (
    <div className="tp-card" style={{ padding: 20, border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`, background: selected ? 'var(--primary-faint)' : '#fff', cursor: 'pointer', position: 'relative', flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, border: `2px solid ${selected ? 'var(--primary)' : '#cbd5e1'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: selected ? 'var(--primary)' : '#fff' }}>
          {selected && <Icon name="check" size={13} color="#fff" />}
        </div>
        {badge && <Badge variant="amber">{badge}</Badge>}
      </div>
      <div style={{ fontWeight: 600, fontSize: 15.5, marginTop: 14 }}>{title}</div>
      <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{sub}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary)', marginTop: 12 }} className="num">Rp {price}</div>
    </div>
  );
}
function Step4() {
  return (
    <WizardShell step={3} summaryRental>
      <StepHead title="Data pemesan" sub="Kami akan mengirim detail booking ke kontak ini." />
      <div className="tp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Field label="Nama Lengkap" required><Input placeholder="Contoh: Budi Santoso" /></Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="No. WhatsApp" required error="nomor hp wajib diisi"><Input lead="phone" placeholder="08123456789" error /></Field>
          <Field label="Email" help="opsional, untuk e-tiket"><Input lead="mail" placeholder="budi@email.com" /></Field>
        </div>
      </div>
      <h3 style={{ fontSize: 16, margin: '28px 0 14px' }}>Skema pembayaran</h3>
      <div style={{ display: 'flex', gap: 16 }}>
        <PayScheme title="Bayar DP 30%" sub="Sisa dilunasi sebelum trip" price="285.000" badge="Populer" selected />
        <PayScheme title="Bayar Lunas" sub="Langsung beres, tanpa cicilan" price="950.000" />
      </div>
    </WizardShell>
  );
}

// Step 5
function PayMethod({ icon, title, sub, logos, selected }) {
  return (
    <div className="tp-card" style={{ padding: 18, border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`, background: selected ? 'var(--primary-faint)' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, border: `2px solid ${selected ? 'var(--primary)' : '#cbd5e1'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: selected ? 'var(--primary)' : '#fff', flex: '0 0 auto' }}>{selected && <Icon name="check" size={13} color="#fff" />}</div>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)', flex: '0 0 auto' }}><Icon name={icon} size={22} /></div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 15 }}>{title}</div>
        <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{sub}</div>
      </div>
      {logos && <div style={{ display: 'flex', gap: 6 }}>{logos.map((l) => <span key={l} style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 5, padding: '4px 7px' }}>{l}</span>)}</div>}
    </div>
  );
}
function Step5() {
  return (
    <WizardShell step={4} summaryRental nextLabel="Buat Booking">
      <StepHead title="Metode pembayaran" sub="Pilih cara pembayaran untuk DP Rp 285.000." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <PayMethod icon="qr" title="QRIS" sub="Otomatis terverifikasi · semua e-wallet & m-banking" selected />
        <PayMethod icon="banknote" title="Transfer Bank" sub="Verifikasi manual maks 1×24 jam" logos={['BCA', 'BRI', 'MANDIRI']} />
      </div>
      <div style={{ display: 'flex', gap: 11, alignItems: 'flex-start', marginTop: 22, padding: 14, background: '#f8fafc', borderRadius: 10 }}>
        <div style={{ width: 20, height: 20, borderRadius: 5, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', marginTop: 1 }}><Icon name="check" size={13} color="#fff" /></div>
        <span style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>Saya menyetujui <a>Syarat & Ketentuan</a> serta <a>Kebijakan Refund</a> Tripin.</span>
      </div>
    </WizardShell>
  );
}

// ── Mobile (Step 1 + Step 3) ──────────────────────────────────────────────
function MobileStepHeader({ current }) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', padding: '14px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 8 }}><span style={{ fontWeight: 600 }}>Langkah {current + 1} dari 5</span><span className="muted">{STEPS[current]}</span></div>
      <div style={{ height: 5, borderRadius: 3, background: '#f1f5f9', overflow: 'hidden' }}><div style={{ width: `${((current + 1) / 5) * 100}%`, height: '100%', background: 'var(--primary)' }} /></div>
    </div>
  );
}
function BookingMobile1() {
  return (
    <div className="tp" style={{ width: 390, paddingBottom: 80, position: 'relative' }}>
      <NavbarMobile />
      <MobileStepHeader current={0} />
      <div style={{ padding: 18 }}>
        {/* summary accordion */}
        <div className="tp-card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div><div style={{ fontWeight: 600, fontSize: 13.5 }}>Ringkasan Biaya</div><div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 15 }} className="num">Rp 700.000</div></div>
          <Icon name="chevronDown" size={18} color="var(--muted)" />
        </div>
        <h2 style={{ fontSize: 18, marginBottom: 4 }}>Pilih jadwal</h2>
        <p className="muted" style={{ fontSize: 13, marginBottom: 16 }}>Pilih tanggal & jumlah peserta.</p>
        <div className="tp-card" style={{ padding: 16 }}><Calendar selected={14} compact /></div>
        <div className="tp-card" style={{ padding: 16, marginTop: 14 }}>
          <div className="tp-label" style={{ marginBottom: 10 }}>Jumlah peserta</div>
          <PaxStepper value={2} min="Minimal 2 pax · sisa kuota 8" />
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid var(--border)', padding: '12px 18px', display: 'flex', gap: 12 }}>
        <Btn variant="outline" icon="arrowLeft" />
        <Btn variant="primary" iconRight="arrowRight" block>Lanjut</Btn>
      </div>
    </div>
  );
}
function BookingMobile3() {
  return (
    <div className="tp" style={{ width: 390, paddingBottom: 80, position: 'relative' }}>
      <NavbarMobile />
      <MobileStepHeader current={2} />
      <div style={{ padding: 18 }}>
        <h2 style={{ fontSize: 18, marginBottom: 4 }}>Sewa perlengkapan</h2>
        <p className="muted" style={{ fontSize: 13, marginBottom: 16 }}>Opsional — bisa dilewati.</p>
        <div style={{ display: 'flex', gap: 10, padding: 12, background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, marginBottom: 16 }}>
          <Icon name="info" size={16} color="var(--info)" /><span style={{ fontSize: 12, color: '#1e40af', lineHeight: 1.45 }}>Deposit kembali penuh jika barang kembali dalam kondisi baik.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <RentalItem name="Snorkel Set Dewasa" price="50.000" deposit="100.000" avail={6} total={10} qty={2} />
          <RentalItem name="GoPro Hero 12" price="120.000" deposit="500.000" avail={3} total={5} />
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid var(--border)', padding: '12px 18px', display: 'flex', gap: 12 }}>
        <Btn variant="outline" icon="arrowLeft" />
        <Btn variant="primary" iconRight="arrowRight" block>Lanjut</Btn>
      </div>
    </div>
  );
}

Object.assign(window, { Step1, Step2, Step3, Step4, Step5, BookingMobile1, BookingMobile3 });
