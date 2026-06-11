// page-list.jsx — List Tour (desktop): results state + empty state

function Breadcrumb({ items }) {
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

const LIST_TOURS = [
  { name: 'Open Trip Pulau Pahawang 1 Hari', cat: 'Snorkeling', seats: 4, dur: '1 hari', point: 'Dermaga Ketapang', price: '350.000' },
  { name: 'Island Hopping Kepulauan Seribu', cat: 'Island Hopping', seats: 8, dur: '12 jam', point: 'Marina Ancol', price: '450.000' },
  { name: 'Sunset & Snorkeling Pulau Tegal', cat: 'Sunset Trip', seats: 2, dur: '8 jam', point: 'Dermaga Ketapang', price: '300.000' },
  { name: 'Private Charter Pulau Pari', cat: 'Private Charter', dur: '1 hari', point: 'Marina Ancol', price: '4.500.000', unit: '/grup' },
  { name: 'Open Trip Pulau Sebesi 2 Hari', cat: 'Island Hopping', seats: 6, dur: '2 hari', point: 'Dermaga Canti', price: '780.000' },
  { name: 'Snorkeling Teluk Kiluan & Dolphin', cat: 'Snorkeling', full: true, dur: '1 hari', point: 'Dermaga Kiluan', price: '420.000' },
];

function Toolbar() {
  const cats = ['Semua', 'Snorkeling', 'Island Hopping', 'Sunset Trip', 'Private Charter'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {cats.map((c, i) => (
          <span key={c} className={'tp-badge ' + (i === 0 ? 'tp-badge--primary' : 'tp-badge--outline')} style={{ height: 34, padding: '0 16px', fontSize: 13.5, cursor: 'pointer' }}>{c}</span>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'inline-flex', background: '#f1f5f9', borderRadius: 9, padding: 3 }}>
          {['Semua', 'Open Trip', 'Private Trip'].map((t, i) => (
            <span key={t} style={{ padding: '7px 16px', borderRadius: 7, fontSize: 13.5, fontWeight: 500, cursor: 'pointer',
              background: i === 0 ? '#fff' : 'transparent', color: i === 0 ? 'var(--primary)' : 'var(--muted)', boxShadow: i === 0 ? '0 1px 2px rgba(0,0,0,.06)' : 'none' }}>{t}</span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="muted" style={{ fontSize: 13 }}>Urutkan</span>
          <div style={{ width: 200 }}><Select value="Terpopuler" /></div>
        </div>
      </div>
    </div>
  );
}

function Pagination() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 40 }}>
      <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 36, height: 36 }}><Icon name="chevronLeft" size={16} /></button>
      {[1, 2, 3, 4].map((n) => (
        <button key={n} className={'tp-btn tp-btn--' + (n === 1 ? 'primary' : 'outline')} style={{ width: 36, height: 36, padding: 0 }}>{n}</button>
      ))}
      <button className="tp-btn tp-btn--outline tp-btn--iconsm" style={{ width: 36, height: 36 }}><Icon name="chevronRight" size={16} /></button>
    </div>
  );
}

function ListShell({ children }) {
  return (
    <div className="tp">
      <Navbar active="Tour" />
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 56px 64px' }}>
        <Breadcrumb items={['Beranda', 'Tour']} />
        <h1 style={{ fontSize: 34, marginTop: 14, marginBottom: 24 }}>Semua Trip</h1>
        {children}
      </div>
      <Footer />
    </div>
  );
}

function ListTour() {
  return (
    <ListShell>
      <Toolbar />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
        {LIST_TOURS.map((t) => <TourCard key={t.name} {...t} />)}
      </div>
      <Pagination />
    </ListShell>
  );
}

function ListTourEmpty() {
  return (
    <ListShell>
      <Toolbar />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '70px 0' }}>
        <div style={{ width: 84, height: 84, borderRadius: 22, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
          <Icon name="searchX" size={38} color="#94a3b8" strokeWidth={1.7} />
        </div>
        <h3 style={{ fontSize: 20 }}>Trip tidak ditemukan</h3>
        <p className="muted" style={{ fontSize: 14.5, marginTop: 8, maxWidth: 380 }}>Coba ubah atau hapus sebagian filter untuk melihat lebih banyak pilihan trip.</p>
        <div style={{ marginTop: 22 }}><Btn variant="outline" icon="refresh">Reset Filter</Btn></div>
      </div>
    </ListShell>
  );
}

Object.assign(window, { ListTour, ListTourEmpty, Breadcrumb });
