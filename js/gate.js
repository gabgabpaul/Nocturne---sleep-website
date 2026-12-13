/* gate.js — sign-in and create-account screen with transitions. Loaded last, after app.js. */
(function () {
  const $ = id => document.getElementById(id);
  const A = window.NocturneAuth;
  const gate = $('authGate');
  const panel = gate.querySelector('.ag-panel');
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GS = window.gsap || null;
  const COPY = {
    in: { title: 'Welcome back', sub: 'Sign in to open your planner.', go: 'Sign in' },
    up: { title: 'Create your account', sub: 'Start planning your sleep in under a minute.', go: 'Create account' }
  };
  const LEVELS = ['', 'weak', 'fair', 'good', 'strong'];
  let mode = 'in', busy = false;

  // ---------- animation helpers. With reduced motion they jump straight to the end state. ----------
  function anim(target, to, dur = 0.4, ease = 'power2.out') {
    return new Promise(res => {
      if (!GS) return res();
      if (REDUCE) { GS.set(target, to); return res(); }
      GS.to(target, { ...to, duration: dur, ease, onComplete: res });
    });
  }
  function enter(target, from, to, dur = 0.5, ease = 'power2.out') {
    return new Promise(res => {
      if (!GS) return res();
      if (REDUCE) { GS.set(target, to); return res(); }
      GS.fromTo(target, from, { ...to, duration: dur, ease, onComplete: res });
    });
  }
  function shake() {
    if (GS && !REDUCE) GS.fromTo(panel, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,0.35)', clearProps: 'x' });
  }
  function landIn() {
    if (!GS || REDUCE) return;
    GS.fromTo('#v-today .prog-wrap,#v-today #scr1 h2,#v-today #scr1 .lead,#v-today #scr1 .first-run,#v-today #scr1 .goal-card',
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', clearProps: 'opacity,transform' });
  }

  // ---------- screen states ----------
  function showGate() {
    gate.hidden = false;
    gate.style.opacity = '';
    $('agOut').hidden = true;
    setBusy(false);
    enter(gate, { opacity: 0 }, { opacity: 1 }, 0.35);
    enter(panel, { opacity: 0, y: 18, scale: 0.98 }, { opacity: 1, y: 0, scale: 1 }, 0.6, 'power3.out');
  }
  async function leave() {
    await anim(panel, { opacity: 0, scale: 0.96, y: -12 }, 0.45, 'power2.in');
    await anim(gate, { opacity: 0 }, 0.3, 'power1.out');
    gate.hidden = true;
    gate.style.opacity = '';
    $('agOut').hidden = false;
    landIn();
  }

  function say(msg) { $('agErr').textContent = msg || ''; }
  function setBusy(on, text) {
    busy = on;
    const b = $('agGo');
    b.disabled = on;
    b.classList.toggle('loading', on);
    if (!on) b.classList.remove('done');
    b.querySelector('.lbl').textContent = text || COPY[mode].go;
  }
  function applyCopy() {
    const c = COPY[mode];
    $('agTitle').textContent = c.title;
    $('agSub').textContent = c.sub;
    $('agGo').querySelector('.lbl').textContent = c.go;
    $('fName').hidden = mode === 'in';
    $('agMeter').hidden = mode === 'in';
    $('agPass').setAttribute('autocomplete', mode === 'up' ? 'new-password' : 'current-password');
  }
  async function setMode(next) {
    if (next === mode || busy) return;
    mode = next;
    $('tabIn').setAttribute('aria-selected', String(mode === 'in'));
    $('tabUp').setAttribute('aria-selected', String(mode === 'up'));
    anim($('agThumb'), { xPercent: mode === 'up' ? 100 : 0 }, 0.45, 'power3.out');
    await anim($('agBody'), { opacity: 0, y: 6 }, 0.14, 'power1.in');
    applyCopy();
    say('');
    await enter($('agBody'), { opacity: 0, y: -6 }, { opacity: 1, y: 0 }, 0.28);
  }

  // ---------- validation and password strength ----------
  function setField(input, msg) {
    const f = input.closest('.ag-field');
    f.classList.toggle('bad', !!msg);
    f.querySelector('.ag-hint').textContent = msg || '';
  }
  function validate() {
    const name = $('agName'), email = $('agEmail'), pass = $('agPass');
    let ok = true;
    if (mode === 'up') {
      const bad = !name.value.trim();
      const same = !bad && pass.value.length > 0 && name.value.trim().toLowerCase() === pass.value.toLowerCase();
      setField(name, bad ? 'Enter your name.' : same ? 'Your name should not be your password.' : '');
      ok = ok && !bad && !same;
    }
    const badEmail = !email.value.trim() || !email.checkValidity();
    setField(email, badEmail ? 'Enter a valid email address.' : '');
    ok = ok && !badEmail;
    const badPass = pass.value.length < 6;
    setField(pass, badPass ? 'Use at least 6 characters.' : '');
    ok = ok && !badPass;
    return ok;
  }
  function strength(p) {
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/\d/.test(p) || /[^A-Za-z0-9]/.test(p)) s++;
    return p ? Math.max(1, s) : 0;
  }

  // ---------- account checks ----------
  function friendly(m) {
    m = m || '';
    if (/invalid login/i.test(m)) return "That email and password don't match. Try again.";
    if (/already registered|already exists/i.test(m)) return 'An account with this email already exists. Sign in instead.';
    if (/rate limit|too many/i.test(m)) return 'Too many attempts. Wait a minute and try again.';
    if (/fetch/i.test(m)) return "Can't reach Supabase. Check SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js.";
    return m;
  }
  // Pro comes from the database, not the browser. Returns true when the planner can open.
  async function unlock() {
    const { data: { session } } = await A.client.auth.getSession();
    if (!session) return false;
    try { await A.client.rpc('expire_trial_if_due'); } catch (e) {}
    const p = await A.getProfile();
    if (!p) { await A.signOut(); say('Could not load your account. Please sign in again.'); return false; }
    if (p.disabled) { await A.signOut(); say('This account has been disabled. Contact the admin.'); return false; }
    D.pro = p.plan === 'pro';
    D.trialEnds = p.pro_until || null;
    D.trialUsed = !!p.trial_used;
    if (window.sv) window.sv();
    if (window.syncProUI) window.syncProUI();
    if (window.nxSyncPull) await window.nxSyncPull();
    return true;
  }

  // ---------- setup ----------
  const url = (window.NOCTURNE_CONFIG && window.NOCTURNE_CONFIG.SUPABASE_URL) || '';
  if (!A || /YOUR-|YOUR_/.test(url)) {
    showGate();
    $('agGo').disabled = true;
    say('Sign-in is not set up yet. Add your Supabase URL and key to js/config.js.');
    return;
  }

  $('agForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    say('');
    if (!validate()) return shake();
    setBusy(true, mode === 'in' ? 'Signing in…' : 'Creating account…');
    const email = $('agEmail').value.trim(), pass = $('agPass').value;
    const r = mode === 'in'
      ? await A.signIn(email, pass)
      : await A.signUp(email, pass, $('agName').value.trim());
    if (r.error) { setBusy(false); say(friendly(r.error.message)); return shake(); }
    if (mode === 'up' && !(r.data && r.data.session)) {
      setBusy(false);
      await setMode('in');
      return say('Account created. Sign in with your email and password.');
    }
    if (!(await unlock())) { setBusy(false); return shake(); }
    // Success: show a check, pause briefly, then move into the planner.
    $('agGo').classList.remove('loading');
    $('agGo').classList.add('done');
    $('agGo').querySelector('.lbl').textContent = 'Welcome';
    await new Promise(res => setTimeout(res, REDUCE ? 0 : 450));
    await leave();
    busy = false;
  });

  $('tabIn').addEventListener('click', () => setMode('in'));
  $('tabUp').addEventListener('click', () => setMode('up'));
  $('agEye').addEventListener('click', () => {
    const p = $('agPass'), reveal = p.type === 'password';
    p.type = reveal ? 'text' : 'password';
    $('agEye').textContent = reveal ? 'Hide' : 'Show';
    $('agEye').setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
  });
  $('agPass').addEventListener('input', e => {
    const s = strength(e.target.value), m = $('agMeter');
    m.querySelectorAll('i').forEach((b, i) => b.classList.toggle('on', i < s));
    m.dataset.level = LEVELS[s];
  });
  document.querySelectorAll('.ag-field input').forEach(i => i.addEventListener('input', () => setField(i, '')));
  $('agOut').addEventListener('click', async () => { await A.signOut(); location.reload(); });
  A.client.auth.onAuthStateChange(evt => { if (evt === 'SIGNED_OUT') showGate(); });

  applyCopy();
  (async () => { if (await unlock()) leave(); else showGate(); })();
})();
