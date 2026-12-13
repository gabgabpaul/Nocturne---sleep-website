/* app.js — Main app: planner, dial, wizard, viewer and pro logic */
const $ = s => document.querySelector(s);
const M = 1440;
const mod = x => ((x % M) + M) % M;
function cafOff(){const c=+S.cups;return 480+60*((c>=1&&c<=4?c:3)-1)}
const snap = x => mod(Math.round(x / 15) * 15);
const snap5 = x => mod(Math.round(x / 5) * 5);
const pad = n => String(n).padStart(2, '0');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap;
var coachSeen = false;
try { coachSeen = localStorage.getItem('nocturne_coach_dial_v1') === '1'; } catch (e) {}

// =========================================================================
// SELF-CONTAINED CRISP SVG ICON REGISTRY (ZERO EXTERNAL CDN DEPENDENCY)
// =========================================================================
const ICONS = {
  volOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  volOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
  alarm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/></svg>',
  bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>',
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
  utensils: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  lamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h8l4 10H4L8 2Z"/><path d="M12 12v6"/><path d="M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  droplets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/></svg>'
};

const ic = name => `<span class="ic" aria-hidden="true">${ICONS[name] || ''}</span>`;
function hydrateStaticIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => {
    el.innerHTML = ICONS[el.dataset.icon] || '';
  });
  $('#sndIc').innerHTML = ICONS.volOff;
}
hydrateStaticIcons();

const fmt = m => {
  m = mod(Math.round(m));
  const h = (m / 60) | 0;
  const a = h < 12 ? 'AM' : 'PM';
  return (h % 12 || 12) + ':' + pad(m % 60) + ' ' + a;
};
const dfmt = m => {
  m = Math.max(0, Math.round(m));
  const h = (m / 60) | 0;
  const mins = m % 60;
  return h ? `${h}h ${pad(mins)}m` : `${mins}m`;
};
const toT = m => pad((mod(m) / 60) | 0) + ':' + pad(mod(m) % 60);

const S = {
  cups: (()=>{try{return +localStorage.getItem('nocturne_cups')||3}catch(e){return 3}})(),
  step: 1,
  prevStep: 1,
  goal: 'wake',
  bed: 1380,
  wake: 405,
  cur: 210,
  cycles: 5,
  napLen: 20,
  napKind: '20',
  napCust: 45,
  cl: 90,
  latency: 15,
  pace: 4,
  day: 0,
  sim: null
};

const RETURNING_SAVED = (() => { try { return localStorage.getItem('nocturne_wiz_v4') !== null; } catch (e) { return false; } })();
try {
  const saved = JSON.parse(localStorage.getItem('nocturne_wiz_v4') || '{}');
  if (typeof saved.bed === 'number') S.bed = snap(saved.bed);
  if (typeof saved.wake === 'number') S.wake = snap(saved.wake);
  if (typeof saved.cur === 'number') S.cur = snap(saved.cur);
  if ([3, 4, 5, 6].includes(saved.cycles)) S.cycles = saved.cycles;
  if (['20', '90', 'c'].includes(saved.napKind)) S.napKind = saved.napKind;
  else if ([20, 90].includes(saved.napLen)) S.napKind = String(saved.napLen);
  if (Number.isInteger(saved.napCust) && saved.napCust >= 10 && saved.napCust <= 120 && saved.napCust % 5 === 0) S.napCust = saved.napCust;
  if ([80,90,100].includes(saved.cl)) S.cl = saved.cl;
  if ([10, 15, 25, 35].includes(saved.latency)) S.latency = saved.latency;
  if ([4, 7].includes(saved.pace)) S.pace = saved.pace;
} catch (e) {}

// Which night of a reset the UI is currently showing (1..pace).
function actDay() { return Math.max(1, Math.min(S.pace, S.day || 1)); }

// Pure helper: the step-down plan for a Reset, derived only from S.cur / S.wake / S.cl / S.latency / S.pace.
// days[0] is tonight's baseline (S.cur); days[1..pace] are the nightly lights-out targets.
// (Function declaration on purpose: it is hoisted so loadHash() and the first countdown tick can use it.)
function computeResetPlan() {
  const targetBed = mod(S.wake - (5 * S.cl + S.latency));
  const adv = mod(S.cur - targetBed), dly = mod(targetBed - S.cur);
  const DIR = adv <= dly ? -1 : 1;
  const rawGap = DIR < 0 ? adv : dly;
  const gap = (DIR > 0 && rawGap < 60) ? 0 : rawGap;
  const n = S.pace;
  const days = Array.from({ length: n + 1 }, (_, i) => mod(S.cur + DIR * Math.round((i * gap) / n / 5) * 5));
  return { targetBed, DIR, gap, days };
}

function loadHash() {
  if (!location.hash || location.hash.length < 2) return;
  const p = new URLSearchParams(location.hash.slice(1));
  const num = k => { const v = p.get(k); if (v === null || v.trim() === '') return NaN; return Number(v); };
  const bedV = num('bed'); if (Number.isFinite(bedV)) S.bed = snap5(bedV);
  const wakeV = num('wake'); if (Number.isFinite(wakeV)) S.wake = snap5(wakeV);
  const curV = num('cur'); if (Number.isFinite(curV)) S.cur = snap(curV);
  const latV = num('lat'); if (Number.isFinite(latV)) S.latency = Math.max(0, Math.min(90, Math.round(latV)));
  const paceV = num('pace'); if ([4,7].includes(paceV)) S.pace = paceV;
  const dayV = num('day'); if (Number.isFinite(dayV)) S.day = Math.max(0, Math.min(7, Math.round(dayV)));
  const clV = num('cl'); if ([80,90,100].includes(clV)) S.cl = clV;
  const cyV = num('cy'); if ([3, 4, 5, 6].includes(cyV)) S.cycles = cyV;
  const nn = num('nap');
  if (Number.isFinite(nn) && nn >= 10 && nn <= 120 && nn % 5 === 0) {
    if (nn === 20 || nn === 90) S.napKind = String(nn); else { S.napKind = 'c'; S.napCust = nn; }
  }
  if (['wake', 'bed', 'nap', 'reset'].includes(p.get('goal'))) {
    S.goal = p.get('goal');
    S.step = 4;
  }
  // Shared reset links: keep the selected night and its preview bedtime in sync from the very first paint.
  if (S.goal === 'reset') {
    S.day = Math.min(S.day, S.pace);
    S.sim = computeResetPlan().days[S.day] ?? S.cur;
  }
}
loadHash();
S.napLen = S.napKind === 'c' ? S.napCust : +S.napKind;

const save = () => {
  try {
    localStorage.setItem('nocturne_wiz_v4', JSON.stringify({
      bed: snap5(S.bed),
      wake: snap5(S.wake),
      cur: snap(S.cur),
      cycles: S.cycles,
      napLen: S.napLen,
      napKind: S.napKind,
      napCust: S.napCust,
      cl: S.cl,
      latency: S.latency,
      pace: S.pace
    }));
  } catch (e) {}
};

// Bedtime the whole UI should anchor to. In Reset mode that is the selected night's plan,
// except while Step 3 is previewing a specific night via S.sim.
const getActiveBed = () => {
  if (S.goal !== 'reset') return S.bed;
  if (S.step === 3 && S.sim !== null) return S.sim;
  return computeResetPlan().days[actDay()] ?? S.cur;
};
const dur = () => mod(S.wake - getActiveBed()) || 1440;

// Shared 24-Hour Sky Geometry Builder
const C = 190;
const pt = (m, r) => {
  const a = (m / M) * 2 * Math.PI;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};
const RV = {};
let FB = null;
function rollEl(el, to, key, from) {
  if (!el) return;
  to = mod(Math.round(to));
  const f = from !== undefined ? from : RV[key];
  RV[key] = to;
  if (el._tw) { el._tw.kill(); el._tw = null; }
  if (f === undefined || f === to || !G || RM) { el.textContent = fmt(to); return; }
  const d = mod(to - f + 720) - 720, o = { v: 0 };
  el.textContent = fmt(f);
  el._tw = G.to(o, {
    v: d, duration: Math.min(0.95, 0.35 + Math.abs(d) / 600), ease: 'power4.out',
    onUpdate: () => { el.textContent = fmt(f + o.v); },
    onComplete: () => { el.textContent = fmt(to); el._tw = null; }
  });
}
function setCtr(m) {
  const el = $('#s2CtrVal');
  if (activeDragId || (G && G.isTweening(S))) {
    if (el._tw) { el._tw.kill(); el._tw = null; }
    RV.s2c = mod(Math.round(m));
    el.textContent = fmt(m);
  } else rollEl(el, m, 's2c');
}

// ---- Solar model (NOAA approximation) ----
const TZLAT = { 'Asia/Manila': 14.6, 'Asia/Tokyo': 35.7, 'Asia/Seoul': 37.6, 'Asia/Shanghai': 31.2, 'Asia/Hong_Kong': 22.3, 'Asia/Singapore': 1.35, 'Asia/Kolkata': 22, 'Asia/Calcutta': 22, 'Asia/Dubai': 25.2, 'Asia/Bangkok': 13.8, 'Asia/Jakarta': -6.2, 'Europe/London': 51.5, 'Europe/Paris': 48.9, 'Europe/Berlin': 52.5, 'Europe/Madrid': 40.4, 'Europe/Rome': 41.9, 'Europe/Moscow': 55.8, 'America/New_York': 40.7, 'America/Chicago': 41.9, 'America/Denver': 39.7, 'America/Los_Angeles': 34, 'America/Sao_Paulo': -23.5, 'America/Mexico_City': 19.4, 'America/Toronto': 43.7, 'Australia/Sydney': -33.9, 'Australia/Melbourne': -37.8, 'Pacific/Auckland': -36.9, 'Africa/Cairo': 30, 'Africa/Lagos': 6.5, 'Africa/Johannesburg': -26.2 };
const REG = { Europe: 50, America: 35, Asia: 28, Australia: -30, Africa: 5, Pacific: -10, Atlantic: 35, Indian: -10 };
let GEO = null;
try { const g = JSON.parse(localStorage.getItem('nocturne_geo') || 'null'); if (g && isFinite(g.lat) && isFinite(g.lon)) GEO = g; } catch (e) {}
let SOL = [375, 1095], SOLSRC = 'default', stops = [];

function solarTimes(lat, lon, tzh) {
  const d = new Date(), tz = tzh == null ? -d.getTimezoneOffset() / 60 : tzh, rad = Math.PI / 180;
  const N = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const g = 2 * Math.PI / 365 * (N - 1);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const cosH = (Math.cos(90.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  if (!isFinite(cosH) || cosH <= -1 || cosH >= 1) return null;
  const H = Math.acos(cosH) / rad, noon = 720 - 4 * lon - eqt + tz * 60;
  return [noon - 4 * H, noon + 4 * H];
}
function tzHours(zone) {
  try {
    const d = new Date(), o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(d).forEach(x => { o[x.type] = +x.value; });
    const v = (Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(d / 1000) * 1000) / 36e5;
    return isFinite(v) ? v : null;
  } catch (e) { return null; }
}
function solarInfo() {
  let r = null, src = 'default';
  try {
    if (GEO) { r = solarTimes(GEO.lat, GEO.lon, GEO.tz ? tzHours(GEO.tz) : null); src = GEO.name || 'your location'; }
    else {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      let lat = TZLAT[tz]; if (lat == null) lat = REG[tz.split('/')[0]];
      if (lat != null) { r = solarTimes(lat, -new Date().getTimezoneOffset() / 4); src = 'timezone estimate'; }
    }
  } catch (e) {}
  if (r) { r = [mod(r[0]), mod(r[1])]; if (!(r[1] - r[0] > 120 && r[1] - r[0] < 1320)) r = null; }
  return r ? [r, src] : [[375, 1095], 'default'];
}
function buildStops() {
  const a = SOL[0] / 60, b = SOL[1] / 60;
  const raw = [[0, [14,21,38]], [a - 3.2, [14,21,38]], [a - 1.2, [70,80,96]], [a + 0.3, [124,139,158]], [a + 1.8, [41,253,186]], [a + 4.8, [232,238,242]],
    [b - 3.2, [232,238,242]], [b - 0.7, [41,253,186]], [b + 0.3, [124,139,158]], [b + 1.8, [70,80,96]], [b + 3.8, [14,21,38]], [24, [14,21,38]]];
  stops = raw.map(([t, c], i) => {
    t = i === 0 ? 0 : i === raw.length - 1 ? 24 : Math.min(23.9, Math.max(0.05, t));
    return [t, c];
  });
  for (let i = 1; i < stops.length; i++) stops[i][0] = Math.max(stops[i][0], stops[i - 1][0] + 0.02);
}
const sky = h => {
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < h) i++;
  const [a, b] = [stops[i - 1], stops[i]];
  const t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  return 'rgb(' + a[1].map((v, k) => Math.round(v + (b[1][k] - v) * t)).join() + ')';
};
const arcP = (a, d, r) => {
  d = Math.min(d, 1439.9);
  const p = pt(a, r), q = pt(a + d, r);
  return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${r} ${r} 0 ${d > 720 ? 1 : 0} 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
};
const capsuleP = (a, d) => {
  d = Math.min(d, 1439.9);
  const f = v => v[0].toFixed(1) + ' ' + v[1].toFixed(1), L = d > 720 ? 1 : 0;
  return `M${f(pt(a, 145))}A145 145 0 ${L} 1 ${f(pt(a + d, 145))}A13 13 0 0 1 ${f(pt(a + d, 119))}A119 119 0 ${L} 0 ${f(pt(a, 119))}A13 13 0 0 1 ${f(pt(a, 145))}Z`;
};
// Solar trail: sky colors are only visible inside the sleep arc (SVG mask = same arc path, width 26, round caps)
const TRAIL = {};
function setTrail(p, bed, dur) {
  TRAIL[p] = [bed, dur];
  const m = document.getElementById('trM' + p), r = document.getElementById('trR' + p);
  if (!m || !r) return;
  const cap = capsuleP(mod(bed), dur);
  m.setAttribute('d', cap);
  r.setAttribute('d', cap);
}

const _skyRingCache = {};
function getSkyRingDataUrl() {
  const key = SOL.join(',');
  if (_skyRingCache[key]) return _skyRingCache[key];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 760;
  const ctx = cv.getContext('2d');
  ctx.scale(2, 2);
  ctx.lineWidth = 28;
  ctx.lineCap = 'butt';
  for (let i = 0; i < 96; i++) {
    const a0 = (i * 15 / 1440) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i * 15 + 15.8) / 1440) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = sky((i * 15 + 7.5) / 60);
    ctx.beginPath();
    ctx.arc(190, 190, 132, a0, a1);
    ctx.stroke();
  }
  return (_skyRingCache[key] = cv.toDataURL('image/png'));
}
function populateDialRing(skyId, tickId, lblId, p) {
  let tickH = '';
  for (let i = 0; i < 96; i++) {
    const a = i * 15;
    const big = i % 4 === 0, p1 = pt(a, 148), q = pt(a, big ? 158 : 153);
    tickH += `<path class="tk" data-i="${i}" d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="rgba(232,238,242,${big ? .36 : .14})" stroke-width="${big ? 1.5 : 1}"/>`;
  }
  // Tiny sunrise / sunset ticks
  SOL.forEach((m, i) => {
    const s = pt(m, 160), e = pt(m, 168);
    tickH += `<path d="M${s[0].toFixed(1)} ${s[1].toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="${i ? '#E8EEF2' : '#29FDBA'}" stroke-width="2.4" stroke-linecap="round" class="sol-tick"><title>${i ? 'Sunset' : 'Sunrise'} ${fmt(m)}</title></path>`;
  });
  $(skyId).innerHTML = `<circle cx="190" cy="190" r="118.5" fill="#030412"/>
    <circle cx="190" cy="190" r="132" fill="none" stroke="#0E1526" stroke-width="26"/>
    <circle cx="190" cy="190" r="145" fill="none" stroke="rgba(232,238,242,.06)" stroke-width="1"/>
    <circle cx="190" cy="190" r="119" fill="none" stroke="rgba(232,238,242,.06)" stroke-width="1"/>
    <circle cx="190" cy="190" r="105" fill="none" stroke="rgba(232,238,242,0.06)" stroke-width="1"/>
    <clipPath id="trC${p}" clipPathUnits="userSpaceOnUse"><path id="trM${p}"/></clipPath>
    <image href="${getSkyRingDataUrl()}" x="0" y="0" width="380" height="380" clip-path="url(#trC${p})"/>
    <path id="trR${p}" fill="none" stroke="rgba(232,238,242,.35)" stroke-width="1.5" stroke-linejoin="round"/>`;
  $(tickId).innerHTML = tickH;
  $(lblId).innerHTML = [['12 AM', 0], ['6 AM', 360], ['12 PM', 720], ['6 PM', 1080]].map(([t, m]) => {
    const q = pt(m, 174);
    return `<text x="${q[0].toFixed(1)}" y="${(q[1] + 4).toFixed(1)}">${t}</text>`;
  }).join('');
  if (TRAIL[p]) setTrail(p, TRAIL[p][0], TRAIL[p][1]);
}
function solarLabel() {
  $('#solarTxt').textContent = `Sunrise ${fmt(SOL[0])} · Sunset ${fmt(SOL[1])} (${SOLSRC})`;
  $('#geoLbl').textContent = GEO ? (GEO.name ? GEO.name + ' ✓' : 'Using your location ✓') : 'Use my location';
  $('#geoBtn').setAttribute('aria-pressed', !!GEO);
  $('#geoBtn').setAttribute('aria-label', GEO ? 'Clear saved location and use the timezone estimate' : 'Use my location for real sunrise and sunset times. Coordinates are saved on this device and sent to Open-Meteo for weather.');
  $('#geoBtn').title = GEO ? 'Tap to clear and use the timezone estimate' : '';
  const cl = $('#cityLbl'); if (cl) cl.textContent = GEO && GEO.name ? 'Change city' : 'Set city';
  try { lscUpdate(); } catch (e) {}
}
function applySolar(animate) {
  [SOL, SOLSRC] = solarInfo();
  buildStops();
  populateDialRing('#sky', '#ticks', '#lbl', 'a');
  populateDialRing('#mSky', '#mTicks', '#mLbl', 'b');
  populateDialRing('#pSky', '#pTicks', '#pLbl', 'c');
  solarLabel();
  if (animate && G && !RM) G.fromTo('#sky,#mSky,#pSky', { opacity: 0.25 }, { opacity: 1, duration: 0.8, ease: 'power4.out' });
}
applySolar(false);

/* ---------- Keyless public APIs: Open-Meteo (geocoding + weather) and Nager.Date (holidays) ----------
   Offline-first: NOAA math + localStorage stay the instant default. Every request has a 5s abort,
   is cached, is skipped when the browser reports offline, and fails silently. */
