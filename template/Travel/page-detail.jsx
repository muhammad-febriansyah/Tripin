// page-detail.jsx — Detail Tour (desktop ×2 tabs + mobile). Exports Calendar, PaxStepper.

// ── Reusable schedule calendar ──────────────────────────────────────────────
function Calendar({ selected = 14, compact }) {
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  // June 2026 starts on Monday (offset 1). 30 days.
  const offset = 1;
  const quota = { 6: 3, 7: 5, 13: 8, 14: 6, 20: 0, 21: 4, 27: 9, 28: 2 };
  const cell = compact ? 38 : 44;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button className="tp-btn tp-btn--ghost tp-btn--iconsm"><Icon name="chevronLeft" size={16} /></button>
        <span style={{ fontWeight: 600, fontSize: 15 }}>Juni 2026</span>
        <button className="tp-btn tp-btn--ghost tp-btn--iconsm"><Icon name="chevronRight" size={16} /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
        {days.map((d) => <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 500, color: 'var(--muted)', paddingBottom: 4 }}>{d}</div>)}
        {Array.from({ length: offset }).map((_, i) => <div key={'e' + i} />)}
        {Array.from({ length: 30 }).map((_, i) => {
          const day = i + 1;
          const q = quota[day];
          const avail = q != null;
          const full = q === 0;
          const sel = day === selected;
          let bg = 'transparent', col = '#cbd5e1', border = 'transparent';
          if (avail && !full) { bg = 'var(--primary-soft)'; col = 'var(--primary-soft-text)'; }
          if (full) { col = '#cbd5e1'; }
          if (sel) { bg = 'var(--primary)'; col = '#fff'; }
          return (
            <div key={day} style={{ height: cell, borderRadius: 9, background: bg, border: `1px solid ${border}`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative',
              cursor: avail && !full ? 'pointer' : 'default', opacity: avail || sel ? 1 : 0.55 }}>
              <span style={{ fontSize: 13, fontWeight: avail ? 600 : 400, color: col, textDecoration: full ? 'line-through' : 'none' }}>{day}</span>
              {avail && !full && !sel && <span style={{ fontSize: 8.5, color: 'var(--primary)', lineHeight: 1 }}>{q} sisa</span>}
              {full && <span style={{ fontSize: 8, color: '#cbd5e1', lineHeight: 1 }}>Penuh</span>}
              {sel && <span style={{ fontSize: 8.5, color: 'rgba(255,255,255,.85)', lineHeight: 1 }}>{quota[selected]} sisa</span>}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: 11.5, color: 'var(--muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--primary-soft)' }} />Tersedia</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--primary)' }} />Dipilih</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 12, height: 12, borderRadius: 4, background: '#f1f5f9' }} />Penuh</span>
      </div>
    </div>
  );
}

function PaxStepper({ value = 2, min = 'minimal 2, sisa kuota 6' }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--border)', borderRadius: 10, padding: 6, height: 48 }}>
        <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 36, height: 36 }}><Icon name="minus" size={16} /></button>
        <span style={{ fontWeight: 600, fontSize: 18 }} className="num">{value} <span style={{ fontWeight: 400, fontSize: 13, color: 'var(--muted)' }}>pax</span></span>
        <button className="tp-btn tp-btn--primary tp-btn--iconsm" style={{ width: 36, height: 36 }}><Icon name="plus" size={16} /></button>
      </div>
      {min && <div className="tp-help" style={{ marginTop: 6 }}>{min}</div>}
    </div>
  );
}

const META = [
  { icon: 'clock', label: '1 hari (08:00–17:00 WIB)' },
  { icon: 'mapPin', label: 'Dermaga Ketapang', link: 'Lihat Maps' },
  { icon: 'users', label: 'Kapasitas 2–15 pax' },
];

function Gallery() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, height: 380 }}>
      <Img label="FOTO UTAMA TOUR" radius={16} style={{ height: '100%' }} />
      <div style={{ display: 'grid', gridTemplateRows: 'repeat(2,1fr)', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
        {[1, 2, 3, 4].map((i) => <Img key={i} label={`FOTO ${i}`} radius={12} style={{ height: '100%' }} />)}
      </div>
    </div>
  );
}

function Tabs({ active }) {
  const tabs = ['Deskripsi', 'Itinerary', 'Fasilitas'];
  return (
    <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
      {tabs.map((t) => (
        <span key={t} style={{ padding: '12px 18px', fontSize: 14.5, fontWeight: 500, cursor: 'pointer', marginBottom: -1,
          color: t === active ? 'var(--primary)' : 'var(--muted)', borderBottom: `2px solid ${t === active ? 'var(--primary)' : 'transparent'}` }}>{t}</span>
      ))}
    </div>
  );
}

