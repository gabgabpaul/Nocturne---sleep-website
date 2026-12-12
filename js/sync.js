/* sync.js — keeps Nocturne progress in the signed-in account (table public.progress).
   localStorage stays the instant copy on this device, so the planner still works offline.
   Loads after auth.js and app.js, before gate.js. Row Level Security limits each person to their own row.

   Safety rules:
   - Nothing is written to the server until a pull has succeeded this session. An empty or offline
     copy can never overwrite an account's data.
   - Every write first pulls and merges, so two devices don't erase each other's nights.
   - Each night is kept from both sides. A date logged on both devices keeps the server copy.
   - Only progress fields are synced. Plan and Pro fields are never written from the browser. */
(function () {
  const A = window.NocturneAuth;
  if (!A) return;

  const PROGRESS_KEY = 'nocturne_pro_v1';   // the key app.js uses for progress
  const PLAN_KEY = 'nocturne_wiz_v4';       // sleep plan settings
  const OWNER_KEY = 'nocturne_owner';       // the account this device's progress belongs to
  const PUSH_DELAY = 1500;
  const RETRY_DELAY = 20000;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  // Must match app.js: check-in +40, blueprint commit +50, insight mastered +25.
  const XP = { checkin: 40, commit: 50, insight: 25 };
  const MSG = { saving: 'Saving…', saved: 'Saved to your account', error: "Saved on this device. We'll try again." };

  let uid = null;               // signed-in user id
  let ready = false;            // true only after a successful pull this session
  let busy = false, again = false, quiet = false;
  let timer = null, retryTimer = null, pill = null, pillTimer = null;

  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const validLog = l => isObj(l) && typeof l.hit === 'boolean' && Number.isFinite(l.gro)
    && Number.isFinite(l.bed) && Number.isFinite(l.wake);
  const realLogs = logs => {
    const o = {};
    Object.keys(logs || {}).forEach(k => { if (logs[k] && !logs[k].demo) o[k] = logs[k]; });
    return o;
  };
  const fingerprint = () => JSON.stringify([realLogs(D.logs), D.mastered, D.commits, D.meP]);
  const repaint = () => { try { if (window.nxRepaint) window.nxRepaint(); } catch (e) {} };

  // ---------- status pill (shows what is happening to the account copy) ----------
  function status(s) {
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'nx-sync';
      pill.setAttribute('role', 'status');
      pill.setAttribute('aria-live', 'polite');
      document.body.appendChild(pill);
    }
    pill.dataset.s = s;
    pill.textContent = MSG[s];
    pill.classList.add('on');
    clearTimeout(pillTimer);
    if (s === 'saved') pillTimer = setTimeout(() => pill.classList.remove('on'), 2200);
  }

  // ---------- reading remote data: keep only known, well-formed fields ----------
  function clean(remote) {
    const out = { logs: {}, mastered: [], commits: {}, meP: {}, plan: null };
    if (!isObj(remote)) return out;
    if (isObj(remote.logs)) {
      Object.keys(remote.logs).forEach(k => {
        const l = remote.logs[k];
        if (!DATE_RE.test(k) || !validLog(l)) return;
        out.logs[k] = {
          hit: l.hit, gro: l.gro, bed: l.bed, wake: l.wake,
          tags: Array.isArray(l.tags) ? l.tags.filter(t => typeof t === 'string').slice(0, 20) : []
        };
      });
    }
    // Mastered ids must be real insights, or the Academy screen would break.
    const known = window.nxInsightIds ? new Set(window.nxInsightIds()) : null;
    if (Array.isArray(remote.mastered)) {
      out.mastered = remote.mastered.filter(x => typeof x === 'string' && (!known || known.has(x)));
    }
    if (isObj(remote.commits)) Object.keys(remote.commits).forEach(k => { if (DATE_RE.test(k)) out.commits[k] = 1; });
    if (isObj(remote.meP)) out.meP = remote.meP;
    if (isObj(remote.plan)) out.plan = remote.plan;
    return out;
  }

  // ---------- merge the server copy into this device. Returns true if anything changed. ----------
  function apply(remoteState) {
    const r = clean(remoteState);
    const before = fingerprint();

    const logs = Object.assign({}, realLogs(D.logs), r.logs);   // server copy wins a clash on the same date
    Object.keys(D.logs || {}).forEach(k => { if (D.logs[k] && D.logs[k].demo && !logs[k]) logs[k] = D.logs[k]; });
    D.logs = logs;
    D.mastered = [...new Set([...(D.mastered || []), ...r.mastered])];
    D.commits = Object.assign({}, D.commits || {}, r.commits);
    D.meP = Object.assign({}, r.meP, D.meP || {});
    // XP is worked out from what was done, so it adds up the same on every device.
    D.xp = XP.checkin * Object.keys(realLogs(D.logs)).length
      + XP.commit * Object.keys(D.commits).length
      + XP.insight * D.mastered.length;

    if (r.plan) { try { if (!localStorage.getItem(PLAN_KEY)) localStorage.setItem(PLAN_KEY, JSON.stringify(r.plan)); } catch (e) {} }

    quiet = true;
    try { if (window.sv) window.sv(); } finally { quiet = false; }
    return before !== fingerprint();
  }

  // ---------- what gets uploaded: progress only, demo nights excluded ----------
  function snapshot() {
    let plan = null;
    try { plan = JSON.parse(localStorage.getItem(PLAN_KEY) || 'null'); } catch (e) {}
    const meP = {};
    if (uid && isObj(D.meP && D.meP[uid])) meP[uid] = D.meP[uid];
    return {
      v: 1,
      logs: realLogs(D.logs),
      mastered: [...new Set(D.mastered || [])],
      commits: D.commits || {},
      meP,
      plan: isObj(plan) ? plan : null
    };
  }

  async function upload() {
    const { error } = await A.client.from('progress')
      .upsert({ user_id: uid, state: snapshot(), updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  // ---------- pull, merge, upload. Used for every change after the first successful pull. ----------
  function schedule() {
    if (!ready) return;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; push(); }, PUSH_DELAY);
  }

  async function push() {
    if (!ready || !uid) return;
    if (busy) { again = true; return; }
    busy = true;
    status('saving');
    try {
      const { data, error } = await A.client.from('progress').select('state').eq('user_id', uid).maybeSingle();
      if (error) throw error;
      if (apply(data && data.state ? data.state : {})) repaint();
      await upload();
      status('saved');
    } catch (err) {
      console.warn('Nocturne sync:', err && err.message ? err.message : err);
      status('error');
      clearTimeout(retryTimer);
      retryTimer = setTimeout(schedule, RETRY_DELAY);
    }
    busy = false;
    if (again) { again = false; schedule(); }
  }

  function flushNow() {
    if (!ready) return Promise.resolve();
    clearTimeout(timer); timer = null;
    return push();
  }

  // ---------- another account used this device: drop its local progress so it never mixes in ----------
  function resetLocal() {
    D.logs = {}; D.mastered = []; D.commits = {}; D.meP = {}; D.xp = 0;
    try { localStorage.removeItem(PLAN_KEY); } catch (e) {}
    quiet = true;
    try { if (window.sv) window.sv(); } finally { quiet = false; }
  }

  // ---------- public hooks ----------
  // app.js calls this on every change (through sv). Ignored until the first pull has succeeded.
  window.nxSyncPush = () => { if (!quiet) schedule(); };

  // gate.js calls this once the user is signed in and Pro status is known.
  window.nxSyncPull = async function () {
    try {
      const { data: { session } } = await A.client.auth.getSession();
      if (!session) return;
      uid = session.user.id;

      const owner = localStorage.getItem(OWNER_KEY);
      const switching = !!owner && owner !== uid;
      if (switching) resetLocal();

      const { data, error } = await A.client.from('progress').select('state').eq('user_id', uid).maybeSingle();
      if (error) throw error;

      const changed = apply(data && data.state ? data.state : {});   // always runs, so XP is recalculated
      try { localStorage.setItem(OWNER_KEY, uid); } catch (e) {}
      ready = true;
      await upload();                  // uploads anything this device had that the account lacked
      status('saved');

      if (switching) { location.reload(); return; }   // the planner needs a fresh start for the new account
      if (changed) repaint();
    } catch (err) {
      console.warn('Nocturne sync:', err && err.message ? err.message : err);
      status('error');
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => window.nxSyncPull && window.nxSyncPull(), RETRY_DELAY);
    }
  };

  // Save pending changes before signing out, while the session still works.
  const signOutOriginal = A.signOut;
  A.signOut = async function () {
    try { await flushNow(); } catch (e) {}
    ready = false; uid = null;
    return signOutOriginal();
  };

  // Phones often close a tab without a clean exit, so save when the page is hidden.
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushNow(); });
  window.addEventListener('pagehide', () => { flushNow(); });
})();