var NETPEND = 0;
const NETFAIL = { wx: false, hol: false };
const WXK = 'nocturne_wx_cache', HOLK = 'nocturne_hol_cache', CITYK = 'nocturne_city_cache';
const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const isOnline = () => navigator.onLine !== false;
async function jfetch(url) {
  if (!isOnline() || typeof AbortController === 'undefined') return null;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
  try {
    const r = await fetch(url, { signal: c.signal, credentials: 'omit' });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

/* Weather -> morning sunlight tip */
const SUN_STATIC = 'Step outside within 30 minutes of waking: about 10 minutes if sunny, up to 25 if overcast, to reach ~10,000 lux and set your body clock for tonight.';
function wxFromCache() {
  const c = jget(WXK);
  return (c && GEO && isFinite(c.cloud) && isFinite(c.temp) && Math.abs(c.lat - GEO.lat) < 0.05 && Math.abs(c.lon - GEO.lon) < 0.05 && Date.now() - c.t < 36e5) ? c : null;
}
let WX = wxFromCache();
function sunPlan() {
  const w = GEO && WX && Date.now() - WX.t < 36e5 ? WX : null;
  if (!w) return null;
  const c = w.cloud;
  return c < 35 ? { mins: 10, sky: 'Clear skies', short: 'clear sky', c, t: w.temp }
    : c <= 75 ? { mins: 15, sky: 'Partly cloudy', short: 'partly cloudy', c, t: w.temp }
    : { mins: 25, sky: 'Overcast skies', short: 'overcast', c, t: w.temp };
}
function sunExplain() {
  const p = sunPlan();
  if (!p) return 'Live sky data unavailable — using the standard target: 10 mins if sunny, up to 25 mins if overcast.';
  if (p.mins === 10) return `Clear skies detected (${p.c}% cloud cover) — morning light target set to 10 mins to reach ~10,000 lux.`;
  if (p.mins === 15) return `Partly cloudy skies detected (${p.c}% cloud cover) — morning light target extended to 15 mins to reach ~10,000 lux.`;
  return `Overcast skies detected (${p.c}% cloud cover) — morning light target extended to 25 mins to reach ~10,000 lux.`;
}
function sunTip() {
  const p = sunPlan();
  if (!p) return SUN_STATIC;
  if (p.mins === 10) return `Clear skies (${p.c}% cloud cover · ${p.t}°C) — step outside for 10 minutes within 30 minutes of waking to reach ~10,000 lux.`;
  if (p.mins === 15) return `Partly cloudy (${p.c}% cloud cover · ${p.t}°C) — step outside for 15 minutes within 30 minutes of waking to reach ~10,000 lux.`;
  return `Overcast skies (${p.c}% cloud cover · ${p.t}°C) — extended to 25 minutes outdoors within 30 minutes of waking to reach ~10,000 lux.`;
}
/* Local Light & Solar Calibration card: live status badge, shimmer while loading, offline fallback */
function lscUpdate() {
  const badge = document.getElementById('lscBadge'); if (!badge) return;
  const set = !!GEO, p = sunPlan(), busy = NETPEND > 0 && !WX;
  document.getElementById('lscCard').classList.toggle('is-loading', set && busy);
  document.getElementById('lscCard').classList.toggle('is-set', set);
  const st = document.getElementById('lscState');
  st.textContent = set ? 'Calibrated' : 'Not set';
  st.classList.toggle('on', set);
  document.getElementById('lscWhy').classList.toggle('hidden', set);
  badge.classList.toggle('hidden', !set);
  if (set) {
    const loc = GEO.name || 'your location';
    const pills = document.getElementById('lscPills'), exp = document.getElementById('lscExplain');
    if (busy && !p) {
      pills.innerHTML = '<span class="lsc-pill sh"></span><span class="lsc-pill sh"></span><span class="lsc-pill sh"></span>';
      exp.textContent = 'Reading local sunrise and live cloud cover…';
    } else {
      pills.innerHTML =
        `<span class="lsc-pill"><i></i>Sunrise ${fmt(SOL[0])}</span>` +
        `<span class="lsc-pill sky"><i></i>${p ? `${p.sky.replace(' skies', '')} · ${p.c}% cloud` : 'Sky: live data unavailable'}</span>` +
        `<span class="lsc-pill tgt"><i></i>${p ? `${p.mins} min morning light` : '10–25 min morning light'}</span>`;
      exp.textContent = sunExplain() + ` Applied to “Get Morning Sunlight” below (${loc}).`;
    }
  }
  const off = !isOnline() || (set && NETFAIL.wx) || NETFAIL.hol;
  document.getElementById('lscOffline').classList.toggle('hidden', !off);
}
document.getElementById('lscTog').onclick = () => {
  const open = document.getElementById('lscCard').classList.toggle('lsc-open');
  document.getElementById('lscTog').setAttribute('aria-expanded', String(open));
};
function wxApply() {
  try { lscUpdate(); } catch (e) {}
  if (D.shift) return;
  const r = document.querySelectorAll('#mornCut .cut-row')[1], q = r && r.querySelector('p');
  if (q) q.textContent = sunTip();
}
async function wxLoad() {
  try {
    if (!GEO) { WX = null; NETFAIL.wx = false; return; }
    const c = wxFromCache(); if (c) { WX = c; NETFAIL.wx = false; return; }
    WX = null;
    const g = GEO;
    const d = await jfetch(`https://api.open-meteo.com/v1/forecast?latitude=${(+g.lat).toFixed(3)}&longitude=${(+g.lon).toFixed(3)}&current=cloud_cover,temperature_2m,is_day&timezone=auto`);
    const cur = d && d.current;
    if (g !== GEO) return;
    if (!cur || !isFinite(cur.cloud_cover) || !isFinite(cur.temperature_2m)) { NETFAIL.wx = true; return; }
    NETFAIL.wx = false;
    WX = { lat: g.lat, lon: g.lon, cloud: Math.round(cur.cloud_cover), temp: Math.round(cur.temperature_2m), t: Date.now() };
    jset(WXK, WX);
  } catch (e) { NETFAIL.wx = true; }
}

/* Holidays -> long-weekend heads-up */
const TZC = { 'Asia/Manila': 'PH', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Singapore': 'SG', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dubai': 'AE', 'Asia/Bangkok': 'TH', 'Asia/Jakarta': 'ID', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Taipei': 'TW', 'Europe/London': 'GB', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Dublin': 'IE', 'Europe/Lisbon': 'PT', 'Europe/Zurich': 'CH', 'Europe/Stockholm': 'SE', 'Europe/Warsaw': 'PL', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Phoenix': 'US', 'America/Los_Angeles': 'US', 'America/Anchorage': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Argentina/Buenos_Aires': 'AR', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Pacific/Auckland': 'NZ', 'Africa/Johannesburg': 'ZA', 'Africa/Cairo': 'EG', 'Africa/Lagos': 'NG' };
function ccGet() {
  if (GEO && /^[A-Z]{2}$/.test(GEO.countryCode || '')) return GEO.countryCode;
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const loc = ((navigator.language || '').split('-')[1] || '').toUpperCase();
  return TZC[tz] || (/^[A-Z]{2}$/.test(loc) ? loc : null);
}
let HOL = jget(HOLK);
const holOk = () => { const cc = ccGet(); return HOL && cc && HOL.cc === cc && Array.isArray(HOL.list) && Date.now() - HOL.t < 6048e5 ? HOL : null; };
async function holLoad() {
  try {
    const cc = ccGet(); if (!cc || holOk()) return;
    const d = await jfetch(`https://date.nager.at/api/v3/NextPublicHolidays/${cc}`);
    if (!Array.isArray(d)) { NETFAIL.hol = true; return; }
    NETFAIL.hol = false;
    const keep = HOL && HOL.cc === cc ? HOL.x : '';
    HOL = { cc, t: Date.now(), x: keep || '', list: d.filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.date)).slice(0, 8).map(x => ({ date: x.date, name: String(x.localName || x.name || 'Public holiday').slice(0, 60) })) };
    jset(HOLK, HOL);
  } catch (e) {}
}
function holApply() {
  const n = document.getElementById('holNote'); if (!n) return;
  const h = holOk(); let hit = null;
  if (h && S.goal !== 'nap') {
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    for (const x of h.list) {
      const d = new Date(x.date + 'T00:00:00'), k = Math.round((d - t0) / 864e5), w = d.getDay();
      if (k >= 0 && k <= 4 && w >= 1 && w <= 5 && h.x !== x.date) { hit = { x, w, d }; break; }
    }
  }
  n.classList.toggle('hidden', !hit);
  if (!hit) return;
  const nx = new Date(hit.d);
  do { nx.setDate(nx.getDate() + 1); } while (nx.getDay() === 0 || nx.getDay() === 6);
  const back = nx.toLocaleDateString('en-US', { weekday: 'long' });
  $('#holTxt').textContent = `Upcoming Holiday (${hit.x.name}): Resist sleeping in—keeping your wake anchor within ±30 mins of ${fmt(S.wake)} prevents ${back} social jetlag.`;
  n.dataset.d = hit.x.date;
}
const holDone = () => { holApply(); try { lscUpdate(); } catch (e) {} };
const netDone = () => { NETPEND = Math.max(0, NETPEND - 1); try { lscUpdate(); } catch (e) {} };
function netRefresh() { WX = null; NETFAIL.wx = NETFAIL.hol = false; NETPEND = 2; wxApply(); wxLoad().then(wxApply).finally(netDone); holLoad().then(holDone).finally(netDone); }
function netInit() { NETPEND = 2; try { lscUpdate(); } catch (e) {} wxLoad().then(wxApply).finally(netDone); holLoad().then(holDone).finally(netDone); }
addEventListener('online', () => { netRefresh(); showToast('Back online — refreshing local light data'); });
addEventListener('offline', () => { try { lscUpdate(); } catch (e) {} showToast('Offline — using standard solar defaults'); });
document.getElementById('holX').onclick = () => {
  const n = document.getElementById('holNote');
  if (HOL) { HOL.x = n.dataset.d || ''; jset(HOLK, HOL); }
  n.classList.add('hidden');
};

/* City search (Open-Meteo geocoding) */
/* Postel: accept messy input (accents, stray punctuation, extra spaces, "City, Country") */
function normQuery(raw) {
  return String(raw || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(',')[0]
    .replace(/[^\p{L}\p{N} .'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
}
(() => {
  const box = $('#citySearchBox'), inp = $('#cityIn'), res = $('#cityRes'), btn = $('#cityBtn');
  let timer = 0, seq = 0;
  const msg = t => { res.innerHTML = ''; const p = document.createElement('p'); p.className = 'city-msg'; p.textContent = t; res.appendChild(p); };
  const label = c => [c.name, c.admin1, c.country].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
  function show(list) {
    res.innerHTML = '';
    const ok = (list || []).filter(c => c && isFinite(c.latitude) && isFinite(c.longitude))
      .filter((c, i, a) => a.findIndex(x => Number(x.latitude).toFixed(2) === Number(c.latitude).toFixed(2) && Number(x.longitude).toFixed(2) === Number(c.longitude).toFixed(2)) === i).slice(0, 5);
    if (!ok.length) { msg('No matching cities. Try another spelling.'); return; }
    ok.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'option'); b.textContent = label(c);
      b.onclick = () => pick(c);
      res.appendChild(b);
    });
  }
  async function search(q) {
    const key = q.toLowerCase(), cache = jget(CITYK) || {};
    if (cache[key]) { show(cache[key].r); return; }
    if (!isOnline()) { msg('You’re offline. City search needs a connection; sunrise still uses your timezone estimate.'); return; }
    const my = ++seq;
    const d = await jfetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
    if (my !== seq) return;
    if (!d) { msg('Couldn’t reach city search. Try again in a moment.'); return; }
    const r = (d.results || []).slice(0, 5);
    cache[key] = { r: r.map(c => ({ name: c.name, admin1: c.admin1, country: c.country, country_code: c.country_code, latitude: c.latitude, longitude: c.longitude, timezone: c.timezone })), t: Date.now() };
    const ks = Object.keys(cache); if (ks.length > 20) delete cache[ks.sort((a, b) => cache[a].t - cache[b].t)[0]];
    jset(CITYK, cache);
    show(r);
  }
  function pick(c) {
    GEO = { lat: +c.latitude, lon: +c.longitude, name: String(c.name || 'Selected city').slice(0, 60), countryCode: String(c.country_code || '').toUpperCase().slice(0, 2) };
    if (c.timezone) GEO.tz = String(c.timezone);
    try { localStorage.setItem('nocturne_geo', JSON.stringify(GEO)); } catch (e) {}
    box.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); inp.value = ''; res.innerHTML = '';
    applySolar(true);
    render();
    netRefresh();
    showToast(`Dial set for ${GEO.name}`);
  }
  btn.onclick = () => {
    const open = box.classList.toggle('hidden') === false;
    btn.setAttribute('aria-expanded', open);
    if (open) inp.focus();
  };
  inp.oninput = () => {
    clearTimeout(timer);
    const q = normQuery(inp.value);
    if (q.length < 2) { seq++; res.innerHTML = ''; return; }
    timer = setTimeout(() => search(q), 300);
  };
  inp.onkeydown = e => { if (e.key === 'Escape') { box.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } };
})();

// Mini Dial Pins with Pulsing Beacon Rings
const PINS = [
  ['caf', '#29FDBA', 'Last caffeine'],
  ['mel', '#7C8B9E', 'Dim lights'],
  ['deep', '#E8EEF2', 'Deep sleep']
];
$('#mPins').innerHTML = PINS.map(([k, c, t]) =>
  `<g class="pin" data-k="${k}" tabindex="0" role="button" aria-label="${t}">
    <circle r="16" fill="transparent"/>
    <circle class="pin-pulse" r="6.5" fill="none" stroke="${c}" stroke-width="1.6"/>
    <circle r="6.5" fill="${c}" stroke="#030412" stroke-width="2"/>
  </g>`
).join('');

// Fast lightweight dial geometry updater (60fps during drag, zero DOM rebuilds)
/* ---- Circadian wave inside the dial face ---- */
var CW = { el: null, ph: 0, A: 6, At: 6, g: 8, gt: 8, raf: 0 };
function updateWaveTarget() {
  const d = ((S.wake - S.bed) % 1440 + 1440) % 1440;
  const f = Math.min(1, d / 480);
  CW.At = 3 + 6 * f;
  CW.gt = 4 + 10 * f;
}
function waveD(ph, A) {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const th = (i / 120) * Math.PI * 2;
    const r = 92 + A * (0.62 * Math.sin(2 * th + ph) + 0.38 * Math.sin(3 * th - 0.7 * ph));
    d += (i ? 'L' : 'M') + (190 + r * Math.sin(th)).toFixed(1) + ' ' + (190 - r * Math.cos(th)).toFixed(1);
  }
  return d + 'Z';
}
function waveGlow(g) { if (CW.el) CW.el.style.filter = `drop-shadow(0 0 ${g.toFixed(1)}px rgba(41,253,186,.35))`; }
function waveFrame(ts) {
  if (!CW.el) return;
  CW.ph += 0.004;
  CW.A += (CW.At - CW.A) * 0.06;
  CW.g += (CW.gt - CW.g) * 0.06;
  CW.el.setAttribute('d', waveD(CW.ph, CW.A * (0.88 + 0.12 * Math.sin(ts / 2600))));
  waveGlow(CW.g);
  CW.raf = requestAnimationFrame(waveFrame);
}
function startWave() {
  CW.el = document.getElementById('circWave'); if (!CW.el) return;
  updateWaveTarget(); CW.A = CW.At; CW.g = CW.gt;
  if (RM) { CW.el.setAttribute('d', waveD(0, CW.A)); waveGlow(CW.g); return; }
  if (!CW.raf) CW.raf = requestAnimationFrame(waveFrame);
}
/* ---- Tick illumination as a handle sweeps past ---- */
function lightTicks(m) {
  document.querySelectorAll('#ticks .tk.lit').forEach(e => e.classList.remove('lit'));
  if (m == null) return;
  const mm = ((m % 1440) + 1440) % 1440;
  const c = Math.round(mm / 15) % 96;
  for (const d of [-1, 0, 1]) {
    const e = document.querySelector('#ticks .tk[data-i="' + ((c + d + 96) % 96) + '"]');
    if (e) e.classList.add('lit');
  }
}

function updateDialGeometry() {
  const b = getActiveBed(), w = S.wake, total = dur();
  $('#arc').setAttribute('d', arcP(b, total, 132));
  setTrail('a', b, total);
  const pb = pt(b, 132), pw = pt(w, 132);
  const grad = $('#sleepGrad');
  grad.setAttribute('x1', pb[0].toFixed(1));
  grad.setAttribute('y1', pb[1].toFixed(1));
  grad.setAttribute('x2', pw[0].toFixed(1));
  grad.setAttribute('y2', pw[1].toFixed(1));
  $('#bedH').setAttribute('transform', `translate(${pb[0].toFixed(1)},${pb[1].toFixed(1)})`);
  $('#wakeH').setAttribute('transform', `translate(${pw[0].toFixed(1)},${pw[1].toFixed(1)})`);

  if (activeDragId) lightTicks(S.goal === 'wake' ? S.wake : S.bed);
  updateWaveTarget();
  clearTimeout(updateDialGeometry._t);
  updateDialGeometry._t = setTimeout(syncDialAria, 140);
  if (S.goal === 'wake') {
    setCtr(S.wake);
    $('#s2PairVal').textContent = `Sleep at ${fmt(S.bed)}`;
  } else if (S.goal === 'bed') {
    setCtr(S.bed);
    $('#s2PairVal').textContent = `Wake at ${fmt(S.wake)}`;
  } else if (S.goal === 'nap') {
    setCtr(S.bed);
    $('#s2PairVal').textContent = `Alarm at ${fmt(S.wake)}`;
  }
}

// Screen-reader semantics for the dial handles (debounced so tweens don't spam announcements)
function syncDialAria() {
  const bedH = $('#bedH'), wakeH = $('#wakeH');
  if (!bedH || !wakeH) return;
  const nap = S.goal === 'nap';
  const bn = nap ? 'Nap start' : 'Bedtime', wn = nap ? 'Nap alarm' : 'Wake time';
  const bedLocked = S.goal === 'wake', wakeLocked = S.goal !== 'wake';
  bedH.setAttribute('aria-label', bn);
  wakeH.setAttribute('aria-label', wn);
  bedH.setAttribute('aria-valuenow', Math.round(mod(S.bed)));
  wakeH.setAttribute('aria-valuenow', Math.round(mod(S.wake)));
  bedH.setAttribute('aria-valuetext', `${bn} ${fmt(S.bed)}` + (bedLocked ? ', calculated from your wake time' : ''));
  wakeH.setAttribute('aria-valuetext', `${wn} ${fmt(S.wake)}` + (wakeLocked ? ', calculated from your start time' : ''));
  bedH.setAttribute('aria-readonly', bedLocked);
  wakeH.setAttribute('aria-readonly', wakeLocked);
}

// First-visit coachmark on the 24-hour dial
function coachSync() {
  const c = $('#dialCoach'); if (!c) return;
  const want = !coachSeen && S.step === 2 && S.goal && S.goal !== 'reset';
  const wasHidden = c.classList.contains('hidden');
  c.classList.toggle('hidden', !want);
  if (want && wasHidden && G && !RM) G.fromTo(c, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, delay: 0.55, ease: 'power4.out', clearProps: 'transform,opacity' });
}
function dismissCoach() {
  if (coachSeen) return;
  coachSeen = true;
  try { localStorage.setItem('nocturne_coach_dial_v1', '1'); } catch (e) {}
  const c = $('#dialCoach'); if (!c) return;
  if (G && !RM) G.to(c, { opacity: 0, y: 6, duration: 0.22, onComplete: () => { c.classList.add('hidden'); G.set(c, { clearProps: 'all' }); } });
  else c.classList.add('hidden');
}
$('#coachOk').onclick = dismissCoach;

// Live Clock & Countdown Updater
function updateNowAndCountdown() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const pIn = pt(mins, 119), pOut = pt(mins, 146), pBadge = pt(mins, 99);

  for (const [lId, dId, pId, bId] of [
    ['#nowLine', '#nowDot', '#nowPing', '#nowBadge'],
    ['#mNowLine', '#mNowDot', '#mNowPing', '#mNowBadge']
  ]) {
    $(lId).setAttribute('x1', pIn[0].toFixed(1));
    $(lId).setAttribute('y1', pIn[1].toFixed(1));
    $(lId).setAttribute('x2', pOut[0].toFixed(1));
    $(lId).setAttribute('y2', pOut[1].toFixed(1));
    $(dId).setAttribute('cx', pOut[0].toFixed(1));
    $(dId).setAttribute('cy', pOut[1].toFixed(1));
    $(pId).setAttribute('cx', pOut[0].toFixed(1));
    $(pId).setAttribute('cy', pOut[1].toFixed(1));
    $(bId).setAttribute('transform', `translate(${pBadge[0].toFixed(1)},${pBadge[1].toFixed(1)})`);
  }

  if (S.step === 4) {
    const finalBed = getActiveBed();
    const diffToBed = mod(finalBed - mins);
    const diffToWake = mod(S.wake - mins);
    const sleepLen = mod(S.wake - finalBed) || 1440, intoSleep = mod(mins - finalBed);
    const ring = $('#cdRingProg');
    const circ = 59.7;

    if (S.goal === 'nap') {
      const span = Math.max(1, S.napLen + S.latency);
      const pct = Math.max(0, Math.min(1, 1 - diffToWake / span));
      ring.setAttribute('stroke-dashoffset', (circ * (1 - pct)).toFixed(1));
      $('#countdownTxt').textContent = `Nap alarm goes off in ${dfmt(diffToWake)} (${fmt(S.wake)})`;
    } else if (intoSleep >= sleepLen) {
      const pct = Math.max(0.08, Math.min(1, 1 - diffToBed / 720));
      ring.setAttribute('stroke-dashoffset', (circ * (1 - pct)).toFixed(1));
      $('#countdownTxt').textContent = `Lights out in ${dfmt(diffToBed)} · Wind down ${diffToBed > 60 ? 'in ' + dfmt(diffToBed - 60) : 'now'}`;
    } else {
      const pct = Math.max(0.08, Math.min(1, 1 - diffToWake / 720));
      ring.setAttribute('stroke-dashoffset', (circ * (1 - pct)).toFixed(1));
      $('#countdownTxt').textContent = `Wake-up alarm in ${dfmt(diffToWake)} (${fmt(S.wake)})`;
    }
  }
}
updateNowAndCountdown();
setInterval(()=>{if(!document.hidden)updateNowAndCountdown()}, 20000);

// Smooth GSAP Tweening for Dial Handles
function tweenDialTo(field, target) {
  const c = S[field];
  const v = c + mod(target - c + 720) - 720;
  if (G && !RM) {
    G.killTweensOf(S);
    G.to(S, {
      duration: 0.3,
      ease: 'back.out(1.3)',
      [field]: v,
      onUpdate: () => {
        if (S.goal === 'wake') S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
        else if (S.goal === 'bed') S.wake = mod(S.bed + (S.cycles * S.cl + S.latency));
        else if (S.goal === 'nap') S.wake = mod(S.bed + S.napLen + S.latency);
        updateDialGeometry();
      },
      onComplete: () => {
        S[field] = S.goal === 'nap' ? snap5(S[field]) : snap(S[field]);
        if (S.goal === 'wake') S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
        else if (S.goal === 'bed') S.wake = mod(S.bed + (S.cycles * S.cl + S.latency));
        else if (S.goal === 'nap') S.wake = mod(S.bed + S.napLen + S.latency);
        updateDialGeometry();
        save();
      }
    });
  } else {
    S[field] = S.goal === 'nap' ? snap5(v) : snap(v);
    render();
  }
}

const inertia = len => len < 30 ? ['Light sleep only — you should wake refreshed.', 'ok']
  : len <= 75 ? ['Groggy wake-up risk: deep-sleep zone. You may wake groggy — try 25m or less, or 80m+.', 'bad']
  : len <= 95 ? ['Close to a full cycle — low grogginess.', 'ok']
  : ['Longer than one cycle — the alarm may land mid-cycle. 90m is ideal.', 'mid'];
const napBadge = len => len === 20 ? ['Power Nap · Zero Grogginess', '#7C8B9E']
  : len === 90 ? ['Full 90m Cycle Nap · Deep Recharge', '#29FDBA']
  : len < 30 ? [`Custom ${len}m Nap · Low Grogginess`, '#7C8B9E']
  : len <= 75 ? [`Custom ${len}m Nap · Sleep-Inertia Risk`, '#F59E0B']
  : len <= 95 ? [`Custom ${len}m Nap · Low Grogginess`, '#29FDBA']
  : [`Custom ${len}m Nap · Over One Cycle`, '#F59E0B'];

function badge(totalMins) {
  if (S.goal === 'nap') {
    return napBadge(S.napLen);
  }
  const asleep = Math.max(0, totalMins - S.latency);
  const cycles = asleep / S.cl;
  const nearest = Math.round(cycles);
  const diff = Math.abs(asleep - nearest * S.cl);
  if (asleep < 300) return [`Short Sleep (${cycles.toFixed(1)} cycles)`, '#E8EEF2'];
  if (diff <= 15 && nearest >= 4) return [`Clean ${nearest}-Cycle Wake (${S.cl}m) · ${dfmt(asleep)} sleep`, '#29FDBA'];
  return [`Mid-Cycle Wake · ${dfmt(asleep)} sleep`, '#F59E0B'];
}

