// page-home.jsx — Home (desktop 1440 + mobile 390)

const CATS = [
  { icon: 'glasses', label: 'Snorkeling' },
  { icon: 'ship', label: 'Island Hopping' },
  { icon: 'sun', label: 'Sunset Trip' },
  { icon: 'anchor', label: 'Private Charter' },
];
const TOURS = [
  { name: 'Open Trip Pulau Pahawang 1 Hari', cat: 'Snorkeling', seats: 4, dur: '1 hari', point: 'Dermaga Ketapang', price: '350.000' },
  { name: 'Island Hopping Kepulauan Seribu', cat: 'Island Hopping', seats: 8, dur: '12 jam', point: 'Marina Ancol', price: '450.000' },
  { name: 'Sunset & Snorkeling Pulau Tegal', cat: 'Sunset Trip', seats: 2, dur: '8 jam', point: 'Dermaga Ketapang', price: '300.000' },
];
const WHY = [
  { icon: 'shieldCheck', title: 'Pembayaran Aman', desc: 'Bayar via QRIS atau transfer bank terverifikasi. Bisa DP 30% dulu.' },
  { icon: 'calendarCheck', title: 'Jadwal Pasti', desc: 'Kuota & jadwal real-time. Trip dijamin berangkat sesuai tanggal.' },
  { icon: 'backpack', title: 'Perlengkapan Lengkap', desc: 'Sewa snorkel set, GoPro, life jacket, hingga fin langsung saat booking.' },
];

