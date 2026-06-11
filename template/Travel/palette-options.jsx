// palette-options.jsx — palette exploration for Tripin. Self-contained previews.

const PALETTES = [
  {
    id: 'lagoon', name: 'Lagoon', tag: 'Brand-safe refinement',
    why: 'Mempertahankan teal logo, tapi ink lebih dalam & netral sedikit hangat — versi current yang lebih matang & kalem.',
    primary: '#0E8C82', primaryDark: '#0B6E66', deep: '#0A3A44', accent: '#F4A23A',
    primarySoft: '#D7F0EC', primarySoftText: '#0B6E66', accentSoft: '#FCEBCB', accentSoftText: '#B26C12',
    text: '#15302F', muted: '#5E7572', border: '#E3EBE9', bg: '#F6F9F8', surface: '#FFFFFF',
  },
  {
    id: 'coral', name: 'Laut & Koral', tag: 'Energetic travel-app',
    why: 'Teal-cyan lebih cerah + aksen koral hangat (gantikan amber). Terasa segar, muda, dan "click-worthy" seperti app travel modern.',
    primary: '#0CA4AE', primaryDark: '#0A8088', deep: '#0C2E44', accent: '#FF6B5C',
    primarySoft: '#CFF1F3', primarySoftText: '#0A8088', accentSoft: '#FFE0DC', accentSoftText: '#D8463A',
    text: '#10222E', muted: '#5F7280', border: '#E4EBEF', bg: '#F5F9FA', surface: '#FFFFFF',
  },
  {
    id: 'pasir', name: 'Pasir & Laut', tag: 'Boutique / editorial',
    why: 'Teal sage yang tenang di atas kertas hangat (off-white), aksen terracotta. Berkesan premium, boutique, dan tidak generik.',
    primary: '#2C9B89', primaryDark: '#1F7A6B', deep: '#173A39', accent: '#D9774B',
    primarySoft: '#DCEEEA', primarySoftText: '#1F7A6B', accentSoft: '#F4E0D4', accentSoftText: '#B45A30',
    text: '#1B2B2A', muted: '#6B7A75', border: '#E8E2D6', bg: '#FAF7F1', surface: '#FFFFFF',
  },
  {
    id: 'mint', name: 'Mint Segar', tag: 'Crisp & fresh',
    why: 'Emerald-mint yang crisp dengan netral sejuk dan aksen marigold. Bersih, cerah, modern — cocok untuk audiens muda.',
    primary: '#0FB07C', primaryDark: '#0C8B63', deep: '#0B3B33', accent: '#F6B23C',
    primarySoft: '#D3F1E4', primarySoftText: '#0C8B63', accentSoft: '#FCEDCD', accentSoftText: '#B07D17',
    text: '#11241F', muted: '#5C726B', border: '#E3EAE7', bg: '#F5FAF8', surface: '#FFFFFF',
  },
];

function Swatch({ hex, label, ring }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
      <div style={{ width: 56, height: 56, borderRadius: 12, background: hex, boxShadow: ring ? 'inset 0 0 0 1px rgba(0,0,0,.08)' : 'none' }} />
      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#0f172a' }}>{label}</div>
      <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace', letterSpacing: '-.02em' }}>{hex}</div>
    </div>
  );
}