let PLAN = [];
let tipTimer = null;

function showPinTip(key, finalBed) {
  const map = {
    caf: [finalBed - cafOff(), 'Last caffeine', `Stop coffee and energy drinks ${cafOff()/60}h before lights-out.`],
    mel: [finalBed - 120, 'Dim Bright Lights', 'Lower overhead lights and warm up screens 2 hours before bed so your brain can start making its natural sleep hormones.'],
    deep: [finalBed + (mod(S.wake - finalBed) || 1440) / 2, 'Deep Sleep Window', 'The middle of your sleep window, when your deepest rest is most likely.']
  };
  const info = map[key];
  if (!info) return;
  const el = $('#pinTip');
  el.innerHTML = `<b>${info[1]} · ${fmt(info[0])}</b><br>${info[2]}`;
  el.classList.add('show');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => el.classList.remove('show'), 4000);
}

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove('show'), 2700);
}

function animateStepEntrance(stepNum, dir = 1) {
  if (!G || RM) return;
  const scr = $('#scr' + stepNum);
  // Anticipation: a 0.97 pull-in, then a back.out settle; the whole entrance resolves under 300 ms
  G.timeline()
    .fromTo(scr, { opacity: 0, x: dir * 24, y: 6, scale: 0.97 }, { opacity: 1, x: 0, y: 0, scale: 0.97, duration: 0.12, ease: 'power4.out' })
    .to(scr, { scale: 1, duration: 0.18, ease: 'back.out(1.3)', clearProps: 'transform,opacity' });
  const items = scr.querySelectorAll('.goal-card, .cy, .day-item, .cut-row, .hero-box');
  if (items.length) {
    G.fromTo(items,
      { opacity: 0, y: 12, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.045, ease: 'power4.out', clearProps: 'transform,opacity' }
    );
  }
  if (stepNum === 2 && S.goal !== 'reset') {
    G.fromTo('#dialBox',
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.3)', clearProps: 'transform,opacity' }
    );
  }
  if (stepNum === 4) {
    rollEl($('#s4Bed'), FB, 's4b', mod(FB - 180));
    rollEl($('#s4Wake'), S.wake, 's4w', mod(S.wake - 180));
    G.fromTo('#miniSvg',
      { scale: 0.88, opacity: 0, rotation: -14 },
      { scale: 1, opacity: 1, rotation: 0, duration: 0.3, ease: 'back.out(1.3)', clearProps: 'transform,opacity' }
    );
  }
}

function goStep(nextStep) {
  const dir = nextStep >= S.step ? 1 : -1;
  S.prevStep = S.step;
  S.step = nextStep;
  render();
  updateNowAndCountdown();
  animateStepEntrance(nextStep, dir);
}