function BookingCard() {
  return (
    <div className="tp-card" style={{ padding: 22, position: 'sticky', top: 90, width: 360 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, color: 'var(--primary)' }} className="num">Rp 350.000</span>
        <span className="muted" style={{ fontSize: 13 }}>/pax</span>
      </div>
      <hr className="tp-divider" style={{ margin: '18px 0' }} />
      <div className="tp-help" style={{ marginBottom: 6 }}>Tanggal terpilih</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--primary-faint)', border: '1px solid var(--primary-soft)', borderRadius: 10, marginBottom: 18 }}>
        <Icon name="calendarCheck" size={18} color="var(--primary)" />
        <span style={{ fontWeight: 600, fontSize: 14 }}>14 Jun 2026 · 08:00 WIB</span>
      </div>
      <div className="tp-help" style={{ marginBottom: 6 }}>Jumlah peserta</div>
      <PaxStepper value={2} min="" />
      <hr className="tp-divider" style={{ margin: '18px 0' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
        <span className="muted">2 pax × Rp 350.000</span><span className="num">Rp 700.000</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
        <span style={{ fontWeight: 600, fontSize: 15 }}>Total</span><span style={{ fontWeight: 600, fontSize: 20, color: 'var(--primary)' }} className="num">Rp 700.000</span>
      </div>
      <Btn variant="primary" size="lg" block icon="calendarCheck">Booking Sekarang</Btn>
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 12 }}>Bisa bayar DP 30% dulu · Gratis batal H-7</p>
    </div>
  );
}

function DetailHeader() {
  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Badge variant="primary">Open Trip</Badge>
        <Badge variant="muted" icon="star">4.9 · 128 ulasan</Badge>
      </div>
      <h1 style={{ fontSize: 32, lineHeight: 1.2 }}>Open Trip Pulau Pahawang 1 Hari</h1>
      <div style={{ display: 'flex', gap: 26, marginTop: 16, color: 'var(--muted)', fontSize: 14, flexWrap: 'wrap' }}>
        {META.map((m) => (
          <span key={m.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Icon name={m.icon} size={16} />{m.label}{m.link && <a style={{ marginLeft: 4 }}>· {m.link}</a>}
          </span>
        ))}
      </div>
    </div>
  );
}

function DetailShell({ tab, children }) {
  return (
    <div className="tp">
      <Navbar active="Tour" />
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 56px 64px' }}>
        <Breadcrumb items={['Beranda', 'Tour', 'Pulau Pahawang']} />
        <div style={{ marginTop: 18 }}><Gallery /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 40, marginTop: 34, alignItems: 'start' }}>
          <div>
            <DetailHeader />
            <Tabs active={tab} />
            {children}
          </div>
          <BookingCard />
        </div>
      </div>
      <Footer />
    </div>
  );
}

function DetailTour() {
  return (
    <DetailShell tab="Deskripsi">
      <p style={{ fontSize: 15, lineHeight: 1.8, color: '#334155' }}>
        Nikmati keindahan Pulau Pahawang dalam satu hari penuh. Trip ini cocok untuk pemula maupun yang sudah berpengalaman — kamu akan mengunjungi tiga spot snorkeling terbaik dengan terumbu karang yang masih terjaga, berenang bersama ikan nemo, lalu menutup hari dengan makan siang seafood di tepi pantai.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginTop: 24 }}>
        {[['waves', 'Air jernih'], ['fish', 'Spot nemo'], ['ship', 'Kapal nyaman']].map(([ic, t]) => (
          <div key={t} className="tp-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon name={ic} size={20} color="var(--primary)" /><span style={{ fontSize: 13.5, fontWeight: 500 }}>{t}</span>
          </div>
        ))}
      </div>
      {/* Calendar */}
      <div className="tp-card" style={{ padding: 22, marginTop: 32 }}>
        <h3 style={{ fontSize: 17, marginBottom: 4 }}>Pilih jadwal keberangkatan</h3>
        <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>Angka kecil menunjukkan sisa kuota seat pada tanggal tersebut.</p>
        <Calendar selected={14} />
      </div>
      {/* Trip serupa */}
      <div style={{ marginTop: 40 }}>
        <h3 style={{ fontSize: 20, marginBottom: 18 }}>Trip serupa</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18 }}>
          {TOURS_SAMPLE.map((t) => <TourCard key={t.name} {...t} />)}
        </div>
      </div>
    </DetailShell>
  );
}

