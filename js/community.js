/* community.js — the Community tab. Shows real members who chose to join, and only the fields
   the database agrees to share: nickname, level, streak, nights logged, last check-in and body clock type.
   Loads after app.js. Reads D and NX from app.js. */
(function () {
  const A = window.NocturneAuth;
  const DAY = 86400000;
  const CACHE_MS = 30000;
  const FILTERS = [
    ['all', 'Everyone'],
    ['Early Bird', 'Early birds'],
    ['Intermediate', 'In between'],
    ['Night Owl', 'Night owls'],
    ['streak', 'On a streak']
  ];

  let members = null;       // null until the first load
  let joined = false;       // this person's membership
  let signedIn = false;
  let loading = false;
  let loadedAt = 0;
  let filter = 'all';
  let problem = '';         // a friendly message when the board cannot load
  let busy = false;
  let myName = '';          // your display name, for your own passport card
  let myPhoto = null;       // your photo path, if you have one

  const $ = s => document.querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  // Escape anything that came from another person. Nicknames are typed by users.
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = m => { if (typeof showToast === 'function') showToast(m); };

  function daysSince(key) {
    if (!key) return null;
    const [y, m, d] = key.split('-').map(Number);
    const then = new Date(y, m - 1, d, 12);
    const today = new Date(); today.setHours(12, 0, 0, 0);
    return Math.round((today - then) / DAY);
  }
  function lastSeen(key) {
    const n = daysSince(key);
    if (n === null) return 'no check-ins yet';
    if (n <= 0) return 'checked in today';
    if (n === 1) return 'checked in yesterday';
    return 'checked in ' + n + ' days ago';
  }
  // A member's photo when they have one, otherwise their initials. Photos come from the public avatars bucket.
  function avatarHtml(path, name, size) {
    const src = path && window.nxPhoto ? window.nxPhoto.photoUrl(path) : null;
    const cls = 'cm-av' + (size ? ' ' + size : '');
    return src
      ? '<span class="' + cls + '" aria-hidden="true"><img src="' + esc(src) + '" alt=""></span>'
      : '<span class="' + cls + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }
  function initials(name) {
    return String(name || '?').split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }
  // Your own streak, counted from your local check-ins (same rule as the app).
  function myStreak() {
    const d = new Date(); let n = 0;
    if (!D.logs[keyOf(d)]) d.setDate(d.getDate() - 1);
    while (D.logs[keyOf(d)] && !D.logs[keyOf(d)].demo) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- data ----------
  async function load(force) {
    if (window.nxAuth && nxAuth.isGuest()) { signedIn = false; joined = false; members = []; problem = ''; render(); return; }   // guests see the locked preview, no network
    if (!A || loading) return;
    if (!force && Date.now() - loadedAt < CACHE_MS && members !== null) return;
    loading = true;
    render();
    try {
      const { data: { session } } = await A.client.auth.getSession();
      signedIn = !!session;
      if (!signedIn) { members = []; joined = false; problem = ''; return; }
      if (!myName && A.getProfile) { const me = await A.getProfile(); myName = (me && me.display_name) || ''; myPhoto = (me && me.avatar_path) || null; }
      const [status, board] = await Promise.all([
        A.client.rpc('my_community_status'),
        A.client.from('community_board').select('*')
      ]);
      if (status.error || board.error) {
        members = members || [];
        problem = 'The community board is not set up yet. Run supabase/community.sql in Supabase, then press Refresh.';
      } else {
        problem = '';
        joined = !!status.data;
        members = (board.data || []).slice().sort((a, b) =>
          (b.streak - a.streak) || (b.nights - a.nights) || String(a.nickname).localeCompare(String(b.nickname)));
      }
      loadedAt = Date.now();
    } catch (e) {
      problem = 'Could not reach the community board. Check your connection and press Refresh.';
      members = members || [];
    } finally {
      loading = false;
      render();
    }
  }

  async function toggleJoin() {
    if (busy || !A) return;
    busy = true;
    const fn = joined ? 'leave_community' : 'join_community';
    const { error } = await A.client.rpc(fn);
    busy = false;
    if (error) { toast('Could not update Community. Please try again.'); return; }
    toast(joined ? 'You have left Community.' : 'You are now in Community.');
    joined = !joined;
    await load(true);
  }

  // ---------- view ----------
  function passportCard() {
    const N = window.NX;
    const r = N ? N.rk() : { i: 0, name: '' };
    const streak = myStreak();
    const guest = window.nxAuth && nxAuth.isGuest();
    return '<div class="pc cm-me' + (guest ? ' is-guest' : '') + '">' + (guest ? '<span class="cm-av big gst-av" aria-hidden="true">' + (window.nxGuestIcons ? nxGuestIcons.user : '?') + '</span>' : avatarHtml(myPhoto, myName || 'Me', 'big')) +
      '<div><b>Your passport' + (guest ? ' <span class="gst-badge sm">Guest</span>' : '') + '</b><p class="cm-sub">Lvl ' + (r.i + 1) + ' · ' + esc(r.name) + ' · ' + D.xp + ' XP · ' + streak + '-day streak</p></div></div>';
  }

  function joinCard() {
    if (!signedIn) {
      return '<div class="pc cm-join"><div><b>Community</b><p class="cm-sub">Create an account or sign in to see other members and join in.</p>' +
        '<button type="button" class="btn-pri" data-auth="community" data-auth-reason="Create an account to join Community and see other members.">Create account or sign in</button></div></div>';
    }
    return '<div class="pc cm-join"><div><b>Community</b>' +
      '<p class="cm-sub">Real members who chose to be listed. You appear with a nickname, level, streak and body clock type. Your logs and sleep times are never shown. Leave any time.</p></div>' +
      '<button type="button" class="' + (joined ? 'btn-sec' : 'btn-pri') + '" id="cmJoin" aria-pressed="' + joined + '"' + (busy ? ' disabled' : '') + '>' +
      (joined ? 'Leave Community' : 'Join Community') + '</button></div>';
  }

  function filters() {
    return '<div class="fl" role="group" aria-label="Filter members">' + FILTERS.map(([k, label]) =>
      '<button type="button" data-f="' + k + '" aria-pressed="' + (k === filter) + '">' + label + '</button>').join('') + '</div>';
  }

  function card(m) {
    return '<article class="pc cm-card' + (m.is_me ? ' me' : '') + '" aria-label="' + esc(m.nickname) + '">' +
      avatarHtml(m.avatar_path, m.nickname, '') +
      '<div class="cm-body"><b>' + esc(m.nickname) + (m.is_me ? ' <span class="tagb">You</span>' : '') + '</b>' +
      '<p class="cm-sub">Lvl ' + m.level + ' · ' + esc(m.chronotype) + '</p>' +
      '<p class="cm-stats"><span>' + m.streak + '-day streak</span><span>' + m.nights + ' nights</span><span>' + esc(lastSeen(m.last_day)) + '</span></p>' +
      '</div></article>';
  }

  function body() {
    if (!A) return '<p class="cm-note">Community needs sign-in to be set up.</p>';
    if (loading && members === null) return '<p class="cm-note">Loading members…</p>';
    if (problem) return '<p class="cm-note warn" role="status">' + esc(problem) + '</p>';
    if (!signedIn) return '';
    const list = (members || []).filter(m => {
      if (filter === 'all') return true;
      if (filter === 'streak') return m.streak >= 3;
      return m.chronotype === filter;
    });
    if (!members || !members.length) {
      return '<div class="pc cm-empty"><b>No members yet.</b><p class="cm-sub">Be the first. Join above, and your card shows up here for everyone signed in.</p></div>';
    }
    if (!list.length) return '<p class="cm-note">Nobody matches this filter yet.</p>';
    return '<div class="cm-grid">' + list.map(card).join('') + '</div>';
  }

  function render() {
    const root = $('#v-comm');
    if (!root) return;
    const st = window.nxAuth && nxAuth.state ? nxAuth.state() : (signedIn ? 'member' : 'guest');
    if (st === 'guest' && window.nxGuest) { root.innerHTML = passportCard() + nxGuest.communityLocked(); return; }
    if (st === 'checking') { root.innerHTML = '<p class="cm-note">Loading Community…</p>'; return; }
    const refresh = '<div class="cm-bar"><span class="cm-count">' +
      (members ? members.length + (members.length === 1 ? ' member' : ' members') : '') + '</span>' +
      '<button type="button" class="btn-sec" id="cmRefresh"' + (loading ? ' disabled' : '') + '>' + (loading ? 'Loading…' : 'Refresh') + '</button></div>';
    root.innerHTML = passportCard() + joinCard() + (signedIn ? filters() + refresh : '') + body();
  }

  // ---------- events ----------
  document.addEventListener('click', e => {
    const root = $('#v-comm');
    if (!root || !root.contains(e.target)) return;
    if (e.target.closest('#cmJoin')) return toggleJoin();
    if (e.target.closest('#cmRefresh')) return load(true);
    const f = e.target.closest('[data-f]');
    if (f) { filter = f.dataset.f; render(); }
  });

  document.addEventListener('nx:authstate', e => { if (e.detail && e.detail.state === 'member') { loadedAt = 0; members = null; } });

  window.nxCommunity = {
    render() { render(); load(false); }
  };
})();