const renderBase = render;
function render() {
  // 1. Progress Stepper
  const topics = {
    1: 'Choose your goal',
    2: S.goal === 'wake' ? 'Set alarm' : S.goal === 'bed' ? 'Set bedtime' : S.goal === 'nap' ? 'Nap start time' : 'Current schedule',
    3: S.goal === 'reset' ? `${S.pace}-night reset` : S.goal === 'nap' ? 'Nap length' : 'Sleep duration',
    4: 'Your blueprint'
  };
  $('#progLabel').textContent = `Step ${S.step} of 4`;
  $('#progTopic').textContent = topics[S.step];
  for (let i = 1; i <= 4; i++) {
    const el = $('#ps' + i);
    el.className = 'prog-btn' + (i < S.step ? ' done' : i === S.step ? ' now' : '');
    el.disabled = i > S.step;
    el.title = i <= S.step ? topics[i] : '';
    el.setAttribute('aria-label', `Step ${i}: ${topics[i]}` + (i < S.step ? ' (completed) — go back to this step' : i === S.step ? ' (current step)' : ' (locked)'));
    if (i === S.step) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    $('#scr' + i).classList.toggle('hidden', i !== S.step);
  }

  document.querySelectorAll('.goal-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.goal === S.goal);
  });

  // 2. Screen 2: Anchor Time
  const isReset = S.goal === 'reset';
  $('#s2DialView').classList.toggle('hidden', isReset);
  $('#s2ResetView').classList.toggle('hidden', !isReset);

  if (S.goal === 'wake') {
    $('#s2Title').textContent = 'When do you need to wake up?';
    $('#s2Lead').textContent = 'Slide your thumb anywhere around the ring or tap a preset.';
    $('#s2Chips').innerHTML = [
      ['6:00 AM', 360], ['7:00 AM', 420], ['8:00 AM', 480], ['9:00 AM', 540]
    ].map(([lbl, m]) => `<button class="chip" data-wake="${m}">${ic('sun')}${lbl}</button>`).join('');
    $('#bedH').classList.add('locked');
    $('#wakeH').classList.remove('locked');
    $('#wakeH .halo').classList.add('active-halo');
    $('#bedH .halo').classList.remove('active-halo');
    $('#s2CtrLabel').textContent = 'Wake-up alarm';
    $('#s2CtrSub').textContent = 'Slide ring to adjust';
  } else if (S.goal === 'bed') {
    $('#s2Title').textContent = 'When are you going to sleep?';
    $('#s2Lead').textContent = 'Tap "Sleep right now" or slide your thumb around the ring.';
    $('#s2Chips').innerHTML = `
      <button class="chip" id="sleepNowChip">${ic('clock')}Sleep right now</button>
      <button class="chip" data-bed="1380">${ic('moon')}11:00 PM</button>
      <button class="chip" data-bed="0">${ic('moon')}12:00 AM</button>
    `;
    $('#wakeH').classList.add('locked');
    $('#bedH').classList.remove('locked');
    $('#bedH .halo').classList.add('active-halo');
    $('#wakeH .halo').classList.remove('active-halo');
    $('#s2CtrLabel').textContent = 'Lights out';
    $('#s2CtrSub').textContent = 'Slide ring to adjust';
  } else if (S.goal === 'nap') {
    $('#s2Title').textContent = 'When are you taking your nap?';
    $('#s2Lead').textContent = 'Tap "Nap right now" or slide your thumb around the ring.';
    $('#s2Chips').innerHTML = `
      <button class="chip" id="sleepNowChip">${ic('clock')}Nap right now</button>
      <button class="chip" data-bed="780">${ic('sun')}1:00 PM</button>
      <button class="chip" data-bed="900">${ic('sun')}3:00 PM</button>
    `;
    $('#wakeH').classList.add('locked');
    $('#bedH').classList.remove('locked');
    $('#bedH .halo').classList.add('active-halo');
    $('#wakeH .halo').classList.remove('active-halo');
    $('#s2CtrLabel').textContent = 'Lie down at';
    $('#s2CtrSub').textContent = 'Slide ring to adjust';
  } else {
    $('#s2Title').textContent = 'Tell us where you’re starting from';
    $('#s2Lead').textContent = 'We’ll calculate a gradual step-down so you actually feel sleepy at bedtime.';
    if (document.activeElement?.type !== 'time') {
      $('#inCur').value = toT(S.cur);
      $('#inWake').value = toT(S.wake);
    }
  }

  if (!isReset) {
    const stp = S.goal === 'nap' ? 5 : 15;
    const what = S.goal === 'wake' ? 'wake-up alarm' : S.goal === 'bed' ? 'bedtime' : 'nap start time';
    $('#s2Nudge').querySelectorAll('[data-nudge]').forEach(b => {
      const dir = +b.dataset.nudge;
      b.textContent = `${dir < 0 ? '−' : '+'}${stp}m`;
      b.setAttribute('aria-label', `Move ${what} ${stp} minutes ${dir < 0 ? 'earlier' : 'later'}`);
    });
  }

  updateDialGeometry();

  // 3. Screen 3: Cycles / Nap Type / Multi-Night Reset
  $('#s3CyclesView').classList.toggle('hidden', isReset);
  $('#s3ResetView').classList.toggle('hidden', !isReset);
  $('#latStrip').classList.toggle('hidden', isReset);
  $('#clStrip').classList.toggle('hidden', S.goal === 'nap');
  document.querySelectorAll('#clBtns button').forEach(b => {
    b.classList.toggle('on', +b.dataset.cl === S.cl);
    b.setAttribute('aria-pressed', +b.dataset.cl === S.cl);
  });
  $('#clHint').textContent = { 90: 'A common 90-minute cycle — a good starting point for most adults.', 80: 'Shorter ~80m cycles — useful if your body naturally runs faster.', 100: 'Longer ~100m cycles — often useful for teens and recovery nights.' }[S.cl];

  document.querySelectorAll('#latBtns button').forEach(btn => {
    btn.classList.toggle('on', +btn.dataset.lat === S.latency);
  });

  const { DIR, gap: g, days } = computeResetPlan();
  const nNights = S.pace;
  PLAN = days;

  if (S.goal === 'nap') {
    $('#s3Title').textContent = 'Choose your recharge style';
    $('#s3Lead').textContent = `Includes ${S.latency}m to drift off so you get the full nap duration.`;
    buildNap();
  } else if (!isReset) {
    $('#s3Title').textContent = S.goal === 'wake'
      ? `When should you sleep for ${fmt(S.wake)}?`
      : `When should you wake up from ${fmt(S.bed)}?`;
    $('#s3Lead').textContent = `Pick a cycle count (${S.cl}m cycles, includes ${S.latency}m to fall asleep).` + (S.cl === 100 ? ' 5–6 cycles are recommended.' : '');

    const wa = S.goal === 'wake';
    const desc = {
      6: S.cl === 100 ? 'Recommended · full recovery' : 'Full recovery · 6 cycles',
      5: S.cl === 100 ? 'Recommended · 5 cycles' : 'Recommended · 5 cycles',
      4: 'Minimum baseline · 4 cycles',
      3: 'Short crunch · 3 cycles'
    };
    $('#cys').dataset.mode = 'cyc';
    $('#cys').innerHTML = [6, 5, 4, 3].map(n => {
      const need = n * S.cl + S.latency;
      const t = wa ? mod(S.wake - need) : mod(S.bed + need);
      const isSel = S.cycles === n;
      return `<button class="cy${isSel ? ' active' : ''}" data-n="${n}">
        <div class="cy-top">
          <span class="mono" style="font-size:11px;color:var(--mut)">${wa ? 'Lights out' : 'Alarm'}</span>
          ${isSel ? '<span class="cy-tag act">Selected</span>' : (S.cl === 100 ? n >= 5 && n <= 6 : n === 5) ? `<span class="cy-tag rec">${S.cl === 100 ? 'Rec' : 'Best'}</span>` : ''}
        </div>
        <span class="m num" data-k="c${n}" data-m="${t}">${fmt(t)}</span>
        <b>${dfmt(n * S.cl)} sleep</b>
        <i>${desc[n]}</i>
      </button>`;
    }).join('');
  } else {
    $('#s3Title').textContent = g ? `Shift ${DIR < 0 ? 'earlier' : 'later'} by ${dfmt(g)} over ${nNights} nights (about ${Math.round(g / nNights / 5) * 5}m a night)` : 'You’re already on track!';
    $('#s3Lead').textContent = g
      ? `Tap any night below to watch your sleep window stretch ${DIR < 0 ? 'earlier' : 'later'}.`
      : `Sleeping at ${fmt(S.cur)} already gives you full rest before ${fmt(S.wake)}.`;

    document.querySelectorAll('#paceBtns button').forEach(btn => {
      btn.classList.toggle('on', +btn.dataset.pace === S.pace);
    });
    if (S.day > nNights) S.day = nNights;
    S.sim = days[S.day] ?? S.cur;

    const baselineSleep = Math.max(0, (mod(S.wake - S.cur) || 1440) - S.latency);
    let recovered = 0;
    for (let i = 1; i <= nNights; i++) {
      recovered += Math.max(0, ((mod(S.wake - days[i]) || 1440) - S.latency) - baselineSleep);
    }
    $('#debtBox').innerHTML = g > 0 && recovered > 0
      ? `<div class="debt-pill"><span>Sleep recovered over ${nNights} nights</span><b>+${dfmt(recovered)} gained</b></div>`
      : '';

    $('#plan').innerHTML = days.map((bd, i) => {
      const slp = Math.max(0, (mod(S.wake - bd) || 1440) - S.latency);
      const lock = !D.pro && S.pace === 7 && i >= 2;
      return `<button class="day-item${S.day === i ? ' on' : ''}${lock ? ' lk-pro' : ''}" data-d="${i}"${lock ? ' data-lock="1"' : ''}>
        <div>
          <b>${i ? `Night ${i}` : 'Tonight (Baseline)'}${lock ? ' <span class="tagb">PRO</span>' : ''}</b>
          <small>${lock ? 'Unlock the full step-down with Pro' : `${dfmt(slp)} sleep · Screens off ${fmt(bd - 60)}`}</small>
        </div>
        <span class="num" style="color:${lock ? 'var(--mut)' : 'var(--amb)'};font-weight:700">${lock ? '--:--' : fmt(bd)}</span>
      </button>`;
    }).join('');
    updatePreview();
  }

  if (!isReset && S.goal !== 'nap') {
    document.querySelectorAll('#cys .m[data-m]').forEach(el => rollEl(el, +el.dataset.m, el.dataset.k));
  }

  // 4. Screen 4: Final Blueprint + Mini Dial + Passed-Cutoff Detection
  const finalBed = isReset ? (days[actDay()] ?? S.cur) : S.bed;
  const finalTotal = mod(S.wake - finalBed) || 1440;
  const finalSleep = S.goal === 'nap' ? S.napLen : Math.max(0, finalTotal - S.latency);
  const [bt, bc] = badge(finalTotal);

  $('#s4Title').textContent = S.goal === 'nap'
    ? 'Your power nap blueprint'
    : isReset
      ? `Your Night ${actDay()} reset blueprint`
      : 'Your personalized sleep blueprint';
  $('#s4Lead').textContent = S.goal === 'nap'
    ? 'Set your alarm before closing your eyes so you wake right on time.'
    : isReset ? 'Flip between nights below, or tap the dots to inspect your evening cutoffs.' : 'Tap the colored dots on the ring to inspect your evening cutoffs and deep sleep window.';

  $('#mArc').setAttribute('d', arcP(finalBed, finalTotal, 132));
  setTrail('b', finalBed, finalTotal);
  const mpb = pt(finalBed, 132), mpw = pt(S.wake, 132);
  const mGrad = $('#miniGrad');
  mGrad.setAttribute('x1', mpb[0].toFixed(1));
  mGrad.setAttribute('y1', mpb[1].toFixed(1));
  mGrad.setAttribute('x2', mpw[0].toFixed(1));
  mGrad.setAttribute('y2', mpw[1].toFixed(1));

  const pinCoords = {
    caf: pt(finalBed - cafOff(), 103),
    mel: pt(finalBed - 120, 103),
    deep: pt(finalBed + finalTotal / 2, 103)
  };
  document.querySelectorAll('#mPins .pin').forEach(p => {
    const k = p.dataset.k;
    p.classList.toggle('hidden', S.goal === 'nap' && k !== 'deep');
    const pos = pinCoords[k];
    p.setAttribute('transform', `translate(${pos[0].toFixed(1)},${pos[1].toFixed(1)})`);
  });
  $('#pinLegend').classList.toggle('hidden', S.goal === 'nap');

  $('#mCtrTop').textContent = S.goal === 'nap' ? 'Nap duration' : 'Actual sleep';
  $('#mCtrDur').textContent = dfmt(finalSleep);
  $('#mCtrSub').textContent = S.goal === 'nap'
    ? `+${S.latency}m drift-off`
    : isReset
      ? `${(finalSleep / S.cl).toFixed(1)} cycles (${S.cl}m) · ${S.latency}m wind-down`
      : `${S.cycles}×${S.cl}m cycles · ${S.latency}m wind-down`;

  $('#s4BedLbl').textContent = S.goal === 'nap' ? 'Lie down' : isReset ? `Night ${actDay()} lights out` : 'Lights out';
  const np = $('#nightPills');
  np.classList.toggle('hidden', !isReset || g === 0);
  if (isReset) {
    const row = np.querySelector('.np-row'), ad = actDay();
    if (np.dataset.n !== String(S.pace)) {
      np.dataset.n = S.pace;
      row.innerHTML = Array.from({ length: S.pace }, (_, i) => `<button type="button" class="np" data-n="${i + 1}">Night ${i + 1}</button>`).join('');
    }
    row.querySelectorAll('.np').forEach(b => {
      const on = +b.dataset.n === ad;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      b.innerHTML = `Night ${b.dataset.n}${S.pace === 7 && !D.pro && +b.dataset.n >= 2 ? ' <span class="tagb">PRO</span>' : ''}`;
      if (on && S.step === 4) row.scrollLeft = b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2;
    });
    np.querySelector('[data-nd="-1"]').disabled = ad <= 1;
    np.querySelector('[data-nd="1"]').disabled = ad >= S.pace;
  }
  FB = finalBed;
  rollEl($('#s4Bed'), finalBed, 's4b');
  rollEl($('#s4Wake'), S.wake, 's4w');
  $('#s4Badge').textContent = bt;
  $('#s4Badge').style.color = bc;

  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const minsUntilBed = mod(finalBed - nowMins);
  const minsSinceBed = mod(nowMins - finalBed);
  const isAlreadyPassed = cutoffMins => {
    if (S.goal === 'nap') return false;
    if (S.goal === 'reset' && actDay() > 1) return false;
    // Up to 4h after target lights-out, tonight's evening cutoffs still count as passed
    // (otherwise mod() wraps and the plan jumps to "tomorrow night" at 11:30 PM).
    if (minsSinceBed > 0 && minsSinceBed <= 240) return true;
    const minsBeforeBed = mod(finalBed - cutoffMins);
    return minsUntilBed < 720 && minsBeforeBed > minsUntilBed;
  };

  const recent = Object.keys(D.logs).filter(k => !D.logs[k].demo).sort().slice(-3).map(k => D.logs[k]);
  const tagN = t => recent.filter(l => Array.isArray(l.tags) && l.tags.includes(t)).length;
  const HABIT = { coffee: 'Late Coffee', utensils: 'Late Meal', phone: 'Screen Glow' };
  const habitTip = k => { const n = HABIT[k] ? tagN(HABIT[k]) : 0; return n ? `<p class="cut-tip">You tagged ${HABIT[k].toLowerCase()} on ${n} of your last ${recent.length} check-ins. Start this earlier tonight.</p>` : ''; };
  // Caffeine selector: say what it controls and show the live cutoff it produces (overnight plans only).
  $('#cafBox').classList.toggle('hidden', S.goal === 'nap');
  if (S.goal !== 'nap') {
    const cafH = cafOff() / 60, cups = cafH - 7, cafAt = finalBed - cafOff();
    $('#cafNote').innerHTML = `<b>${cups} ${cups === 1 ? 'cup' : 'cups'} a day:</b> last caffeine <b>${cafH}h</b> before lights-out, at <b class="num">${fmt(cafAt)}</b>. Each extra cup moves the cutoff 1h earlier.`
      + (isAlreadyPassed(cafAt) ? ' <span class="caf-pass">That cutoff has passed today.</span>' : '')
      + (tagN('Late Coffee') ? ` <span class="caf-pass">Late coffee showed up in ${tagN('Late Coffee')} of your last ${recent.length} check-ins. Try one cup fewer, or cut off an hour earlier.</span>` : '');
  }

  if (S.goal === 'nap') {
    $('#eveningLbl').textContent = 'Pre-Nap Checklist';
    $('#cut').innerHTML = [
      ['coffee', 'Optional "Nappuccino"', 'Drink espresso right before lying down — caffeine kicks in at 20m', finalBed],
      ['phone', 'Do Not Disturb on', 'Silence notifications and darken the room', finalBed],
      ['alarm', 'Nap alarm', 'Wake immediately when it rings to prevent sleep inertia', S.wake]
    ].map(r => `
      <div class="cut-row">
        <div class="cut-ic">${NXART[NXCUT[r[0]]]||ic(r[0])}</div>
        <div><b>${r[1]}</b><p>${r[2]}</p></div>
        <div class="cut-right"><span class="t num">${fmt(r[3])}</span></div>
      </div>
    `).join('');
  } else {
    $('#eveningLbl').textContent = 'Evening Wind-Down Checklist';
    const cutoffs = [
      ['coffee', 'Last caffeine', `Last coffee, tea, or energy drink (${cafOff()/60}h before bed)`, finalBed - cafOff()],
      ['utensils', 'Last heavy meal', 'Finish dinner 3h before bed for deeper rest', finalBed - 180],
      ['lamp', 'Dim Bright Lights', 'Switch to warm lamps 2h before bed', finalBed - 120],
      ['phone', 'Screens off', 'Put phone away 1h before lights-out', finalBed - 60]
    ];
    $('#cut').innerHTML = cutoffs.map(r => {
      const passed = isAlreadyPassed(r[3]);
      return `
        <div class="cut-row${passed ? ' passed' : ''}">
          <div class="cut-ic">${NXART[NXCUT[r[0]]]||ic(r[0])}</div>
          <div><b>${r[1]}</b><p>${r[2]}</p>${habitTip(r[0])}${passed ? `<p class="cut-tip">${{
            coffee: 'Had caffeine late? Expect slightly lighter deep sleep tonight.',
            utensils: 'Ate late? A gentle walk can help digestion before bed.',
            lamp: 'Missed the dim-down? Switch to low, warm lamps now.',
            phone: 'Still scrolling? Use night mode and keep brightness low.'
          }[r[0]]}</p>` : ''}</div>
          <div class="cut-right">
            <span class="t num">${fmt(r[3])}</span>
            ${passed ? '<span class="passed-tag">Passed today</span>' : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  const morn = [
    ['droplets', 'Hydrate first', 'Drink a full glass of water right after waking', S.wake],
    ['sun', 'Get Morning Sunlight', sunTip(), S.wake + 15],
    ['coffee', 'Delay First Caffeine', 'Wait 90 minutes after waking before coffee so you don’t crash in the afternoon', S.wake + 90]
  ];
  $('#mornCut').innerHTML = morn.map(r => `
    <div class="cut-row">
      <div class="cut-ic ok">${ic(r[0])}</div>
      <div><b>${r[1]}</b><p>${r[2]}</p></div>
      <div class="cut-right"><span class="t num">${fmt(r[3])}</span></div>
    </div>
  `).join('');

  try { coachSync(); } catch (e) {}
  try { holApply(); } catch (e) {}
  alSync();
  save();
}

// Tick Audio & Haptics
let ac = null, snd = false;
const tick = () => {
  if (navigator.vibrate) navigator.vibrate(5);
  if (!snd) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.value = 1480;
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + 0.05);
  } catch (e) {}
};

$('#snd').onclick = e => {
  snd = !snd;
  const b = e.currentTarget;
  b.setAttribute('aria-pressed', snd);
  $('#sndIc').innerHTML = snd ? ICONS.volOn : ICONS.volOff;
  if (snd) tick();
};

// Step 1 Goal Selection -> Auto-advance to Step 2
document.querySelectorAll('.goal-card').forEach(btn => {
  btn.onclick = () => {
    S.goal = btn.dataset.goal;
    if (S.goal === 'wake') {
      S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
    } else if (S.goal === 'bed') {
      const now = new Date();
      S.bed = snap5(now.getHours() * 60 + now.getMinutes());
      S.wake = mod(S.bed + (S.cycles * S.cl + S.latency));
    } else if (S.goal === 'nap') {
      const now = new Date();
      S.bed = snap5(now.getHours() * 60 + now.getMinutes());
      S.wake = mod(S.bed + S.napLen + S.latency);
    } else {
      S.day = 0;
      S.sim = S.cur;
    }
    tick();
    goStep(2);
  };
});

function syncTimes() {
  if (S.goal === 'wake') S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
  else if (S.goal === 'bed') S.wake = mod(S.bed + (S.cycles * S.cl + S.latency));
  else if (S.goal === 'nap') S.wake = mod(S.bed + S.napLen + S.latency);
}
function setNap(k) {
  S.napKind = k;
  S.napLen = k === 'c' ? S.napCust : +k;
  syncTimes();
}

// Clickable progress stepper
document.querySelectorAll('.prog-btn').forEach(btn => {
  btn.onclick = () => {
    const t = +btn.dataset.step;
    if (t > S.step) return;
    if (t === S.step) {
      if (G && !RM) G.fromTo(btn.firstElementChild, { scaleY: 1.9 }, { scaleY: 1, duration: 0.3, ease: 'back.out(1.3)' });
      return;
    }
    if (t === 3) syncTimes();
    tick();
    goStep(t);
  };
});

// Wizard Back / Next Buttons
document.querySelectorAll('[data-go]').forEach(btn => {
  btn.onclick = () => {
    const target = +btn.dataset.go;
    if (target === 3) syncTimes();
    tick();
    goStep(target);
  };
});

$('#restartBtn').onclick = () => { tick(); goStep(1); };
$('#doneReset').onclick = () => { tick(); goStep(1); };

// Screen 2 Quick Chips (with smooth GSAP elastic tween)
$('#s2Chips').onclick = e => {
  const wBtn = e.target.closest('[data-wake]');
  const bBtn = e.target.closest('[data-bed]');
  const nowBtn = e.target.closest('#sleepNowChip');
  if (wBtn) {
    tick();
    tweenDialTo('wake', +wBtn.dataset.wake);
  } else if (bBtn) {
    tick();
    tweenDialTo('bed', +bBtn.dataset.bed);
  } else if (nowBtn) {
    const now = new Date();
    const m = snap5(now.getHours() * 60 + now.getMinutes());
    tick();
    tweenDialTo('bed', m);
    showToast(`Start time set to now (${fmt(m)})`);
  }
};

// Screen 2 fine-tune nudges: -15m / +15m (-5m / +5m for naps), same elastic tween as the presets.
// Rapid taps stack from the in-flight target so two quick taps always mean two steps.
let nudgeTo = null;
$('#s2Nudge').onclick = e => {
  const b = e.target.closest('[data-nudge]');
  if (!b || S.goal === 'reset') return;
  const field = S.goal === 'wake' ? 'wake' : 'bed';
  const grid = S.goal === 'nap' ? snap5 : snap;
  const stp = S.goal === 'nap' ? 5 : 15;
  const inFlight = G && G.isTweening(S) && nudgeTo && nudgeTo.field === field;
  const target = grid((inFlight ? nudgeTo.v : S[field]) + (+b.dataset.nudge) * stp);
  nudgeTo = { field, v: target };
  tick();
  tweenDialTo(field, target);
};

// =========================================================================
// MOBILE-OPTIMIZED 60FPS CIRCULAR SLIDER WITH MAGNETIC DETENT SNAP
// =========================================================================
const svg = $('#svg');
var activeDragId = null;
let lastDetent = null;
let rafPending = false;
let latestPointerAngle = 0;

let dialRect = null;
function pointerToMinutes(clientX, clientY) {
  const r = dialRect || svg.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const angle = Math.atan2(clientX - cx, -(clientY - cy));
  return mod((angle / (2 * Math.PI)) * M);
}

function commitContinuousAngle(rawMins) {
  const stepSize = S.goal === 'nap' ? 5 : 15;
  const detent = mod(Math.round(rawMins / stepSize) * stepSize);

  if (detent !== lastDetent) {
    lastDetent = detent;
    tick();
  }

  const diffToDetent = ((detent - rawMins + 720) % M) - 720;
  const magneticMins = Math.abs(diffToDetent) < 3.4 ? rawMins + diffToDetent * 0.65 : rawMins;

  if (activeDragId === 'wakeH') {
    S.wake = magneticMins;
    S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
  } else if (activeDragId === 'bedH') {
    S.bed = magneticMins;
    S.wake = S.goal === 'nap'
      ? mod(S.bed + S.napLen + S.latency)
      : mod(S.bed + (S.cycles * S.cl + S.latency));
  }
  updateDialGeometry();
}

function startDialDrag(e) {
  if (S.goal === 'reset') return;
  dialRect = svg.getBoundingClientRect();
  const r = dialRect;
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  const distNorm = Math.hypot(dx, dy) / (r.width / 2);

  if (distNorm < 0.36 || distNorm > 1.25) return;

  activeDragId = S.goal === 'wake' ? 'wakeH' : 'bedH';
  dismissCoach();
  const handleEl = $('#' + activeDragId);
  handleEl.classList.add('dragging');
  if (G) G.killTweensOf(S);

  try { svg.setPointerCapture(e.pointerId); } catch (err) {}
  e.preventDefault();

  lastDetent = null;
  latestPointerAngle = pointerToMinutes(e.clientX, e.clientY);
  commitContinuousAngle(latestPointerAngle);
}

function moveDialDrag(e) {
  if (!activeDragId) return;
  e.preventDefault();
  latestPointerAngle = pointerToMinutes(e.clientX, e.clientY);
  if (!rafPending) {
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      if (activeDragId) commitContinuousAngle(latestPointerAngle);
    });
  }
}

function endDialDrag(e) {
  if (!activeDragId) return;
  const finishedId = activeDragId;
  activeDragId = null;
  lightTicks(null);
  dialRect = null;
  $('#' + finishedId).classList.remove('dragging');
  try { svg.releasePointerCapture(e.pointerId); } catch (err) {}

  if (finishedId === 'wakeH') {
    tweenDialTo('wake', snap(S.wake));
  } else {
    const target = S.goal === 'nap' ? snap5(S.bed) : snap(S.bed);
    tweenDialTo('bed', target);
  }
}

svg.addEventListener('pointerdown', startDialDrag, { passive: false });
svg.addEventListener('pointermove', moveDialDrag, { passive: false });
svg.addEventListener('pointerup', endDialDrag);
svg.addEventListener('pointercancel', endDialDrag);

const kbTo = {};
for (const id of ['bedH', 'wakeH']) {
  $('#' + id).addEventListener('keydown', e => {
    const nk = S.goal === 'nap', step = { ArrowRight: nk ? 5 : 15, ArrowUp: nk ? 5 : 15, ArrowLeft: nk ? -5 : -15, ArrowDown: nk ? -5 : -15, PageUp: nk ? 30 : 60, PageDown: nk ? -30 : -60 }[e.key];
    if (!step) return;
    e.preventDefault();
    const active = (id === 'wakeH' && S.goal === 'wake') || (id === 'bedH' && (S.goal === 'bed' || S.goal === 'nap'));
    if (!active) {
      showToast(id === 'bedH' ? 'Bedtime follows your wake time — move the sun handle instead' : 'Wake time follows your start time — move the moon handle instead');
      return;
    }
    const field = id === 'wakeH' ? 'wake' : 'bed';
    const grid = S.goal === 'nap' ? snap5 : snap;
    const inFlight = G && G.isTweening(S) && kbTo[field] != null;
    const target = grid((inFlight ? kbTo[field] : S[field]) + step);
    kbTo[field] = target;
    dismissCoach();
    tick();
    tweenDialTo(field, target);
  });
}

// Screen 2 Broken Schedule Inputs & Steppers
$('#inCur').onchange = e => {
  const [h, m] = e.target.value.split(':');
  if (h !== '' && m !== undefined && m !== '' && Number.isFinite(+h) && Number.isFinite(+m)) {
    S.cur = snap(+h * 60 + +m);
    S.sim = S.cur;
    S.day = 0;
  }
  render();
};
$('#inWake').onchange = e => {
  const [h, m] = e.target.value.split(':');
  if (h !== '' && m !== undefined && m !== '' && Number.isFinite(+h) && Number.isFinite(+m)) S.wake = snap(+h * 60 + +m);
  render();
};
document.querySelectorAll('.step-b').forEach(btn => {
  btn.onclick = () => {
    const k = btn.dataset.st, d = +btn.dataset.d;
    S[k] = snap(S[k] + d);
    if (k === 'cur') { S.sim = S.cur; S.day = 0; }
    tick();
    render();
  };
});

// Screen 3 Latency & Pace Controls
$('#latBtns').onclick = e => {
  const b = e.target.closest('[data-lat]');
  if (!b) return;
  S.latency = +b.dataset.lat;
  if (S.goal === 'wake') S.bed = mod(S.wake - (S.cycles * S.cl + S.latency));
  else if (S.goal === 'bed') S.wake = mod(S.bed + (S.cycles * S.cl + S.latency));
  else if (S.goal === 'nap') S.wake = mod(S.bed + S.napLen + S.latency);
  tick();
  render();
};

$('#paceBtns').onclick = e => {
  const b = e.target.closest('[data-pace]');
  if (!b) return;
  if (+b.dataset.pace === 7 && !D.pro) { openBizModal('pro', b); return; }
  S.pace = +b.dataset.pace;
  S.day = 0;
  S.sim = S.cur;
  tick();
  render();
};

// Custom nap builder (built once, then updated in place so the slider keeps focus/drag)
function buildNap() {
  const cys = $('#cys');
  if (cys.dataset.mode !== 'nap') {
    cys.dataset.mode = 'nap';
    const std = (k, name, info) => `<button type="button" class="cy" data-nap="${k}" aria-pressed="false">
        <div class="cy-top"><span class="mono" style="font-size:11px;color:var(--mut)">Alarm at</span><span class="tg"></span></div>
        <span class="m num"></span><b>${name} (${k}m)</b><i>${info}</i></button>`;
    cys.innerHTML = std(20, 'Power Nap', 'Light sleep only · Zero grogginess') + std(90, 'Full Cycle Nap', 'Complete REM + deep cycle · Full reset') + `
      <div class="cy cy-cust" data-nap="c">
        <button type="button" class="cn-sel" aria-pressed="false" aria-label="Select custom nap"><div class="cy-top"><span class="mono" style="font-size:11px;color:var(--mut)">Alarm at</span><span class="tg"></span></div>
        <span class="m num"></span>
        <b>Custom Nap (<span id="cnLen"></span>m)</b></button>
        <div class="cn-ctl">
          <button type="button" class="cn-b" data-cn="-5" aria-label="Shorten custom nap by 5 minutes">−</button>
          <input type="range" id="cnR" min="10" max="120" step="5" aria-label="Custom nap duration in minutes">
          <button type="button" class="cn-b" data-cn="5" aria-label="Lengthen custom nap by 5 minutes">+</button>
        </div>
        <span class="inertia" id="cnWarn"></span>
      </div>`;
  }
  [['20', 20], ['90', 90], ['c', S.napCust]].forEach(([k, len]) => {
    const c = cys.querySelector(`[data-nap="${k}"]`), sel = S.napKind === k;
    c.classList.toggle('active', sel);
    const pb = c.matches('button') ? c : c.querySelector('.cn-sel'); if (pb) pb.setAttribute('aria-pressed', sel);
    c.querySelector('.tg').innerHTML = sel ? '<span class="cy-tag act">Selected</span>' : k === '20' ? '<span class="cy-tag rec">Quickest</span>' : k === 'c' ? '<span class="cy-tag pick">Select Custom</span>' : '';
    rollEl(c.querySelector('.m'), S.bed + len + S.latency, 'n' + k);
  });
  const r = $('#cnR');
  if (+r.value !== S.napCust) r.value = S.napCust;
  r.style.setProperty('--p', ((S.napCust - 10) / 110 * 100) + '%');
  r.setAttribute('aria-valuetext', S.napCust + ' minutes');
  $('#cnLen').textContent = S.napCust;
  const [txt, cls] = inertia(S.napCust), w = $('#cnWarn');
  if (w.dataset.k !== cls + txt) {
    w.dataset.k = cls + txt;
    w.className = 'inertia ' + cls;
    w.innerHTML = ic(cls === 'bad' ? 'alert' : 'zap') + `<span>${txt}</span>`;
  }
}

// Screen 3 Cycle & Nap Selection
$('#cys').onclick = e => {
  const c = e.target.closest('.cy');
  if (!c) return;
  if (c.dataset.nap) {
    if (e.target.closest('#cnR')) return;
    const bump = e.target.closest('.cn-b');
    if (bump) { S.napCust = Math.max(10, Math.min(120, S.napCust + +bump.dataset.cn)); setNap('c'); }
    else setNap(c.dataset.nap);
  } else {
    S.cycles = +c.dataset.n;
    syncTimes();
  }
  tick();
  render();
  if (G && !RM) G.fromTo(c, { scale: 0.97 }, { scale: 1, duration: 0.3, ease: 'back.out(1.3)' });
};
$('#cys').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('cy-cust')) {
    e.preventDefault();
    setNap('c'); tick(); render();
  }
});
$('#cys').addEventListener('pointerdown', e => {
  if (e.target.id === 'cnR' && S.napKind !== 'c') { setNap('c'); tick(); render(); }
});
$('#cys').addEventListener('input', e => {
  if (e.target.id !== 'cnR') return;
  S.napCust = +e.target.value;
  setNap('c');
  tick();
  render();
});

// Cycle length / profile toggle
$('#clBtns').onclick = e => {
  const b = e.target.closest('[data-cl]');
  if (!b) return;
  
  S.cl = +b.dataset.cl;
  if (S.cl === 100 && S.cycles < 5) S.cycles = 5;
  if (S.goal !== 'reset') syncTimes();
  tick();
  render();
};

// Geolocation for real sunrise / sunset (stays on-device)
$('#geoBtn').onclick = () => {
  if (GEO) {
    GEO = null;
    try { localStorage.removeItem('nocturne_geo'); } catch (e) {}
    applySolar(true);
    netRefresh();
    showToast('Using timezone-based sunrise & sunset');
    return;
  }
  if (!navigator.geolocation) { showToast('Location isn’t available on this device'); return; }
  const btn = $('#geoBtn');
  btn.disabled = true;
  $('#geoLbl').textContent = 'Locating…';
  navigator.geolocation.getCurrentPosition(pos => {
    GEO = { lat: pos.coords.latitude, lon: pos.coords.longitude };
    try { localStorage.setItem('nocturne_geo', JSON.stringify(GEO)); } catch (e) {}
    btn.disabled = false;
    applySolar(true);
    netRefresh();
    showToast('Dial updated for your local sunrise & sunset');
  }, () => {
    btn.disabled = false;
    solarLabel();
    showToast('Couldn’t get location — using timezone estimate');
  }, { timeout: 8000, maximumAge: 3600000 });
};

// Screen 3 Multi-Night Arc Preview (GSAP-tweened)
const PV = { d: null };
const outlineP = (a, d) => {
  d = Math.min(d, 1439.9);
  const f = v => v[0].toFixed(1) + ' ' + v[1].toFixed(1), L = d > 720 ? 1 : 0;
  return `M${f(pt(a, 145))}A145 145 0 ${L} 1 ${f(pt(a + d, 145))}L${f(pt(a + d, 119))}A119 119 0 ${L} 0 ${f(pt(a, 119))}Z`;
};
function drawPreview(d) {
  const b = S.wake - d, p1 = pt(b, 132), p2 = pt(S.wake, 132), g = $('#prevGrad');
  $('#pArc').setAttribute('d', arcP(mod(b), d, 132));
  setTrail('c', mod(b), d);
  g.setAttribute('x1', p1[0].toFixed(1)); g.setAttribute('y1', p1[1].toFixed(1));
  g.setAttribute('x2', p2[0].toFixed(1)); g.setAttribute('y2', p2[1].toFixed(1));
  $('#pBed').setAttribute('transform', `translate(${p1[0].toFixed(1)},${p1[1].toFixed(1)})`);
  $('#pBedT').textContent = fmt(b);
  $('#pDur').textContent = dfmt(Math.max(0, d - S.latency)) + ' sleep';
}
function updatePreview() {
  const bd = PLAN[S.day] ?? S.cur, dT = mod(S.wake - bd) || 1440, d0 = mod(S.wake - S.cur) || 1440;
  $('#pBase').setAttribute('d', outlineP(mod(S.cur), d0));
  $('#pLbl2').textContent = S.day ? `Night ${S.day}` : 'Tonight';
  $('#prevSvg').setAttribute('aria-label', `${S.day ? 'Night ' + S.day : 'Tonight'}: lights out ${fmt(bd)}, ${dfmt(Math.max(0, dT - S.latency))} sleep. Dashed outline shows your current baseline.`);
  if (G) G.killTweensOf(PV);
  if (PV.d == null || S.step !== 3 || !G || RM || PV.d === dT) { PV.d = dT; drawPreview(dT); return; }
  G.to(PV, { d: dT, duration: 0.85, ease: 'power4.out', onUpdate: () => drawPreview(PV.d), onComplete: () => drawPreview(dT) });
}
function goDay(i) {
  S.day = i;
  S.sim = PLAN[i];
  render();
}
$('#plan').onclick = e => {
  const b = e.target.closest('.day-item');
  if (b && b.dataset.lock && S.pace === 7 && !D.pro) { openBizModal('pro', b); return; }
  if (b) { tick(); goDay(+b.dataset.d); }
};

// Step 4 night switcher (reset goal)
$('#nightPills').onclick = e => {
  const b = e.target.closest('[data-n],[data-nd]');
  if (!b || b.disabled) return;
  const n = Math.max(1, Math.min(S.pace, b.dataset.nd ? actDay() + +b.dataset.nd : +b.dataset.n));
  if (S.pace === 7 && !D.pro && n >= 2) { openBizModal('pro', b); return; }
  S.day = n;
  S.sim = PLAN[n];
  tick();
  render();
  updateNowAndCountdown();
  if (G && !RM) G.fromTo('#mArc', { opacity: 0.25 }, { opacity: 1, duration: 0.3, ease: 'power4.out' });
};

// Screen 4 Mini Dial Pin Tooltips
$('#mPins').addEventListener('click', e => {
  const p = e.target.closest('.pin');
  if (!p) return;
  const finalBed = getActiveBed();
  showPinTip(p.dataset.k, finalBed);
});
$('#mPins').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    const p = e.target.closest('.pin');
    if (p) {
      e.preventDefault();
      const finalBed = getActiveBed();
      showPinTip(p.dataset.k, finalBed);
    }
  }
});

// Native Web Share API / Clipboard Link
$('#shareBtn').onclick = async () => {
  const hash = `#bed=${snap5(S.bed)}&wake=${snap5(S.wake)}&cur=${snap(S.cur)}&goal=${S.goal}&lat=${S.latency}&pace=${S.pace}&cl=${S.cl}&cy=${S.cycles}&nap=${S.napLen}&day=${S.goal === 'reset' ? actDay() : 0}`;
  history.replaceState(null, '', hash);
  const url = location.href;
  const finalBed = getActiveBed();
  const text = `My Nocturne Sleep Plan${S.goal === 'reset' ? ' (Night ' + actDay() + ')' : ''}: Lights out at ${fmt(finalBed)}, Wake up at ${fmt(S.wake)}.`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Nocturne Sleep Blueprint', text, url });
      return;
    } catch (e) {}
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast('Shareable link copied to clipboard');
  } catch (e) {
    showToast('URL updated — copy address bar to share');
  }
};

