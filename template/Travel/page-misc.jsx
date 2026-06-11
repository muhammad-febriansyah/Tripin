// page-misc.jsx — Payment instructions (QRIS/Transfer ×desktop+mobile), Cek Booking (form/result), 404

function FakeQR({ size = 200 }) {
  // deterministic pseudo-random module grid
  const n = 21; const cell = size / n;
  const rnd = (i, j) => ((i * 73 + j * 31 + i * j * 7) % 10) > 4;
  const finder = (x, y) => (
    <g key={x + '' + y}>
      <rect x={x * cell} y={y * cell} width={cell * 7} height={cell * 7} fill="#0F172A" />
      <rect x={(x + 1) * cell} y={(y + 1) * cell} width={cell * 5} height={cell * 5} fill="#fff" />
      <rect x={(x + 2) * cell} y={(y + 2) * cell} width={cell * 3} height={cell * 3} fill="#0F172A" />
    </g>
  );
  const inFinder = (i, j) => (i < 7 && j < 7) || (i > n - 8 && j < 7) || (i < 7 && j > n - 8);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <rect width={size} height={size} fill="#fff" />
      {Array.from({ length: n }).map((_, i) => Array.from({ length: n }).map((_, j) => (
        !inFinder(i, j) && rnd(i, j) ? <rect key={i + '-' + j} x={i * cell} y={j * cell} width={cell} height={cell} fill="#0F172A" /> : null
      )))}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  );
}

function PayShell({ children, width = 560 }) {
  return (
    <div className="tp" style={{ minHeight: 700 }}>
      <header style={{ height: 64, background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 56px' }}><Logo size={32} /></header>
      <div style={{ maxWidth: width, margin: '0 auto', padding: '40px 24px 64px' }}>{children}</div>
    </div>
  );
}

function PayHeader() {
  return (
    <div style={{ textAlign: 'center', marginBottom: 28 }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
        <Icon name="circleCheck" size={36} color="var(--primary)" />
      </div>
      <h1 style={{ fontSize: 26 }}>Booking Berhasil Dibuat</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>Selesaikan pembayaran sebelum batas waktu agar seat-mu aman.</p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1.5px dashed #cbd5e1', borderRadius: 10, padding: '8px 14px' }}>
          <span className="num" style={{ fontWeight: 600, fontSize: 15, letterSpacing: '.02em' }}>BKG-20260607-0012</span>
          <button className="tp-btn tp-btn--ghost tp-btn--iconsm" style={{ color: 'var(--primary)' }}><Icon name="copy" size={15} /></button>
        </div>
      </div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 16, background: '#fef2f2', color: 'var(--danger)', padding: '8px 14px', borderRadius: 999, fontSize: 13, fontWeight: 500 }}>
        <Icon name="clock" size={15} />Selesaikan pembayaran dalam <span className="num" style={{ fontWeight: 600 }}>23:59:12</span>
      </div>
      <div style={{ marginTop: 22 }}>
        <div className="tp-help">Total tagihan (DP 30%)</div>
        <div style={{ fontSize: 34, fontWeight: 600, color: 'var(--text)' }} className="num">Rp 285.000</div>
      </div>
    </div>
  );
}

function PaymentQRIS() {
  return (
    <PayShell>
      <PayHeader />
      <div className="tp-card" style={{ padding: 28, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 18, fontSize: 13, fontWeight: 600, color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px' }}>
          <span style={{ color: '#E11D48', fontWeight: 800, fontSize: 14, letterSpacing: '-.02em' }}>QRIS</span> Scan untuk bayar
        </div>
        <div style={{ display: 'inline-block', padding: 16, border: '1px solid var(--border)', borderRadius: 16 }}><FakeQR size={210} /></div>
        <p className="muted" style={{ fontSize: 13, marginTop: 16, maxWidth: 360, marginInline: 'auto' }}>Buka aplikasi e-wallet atau m-banking, pilih bayar QRIS, lalu scan kode di atas.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 22 }}>
          <Btn variant="outline" icon="refresh">Cek Status Pembayaran</Btn>
          <Btn variant="ghost" icon="download" style={{ color: 'var(--primary)' }}>Download QR</Btn>
        </div>
      </div>
    </PayShell>
  );
}

function PaymentQRISExpired() {
  return (
    <PayShell>
      <PayHeader />
      <div className="tp-card" style={{ padding: 28, textAlign: 'center' }}>
        <div style={{ position: 'relative', display: 'inline-block', padding: 16, border: '1px solid var(--border)', borderRadius: 16 }}>
          <div style={{ filter: 'grayscale(1)', opacity: .35 }}><FakeQR size={210} /></div>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(248,250,252,.7)', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Badge variant="danger" icon="clock" style={{ height: 26 }}>QR Kedaluwarsa</Badge>
            <Btn variant="primary" size="sm" icon="refresh">Buat QR Baru</Btn>
          </div>
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: 16 }}>Kode QR sudah tidak berlaku. Buat QR baru untuk melanjutkan pembayaran.</p>
      </div>
    </PayShell>
  );
}

