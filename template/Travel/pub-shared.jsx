// pub-shared.jsx — modernized public chrome. Depends on tripin-base globals.

function Navbar({ active }) {
  const link = (t) => (
    <span style={{ fontSize: 14.5, fontWeight: active === t ? 600 : 500, color: active === t ? 'var(--primary-soft-text)' : 'var(--text)', cursor: 'pointer', position: 'relative' }}>
      {t}
      {active === t && <span style={{ position: 'absolute', left: 0, right: 0, bottom: -7, height: 2, borderRadius: 2, background: 'var(--primary)' }} />}
    </span>
  );
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(255,255,255,.86)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px' }}>
        <Logo size={36} />
        <nav style={{ display: 'flex', gap: 36 }}>{link('Tour')}{link('Tentang')}{link('Kontak')}</nav>
        <Btn variant="outline" icon="search">Cek Booking</Btn>
      </div>
    </header>
  );
}

function NavbarMobile() {
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 20, height: 60, background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px' }}>
      <Logo size={30} />
      <button className="tp-btn tp-btn--ghost tp-btn--icon"><Icon name="menu" size={22} /></button>
    </header>
  );
}

function Footer() {
  const col = (title, items) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{title}</div>
      {items.map((i) => <span key={i} style={{ fontSize: 13.5, color: 'rgba(255,255,255,.6)', cursor: 'pointer' }}>{i}</span>)}
    </div>
  );
  return (
    <footer style={{ background: 'var(--deep)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -120, right: -80, width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.22), transparent 70%)' }} />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '60px 40px 30px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1.2fr', gap: 48, paddingBottom: 42, borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 290 }}>
            <Logo size={38} dark sub />
            <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,.6)', lineHeight: 1.65 }}>Jelajahi pulau & pantai terbaik Indonesia. Open trip dan private trip dengan perlengkapan lengkap.</p>
          </div>
          {col('Jelajahi', ['Semua Trip', 'Open Trip', 'Private Trip', 'Sewa Perlengkapan'])}
          {col('Bantuan', ['Cek Booking', 'Cara Pesan', 'Kebijakan Refund', 'FAQ'])}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Kontak</div>
            <div className="tp-btn tp-btn--white tp-btn--sm" style={{ alignSelf: 'flex-start' }}><Icon name="messageCircle" size={15} />WhatsApp 0812-3456-7890</div>
            <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,.6)' }}>halo@tripin.id</span>
          </div>
        </div>
        <div style={{ paddingTop: 22, display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'rgba(255,255,255,.5)' }}>
          <span>© 2026 Tripin Sistem Travel. Seluruh hak cipta dilindungi.</span>
          <span style={{ display: 'flex', gap: 20 }}><span>Syarat & Ketentuan</span><span>Privasi</span></span>
        </div>
      </div>
    </footer>
  );
}

// Key component — tour card (modernized)
function TourCard({ name, cat, seats, dur, point, price, unit = '/pax', full, rating = '4.9', w }) {
  return (
    <div className={'tp-card' + (full ? '' : ' tp-card--hover')} style={{ width: w, overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: full ? 'default' : 'pointer' }}>
      <div style={{ position: 'relative' }}>
        <Img label="FOTO PANTAI 16:10" ratio="16/10" />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,59,51,0) 55%, rgba(11,59,51,.45))' }} />
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 7 }}>
          <span style={{ background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(4px)', color: 'var(--primary-soft-text)', fontSize: 11.5, fontWeight: 600, padding: '4px 11px', borderRadius: 999 }}>{cat}</span>
        </div>
        {seats != null && <div style={{ position: 'absolute', top: 12, right: 12 }}><Badge variant="amber" icon="users">Sisa {seats} seat</Badge></div>}
        {!full && <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'inline-flex', alignItems: 'center', gap: 5, color: '#fff', fontSize: 12.5, fontWeight: 600 }}><Icon name="star" size={13} fill="#F6B23C" color="#F6B23C" />{rating}</div>}
        {full && <div style={{ position: 'absolute', inset: 0, background: 'rgba(11,59,51,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ background: '#fff', color: 'var(--text)', fontSize: 13, fontWeight: 600, padding: '6px 16px', borderRadius: 999 }}>Penuh</span></div>}
      </div>
      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <div style={{ fontSize: 16.5, fontWeight: 600, lineHeight: 1.32, letterSpacing: '-.01em' }}>{name}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--muted)', fontSize: 12.5 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Icon name="clock" size={14} />{dur}</span>
          <span style={{ width: 3, height: 3, borderRadius: 2, background: '#cbd5cf' }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, minWidth: 0 }}><Icon name="mapPin" size={14} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{point}</span></span>
        </div>
        <hr className="tp-divider" />
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
          <div>
            <div className="muted" style={{ fontSize: 11.5 }}>mulai</div>
            <div style={{ color: 'var(--primary-soft-text)', fontWeight: 700, fontSize: 18 }} className="num">Rp {price}<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>{unit}</span></div>
          </div>
          <button className="tp-btn tp-btn--primary tp-btn--sm" style={{ paddingRight: 10 }}>Lihat<Icon name="arrowRight" size={15} /></button>
        </div>
      </div>
    </div>
  );
}

function CTAStrip() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}>
      <div style={{ background: 'var(--deep)', borderRadius: 26, padding: '52px 56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -100, right: 80, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.3), transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: -140, left: -40, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,178,60,.16), transparent 70%)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: '#fff', letterSpacing: '-.02em' }}>Siap berangkat?</div>
          <div style={{ fontSize: 15.5, color: 'rgba(255,255,255,.78)', marginTop: 6 }}>Pesan trip impianmu sekarang, kuota terbatas setiap minggu.</div>
        </div>
        <Btn variant="white" size="lg" icon="calendarCheck" style={{ position: 'relative' }}>Booking Sekarang</Btn>
      </div>
    </div>
  );
}

function SecHead({ kicker, title, sub, center }) {
  return (
    <div style={{ textAlign: center ? 'center' : 'left', marginBottom: 28 }}>
      {kicker && <div className="tp-eyebrow" style={{ marginBottom: 10 }}>{kicker}</div>}
      <h2 style={{ fontSize: 32 }}>{title}</h2>
      {sub && <p className="muted" style={{ fontSize: 15.5, marginTop: 10, maxWidth: center ? 560 : 'none', marginInline: center ? 'auto' : 0, lineHeight: 1.6 }}>{sub}</p>}
    </div>
  );
}

Object.assign(window, { Navbar, NavbarMobile, Footer, TourCard, CTAStrip, SecHead });
