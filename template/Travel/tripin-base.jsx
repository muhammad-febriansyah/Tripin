// tripin-base.jsx — shared tokens, logo, lucide icons, shadcn-style components.
// Exports to window: TPStyle (auto-injected), Logo, Icon, Btn, Badge, Chip,
// Field, Input, Select, Textarea, Dropzone, Stepper, Toast, AlertDialog, Avatar.

// ── One-time CSS injection (scoped under .tp) ─────────────────────────────
if (typeof document !== 'undefined' && !document.getElementById('tp-styles')) {
  const s = document.createElement('style');
  s.id = 'tp-styles';
  s.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
  .tp{
    --primary:#0FB07C; --primary-hover:#0C8B63; --primary-soft:#D8F3E7; --primary-soft-text:#0B7B57;
    --primary-faint:#F0FBF6; --primary-ring:rgba(15,176,124,.20);
    --deep:#0B3B33; --navy:#0B3B33; --accent:#F6B23C; --accent-soft:#FCEDCD; --accent-soft-text:#A9760F;
    --text:#11241F; --muted:#5E7670; --border:#E5ECE8; --bg:#F4F8F6; --surface:#FFFFFF;
    --success:#16A34A; --warning:#D97706; --danger:#DC2626; --info:#0284C7;
    --sh-sm:0 1px 2px rgba(16,40,34,.05), 0 1px 3px rgba(16,40,34,.04);
    --sh-md:0 2px 6px -1px rgba(16,40,34,.06), 0 14px 30px -10px rgba(16,40,34,.12);
    --sh-lg:0 28px 64px -18px rgba(11,59,51,.24);
    --r-card:18px; --r-ctl:10px;
    font-family:'Poppins',system-ui,sans-serif; color:var(--text);
    background:var(--bg); -webkit-font-smoothing:antialiased; box-sizing:border-box;
    line-height:1.5; font-size:15px;
  }
  .tp *{box-sizing:border-box; margin:0; padding:0;}
  .tp h1,.tp h2,.tp h3,.tp h4{font-weight:600; letter-spacing:-0.022em; line-height:1.15;}
  .tp h1{font-weight:700;}
  .tp .num{font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:-0.01em;}
  .tp .muted{color:var(--muted);}
  .tp a{color:var(--primary); text-decoration:none;}

  /* Buttons */
  .tp-btn{display:inline-flex; align-items:center; justify-content:center; gap:8px;
    height:42px; padding:0 18px; border-radius:var(--r-ctl); font-family:inherit; font-size:14px;
    font-weight:600; border:1px solid transparent; cursor:pointer; white-space:nowrap;
    transition:background .16s,border-color .16s,color .16s,box-shadow .16s,transform .08s; line-height:1;}
  .tp-btn:active{transform:translateY(.5px);}
  .tp-btn svg{flex:0 0 auto;}
  .tp-btn--primary{background:var(--primary); color:#fff; box-shadow:0 1px 2px rgba(11,59,51,.14), 0 8px 18px -6px var(--primary-ring);}
  .tp-btn--primary:hover{background:var(--primary-hover); box-shadow:0 1px 2px rgba(11,59,51,.18), 0 10px 22px -6px var(--primary-ring);}
  .tp-btn--outline{background:#fff; color:var(--text); border-color:var(--border); box-shadow:var(--sh-sm);}
  .tp-btn--outline:hover{background:var(--primary-faint); border-color:#cfe0d9; color:var(--primary-soft-text);}
  .tp-btn--ghost{background:transparent; color:var(--text);}
  .tp-btn--ghost:hover{background:var(--primary-faint); color:var(--primary-soft-text);}
  .tp-btn--danger{background:#fff; color:var(--danger); border-color:#f6caca;}
  .tp-btn--danger:hover{background:#fef2f2;}
  .tp-btn--dangersolid{background:var(--danger); color:#fff; box-shadow:0 8px 18px -6px rgba(220,38,38,.3);}
  .tp-btn--white{background:#fff; color:var(--deep); box-shadow:0 1px 2px rgba(0,0,0,.08), 0 8px 20px -6px rgba(0,0,0,.18);}
  .tp-btn--white:hover{background:#f7faf9;}
  .tp-btn--amber{background:#fff; color:var(--warning); border-color:#f3d49a;}
  .tp-btn--sm{height:34px; padding:0 13px; font-size:13px; border-radius:8px; gap:6px;}
  .tp-btn--lg{height:50px; padding:0 24px; font-size:15px; border-radius:12px;}
  .tp-btn--icon{width:38px; height:38px; padding:0;}
  .tp-btn--iconsm{width:32px; height:32px; padding:0; border-radius:8px;}
  .tp-btn--block{width:100%;}
  .tp-btn:disabled,.tp-btn[data-disabled]{opacity:.6; cursor:not-allowed;}

  /* Badges */
  .tp-badge{display:inline-flex; align-items:center; gap:5px; height:23px; padding:0 10px;
    border-radius:999px; font-size:12px; font-weight:600; line-height:1; white-space:nowrap;}
  .tp-badge svg{width:12px; height:12px;}
  .tp-badge--primary{background:var(--primary-soft); color:var(--primary-soft-text);}
  .tp-badge--primarysoft{background:var(--primary-soft); color:var(--primary-soft-text);}
  .tp-badge--amber{background:var(--accent-soft); color:var(--accent-soft-text);}
  .tp-badge--navy{background:#E1EFEA; color:var(--deep);}
  .tp-badge--success{background:#DCFCE7; color:#15803D;}
  .tp-badge--warning{background:#FEF3C7; color:#B45309;}
  .tp-badge--danger{background:#FEE2E2; color:#B91C1C;}
  .tp-badge--info{background:#E0F2FE; color:#0369A1;}
  .tp-badge--muted{background:#EEF2F0; color:#5E7670;}
  .tp-badge--outline{background:#fff; border:1px solid var(--border); color:var(--text);}

  /* Cards & surfaces */
  .tp-card{background:var(--surface); border:1px solid var(--border); border-radius:var(--r-card);
    box-shadow:var(--sh-sm);}
  .tp-card--hover{transition:box-shadow .2s,transform .2s,border-color .2s;}
  .tp-card--hover:hover{box-shadow:var(--sh-md); transform:translateY(-3px); border-color:#d6e3dd;}

  /* Form fields */
  .tp-field{display:flex; flex-direction:column; gap:7px;}
  .tp-label{font-size:13px; font-weight:600; color:var(--text);}
  .tp-label .req{color:var(--danger); margin-left:2px;}
  .tp-input,.tp-select,.tp-textarea{width:100%; height:42px; padding:0 13px; border:1px solid var(--border);
    border-radius:var(--r-ctl); font-family:inherit; font-size:14px; color:var(--text); background:#fff;
    outline:none; transition:border-color .15s,box-shadow .15s;}
  .tp-input::placeholder,.tp-textarea::placeholder{color:#9fb0aa;}
  .tp-input:focus,.tp-select:focus,.tp-textarea:focus{border-color:var(--primary); box-shadow:0 0 0 3.5px var(--primary-ring);}
  .tp-textarea{height:auto; min-height:92px; padding:11px 13px; resize:none; line-height:1.5;}
  .tp-input--err,.tp-textarea--err{border-color:var(--danger); box-shadow:0 0 0 3.5px rgba(220,38,38,.12);}
  .tp-err{font-size:12px; color:var(--danger); display:flex; align-items:center; gap:4px;}
  .tp-help{font-size:12px; color:var(--muted);}
  .tp-inputwrap{position:relative; display:flex; align-items:center;}
  .tp-inputwrap .tp-input{padding-left:40px;}
  .tp-inputwrap .lead{position:absolute; left:13px; color:#9fb0aa; display:flex; pointer-events:none;}
  .tp-prefix{position:relative;}
  .tp-prefix .pfx{position:absolute; left:13px; top:50%; transform:translateY(-50%); color:var(--muted); font-size:14px; font-weight:500;}
  .tp-prefix .tp-input{padding-left:36px;}

  /* Misc */
  .tp-divider{height:1px; background:var(--border); border:0;}
  .tp-eyebrow{color:var(--primary-soft-text); font-size:12.5px; font-weight:600; letter-spacing:.08em; text-transform:uppercase;}
  `;
  document.head.appendChild(s);
}

// ── Lucide-style icons (24×24 stroke) ─────────────────────────────────────
const ICONS = {
  search: 'M21 21l-4.34-4.34M11 19a8 8 0 100-16 8 8 0 000 16z',
  searchX: 'M13.5 8.5l-5 5M8.5 8.5l5 5M21 21l-4.34-4.34M11 19a8 8 0 100-16 8 8 0 000 16z',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  arrowLeft: 'M19 12H5M12 19l-7-7 7-7',
  arrowRight: 'M5 12h14M12 5l7 7-7 7',
  arrowUpRight: 'M7 17L17 7M7 7h10v10',
  chevronRight: 'M9 18l6-6-6-6',
  chevronLeft: 'M15 18l-6-6 6-6',
  chevronDown: 'M6 9l6 6 6-6',
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18M6 6l12 12',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  mapPin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1116 0zM12 13a3 3 0 100-6 3 3 0 000 6z',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  calendarCheck: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM9 16l2 2 4-4',
  calendarClock: 'M21 7.5V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h6M16 2v4M8 2v4M3 10h18M18 21a4 4 0 100-8 4 4 0 000 8zM18 16.5V18l1 1',
  calendarPlus: 'M8 2v4M16 2v4M3 10h18M21 13V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h7M16 19h6M19 16v6',
  circleCheck: 'M12 22a10 10 0 100-20 10 10 0 000 20zM9 12l2 2 4-4',
  trash: 'M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M10 11v6M14 11v6',
  pencil: 'M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M9.88 9.88a3 3 0 104.24 4.24M10.73 5.08A10.43 10.43 0 0112 5c6.5 0 10 7 10 7a13.16 13.16 0 01-1.67 2.68M6.6 6.6A13.34 13.34 0 002 12s3.5 7 10 7a9.74 9.74 0 005.4-1.6M2 2l20 20',
  download: 'M12 3v12M8 11l4 4 4-4M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4',
  upload: 'M12 15V3M8 7l4-4 4 4M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4',
  save: 'M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8',
  loader: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83',
  refresh: 'M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 01-9 9 9.75 9.75 0 01-6.74-2.74L3 16M8 16H3v5',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  copy: 'M9 9h11a2 2 0 012 2v9a2 2 0 01-2 2h-9a2 2 0 01-2-2V9zM5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1',
  compass: 'M12 22a10 10 0 100-20 10 10 0 000 20zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z',
  star: 'M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z',
  users: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  user: 'M19 21v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  messageCircle: 'M7.9 20A9 9 0 104 16.1L2 22z',
  phone: 'M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z',
  mail: 'M2 6a2 2 0 012-2h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM22 7l-10 6L2 7',
  menu: 'M4 6h16M4 12h16M4 18h16',
  ship: 'M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.3 0 1.9.5 2.5 1M19.38 20A11.6 11.6 0 0021 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76M12 10V2M8 2h8',
  package: 'M16.5 9.4L7.5 4.21M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12',
  packageCheck: 'M16 16l2 2 4-4M21 10V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l2-1.14M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  shieldCheck: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  anchor: 'M12 22V8M5 12H2a10 10 0 0020 0h-3M12 8a3 3 0 100-6 3 3 0 000 6z',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  waves: 'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
  palmtree: 'M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4M13 7.14A5.82 5.82 0 0116.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35zM11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14',
  fish: 'M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6zM18 12v.5M16 17.93a9.77 9.77 0 010-11.86M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33M10.46 7.26L10.2 5.88a1 1 0 011.7-.9l.4.74M16.07 17.51l.26 1.38a1 1 0 01-1.7.9l-.4-.74',
  glasses: 'M6 14a3 3 0 100-6 3 3 0 000 6zM18 14a3 3 0 100-6 3 3 0 000 6zM3 11l2-7M21 11l-2-7M9 12h6',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2h-3l-2.5-3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  backpack: 'M4 10a4 4 0 014-4h8a4 4 0 014 4v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8zM8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M8 21v-5a2 2 0 012-2h4a2 2 0 012 2v5M8 18h8',
  gripVertical: 'M9 5a1 1 0 100-2 1 1 0 000 2zM9 13a1 1 0 100-2 1 1 0 000 2zM9 21a1 1 0 100-2 1 1 0 000 2zM15 5a1 1 0 100-2 1 1 0 000 2zM15 13a1 1 0 100-2 1 1 0 000 2zM15 21a1 1 0 100-2 1 1 0 000 2z',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01',
  alertTriangle: 'M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01',
  xCircle: 'M12 22a10 10 0 100-20 10 10 0 000 20zM15 9l-6 6M9 9l6 6',
  logIn: 'M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3',
  wallet: 'M19 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-2M3 7h16a2 2 0 012 2v2M18 12a1 1 0 100 2 1 1 0 000-2z',
  banknote: 'M2 6a2 2 0 012-2h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM12 16a4 4 0 100-8 4 4 0 000 8zM6 8v.01M18 16v.01',
  qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v3M17 20h4M20 20v1',
  clipboard: 'M9 2h6a1 1 0 011 1v1a1 1 0 01-1 1H9a1 1 0 01-1-1V3a1 1 0 011-1zM16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2M9 14l2 2 4-4',
  ticket: 'M4 7a2 2 0 00-2 2v1.5a1.5 1.5 0 010 3V15a2 2 0 002 2h16a2 2 0 002-2v-1.5a1.5 1.5 0 010-3V9a2 2 0 00-2-2H4zM12 7v10',
  filter: 'M22 3H2l8 9.46V19l4 2v-8.54L22 3z',
  sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  layoutDashboard: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  tags: 'M9 5H4a2 2 0 00-2 2v5l8 8 7-7-8-8z M7 9h.01 M14 6l6 6-6 6',
  calendarDays: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01',
  bookOpen: 'M12 7v14M3 18a1 1 0 01-1-1V4a1 1 0 011-1h5a4 4 0 014 4 4 4 0 014-4h5a1 1 0 011 1v13a1 1 0 01-1 1h-6a3 3 0 00-3 3 3 3 0 00-3-3z',
  badgeCheck: 'M3.85 8.62a4 4 0 014.78-4.77 4 4 0 016.74 0 4 4 0 014.78 4.78 4 4 0 010 6.74 4 4 0 01-4.77 4.78 4 4 0 01-6.75 0 4 4 0 01-4.78-4.77 4 4 0 010-6.76z M9 12l2 2 4-4',
  barChart: 'M3 3v16a2 2 0 002 2h16 M7 16V9 M12 16v-5 M17 16v-3',
  landmark: 'M3 22h18 M6 18v-7 M10 18v-7 M14 18v-7 M18 18v-7 M4 11h16 M12 2l8 5H4z',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
  history: 'M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8 M3 3v5h5 M12 7v5l4 2',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9',
  bell: 'M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 003.4 0',
  trendingUp: 'M22 7l-8.5 8.5-5-5L2 17 M16 7h6v6',
  trendingDown: 'M22 17l-8.5-8.5-5 5L2 7 M16 17h6v-6',
  chevronsLeft: 'M11 17l-5-5 5-5 M18 17l-5-5 5-5',
  moreVertical: 'M12 13a1 1 0 100-2 1 1 0 000 2z M12 6a1 1 0 100-2 1 1 0 000 2z M12 20a1 1 0 100-2 1 1 0 000 2z',
  arrowUp: 'M12 19V5 M5 12l7-7 7 7',
};

function Icon({ name, size = 18, color = 'currentColor', strokeWidth = 2, fill = 'none', style, className }) {
  const d = ICONS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color}
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      style={style} className={className} aria-hidden="true">
      {d.split('|').map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}

// ── Tripin logo (SVG) — badge + wordmark. dark=true → white wordmark ──────
function Logo({ size = 34, wordmark = true, dark = false, sub = false }) {
  const teal = '#0FB07C', amber = '#F6B23C', wave2 = '#7BE0B8';
  const word = dark ? '#fff' : teal;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.32 }}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Tripin">
        <circle cx="50" cy="50" r="46" fill="none" stroke={teal} strokeWidth="4" />
        <clipPath id={'lc' + size}><circle cx="50" cy="50" r="44" /></clipPath>
        <g clipPath={`url(#lc${size})`}>
          <circle cx="62" cy="52" r="11" fill={amber} />
          {/* palm trunk + fronds */}
          <path d="M30 64 C28 52 30 40 33 33" fill="none" stroke={teal} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M33 33 C24 30 17 33 13 40 C20 36 27 37 33 41 Z" fill={teal} />
          <path d="M33 33 C42 28 51 30 55 38 C47 35 39 36 33 41 Z" fill={teal} />
          <path d="M33 33 C32 24 36 18 44 16 C39 23 37 31 36 39 Z" fill={teal} />
          <path d="M33 33 C26 23 18 21 11 24 C20 24 27 29 33 39 Z" fill={teal} />
          {/* mountain */}
          <path d="M20 70 L40 46 L52 62 L62 52 L80 70 Z" fill={teal} />
          {/* waves */}
          <path d="M8 74 C20 68 30 80 42 74 C54 68 64 80 92 72" fill="none" stroke={teal} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M8 82 C20 76 30 88 42 82 C54 76 64 88 92 80" fill="none" stroke={teal} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M6 90 C24 84 40 96 60 90 C74 86 84 90 96 90 L96 100 L6 100 Z" fill={wave2} opacity="0.85" />
        </g>
      </svg>
      {wordmark && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: size * 0.62, color: word, letterSpacing: '-0.01em' }}>Tripin</span>
          {sub && <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 500, fontSize: size * 0.2, letterSpacing: '0.26em', color: dark ? 'rgba(255,255,255,.7)' : teal, marginTop: size * 0.06 }}>SISTEM TRAVEL</span>}
        </div>
      )}
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────────────────
function Btn({ variant = 'primary', size, block, icon, iconRight, loading, disabled, children, style }) {
  const cls = ['tp-btn', `tp-btn--${variant}`];
  if (size) cls.push(`tp-btn--${size}`);
  if (block) cls.push('tp-btn--block');
  const isIconOnly = (variant === 'icon' || size === 'icon' || size === 'iconsm') && !children;
  return (
    <button className={cls.join(' ')} style={style} data-disabled={disabled || loading ? '' : undefined}>
      {loading ? <Icon name="loader" size={size === 'sm' ? 15 : 16} className="tp-spin" />
        : icon ? <Icon name={icon} size={size === 'sm' ? 15 : 16} /> : null}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={size === 'sm' ? 15 : 16} />}
    </button>
  );
}

// icon-only ghost button (table actions)
function IconBtn({ icon, variant = 'ghost', danger, size = 'iconsm', title, color }) {
  return (
    <button className={`tp-btn tp-btn--${variant} tp-btn--${size}`} title={title}
      style={danger ? { color: 'var(--danger)' } : color ? { color } : undefined}>
      <Icon name={icon} size={16} />
    </button>
  );
}

// ── Badge ───────────────────────────────────────────────────────────────
function Badge({ variant = 'muted', icon, dot, children, style }) {
  return (
    <span className={`tp-badge tp-badge--${variant}`} style={style}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 3, background: 'currentColor', flex: '0 0 auto' }} />}
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  );
}

// ── Form primitives ───────────────────────────────────────────────────────
function Field({ label, required, error, help, children }) {
  return (
    <div className="tp-field">
      {label && <label className="tp-label">{label}{required && <span className="req">*</span>}</label>}
      {children}
      {help && !error && <span className="tp-help">{help}</span>}
      {error && <span className="tp-err">{error}</span>}
    </div>
  );
}
function Input({ placeholder, value, error, lead, prefix, suffix, type = 'text', style }) {
  if (prefix) return (
    <div className="tp-prefix"><span className="pfx">{prefix}</span>
      <input className={'tp-input' + (error ? ' tp-input--err' : '')} placeholder={placeholder} defaultValue={value} style={style} readOnly /></div>
  );
  if (lead) return (
    <div className="tp-inputwrap"><span className="lead"><Icon name={lead} size={16} /></span>
      <input className={'tp-input' + (error ? ' tp-input--err' : '')} placeholder={placeholder} defaultValue={value} style={style} readOnly /></div>
  );
  if (suffix) return (
    <div className="tp-prefix" style={{ position: 'relative' }}>
      <input className={'tp-input' + (error ? ' tp-input--err' : '')} placeholder={placeholder} defaultValue={value} style={{ paddingRight: 44, ...style }} readOnly />
      <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 14, fontWeight: 500 }}>{suffix}</span></div>
  );
  return <input className={'tp-input' + (error ? ' tp-input--err' : '')} type={type} placeholder={placeholder} defaultValue={value} style={style} readOnly />;
}
function Select({ placeholder, value, style }) {
  return (
    <div style={{ position: 'relative' }}>
      <div className="tp-select" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: value ? 'var(--text)' : '#94a3b8', ...style }}>{value || placeholder}</div>
      <span style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }}><Icon name="chevronDown" size={16} /></span>
    </div>
  );
}
function Textarea({ placeholder, value, error, rows }) {
  return <textarea className={'tp-textarea' + (error ? ' tp-textarea--err' : '')} placeholder={placeholder} defaultValue={value} style={rows ? { minHeight: rows * 22 + 20 } : undefined} readOnly />;
}
function Dropzone({ label = 'Tarik file ke sini atau klik untuk memilih', hint, height = 130 }) {
  return (
    <div style={{ border: '1.5px dashed #cbd5e1', borderRadius: 12, background: '#f8fafc', height,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--muted)', cursor: 'pointer' }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}><Icon name="upload" size={18} /></div>
      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{label}</span>
      {hint && <span style={{ fontSize: 12 }}>{hint}</span>}
    </div>
  );
}

// ── Image placeholder ──────────────────────────────────────────────────────
function Img({ label, w, h, ratio, radius = 0, dark, style }) {
  const base = dark
    ? { background: 'linear-gradient(135deg,#0B3B33,#127A5B)', color: 'rgba(255,255,255,.62)' }
    : { background: 'repeating-linear-gradient(135deg,#eef3f1,#eef3f1 10px,#e6ede9 10px,#e6ede9 20px)', color: '#9fb0aa' };
  return (
    <div style={{ width: w || '100%', height: h, aspectRatio: ratio, borderRadius: radius, ...base,
      display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', ...style }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', padding: 8 }}>
        <Icon name="camera" size={20} color={dark ? 'rgba(255,255,255,.55)' : '#b6c2cf'} />
        {label && <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: '.02em' }}>{label}</span>}
      </div>
    </div>
  );
}

// spinner keyframes
if (typeof document !== 'undefined' && !document.getElementById('tp-spin')) {
  const s = document.createElement('style'); s.id = 'tp-spin';
  s.textContent = '@keyframes tpspin{to{transform:rotate(360deg)}}.tp-spin{animation:tpspin 0.9s linear infinite;}';
  document.head.appendChild(s);
}

Object.assign(window, { Icon, Logo, Btn, IconBtn, Badge, Field, Input, Select, Textarea, Dropzone, Img });
