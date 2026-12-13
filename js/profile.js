/* profile.js — the user's profile: identity, stats, consistency, ranks, badges, plan and account.
   Loads after trial.js and before gate.js. Reads state from D (app.js), the helpers in window.NX,
   and the signed-in profile row from Supabase. All of the numbers shown here come from real check-ins. */
(function () {
  const NX = window.NX;
  const A = window.NocturneAuth;
  if (!NX) { console.error('Nocturne profile: app.js helpers (window.NX) are missing.'); return; }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DAY = 864e5;

  /* ---------------------------------------------------------------- icons */
  const I = (p, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const PI = {
    back: I('<path d="m15 18-6-6 6-6"/>', 2),
    chev: I('<path d="m9 6 6 6-6 6"/>', 2),
    pencil: I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    flame: I('<path d="M12 22c4 0 7-3 7-7 0-3.2-2-5.500-3.500-7.500-.4 1.700-1.300 2.800-2.500 3-.2-3.500-1.500-6-4-8 .3 4-4.500 6-4.500 12.500C4.500 19 8 22 12 22Z"/>'),
    moon: I('<path d="M20.200 14.800A8.500 8.500 0 0 1 9.200 3.800a8.500 8.500 0 1 0 11 11Z"/>'),
    sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>'),
    target: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/>'),
    gauge: I('<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/>'),
    check: I('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 2.2),
    lock: I('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    crown: I('<path d="m3 8 4.500 4L12 5l4.500 7L21 8l-2 11H5Z"/>'),
    sparkles: I('<path d="m12 3 1.900 5.600a2 2 0 0 0 1.200 1.200L20.700 12l-5.600 1.900a2 2 0 0 0-1.200 1.200L12 20.700l-1.900-5.600a2 2 0 0 0-1.200-1.200L3.300 12l5.600-1.900a2 2 0 0 0 1.200-1.200L12 3Z"/>'),
    book: I('<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>'),
    calendar: I('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17"/>'),
    bed: I('<path d="M3 19V6"/><path d="M3 15h18v4"/><path d="M21 15v-2.500a3 3 0 0 0-3-3h-7V15"/><circle cx="7" cy="11.500" r="2"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    mail: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 8 8 6 8-6"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500"/>'),
    shield: I('<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
    bulb: I('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3Z"/>'),
    vol: I('<path d="M4 9.500v5h4l5 4v-13l-5 4Z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
    down: I('<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>'),
    up: I('<path d="M12 16V5"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>'),
    out: I('<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M16 8l4 4-4 4M20 12H9"/>'),
    key: I('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>'),
    zap: I('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
    x: I('<path d="M18 6 6 18M6 6l12 12"/>', 2)
  };

  /* ---------------------------------------------------------------- avatar themes */
  const THEMES = [
    { id: 'aurora', n: 'Aurora', a: '#29FDBA', b: '#8B7CFF' },
    { id: 'lagoon', n: 'Lagoon', a: '#38D6F0', b: '#29FDBA' },
    { id: 'dusk', n: 'Dusk', a: '#9A8CFF', b: '#FF9BB5' },
    { id: 'ember', n: 'Ember', a: '#FFC46B', b: '#FF7A59' },
    { id: 'moonlight', n: 'Moonlight', a: '#E8EEF2', b: '#38D6F0' },
    { id: 'orchid', n: 'Orchid', a: '#C8B8FF', b: '#38D6F0' }
  ];
  const theme = id => THEMES.find(t => t.id === id) || THEMES[0];

  /* ---------------------------------------------------------------- state */
  let PROF = null;      // row from public.profiles, when signed in
  let UID = null, EMAIL = '';
  let selDay = null;    // day picked on the heatmap
  let signoutArm = 0;

  const store = () => { D.meP = D.meP || {}; return UID ? (D.meP[UID] = D.meP[UID] || {}) : {}; };

  function ident() {
    const mine = (UID && D.meP && D.meP[UID]) || {};
    const fromEmail = EMAIL ? EMAIL.split('@')[0] : '';
    const name = (mine.name || (PROF && PROF.display_name) || fromEmail || '').trim();
    return { name: name || 'Sleeper', known: !!name, avatar: mine.avatar || 'aurora' };
  }
  const initial = n => (String(n).trim()[0] || 'N').toUpperCase();
  // A guest has no account. nxAuth (gate.js) knows; before it loads, fall back to "no user id".
  const isGuest = () => window.nxAuth && nxAuth.isGuest ? nxAuth.isGuest() : !UID;
  const G = () => window.nxGuest;

  /* ---------------------------------------------------------------- stats from real check-ins */
  function stats() {
    const L = D.logs || {};
    const all = Object.keys(L);
    const keys = all.filter(k => !L[k].demo).sort();
    const set = new Set(keys);
    const total = keys.length;
    const hits = keys.filter(k => L[k].hit).length;

    let cur = 0;
    const d = new Date();
    if (!set.has(NX.dk(d))) d.setDate(d.getDate() - 1);
    while (set.has(NX.dk(d))) { cur++; d.setDate(d.getDate() - 1); }

    let best = 0, run = 0, prev = null;
    keys.forEach(k => {
      const t = new Date(k + 'T12:00');
      run = prev && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = t;
    });

    const recent = keys.slice(-14);
    const gro = recent.map(k => +L[k].gro).filter(Number.isFinite);
    const avg = gro.length ? gro.reduce((s, v) => s + v, 0) / gro.length : null;

    // Bedtime regularity: circular spread of lights-out over the last 14 nights.
    let reg = null;
    const beds = recent.map(k => L[k].bed).filter(Number.isFinite);
    if (beds.length >= 3) {
      const w = 2 * Math.PI / 1440;
      const cx = beds.reduce((s, v) => s + Math.cos(v * w), 0) / beds.length;
      const sy = beds.reduce((s, v) => s + Math.sin(v * w), 0) / beds.length;
      const R = clamp(Math.hypot(cx, sy), 1e-6, 1);
      const sd = Math.sqrt(-2 * Math.log(R)) / w;
      const mean = ((Math.atan2(sy, cx) / w) % 1440 + 1440) % 1440;
      const dev = beds.map(v => { let x = v - mean; while (x > 720) x -= 1440; while (x < -720) x += 1440; return x; });
      const score = Math.round(clamp(100 - sd / 1.5, 0, 100));
      const tier = score >= 85 ? 'Rock steady' : score >= 70 ? 'Steady' : score >= 50 ? 'Drifting' : 'Irregular';
      reg = { score, sd: Math.round(sd), tier, dev, n: beds.length };
    }
    return { L, keys, total, hits, rate: total ? Math.round(hits / total * 100) : null, cur, best, avg, reg, demos: all.length - total };
  }

  /* ---------------------------------------------------------------- badges */
  function badges(st) {
    const r = NX.rk();
    const mastered = (D.mastered || []).length, nIns = NX.INSIGHTS.length;
    const commits = Object.keys(D.commits || {}).length;
    const B = (id, n, d, tone, icon, v, max) => ({ id, n, d, tone, icon, v: Math.min(v, max), max, got: v >= max });
    return [
      B('first', 'First light', 'Log your first morning check-in.', 'amb', 'sun', st.total, 1),
      B('s3', 'Three in a row', 'Check in three days running.', 'amb', 'flame', st.best, 3),
      B('s7', 'Week warrior', 'Reach a 7-day check-in streak.', 'amb', 'flame', st.best, 7),
      B('s14', 'Fortnight', 'Reach a 14-day check-in streak.', 'amb', 'flame', st.best, 14),
      B('n30', 'Lunar month', 'Log 30 nights in total.', 'vio', 'moon', st.total, 30),
      B('t10', 'Bullseye', 'Hit your lights-out target on 10 nights.', 'mint', 'target', st.hits, 10),
      B('steady', 'Steady sleeper', 'Hold a regularity score of 85 or more across at least 7 nights.', 'cy', 'gauge', st.reg && st.reg.n >= 7 ? st.reg.score : 0, 85),
      B('i1', 'Curious mind', 'Master your first Sleep Academy insight.', 'cy', 'bulb', mastered, 1),
      B('iall', 'Sleep scholar', 'Master every Sleep Academy insight.', 'vio', 'book', mastered, nIns),
      B('c1', 'Committed', "Commit to a night's blueprint.", 'mint', 'check', commits, 1),
      B('arch', 'Sleep architect', 'Reach the top rank.', 'vio', 'sparkles', r.i, NX.RANKS.length - 1),
      B('pro', 'Pro member', 'Unlock Nocturne Pro.', 'mint', 'crown', D.pro ? 1 : 0, 1)
    ];
  }

  /* ---------------------------------------------------------------- small renderers */
  function avatar(size, big) {
    const id = ident(), th = theme(id.avatar), r = NX.rk();
    const half = size / 2, rr = half - (big ? 5 : 3);
    const sw = big ? 5 : 2.5;
    const dash = '<svg class="me-ring" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
      '<circle class="trk" cx="' + half + '" cy="' + half + '" r="' + rr + '" stroke-width="' + sw + '"/>' +
      '<circle class="prg" cx="' + half + '" cy="' + half + '" r="' + rr + '" stroke-width="' + sw + '" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - r.p * 100).toFixed(2) + '" transform="rotate(-90 ' + half + ' ' + half + ')"/></svg>';
    const src = PROF && PROF.avatar_path && window.nxPhoto ? window.nxPhoto.photoUrl(PROF.avatar_path) : null;
    const face = src ? '<img class="me-photo" src="' + esc(src) + '" alt="">' :
      (id.known ? '<span class="me-ini">' + esc(initial(id.name)) + '</span>' : '<span class="me-ini me-ini-ic">' + PI.user + '</span>');
    return dash + '<span class="me-face" style="--a:' + th.a + ';--b:' + th.b + '">' + face + '</span>';
  }

  function arcPath(b, w, cx, cy, R) {
    const pt = m => [cx + R * Math.sin(m / 1440 * 2 * Math.PI), cy - R * Math.cos(m / 1440 * 2 * Math.PI)];
    const span = Math.max(30, ((w - b) % 1440 + 1440) % 1440 || 1440);
    const [x1, y1] = pt(b), [x2, y2] = pt(b + span);
    return { d: 'M' + x1.toFixed(2) + ' ' + y1.toFixed(2) + 'A' + R + ' ' + R + ' 0 ' + (span > 720 ? 1 : 0) + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2), s: [x1, y1], e: [x2, y2] };
  }
  const hm = m => { m = Math.round(m); return Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') + 'm' : ''); };

  /* ---------------------------------------------------------------- sections */
  function secHero(st) {
    if (isGuest() && G()) return G().profileHero(avatar(136, true), st);
    const r = NX.rk(), id = ident();
    const since = PROF && PROF.created_at ? new Date(PROF.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : null;
    const plan = D.pro ? (D.trialEnds ? 'Pro trial' : 'Pro') : 'Free';
    const next = r.hi ? NX.RANKS[r.i + 1][1] : null;
    return '<section class="me-card me-hero" data-in style="order:1" aria-label="Your profile">' +
      '<div class="me-aurora" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="me-av me-av-xl">' + avatar(136, true) +
      '<button type="button" class="me-av-edit" data-act="edit" aria-label="Edit profile and avatar">' + PI.pencil + '</button>' +
      '<span class="me-lvl">Lvl ' + (r.i + 1) + '</span></div>' +
      '<h2 class="me-name">' + esc(id.name) + '</h2>' +
      '<p class="me-rank">' + esc(r.name) + '</p>' +
      '<div class="me-chips">' +
      '<span class="me-chip" data-tone="cy">' + PI.moon + esc(NX.chrono()) + '</span>' +
      '<span class="me-chip' + (D.pro ? ' is-pro' : '') + '" data-tone="mint">' + (D.pro ? PI.crown : PI.sparkles) + plan + '</span>' +
      (since ? '<span class="me-chip" data-tone="vio">' + PI.calendar + 'Since ' + esc(since) + '</span>' : '') +
      '</div>' +
      '<div class="me-xp"><div class="me-xp-row"><b class="num"><span data-count="' + D.xp + '">' + D.xp + '</span> XP</b><span>' + (next ? (r.hi - D.xp) + ' to ' + esc(next) : 'Top rank reached') + '</span></div>' +
      '<div class="me-xp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(r.p * 100) + '" aria-label="Progress to next rank"><i style="width:' + (r.p * 100).toFixed(1) + '%"></i></div></div>' +
      '<button type="button" class="btn-sec me-edit" data-act="edit">' + PI.pencil + 'Edit profile</button>' +
      '</section>';
  }

  function secStats(st) {
    const T = (tone, ic, val, dec, suf, lab, sub) =>
      '<div class="me-stat" data-tone="' + tone + '"><span class="me-sic">' + PI[ic] + '</span>' +
      '<b class="me-big">' + (val == null ? '<span class="dash">–</span>' : '<span data-count="' + val + '"' + (dec ? ' data-dec="' + dec + '"' : '') + '>' + (dec ? val.toFixed(dec) : val) + '</span>' + (suf ? '<small>' + suf + '</small>' : '')) + '</b>' +
      '<span class="me-sl">' + lab + '</span><span class="me-ss">' + sub + '</span></div>';
    return '<section class="me-stats" data-in style="order:2" aria-label="Your numbers">' +
      T('amb', 'flame', st.cur, 0, '', 'Day streak', 'Best ' + st.best) +
      T('vio', 'moon', st.total, 0, '', 'Nights logged', st.total ? (st.total === 1 ? '1 morning check-in' : st.total + ' morning check-ins') : 'Start with tonight') +
      T('mint', 'target', st.rate, 0, st.rate == null ? '' : '%', 'On target', st.total ? st.hits + ' of ' + st.total + ' nights' : 'Lights-out goal') +
      T('cy', 'sun', st.avg, 1, st.avg == null ? '' : '/5', 'Grogginess', st.avg == null ? 'Lower is better' : 'Last ' + Math.min(14, st.total) + ' mornings') +
      (isGuest() ? '<p class="gst-devnote">' + PI.lock + '<span>Counted from this device only.</span></p>' : '') +
      '</section>';
  }

  function secMember() {
    if (isGuest() && G()) return G().profilePerks();
    const left = D.trialEnds ? Math.max(0, Math.ceil((new Date(D.trialEnds) - Date.now()) / DAY)) : 0;
    const perks = ['7-night gentle reset', 'Nightstand mode', 'Brown noise & warm rain', 'Habit insights & trends'];
    let body;
    if (D.pro && D.trialEnds) {
      const p = clamp((14 - left) / 14, 0, 1);
      body = '<div class="me-mem-top"><div class="me-mem-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="trk" cx="32" cy="32" r="27" stroke-width="5"/><circle class="prg" cx="32" cy="32" r="27" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - p * 100).toFixed(1) + '" transform="rotate(-90 32 32)"/></svg><b class="num">' + left + '</b></div>' +
        '<div><span class="me-eyebrow">Pro trial</span><h3>' + left + (left === 1 ? ' day' : ' days') + ' left</h3><p>Ends ' + esc(new Date(D.trialEnds).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })) + '. Your data stays in your account either way.</p></div></div>' +
        '<button type="button" class="btn-sec me-wide" data-act="plan">Manage plan' + PI.chev + '</button>';
    } else if (D.pro) {
      body = '<div class="me-mem-top"><span class="me-crown">' + PI.crown + '</span><div><span class="me-eyebrow">Nocturne Pro</span><h3>Active <i class="me-live" aria-hidden="true"></i></h3><p>Everything is unlocked. Thanks for backing Nocturne.</p></div></div>' +
        '<ul class="me-perks">' + perks.map(p => '<li>' + PI.check + p + '</li>').join('') + '</ul>' +
        '<button type="button" class="btn-sec me-wide" data-act="plan">View plan' + PI.chev + '</button>';
    } else {
      body = '<div class="me-mem-top"><span class="me-crown dim">' + PI.sparkles + '</span><div><span class="me-eyebrow free">Free plan</span><h3>Go further with Pro</h3><p>' + (D.trialUsed ? 'Unlock the full toolkit for deeper sleep insight.' : 'Try everything free for 14 days. No card needed.') + '</p></div></div>' +
        '<ul class="me-perks">' + perks.map(p => '<li>' + PI.lock + p + '</li>').join('') + '</ul>' +
        '<button type="button" class="btn-pri me-wide" data-act="plan">' + (D.trialUsed ? 'Unlock Pro' : 'Start free trial') + '</button>';
    }
    return '<section class="me-card me-mem' + (D.pro ? ' on' : '') + '" data-in style="order:3" aria-label="Membership">' + body + '</section>';
  }

  function secConsistency(st) {
    const r = st.reg;
    if (!r) {
      const need = Math.max(0, 3 - st.total);
      return '<section class="me-card" data-in style="order:4" aria-labelledby="meCH"><div class="me-h"><b id="meCH">Bedtime regularity</b></div>' +
        '<div class="me-empty"><span class="me-empty-ic">' + PI.gauge + '</span><div><b>' + (need ? 'Log ' + need + ' more ' + (need === 1 ? 'night' : 'nights') + ' to unlock this' : 'Not enough bedtimes yet') + '</b><p>A steady lights-out is the strongest habit for your body clock. Nocturne measures how closely yours repeats.</p>' +
        '<button type="button" class="btn-sec" data-act="log">Open the morning log</button></div></div></section>';
    }
    const W = 280, h = 64, mid = h / 2;
    const dots = r.dev.map((dv, i) => {
      const x = r.dev.length === 1 ? W / 2 : 8 + i * ((W - 16) / (r.dev.length - 1));
      const y = mid + clamp(dv, -90, 90) / 90 * (mid - 8);
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (i === r.dev.length - 1 ? 5 : 3.5) + '" class="' + (i === r.dev.length - 1 ? 'last' : '') + '"/>';
    }).join('');
    const arcLen = 75;
    return '<section class="me-card" data-in style="order:4" aria-labelledby="meCH"><div class="me-h"><b id="meCH">Bedtime regularity</b><span>Last ' + r.n + ' nights</span></div>' +
      '<div class="me-reg"><div class="me-gauge" role="img" aria-label="Regularity score ' + r.score + ' out of 100">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(135 60 60)"><circle class="trk" cx="60" cy="60" r="50" stroke-width="9" pathLength="100" stroke-dasharray="' + arcLen + ' 100"/>' +
      '<circle class="prg" cx="60" cy="60" r="50" stroke-width="9" pathLength="100" stroke-dasharray="' + arcLen + ' 100" stroke-dashoffset="' + (arcLen - arcLen * r.score / 100).toFixed(2) + '"/></g></svg>' +
      '<div class="me-gnum"><b class="num" data-count="' + r.score + '">' + r.score + '</b><small>of 100</small></div></div>' +
      '<div class="me-reg-tx"><h3>' + r.tier + '</h3><p>Your lights-out drifts about <b class="num">±' + r.sd + ' min</b> from your usual time.</p>' +
      '<svg class="me-dots" viewBox="0 0 ' + W + ' ' + h + '" role="img" aria-label="Bedtime drift for each of the last ' + r.n + ' nights"><line x1="0" x2="' + W + '" y1="' + mid + '" y2="' + mid + '"/>' + dots + '</svg>' +
      '<span class="me-cap">Each dot is one night. The line is your average bedtime.</span></div></div></section>';
  }

  function secHeat(st) {
    const weeks = 13, today = new Date(); today.setHours(12, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - (weeks - 1) * 7 - today.getDay());
    const cells = [], months = [];
    let lastM = -1;
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
        const k = NX.dk(dt), fut = dt > today, lg = st.L[k] && !st.L[k].demo ? st.L[k] : null;
        const cls = fut ? 'f' : lg ? (lg.hit ? 'h' : 'm') : 'n';
        if (d === 0 && dt.getMonth() !== lastM && dt <= today) { months.push([w, dt.toLocaleDateString(undefined, { month: 'short' })]); lastM = dt.getMonth(); }
        const lab = dt.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + (lg ? (lg.hit ? ', on target' : ', logged, missed target') : fut ? '' : ', no check-in');
        cells.push(fut ? '<i class="hc f"></i>' : '<button type="button" class="hc ' + cls + (k === NX.dk(today) ? ' today' : '') + (k === selDay ? ' sel' : '') + '" data-day="' + k + '" tabindex="' + (k === NX.dk(today) ? 0 : -1) + '" aria-label="' + esc(lab) + '"></button>');
      }
    }
    const n = st.keys.filter(k => new Date(k + 'T12:00') >= start).length;
    const mlab = months.map(([w, m]) => '<span style="grid-column:' + (w + 1) + '">' + m + '</span>').join('');
    return '<section class="me-card" data-in style="order:5" aria-labelledby="meHH"><div class="me-h"><b id="meHH">Check-in calendar</b><span>' + n + (n === 1 ? ' check-in' : ' check-ins') + ' · 13 weeks</span></div>' +
      '<div class="me-heat"><div class="me-hm-m" style="--w:' + weeks + '">' + mlab + '</div>' +
      '<div class="me-hm" id="meHm" role="group" aria-label="Check-ins over the last 13 weeks" style="--w:' + weeks + '">' + cells.join('') + '</div></div>' +
      '<p class="me-hm-cap" id="meHmCap" role="status" aria-live="polite">' + dayCaption(selDay, st) + '</p>' +
      '<div class="me-legend"><span><i class="hc h"></i>On target</span><span><i class="hc m"></i>Logged</span><span><i class="hc n"></i>No check-in</span></div>' +
      (st.demos ? '<p class="me-note">Sample nights are left out of your profile.</p>' : '') + '</section>';
  }

  function dayCaption(k, st) {
    if (!k) return st.total ? 'Tap a day to see how that night went.' : 'Your first morning check-in lights up this calendar.';
    const lg = st.L[k] && !st.L[k].demo ? st.L[k] : null;
    const ds = new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    if (!lg) return '<b>' + esc(ds) + '</b> · No check-in';
    const t = Number.isFinite(lg.bed) && Number.isFinite(lg.wake) ? ' · <span class="num">' + esc(fmt(lg.bed)) + ' → ' + esc(fmt(lg.wake)) + '</span>' : '';
    return '<b>' + esc(ds) + '</b> · ' + (lg.hit ? 'On target' : 'Missed target') + (lg.gro ? ' · Grogginess ' + lg.gro + '/5' : '') + t;
  }

  function secRanks() {
    const r = NX.rk();
    const rows = NX.RANKS.map(([xp, name], i) => {
      const st = i < r.i ? 'done' : i === r.i ? 'cur' : 'lock';
      const nxt = NX.RANKS[i + 1];
      return '<li class="me-rk ' + st + '"><span class="me-rk-n">' + (st === 'done' ? PI.check : st === 'lock' ? PI.lock : '<b>' + (i + 1) + '</b>') + '</span>' +
        '<div class="me-rk-b"><div class="me-rk-t"><b>' + esc(name) + '</b><span class="num">' + xp + ' XP</span></div>' +
        (st === 'cur' ? '<div class="me-rk-p"><div class="me-xp-bar" aria-hidden="true"><i style="width:' + (r.p * 100).toFixed(1) + '%"></i></div><small>' + (nxt ? (nxt[0] - D.xp) + ' XP to ' + esc(nxt[1]) : 'You are at the top') + '</small></div>' : '') + '</div></li>';
    }).join('');
    return '<section class="me-card" data-in style="order:6" aria-labelledby="meRH"><div class="me-h"><b id="meRH">Rank journey</b><span>Level ' + (r.i + 1) + ' of ' + NX.RANKS.length + '</span></div>' +
      '<ol class="me-ranks">' + rows + '</ol>' +
      '<div class="me-earn"><span>Earn XP</span><em>Log a night <b>+40</b></em><em>Commit a blueprint <b>+50</b></em><em>Master an insight <b>+25</b></em></div></section>';
  }

  function secBadges(st) {
    const B = badges(st), got = B.filter(b => b.got).length;
    const items = B.map((b, i) => {
      const frac = b.max ? b.v / b.max : 0;
      return '<button type="button" class="me-b ' + (b.got ? 'got' : 'no') + '" data-act="badge" data-i="' + i + '" data-tone="' + b.tone + '" aria-label="' + esc(b.n + (b.got ? ', earned' : ', locked, ' + b.v + ' of ' + b.max)) + '">' +
        '<span class="me-b-m"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="trk" cx="32" cy="32" r="29" stroke-width="3"/>' + (b.got ? '' : '<circle class="prg" cx="32" cy="32" r="29" stroke-width="3" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - frac * 100).toFixed(1) + '" transform="rotate(-90 32 32)"/>') + '</svg>' +
        '<span class="me-b-i">' + (b.got ? PI[b.icon] : PI.lock) + '</span></span>' +
        '<span class="me-b-n">' + esc(b.n) + '</span>' +
        '<span class="me-b-s">' + (b.got ? 'Earned' : b.v + ' / ' + b.max) + '</span></button>';
    }).join('');
    return '<section class="me-card" data-in style="order:7" aria-labelledby="meBH"><div class="me-h"><b id="meBH">Badges</b><span>' + got + ' of ' + B.length + ' earned</span></div><div class="me-badges">' + items + '</div></section>';
  }

  function secSleep() {
    let planned = false;
    try { planned = localStorage.getItem('nocturne_wiz_v4') !== null; } catch (e) {}
    if (!planned || S.goal === 'nap') {
      return '<section class="me-card" data-in style="order:8" aria-labelledby="meSH"><div class="me-h"><b id="meSH">Your sleep profile</b></div>' +
        '<div class="me-empty"><span class="me-empty-ic">' + PI.bed + '</span><div><b>' + (planned ? 'Your current plan is a nap' : 'No schedule yet') + '</b><p>' + (planned ? 'Plan a full night to see your usual sleep window here.' : 'Plan your first night and your usual sleep window shows up here.') + '</p><button type="button" class="btn-sec" data-act="planner">Open the planner</button></div></div></section>';
    }
    const bed = getActiveBed(), wake = S.wake, d = dur();
    const a = arcPath(bed, wake, 60, 60, 46);
    const ticks = [0, 6, 12, 18].map(h => { const an = h / 24 * 2 * Math.PI, x1 = 60 + 53 * Math.sin(an), y1 = 60 - 53 * Math.cos(an), x2 = 60 + 57 * Math.sin(an), y2 = 60 - 57 * Math.cos(an); return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>'; }).join('');
    const row = (ic, k, v) => '<div class="me-kv"><span>' + PI[ic] + k + '</span><b class="num">' + v + '</b></div>';
    return '<section class="me-card" data-in style="order:8" aria-labelledby="meSH"><div class="me-h"><b id="meSH">Your sleep profile</b><span>' + esc(NX.chrono()) + '</span></div>' +
      '<div class="me-sleep"><div class="me-dial"><svg viewBox="0 0 120 120" role="img" aria-label="Sleep window from ' + esc(fmt(bed)) + ' to ' + esc(fmt(wake)) + '"><defs><linearGradient id="meDg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8EEF2"/><stop offset="1" stop-color="#29FDBA"/></linearGradient></defs>' +
      '<circle cx="60" cy="60" r="46" fill="none" class="trk" stroke-width="10"/><g class="tk">' + ticks + '</g>' +
      '<path d="' + a.d + '" fill="none" stroke="url(#meDg)" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="' + a.s[0].toFixed(1) + '" cy="' + a.s[1].toFixed(1) + '" r="4.500" fill="#030412" stroke="#E8EEF2" stroke-width="2"/>' +
      '<circle cx="' + a.e[0].toFixed(1) + '" cy="' + a.e[1].toFixed(1) + '" r="4.500" fill="#29FDBA" stroke="#030412" stroke-width="2"/></svg>' +
      '<div class="me-dc"><b class="num">' + hm(d) + '</b><small>per night</small></div></div>' +
      '<div class="me-kvs">' + row('bed', 'Lights out', esc(fmt(bed))) + row('sun', 'Wake up', esc(fmt(wake))) + row('clock', 'Cycle length', S.cl + ' min') + row('zap', 'Falls asleep in', S.latency + ' min') + '</div></div>' +
      '<button type="button" class="btn-sec me-wide" data-act="planner">Adjust in planner' + PI.chev + '</button></section>';
  }

  function secAccountGuest() {
    const snd = $('#snd') && $('#snd').getAttribute('aria-pressed') === 'true';
    const g = G();
    const row = o => {
      if (o.sw) {
        return '<div class="me-row is-sw" data-tone="' + (o.tone || 'mint') + '"><span class="me-ric">' + PI[o.ic] + '</span>' +
          '<span class="me-rt"><b>' + o.t + '</b><small>' + o.sub + '</small></span>' +
          '<button type="button" class="sw" role="switch" aria-checked="' + !!o.on + '" data-act="' + o.act + '" aria-label="' + esc(o.t) + '"><span class="sw-k"></span></button></div>';
      }
      const tag = o.href ? 'a' : 'button';
      const attr = o.href ? ' href="' + o.href + '"' : ' type="button" data-act="' + o.act + '"';
      return '<' + tag + ' class="me-row"' + attr + ' data-tone="' + (o.tone || 'mint') + '"><span class="me-ric">' + PI[o.ic] + '</span>' +
        '<span class="me-rt"><b>' + o.t + '</b>' + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span>' +
        '<span class="me-rv">' + PI.chev + '</span></' + tag + '>';
    };
    return '<section class="me-card me-acct" data-in style="order:9" aria-label="Account and settings">' +
      '<div class="me-h"><b>Account</b><span class="gst-lockpill">' + PI.lock + 'Guest</span></div><div class="me-list">' +
      g.lockedRow(PI.user, 'Display name and photo', 'Set yours with an account', 'vio', 'Create a free account to set your display name and photo.') +
      g.lockedRow(PI.mail, 'Email and sync', 'Stays on this device now', 'cy', 'Create a free account to sync your progress across devices.') +
      row({ ic: 'mail', t: 'Help & contact', sub: 'Write to the developer', href: '#support', tone: 'cy' }) + '</div>' +
      '<div class="me-h me-h2"><b>Preferences</b></div><div class="me-list">' +
      row({ ic: 'bulb', t: 'Smart contextual tips', sub: 'Gentle nudges while you plan', sw: 1, on: D.tips !== false, act: 'tips', tone: 'amb' }) +
      row({ ic: 'vol', t: 'Dial tick sound', sub: 'A soft click as you turn the dial', sw: 1, on: snd, act: 'sound', tone: 'vio' }) + '</div>' +
      '<div class="me-h me-h2"><b>Data &amp; privacy</b></div><div class="me-list">' +
      row({ ic: 'down', t: 'Export backup', sub: 'Save a copy as a file', act: 'export', tone: 'mint' }) +
      row({ ic: 'up', t: 'Import backup', sub: 'Restore from an exported file', act: 'import', tone: 'cy' }) + '</div>' +
      '<p class="me-priv">' + PI.shield + '<span>As a guest, your check-ins and plan are saved in this browser only. Clearing site data or switching devices removes them. Export a backup, or create an account to keep them safe.</span></p>' +
      '<button type="button" class="btn-pri me-wide gst-bottom" data-auth data-auth-mode="up" data-auth-from="profile-bottom" data-auth-reason="Create a free account to keep your progress safe.">Create free account</button>' +
      '<button type="button" class="gst-signin" data-auth data-auth-mode="in" data-auth-from="profile-bottom">Already have an account? Sign in</button></section>';
  }

  function secAccount() {
    if (isGuest() && G()) return secAccountGuest();
    const id = ident();
    const snd = $('#snd') && $('#snd').getAttribute('aria-pressed') === 'true';
    const row = o => {
      if (o.sw) {
        return '<div class="me-row is-sw" data-tone="' + (o.tone || 'mint') + '"><span class="me-ric">' + PI[o.ic] + '</span>' +
          '<span class="me-rt"><b>' + o.t + '</b><small>' + o.sub + '</small></span>' +
          '<button type="button" class="sw" role="switch" aria-checked="' + !!o.on + '" data-act="' + o.act + '" aria-label="' + esc(o.t) + '"><span class="sw-k"></span></button></div>';
      }
      const tag = o.href ? 'a' : 'button';
      const attr = o.href ? ' href="' + o.href + '"' : ' type="button" data-act="' + o.act + '"';
      return '<' + tag + ' class="me-row"' + attr + ' data-tone="' + (o.tone || 'mint') + '"><span class="me-ric">' + PI[o.ic] + '</span>' +
        '<span class="me-rt"><b>' + o.t + '</b>' + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span>' +
        '<span class="me-rv">' + (o.val ? esc(o.val) : '') + (o.nochev ? '' : PI.chev) + '</span></' + tag + '>';
    };
    const admin = PROF && PROF.role === 'admin' ? row({ ic: 'key', t: 'Admin dashboard', sub: 'Manage users and plans', href: 'admin.html', tone: 'amb' }) : '';
    return '<section class="me-card me-acct" data-in style="order:9" aria-label="Account and settings">' +
      '<div class="me-h"><b>Account</b></div><div class="me-list">' +
      row({ ic: 'user', t: 'Display name', sub: esc(id.name), act: 'edit', tone: 'vio' }) +
      row({ ic: 'mail', t: 'Email', sub: esc(EMAIL || '…'), act: 'copy', tone: 'cy', nochev: true, val: 'Copy' }) +
      row({ ic: 'mail', t: 'Help & contact', sub: 'Write to the developer', href: '#support', tone: 'cy' }) +
      admin + '</div>' +
      '<div class="me-h me-h2"><b>Preferences</b></div><div class="me-list">' +
      row({ ic: 'bulb', t: 'Smart contextual tips', sub: 'Gentle nudges while you plan', sw: 1, on: D.tips !== false, act: 'tips', tone: 'amb' }) +
      row({ ic: 'vol', t: 'Dial tick sound', sub: 'A soft click as you turn the dial', sw: 1, on: snd, act: 'sound', tone: 'vio' }) + '</div>' +
      '<div class="me-h me-h2"><b>Data &amp; privacy</b></div><div class="me-list">' +
      row({ ic: 'down', t: 'Export backup', sub: 'Download your logs as a file', act: 'export', tone: 'mint' }) +
      row({ ic: 'up', t: 'Import backup', sub: 'Restore from an exported file', act: 'import', tone: 'cy' }) + '</div>' +
      '<p class="me-priv">' + PI.shield + '<span>Your check-ins and plan sync to your account, and a copy stays on this device so the planner works offline.</span></p>' +
      '<button type="button" class="me-out" id="meOut" data-act="signout">' + PI.out + '<span>Sign out</span></button></section>';
  }

  /* ---------------------------------------------------------------- render + motion */
  function render(opts) {
    const root = $('#v-me');
    if (!root) return;
    const animate = !(opts && opts.animate === false);
    const st = stats();
    root.innerHTML = '<div class="me">' +
      '<div class="me-bar"><button type="button" class="me-back" data-act="back" aria-label="Back">' + PI.back + '<span>Back</span></button><span class="me-bar-t">Profile</span><span class="me-bar-sp"></span></div>' +
      '<div class="me-grid"><div class="me-col">' + secHero(st) + secMember() + secSleep() + secAccount() + '</div>' +
      '<div class="me-col">' + secStats(st) + secConsistency(st) + secHeat(st) + secRanks() + secBadges(st) + '</div></div></div>';
    syncHeader();
    if (animate) motion(); else countFinal();
  }

  function countFinal() { /* values are already rendered as their final text */ }

  function motion() {
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const G = window.gsap;
    G.fromTo('#v-me [data-in]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', stagger: .06, clearProps: 'opacity,transform' });
    $$('#v-me .me-hero .prg, #v-me .me-gauge .prg, #v-me .me-b .prg, #v-me .me-mem-ring .prg').forEach(c => {
      const to = parseFloat(c.getAttribute('stroke-dashoffset'));
      c.style.strokeDashoffset = 100; G.to(c, { strokeDashoffset: to, duration: 1.1, ease: 'power3.out', delay: .15, onComplete: () => { c.style.strokeDashoffset = ''; } });
    });
    $$('#v-me .me-xp-bar i').forEach(b => { const w = b.style.width; G.fromTo(b, { width: '0%' }, { width: w, duration: .9, ease: 'power3.out', delay: .2 }); });
    $$('#v-me [data-count]').forEach(el => {
      const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, o = { v: 0 };
      if (!Number.isFinite(to) || to === 0) return;
      G.to(o, { v: to, duration: 1, ease: 'power2.out', delay: .15, onUpdate: () => { el.textContent = dec ? o.v.toFixed(dec) : Math.round(o.v); }, onComplete: () => { el.textContent = dec ? to.toFixed(dec) : to; } });
    });
  }

  /* header avatar button: always shows who you are and how close the next rank is */
  function syncHeader() {
    const b = $('#meBtn');
    if (!b) return;
    const r = NX.rk();
    b.innerHTML = avatar(44, false);
    b.setAttribute('aria-label', 'Open profile. ' + ident().name + ', level ' + (r.i + 1) + ', ' + r.name);
  }
  window.nxMeSync = syncHeader;

  /* ---------------------------------------------------------------- sheet (edit profile, badge detail) */
  let sheetEl = null, lastFocus = null;
  function ensureSheet() {
    if (sheetEl) return sheetEl;
    sheetEl = document.createElement('div');
    sheetEl.className = 'me-sheet-wrap';
    sheetEl.hidden = true;
    sheetEl.innerHTML = '<div class="me-scrim" data-act="sheetx"></div><div class="me-sheet" id="meSheet" role="dialog" aria-modal="true" tabindex="-1"><div class="me-grip" aria-hidden="true"><i></i></div><div id="meSheetBody"></div></div>';
    document.body.appendChild(sheetEl);
    sheetEl.addEventListener('click', e => { if (e.target.closest('[data-act="sheetx"]')) closeSheet(); });
    sheetEl.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button:not([disabled]),input,[href]', $('#meSheet')).filter(x => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return sheetEl;
  }
  function openSheet(html, label, focusSel) {
    ensureSheet();
    lastFocus = document.activeElement;
    $('#meSheetBody').innerHTML = html;
    $('#meSheet').setAttribute('aria-label', label);
    sheetEl.hidden = false;
    document.body.classList.add('me-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => sheetEl.classList.add('open')));
    setTimeout(() => { const f = focusSel && $(focusSel, sheetEl); (f || $('#meSheet')).focus(); }, 60);
  }
  function closeSheet() {
    if (!sheetEl || sheetEl.hidden) return;
    sheetEl.classList.remove('open');
    document.body.classList.remove('me-lock');
    setTimeout(() => { sheetEl.hidden = true; $('#meSheetBody').innerHTML = ''; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openEdit() {
    const id = ident();
    const html = '<div class="me-sh-h"><b>Edit profile</b><button type="button" class="icon-btn" data-act="sheetx" aria-label="Close">' + PI.x + '</button></div>' +
      '<div class="me-prev"><div class="me-av" id="mePrev"></div></div>' +
      '<span class="me-lbl">Profile photo</span>' +
      '<div class="me-photo-row"><input id="mePhotoIn" type="file" accept="image/jpeg,image/png,image/webp" hidden>' +
      '<button type="button" class="btn-sec" id="mePhotoBtn">Upload photo</button>' +
      '<button type="button" class="btn-sec" id="mePhotoDel"' + (PROF && PROF.avatar_path ? '' : ' hidden') + '>Remove photo</button></div>' +
      '<small class="me-err" id="mePhotoErr" role="alert"></small>' +
      '<label class="me-lbl" for="meNameIn">Display name</label>' +
      '<input id="meNameIn" class="me-in" type="text" maxlength="40" autocomplete="name" value="' + esc(id.known ? id.name : '') + '" placeholder="What should we call you?">' +
      '<small class="me-err" id="meNameErr" role="alert"></small>' +
      '<span class="me-lbl" id="meThL">Avatar style</span>' +
      '<div class="me-themes" role="radiogroup" aria-labelledby="meThL">' + THEMES.map(t => '<button type="button" role="radio" class="me-th" data-th="' + t.id + '" aria-checked="' + (t.id === id.avatar) + '" aria-label="' + t.n + '" style="--a:' + t.a + ';--b:' + t.b + '"></button>').join('') + '</div>' +
      '<div class="me-sh-f"><button type="button" class="btn-sec" data-act="sheetx">Cancel</button><button type="button" class="btn-pri" id="meSave">Save changes</button></div>';
    openSheet(html, 'Edit profile', '#meNameIn');
    let th = id.avatar;
    let photoPath = (PROF && PROF.avatar_path) || null;
    let photoSrc = (window.nxPhoto && photoPath && window.nxPhoto.photoUrl(photoPath)) || '';
    const paintPrev = () => {
      const nm = $('#meNameIn').value.trim(), t = theme(th), r = NX.rk();
      $('#mePrev').innerHTML = '<svg class="me-ring" viewBox="0 0 96 96" aria-hidden="true"><circle class="trk" cx="48" cy="48" r="44" stroke-width="4"/><circle class="prg" cx="48" cy="48" r="44" stroke-width="4" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - r.p * 100).toFixed(1) + '" transform="rotate(-90 48 48)"/></svg><span class="me-face" style="--a:' + t.a + ';--b:' + t.b + '"><span class="me-ini">' + esc(nm ? initial(nm) : 'N') + '</span></span>';
      if (photoSrc) { const f = $('#mePrev .me-face'); if (f) f.innerHTML = '<img class="me-photo" src="' + esc(photoSrc) + '" alt="">'; }
    };
    paintPrev();
    const body = $('#meSheetBody');
    body.oninput = e => { if (e.target.id === 'meNameIn') { $('#meNameErr').textContent = ''; paintPrev(); } };
    body.onchange = e => { if (e.target.id === 'mePhotoIn') { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) pickPhoto(f); } };
    body.onclick = e => {
      if (e.target.closest('#mePhotoBtn')) { $('#mePhotoIn').click(); return; }
      if (e.target.closest('#mePhotoDel')) { removePhoto(); return; }
      const t = e.target.closest('[data-th]');
      if (t) { th = t.dataset.th; $$('.me-th', body).forEach(x => x.setAttribute('aria-checked', x === t)); paintPrev(); }
      if (e.target.closest('#meSave')) save();
    };
    body.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'meNameIn') { e.preventDefault(); save(); } };
    async function pickPhoto(file) {
      const err = $('#mePhotoErr'); err.textContent = '';
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { err.textContent = 'Use a JPG, PNG or WebP image.'; return; }
      if (file.size > 8 * 1024 * 1024) { err.textContent = 'That image is over 8 MB. Choose a smaller one.'; return; }
      if (!A || !UID || !window.nxPhoto) { err.textContent = 'Sign in to upload a photo.'; return; }
      const btn = $('#mePhotoBtn'); btn.disabled = true; btn.textContent = 'Uploading…';
      try {
        const blob = await window.nxPhoto.squareJpeg(file, 256);
        // show the chosen photo at once, from this device, while it uploads
        const localUrl = URL.createObjectURL(blob);
        photoSrc = localUrl; paintPrev();
        const path = UID + '/' + Date.now() + '.jpg';
        const up = await A.client.storage.from(window.nxPhoto.BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '3600' });
        if (up.error) throw up.error;
        const set = await A.client.rpc('set_my_avatar', { new_path: path });
        if (set.error) { A.client.storage.from(window.nxPhoto.BUCKET).remove([path]).catch(() => {}); throw set.error; }
        URL.revokeObjectURL(localUrl);
        const old = photoPath;
        photoPath = path; photoSrc = window.nxPhoto.photoUrl(path) || '';
        if (PROF) PROF.avatar_path = path;
        if (old) A.client.storage.from(window.nxPhoto.BUCKET).remove([old]).catch(() => {});
        $('#mePhotoDel').hidden = false;
        paintPrev();
        render({ animate: false });
        if (typeof showToast === 'function') showToast('Photo updated');
      } catch (e) {
        err.textContent = window.nxPhoto.friendly(e);
        photoSrc = photoPath ? window.nxPhoto.photoUrl(photoPath) || '' : '';
        paintPrev();
      } finally {
        btn.disabled = false; btn.textContent = 'Upload photo';
      }
    }
    async function removePhoto() {
      if (!photoPath) return;
      const err = $('#mePhotoErr'); err.textContent = '';
      const set = await A.client.rpc('set_my_avatar', { new_path: null });
      if (set.error) { err.textContent = 'Could not remove the photo. Try again.'; return; }
      const old = photoPath;
      photoPath = null; photoSrc = '';
      if (PROF) PROF.avatar_path = null;
      A.client.storage.from(window.nxPhoto.BUCKET).remove([old]).catch(() => {});
      $('#mePhotoDel').hidden = true;
      paintPrev();
      render({ animate: false });
      if (typeof showToast === 'function') showToast('Photo removed');
    }
    async function save() {
      const name = $('#meNameIn').value.trim().replace(/\s+/g, ' ');
      if (!name) { $('#meNameErr').textContent = 'Enter a name.'; $('#meNameIn').focus(); return; }
      const btn = $('#meSave'); btn.disabled = true; btn.textContent = 'Saving…';
      const s = store(); s.name = name; s.avatar = th; sv();
      let synced = false;
      if (A && UID) {
        try {
          const { error } = await A.client.rpc('update_my_display_name', { new_name: name });
          if (!error) { synced = true; if (PROF) PROF.display_name = name; }
          else console.warn('Nocturne: could not sync name to the account.', error.message);
          A.client.auth.updateUser({ data: { name } }).catch(() => {});
        } catch (e) { console.warn(e); }
      }
      closeSheet();
      render({ animate: false });
      if (typeof showToast === 'function') showToast(synced ? 'Profile updated' : 'Profile saved on this device');
    }
  }

  function openBadge(i) {
    const b = badges(stats())[i];
    if (!b) return;
    openSheet('<div class="me-sh-h"><b>Badge</b><button type="button" class="icon-btn" data-act="sheetx" aria-label="Close">' + PI.x + '</button></div>' +
      '<div class="me-bd ' + (b.got ? 'got' : 'no') + '" data-tone="' + b.tone + '"><span class="me-b-m big"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="trk" cx="32" cy="32" r="29" stroke-width="2.500"/>' + (b.got ? '' : '<circle class="prg" cx="32" cy="32" r="29" stroke-width="2.500" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - b.v / b.max * 100).toFixed(1) + '" transform="rotate(-90 32 32)"/>') + '</svg><span class="me-b-i">' + (b.got ? PI[b.icon] : PI.lock) + '</span></span>' +
      '<h3>' + esc(b.n) + '</h3><p>' + esc(b.d) + '</p>' +
      '<span class="me-bd-s">' + (b.got ? 'Earned' : b.v + ' of ' + b.max + ' so far') + '</span></div>' +
      '<div class="me-sh-f one"><button type="button" class="btn-sec" data-act="sheetx">Done</button></div>', b.n + ' badge');
  }

  /* ---------------------------------------------------------------- actions */
  function doExport() {
    const o = { app: 'nocturne', v: 1, at: new Date().toISOString(), nocturne_wiz_v4: (() => { try { return JSON.parse(localStorage.getItem('nocturne_wiz_v4') || '{}'); } catch (e) { return {}; } })(), nocturne_pro_v1: D };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' }));
    a.download = 'nocturne-backup-' + NX.dk() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast('Backup exported');
  }
  function doImport() {
    // app.js already handles the file once it is chosen (change listener on #bkFile)
    let f = $('#bkFile');
    if (!f) { f = document.createElement('input'); f.type = 'file'; f.id = 'bkFile'; f.accept = 'application/json'; f.hidden = true; document.body.appendChild(f); }
    f.click();
  }
  async function doCopy() {
    if (!EMAIL) return;
    try { await navigator.clipboard.writeText(EMAIL); showToast('Email copied'); } catch (e) { showToast('Could not copy'); }
  }

  function onClick(e) {
    const t = e.target.closest('[data-act],[data-day]');
    if (!t) return;
    if (t.dataset.day) {
      selDay = selDay === t.dataset.day ? null : t.dataset.day;
      $$('#meHm .hc').forEach(c => c.classList.toggle('sel', c.dataset.day === selDay));
      $('#meHmCap').innerHTML = dayCaption(selDay, stats());
      return;
    }
    const a = t.dataset.act;
    if (a === 'back') NX.go(window.NXLAST && window.NXLAST !== 'me' ? window.NXLAST : 'home');
    else if (a === 'edit') { if (isGuest() && window.nxAuth) nxAuth.prompt('Create a free account to set your display name, photo and avatar.', { mode: 'up', from: 'profile-edit' }); else openEdit(); }
    else if (a === 'badge') openBadge(+t.dataset.i);
    else if (a === 'plan') openBizModal('pro', t);
    else if (a === 'planner') NX.go('today');
    else if (a === 'log') NX.go('log');
    else if (a === 'copy') doCopy();
    else if (a === 'export') doExport();
    else if (a === 'import') doImport();
    else if (a === 'tips') {
      D.tips = !D.tips; sv();
      const sw = $('#tipSw'); if (sw) sw.setAttribute('aria-checked', D.tips);
      t.setAttribute('aria-checked', D.tips);
    }
    else if (a === 'sound') {
      const s = $('#snd'); if (s) s.click();
      t.setAttribute('aria-checked', !!(s && s.getAttribute('aria-pressed') === 'true'));
    }
    else if (a === 'signout') {
      const b = $('#meOut');
      if (!signoutArm) {
        b.classList.add('arm'); $('span', b).textContent = 'Tap again to sign out';
        signoutArm = setTimeout(() => { signoutArm = 0; b.classList.remove('arm'); $('span', b).textContent = 'Sign out'; }, 4000);
      } else { clearTimeout(signoutArm); signoutArm = 0; const o = $('#agOut'); if (o) o.click(); else if (A) A.signOut().then(() => location.reload()); }
    }
  }

  /* arrow-key movement around the calendar: up/down = a day, left/right = a week */
  function onKey(e) {
    const c = e.target.closest && e.target.closest('.hc[data-day]');
    if (!c) return;
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const cells = $$('#meHm .hc[data-day]'), i = cells.indexOf(c) + step;
    if (i < 0 || i >= cells.length) return;
    cells.forEach(x => x.tabIndex = -1);
    cells[i].tabIndex = 0; cells[i].focus();
  }

  /* ---------------------------------------------------------------- account data */
  async function load() {
    if (!A) return;
    try {
      const { data: { user } } = await A.client.auth.getUser();
      if (!user) { UID = null; EMAIL = ''; PROF = null; syncHeader(); return; }
      UID = user.id; EMAIL = user.email || '';
      PROF = await A.getProfile();
      syncHeader();
      if (NX.view() === 'me') render({ animate: false });
    } catch (e) { console.warn('Nocturne profile: could not load the account.', e); }
  }

  function boot() {
    const b = $('#meBtn');
    if (b) b.addEventListener('click', () => { if (typeof tick === 'function') tick(); NX.go('me'); });
    const root = $('#v-me');
    if (root) { root.addEventListener('click', onClick); root.addEventListener('keydown', onKey); }
    syncHeader();
    if (A) {
      A.client.auth.onAuthStateChange((evt, session) => {
        if (evt === 'SIGNED_OUT') { UID = null; EMAIL = ''; PROF = null; syncHeader(); }
        else if (session) setTimeout(load, 0);
      });
      load();
    }
  }

  window.nxProfile = { render: () => { render(); load(); } };
  boot();
})();