function BankRow({ bank, no, name }) {
  return (
    <div className="tp-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 52, height: 36, borderRadius: 8, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: 'var(--navy)', flex: '0 0 auto' }}>{bank}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="num" style={{ fontWeight: 600, fontSize: 15.5 }}>{no}</span>
          <button className="tp-btn tp-btn--ghost tp-btn--iconsm" style={{ color: 'var(--primary)', width: 26, height: 26 }}><Icon name="copy" size={14} /></button>
        </div>
        <div className="muted" style={{ fontSize: 12.5 }}>a.n. {name}</div>
      </div>
    </div>
  );
}

function PaymentTransfer({ sent }) {
  return (
    <PayShell>
      <PayHeader />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 2 }}>Transfer ke salah satu rekening berikut</div>
        <BankRow bank="BCA" no="1234567890" name="PT Tripin Bahari" />
        <BankRow bank="MANDIRI" no="9876543210" name="PT Tripin Bahari" />
      </div>
      <div className="tp-card" style={{ padding: 22, marginTop: 20 }}>
        <h3 style={{ fontSize: 16, marginBottom: 4 }}>Upload Bukti Transfer</h3>
        <p className="muted" style={{ fontSize: 13, marginBottom: 16 }}>Unggah foto/screenshot bukti transfer untuk diverifikasi admin.</p>
        {sent ? (
          <div style={{ display: 'flex', gap: 12, padding: 14, background: '#fffbeb', border: '1px solid #fcd9a3', borderRadius: 10 }}>
            <Icon name="clock" size={18} color="var(--warning)" />
            <span style={{ fontSize: 13, color: '#92400e', lineHeight: 1.5 }}>Bukti diterima, menunggu verifikasi admin (maks 1×24 jam). Status booking akan diperbarui otomatis.</span>
          </div>
        ) : (
          <>
            <Dropzone hint="JPG / PNG, maks 5 MB" />
            <Btn variant="primary" block icon="send" style={{ marginTop: 16 }}>Kirim Bukti</Btn>
          </>
        )}
      </div>
    </PayShell>
  );
}