function Hero() {
  return (
    <section style={{ position: 'relative', background: 'var(--deep)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -160, right: -60, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.28), transparent 65%)' }} />
      <div style={{ position: 'absolute', bottom: -200, left: -120, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,178,60,.12), transparent 65%)' }} />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '64px 40px 72px', display: 'grid', gridTemplateColumns: '1.02fr 0.98fr', gap: 56, alignItems: 'center' }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.16)', padding: '6px 13px', borderRadius: 999 }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--accent)' }} />Open trip & private trip se-Indonesia
          </span>
          <h1 style={{ fontSize: 56, color: '#fff', lineHeight: 1.05, marginTop: 20, letterSpacing: '-.03em' }}>Jelajahi Pulau,<br /><span style={{ color: '#7BE0B8' }}>Tanpa Ribet</span></h1>
          <p style={{ fontSize: 17.5, color: 'rgba(255,255,255,.76)', marginTop: 20, maxWidth: 460, lineHeight: 1.6 }}>Pesan trip pantai & pulau favoritmu, lengkap dengan sewa perlengkapan snorkeling. Cukup beberapa klik.</p>
          {/* search bar */}
          <div style={{ marginTop: 32, background: '#fff', borderRadius: 18, padding: 12, display: 'flex', gap: 10, alignItems: 'flex-end', boxShadow: 'var(--sh-lg)' }}>
            <div style={{ flex: 1.3 }}><div className="tp-help" style={{ marginBottom: 6, marginLeft: 4, fontWeight: 600 }}>Tujuan</div><Select placeholder="Pilih tujuan trip" /></div>
            <div style={{ flex: 1 }}><div className="tp-help" style={{ marginBottom: 6, marginLeft: 4, fontWeight: 600 }}>Tanggal</div><Input lead="calendar" placeholder="Pilih tanggal" /></div>
            <Btn variant="primary" size="lg" icon="search">Cari</Btn>
          </div>
          {/* trust row */}
          <div style={{ display: 'flex', gap: 28, marginTop: 28 }}>
            {[['12rb+', 'Traveler senang'], ['50+', 'Destinasi pulau'], ['4.9★', 'Rating rata-rata']].map(([n, l]) => (
              <div key={l}>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-.02em' }}>{n}</div>
                <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.6)' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        {/* image showcase */}
        <div style={{ position: 'relative', height: 460 }}>
          <Img dark label="FOTO PANTAI TROPIS" style={{ position: 'absolute', inset: 0, height: '100%', borderRadius: 24 }} />
          <div style={{ position: 'absolute', bottom: 22, left: -24, background: '#fff', borderRadius: 16, padding: '14px 18px', boxShadow: 'var(--sh-lg)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="shieldCheck" size={22} /></div>
            <div><div style={{ fontSize: 13.5, fontWeight: 600 }}>Pembayaran aman</div><div className="muted" style={{ fontSize: 12 }}>QRIS & transfer terverifikasi</div></div>
          </div>
          <div style={{ position: 'absolute', top: 20, right: -20, background: '#fff', borderRadius: 14, padding: '10px 14px', boxShadow: 'var(--sh-lg)', display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--accent)' }} />
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>Sisa 4 seat · Pahawang</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeDesktop() {
  return (
    <div className="tp">
      <Navbar active="" />
      <Hero />
      {/* Kategori */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 40px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18 }}>
          {CATS.map((c) => (
            <div key={c.label} className="tp-card tp-card--hover" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}>
              <div style={{ width: 46, height: 46, borderRadius: 13, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name={c.icon} size={22} /></div>
              <span style={{ fontWeight: 600, fontSize: 15 }}>{c.label}</span>
            </div>
          ))}
        </div>
      </section>
      {/* Tour unggulan */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 40px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
          <SecHead kicker="Paling diminati" title="Tour Unggulan" sub="Trip pilihan dengan rating tertinggi minggu ini." />
          <Btn variant="ghost" iconRight="arrowRight">Lihat semua</Btn>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {TOURS.map((t) => <TourCard key={t.name} {...t} />)}
        </div>
      </section>
      {/* Kenapa */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 40px' }}>
        <SecHead kicker="Kenapa Tripin" title="Liburan tenang, semua beres" center />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22, marginTop: 8 }}>
          {WHY.map((w) => (
            <div key={w.title} className="tp-card" style={{ textAlign: 'center', padding: '34px 26px' }}>
              <div style={{ width: 58, height: 58, borderRadius: 17, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}><Icon name={w.icon} size={26} /></div>
              <h3 style={{ fontSize: 18 }}>{w.title}</h3>
              <p className="muted" style={{ fontSize: 14, marginTop: 9, lineHeight: 1.65 }}>{w.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <CTAStrip />
      <div style={{ height: 64 }} />
      <Footer />
    </div>
  );
}

// ── Mobile ─────────────────────────────────────────────────────────────────
function HomeMobile() {
  return (
    <div className="tp" style={{ width: 390 }}>
      <NavbarMobile />
      {/* hero */}
      <section style={{ position: 'relative', background: 'var(--deep)', padding: '36px 20px 30px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, right: -40, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.3), transparent 65%)' }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ fontSize: 32, color: '#fff', lineHeight: 1.12, letterSpacing: '-.02em' }}>Jelajahi Pulau, <span style={{ color: '#7BE0B8' }}>Tanpa Ribet</span></h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,.78)', marginTop: 12 }}>Trip pantai & pulau favoritmu, lengkap perlengkapan.</p>
          <div style={{ marginTop: 22, background: '#fff', borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: 'var(--sh-lg)' }}>
            <Select placeholder="Pilih tujuan trip" />
            <Input lead="calendar" placeholder="Pilih tanggal" />
            <Btn variant="primary" icon="search" block>Cari Trip</Btn>
          </div>
        </div>
      </section>
      {/* kategori chips */}
      <section style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto' }}>
          {CATS.map((c) => (
            <div key={c.label} className="tp-card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 9, flex: '0 0 auto' }}>
              <Icon name={c.icon} size={18} color="var(--primary)" /><span style={{ fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap' }}>{c.label}</span>
            </div>
          ))}
        </div>
      </section>
      {/* tours */}
      <section style={{ padding: '28px 20px 0' }}>
        <h2 style={{ fontSize: 22, marginBottom: 16 }}>Tour Unggulan</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {TOURS.slice(0, 2).map((t) => <TourCard key={t.name} {...t} />)}
        </div>
      </section>
      <section style={{ padding: '32px 20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {WHY.map((w) => (
            <div key={w.title} className="tp-card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name={w.icon} size={20} /></div>
              <div><h3 style={{ fontSize: 15 }}>{w.title}</h3><p className="muted" style={{ fontSize: 13, marginTop: 3 }}>{w.desc}</p></div>
            </div>
          ))}
        </div>
      </section>
      <div style={{ background: 'var(--primary)', padding: '28px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: 20, fontWeight: 600, color: '#fff' }}>Siap berangkat?</div>
        <Btn variant="white" block icon="calendarCheck" style={{ marginTop: 14 }}>Booking Sekarang</Btn>
      </div>
      <div style={{ background: 'var(--navy)', padding: '28px 20px', textAlign: 'center' }}>
        <Logo size={30} dark sub />
        <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,.5)', marginTop: 16 }}>© 2026 Tripin Sistem Travel</p>
      </div>
    </div>
  );
}

Object.assign(window, { HomeDesktop, HomeMobile, TOURS_SAMPLE: TOURS });
