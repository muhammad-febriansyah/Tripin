// page-admin.jsx — Admin login + shell (sidebar/header) + dashboard. Modern, Mint Segar.

// ── Area chart (SVG) ────────────────────────────────────────────────────────
function AreaChart({ data, height = 200, color = 'var(--primary)' }) {
  const W = 640, H = height, pad = 8;
  const max = Math.max(...data), min = Math.min(...data);
  const x = (i) => pad + (i / (data.length - 1)) * (W - pad * 2);
  const y = (v) => H - 10 - ((v - min) / (max - min)) * (H - 34);
  const line = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(1)} ${H} L${x(0).toFixed(1)} ${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height, display: 'block' }}>
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0FB07C" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0FB07C" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#EEF3F1" strokeWidth="1" />)}
      <path d={area} fill="url(#areaFill)" />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => i === data.length - 1 ? <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="#fff" stroke={color} strokeWidth="2.5" /> : null)}
    </svg>
  );
}

// ── Sidebar ─────────────────────────────────────────────────────────────────
const NAV = [
  ['Utama', [['Dashboard', 'layoutDashboard']]],
  ['Master', [['Kategori Tour', 'tags'], ['Tour', 'palmtree'], ['Jadwal Trip', 'calendarDays'], ['Kategori Rental', 'tags'], ['Barang Rental', 'backpack']]],
  ['Transaksi', [['Booking', 'bookOpen'], ['Verifikasi Pembayaran', 'badgeCheck', 3], ['Semua Pembayaran', 'wallet']]],
  ['Operasional', [['Check-in Hari Ini', 'clipboard'], ['Pengembalian Barang', 'packageCheck']]],
  ['Laporan', [['Laporan', 'barChart']]],
  ['Pengaturan', [['Rekening Bank', 'landmark'], ['Settings', 'settings'], ['User & Role', 'users'], ['Log Aktivitas', 'history']]],
];

