/* support.js — in-app help. People write to the developer inside Nocturne; messages land in the admin Support inbox.
   Opened from any element with data-support, or a link to #support. Loads after profile.js. */
(function () {
  const A = window.NocturneAuth;
  const SUBJECTS = ['Sign-in problem', 'Account or billing', 'Bug report', 'Feedback', 'Something else'];
  const $ = s => document.getElementById(s);
  let root = null, lastFocus = null, sending = false, signedIn = false;

  const FRIENDLY = {
    invalid_email: 'Enter a valid email address so we can reply.',
    invalid_subject: 'Choose a subject from the list.',
    invalid_message: 'Your message needs at least 10 characters (2,000 at most).',
    too_many_messages: 'You have sent several messages today. Please try again tomorrow.'
  };

  function build() {
    root = document.createElement('div');
    root.className = 'nx-rw nx-sup';
    root.hidden = true;
    root.innerHTML =
      '<div class="nx-rw-card nx-sup-card" role="dialog" aria-modal="true" aria-labelledby="supT">' +
        '<div class="nx-sup-head"><h2 id="supT">Contact the developer</h2>' +
          '<button type="button" class="icon-btn" id="supX" aria-label="Close">×</button></div>' +
        '<div id="supForm">' +
          '<p class="nx-sup-lead" id="supLead"></p>' +
          '<label class="nx-sup-lbl" for="supEmail" id="supEmailWrap">Your email, so we can reply</label>' +
          '<input id="supEmail" class="nx-sup-in" type="email" autocomplete="email" maxlength="200" placeholder="you@example.com">' +
          '<label class="nx-sup-lbl" for="supSubject">What is this about?</label>' +
          '<select id="supSubject" class="nx-sup-in">' + SUBJECTS.map(s => '<option>' + s + '</option>').join('') + '</select>' +
          '<label class="nx-sup-lbl" for="supBody">Message</label>' +
          '<textarea id="supBody" class="nx-sup-in" rows="5" maxlength="2000" placeholder="Tell us what happened, what you expected, and which screen you were on."></textarea>' +
          '<div class="nx-sup-meta"><small id="supErr" role="alert"></small><small id="supCount">0 / 2000</small></div>' +
          '<button type="button" class="btn-pri nx-rw-ok" id="supSend">Send message</button>' +
        '</div>' +
        '<div id="supDone" hidden><p class="nx-sup-lead">Thanks. Your message is with the developer, and replies go to your email.</p>' +
          '<button type="button" class="btn-sec nx-rw-ok" id="supClose">Close</button></div>' +
      '</div>';
    document.body.appendChild(root);
    $('supX').addEventListener('click', hide);
    $('supClose').addEventListener('click', hide);
    root.addEventListener('click', e => { if (e.target === root) hide(); });
    // Capture phase, so Escape closes only this form and not the sign-in screen underneath it.
    window.addEventListener('keydown', e => { if (!root.hidden && e.key === 'Escape') { e.stopImmediatePropagation(); hide(); } }, true);
    $('supBody').addEventListener('input', () => { $('supCount').textContent = $('supBody').value.length + ' / 2000'; $('supErr').textContent = ''; });
    $('supEmail').addEventListener('input', () => { $('supErr').textContent = ''; });
    $('supSend').addEventListener('click', send);
  }

  async function open(from) {
    if (!root) build();
    lastFocus = document.activeElement;
    if (!A) { $('supLead').textContent = 'Messages are not set up yet. Add your Supabase details to js/config.js.'; $('supForm').querySelector('#supSend').disabled = true; }
    else {
      const { data: { session } } = await A.client.auth.getSession();
      signedIn = !!session;
    }
    $('supDone').hidden = true; $('supForm').hidden = false;
    $('supLead').textContent = signedIn
      ? 'We reply to the email on your account.'
      : 'Tell us what went wrong. We will reply to the email you give.';
    $('supEmailWrap').hidden = signedIn; $('supEmail').hidden = signedIn;
    // Opened from the sign-in screen: reuse the email they already typed there.
    const typed = from === 'gate' && document.getElementById('agEmail');
    $('supEmail').value = $('supEmail').value || (typed && typed.value.trim()) || '';
    $('supSubject').value = from === 'gate' ? 'Sign-in problem' : 'Feedback';
    $('supErr').textContent = '';
    $('supSend').disabled = false; $('supSend').textContent = 'Send message';
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('on'));
    (signedIn ? $('supBody') : $('supEmail')).focus();
  }

  function hide() {
    if (!root || root.hidden) return;
    root.classList.remove('on');
    setTimeout(() => { root.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  async function send() {
    if (sending) return;
    const email = $('supEmail').value.trim();
    const body = $('supBody').value.trim();
    const err = $('supErr');
    if (!signedIn && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = FRIENDLY.invalid_email; $('supEmail').focus(); return; }
    if (body.length < 10) { err.textContent = FRIENDLY.invalid_message; $('supBody').focus(); return; }
    sending = true; $('supSend').disabled = true; $('supSend').textContent = 'Sending…';
    try {
      const { error } = await A.client.rpc('send_support_message', {
        p_email: email, p_subject: $('supSubject').value, p_body: body
      });
      if (error) throw error;
      $('supForm').hidden = true; $('supDone').hidden = false;
      $('supBody').value = ''; $('supCount').textContent = '0 / 2000';
    } catch (e) {
      const m = String((e && e.message) || '');
      const key = Object.keys(FRIENDLY).find(k => m.indexOf(k) !== -1);
      err.textContent = key ? FRIENDLY[key] : 'Could not send. Check your connection and try again.';
      $('supSend').disabled = false; $('supSend').textContent = 'Send message';
    } finally {
      sending = false;
    }
  }

  // Any element marked data-support, or a link to #support, opens the form instead of leaving the app.
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-support], a[href="#support"]');
    if (!t) return;
    e.preventDefault();
    open(t.dataset.support || 'profile');
  });

  window.nxSupport = { open };
})();
