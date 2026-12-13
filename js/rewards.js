/* rewards.js — the reward moment after a morning check-in, and a gentle streak nudge.
   Loads after app.js. Reads the global D and never changes it. */
(function () {
  const CHECKIN_XP = 40;   // matches addXP(40, 'check-in logged') in app.js
  const MILESTONES = {
    3: 'Three nights in a row. Your body clock is starting to listen.',
    7: 'A full week of check-ins. That is a habit now.',
    14: 'Two weeks in. Evenings tend to get easier from here.',
    30: 'Thirty nights. You have built something real.',
    60: 'Sixty nights. This is what steady sleep looks like.',
    100: 'One hundred nights. Remarkable.'
  };
  const TIPS = {
    'Late Coffee': 'Finish coffee at least six hours before lights-out.',
    'Screen Glow': 'Dim the screen, or switch to warm light, an hour before bed.',
    'Late Meal': 'A lighter, earlier dinner can make it easier to drift off.',
    'Morning Sun': 'Morning light helps set your body clock. Keep it up.'
  };
  const pad = n => String(n).padStart(2, '0');
  const keyOf = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const real = k => !!D.logs && !!D.logs[k] && !D.logs[k].demo;
  const $ = id => document.getElementById(id);

  // Nights in a row, counting back from a given day.
  function runFrom(day) {
    let n = 0; const d = new Date(day);
    while (real(keyOf(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function onTargetLastSeven() {
    let n = 0; const d = new Date();
    for (let i = 0; i < 7; i++) {
      const k = keyOf(d);
      if (real(k) && D.logs[k].hit) n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  // ---------- the reward card ----------
  let root = null, okBtn = null, lastFocus = null, open = false;

  function build() {
    root = document.createElement('div');
    root.className = 'nx-rw';
    root.hidden = true;
    root.innerHTML =
      '<div class="nx-rw-card" role="dialog" aria-modal="true" aria-labelledby="nxRwT">' +
        '<p class="nx-rw-eye" id="nxRwE"></p>' +
        '<h2 id="nxRwT"></h2>' +
        '<p class="nx-rw-msg" id="nxRwM"></p>' +
        '<div class="nx-rw-stats">' +
          '<div><b id="nxRwX"></b><span>XP tonight</span></div>' +
          '<div><b id="nxRwS"></b><span>nights in a row</span></div>' +
          '<div><b id="nxRwW"></b><span>on target, last 7</span></div>' +
        '</div>' +
        '<p class="nx-rw-ms" id="nxRwMs" hidden></p>' +
        '<p class="nx-rw-tip" id="nxRwTip"></p>' +
        '<p class="nx-rw-guest" id="nxRwGuest" hidden>Guest mode: this night is saved on this device only. A free account keeps your streak safe.</p>' +
        '<button type="button" class="btn-pri nx-rw-ok" id="nxRwOk">Nice</button>' +
      '</div>';
    document.body.appendChild(root);
    okBtn = $('nxRwOk');
    okBtn.addEventListener('click', hide);
    root.addEventListener('click', e => { if (e.target === root) hide(); });
    document.addEventListener('keydown', e => { if (open && e.key === 'Escape') hide(); });
  }

  function show(k) {
    if (!root) build();
    const log = D.logs[k];
    const streak = runFrom(new Date());
    const week = onTargetLastSeven();
    const milestone = MILESTONES[streak];
    const tag = (log.tags || []).find(t => TIPS[t]);

    $('nxRwE').textContent = log.hit ? 'Lights-out hit' : 'Logged';
    $('nxRwT').textContent = log.hit ? 'A good night for your body clock.' : 'Honest nights count too.';
    $('nxRwM').textContent = log.hit
      ? 'Hitting lights-out is what builds the rhythm. Tonight added to it.'
      : 'Logging a rough night is how the pattern becomes visible. That is the point.';
    $('nxRwX').textContent = '+' + CHECKIN_XP;
    $('nxRwS').textContent = streak;
    $('nxRwW').textContent = week + ' / 7';

    const ms = $('nxRwMs');
    ms.hidden = !milestone;
    ms.textContent = milestone || '';

    $('nxRwTip').textContent = tag ? TIPS[tag]
      : (log.hit ? 'Same time tomorrow keeps the rhythm going.'
                 : 'A ten-minute wind-down before lights-out is an easy place to start.');

    $('nxRwGuest').hidden = !(window.nxAuth && nxAuth.isGuest());

    lastFocus = document.activeElement;
    root.hidden = false;
    open = true;
    requestAnimationFrame(() => root.classList.add('on'));
    okBtn.focus();
  }

  function hide() {
    if (!root || root.hidden || !open) return;
    open = false;
    root.classList.remove('on');
    setTimeout(() => { root.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    askForAccount();
  }

  // Guests get one gentle invitation to create an account, after their second night, and only once.
  function askForAccount() {
    if (!window.nxAuth || !nxAuth.isGuest()) return;
    let seen = '';
    try { seen = localStorage.getItem('nocturne_prompt_seen') || ''; } catch (e) {}
    const nights = Object.keys(D.logs || {}).filter(k => !D.logs[k].demo).length;
    if (seen || nights < 2) return;
    try { localStorage.setItem('nocturne_prompt_seen', '1'); } catch (e) {}
    setTimeout(() => nxAuth.prompt('You have logged two nights as a guest. They are saved on this device only. Create an account to keep them safe and join Community. You can skip this.', { mode: 'up', from: 'checkin' }), 700);
  }

  // Watch the check-in button. Show the card only when a new night was really logged.
  let before = null;
  document.addEventListener('click', e => {
    if (!(e.target.closest && e.target.closest('#ciGo'))) return;
    before = JSON.stringify(D.logs[keyOf()] || null);
  }, true);
  document.addEventListener('click', e => {
    if (!(e.target.closest && e.target.closest('#ciGo'))) return;
    const k = keyOf();
    if (!real(k)) return;
    if (JSON.stringify(D.logs[k]) === before) return;   // nothing new was logged
    setTimeout(() => show(k), 350);                      // after the +40 XP toast
  });

  // ---------- a gentle nudge, once a day, when tonight's check-in would extend a streak ----------
  function nudge() {
    if (real(keyOf())) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    const n = runFrom(y);
    if (n < 2) return;
    let seen = '';
    try { seen = localStorage.getItem('nocturne_nudge') || ''; } catch (e) {}
    if (seen === keyOf()) return;
    try { localStorage.setItem('nocturne_nudge', keyOf()); } catch (e) {}
    setTimeout(() => { if (typeof showToast === 'function') showToast(`Log tonight to keep your ${n}-night streak going.`); }, 2500);
  }
  nudge();
})();