// Copy Blueprint: clean plain-text summary to the clipboard
function blueprintText() {
  const rows = sel => [...document.querySelectorAll(sel + ' .cut-row')].map(r => {
    const t = ((r.querySelector('.t') || {}).textContent || '').trim();
    const b = ((r.querySelector('b') || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const p = r.querySelector('p:not(.cut-tip)');
    return `  ${t.padEnd(8)} ${b}${p ? ' — ' + p.textContent.trim() : ''}`;
  });
  const L = [];
  L.push('NOCTURNE · SLEEP BLUEPRINT');
  L.push($('#s4Title').textContent);
  L.push('');
  L.push('SCHEDULE');
  L.push(`  ${$('#s4BedLbl').textContent}: ${$('#s4Bed').textContent}`);
  L.push(`  Wake up: ${$('#s4Wake').textContent}`);
  L.push(`  Sleep: ${$('#mCtrDur').textContent} (${$('#mCtrSub').textContent})`);
  L.push(`  Verdict: ${$('#s4Badge').textContent}`);
  L.push('');
  L.push($('#eveningLbl').textContent.toUpperCase());
  L.push(...rows('#cut'));
  L.push('');
  L.push($('#mornCut').previousElementSibling.textContent.toUpperCase());
  L.push(...rows('#mornCut'));
  L.push('');
  L.push('LOCAL SOLAR TARGETS');
  L.push(`  ${$('#solarTxt').textContent}`);
  L.push(`  ${sunExplain()}`);
  const hol = $('#holNote');
  if (hol && !hol.classList.contains('hidden')) L.push(`  ${$('#holTxt').textContent}`);
  if (!isOnline() || NETFAIL.wx || NETFAIL.hol) L.push('  (Offline — using standard solar defaults)');
  L.push('');
  L.push('Planned with Nocturne — educational tool, not medical advice.');
  return L.join('\n');
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-999px;opacity:0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch (e) { return false; }
}
$('#copyBp').onclick = async () => {
  const ok = await copyText(blueprintText());
  showToast(ok ? 'Blueprint copied to clipboard' : 'Couldn’t copy — try Share instead');
  if (!ok) return;
  const b = $('#copyBp'), l = $('#copyBpLbl');
  b.classList.add('done'); l.textContent = 'Copied ✓';
  clearTimeout(b._tm);
  b._tm = setTimeout(() => { b.classList.remove('done'); l.textContent = 'Copy Blueprint'; }, 2200);
};

// Generate Downloadable PNG Summary Card via HTML5 Canvas
$('#saveImgBtn').onclick = async () => {
  try { await Promise.all([document.fonts.ready, document.fonts.load('400 44px Fraunces'), document.fonts.load('700 46px "JetBrains Mono"'), document.fonts.load('600 23px "Plus Jakarta Sans"')]); } catch (e) {}
  const sunMins = (sunPlan() || {}).mins || 15;
  const isReset = S.goal === 'reset';
  const finalBed = getActiveBed();
  const finalTotal = mod(S.wake - finalBed) || 1440;
  const finalSleep = S.goal === 'nap' ? S.napLen : Math.max(0, finalTotal - S.latency);

  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 900, 1120);
  bgGrad.addColorStop(0, '#080C18');
  bgGrad.addColorStop(1, '#030412');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 900, 1120);

  ctx.strokeStyle = 'rgba(232,238,242,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, 40, 820, 1040, 32);
  ctx.stroke();

  ctx.fillStyle = '#E8EEF2';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('NOCTURNE · SLEEP BLUEPRINT', 84, 112);

  ctx.fillStyle = '#E8EEF2';
  ctx.font = '400 44px Fraunces, Georgia, serif';
  ctx.fillText(isReset ? `Night ${actDay()} Body-Clock Reset` : S.goal === 'nap' ? `${S.napLen}m ${S.napLen === 20 ? 'Power ' : ''}Nap Schedule` : 'Tonight & Tomorrow Plan', 84, 170);

  const drawBox = (x, y, w, h, label, val, accent) => {
    ctx.fillStyle = 'rgba(232,238,242,0.04)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,238,242,0.09)';
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x + 32, y + 42, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7C8B9E';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, x + 50, y + 49);

    ctx.fillStyle = '#E8EEF2';
    ctx.font = '700 46px "JetBrains Mono", monospace';
    ctx.fillText(val, x + 28, y + 112);
  };
  drawBox(84, 215, 355, 145, 'LIGHTS OUT', fmt(finalBed), '#E8EEF2');
  drawBox(461, 215, 355, 145, 'WAKE UP', fmt(S.wake), '#29FDBA');

  ctx.fillStyle = 'rgba(41,253,186,0.14)';
  ctx.beginPath();
  ctx.roundRect(84, 385, 732, 56, 16);
  ctx.fill();
  ctx.fillStyle = '#29FDBA';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(S.goal === 'nap' || isReset ? `Target Sleep: ${dfmt(finalSleep)}  ·  Includes ${S.latency}m fall-asleep window` : `Target Sleep: ${dfmt(finalSleep)} · ${S.cycles} × ${S.cl}m cycles · +${S.latency}m to drift off`, 112, 421);

  const rows = S.goal === 'nap'
    ? [
        ['Lie down & silence phone', fmt(finalBed)],
        ['Nap alarm', fmt(S.wake)],
        ['Get bright light & hydrate', fmt(S.wake + 5)]
      ]
    : [
        [`Last caffeine (${cafOff()/60}h prior)`, fmt(finalBed - cafOff())],
        ['Finish last heavy meal (3h prior)', fmt(finalBed - 180)],
        ['Dim Bright Lights (2h prior)', fmt(finalBed - 120)],
        ['Screens off (1h prior)', fmt(finalBed - 60)],
        [`Morning sunlight (${sunMins}m outdoors)`, fmt(S.wake + sunMins)],
        ['First coffee window (+90m)', fmt(S.wake + 90)]
      ];

  let ry = 505;
  rows.forEach(([title, timeStr]) => {
    ctx.fillStyle = 'rgba(232,238,242,0.03)';
    ctx.beginPath();
    ctx.roundRect(84, ry - 36, 732, 68, 16);
    ctx.fill();

    ctx.fillStyle = '#E8EEF2';
    ctx.font = '600 23px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(title, 112, ry + 6);

    ctx.fillStyle = '#29FDBA';
    ctx.font = '700 25px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(timeStr, 788, ry + 7);
    ctx.textAlign = 'left';
    ry += 84;
  });

  ctx.fillStyle = '#7C8B9E';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Generated by Nocturne Sleep Planner', 84, 1042);

  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'nocturne-sleep-blueprint.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    showToast('Saved sleep blueprint image!');
  });
};

// .ics Calendar Export
$('#exp').onclick = () => {
  if (S.goal === 'reset' && S.pace === 7 && !D.pro) { openBizModal('pro', $('#exp')); return; }
  const now = new Date();
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const ymdOffset = daysAdd => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAdd);
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  };
  const ev = (title, mins, len, desc, dayOffset = 0, daily = true) => {
    mins = mod(mins);
    const lines = [
      'BEGIN:VEVENT',
      `UID:nocturne-${title.replace(/\W/g, '')}-${dayOffset}-${stamp}@nocturne`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${ymdOffset(dayOffset)}T${pad((mins / 60) | 0)}${pad(mins % 60)}00`,
      `DURATION:PT${len}M`,
      ...(daily ? ['RRULE:FREQ=DAILY'] : []),
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${title}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT'
    ];
    return lines.join('\r\n');
  };

  let events = [];
  if (S.goal === 'reset') {
    PLAN.forEach((bd, idx) => {
      const label = idx === 0 ? 'Tonight' : `Night ${idx}`;
      events.push(ev(`Nocturne Wind Down (${label})`, bd - 60, 60, `Screens off. Lights out at ${fmt(bd)}.`, idx, false));
      events.push(ev(`Nocturne Wake Up (${label})`, S.wake, 15, 'Hydrate and get 15 minutes of outdoor morning sunlight.', idx + 1, false));
    });
  } else if (S.goal === 'nap') {
    events = [
      ev(`Nocturne ${S.napLen}m Nap`, snap5(S.bed), S.napLen + S.latency, `Lie down at ${fmt(S.bed)}. Alarm at ${fmt(S.wake)}.`, 0, false),
      ev('Nocturne Nap Alarm', snap5(S.wake), 5, 'Time to wake up and hydrate!', 0, false)
    ];
  } else {
    const b = snap(S.bed);
    events = [
      ev('Nocturne Wind Down', b - 60, 60, `Screens off and dim lights. Lights out at ${fmt(b)}. Plan: ${S.cycles} x ${S.cl}m sleep cycles.`, 0, true),
      ev('Nocturne Wake Up', snap(S.wake), 15, `Hydrate and get 15 minutes of outdoor morning sunlight. (${S.cycles} x ${S.cl}m cycles)`, 0, true)
    ];
  }

  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nocturne//Sleep Planner//EN', ...events, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
  a.href = url;
  a.download = S.goal === 'reset' ? `nocturne-${S.pace}day-reset.ics` : S.goal === 'nap' ? 'nocturne-nap.ics' : 'nocturne-schedule.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  showToast(`Saved ${a.download}`);
};

// =========================================================================
// LIVE ALARM: Web Audio harmonic chime + Screen Wake Lock
// =========================================================================
const AL = { on: false, ring: false, snooze: false, target: 0, iv: null, loop: null, lock: null, n: 0 };
const alCtx = () => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
};
function chime(level = 0.5, rep = 0) {
  const c = alCtx();
  if (!c) return;
  const t0 = c.currentTime + 0.03;
  const master = c.createGain(), comp = c.createDynamicsCompressor();
  master.gain.value = Math.min(0.75, 0.1 + level * 0.55);
  master.connect(comp).connect(c.destination);
  const base = [523.25, 659.25, 783.99, 987.77, 1046.5];
  (rep >= 2 ? base.concat([1318.5, 1568]) : base).forEach((f, i) => {
    const t = t0 + i * 0.17;
    [[1, 0.55], [2, 0.2], [3.01, 0.08], [4.2, 0.03]].forEach(([m, a]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(a, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4 / Math.pow(m, 0.7));
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 2.5);
    });
  });
  setTimeout(() => { try { master.disconnect(); comp.disconnect(); } catch (e) {} }, 4000);
}
const nextOcc = () => {
  const d = new Date();
  d.setHours((S.wake / 60) | 0, S.wake % 60, 0, 0);
  if (+d <= Date.now()) d.setDate(d.getDate() + 1);
  return +d;
};
const hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(s / 3600 | 0)}:${pad(s % 3600 / 60 | 0)}:${pad(s % 60)}`; };
const tMin = ts => { const d = new Date(ts); return d.getHours() * 60 + d.getMinutes(); };

async function lockOn() {
  try {
    if (!('wakeLock' in navigator) || AL.lock) return;
    AL.lock = await navigator.wakeLock.request('screen');
    AL.lock.addEventListener('release', () => { AL.lock = null; alUI(); });
    alUI();
  } catch (e) { AL.lock = null; }
}
function lockOff() { try { AL.lock && AL.lock.release(); } catch (e) {} AL.lock = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && AL.on) { lockOn(); alTick(); } });

function alUI() {
  $('#alSw').setAttribute('aria-checked', AL.on);
  $('#alSw').setAttribute('aria-label', AL.on ? 'Disarm live alarm' : 'Arm live alarm');
  const card = $('#alCard');
  card.classList.toggle('armed', AL.on);
  card.classList.toggle('prom', S.goal === 'nap' || S.goal === 'bed');
  $('#alBody').classList.toggle('hidden', !AL.on);
  $('#alSub').textContent = AL.on
    ? `Armed · rings at ${fmt(tMin(AL.target))}${AL.snooze ? ' (snoozed)' : ''}`
    : `Rings at ${fmt(S.wake)} · keeps your screen awake`;
  $('#alNote').textContent = AL.lock ? 'Screen is being kept awake · keep this tab open' : 'Keep this tab open — browsers can’t ring from a closed tab.';
}
function alTick() {
  if (!AL.on) return;
  const rem = AL.target - Date.now();
  $('#alCd').textContent = hms(rem);
  if (rem <= 0 && !AL.ring) ring();
}
function arm() {
  alCtx();
  AL.on = true; AL.snooze = false; AL.target = nextOcc();
  lockOn();
  clearInterval(AL.iv);
  AL.iv = setInterval(alTick, 250);
  alTick(); alUI();
  showToast(`Alarm armed for ${fmt(tMin(AL.target))}`);
}
function disarm() {
  AL.on = false; AL.snooze = false;
  clearInterval(AL.iv);
  stopRing(); lockOff(); alUI();
}
function ring() {
  AL.ring = true; AL.n = 0;
  $('#alShS').textContent = `Your alarm for ${fmt(tMin(AL.target))} is ringing.`;
  $('#alSheet').classList.remove('hidden');
  document.title = '⏰ Wake up! — Nocturne';
  const go = () => {
    chime(0.25 + Math.min(AL.n, 4) * 0.19, AL.n);
    if (navigator.vibrate) navigator.vibrate([124,139,158]);
    AL.n++;
  };
  go();
  AL.loop = setInterval(go, 3600);
  setTimeout(() => $('#alSnooze').focus(), 60);
}
function stopRing() {
  clearInterval(AL.loop);
  AL.ring = false;
  $('#alSheet').classList.add('hidden');
  document.title = 'Nocturne — Daily Sleep Planner & Body Clock Reset';
}
function alSync() {
  if (AL.on && !AL.ring && !AL.snooze) AL.target = nextOcc();
  alUI();
}
$('#alSw').onclick = () => (AL.on ? disarm() : arm());
$('#alTest').onclick = () => { alCtx(); chime(0.5, 0); showToast('Playing test chime'); };
$('#alSnooze').onclick = () => {
  stopRing();
  AL.snooze = true;
  AL.target = Date.now() + 5 * 60000;
  alTick(); alUI();
  showToast(`Snoozed — ringing again at ${fmt(tMin(AL.target))}`);
};
$('#alDismiss').onclick = () => { disarm(); showToast('Alarm dismissed'); };


