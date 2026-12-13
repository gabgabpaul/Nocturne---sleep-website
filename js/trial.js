/* trial.js — free 14-day Pro trial. The database decides whether a trial starts; the browser only asks. */
(function () {
  window.startTrial = async function (btn) {
    const note = m => { const f = document.getElementById('moFb'); if (f) f.textContent = m; };
    const A = window.NocturneAuth;
    // A guest has no account to attach a trial to. Ask them to create one first, instead of failing in the database.
    if (window.nxAuth && nxAuth.isGuest()) {
      if (typeof closeM === 'function') closeM();
      nxAuth.prompt('Create a free account to start your 14-day Pro trial. No card needed.', { mode: 'up', from: 'trial' });
      return;
    }
    if (!A) { note('Sign-in is not set up yet.'); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'Starting your trial…'; }
    const { data, error } = await A.client.rpc('start_free_trial');
    if (error) {
      const m = error.message || '';
      note(/trial_already_used|already_pro/.test(m) ? 'You have already used your free Pro trial.'
        : /signed_in_required/.test(m) ? 'Please sign in first.'
        : 'Could not start the trial. Please try again.');
      if (btn) { btn.disabled = false; btn.textContent = 'Start 14-day free trial'; }
      return;
    }
    D.pro = true; D.trialEnds = data; D.trialUsed = true;
    if (window.sv) window.sv();
    if (window.syncProUI) window.syncProUI();
    if (typeof showToast === 'function') showToast('Pro trial started. Enjoy 14 days.');
    openBizModal('pro', btn, true);
  };
})();