// ── Cek Booking ─────────────────────────────────────────────────────────────
function CekForm() {
  return (
    <div className="tp" style={{ minHeight: 700 }}>
      <Navbar active="" />
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '64px 24px' }}>
        <div className="tp-card" style={{ padding: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}><Icon name="ticket" size={26} /></div>
          <h1 style={{ fontSize: 24 }}>Lacak Booking Anda</h1>
          <p className="muted" style={{ fontSize: 14, marginTop: 8, marginBottom: 24 }}>Masukkan kode booking dan nomor HP yang digunakan saat memesan.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Kode Booking" required><Input placeholder="BKG-20260607-0012" /></Field>
            <Field label="No. HP" required><Input lead="phone" placeholder="08123456789" /></Field>
            <Btn variant="primary" block icon="search" style={{ marginTop: 4 }}>Cari Booking</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusTimeline({ current }) {
  const steps = ['Dibuat', 'Dibayar', 'Terkonfirmasi', 'Check-in', 'Selesai'];
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
      {steps.map((s, i) => {
        const done = i <= current;
        return (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: '0 0 auto', width: 72 }}>
              <div style={{ width: 28, height: 28, borderRadius: 14, background: done ? 'var(--primary)' : '#fff', border: `2px solid ${done ? 'var(--primary)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {done ? <Icon name="check" size={14} color="#fff" /> : <span style={{ width: 7, height: 7, borderRadius: 4, background: '#cbd5e1' }} />}
              </div>
              <span style={{ fontSize: 11.5, fontWeight: i === current ? 600 : 500, color: done ? 'var(--text)' : 'var(--muted)', textAlign: 'center' }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: i < current ? 'var(--primary)' : 'var(--border)', marginTop: 13 }} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function PayHistoryRow({ date, method, amount, status, variant }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr auto', gap: 10, alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
      <span className="num">{date}</span><span className="muted">{method}</span><span className="num" style={{ fontWeight: 500 }}>{amount}</span>
      <Badge variant={variant}>{status}</Badge>
    </div>
  );
}

function CekResult() {
  return (
    <div className="tp">
      <Navbar active="" />
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '32px 24px 64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>BKG-20260607-0012</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>Open Trip Pulau Pahawang · 14 Jun 2026</div>
          </div>
          <Badge variant="warning" dot style={{ height: 28, fontSize: 13, padding: '0 14px' }}>DP Terbayar</Badge>
        </div>
        <div className="tp-card" style={{ padding: '28px 32px', marginBottom: 20 }}><StatusTimeline current={1} /></div>
        {/* DP banner */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '16px 20px', background: '#fffbeb', border: '1px solid #fcd9a3', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Icon name="alertTriangle" size={20} color="var(--warning)" />
            <div><div style={{ fontSize: 14, fontWeight: 600, color: '#92400e' }}>Sisa pelunasan Rp 665.000</div><div style={{ fontSize: 12.5, color: '#b45309' }}>Bayar sebelum 20 Jun 2026 agar seat tidak hangus.</div></div>
          </div>
          <Btn variant="primary" icon="wallet">Bayar Pelunasan</Btn>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="tp-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>Rincian Trip</h3>
            {[['Tour', 'Open Trip Pulau Pahawang'], ['Tanggal', '14 Jun 2026, 08:00 WIB'], ['Meeting point', 'Dermaga Ketapang'], ['Peserta', '2 pax']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 12 }}><span className="muted">{k}</span><span style={{ fontWeight: 500, textAlign: 'right' }}>{v}</span></div>
            ))}
            <hr className="tp-divider" style={{ margin: '4px 0 14px' }} />
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>Barang Sewa</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5 }}><span>Snorkel Set Dewasa × 2</span><Badge variant="info">Reserved</Badge></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5 }}><span>Life Jacket × 2</span><Badge variant="info">Reserved</Badge></div>
            </div>
          </div>
          <div className="tp-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 15, marginBottom: 14 }}>Rincian Tagihan</h3>
            {[['Subtotal tour', 'Rp 700.000'], ['Sewa barang', 'Rp 150.000'], ['Deposit', 'Rp 300.000']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 9 }}><span className="muted">{k}</span><span className="num">{v}</span></div>
            ))}
            <hr className="tp-divider" style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}><span style={{ fontWeight: 600 }}>Total</span><span className="num" style={{ fontWeight: 600 }}>Rp 1.150.000</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}><span style={{ color: 'var(--success)' }}>Terbayar</span><span className="num" style={{ color: 'var(--success)', fontWeight: 500 }}>Rp 485.000</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: 'var(--danger)', fontWeight: 600 }}>Sisa tagihan</span><span className="num" style={{ color: 'var(--danger)', fontWeight: 600 }}>Rp 665.000</span></div>
            <h3 style={{ fontSize: 14, margin: '18px 0 4px' }}>Riwayat Pembayaran</h3>
            <PayHistoryRow date="07 Jun 2026" method="QRIS" amount="Rp 285.000" status="Berhasil" variant="success" />
            <PayHistoryRow date="07 Jun 2026" method="QRIS" amount="Rp 200.000" status="Deposit" variant="info" />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

// ── 404 ─────────────────────────────────────────────────────────────────────
function NotFound() {
  return (
    <div className="tp" style={{ minHeight: 640, display: 'flex', flexDirection: 'column' }}>
      <header style={{ height: 72, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 56px', background: '#fff' }}><Logo size={34} /></header>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 40 }}>
        <div style={{ width: 96, height: 96, borderRadius: 28, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 26 }}><Icon name="compass" size={48} strokeWidth={1.6} /></div>
        <div style={{ fontSize: 64, fontWeight: 700, color: 'var(--navy)', lineHeight: 1 }} className="num">404</div>
        <h1 style={{ fontSize: 24, marginTop: 14 }}>Halaman tidak ditemukan</h1>
        <p className="muted" style={{ fontSize: 15, marginTop: 10, maxWidth: 400 }}>Sepertinya kamu tersesat di laut lepas. Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
        <div style={{ marginTop: 26 }}><Btn variant="primary" size="lg" icon="arrowLeft">Kembali ke Beranda</Btn></div>
      </div>
    </div>
  );
}

function PaymentMobile() {
  return (
    <div className="tp" style={{ width: 390, minHeight: 760 }}>
      <header style={{ height: 56, background: '#fff', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 18px' }}><Logo size={28} /></header>
      <div style={{ padding: '28px 20px 40px', textAlign: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><Icon name="circleCheck" size={30} color="var(--primary)" /></div>
        <h1 style={{ fontSize: 21 }}>Booking Berhasil</h1>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 14, border: '1.5px dashed #cbd5e1', borderRadius: 9, padding: '7px 12px' }}>
          <span className="num" style={{ fontWeight: 600, fontSize: 13.5 }}>BKG-20260607-0012</span>
          <Icon name="copy" size={14} color="var(--primary)" />
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 14, background: '#fef2f2', color: 'var(--danger)', padding: '7px 13px', borderRadius: 999, fontSize: 12.5, fontWeight: 500 }}>
          <Icon name="clock" size={14} /><span className="num" style={{ fontWeight: 600 }}>23:59:12</span>
        </div>
        <div style={{ marginTop: 18 }}><div className="tp-help">Total tagihan (DP 30%)</div><div className="num" style={{ fontSize: 28, fontWeight: 600 }}>Rp 285.000</div></div>
        <div className="tp-card" style={{ padding: 22, marginTop: 22 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 14, fontSize: 12.5, fontWeight: 600, border: '1px solid var(--border)', borderRadius: 8, padding: '5px 11px' }}><span style={{ color: '#E11D48', fontWeight: 800 }}>QRIS</span> Scan untuk bayar</div>
          <div style={{ display: 'inline-block', padding: 12, border: '1px solid var(--border)', borderRadius: 14 }}><FakeQR size={180} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
            <Btn variant="outline" icon="refresh" block>Cek Status Pembayaran</Btn>
            <Btn variant="ghost" icon="download" block style={{ color: 'var(--primary)' }}>Download QR</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { PaymentQRIS, PaymentQRISExpired, PaymentTransfer, PaymentMobile, CekForm, CekResult, NotFound, FakeQR });
