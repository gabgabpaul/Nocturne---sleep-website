/* admin-page.js — admin dashboard: overview, retention, users and activity. Used by admin.html. */
(function () {
  const $ = s => document.querySelector(s);
  const A = window.NocturneAuth;
  const DAY = 86400000;
  const QUIET_DAYS = 7;
  let me = null, users = [], log = [];
  let stats = {}, daily = [], statsOk = true;
  let filter = 'all', search = '', sort = 'newest';

  const url = (window.NOCTURNE_CONFIG && window.NOCTURNE_CONFIG.SUPABASE_URL) || '';
  if (!A || /YOUR-|YOUR_/.test(url)) {
    $('#signin').hidden = false;
    $('#signinErr').textContent = 'js/config.js still has placeholder values. Paste your real Supabase URL and key into it, then refresh.';
    return;
  }

  // ---------- helpers ----------
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const finite = n => (isFinite(n) ? n : 1e9);
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  function el(tag, props, children) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => { if (k.includes('-')) n.setAttribute(k, v); else n[k] = v; });
    (children || []).forEach(c => n.append(c));
    return n;
  }
  function show(id) { ['signin', 'denied', 'panel'].forEach(s => { $('#' + s).hidden = s !== id; }); }
  function showDenied(reason) { $('#deniedMsg').textContent = reason; show('denied'); }
  function setMsg(text, bad) { const m = $('#msg'); m.textContent = text; m.style.color = bad ? '#F59E0B' : '#29FDBA'; }
  function ago(d) {
    const s = (Date.now() - new Date(d)) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    if (s < 30 * 86400) return Math.floor(s / 86400) + 'd ago';
    return new Date(d).toLocaleDateString();
  }
  // Whole days between a day key ("2026-12-10") and today, using local calendar days.
  function daysSince(key) {
    if (!key) return Infinity;
    const [y, m, d] = key.split('-').map(Number);
    const then = new Date(y, m - 1, d, 12);
    const today = new Date(); today.setHours(12, 0, 0, 0);
    return Math.round((today - then) / DAY);
  }
  const st = u => stats[u.id] || { nights: 0, last_day: null };
  const isQuiet = u => st(u).nights > 0 && daysSince(st(u).last_day) >= QUIET_DAYS;
  function lastDays(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); out.push(d); }
    return out;
  }
  function cell(child) { const td = document.createElement('td'); td.append(child); return td; }

  // ---------- tabs ----------
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    document.querySelectorAll('[data-sec]').forEach(s => { s.hidden = s.dataset.sec !== b.dataset.tab; });
  }));

  // ---------- data ----------
  async function init() {
    const { data: { session } } = await A.client.auth.getSession();
    if (!session) return show('signin');
    const { data, error } = await A.client.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    if (error) return showDenied('Could not read your profile: ' + error.message);
    me = data;
    if (!me) return showDenied('No profile row found for ' + session.user.email + '. Run supabase/schema.sql, then the update line.');
    if (me.role !== 'admin') return showDenied('Your role is "' + me.role + '", not admin.');
    if (me.disabled) return showDenied('This account is disabled.');
    show('panel');
    $('#who').textContent = 'Signed in as ' + me.email;
    await loadAll();
  }

  async function loadAll() {
    setMsg('Loading…');
    const [p, l, s, d] = await Promise.all([
      A.client.from('profiles').select('*').order('created_at', { ascending: false }),
      A.client.from('audit_log').select('*').order('at', { ascending: false }).limit(300),
      A.client.rpc('admin_user_stats'),
      A.client.rpc('admin_checkins_by_day')
    ]);
    if (p.error) return setMsg('Could not load users: ' + p.error.message, true);
    users = p.data || [];
    log = l.error ? [] : (l.data || []);
    stats = {};
    statsOk = !s.error && !d.error;
    if (!s.error) (s.data || []).forEach(r => { stats[r.uid] = { nights: r.nights, last_day: r.last_day }; });
    daily = d.error ? [] : (d.data || []);
    $('#statsNote').hidden = statsOk;
    $('#statsNote').textContent = 'Check-in stats are off. Run supabase/dashboard-stats.sql in the Supabase SQL Editor, then press Refresh.';

    const issues = [];
    if (l.error) issues.push('Activity log unavailable. Run supabase/dashboard.sql.');
    setMsg(issues.join(' '), issues.length > 0);
    renderOverview();
    renderUsers();
    renderActivity();
    loadSupport();
  }

  // ---------- password reset (Supabase sends the email; the admin never sees the password) ----------
  async function sendReset(email) {
    if (!email) return setMsg('This account has no email address.', true);
    const redirectTo = new URL('index.html', location.href).href;
    const { error } = await A.client.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return setMsg('Could not send the reset email: ' + error.message, true);
    setMsg('Reset email requested for ' + email + '. If an account exists for it, the email arrives shortly. The person picks their own new password.');
  }

  async function change(user, patch) {
    if (me && user.id === me.id && (patch.role === 'user' || patch.disabled === true)) {
      setMsg('You cannot remove your own admin access or disable yourself.', true);
      return renderUsers();
    }
    const { data, error } = await A.client.from('profiles').update(patch).eq('id', user.id).select();
    if (error) setMsg('Save failed: ' + error.message, true);
    else if (!data || data.length === 0) setMsg('Save blocked: no row was changed. Check your admin rights.', true);
    else setMsg('Saved ' + (user.email || 'user') + '.');
    await loadAll();
  }

  // ---------- overview ----------
  function bars(container, items) {
    container.textContent = '';
    const max = Math.max(1, ...items.map(i => i.value));
    items.forEach(i => {
      const b = el('div', { className: 'bar' + (i.value ? '' : ' zero'), title: i.title });
      b.style.height = (i.value ? Math.max(6, i.value / max * 100) : 4) + '%';
      container.append(el('div', { className: 'col' }, [b, el('small', { textContent: i.label })]));
    });
  }

  function renderOverview() {
    const now = Date.now();
    const total = users.length;
    const pro = users.filter(u => u.plan === 'pro').length;
    const active = users.filter(u => daysSince(st(u).last_day) < QUIET_DAYS).length;
    const nightsAll = users.reduce((n, u) => n + (st(u).nights || 0), 0);
    const newWeek = users.filter(u => now - new Date(u.created_at) < 7 * DAY).length;
    const quiet = users.filter(isQuiet);
    const never = users.filter(u => !st(u).nights).length;
    const pct = n => (total ? Math.round(n / total * 100) : 0);

    const tiles = [
      { label: 'Total users', val: total, note: plural(newWeek, 'signup') + ' this week' },
      { label: 'Pro', val: pro, note: pct(pro) + '% of users', cls: 'hot' },
      { label: 'Free', val: total - pro },
      { label: 'Active, 7 days', val: statsOk ? active : '–', note: statsOk ? pct(active) + '% checked in this week' : 'needs check-in stats', cls: statsOk ? 'hot' : '' },
      { label: 'Nights logged', val: statsOk ? nightsAll : '–', note: statsOk && total ? (nightsAll / total).toFixed(1) + ' per user' : '' },
      { label: 'Gone quiet', val: statsOk ? quiet.length : '–', note: 'no check-in for 7+ days', cls: statsOk && quiet.length ? 'warn' : '' },
      { label: 'Disabled', val: users.filter(u => u.disabled).length },
      { label: 'Admins', val: users.filter(u => u.role === 'admin').length }
    ];
    const kpis = $('#kpis'); kpis.textContent = '';
    tiles.forEach(t => kpis.append(el('div', { className: 'kpi ' + (t.cls || '') }, [
      el('b', { textContent: String(t.val) }),
      el('span', { textContent: t.label }),
      ...(t.note ? [el('small', { textContent: t.note })] : [])
    ])));

    // Check-ins and signups per day, last 14 local days
    const byDay = {};
    daily.forEach(r => { byDay[r.day_key] = r; });
    const checkins = lastDays(14).map(d => {
      const n = byDay[keyOf(d)] ? byDay[keyOf(d)].night_count : 0;
      return { label: String(d.getDate()), value: n, title: d.toLocaleDateString() + ': ' + plural(n, 'check-in') };
    });
    const signups = lastDays(14).map(d => {
      const n = users.filter(u => keyOf(new Date(u.created_at)) === keyOf(d)).length;
      return { label: String(d.getDate()), value: n, title: d.toLocaleDateString() + ': ' + plural(n, 'signup') };
    });
    $('#checkinTotal').textContent = statsOk ? plural(checkins.reduce((n, x) => n + x.value, 0), 'check-in') + ' in 14 days' : 'Stats unavailable';
    bars($('#checkinChart'), checkins);
    $('#signupTotal').textContent = plural(signups.reduce((n, x) => n + x.value, 0), 'signup') + ' in 14 days';
    bars($('#signupChart'), signups);

    // Who needs a nudge
    const q = $('#quiet'); q.textContent = '';
    quiet.slice().sort((a, b) => finite(daysSince(st(b).last_day)) - finite(daysSince(st(a).last_day)))
      .slice(0, 5).forEach(u => q.append(el('li', {}, [
        el('span', { className: 'who', textContent: u.display_name || u.email || 'user' }),
        el('span', { textContent: daysSince(st(u).last_day) + ' days ago' })
      ])));
    if (!quiet.length) q.append(el('li', { className: 'empty', textContent: statsOk ? 'Everyone who has checked in is up to date.' : 'Needs check-in stats.' }));
    $('#neverNote').textContent = statsOk
      ? never + (never === 1 ? ' person has' : ' people have') + ' not logged a night yet.'
      : '';

    // Plan mix and newest users
    const bar = $('#planBar'); bar.textContent = '';
    if (total) {
      const seg = (cls, w) => { const d = el('div', { className: 'seg ' + cls }); d.style.width = w + '%'; return d; };
      bar.append(seg('pro', pct(pro)), seg('free', 100 - pct(pro)));
    }
    $('#planLegend').textContent = total ? 'Pro ' + pro + ' (' + pct(pro) + '%) · Free ' + (total - pro) : 'No users yet.';
    const rec = $('#recent'); rec.textContent = '';
    users.slice(0, 5).forEach(u => rec.append(el('li', {}, [
      el('span', { className: 'who', textContent: u.display_name || u.email || 'user' }),
      el('span', { textContent: (u.plan === 'pro' ? 'Pro' : 'Free') + ' · ' + ago(u.created_at) })
    ])));
    if (!users.length) rec.append(el('li', { textContent: 'No users yet.' }));
  }

  // ---------- users ----------
  const FILTERS = [
    ['all', 'All', () => true],
    ['pro', 'Pro', u => u.plan === 'pro'],
    ['free', 'Free', u => u.plan !== 'pro'],
    ['quiet', 'Gone quiet', isQuiet],
    ['admin', 'Admins', u => u.role === 'admin'],
    ['disabled', 'Disabled', u => u.disabled]
  ];
  const SORTS = {
    newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
    checkins: (a, b) => (st(b).nights || 0) - (st(a).nights || 0),
    recent: (a, b) => finite(daysSince(st(a).last_day)) - finite(daysSince(st(b).last_day)),
    name: (a, b) => (a.display_name || a.email || '').localeCompare(b.display_name || b.email || '')
  };

  function select(options, value, onChange, disabled, label) {
    const s = document.createElement('select');
    if (label) s.setAttribute('aria-label', label);
    options.forEach(([v, text]) => { const opt = el('option', { value: v, textContent: text }); if (v === value) opt.selected = true; s.append(opt); });
    s.disabled = !!disabled;
    s.addEventListener('change', () => onChange(s.value));
    return s;
  }

  function toggle(checked, onChange, disabled, label) {
    const l = document.createElement('input');
    l.type = 'checkbox'; l.checked = !!checked; l.disabled = !!disabled;
    if (label) l.setAttribute('aria-label', label);
    if (disabled) l.title = 'You cannot disable your own account';
    l.addEventListener('change', () => onChange(l.checked));
    return l;
  }

  function renderPills() {
    const box = $('#pills'); box.textContent = '';
    FILTERS.forEach(([key, label, test]) => {
      const b = el('button', { type: 'button' }, [
        document.createTextNode(label),
        el('span', { className: 'n', textContent: String(users.filter(test).length) })
      ]);
      b.setAttribute('aria-pressed', String(key === filter));
      b.addEventListener('click', () => { filter = key; renderUsers(); });
      box.append(b);
    });
  }

  function userRow(u) {
    const isMe = me && u.id === me.id;
    const label = u.email || 'user';
    const name = el('div', { className: 'name', textContent: u.display_name || '(no name)' });
    if (isMe) name.append(el('span', { className: 'tag', textContent: 'you' }));
    const s = st(u);
    const planChildren = [select([['free', 'Free'], ['pro', 'Pro']], u.plan, v => change(u, { plan: v }), false, 'Plan for ' + label)];
    if (u.plan === 'pro' && u.pro_until) {
      planChildren.push(el('div', { className: 'mail', textContent: 'Trial until ' + new Date(u.pro_until).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }));
    }
    const checks = el('td', { className: 'num' }, [
      el('div', { textContent: String(s.nights || 0) }),
      el('div', { className: 'mail', textContent: s.last_day ? 'last ' + ago(new Date(s.last_day + 'T12:00')) : (statsOk ? 'never' : '–') })
    ]);
    const resetBtn = el('button', { type: 'button', className: 'mini', textContent: 'Send reset email' });
    resetBtn.addEventListener('click', () => sendReset(u.email));
    return el('tr', {}, [
      el('td', {}, [name, el('div', { className: 'mail', textContent: label }), resetBtn]),
      cell(el('div', {}, planChildren)),
      cell(select([['user', 'User'], ['admin', 'Admin']], u.role, v => change(u, { role: v }), isMe, 'Role for ' + label)),
      checks,
      cell(toggle(u.disabled, v => change(u, { disabled: v }), isMe, 'Disabled: ' + label)),
      cell(document.createTextNode(new Date(u.created_at).toLocaleDateString()))
    ]);
  }

  function renderUsers() {
    renderPills();
    const body = $('#rows'); body.textContent = '';
    const q = search.toLowerCase();
    const [, filterLabel, test] = FILTERS.find(f => f[0] === filter);
    const list = users
      .filter(u => test(u) && (!q || (u.email || '').toLowerCase().includes(q) || (u.display_name || '').toLowerCase().includes(q)))
      .sort(SORTS[sort]);
    $('#count').textContent = 'Showing ' + list.length + ' of ' + users.length + (filter === 'all' ? '' : ' · ' + filterLabel);
    list.forEach(u => body.append(userRow(u)));
    if (!list.length) body.append(el('tr', {}, [el('td', { colSpan: 6, className: 'empty', textContent: 'No users match.' })]));
  }

  // ---------- activity ----------
  function renderActivity() {
    const list = $('#activity'); list.textContent = '';
    if (!log.length) { list.append(el('li', { className: 'empty', textContent: 'No activity yet.' })); return; }
    log.forEach(e => {
      const text = e.action === 'signup'
        ? (e.target_email || 'A new user') + ' signed up'
        : (e.actor_email || 'An admin') + ' changed ' + (e.target_email || 'a user') + ': ' + (e.detail || '');
      list.append(el('li', {}, [el('span', { className: 'when', textContent: ago(e.at) }), el('span', { textContent: text })]));
    });
  }

  // ---------- support inbox ----------
  let supStatus = 'open';
  let supRows = [];

  async function loadSupport() {
    if (!A) return;
    const { data, error } = await A.client.rpc('admin_support_list', { p_status: supStatus });
    if (error) {
      $('#supList').textContent = '';
      $('#supList').append(el('p', { className: 'note', textContent: 'The inbox is not set up yet. Run supabase/support.sql in Supabase, then press Refresh.' }));
      return;
    }
    supRows = data || [];
    renderSupport();
  }

  function renderSupport() {
    const list = $('#supList'); list.textContent = '';
    document.querySelectorAll('#supPills button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.st === supStatus)));
    $('#supCount').textContent = supRows.length + (supRows.length === 1 ? ' message' : ' messages') + (supStatus === 'all' ? '' : ' · ' + supStatus);
    const badge = $('#supBadge');
    if (supStatus === 'open') { badge.hidden = supRows.length === 0; badge.textContent = String(supRows.length); }
    if (!supRows.length) { list.append(el('p', { className: 'empty', textContent: 'Nothing here.' })); return; }
    supRows.forEach(m => list.append(supportCard(m)));
  }

  function supportCard(m) {
    const done = m.status === 'resolved';
    const toggle = el('button', { type: 'button', textContent: done ? 'Reopen' : 'Mark resolved' });
    toggle.addEventListener('click', () => setSupStatus(m.message_id, done ? 'open' : 'resolved'));
    const reset = el('button', { type: 'button', textContent: 'Send password reset' });
    reset.addEventListener('click', () => sendReset(m.from_email));
    const copy = el('button', { type: 'button', textContent: 'Copy email' });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(m.from_email); setMsg('Copied ' + m.from_email + '.'); }
      catch (e) { setMsg('Could not copy. The address is ' + m.from_email + '.', true); }
    });
    return el('article', { className: 'card sup-item' + (done ? ' done' : '') }, [
      el('div', { className: 'sup-top' }, [
        el('b', { textContent: m.subject }),
        el('span', { className: 'mail', textContent: ago(m.created_at) })
      ]),
      el('div', { className: 'mail', textContent: m.from_email }),
      el('p', { className: 'sup-body', textContent: m.body }),
      el('div', { className: 'sup-acts' }, [toggle, reset, copy])
    ]);
  }

  async function setSupStatus(id, status) {
    const { error } = await A.client.rpc('admin_set_support_status', { p_message_id: id, p_status: status });
    if (error) return setMsg('Could not update the message: ' + error.message, true);
    setMsg(status === 'resolved' ? 'Marked resolved.' : 'Reopened.');
    loadSupport();
  }

  document.querySelectorAll('#supPills button').forEach(b => b.addEventListener('click', () => {
    supStatus = b.dataset.st; loadSupport();
  }));
  document.querySelector('[data-tab="support"]').addEventListener('click', loadSupport);

  // ---------- events ----------
  $('#search').addEventListener('input', e => { search = e.target.value.trim(); renderUsers(); });
  $('#sort').addEventListener('change', e => { sort = e.target.value; renderUsers(); });
  $('#refresh').addEventListener('click', loadAll);

  $('#signinForm').addEventListener('submit', async e => {
    e.preventDefault();
    const r = await A.signIn($('#email').value.trim(), $('#password').value);
    if (r.error) {
      const m = r.error.message || '';
      $('#signinErr').textContent = /fetch/i.test(m) ? "Can't reach Supabase. Check SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js." : m;
      return;
    }
    $('#signinErr').textContent = '';
    init();
  });
  $('#signOut').addEventListener('click', async () => { await A.signOut(); location.reload(); });
  $('#signOutDenied').addEventListener('click', async () => { await A.signOut(); location.reload(); });

  init();
})();