var BOOTED=false;
// Pro / log state lives at top level: render() and several wizard handlers (outside the IIFE below) read D.pro.
let D={xp:0,mastered:[],logs:{},commits:{},tips:true,pro:false};
try{Object.assign(D,JSON.parse(localStorage.getItem('nocturne_pro_v1')||'{}'))}catch(e){}
;(()=>{
const $$=s=>[...document.querySelectorAll(s)],KEY='nocturne_pro_v1';
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}if(window.nxSyncPush)window.nxSyncPush()};
const I=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
Object.assign(ICONS,{chart:I('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'),book:I('<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>'),users:I('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14c2.5.6 4 2.5 4 6"/>'),x:I('<path d="M18 6 6 18M6 6l12 12"/>'),check:I('<polyline points="20 6 9 17 4 12"/>'),flame:I('<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 12 0 4 3 7 7 7z"/>')});
$('#nI1').innerHTML=ICONS.chart;$('#nI2').innerHTML=ICONS.book;$('#nI3').innerHTML=ICONS.users;
$('#tipXi').innerHTML=ICONS.x;$('#moXi').innerHTML=ICONS.x;
const RANKS=[[0,'Night Owl'],[100,'Dusk Seeker'],[250,'Cycle Tuner'],[450,'Daylight Anchored'],[700,'Sleep Architect']];
const rk=()=>{let i=0;RANKS.forEach((r,j)=>{if(D.xp>=r[0])i=j});const lo=RANKS[i][0],h=RANKS[i+1];return{i,name:RANKS[i][1],lo,hi:h&&h[0],p:h?(D.xp-lo)/(h[0]-lo):1}};
const dk=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function paint(){const r=rk();const p=$('#rankPill');p.innerHTML=`<span>Lvl ${r.i+1}</span><span class="xpb"><i style="width:${Math.round(r.p*100)}%"></i></span>`;p.setAttribute('aria-label',`Level ${r.i+1}, ${r.name}, ${D.xp} XP. Open passport`);if(window.nxMeSync)window.nxMeSync()}
function addXP(n,m){D.xp+=n;sv();paint();showToast(`+${n} XP · ${m}`)}
$('#rankPill').onclick=()=>go('comm');paint();
$('#proPill').onclick=()=>{tick();openBizModal('pro',$('#proPill'))};
const RETURNING=!!(location.hash&&location.hash.length>2)||RETURNING_SAVED||Object.keys(D.logs||{}).length>0||Object.keys(D.commits||{}).length>0;
let VIEW='today';
const firstRunEl=document.getElementById('firstRun');if(firstRunEl)firstRunEl.classList.toggle('hidden',RETURNING);
let BILL='yr';
function syncProUI(){
  const b=$('#proPill');if(!b)return;
  b.classList.toggle('on',!!D.pro);
  b.innerHTML=D.pro?`<span class="ic">${ICONS.check}</span>Pro active`:`<span class="ic">${ICONS.sparkles}</span>Free · Unlock Pro`;
  const ob=$('#ovProBtn');if(ob)ob.textContent=D.pro?'View Pro':(D.trialUsed?'Unlock Pro':'Start free trial');
}
document.body.classList.add('view-today');
function go(v){
const prev=document.querySelector('.view.on'),next=document.getElementById('v-'+v);
if(VIEW&&VIEW!=='me')window.NXLAST=VIEW;
VIEW=v;document.body.classList.toggle('view-today',v==='today');document.body.classList.toggle('view-me',v==='me');
$$('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
const fn={home:()=>rHome(true),log:rLog,learn:rLearn,comm:rComm,me:()=>{if(window.nxProfile)window.nxProfile.render()}}[v]||(()=>{});
if(G){G.killTweensOf('.view');$$('.view').forEach(e=>G.set(e,{clearProps:'opacity,transform,minHeight'}))}
const swap=()=>{
 const ph=prev&&prev!==next?prev.offsetHeight:0;
 $$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
 fn();scrollTo(0,0);
 if(!next||!G||RM)return;
 const nh=next.offsetHeight;
 if(ph>nh)next.style.minHeight=ph+'px';
 G.fromTo(next,{opacity:0,y:10},{opacity:1,y:0,duration:.3,ease:'power4.out',clearProps:'opacity,transform'});
 if(ph>nh)G.to(next,{minHeight:nh,duration:.3,ease:'power4.out',onComplete:()=>{next.style.minHeight=''}});
};
if(G&&!RM&&prev&&next&&prev!==next){G.to(prev,{opacity:0,y:-6,duration:.14,ease:'power2.in',onComplete:()=>{G.set(prev,{clearProps:'opacity,transform'});swap()}})}else swap();
}
$('#nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b){tick();go(b.dataset.v)}};

/* ---------- INSIGHTS ---------- */
const bedM=()=>getActiveBed(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const INSIGHTS=[
{id:'caf',tag:'Evening',t:'Coffee and sleep pressure',sum:'How much coffee may still be active when you go to bed.',
 b:'Caffeine has a half-life near 5.5 hours and blocks adenosine, the chemical that builds sleep pressure. Half a late cup is still in your system at bedtime.',
 s:[{k:'t',l:'Last coffee',min:6,max:20,step:.5,v:14,f:v=>fmt(v*60)},{k:'c',l:'Cups (95 mg each)',min:1,max:4,step:1,v:2,f:v=>v}],
 sim:v=>{let h=(bedM()/60-v.t+24)%24;const mg=Math.round(v.c*95*Math.pow(.5,h/5.5));return{big:mg+' mg',sub:`left at lights-out (${fmt(bedM())}), ${h.toFixed(1)}h after your last cup`,bars:[['Caffeine left',cl(mg/200,0,1),mg>50?'--ind':'--ok']]}},
 q:['What does caffeine block?',['Melatonin','Adenosine','Cortisol'],1]},
{id:'blue',tag:'Evening',t:'Bright screens at night',sum:'Why bright screens can make it harder to feel sleepy.',
 b:'Melanopsin cells in your eyes read blue-rich light as daytime and hold back melatonin. Dimming to warm light about 2 hours before bed lets onset arrive on time.',
 s:[{k:'h',l:'Start dimming',min:0,max:3,step:.5,v:1,f:v=>v+'h before bed'}],
 sim:v=>{const d=Math.round(Math.max(0,2-v.h)*45);return{big:'+'+d+' min',sub:d?'later melatonin onset than a dimmed evening':'melatonin on schedule',bars:[['Onset delay',d/90,d>30?'--ind':'--ok'],['Evening light',cl(1-v.h/3,0,1),'--amb']]}},
 q:['Which light tells your brain it is daytime?',['Dim amber','Blue-rich bright','Candlelight'],1]},
{id:'nap',tag:'Naps',t:'Why some naps make you groggy',sum:'Which nap lengths help—and which leave you groggy.',
 b:'Under 25 minutes stays in light sleep. Around 30–75 minutes you drop into slow-wave sleep and wake groggy. A full 90-minute cycle exits it cleanly.',
 s:[{k:'n',l:'Nap length',min:10,max:100,step:5,v:45,f:v=>v+'m'}],
 sim:v=>{const n=v.n,i=n<=20?.1:n<=75?cl((n-20)/30,0,1):Math.max(.2,1-(n-75)/20);return{big:n<=25?'Refreshed':n<=75?'Groggy risk':'Full cycle',sub:n<=25?'light sleep only':n<=75?'you wake inside deep sleep':'deep and REM complete',bars:[['Light sleep',cl(n/25,0,1),'--pur'],['Inertia risk',i,i>.6?'--ind':'--ok'],['Cycle complete',cl(n/90,0,1),'--amb']]}},
 q:['Which nap most often causes grogginess?',['20 minutes','45 minutes','90 minutes'],1]},
{id:'lux',tag:'Morning',t:'Morning sunlight and your body clock',sum:'Why outdoor morning light is so helpful.',
 b:'Your clock needs bright light early to lock its phase. Indoor lamps give about 300 lux. Outdoors, even under cloud, delivers 10,000 or more.',
 s:[{k:'x',l:'Morning light',min:100,max:15000,step:100,v:300,f:v=>v.toLocaleString()+' lux'}],
 sim:v=>{const p=1-Math.exp(-v.x/4000);return{big:Math.round(p*100)+'%',sub:'phase-lock strength after 15 minutes',bars:[['Phase lock',p,p>.6?'--ok':'--ind']]}},
 q:['About how bright is overcast outdoor daylight?',['300 lux','10,000+ lux','50 lux'],1]},
{id:'ph',tag:'Reset',t:'Moving your sleep schedule',sum:'Why small bedtime changes are easier to keep.',
 b:'Your clock shifts roughly 30–45 minutes a night. Moving bedtime 2 hours in one jump outruns it and causes rebound insomnia.',
 s:[{k:'s',l:'Bedtime step per night',min:15,max:180,step:15,v:120,f:v=>v+'m'}],
 sim:v=>{const n=Math.ceil(120/v.s),r=v.s>45?cl((v.s-45)/135,0,1):0;return{big:n+(n>1?' nights':' night'),sub:'to move your bedtime 2 hours earlier',bars:[['Rebound risk',r,r>.3?'--ind':'--ok'],['Nights needed',n/8,'--amb']]}},
 q:['Which step size avoids rebound insomnia?',['30–45 min','2 hours','No step'],0]},
{id:'sj',tag:'Reset',t:'Weekend sleep-in drift',sum:'How sleeping in on weekends can affect Monday.',
 b:'Sleeping in 2 or more hours shifts your clock later. Monday then feels like flying east across time zones, with a body that thinks it is hours earlier.',
 s:[{k:'h',l:'Weekend sleep-in',min:0,max:4,step:.5,v:2,f:v=>v+'h'}],
 sim:v=>{const j=v.h*.75;return{big:j.toFixed(1)+'h',sub:j>=1.5?'Monday feels like flying east '+Math.round(j)+' time zones':'barely noticeable on Monday',bars:[['Monday drift',cl(j/3,0,1),j>=1.5?'--ind':'--ok']]}},
 q:['Sleeping in on weekends makes Monday feel like…',['Flying east','A free reset','Nothing'],0]}];
const byId=id=>INSIGHTS.findIndex(x=>x.id===id);
let cur=0,opener=null,vals={},moMode='insight';const LIM=()=>6,kOK=()=>moMode==='insight'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);const MO=$('#adaptiveModal'),mo=$('#mo'),mob=()=>matchMedia('(max-width:767px)').matches;
function simDraw(){const X=INSIGHTS[cur],o=X.sim(vals);$('#moSim').innerHTML=`<div class="big num">${o.big}</div><div style="font-size:12.5px;color:var(--mut);margin-bottom:8px">${o.sub}</div><svg viewBox="0 0 260 ${o.bars.length*34}" width="100%" role="img" aria-label="${X.t} simulation">${o.bars.map((b,i)=>`<text x="0" y="${i*34+10}" fill="#7C8B9E" font-size="10">${b[0]}</text><rect x="0" y="${i*34+16}" width="260" height="10" rx="5" fill="rgba(255,255,255,.08)"/><rect x="0" y="${i*34+16}" width="${Math.max(6,b[1]*260)}" height="10" rx="5" fill="var(${b[2]})"/>`).join('')}</svg>`}
function draw(){const X=INSIGHTS[cur];vals={};X.s.forEach(s=>vals[s.k]=s.v);
 $('#moT').textContent=X.t;$('#moB').textContent=X.b;
 $('#moS').innerHTML=X.s.map(s=>`<div class="sl"><label for="sl_${s.k}">${s.l}<span class="num" id="sv_${s.k}">${s.f(s.v)}</span></label><input id="sl_${s.k}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.v}" data-k="${s.k}"></div>`).join('');
 const done=D.mastered.includes(X.id);
 $('#moQ').innerHTML=`<b style="font-size:13.5px">${X.q[0]}</b>`+X.q[1].map((o,i)=>`<button type="button" class="op" data-a="${i}">${i+1}. ${o}</button>`).join('');
 $('#moFb').textContent=done?'Mastered · +25 XP earned':'Answer correctly for +25 XP';$('#tipSw').setAttribute('aria-checked',D.tips);simDraw()}
function answer(i){const X=INSIGHTS[cur],b=$$('.op')[i];if(!b)return;if(i===X.q[2]){$$('.op').forEach(x=>x.classList.remove('bad'));b.classList.add('good');if(!D.mastered.includes(X.id)){D.mastered.push(X.id);addXP(25,'insight mastered');$('#moFb').textContent='Correct. Insight mastered.'}else $('#moFb').textContent='Correct.'}else{b.classList.add('bad');$('#moFb').textContent='Not quite. Try again.'}}
const foc=()=>$$('#mo button,#mo input').filter(e=>!e.disabled&&e.offsetParent);
function openM(i,from){$('.mo-f').classList.remove('hidden');mo.classList.remove('biz');moMode='insight';cur=i;opener=from||document.activeElement;draw();MO.classList.remove('hidden');if(G&&!RM){G.fromTo('#moBg',{opacity:0},{opacity:1,duration:.25});G.fromTo(mo,mob()?{yPercent:100}:{y:24,scale:.97,opacity:0},{yPercent:0,y:0,scale:1,opacity:1,duration:0.3,ease:'power4.out',clearProps:'transform,opacity'})}mo.focus()}
function closeM(){if(MO.classList.contains('hidden'))return;const fin=()=>{MO.classList.add('hidden');mo.style.transform='';opener&&opener.focus&&opener.focus();if(VIEW==='learn')rLearn();if(VIEW==='comm')rComm()};if(G&&!RM)G.to(mo,{yPercent:mob()?100:0,y:mob()?0:16,opacity:mob()?1:0,duration:.22,onComplete:()=>{G.set(mo,{clearProps:'all'});fin()}});else fin()}
$('#moX').onclick=closeM;$('#moBg').onclick=closeM;
$('#moS').oninput=e=>{const k=e.target.dataset.k;if(!k)return;vals[k]=+e.target.value;const s=INSIGHTS[cur].s.find(s=>s.k===k);$('#sv_'+k).textContent=s.f(vals[k]);simDraw()};
$('#moQ').onclick=e=>{const b=e.target.closest('.op');if(b)answer(+b.dataset.a)};
$('#tipSw').onclick=()=>{D.tips=!D.tips;sv();$('#tipSw').setAttribute('aria-checked',D.tips)};
document.addEventListener('keydown',e=>{if(MO.classList.contains('hidden'))return;
 if(e.key==='Escape'){closeM()}else if(e.key==='ArrowLeft'&&kOK()){cur=(cur+LIM()-1)%LIM();draw()}else if(e.key==='ArrowRight'&&kOK()){cur=(cur+1)%LIM();draw()}else if(/^[1-3]$/.test(e.key)&&kOK()){answer(+e.key-1)}
 else if(e.key==='Tab'){const f=foc();if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===mo)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
let y0=null,dy=0,t0=0;const gr=$('#moGrip');
gr.onpointerdown=e=>{y0=e.clientY;dy=0;t0=performance.now();gr.setPointerCapture(e.pointerId)};
gr.onpointermove=e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);mo.style.transform=`translateY(${dy}px)`};
gr.onpointerup=gr.onpointercancel=()=>{if(y0===null)return;const v=dy/(performance.now()-t0);y0=null;if(dy>110||v>.6)closeM();else{mo.style.transition='transform .2s';mo.style.transform='';setTimeout(()=>mo.style.transition='',220)}};

/* ---------- Overview ---------- */
function rHome(anim){
  const bed=getActiveBed(), total=mod(S.wake-bed)||1440, sleep=Math.max(0,total-S.latency), r=rk();
  const txt=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
  txt('ovBed',fmt(bed)); txt('ovWake',fmt(S.wake)); txt('ovSleepBig',dfmt(sleep));
  txt('ovCycles',`${(sleep/S.cl).toFixed(1)} cycles · ${S.cl}m`);
  txt('ovLevel',`Lvl ${r.i+1} · ${r.name}`);
  txt('ovSunTxt',`Sunrise ${fmt(SOL[0])} · Sunset ${fmt(SOL[1])}`);
  const nights=Object.keys(D.logs).length;
  txt('ovTileLog', nights?`${nights} night${nights===1?'':'s'} logged`:'Start your first check-in');
  txt('ovTileLearn', `${D.mastered.length} of ${INSIGHTS.length} insights mastered`);
  txt('ovTileComm', 'Sample schedules and your passport');
  txt('ovProState', D.pro?'Pro is active on your account.':'The full planner is free. Pro adds the rest.');
  txt('ovProBtn', D.pro?'View Pro':(D.trialUsed?'Unlock Pro':'Start free trial'));
  const arc=document.getElementById('ovArc');
  if(arc) arc.setAttribute('d', arcP(mod(bed), total, 150));
  const place=(el,m)=>{if(!el)return;const p=pt(m,150);el.setAttribute('cx',p[0].toFixed(1));el.setAttribute('cy',p[1].toFixed(1))};
  place(document.getElementById('ovBedDot'),bed); place(document.getElementById('ovWakeDot'),S.wake);
  const tk=document.getElementById('ovTicks');
  if(tk&&!tk.childElementCount){let h='';for(let i=0;i<48;i++){const a=i*7.5,big=i%4===0,p1=pt(a,big?160:164),p2=pt(a,170);h+=`<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" stroke="rgba(232,238,242,${big?.35:.14})" stroke-width="${big?1.5:1}"/>`}tk.innerHTML=h}
  const sr=SOL[0]/M*100, ss=SOL[1]/M*100, band=document.getElementById('ovSky');
  if(band){
    const dA=Math.max(0,sr-6), dB=Math.min(100,ss+6);
    band.style.background=`linear-gradient(90deg,#03040F 0%,#0B1222 ${dA}%,#2B4A57 ${sr}%,#9FC4CC ${Math.min(100,sr+6)}%,#E8EEF2 ${Math.min(100,sr+14)}%,#E8EEF2 ${Math.max(0,ss-14)}%,#9FC4CC ${Math.max(0,ss-6)}%,#3A2B3A ${ss}%,#0B1222 ${dB}%,#03040F 100%)`;
  }
  const bp=bed/M*100, wp=total/M*100, w1=document.getElementById('ovWin1'), w2=document.getElementById('ovWin2');
  if(w1&&w2){
    if(bp+wp<=100){w1.style.left=bp+'%';w1.style.width=wp+'%';w2.style.width='0'}
    else{w1.style.left=bp+'%';w1.style.width=(100-bp)+'%';w2.style.left='0';w2.style.width=(bp+wp-100)+'%'}
  }
  const now=document.getElementById('ovNow');
  if(now){const d=new Date();now.style.left=((d.getHours()*60+d.getMinutes())/M*100)+'%'}
  if(anim&&G&&!RM) G.fromTo('#v-home .ov-card,#v-home .ov-tile,#v-home .ov-pro',{opacity:0,y:14},{opacity:1,y:0,duration:.5,stagger:.07,ease:'power2.out',clearProps:'opacity,transform'});
}
$('#v-home').addEventListener('click',e=>{
  const b=e.target.closest('[data-ov]'); if(!b) return;
  tick();
  const k=b.dataset.ov;
  if(k==='plan'){go('today');goStep(1)}
  else if(k==='pro') openBizModal('pro',b);
  else go(k);
});

/* ---------- Step 4 triggers ---------- */
function renderStep4Triggers(){
 const map=S.goal==='nap'?['caf']:['caf','ph','blue','blue'],mm=['lux','lux','caf'];
 [['#cut',map],['#mornCut',mm]].forEach(([s,m])=>$$(s+' .cut-row').forEach((r,i)=>{if(m[i]){r.classList.add('lk');r.dataset.ins=m[i];r.tabIndex=0;r.setAttribute('role','button');r.setAttribute('aria-label',r.querySelector('b').textContent+': learn why')}}));paintCommit()}
const rowOpen=e=>{const r=e.target.closest('.lk');if(r&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();openM(byId(r.dataset.ins),r)}};
['#cut','#mornCut'].forEach(s=>{$(s).addEventListener('click',rowOpen);$(s).addEventListener('keydown',rowOpen)});
function paintCommit(){const b=$('#commit'),d=!!D.commits[dk()];b.textContent=d?'Committed tonight':"Commit to Tonight's Blueprint (+50 XP)";b.disabled=d;b.style.opacity=d?.6:1}
$('#commit').onclick=()=>{if(D.commits[dk()])return;D.commits[dk()]=1;paintCommit();addXP(50,'blueprint committed')};
let tipSeen=false;const tb=$('#tipBar');
function tipCheck(){setTimeout(()=>{if(!D.tips||tipSeen||S.napKind!=='c'||S.napLen<30||S.napLen>75)return;tipSeen=true;$('#tipTx').textContent=`A ${S.napLen}m nap can land in deep sleep and leave you groggy.`;tb.classList.remove('hidden');setTimeout(()=>tb.classList.add('hidden'),9000)},0)}
$('#cys').addEventListener('input',tipCheck);$('#cys').addEventListener('click',tipCheck);
$('#tipX').onclick=()=>tb.classList.add('hidden');$('#tipGo').onclick=()=>{tb.classList.add('hidden');openM(byId('nap'),$('#tipGo'))};

/* ---------- Nightstand ---------- */
let nsI=null;const ns=$('#ns');
function nsTick(){const n=new Date();$('#nsT').textContent=fmt(n.getHours()*60+n.getMinutes());$('#nsS').textContent=AL.on?`Rings at ${fmt(tMin(AL.target))}`:''}
function nsOn(btn){if(!D.pro){openBizModal('pro',btn||$('#nsBtn'));return}ns.classList.remove('hidden');nsTick();nsI=setInterval(nsTick,1000);$('#nsX').focus()}
function nsOff(){ns.classList.add('hidden');clearInterval(nsI)}
$('#nsBtn').onclick=e=>nsOn(e.currentTarget);$('#nsX').onclick=()=>{nsOff();$('#nsBtn').focus()};
const _u=alUI;alUI=function(){_u();$('#nsBtn').classList.toggle('hidden',!AL.on);if(!AL.on)nsOff()};

/* ---------- Log & Trends ---------- */
let gro=0,hit=null,tags=[],ab=null,aw=null;
const t2m=v=>{const [h,m]=(v||'').split(':');return h!==''&&h!==undefined&&m!==undefined&&Number.isFinite(+h)&&Number.isFinite(+m)?mod(+h*60+ +m):null},m2t=m=>pad(Math.floor(mod(m)/60))+':'+pad(mod(m)%60);
const mid=l=>mod(l.bed+mod(l.wake-l.bed)/2);
function streak(){let n=0,d=new Date();if(!D.logs[dk(d)])d.setDate(d.getDate()-1);while(D.logs[dk(d)]){n++;d.setDate(d.getDate()-1)}return n}
const onTargetNights=()=>Object.values(D.logs).filter(l=>l.hit).length;
function sjl(){const a=[],b=[];Object.keys(D.logs).forEach(k=>{const dw=new Date(k+'T12:00').getDay();(dw===0||dw===6?a:b).push(mid(D.logs[k]))});if(!a.length||!b.length)return null;const cm=x=>{const sx=x.reduce((s,v)=>s+Math.sin(v/1440*6.2831853),0),cx=x.reduce((s,v)=>s+Math.cos(v/1440*6.2831853),0);return mod(Math.atan2(sx,cx)/6.2831853*1440)};const diff=Math.abs(cm(a)-cm(b));return Math.min(diff,1440-diff)/60}
const recStrip=L=>{const b=`<p>Logged today. Target ${L.hit?'hit':'missed'}, grogginess ${L.gro}/5.</p>`;
 if(!L.hit||L.gro>=4)return b+`<div class="rec-strip"><b>Recover tonight</b><p>Rough morning? One tap reshapes tonight’s plan.</p><div class="rowb"><button type="button" class="btn-pri" id="recCycleBtn">Add +1 Recovery Cycle Tonight</button><button type="button" class="btn-sec" id="recNapBtn">Plan a 20m Afternoon Nap</button></div></div>`;
 if(L.hit&&L.gro<=2)return b+`<p class="rec-ok">Locked in — your ${S.cl}m cycle timing is paying off. Keep tonight’s lights-out steady.</p>`;
 return b};
function rLog(){const nLog=Object.keys(D.logs).length,hits=onTargetNights(),t=dk(),L=D.logs[t],ks=Object.keys(D.logs).sort().slice(-5),avg=ks.length?ks.reduce((s,k)=>s+D.logs[k].gro,0)/ks.length:0,j=sjl();
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return[d,D.logs[dk(d)]]});
 const Y=m=>mod(m-1080)/1440*150+16;
 const spanBar=(x,bed,wake,attrs)=>{const y1=Y(bed),durM=mod(wake-bed)||480,h=(durM/1440)*150;if(y1+h<=166)return `<rect x="${x}" y="${y1.toFixed(1)}" width="32" height="${Math.max(6,h).toFixed(1)}" rx="8" ${attrs}/>`;const h1=Math.max(4,166-y1),h2=Math.max(4,h-h1);return `<rect x="${x}" y="${y1.toFixed(1)}" width="32" height="${h1.toFixed(1)}" rx="6" ${attrs}/><rect x="${x}" y="16" width="32" height="${h2.toFixed(1)}" rx="6" ${attrs}/>`};
 const chart=days.map(([d,l],i)=>{const x=20+i*76;const lab=`<text x="${x+16}" y="196" text-anchor="middle" fill="${i===6?'#E8EEF2':'#7C8B9E'}" font-size="11" font-weight="600" letter-spacing=".04em">${'SMTWTFS'[d.getDay()]}</text>`;if(!l)return spanBar(x,S.bed,S.wake,'fill="none" stroke="rgba(255,255,255,.14)" stroke-dasharray="3 4"')+lab;return spanBar(x,l.bed,l.wake,`fill="url(#${l.hit?'gHit':'gMiss'})" style="filter:drop-shadow(0 3px 8px ${l.hit?'rgba(41,253,186,.28)':'rgba(232,238,242,.28)'})"`) +lab}).join('');
 const ticks=[1200,0,240,480,720].map(m=>`<line x1="0" x2="560" y1="${Y(m)}" y2="${Y(m)}" stroke="rgba(232,238,242,.08)" stroke-dasharray="2 5"/><text x="552" y="${Y(m)-4}" text-anchor="end" fill="#7C8B9E" font-size="9" font-family="JetBrains Mono, monospace">${fmt(m)}</text>`).join('');
 let rec='Log a few mornings and Nocturne will tune your cycle length.',ap='';
 if(ks.length>=3){if(avg>=3.5){const n=S.cl===90?100:S.cl===100?80:90;rec=`Average grogginess ${avg.toFixed(1)}/5. Try ${n}-minute cycles.`;ap=`<button type="button" class="btn-pri" id="calApply" data-cl="${n}">Switch to ${n}m cycles${n!==90?' <span class="tagb">PRO</span>':''}</button>`}else rec=`Average grogginess ${avg.toFixed(1)}/5. Your ${S.cl}m cycle is working.`}
 $('#v-log').innerHTML=`${window.nxGuest?nxGuest.card('log'):''}<div class="stats stats-4"><div class="pc"><b class="num">${streak()}</b><span>Check-in streak</span></div><div class="pc"${D.pro?'':' id="sjUp" role="button" tabindex="0" style="cursor:pointer"'}><b class="num">${D.pro?(j===null?'--':j.toFixed(1)+'h'):'<span class="tagb" style="margin:0">PRO</span>'}</b><span>Social jetlag</span></div><div class="pc"><b class="num">${ks.length?avg.toFixed(1):'--'}</b><span>Avg grogginess</span></div><div class="pc"><b class="num">${nLog?hits:'--'}${nLog?`<small> / ${nLog}</small>`:''}</b><span>Nights on target</span></div></div>
 <div class="pc"><h3>Morning 5-second check-in</h3>${L?'':'<span class="nx-art nx-ins" role="img" aria-label="Illustration of a woman lying awake in bed"></span>'}${L?recStrip(L):`<p>Did you hit last night's lights-out? How groggy do you feel? Missed it? Log it anyway: every honest check-in keeps your streak.</p><div class="rowb" id="ciHit"><button type="button" data-h="1" aria-pressed="${hit===1}">Hit target</button><button type="button" data-h="0" aria-pressed="${hit===0}">Missed it</button></div>${hit===0?`<div class="rowb" id="ciActual" style="margin:10px 0"><label class="mono">Actual bedtime <input type="time" id="ciBed" value="${m2t(ab??bedM())}"></label><label class="mono">Actual wake <input type="time" id="ciWake" value="${m2t(aw??S.wake)}"></label></div>`:''}<div class="rowb" id="ciGro" style="margin:10px 0" role="group" aria-label="Grogginess 1 to 5">${[1,2,3,4,5].map(n=>`<button type="button" data-g="${n}" aria-pressed="${gro===n}" aria-label="Grogginess ${n}">${n} · ${['Sharp','Fresh','Mild','Heavy','Foggy'][n-1]}</button>`).join('')}</div><div class="rowb" style="margin-bottom:10px" role="group" aria-label="Habit tags, optional">${HT.map(t=>`<button type="button" data-t="${t}" aria-pressed="${tags.includes(t)}">${t}</button>`).join('')}</div><button type="button" class="btn-pri" id="ciGo" ${hit===null||!gro?'disabled':''}>Log night (+40 XP)</button>`}</div>
 <div class="pc"><h3>Last 7 nights</h3>${nLog?'':'<span class="nx-art nx-bed" role="img" aria-label="Illustration of an empty, made bed"></span><p class="nx-empty">No nights logged yet. Your first check-in fills this chart.</p>'}<svg viewBox="0 0 560 204" width="100%" role="img" aria-label="Sleep windows for the last 7 nights"><defs><linearGradient id="gHit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29FDBA"/><stop offset="1" stop-color="#29FDBA" stop-opacity=".82"/></linearGradient><linearGradient id="gMiss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8EEF2"/><stop offset="1" stop-color="#E8EEF2" stop-opacity=".82"/></linearGradient></defs>${ticks}${chart}</svg></div>
 ${sab()}${ext()}${demoBtn()}${Object.values(D.logs).some(l=>l.demo)?'<div class="pc"><h3>Sample nights</h3><p>Demo nights are marked and kept separate from your own check-ins.</p><button type="button" class="btn-sec" id="demoClr">Remove sample nights</button></div>':''}<div class="pc"><h3>Back up your data</h3><p>${window.nxAuth&&nxAuth.isGuest()?'Your check-ins are saved in this browser only. Export a copy now, or create an account to sync them automatically.':'Your check-ins sync to your account, so they follow you to any device. Export a copy any time as a backup.'}</p><div class="rowb"><button type="button" class="btn-sec" id="bkExp">Export data</button><button type="button" class="btn-sec" id="bkImp">Import data</button></div>${document.getElementById('bkFile')?'':'<input type="file" id="bkFile" accept="application/json" hidden>'}</div><div class="pc"><h3>Cycle calibration</h3><p>${rec}</p>${ap}</div>`;
 const c=$('#calApply');if(c)c.onclick=()=>{S.cl=+c.dataset.cl;syncTimes();render();save();showToast(`Cycle length set to ${S.cl}m`);rLog()}}
$('#v-log').onclick=e=>{const h=e.target.closest('[data-h]'),g=e.target.closest('[data-g]'),tg=e.target.closest('[data-t]');if(tg){const k=tg.dataset.t;tags=tags.includes(k)?tags.filter(x=>x!==k):[...tags,k];rLog()}else if(h){hit=+h.dataset.h;if(hit===0){ab=ab??bedM();aw=aw??S.wake}rLog()}else if(g){gro=+g.dataset.g;rLog()}else if(e.target.id==='ciGo'&&hit!==null&&gro){D.logs[dk()]={hit:!!hit,gro,tags,bed:hit===0&&ab!==null?ab:bedM(),wake:hit===0&&aw!==null?aw:S.wake};hit=null;gro=0;tags=[];ab=aw=null;sv();addXP(40,'check-in logged');rLog()}};

$('#v-log').addEventListener('click',e=>{
 if(e.target.closest('#recCycleBtn')){S.goal='wake';S.cycles=Math.min(6,S.cycles+1);syncTimes();save();go('today');goStep(4);showToast(`Added a recovery cycle — new lights-out ${fmt(S.bed)}`)}
 else if(e.target.closest('#recNapBtn')){S.goal='nap';S.napKind='20';S.napLen=20;S.bed=mod(S.wake+420);S.wake=mod(S.bed+20+S.latency);save();go('today');goStep(4);showToast(`20m recovery nap set for ${fmt(S.bed)}`)}});

/* ---------- Learn ---------- */
let lf='All';
const LCI={'caf': 'coffee', 'blue': 'lamp', 'nap': 'zap', 'lux': 'sun', 'ph': 'rotate', 'sj': 'calendar'};
function rLearn(){const m=D.mastered.length;
 $('#v-learn').innerHTML=`<div class="pc"><h3>Sleep Academy</h3><p>${m} of ${INSIGHTS.length} insights mastered · ${D.xp} XP</p><span class="xpb" style="width:100%"><i style="width:${m/INSIGHTS.length*100}%"></i></span></div>
 <div class="fl" role="group" aria-label="Filter">${['All','Evening','Morning','Naps','Reset'].map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===lf}">${f}</button>`).join('')}</div>`+INSIGHTS.filter(x=>lf==='All'||x.tag===lf).map(x=>`<button type="button" class="lc" data-i="${byId(x.id)}"><span class="lc-ic ${x.tag.toLowerCase()}"><span class="ic">${NXART[NXLC[x.id]]||ICONS[LCI[x.id]||'sparkles']}</span></span><div><span class="lc-cat ${x.tag.toLowerCase()}">${x.tag.toUpperCase()}</span><b>${x.t}</b><small>${x.sum}</small></div>${D.mastered.includes(x.id)?`<span class="bdg ok"><span class="ic" style="width:14px;height:14px;vertical-align:-2px">${ICONS.check}</span> Mastered</span>`:'<span class="bdg">+25 XP</span>'}</button>`).join('')}
$('#v-learn').onclick=e=>{const f=e.target.closest('[data-f]'),c=e.target.closest('[data-i]');if(f){lf=f.dataset.f;rLearn()}else if(c)openM(+c.dataset.i,c)};

/* ---------- Community ---------- */
const arc=(b,w,col)=>{const p=m=>[40+34*Math.sin(m/1440*6.2832),40-34*Math.cos(m/1440*6.2832)],d=Math.max(30,mod(w-b)||1440),[a,c]=p(b),[e,f]=p(b+d);return`<path d="M${a} ${c}A34 34 0 ${d>720?1:0} 1 ${e} ${f}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`};
let cf='All';
function chrono(){const m=mod(S.bed+dur()/2);return m<240?'Early Bird':m<330?'Intermediate':'Night Owl'}
function rComm(){ if (window.nxCommunity) window.nxCommunity.render(); }

/* ---------- Pricing, Pro Checkout & B2B Team Modal ---------- */
const bizList = (h, items) => `<div class="mo-eyebrow">${h}</div><ul class="feat-list rich">${items.map(([t, d]) => `<li>${ic('check')}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>`;
window.openBizModal=openBizModal; // exposed for the top-level Pro-gating handlers
window.closeM=closeM; // trial.js closes the Pro window before asking a guest to create an account
/* ---------- Pricing (Philippine Peso) ----------
   Edit PRICE only. Reference conversion of the old US$6 / US$39 at about ₱58 per US$1; set your real local prices here. */
const PRICE = Object.assign({ mo: 348, yr: 2262 }, (() => { try { return JSON.parse(localStorage.getItem('nocturne_admin_price') || '{}'); } catch (e) { return {}; } })());
const PHP_FMT = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const peso = n => { const v = (n === null || n === '' || n === undefined) ? 0 : Number(n); return PHP_FMT.format(Number.isFinite(v) ? v : 0); };
const priceCalc = y => {
  const num = v => { v = Number(v); return Number.isFinite(v) && v > 0 ? v : 0; };
  const mo = num(PRICE.mo), yr = num(PRICE.yr), full = mo * 12, discount = Math.max(0, full - yr);
  return { mo, yr, full, discount, pct: full > 0 ? Math.round(discount / full * 100) : 0, total: y ? yr : mo, perMo: y ? yr / 12 : mo };
};
const saveTxt = c => c.pct > 0 ? 'save ' + c.pct + '%' : '';
(function fillOverviewPrice(){
  const e = $('#ovPrice'), n = $('#ovPriceNote');
  if (e) e.innerHTML = '<span class="amt">14 days free</span>';
  if (n) n.textContent = 'No card needed.';
})();
function openBizModal(mode, from, quiet){
  opener = from || document.activeElement;moMode='biz';
  $('.mo-f').classList.add('hidden');
  mo.classList.add('biz');
  {
    $('#moT').textContent = D.pro ? 'Nocturne Pro Membership Active' : 'Upgrade to Nocturne Pro';
    $('#moB').textContent = D.pro
      ? 'You have access to Pro comfort tools, the 7-night gentle reset, soundscapes, Nightstand Mode, and personal sleep insights.'
      : 'Nightly comfort, gentler resets, and personal sleep insights. Free keeps planning tonight and the Academy.';
    $('#moS').innerHTML = bizList(D.pro ? 'PRO CAPABILITIES UNLOCKED' : 'EVERYTHING IN FREE, PLUS', [
      ['7-Night Gentle Reset', 'A slower schedule shift for severe jet lag or all-nighters'],
      ['Nightstand Mode', 'An ultra-dim red bedside clock for dark rooms'],
      ['Sleep Soundscapes', 'Brown Noise and Warm Rain, with a 30m auto-fade, for a calmer night'],
      ['Personal Sleep Saboteur Insights', 'See which habits are most linked to your grogginess'],
      ['Personal Sleep Trends', 'See patterns in your check-ins over time']
    ]);
    $('#moSim').innerHTML = '';
    const yr = BILL === 'yr';
    const util = '';
    const endTxt = D.trialEnds ? new Date(D.trialEnds).toLocaleDateString('en-PH', { month: 'long', day: 'numeric' }) : '';
    const isG = !!(window.nxAuth && nxAuth.isGuest());
    $('#moQ').innerHTML = D.pro
      ? (endTxt ? `<p class="mo-trust">Your free trial runs until ${endTxt}.</p>` : '')
      : isG
        ? `<button type="button" class="btn-pri" id="proActivateBtn" style="width:100%;margin-top:12px">Create free account to start trial</button><p class="mo-trust">You are using Nocturne as a guest. A free account comes first, so your 14-day trial and your data stay with you on every device. No card needed.</p><button type="button" class="gst-signin" id="proSignIn">Already have an account? Sign in</button>`
        : `${D.trialUsed ? '' : '<button type="button" class="btn-pri" id="proActivateBtn" style="width:100%;margin-top:12px">Start 14-day free trial</button>'}<p class="mo-trust">${D.trialUsed ? 'You have already used your free Pro trial.' : 'No card needed. After 14 days, Pro features turn off and your planner data stays in your account.'}</p>`;
    $('#moFb').textContent = '';
    const pa = $('#proActivateBtn'); if (pa) pa.onclick = () => startTrial(pa);
    const ps = $('#proSignIn'); if (ps) ps.onclick = () => { closeM && closeM(); nxAuth.prompt('Sign in to open your account and start or manage your Pro trial.', { mode: 'in', from: 'pro' }); };
  }
  MO.classList.remove('hidden');
  if (G && !RM && !quiet) {
    G.fromTo('#moBg', {opacity:0}, {opacity:1, duration:.25});
    G.fromTo(mo, mob()?{yPercent:100}:{y:24,scale:.97,opacity:0}, {yPercent:0,y:0,scale:1,opacity:1,duration:0.3,ease:'power4.out',clearProps:'transform,opacity'});
  }
  if (!quiet) mo.focus();
}

document.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]');
  if (j) { tick(); go(j.dataset.jump); if (j.dataset.jump === 'today' && j.closest('.hero-btns')) goStep(1); }
});
syncProUI();
document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+VIEW));
go(VIEW);

/* ---------- Flagship upgrades ---------- */
const rr=()=>({home:()=>rHome(false),log:rLog,learn:rLearn,comm:rComm}[VIEW]||(()=>{}))();
if(D.ew===undefined)D.ew=true;
const HT=['Late Coffee','Late Meal','Screen Glow','Morning Sun'],NS='http://www.w3.org/2000/svg';
/* energy wave */
function ew(){['#svg','#miniSvg'].forEach(s=>{const el=$(s);if(!el)return;let g=el.querySelector('.ew');if(!g){g=document.createElementNS(NS,'g');g.setAttribute('class','ew');el.appendChild(g)}
 if(!D.ew||S.goal==='nap'){g.innerHTML='';return}const w=S.wake,b=getActiveBed();
 g.innerHTML=[[w+120,180,'--ok','Peak focus window','Do deep work now. Alertness peaks 2 to 5 hours after waking.'],[w+420,120,'--amb','Afternoon dip','Ideal 20-minute power-nap window. Skip it? Take a bright walk.'],[b-120,120,'--ind','Wake-maintenance zone','Body temperature peaks and sleep is hardest. Dim lights instead of forcing bed.']].map(z=>`<path d="${arcP(mod(z[0]),z[1],182)}" fill="none" stroke="var(${z[2]})" stroke-width="5" stroke-linecap="round" opacity=".75" tabindex="0" role="button" aria-label="${z[3]}" data-tip="${z[3]}: ${z[4]}" style="pointer-events:stroke;cursor:pointer"><title>${z[3]}</title></path>`).join('')})}
const ewSync=()=>$$('[data-ew]').forEach(b=>b.setAttribute('aria-pressed',!!D.ew));
const _ug=updateDialGeometry;updateDialGeometry=function(){_ug.apply(this,arguments);if(!activeDragId)ew()};
/* shift-work mode */
function shiftTweak(){
 const mh=$('#mornCut').previousElementSibling;
 if(!(D.shift)||S.goal==='nap'){if(mh)mh.textContent='Morning execution checklist';return}
 $('#eveningLbl').textContent='Pre-Sleep Wind-Down (Daytime Sleep)';$('#mornCut').previousElementSibling.textContent='After-Wake Light Routine';
 const r=$$('#cut .cut-row')[2],m=$$('#mornCut .cut-row')[1];
 if(r){r.querySelector('b').textContent='Blue-blockers on';r.querySelector('p').textContent='Amber lenses and dim lights before daytime sleep'}
 if(m){m.querySelector('b').textContent='Bright light after waking';m.querySelector('p').textContent='Seek bright light early in your night; avoid sunrise light on the commute home'}
 $('#cut').insertAdjacentHTML('beforeend',`<div class="cut-row"><div class="cut-ic">${NXART.lamp}</div><div><b>Daytime blackout</b><p>Blackout curtains and phone away so daylight cannot cut sleep short</p></div><div class="cut-right"><span class="t num">${fmt(FB!==null?FB:getActiveBed())}</span></div></div>`)}
function flow(){
 holApply();
 const rc=$('#resumeCard');if(rc){rc.classList.toggle('hidden',!RETURNING);$('#resumeTxt').textContent=`${fmt(getActiveBed())} → ${fmt(S.wake)}`}
 const rs=S.goal==='reset',p=computeResetPlan(),g0=rs&&p.gap===0;
 ['#paceStrip','#prevBox','.prev-leg','#debtBox','#plan'].forEach(q=>{const e=document.querySelector(q);if(e)e.classList.toggle('hidden',g0)});
 const ot=$('#onTrack');if(ot){ot.classList.toggle('hidden',!g0);ot.innerHTML=g0?`<b>You’re already on track</b><p>Sleeping at ${fmt(S.cur)} already gives you full rest before ${fmt(S.wake)}. No step-down needed, so keep that bedtime steady.</p>`:''}
 const cm=$('#rstCmp');if(cm){cm.classList.toggle('hidden',!rs);if(rs){const cs=Math.max(0,(mod(S.wake-S.cur)||1440)-S.latency);
  cm.innerHTML=`<div><small>Current sleep window</small><b class="num">${fmt(S.cur)} → ${fmt(S.wake)}</b><span>${dfmt(cs)} of sleep</span></div><div><small>Target 5-cycle bedtime</small><b class="num">${fmt(p.targetBed)}</b><span>${p.gap?`${dfmt(p.gap)} ${p.DIR<0?'earlier':'later'} to shift`:'No shift needed'}</span></div>`}}}
render=function(){
 if(S.goal==='reset'&&S.day>S.pace){S.day=S.pace;S.sim=null}
 renderBase.apply(this,arguments);renderStep4Triggers();
 const eb=$('#exp'),et=$('#expPro'),need=S.goal==='reset'&&S.pace===7&&!D.pro;
 if(need&&!et)eb.insertAdjacentHTML('beforeend',' <span class="tagb" id="expPro">PRO</span>');else if(!need&&et)et.remove();
 ew();shiftTweak();flow()};
$('#resumeCard').onclick=()=>goStep(4);flow();netInit();
/* saboteurs, extended trend, demo */
function sab(){const A=Object.values(D.logs),tg=A.filter(l=>(l.tags||[]).length).length,real=tg>=5,m=a=>a.reduce((s,l)=>s+l.gro,0)/a.length;
 const meter=`<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-bottom:6px"><span><b class="num" style="color:var(--tx)">${Math.min(tg,5)}</b> of 5 tagged nights logged</span><span>${real?'Ready':`${5-tg} to go`}</span></div><span class="xpb" style="width:100%"><i style="width:${Math.min(tg,5)/5*100}%"></i></span></div>`;
 if(!D.pro)return `<div class="pc"><h3>Personal Sleep Saboteur Insights <span class="tagb">PRO</span></h3><p>Tag habits each morning. Once you have 5 tagged nights, Pro shows how each habit changes your grogginess.</p>${meter}<button type="button" class="btn-sec" id="sabUp">${real?'Your data is ready · Unlock with Pro':'Unlock habit correlations with Pro'}</button></div>`;
 const rows=HT.map(t=>{const w=A.filter(l=>(l.tags||[]).includes(t)),o=A.filter(l=>!(l.tags||[]).includes(t));return[t,w.length&&o.length?m(w)-m(o):null]});
 return `<div class="pc"><h3>Personal Sleep Saboteur Insights</h3><p>Change in morning grogginess on nights you tagged each habit. Lower is better.</p>${real?'':meter}${rows.map(([t,d])=>d===null?`<div class="sb"><span>${t}</span><span class="ewl">Not enough data</span></div>`:`<div class="sb"><span>${t}</span><span class="sbb"><i style="width:${Math.min(100,Math.abs(d)/2*100)}%;background:var(${d>0?'--ind':'--ok'})"></i></span><b class="num">${d>0?'+':''}${d.toFixed(1)}</b></div>`).join('')}</div>`}