function Sidebar({ active }) {
  return (
    <aside style={{ width: 264, background: 'var(--deep)', flex: '0 0 auto', display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <div style={{ height: 72, display: 'flex', alignItems: 'center', padding: '0 22px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <Logo size={32} dark />
      </div>
      <nav style={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
        {NAV.map(([group, items]) => (
          <div key={group}>
            <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,.4)', padding: '0 10px 8px' }}>{group}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {items.map(([label, icon, badge]) => {
                const on = label === active;
                return (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 11px', borderRadius: 9, cursor: 'pointer',
                    background: on ? 'rgba(255,255,255,.12)' : 'transparent', position: 'relative',
                    color: on ? '#fff' : 'rgba(255,255,255,.66)', fontWeight: on ? 600 : 500, fontSize: 13.5 }}>
                    {on && <span style={{ position: 'absolute', left: -14, top: 7, bottom: 7, width: 3, borderRadius: 2, background: 'var(--primary)' }} />}
                    <Icon name={icon} size={17.5} color={on ? '#7BE0B8' : 'rgba(255,255,255,.6)'} />
                    <span style={{ flex: 1 }}>{label}</span>
                    {badge && <span style={{ background: 'var(--danger)', color: '#fff', fontSize: 10.5, fontWeight: 700, minWidth: 18, height: 18, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' }}>{badge}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

function AdminHeader({ crumbs }) {
  return (
    <header style={{ height: 72, background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', flex: '0 0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button className="tp-btn tp-btn--ghost tp-btn--icon"><Icon name="chevronsLeft" size={19} /></button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
          {crumbs.map((c, i) => (
            <React.Fragment key={c}>
              {i > 0 && <Icon name="chevronRight" size={13} color="#cbd5cf" />}
              <span style={{ color: i === crumbs.length - 1 ? 'var(--text)' : 'var(--muted)', fontWeight: i === crumbs.length - 1 ? 600 : 500 }}>{c}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button className="tp-btn tp-btn--ghost tp-btn--icon" style={{ position: 'relative' }}>
          <Icon name="bell" size={19} />
          <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: 4, background: 'var(--danger)', border: '1.5px solid #fff' }} />
        </button>
        <div style={{ width: 1, height: 28, background: 'var(--border)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary-soft)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13.5 }}>RA</div>
          <div style={{ lineHeight: 1.2 }}><div style={{ fontSize: 13.5, fontWeight: 600 }}>Rina Admin</div><div className="muted" style={{ fontSize: 11.5 }}>Superadmin</div></div>
          <Icon name="chevronDown" size={15} color="var(--muted)" />
        </div>
      </div>
    </header>
  );
}

function AdminShell({ active, crumbs, title, desc, action, children }) {
  return (
    <div className="tp" style={{ display: 'flex', minHeight: '100%', background: 'var(--bg)' }}>
      <Sidebar active={active} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AdminHeader crumbs={crumbs} />
        <main style={{ padding: 28, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <h1 style={{ fontSize: 25 }}>{title}</h1>
              {desc && <p className="muted" style={{ fontSize: 14, marginTop: 5 }}>{desc}</p>}
            </div>
            {action}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, delta, deltaUp, sub, accent }) {
  return (
    <div className="tp-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span className="muted" style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
        <div style={{ width: 38, height: 38, borderRadius: 11, background: accent ? 'var(--accent-soft)' : 'var(--primary-soft)', color: accent ? 'var(--accent-soft-text)' : 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={19} /></div>
      </div>
      <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-.02em' }} className="num">{value}</div>
      {delta && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 10 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600, color: deltaUp ? 'var(--success)' : 'var(--danger)', background: deltaUp ? '#DCFCE7' : '#FEE2E2', padding: '3px 8px', borderRadius: 999 }}>
            <Icon name={deltaUp ? 'trendingUp' : 'trendingDown'} size={13} />{delta}
          </span>
          <span className="muted" style={{ fontSize: 12 }}>{sub}</span>
        </div>
      )}
      {!delta && sub && <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>{sub}</div>}
    </div>
  );
}

function MiniRow({ cells, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: '1px solid var(--border)' }}>
      {cells}
      <div style={{ marginLeft: 'auto' }}>{action}</div>
    </div>
  );
}

function CardHead({ title, link }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
      <h3 style={{ fontSize: 15.5 }}>{title}</h3>
      {link && <a style={{ fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}>{link}<Icon name="arrowRight" size={13} /></a>}
    </div>
  );
}

function Dashboard() {
  const rev = [12, 18, 15, 22, 20, 28, 24, 30, 27, 35, 31, 38, 30, 42, 39, 45, 42, 50, 47, 44, 52, 49, 58, 60, 55, 64, 61, 70, 66, 74];
  const upcoming = [
    ['12 Jun', 'Open Trip Pahawang', 14, 15], ['13 Jun', 'Island Hopping Seribu', 9, 12],
    ['14 Jun', 'Sunset Pulau Tegal', 6, 10], ['15 Jun', 'Private Charter Pari', 8, 8],
    ['18 Jun', 'Open Trip Sebesi', 4, 15],
  ];
  return (
    <AdminShell active="Dashboard" crumbs={['Dashboard']} title="Dashboard"
      desc="Ringkasan operasional Tripin hari ini, 7 Jun 2026."
      action={<Btn variant="outline" icon="download">Export Laporan</Btn>}>
      {/* stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 18 }}>
        <StatCard icon="calendarCheck" label="Booking Hari Ini" value="18" delta="+12%" deltaUp sub="vs kemarin" />
        <StatCard icon="wallet" label="Pendapatan Bulan Ini" value="Rp 84,2 jt" delta="+8%" deltaUp sub="vs bulan lalu" />
        <StatCard icon="users" label="Pax Minggu Ini" value="142" delta="−3%" sub="vs minggu lalu" />
        <StatCard icon="ship" label="Trip Terdekat" value="Pahawang" sub="12 Jun · 14/15 pax terisi" accent />
      </div>
      {/* row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, marginBottom: 18 }}>
        <div className="tp-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
            <div><h3 style={{ fontSize: 15.5 }}>Pendapatan 30 Hari</h3><div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }} className="num">Rp 84.250.000</div></div>
            <Badge variant="success" icon="trendingUp">+18% MoM</Badge>
          </div>
          <AreaChart data={rev} height={210} />
        </div>
        <div className="tp-card" style={{ padding: 22 }}>
          <CardHead title="Trip 7 Hari ke Depan" />
          <div style={{ marginTop: 8 }}>
            {upcoming.map(([d, t, f, c]) => (
              <div key={t} style={{ padding: '11px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--primary-faint)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary-soft-text)' }}>{d.split(' ')[0]}</span>
                      <span style={{ fontSize: 8.5, color: 'var(--muted)' }}>{d.split(' ')[1]}</span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, maxWidth: 130, lineHeight: 1.3 }}>{t}</div>
                  </div>
                  <span className="num" style={{ fontSize: 12, fontWeight: 600, color: f === c ? 'var(--accent-soft-text)' : 'var(--muted)' }}>{f}/{c}</span>
                </div>
                <div style={{ height: 4, borderRadius: 2, background: '#EEF3F1', marginTop: 8, overflow: 'hidden' }}><div style={{ width: `${(f / c) * 100}%`, height: '100%', background: f === c ? 'var(--accent)' : 'var(--primary)' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* row 3 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        <div className="tp-card" style={{ padding: 22 }}>
          <CardHead title="Menunggu Verifikasi" link="Lihat semua" />
          <div style={{ marginTop: 8 }}>
            {[['PAY-0231', 'Budi Santoso', 'Rp 285.000'], ['PAY-0230', 'Sari Dewi', 'Rp 950.000'], ['PAY-0229', 'Agus P.', 'Rp 315.000']].map(([code, name, amt]) => (
              <MiniRow key={code}
                cells={<>
                  <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>{code}</span>
                  <span style={{ fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
                  <span className="num muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{amt}</span>
                </>}
                action={<Btn variant="outline" size="sm" icon="badgeCheck">Verifikasi</Btn>} />
            ))}
          </div>
        </div>
        <div className="tp-card" style={{ padding: 22 }}>
          <CardHead title="DP Mendekati Deadline" link="Lihat semua" />
          <div style={{ marginTop: 8 }}>
            {[['BKG-0012', 'Budi Santoso', 'Rp 665.000', '20 Jun'], ['BKG-0009', 'Tono W.', 'Rp 420.000', '21 Jun'], ['BKG-0007', 'Maya L.', 'Rp 350.000', '22 Jun']].map(([code, name, amt, dl]) => (
              <MiniRow key={code}
                cells={<>
                  <span className="num" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>{code}</span>
                  <span style={{ fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
                  <span className="num" style={{ fontSize: 12.5, color: 'var(--danger)', fontWeight: 600, whiteSpace: 'nowrap' }}>{amt}</span>
                </>}
                action={<span style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}><Icon name="clock" size={13} />{dl}</span>} />
            ))}
          </div>
        </div>
      </div>
      {/* row 4 */}
      <div className="tp-card" style={{ padding: 22 }}>
        <CardHead title="Barang Belum Kembali" link="Pengembalian Barang" />
        <div style={{ marginTop: 8 }}>
          {[['GoPro Hero 12 · GP12-003', 'BKG-20260601-0004', 'sejak 5 Jun', '2 hari'], ['Snorkel Set Dewasa ×2', 'BKG-20260602-0006', 'sejak 6 Jun', '1 hari']].map(([item, bk, since, late]) => (
            <MiniRow key={bk}
              cells={<>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary-faint)', color: 'var(--primary-soft-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}><Icon name="backpack" size={16} /></div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{item}</span>
                <span className="num muted" style={{ fontSize: 12 }}>{bk}</span>
                <span className="muted" style={{ fontSize: 12 }}>{since}</span>
              </>}
              action={<Badge variant="danger">Telat {late}</Badge>} />
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

// ── Admin Login ─────────────────────────────────────────────────────────────
function AdminLogin() {
  return (
    <div className="tp" style={{ display: 'flex', minHeight: '100%' }}>
      {/* left visual */}
      <div style={{ width: '55%', position: 'relative', overflow: 'hidden', background: 'var(--deep)' }}>
        <Img dark label="FOTO PANTAI FULL-BLEED" style={{ position: 'absolute', inset: 0, height: '100%', borderRadius: 0 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(11,59,51,.78), rgba(11,59,51,.92))' }} />
        <div style={{ position: 'absolute', top: -120, right: -60, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(15,176,124,.3), transparent 65%)' }} />
        <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
          <Logo size={38} dark />
          <div>
            <h1 style={{ fontSize: 40, color: '#fff', lineHeight: 1.12, letterSpacing: '-.03em', maxWidth: 460 }}>Kelola trip-mu,<br />biar laut yang<br />urus sisanya.</h1>
            <p style={{ fontSize: 15.5, color: 'rgba(255,255,255,.72)', marginTop: 18, maxWidth: 420, lineHeight: 1.6 }}>Panel operator Tripin — atur jadwal, booking, pembayaran, dan perlengkapan dalam satu tempat.</p>
            <div style={{ display: 'flex', gap: 28, marginTop: 30 }}>
              {[['12rb+', 'Booking diproses'], ['50+', 'Destinasi aktif'], ['99,9%', 'Uptime sistem']].map(([n, l]) => (
                <div key={l}><div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{n}</div><div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>{l}</div></div>
              ))}
            </div>
          </div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.5)' }}>© 2026 Tripin Sistem Travel</div>
        </div>
      </div>
      {/* right form */}
      <div style={{ width: '45%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, background: '#fff' }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontSize: 27 }}>Masuk ke Tripin</h2>
          <p className="muted" style={{ fontSize: 14.5, marginTop: 8, marginBottom: 30 }}>Selamat datang kembali. Masuk untuk melanjutkan ke panel admin.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Field label="Email" required><Input lead="mail" placeholder="nama@tripin.id" /></Field>
            <Field label="Password" required>
              <div style={{ position: 'relative' }}>
                <Input type="password" placeholder="••••••••" value="rahasia123" style={{ paddingRight: 42 }} />
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}><Icon name="eye" size={17} /></span>
              </div>
            </Field>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <span style={{ width: 18, height: 18, borderRadius: 5, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={12} color="#fff" /></span>
                Ingat saya
              </label>
              <a style={{ fontSize: 13, fontWeight: 600 }}>Lupa password?</a>
            </div>
            <Btn variant="primary" size="lg" block icon="logIn" style={{ marginTop: 4 }}>Masuk</Btn>
          </div>
          <p className="muted" style={{ fontSize: 12.5, textAlign: 'center', marginTop: 24 }}>Akses hanya untuk operator terdaftar Tripin.</p>
        </div>
      </div>
    </div>
  );
}

// Login error variant
function AdminLoginError() {
  return (
    <div className="tp" style={{ display: 'flex', minHeight: '100%' }}>
      <div style={{ width: '55%', position: 'relative', overflow: 'hidden', background: 'var(--deep)' }}>
        <Img dark label="FOTO PANTAI FULL-BLEED" style={{ position: 'absolute', inset: 0, height: '100%', borderRadius: 0 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(11,59,51,.78), rgba(11,59,51,.92))' }} />
        <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
          <Logo size={38} dark />
          <h1 style={{ fontSize: 40, color: '#fff', lineHeight: 1.12, letterSpacing: '-.03em', maxWidth: 460 }}>Kelola trip-mu,<br />biar laut yang<br />urus sisanya.</h1>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.5)' }}>© 2026 Tripin Sistem Travel</div>
        </div>
      </div>
      <div style={{ width: '45%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, background: '#fff' }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontSize: 27 }}>Masuk ke Tripin</h2>
          <p className="muted" style={{ fontSize: 14.5, marginTop: 8, marginBottom: 22 }}>Selamat datang kembali. Masuk untuk melanjutkan.</p>
          <div style={{ display: 'flex', gap: 11, padding: 13, background: '#FEF2F2', border: '1px solid #f6caca', borderRadius: 10, marginBottom: 20 }}>
            <Icon name="xCircle" size={18} color="var(--danger)" />
            <span style={{ fontSize: 13, color: '#b91c1c', fontWeight: 500 }}>email atau password salah</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Field label="Email" required><Input lead="mail" placeholder="nama@tripin.id" value="rina@tripin.id" error /></Field>
            <Field label="Password" required>
              <div style={{ position: 'relative' }}>
                <Input type="password" placeholder="••••••••" value="salah123" error style={{ paddingRight: 42 }} />
                <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', cursor: 'pointer' }}><Icon name="eye" size={17} /></span>
              </div>
            </Field>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <span style={{ width: 18, height: 18, borderRadius: 5, border: '1.5px solid #cbd5cf', display: 'inline-block' }} />Ingat saya
              </label>
              <a style={{ fontSize: 13, fontWeight: 600 }}>Lupa password?</a>
            </div>
            <Btn variant="primary" size="lg" block icon="logIn" style={{ marginTop: 4 }}>Masuk</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard, AdminLogin, AdminLoginError, AdminShell, Sidebar, AreaChart });
