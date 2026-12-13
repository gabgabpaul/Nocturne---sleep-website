/* guest.js — makes the guest experience clear and turns it into a gentle path to an account.
   - A slim "Guest mode" strip under the navigation, with a line that fits the current screen.
   - Reusable cards (Log, Profile, Community) that say what a guest has and what an account adds.
   - Everything reads the sign-in state from nxAuth (gate.js) and repaints on the `nx:authstate` event.
   Loads after support.js and before gate.js. Reads D and NX from app.js. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const state = () => (window.nxAuth && nxAuth.state ? nxAuth.state() : 'guest');
  const isGuest = () => state() === 'guest';

  /* ---------- icons ---------- */
  const ic = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const IC = {
    lock: ic('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"/>'),
    device: ic('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    sync: ic('<path d="M20 11a8 8 0 0 0-14.5-4M4 13a8 8 0 0 0 14.5 4"/><path d="M5.5 3v4h4M18.5 21v-4h-4"/>'),
    users: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.6 4 2.5 4 6"/>'),
    crown: ic('<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5Z"/>'),
    cam: ic('<path d="M4 8h3l1.5-2h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>'),
    shield: ic('<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>')
  };
  window.nxGuestIcons = IC;

  /* What an account adds. One list, reused everywhere, so the story is the same on every screen. */
  const PERKS = [
    ['sync', 'Keep your progress on every device', 'Check-ins, streak and XP follow you.'],
    ['shield', 'Safe if you clear your browser', 'Guest data lives only in this browser.'],
    ['users', 'Join the Community', 'See other members and join the board.'],
    ['crown', 'Try Pro free for 14 days', 'No card needed.'],
    ['cam', 'Your name and photo', 'Make the profile yours.']
  ];
  const perkList = (n, cls) => '<ul class="gst-perks' + (cls ? ' ' + cls : '') + '">' + PERKS.slice(0, n || PERKS.length).map(p =>
    '<li><span class="gst-pi">' + IC[p[0]] + '</span><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></li>').join('') + '</ul>';

  /* The two buttons every guest card uses. Create account is the main one. */
  const actions = (reason, from) =>
    '<div class="gst-act">' +
      '<button type="button" class="btn-pri" data-auth data-auth-mode="up" data-auth-reason="' + esc(reason) + '" data-auth-from="' + esc(from || '') + '">Create free account</button>' +
      '<button type="button" class="btn-sec" data-auth data-auth-mode="in" data-auth-reason="' + esc('Sign in to open your account and bring your progress with you.') + '">I have an account</button>' +
    '</div>';

  /* ---------- the slim strip under the navigation ---------- */
  // Only screens without their own guest card get the strip. Log, Community and Profile explain it in more detail.
  const LINES = {
    home: 'Guest mode. Your plan and check-ins are saved on this device only.',
    today: 'Guest mode. Your plan is saved on this device only.',
    learn: 'Guest mode. Sign in to keep your XP and mastered insights.'
  };

  let strip = null;

  function ensureStrip() {
    if (strip) return strip;
    const nav = $('#nav');
    if (!nav) return null;
    strip = document.createElement('div');
    strip.className = 'gst-strip';
    strip.id = 'gstStrip';
    strip.setAttribute('role', 'status');
    strip.hidden = true;
    strip.innerHTML =
      '<span class="gst-dot" aria-hidden="true"></span>' +
      '<span class="gst-tx"><b>Guest</b><span id="gstLine"></span></span>' +
      '<button type="button" class="gst-btn" data-auth data-auth-mode="up" data-auth-from="strip" data-auth-reason="Create a free account to keep your progress safe and unlock everything.">Create account</button>' +
      '<button type="button" class="gst-link" data-auth data-auth-mode="in" data-auth-from="strip">Sign in</button>';
    nav.insertAdjacentElement('afterend', strip);
    return strip;
  }

  function paintStrip() {
    const s = ensureStrip();
    if (!s) return;
    const view = (window.NX && NX.view && NX.view()) || 'today';
    const line = LINES[view];
    const show = isGuest() && !!line;
    s.hidden = !show;
    if (show) $('#gstLine', s).textContent = ' ' + line.replace(/^Guest mode\.\s*/, '· ');
    document.body.classList.toggle('is-guest', isGuest());
  }

  /* ---------- the header avatar gets a small "Guest" tag ---------- */
  function paintHeader() {
    const b = $('#meBtn');
    if (!b) return;
    b.classList.toggle('is-guest', isGuest());
    const old = $('.gst-tag', b);
    if (isGuest() && !old) {
      const t = document.createElement('span');
      t.className = 'gst-tag';
      t.textContent = 'Guest';
      t.setAttribute('aria-hidden', 'true');
      b.appendChild(t);
    } else if (!isGuest() && old) old.remove();
    if (isGuest()) b.setAttribute('aria-label', 'Open profile. You are using Nocturne as a guest.');
  }

  /* ---------- cards ---------- */
  // A compact card for the top of a screen: Log.
  function card(kind) {
    if (!isGuest()) return '';
    if (kind === 'log') {
      return '<div class="pc gst-card" data-gst="log"><div class="gst-card-h"><span class="gst-badge">' + IC.device + 'Guest</span><b>Saved on this device only</b></div>' +
        '<p>Your check-ins live in this browser. Clear your browser data or switch phones and they are gone. An account keeps them safe and syncs them everywhere.</p>' +
        actions('Create a free account to keep your check-ins safe and synced across devices.', 'log') + '</div>';
    }
    return '';
  }

  // The Profile hero for guests: replaces the signed-in hero's name, email and sign-out.
  function profileHero(avatarHtml, stats) {
    const nights = stats && stats.total ? stats.total : 0;
    const lead = nights
      ? 'You have logged <b>' + nights + (nights === 1 ? ' night' : ' nights') + '</b> as a guest. Create an account and they come with you.'
      : 'You are using Nocturne without an account. Everything works, and it is saved on this device only.';
    return '<section class="me-card me-hero gst-hero" data-in style="order:1" aria-label="Guest profile">' +
      '<div class="me-aurora" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="me-av me-av-xl is-guest">' + avatarHtml + '<span class="me-lvl">Guest</span></div>' +
      '<h2 class="me-name">You are a guest</h2>' +
      '<p class="gst-lead">' + lead + '</p>' +
      '<div class="gst-act gst-act-c">' +
        '<button type="button" class="btn-pri" data-auth data-auth-mode="up" data-auth-from="profile" data-auth-reason="Create a free account to keep your progress, name and photo.">Create free account</button>' +
        '<button type="button" class="btn-sec" data-auth data-auth-mode="in" data-auth-from="profile">I have an account</button>' +
      '</div>' +
      '<p class="gst-fine">' + IC.lock + '<span>Free. No card needed.</span></p>' +
      '</section>';
  }

  // "What you get" card for the Profile. Replaces the Pro membership card for guests.
  function profilePerks() {
    return '<section class="me-card gst-perk-card" data-in style="order:3" aria-label="What an account adds">' +
      '<div class="me-h"><b>With a free account</b><span>Free</span></div>' +
      perkList() +
      '<button type="button" class="btn-pri me-wide" data-auth data-auth-mode="up" data-auth-from="profile-perks" data-auth-reason="Create a free account to keep your progress and unlock Community.">Create free account</button>' +
      '</section>';
  }

  // A locked settings row. Looks like the real row, says why it is locked, and opens sign-in on tap.
  function lockedRow(iconSvg, title, sub, tone, reason) {
    return '<button type="button" class="me-row is-locked" data-auth data-auth-mode="up" data-auth-from="profile-row" data-auth-reason="' + esc(reason) + '" data-tone="' + (tone || 'mint') + '">' +
      '<span class="me-ric">' + iconSvg + '</span>' +
      '<span class="me-rt"><b>' + title + '</b><small>' + sub + '</small></span>' +
      '<span class="me-rv"><span class="gst-lockpill">' + IC.lock + 'Account</span></span></button>';
  }

  // Community preview for guests: blurred placeholder cards under a clear explanation. No made-up members.
  function communityLocked() {
    const ghost = '<div class="pc cm-card gst-ghost" aria-hidden="true"><span class="cm-av"></span><div class="cm-body"><i class="gst-bar w60"></i><i class="gst-bar w40"></i><i class="gst-bar w80"></i></div></div>';
    return '<div class="gst-comm">' +
      '<div class="pc gst-lock-card">' +
        '<span class="gst-lock-ic">' + IC.users + '</span>' +
        '<h3>Community is for members</h3>' +
        '<p class="cm-sub">Real people who chose to be listed, with a nickname, level and streak. Your sleep times and logs are never shown. Create a free account to see the board and join in.</p>' +
        actions('Create a free account to join Community and see other members.', 'community') +
      '</div>' +
      '<p class="gst-prev-l">' + IC.lock + '<span>A look at the member board</span></p>' +
      '<div class="gst-ghosts" aria-hidden="true"><div class="cm-grid">' + ghost.repeat(4) + '</div></div></div>';
  }

  // One line to show under the Pro trial button for guests.
  function proNote() {
    return 'Free account needed. Your trial and data then stay with you on every device.';
  }

  /* ---------- keep everything current ---------- */
  function refresh() {
    paintStrip();
    paintHeader();
  }
  document.addEventListener('nx:authstate', () => {
    refresh();
    // Repaint the open screen so locked and unlocked parts swap right away.
    try {
      const v = window.NX && NX.view && NX.view();
      if (v === 'me' && window.nxProfile) window.nxProfile.render();
      else if (v === 'comm' && window.nxCommunity) window.nxCommunity.render();
      else if (window.nxRepaint) window.nxRepaint();   // re-renders the open screen (Overview, Log, Academy)
    } catch (e) {}
  });
  // Screen changes: keep the strip line in step. go() toggles .on on the views.
  const mo = new MutationObserver(refresh);
  document.querySelectorAll('.view').forEach(v => mo.observe(v, { attributes: true, attributeFilter: ['class'] }));
  // The profile re-creates the header avatar markup, so repaint the tag afterwards.
  const hb = $('#meBtn');
  if (hb) new MutationObserver(paintHeader).observe(hb, { childList: true });

  window.nxGuest = { isGuest, card, profileHero, profilePerks, lockedRow, communityLocked, proNote, perkList, actions, refresh, icons: IC };
  refresh();
})();
