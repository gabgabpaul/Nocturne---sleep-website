/* auth.js — sign-in, sign-up, and profile lookup using Supabase. */
// Remember how the page was opened. Supabase removes a reset link's tokens from the address bar as soon as it
// reads them, so gate.js uses this copy to tell a reset link (or a broken one) from a normal visit.
window.NOCTURNE_ENTRY = { hash: location.hash || '', search: location.search || '' };

(function () {
  const cfg = window.NOCTURNE_CONFIG;
  if (!window.supabase || !cfg) {
    console.error('Nocturne auth: Supabase library or config/config.js is missing.');
    return;
  }
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

  async function signUp(email, password, name) {
    return sb.auth.signUp({ email, password, options: { data: { name } } });
  }

  async function signIn(email, password) {
    const r = await sb.auth.signInWithPassword({ email, password });
    if (r.error) return r;
    const p = await getProfile();
    if (p && p.disabled) {
      await sb.auth.signOut();
      return { error: { message: 'This account has been disabled. Contact the admin.' } };
    }
    return r;
  }

  async function signOut() {
    return sb.auth.signOut();
  }

  async function getProfile() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return null;
    const { data, error } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    return error ? null : data;
  }

  window.NocturneAuth = { client: sb, signUp, signIn, signOut, getProfile };
})();