function ext(){if(!D.pro)return `<div class="pc"><h3>30-night trend history <span class="tagb">PRO</span></h3><p>Free keeps your last 7 nights. Pro adds 30-night grogginess trends and your Social Jetlag score.</p><button type="button" class="btn-sec" id="extUp">Unlock with Pro</button></div>`;
 const P=[...Array(30)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-29+i);const l=D.logs[dk(d)];return l?[i*18+10,66-l.gro*11]:null}).filter(Boolean);
 let ln='',ar='';if(P.length>1){ln=`M${P[0][0]} ${P[0][1]}`;for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;ln+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]} ${p2[1]}`}ar=`${ln}L${P[P.length-1][0]} 72L${P[0][0]} 72Z`}
 const dots=P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#080C18" stroke="#7C8B9E" stroke-width="2"/>`).join('');
 const grid=[1,3,5].map(g=>`<line x1="0" x2="560" y1="${66-g*11}" y2="${66-g*11}" stroke="rgba(232,238,242,.07)" stroke-dasharray="2 5"/>`).join('');
 return `<div class="pc"><h3>30-night grogginess trend</h3><svg viewBox="0 0 560 80" width="100%" role="img" aria-label="30-night grogginess trend"><defs><linearGradient id="gTr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C8B9E" stop-opacity=".42"/><stop offset="1" stop-color="#7C8B9E" stop-opacity="0"/></linearGradient></defs>${grid}${ar?`<path d="${ar}" fill="url(#gTr)"/>`:''}${ln?`<path d="${ln}" fill="none" stroke="#7C8B9E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 5px rgba(124,139,158,.5))"/>`:''}${dots}</svg></div>`}
const demoBtn=()=>Object.keys(D.logs).length<3?'<div class="pc"><h3>Try it with sample data</h3><p>Load seven sample nights to preview Social Jetlag, calibration and saboteurs.</p><button type="button" class="btn-sec" id="demoGo">Add 7 sample nights (marked demo)</button></div>':'';
/* soundscapes */
let SN={m:'off',f:true,g:null,s:null,nodes:[],t:null};
const sndH=()=>`<span class="ewl">Soundscape</span>${[['off','Off'],['brown','Brown Noise'],['rain','Warm Rain']].map(([k,n])=>`<button type="button" data-sn="${k}" aria-pressed="${SN.m===k}">${n}${k==='off'?'':' <span class="tagb">PRO</span>'}</button>`).join('')}<button type="button" data-snf="1" aria-pressed="${SN.f}">30m Auto-Fade</button>`;
const sndP=()=>{$('#sndA').innerHTML=sndH();$('#sndN').innerHTML=sndH()};
function soundOff(){try{if(SN.g)SN.g.gain.cancelScheduledValues(0);if(SN.s)SN.s.stop()}catch(e){}(SN.nodes||[]).forEach(n=>{try{n.disconnect()}catch(e){}});clearTimeout(SN.t);SN.g=SN.s=null;SN.nodes=[]}
function soundSet(k){soundOff();SN.m=k;if(k!=='off'){const c=alCtx();if(c){const n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(k==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}
 const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime,nodes=[s,g];s.buffer=b;s.loop=true;let x=s;(k==='brown'?[['lowpass',600]]:[['highpass',350],['lowpass',2600]]).forEach(([ty,f])=>{const q=c.createBiquadFilter();q.type=ty;q.frequency.value=f;x.connect(q);nodes.push(q);x=q});x.connect(g);g.connect(c.destination);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3,t+2);if(SN.f){g.gain.linearRampToValueAtTime(.0001,t+1800);SN.t=setTimeout(()=>{soundOff();SN.m='off';sndP()},1805000)}
 s.start();SN.g=g;SN.s=s;SN.nodes=nodes}}sndP()}
const _ring=ring;ring=function(){soundOff();SN.m='off';sndP();_ring()};
/* backup / restore */
document.addEventListener('change',e=>{if(e.target.id!=='bkFile')return;const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const p=JSON.parse(r.result);if(!p||p.app!=='nocturne'||typeof p.nocturne_pro_v1!=='object'||typeof p.nocturne_wiz_v4!=='object')throw 0;localStorage.setItem('nocturne_wiz_v4',JSON.stringify(p.nocturne_wiz_v4));localStorage.setItem(KEY,JSON.stringify(p.nocturne_pro_v1));showToast('Backup restored. Reloading…');setTimeout(()=>location.reload(),700)}catch(x){showToast('That file is not a Nocturne backup.')}};r.readAsText(f)});
/* delegated clicks */
document.addEventListener('click',e=>{const t=e.target;let b;
 if(b=t.closest('[data-ew]')){D.ew=!D.ew;sv();ewSync();ew()}
 else if(t.closest('.ew path'))showToast(t.closest('.ew path').dataset.tip);
 else if(b=t.closest('#shiftT')){D.shift=!D.shift;sv();b.setAttribute('aria-pressed',!!D.shift);const _sp=$('#shiftPresets');if(_sp)_sp.classList.toggle('hidden',!D.shift);render()}
 
 else if(b=t.closest('[data-sn]')){b.dataset.sn!=='off'&&!D.pro?openBizModal('pro',b):soundSet(b.dataset.sn)}
 else if(t.closest('[data-snf]')){SN.f=!SN.f;SN.m!=='off'?soundSet(SN.m):sndP()}
 else if(t.id==='sabUp'||t.id==='extUp')openBizModal('pro',t);
 else if(b=t.closest('#sjUp'))openBizModal('pro',b);
 else if(t.id==='demoGo'){[[['Late Coffee','Screen Glow'],4],[['Morning Sun'],2],[['Late Meal'],4],[['Late Coffee','Screen Glow'],5],[['Late Coffee'],4],[['Morning Sun'],2],[['Screen Glow','Late Meal'],4]].forEach(([tg,g],i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dk(d),we=d.getDay()===0||d.getDay()===6;if(!D.logs[k])D.logs[k]={hit:g<=2,gro:g,tags:tg,bed:we?60:1380,wake:we?570:420,demo:1}});sv();rLog();showToast('Loaded 7 sample nights')}
 else if(t.id==='demoClr'){for(const k of Object.keys(D.logs))if(D.logs[k].demo)delete D.logs[k];sv();rLog();showToast('Sample nights removed')}
 else if(t.id==='bkExp'){const o={app:'nocturne',v:1,at:new Date().toISOString(),nocturne_wiz_v4:JSON.parse(localStorage.getItem('nocturne_wiz_v4')||'{}'),nocturne_pro_v1:D},a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download='nocturne-backup-'+dk()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);showToast('Backup exported')}
 else if(t.id==='bkImp')$('#bkFile').click()});

