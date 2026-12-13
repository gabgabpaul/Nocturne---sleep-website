/* gate.js — sign-in, create account, forgot password, and choose-a-new-password.
   Planner-first: the app opens without an account (a guest). This screen appears when someone asks for it
   (any element with data-auth), after a few check-ins, or when a reset link is opened.
   Loaded last, after app.js and the other modules. */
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
  const DEFAULT_REASON = COPY.in.sub;
  const LEVELS = ['', 'weak', 'fair', 'good', 'strong'];
  const url = (window.NOCTURNE_CONFIG && window.NOCTURNE_CONFIG.SUPABASE_URL) || '';
  const configMissing = !A || /YOUR-|YOUR_/.test(url);
  const wait = ms => new Promise(res => setTimeout(res, REDUCE ? 0 : ms));
  let mode = 'in', busy = false, prompting = false;
  // 'checking' while a saved session is being confirmed, so a signed-in person never sees guest screens flash.
  // Supabase keeps its session in localStorage under sb-<project>-auth-token, so we can tell straight away.
  const hasSavedSession = (() => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; } })();
  let authState = hasSavedSession && !configMissing ? 'checking' : 'guest';   // 'guest' | 'checking' | 'member'
  const RESUME_KEY = 'nocturne_resume';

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

  // ---------- who is signed in ----------
  function setAuthState(next) {
    const changed = next !== authState;
    authState = next;
    $('agOut').hidden = next !== 'member';
    document.documentElement.dataset.guest = next === 'guest' ? '1' : next === 'member' ? '0' : '?';
    if (changed || !gate.dataset.announced) { gate.dataset.announced = '1'; document.dispatchEvent(new CustomEvent('nx:authstate', { detail: { state: next } })); }
  }
  const setGuest = v => setAuthState(v ? 'guest' : 'member');

  // ---------- screens ----------
  function setView(view) {
    const recover = view === 'recover';
    $('agBody').hidden = recover;
    $('agRecover').hidden = !recover;
    gate.querySelector('.ag-seg').hidden = recover;
    $('agClose').hidden = recover || !prompting;
  }
  function openGate(view, reason) {
    gate.hidden = false;
    gate.style.opacity = '';
    setBusy(false);
    setView(view);
    if (reason) $('agSub').textContent = reason;
    enter(gate, { opacity: 0 }, { opacity: 1 }, 0.35);
    enter(panel, { opacity: 0, y: 18, scale: 0.98 }, { opacity: 1, y: 0, scale: 1 }, 0.6, 'power3.out');
  }
  // Opened from a guest screen. `opts.mode` picks the tab ('up' to create, 'in' to sign in) and `opts.from` says where it came from.
  async function showPrompt(reason, opts) {
    opts = opts || {};
    prompting = true;
    if (opts.mode && opts.mode !== mode && !busy) await setMode(opts.mode, true);
    applyCopy();
    say(configMissing ? 'Sign-in is not set up yet. Add your Supabase URL and key to js/config.js.' : '');
    $('agGo').disabled = configMissing;
    if (mode === 'in') $('agTitle').textContent = 'Welcome back';
    openGate('signin', reason || (mode === 'up' ? COPY.up.sub : DEFAULT_REASON));
    $('agPerks').hidden = mode !== 'up';
    (mode === 'in' ? $('agEmail') : $('agName')).focus();
    try { sessionStorage.setItem(RESUME_KEY, JSON.stringify({ view: (window.NX && NX.view && NX.view()) || '', from: opts.from || '' })); } catch (e) {}
  }
  async function hidePrompt() {
    if (!prompting) return;
    prompting = false;
    await anim(panel, { opacity: 0, scale: 0.96, y: -12 }, 0.35, 'power2.in');
    await anim(gate, { opacity: 0 }, 0.25, 'power1.out');
    gate.hidden = true;
    gate.style.opacity = '';
  }
  function showRecover() {
    prompting = false;
    $('agNewPass').value = ''; $('agNewPass2').value = '';
    $('agRecoverErr').textContent = '';
    openGate('recover');
  }

  function say(msg, ok) { const e = $('agErr'); e.textContent = msg || ''; e.classList.toggle('ok', !!ok && !!msg); }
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
    if (!prompting) $('agSub').textContent = c.sub;
    $('agGo').querySelector('.lbl').textContent = c.go;
    $('fName').hidden = mode === 'in';
    $('agMeter').hidden = mode === 'in';
    $('agForgot').hidden = mode !== 'in';
    $('agPass').setAttribute('autocomplete', mode === 'up' ? 'new-password' : 'current-password');
  }
  async function setMode(next, instant) {
    if (next === mode || busy) return;
    mode = next;
    $('tabIn').setAttribute('aria-selected', String(mode === 'in'));
    $('tabUp').setAttribute('aria-selected', String(mode === 'up'));
    $('agPerks').hidden = !(prompting && mode === 'up');
    // Without the animation library (blocked, offline) the thumb is moved with plain CSS so it always matches the selected tab.
    if (!GS) $('agThumb').style.transform = mode === 'up' ? 'translateX(100%)' : '';
    if (instant) {
      if (GS) GS.set($('agThumb'), { xPercent: mode === 'up' ? 100 : 0 });
      applyCopy();
      say('');
      return;
    }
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
    if (/rate limit|too many|over_email_send_rate/i.test(m)) return 'Too many attempts. Wait a minute and try again.';
    if (/expired|invalid.*(link|token)|otp/i.test(m)) return 'That reset link has expired or was already used. Ask for a new one with Forgot password.';
    if (/fetch/i.test(m)) return "Can't reach Supabase. Check SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js.";
    return m;
  }
  // Pro comes from the database, not the browser. Returns true when someone is signed in.
  async function unlock() {
    const { data: { session } } = await A.client.auth.getSession();
    if (!session) return false;
    try { await A.client.rpc('expire_trial_if_due'); } catch (e) {}
    const p = await A.getProfile();
    if (!p) { await A.signOut(); return false; }
    if (p.disabled) { await A.signOut(); return false; }
    D.pro = p.plan === 'pro';
    D.trialEnds = p.pro_until || null;
    D.trialUsed = !!p.trial_used;
    if (window.sv) window.sv();
    if (window.syncProUI) window.syncProUI();
    if (window.nxSyncPull) await window.nxSyncPull();
    return true;
  }

  // ---------- sign in / create account (from a prompt) ----------
  $('agForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || configMissing) return;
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
    setGuest(false);
    $('agGo').classList.remove('loading');
    $('agGo').classList.add('done');
    $('agGo').querySelector('.lbl').textContent = 'Welcome';
    await wait(450);
    // Reload into the signed-in app. Guest progress on this device is already merged into the account.
    // Remember to welcome them and take them back to the screen they were on.
    try { const r = JSON.parse(sessionStorage.getItem(RESUME_KEY) || '{}'); r.welcome = mode === 'up' ? 'new' : 'back'; sessionStorage.setItem(RESUME_KEY, JSON.stringify(r)); } catch (e) {}
    location.replace(location.pathname);
  });

  // ---------- forgot password: Supabase emails a link that brings the person back here ----------
  let resetting = false;
  // Where the email link sends the person. This exact address must be allowed in Supabase:
  // Authentication > URL Configuration > Redirect URLs (see README, "Sign-in").
  const resetUrl = () => new URL('index.html', location.href).href;
  $('agForgot').addEventListener('click', async () => {
    if (resetting) return;
    if (configMissing) return say('Sign-in is not set up yet. Add your Supabase URL and key to js/config.js.');
    const email = $('agEmail').value.trim();
    if (!email || !$('agEmail').checkValidity()) {
      setField($('agEmail'), 'Enter your email address first.');
      $('agEmail').focus();
      return;
    }
    // A page opened straight from a folder (file://) has no web address, so no email link can ever lead back to it.
    if (location.protocol === 'file:') {
      return say("Reset links can't open a page saved on your computer. Open Nocturne with Live Server or from its web address, then try again.");
    }
    resetting = true; $('agForgot').disabled = true; say('');
    const redirectTo = resetUrl();
    console.info('Nocturne: password reset link will return to', redirectTo, '(this address must be in Supabase > Authentication > URL Configuration > Redirect URLs)');
    let error = null;
    try { ({ error } = await A.client.auth.resetPasswordForEmail(email, { redirectTo })); }
    catch (e) { error = e || { message: 'fetch failed' }; }
    resetting = false; $('agForgot').disabled = false;
    say(error ? friendly(error.message) : 'If an account exists for ' + email + ', a reset link is on its way. Check your inbox and spam folder.', !error);
  });

  // ---------- choose a new password (opened from the reset link) ----------
  $('agRecoverForm').addEventListener('submit', async e => {
    e.preventDefault();
    const p1 = $('agNewPass').value, p2 = $('agNewPass2').value;
    const msg = p1.length < 6 ? 'Use at least 6 characters.' : p1 !== p2 ? "The two passwords don't match." : '';
    if (msg) { $('agRecoverErr').textContent = msg; return shake(); }
    const btn = $('agRecoverGo');
    btn.disabled = true; btn.querySelector('.lbl').textContent = 'Saving…';
    // The link signs the person in for a moment; wait for that to finish, and say so plainly if it never did.
    const { data: { session } } = await A.client.auth.getSession();
    const { error } = session ? await A.client.auth.updateUser({ password: p1 }) : { error: { message: 'link expired' } };
    if (error) {
      btn.disabled = false; btn.querySelector('.lbl').textContent = 'Save new password';
      $('agRecoverErr').textContent = /same|different|previous/i.test(error.message || '')
        ? 'Choose a password you have not used before.'
        : 'This link has expired or was already used. Go back and ask for a new one.';
      return shake();
    }
    btn.classList.add('done'); btn.querySelector('.lbl').textContent = 'Saved';
    await wait(500);
    location.replace(location.pathname);
  });
  $('agRecoverBack').addEventListener('click', async () => {
    await A.client.auth.signOut();
    await showPrompt(undefined, { mode: 'in', from: 'reset' });
    say('Enter your email, then tap Forgot password to get a new link.', true);
  });

  // ---------- small controls ----------
  $('tabIn').addEventListener('click', () => setMode('in'));
  $('tabUp').addEventListener('click', () => setMode('up'));
  $('agClose').addEventListener('click', hidePrompt);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && prompting) hidePrompt(); });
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

  // Any element with data-auth opens this screen as a prompt. data-auth-reason says why.
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-auth]');
    if (!t) return;
    e.preventDefault();
    showPrompt(t.dataset.authReason || undefined, { mode: t.dataset.authMode, from: t.dataset.authFrom });
  });
  window.nxAuth = { prompt: showPrompt, close: hidePrompt, isGuest: () => authState === 'guest', state: () => authState };

  // After signing in the page reloads. Put the person back where they were and say their progress came along.
  function resume() {
    let r = null;
    try { r = JSON.parse(sessionStorage.getItem(RESUME_KEY) || 'null'); sessionStorage.removeItem(RESUME_KEY); } catch (e) {}
    if (!r || !r.welcome) return;
    const ok = ['home', 'today', 'log', 'learn', 'comm', 'me'];
    if (r.view && ok.includes(r.view) && window.NX && NX.go) NX.go(r.view);
    const nights = Object.keys(window.D && D.logs || {}).filter(k => !D.logs[k].demo).length;
    const msg = r.welcome === 'new'
      ? (nights ? 'Account created. Your ' + nights + (nights === 1 ? ' night is' : ' nights are') + ' now saved to it.' : 'Account created. Your progress is now saved to it.')
      : 'Welcome back. Your progress is synced.';
    setTimeout(() => { if (typeof showToast === 'function') showToast(msg); }, 600);
  }

  // ---------- start ----------
  // How the page was opened. auth.js saved this before Supabase cleared the link's tokens from the address bar.
  const entry = window.NOCTURNE_ENTRY || { hash: location.hash, search: location.search };
  const linkParams = new URLSearchParams(String(entry.hash || '').replace(/^#/, '') + '&' + String(entry.search || '').replace(/^\?/, ''));
  // A reset link that Supabase refused (expired, already used, or opened by an email scanner first) comes back as #error=...
  const linkProblem = !!(linkParams.get('error') || linkParams.get('error_code'));
  const tokenHash = linkParams.get('token_hash');       // links from a custom email template that uses {{ .TokenHash }}
  const recovering = linkParams.get('type') === 'recovery' && !linkProblem;
  if ((linkProblem || tokenHash) && history.replaceState) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  async function showLinkProblem() {
    await showPrompt(undefined, { mode: 'in', from: 'reset' });
    say('That reset link has expired or was already used. Enter your email, then tap Forgot password to get a new one.');
  }
  applyCopy();
  setAuthState(authState);
  gate.hidden = true;
  if (!configMissing) {
    A.client.auth.onAuthStateChange(evt => {
      if (evt === 'PASSWORD_RECOVERY') return showRecover();
      if (evt === 'SIGNED_OUT') setAuthState('guest');
    });
  }
  if (recovering && !configMissing) {
    showRecover();
    if (tokenHash) {
      A.client.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
        .then(({ error }) => { if (error) showLinkProblem(); })
        .catch(showLinkProblem);
    }
    return;
  }
  if (configMissing) return;   // the planner still opens, as a guest
  (async () => {
    if (await unlock()) { setAuthState('member'); resume(); }
    else setAuthState('guest');
    landIn();
    if (linkProblem && authState === 'guest') showLinkProblem();
  })();
})();