function DetailTourTabs() {
  const inc = ['Tiket masuk pulau', 'Kapal PP + life jacket', 'Makan siang seafood', 'Pemandu lokal', 'Dokumentasi underwater', 'Air mineral'];
  const exc = ['Transport ke meeting point', 'Penginapan', 'Pengeluaran pribadi', 'Sewa GoPro pribadi'];
  const itin = [
    ['08:00', 'Kumpul di Dermaga Ketapang, briefing & registrasi'],
    ['08:30', 'Perjalanan kapal menuju spot snorkeling pertama'],
    ['09:30', 'Snorkeling spot 1 — taman nemo'],
    ['11:30', 'Pindah ke Pulau Pahawang Kecil, foto-foto'],
    ['13:00', 'Makan siang seafood di pantai'],
    ['14:30', 'Snorkeling spot 2 — gosong pasir'],
    ['16:30', 'Kembali ke dermaga, perjalanan pulang'],
  ];
  return (
    <DetailShell tab="Itinerary">
      <h3 style={{ fontSize: 17, marginBottom: 20 }}>Itinerary</h3>
      <div style={{ position: 'relative', paddingLeft: 8 }}>
        {itin.map(([time, act], i) => (
          <div key={i} style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: i === itin.length - 1 ? 0 : 22 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flex: '0 0 auto' }} className="num">{time}</div>
              {i < itin.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--border)', marginTop: 4 }} />}
            </div>
            <div style={{ paddingTop: 9, fontSize: 14.5, color: '#334155' }}>{act}</div>
          </div>
        ))}
      </div>
      <h3 style={{ fontSize: 17, margin: '36px 0 20px' }}>Fasilitas</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)', marginBottom: 12 }}>Termasuk</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {inc.map((x) => <div key={x} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><Icon name="check" size={16} color="var(--success)" />{x}</div>)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 12 }}>Tidak Termasuk</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {exc.map((x) => <div key={x} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: 'var(--muted)' }}><Icon name="x" size={16} color="#94a3b8" />{x}</div>)}
          </div>
        </div>
      </div>
    </DetailShell>
  );
}

// ── Mobile ───────────────────────────────────────────────────────────────────
function DetailMobile() {
  return (
    <div className="tp" style={{ width: 390, position: 'relative', paddingBottom: 76 }}>
      <NavbarMobile />
      {/* carousel */}
      <div style={{ position: 'relative' }}>
        <Img label="FOTO TOUR" style={{ height: 260 }} />
        <div style={{ position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
          {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ width: i === 0 ? 18 : 6, height: 6, borderRadius: 3, background: i === 0 ? '#fff' : 'rgba(255,255,255,.6)' }} />)}
        </div>
        <div style={{ position: 'absolute', top: 14, left: 16 }}><Badge variant="primary">Open Trip</Badge></div>
      </div>
      <div style={{ padding: '20px 20px 0' }}>
        <h1 style={{ fontSize: 23, lineHeight: 1.22 }}>Open Trip Pulau Pahawang 1 Hari</h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 14, color: 'var(--muted)', fontSize: 13.5 }}>
          {META.map((m) => <span key={m.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Icon name={m.icon} size={15} />{m.label}{m.link && <a>· {m.link}</a>}</span>)}
        </div>
        <div style={{ marginTop: 20 }}><Tabs active="Deskripsi" /></div>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: '#334155' }}>Nikmati keindahan Pulau Pahawang dalam satu hari penuh. Kunjungi tiga spot snorkeling terbaik dengan terumbu karang terjaga, berenang bersama ikan nemo, lalu makan siang seafood di tepi pantai.</p>
        <div className="tp-card" style={{ padding: 18, marginTop: 24 }}>
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Pilih jadwal</h3>
          <Calendar selected={14} compact />
        </div>
      </div>
      {/* sticky bottom bar */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid var(--border)', padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 -4px 16px rgba(0,0,0,.05)' }}>
        <div><div className="tp-help" style={{ fontSize: 11 }}>mulai / pax</div><div style={{ fontWeight: 600, fontSize: 18, color: 'var(--primary)' }} className="num">Rp 350.000</div></div>
        <Btn variant="primary" size="lg" icon="calendarCheck">Booking Sekarang</Btn>
      </div>
    </div>
  );
}

Object.assign(window, { Calendar, PaxStepper, DetailTour, DetailTourTabs, DetailMobile });