const _sp=syncProUI;
syncProUI=function(){_sp();document.body.classList.toggle('is-pro',!!D.pro);$('#shiftT').setAttribute('aria-pressed',!!D.shift);sndP();if(BOOTED){render();alUI()}};
window.syncProUI=syncProUI; window.sv=sv; window.nxRepaint=()=>{paint();paintCommit();rr()}; window.nxInsightIds=()=>INSIGHTS.map(x=>x.id); // used by gate.js and billing.js, which load after this file
window.NX={rk,RANKS,dk,chrono,go,INSIGHTS,view:()=>VIEW}; // read-only helpers for js/profile.js

$('#shiftT').setAttribute('aria-pressed',!!D.shift);syncProUI();ewSync();ew();
try{const mf=document.querySelector('link[rel=manifest]');mf.href=URL.createObjectURL(new Blob([JSON.stringify({name:'Nocturne',short_name:'Nocturne',display:'standalone',background_color:'#030412',theme_color:'#030412',start_url:location.href.split('#')[0]})],{type:'application/manifest+json'}))}catch(e){}


/* ================= Motion & atmosphere ================= */
const AT={cv:$('#atmoCanvas'),ps:[],w:0,h:0,mx:0,my:0,px:0,py:0,dir:-1,raf:0},atx=AT.cv.getContext('2d');
function atInit(){const d=1;AT.w=innerWidth;AT.h=innerHeight;AT.cv.width=AT.w*d;AT.cv.height=AT.h*d;atx.setTransform(d,0,0,d,0,0);
 if(!AT.ps.length)AT.ps=Array.from({length:28},()=>({x:Math.random()*AT.w,y:Math.random()*AT.h,r:Math.random()*1.2+.5,a:Math.random()*.28+.08,v:Math.random()*.35+.1,z:Math.random()*.9+.1,ph:Math.random()*6.28,star:Math.random()<.45}))}
const atEvening=()=>{const n=new Date(),m=n.getHours()*60+n.getMinutes(),st=mod(bedM()-120);return mod(m-st)<(mod(S.wake-st)||1440)};
let atLast=0;
function atDraw(t,anim){atx.clearRect(0,0,AT.w,AT.h);
 if(anim){AT.dir+=((atEvening()?1:-1)-AT.dir)*.03;AT.px+=(AT.mx-AT.px)*.08;AT.py+=(AT.my-AT.py)*.08}
 for(let i=0;i<AT.ps.length;i++){const p=AT.ps[i];if(anim){p.y+=AT.dir*p.v*(p.star?.3:1);if(p.y<-8)p.y=AT.h+8;else if(p.y>AT.h+8)p.y=-8}
  const a=+(p.a*(p.star?.65+.35*Math.sin(t/900+p.ph):1)).toFixed(2),x=(p.x+AT.px*p.z*24)|0,y=(p.y+AT.py*p.z*14)|0;
  atx.fillStyle=p.star?`rgba(232,238,242,${a})`:`rgba(41,253,186,${a})`;atx.fillRect(x,y,p.r*1.8,p.r*1.8)}}
function atLoop(t){AT.raf=0;if(document.hidden||RM||document.body.classList.contains('is-dragging'))return;if(t-atLast>=32){atLast=t;atDraw(t,true)}AT.raf=requestAnimationFrame(atLoop)}
function atStart(){if(RM){atDraw(0,false);return}if(!AT.raf&&!document.hidden)AT.raf=requestAnimationFrame(atLoop)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(AT.raf);AT.raf=0}else atStart()});
addEventListener('resize',()=>{atInit();if(RM)atDraw(0,false)});
addEventListener('pointermove',e=>{AT.mx=e.clientX/innerWidth-.5;AT.my=e.clientY/innerHeight-.5},{passive:true});
atInit();atStart();
/* solar-synced orb tint */
const ORB={D:[[232,238,242,.12],[41,253,186,.08],[232,238,242,.07]],W:[[124,139,158,.2],[41,253,186,.1],[124,139,158,.14]],N:[[14,21,38,.55],[8,12,24,.5],[41,253,186,.04]]};
let _tm=-1;
function atTint(force){const n=new Date(),m=n.getHours()*60+n.getMinutes();if(!force&&m===_tm)return;_tm=m;
 const c=v=>Math.max(0,Math.min(1,v)),sr=SOL[0],ss=SOL[1],day=c((m-(sr-30))/60)*c((ss+90-m)/60),dw=c(Math.max(1-Math.abs(m-(ss-15))/110,1-Math.abs(m-sr)/50)),
 w=[day*(1-dw),dw,(1-day)*(1-dw)],P=[ORB.D,ORB.W,ORB.N],el=$('#ambientBg');
 for(let i=0;i<3;i++){const o=[0,0,0,0];for(let k=0;k<3;k++)for(let j=0;j<4;j++)o[j]+=P[k][i][j]*w[k];el.style.setProperty('--o'+(i+1),`rgba(${o[0]|0},${o[1]|0},${o[2]|0},${o[3].toFixed(3)})`)}}
const _as=applySolar;applySolar=function(){_as.apply(this,arguments);atTint(true)};
const _un=updateNowAndCountdown;updateNowAndCountdown=function(){_un.apply(this,arguments);atTint(false)};
/* arc recovery current */
[['#arc','#arcFlow'],['#mArc','#mArcFlow']].forEach(([a,f])=>{const A=$(a),F=$(f);if(!A||!F)return;const sy=()=>F.setAttribute('d',A.getAttribute('d')||'');sy();new MutationObserver(sy).observe(A,{attributes:true,attributeFilter:['d']})});
/* threshold ripples + dial aura */
let lastAng=null,lastRip=0;
function ripple(t,c){if(RM||!G)return;const now=performance.now();if(now-lastRip<120)return;lastRip=now;const sv=$('#svg'),[x,y]=pt(t,132);const e=document.createElementNS(NS,'circle');e.setAttribute('cx',x.toFixed(1));e.setAttribute('cy',y.toFixed(1));e.setAttribute('r',6);e.setAttribute('fill','none');e.setAttribute('stroke',c);e.setAttribute('stroke-width',2);e.setAttribute('pointer-events','none');sv.appendChild(e);
 G.fromTo(e,{attr:{r:6},opacity:.85},{attr:{r:48},opacity:0,duration:.75,ease:'power4.out',onComplete:()=>e.remove()})}
function ripples(a,b){const d=((b-a+2160)%1440)-720;if(!d)return;[[SOL[0],'#29FDBA'],[SOL[1],'#E8EEF2'],[720,'#7C8B9E']].forEach(([t,c])=>{const off=d>0?mod(t-a):mod(a-t);if(off>0&&off<=Math.abs(d))ripple(t,c)})}
const _cca=commitContinuousAngle;commitContinuousAngle=function(){const pv=lastAng;_cca.apply(this,arguments);const cu=activeDragId==='wakeH'?S.wake:activeDragId==='bedH'?S.bed:null;if(cu!==null){if(pv!==null&&pv!==cu)ripples(pv,cu);lastAng=cu}};
['#bedH','#wakeH'].forEach(i=>{const h=$(i);if(h)new MutationObserver(()=>{const d=h.classList.contains('dragging');$('#dialBox').classList.toggle('is-drag',d);document.body.classList.toggle('is-dragging',d);if(d)lastAng=null;else atStart()}).observe(h,{attributes:true,attributeFilter:['class']})});
/* live energy-wave marker */
function ewLive(){const n=new Date(),m=n.getHours()*60+n.getMinutes();
 ['#svg','#miniSvg'].forEach(q=>{const el=$(q);if(!el)return;const g=el.querySelector('.ew');if(!g)return;const o=g.querySelector('.ew-live');if(o)o.remove();if(!D.ew||S.goal==='nap'||!g.querySelector('path'))return;
  const w=S.wake,b=getActiveBed(),Z=[[w+120,180,'--ok'],[w+420,120,'--amb'],[b-120,120,'--ind']],z=Z.find(([a,l])=>mod(m-mod(a))<l),col=z?`var(${z[2]})`:'#E8EEF2',[x,y]=pt(m,182),X=x.toFixed(1),Y=y.toFixed(1);
  g.insertAdjacentHTML('beforeend',`<g class="ew-live" pointer-events="none">${z?`<path class="ew-shim" d="${arcP(mod(z[0]),z[1],182)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" pathLength="100"/>`:''}<circle class="ew-pulse" cx="${X}" cy="${Y}" r="4" fill="none" stroke="${col}" stroke-width="1.6"/><circle cx="${X}" cy="${Y}" r="3.6" fill="${col}" stroke="#030412" stroke-width="1.5"/></g>`)})}
const _ew=ew;ew=function(){_ew.apply(this,arguments);ewLive()};
setInterval(()=>{if(document.hidden)return;atTint(false);ewLive();if(VIEW==='home')rHome(false)},15000);
/* sliding nav pill */
const NP=document.createElement('span');NP.className='nav-pill';NP.setAttribute('aria-hidden','true');$('#nav').prepend(NP);$('#nav').classList.add('nav-pill-on');
function navPill(anim){if(VIEW==='pricing'){NP.style.opacity=0;return}const b=$('#nav button[aria-current=page]');if(!b||!b.offsetWidth){NP.style.opacity=0;return}NP.style.opacity=1;const to={x:b.offsetLeft,y:b.offsetTop,width:b.offsetWidth,height:b.offsetHeight};
 if(G&&!RM&&anim&&NP.dataset.i)G.to(NP,{...to,duration:0.3,ease:'power4.out',overwrite:true});else if(G)G.set(NP,to);NP.dataset.i='1'}
const _go=go;go=function(){_go.apply(this,arguments);requestAnimationFrame(()=>navPill(true))};
addEventListener('resize',()=>navPill(false));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>navPill(false));
/* card spotlights */
const SPOT='.goal-card,.cy,.day-item,.b-card,.quote-card,.price-card,.pc,.lc';let spR=0,spE=null,spCard=null,spRect=null;
$('.shell').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;spE=e;if(spR)return;spR=requestAnimationFrame(()=>{spR=0;const c=spE.target.closest&&spE.target.closest(SPOT);if(!c){spCard=null;spRect=null;return}if(c!==spCard){spCard=c;spRect=c.getBoundingClientRect()}c.style.setProperty('--mx',(spE.clientX-spRect.left)+'px');c.style.setProperty('--my',(spE.clientY-spRect.top)+'px')})},{passive:true});
addEventListener('scroll',()=>{spCard=null;spRect=null},{passive:true});
addEventListener('resize',()=>{spCard=null;spRect=null},{passive:true});
/* morphing simulator curves */
const SCP={cur:{},tw:null};
function simCurve(X,v){const N=48;let f,gh=null,mx=0,col='--pur',l=['',''],ref=null;
 if(X.id==='caf'){const h0=(bedM()/60-v.t+24)%24;f=x=>v.c*95*Math.pow(.5,x*16/5.5)/380;mx=Math.min(1,h0/16);col='--ind';l=[fmt(v.t*60),'+16h'];ref=50/380}
 else if(X.id==='blue'){const d=Math.max(0,2-v.h)*45/60;f=x=>1/(1+Math.exp(-((x*5-4)-(-2+d))*2.2));gh=x=>1/(1+Math.exp(-((x*5-4)+2)*2.2));mx=.8;col='--pur';l=['−4h','+1h']}
 else if(X.id==='nap'){f=x=>{const n=10+x*90;return n<=20?.1:n<=75?cl((n-20)/30,0,1):Math.max(.2,1-(n-75)/20)};mx=(v.n-10)/90;col='--amb';l=['10m','100m']}
 else if(X.id==='lux'){f=x=>1-Math.exp(-(x*15000)/4000);mx=v.x/15000;col='--ok';l=['0','15k lux']}
 else if(X.id==='ph'){const n=Math.ceil(120/v.s);f=x=>Math.min(120,v.s*Math.floor(x*8+.0001))/120;mx=Math.min(1,n/8);col='--ok';l=['Night 0','Night 8']}
 else{const j=v.h*.75;f=x=>cl(j/3,0,1)*Math.exp(-x*7/2.6)*(.55+.45*Math.cos(x*7*1.6));col='--pur';l=['Mon','Sun']}
 const ys=Array.from({length:N},(_,i)=>cl(f(i/(N-1)),0,1)),gs=gh?Array.from({length:N},(_,i)=>cl(gh(i/(N-1)),0,1)):null;
 return{ys,gs,mx,col,l,ref}}
const scLerp=(A,B,t)=>({ys:B.ys.map((y,i)=>A.ys[i]+(y-A.ys[i])*t),mx:A.mx+(B.mx-A.mx)*t});
function scSet(c,o){const Y=v=>92-80*v,Xp=v=>4+252*v,d=o.ys.map((y,i)=>`${i?'L':'M'}${Xp(i/(o.ys.length-1)).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
 $('#scL').setAttribute('d',d);$('#scA').setAttribute('d',d+`L260 92L4 92Z`);const k=o.mx*(o.ys.length-1),i0=Math.floor(k),i1=Math.min(o.ys.length-1,i0+1),yy=o.ys[i0]+(o.ys[i1]-o.ys[i0])*(k-i0);
 [$('#scM'),$('#scR')].forEach(e=>{e.setAttribute('cx',Xp(o.mx).toFixed(1));e.setAttribute('cy',Y(yy).toFixed(1))});$('#scM').style.display=$('#scR').style.display=c.mx>0?'':'none'}
const _sd=simDraw;simDraw=function(){_sd.apply(this,arguments);const X=INSIGHTS[cur],c=simCurve(X,vals);c.id=X.id;const Y=v=>92-80*v;
 const gd=c.gs?c.gs.map((y,i)=>`${i?'L':'M'}${(4+252*i/(c.gs.length-1)).toFixed(1)} ${Y(y).toFixed(1)}`).join(''):'';
 let svg=$('#scSvg');
 if(!svg){
  $('#moSim').insertAdjacentHTML('beforeend',`<svg id="scSvg" viewBox="0 0 260 112" width="100%" aria-hidden="true" style="margin-top:12px;overflow:visible"><defs><linearGradient id="scG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="260" y1="92" y2="92" stroke="rgba(232,238,242,.12)"/><line id="scRef" x1="0" x2="260" stroke="rgba(232,238,242,.22)" stroke-dasharray="3 4"/><path id="scGh" fill="none" stroke="rgba(232,238,242,.25)" stroke-dasharray="3 4"/><path id="scA" fill="url(#scG)"/><path id="scL" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 5px currentColor)"/><circle id="scR" class="ew-pulse" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle id="scM" r="4.5" fill="#080C18" stroke="currentColor" stroke-width="2.2"/><text id="scL0" x="0" y="108" fill="#7C8B9E" font-size="9" font-family="JetBrains Mono, monospace"></text><text id="scL1" x="260" y="108" text-anchor="end" fill="#7C8B9E" font-size="9" font-family="JetBrains Mono, monospace"></text></svg>`);
  svg=$('#scSvg');
 }
 svg.style.color=`var(${c.col})`;
 const refEl=$('#scRef');if(c.ref!==null){refEl.style.display='';refEl.setAttribute('y1',Y(c.ref));refEl.setAttribute('y2',Y(c.ref))}else refEl.style.display='none';
 const ghEl=$('#scGh');if(gd){ghEl.style.display='';ghEl.setAttribute('d',gd)}else ghEl.style.display='none';
 $('#scL0').textContent=c.l[0];$('#scL1').textContent=c.l[1];
 const prev=SCP.cur[X.id];if(SCP.tw)SCP.tw.kill();
 const show=(o)=>{SCP.cur[X.id]=o;scSet(c,o)};
 if(G&&!RM&&prev){const o={t:0};SCP.tw=G.to(o,{t:1,duration:0.3,ease:'power4.out',onUpdate:()=>show(scLerp(prev,c,o.t)),onComplete:()=>show(c)});show(prev)}else show(c)};
/* XP sparks & flame */
function xpBurst(){const p=[$('#rankPill'),$('#meBtn')].find(e=>e&&e.offsetParent);if(!p||RM||!G)return;const r=p.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 for(let i=0;i<10;i++){const e=document.createElement('i');e.className='spark';e.style.left=cx+'px';e.style.top=cy+'px';document.body.appendChild(e);const a=6.2832*i/10+Math.random()*.5,d=36+Math.random()*44;
  G.fromTo(e,{x:0,y:0,scale:1,opacity:1},{x:Math.cos(a)*d,y:Math.sin(a)*d,scale:0,opacity:0,duration:.7+Math.random()*.4,ease:'power4.out',onComplete:()=>e.remove()})}
 const b=p.querySelector('.xpb i');if(b)G.fromTo(b,{filter:'brightness(2.2)',scaleY:2},{filter:'brightness(1)',scaleY:1,duration:.8,ease:'back.out(1.3)'});
 G.fromTo(p,{scale:1.07},{scale:1,duration:0.3,ease:'back.out(1.3)'})}
const _ax=addXP;addXP=function(){_ax.apply(this,arguments);xpBurst()};
const _rc2=rComm;rComm=function(){_rc2.apply(this,arguments);const f=$('#v-comm .mem .ic');if(f)f.classList.add('flame-flk')};

/* ================= V4: Soundscape Aura, Shift Presets & Spring Pop ================= */
const _soundSet = soundSet;
soundSet = function(k) {
  _soundSet.apply(this, arguments);
  const bg = $('#ambientBg');
  if (bg) bg.classList.toggle('sound-active', k !== 'off');
};

const _syncProUI_v4 = syncProUI;
syncProUI = function() {
  _syncProUI_v4.apply(this, arguments);
  const sp = $('#shiftPresets');
  if (sp) sp.classList.toggle('hidden', !D.shift);
};

document.addEventListener('click', e => {
  const spBtn = e.target.closest('[data-sp]');
  if (spBtn) {
    const map = {
      nurse: { bed: 420, wake: 900, label: 'Nurse Night Shift (7:00 AM – 3:00 PM)' },
      swing: { bed: 180, wake: 660, label: 'Swing Shift (3:00 AM – 11:00 AM)' },
      early: { bed: 1200, wake: 240, label: 'Early Flight Crew (8:00 PM – 4:00 AM)' }
    };
    const cfg = map[spBtn.dataset.sp];
    if (cfg) {
      // Keep the user's own cycle length, cycle count and fall-asleep latency.
      const switching = S.goal !== 'wake';
      S.goal = 'wake';
      if (switching) { syncTimes(); render(); }  // refresh labels, chips and handle locks for the new goal
      const lightsOut = mod(cfg.wake - (S.cycles * S.cl + S.latency));
      tick();
      tweenDialTo('wake', cfg.wake);
      showToast(`Applied ${cfg.label} · lights out ${fmt(lightsOut)}`);
    }
  }
  const popEl = e.target.closest('.chip, .step-b, .seg-pill button, .np');
  if (popEl && G && !RM) {
    G.fromTo(popEl, { scale: 0.91 }, { scale: 1, duration: 0.3, ease: 'back.out(1.3)', clearProps: 'transform' });
  }
});

atTint(true);setTimeout(()=>{navPill(false);ewLive()},0);
document.addEventListener('change',e=>{const v=t2m(e.target.value);if(v===null)return;if(e.target.id==='ciBed')ab=v;else if(e.target.id==='ciWake')aw=v});

})();

render();
updateNowAndCountdown();
BOOTED=true;
animateStepEntrance(S.step, 1);

/* ================= Breathing Dial Intro Sequence ================= */
(() => {
  const splash = document.getElementById('splash-screen');
  const ring = document.getElementById('splashRing');
  if (!splash || !ring) return;

  const hasSeen = sessionStorage.getItem('nocturne_intro_seen');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (!standalone || hasSeen || reduceMotion) {
    splash.remove();
    document.body.classList.remove('intro-lock');
    return;
  }

  setTimeout(() => {
    const heroDial = document.getElementById('svg');
    if (heroDial && window.gsap) {
      const dr = heroDial.getBoundingClientRect();
      const sr = ring.getBoundingClientRect();
      const dx = (dr.left + dr.width / 2) - (sr.left + sr.width / 2);
      const dy = (dr.top + dr.height / 2) - (sr.top + sr.height / 2);
      window.gsap.to(ring, {
        x: dx * 0.45,
        y: dy * 0.45,
        scale: 3.8,
        opacity: 0,
        duration: 1.05,
        ease: 'power4.out'
      });
    } else {
      ring.classList.add('blooming');
    }
  }, 1250);

  setTimeout(() => {
    splash.classList.add('fade-out');
    document.body.classList.remove('intro-lock');
    sessionStorage.setItem('nocturne_intro_seen', 'true');
    if (window.gsap) {
      window.gsap.fromTo('#v-today .stage, #v-today .s4-hero',
        { opacity: 0, y: 18, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.72, stagger: 0.065, ease: 'power4.out', clearProps: 'transform,opacity' }
      );
      window.gsap.fromTo('#dialBox',
        { scale: 0.84, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.85, ease: 'back.out(1.3)', clearProps: 'transform,opacity' }
      );
    }
    setTimeout(() => splash.remove(), 900);
  }, 1900);
})();

(()=>{const g=$('#cafCups'),sy=()=>g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===+S.cups));sy();g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.cups=+b.dataset.c;try{localStorage.setItem('nocturne_cups',S.cups)}catch(x){}sy();render()})})();

/* Start the circadian wave once the dial exists */
startWave();