function MiniPreview({ p }) {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${p.border}`, background: p.bg, flex: 1, minWidth: 360 }}>
      {/* hero */}
      <div style={{ background: p.deep, padding: '22px 24px', position: 'relative' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,.16)', padding: '4px 10px', borderRadius: 999 }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: p.accent }} />Open trip & private trip
        </span>
        <div style={{ fontSize: 26, fontWeight: 600, color: '#fff', marginTop: 12, letterSpacing: '-.01em', lineHeight: 1.1 }}>Jelajahi Pulau,<br/>Tanpa Ribet</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <span style={{ background: p.primary, color: '#fff', fontSize: 12.5, fontWeight: 500, padding: '8px 16px', borderRadius: 8 }}>Cari Trip</span>
          <span style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,.35)', fontSize: 12.5, fontWeight: 500, padding: '8px 16px', borderRadius: 8 }}>Lihat Tour</span>
        </div>
      </div>
      {/* body: tour card + chips */}
      <div style={{ padding: 18, display: 'flex', gap: 14 }}>
        <div style={{ width: 150, borderRadius: 12, overflow: 'hidden', border: `1px solid ${p.border}`, background: p.surface, flex: '0 0 auto' }}>
          <div style={{ height: 78, background: `linear-gradient(135deg, ${p.primary}22, ${p.deep}33)`, position: 'relative' }}>
            <span style={{ position: 'absolute', top: 7, left: 7, fontSize: 9.5, fontWeight: 600, color: p.primarySoftText, background: p.primarySoft, padding: '2px 7px', borderRadius: 999 }}>Snorkeling</span>
            <span style={{ position: 'absolute', top: 7, right: 7, fontSize: 9.5, fontWeight: 600, color: p.accentSoftText, background: p.accentSoft, padding: '2px 7px', borderRadius: 999 }}>Sisa 4</span>
          </div>
          <div style={{ padding: 10 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: p.text, lineHeight: 1.3 }}>Open Trip Pulau Pahawang</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: p.primary, marginTop: 6 }}>Rp 350.000<span style={{ fontSize: 9.5, color: p.muted, fontWeight: 400 }}>/pax</span></div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* semantic badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[['Paid', '#16A34A', '#DCFCE7'], ['Pending', '#B45309', '#FEF3C7'], ['Cancelled', '#B91C1C', '#FEE2E2'], ['Checked-in', '#0369A1', '#E0F2FE']].map(([t, c, b]) => (
              <span key={t} style={{ fontSize: 10, fontWeight: 600, color: c, background: b, padding: '3px 9px', borderRadius: 999 }}>{t}</span>
            ))}
          </div>
          {/* input */}
          <div style={{ height: 34, borderRadius: 8, border: `1px solid ${p.border}`, background: p.surface, display: 'flex', alignItems: 'center', padding: '0 10px', fontSize: 11, color: p.muted }}>Pilih tujuan trip</div>
          {/* buttons */}
          <div style={{ display: 'flex', gap: 7, marginTop: 'auto' }}>
            <span style={{ background: p.primary, color: '#fff', fontSize: 11.5, fontWeight: 500, padding: '8px 14px', borderRadius: 8 }}>Booking</span>
            <span style={{ background: p.surface, color: p.text, border: `1px solid ${p.border}`, fontSize: 11.5, fontWeight: 500, padding: '8px 14px', borderRadius: 8 }}>Detail</span>
            <span style={{ background: 'transparent', color: p.primary, fontSize: 11.5, fontWeight: 600, padding: '8px 10px' }}>Cek Booking</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaletteCard({ p, idx }) {
  return (
    <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e8edf1', boxShadow: '0 1px 3px rgba(15,23,42,.05)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '20px 26px', borderBottom: '1px solid #eef2f5' }}>
        <div style={{ width: 30, height: 30, borderRadius: 9, background: p.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{idx + 1}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: '#0f172a', letterSpacing: '-.01em' }}>{p.name}</h3>
            <span style={{ fontSize: 11, fontWeight: 600, color: p.primarySoftText, background: p.primarySoft, padding: '3px 10px', borderRadius: 999 }}>{p.tag}</span>
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 13, color: '#64748b', lineHeight: 1.55, maxWidth: 720 }}>{p.why}</p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 28, padding: 26, alignItems: 'stretch', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignContent: 'flex-start', maxWidth: 420 }}>
          <Swatch hex={p.primary} label="Primary" />
          <Swatch hex={p.primaryDark} label="Primary hover" />
          <Swatch hex={p.deep} label="Deep / hero" />
          <Swatch hex={p.accent} label="Accent" />
          <Swatch hex={p.text} label="Teks" />
          <Swatch hex={p.muted} label="Muted" />
          <Swatch hex={p.border} label="Border" ring />
          <Swatch hex={p.bg} label="Background" ring />
        </div>
        <MiniPreview p={p} />
      </div>
    </div>
  );
}

function PaletteExplorer() {
  return (
    <div style={{ fontFamily: "'Poppins',sans-serif", background: '#f0f3f6', minHeight: '100vh', padding: '40px 40px 64px', WebkitFontSmoothing: 'antialiased' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <Logo size={38} />
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 600, color: '#0f172a', letterSpacing: '-.02em', margin: '18px 0 8px' }}>Pilihan Palet Warna</h1>
        <p style={{ fontSize: 15, color: '#64748b', maxWidth: 680, margin: '0 0 32px', lineHeight: 1.6 }}>
          Empat arah yang lebih modern, semuanya tetap selaras dengan logo Tripin (teal + matahari hangat). Tiap opsi diterapkan ke hero, kartu tour, badge status, dan tombol. Pilih satu — saya terapkan ke seluruh website.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {PALETTES.map((p, i) => <PaletteCard key={p.id} p={p} idx={i} />)}
        </div>
        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 28, textAlign: 'center' }}>Semantic colors (success / warning / danger / info) tetap sama di semua opsi untuk konsistensi status booking.</p>
      </div>
    </div>
  );
}

Object.assign(window, { PaletteExplorer, PALETTES });
