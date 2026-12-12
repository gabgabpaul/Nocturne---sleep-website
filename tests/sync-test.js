const fs = require('fs'), vm = require('vm'), assert = require('assert');

function makeEnv({ local, storage = {}, server, session = 'u1', known = ['a', 'b', 'c'] }) {
  const store = { ...storage };
  const log = { reloads: 0, upserts: [], timers: [] };
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const D = JSON.parse(JSON.stringify(local));
  let signOutCalls = 0;

  const client = {
    auth: { getSession: async () => ({ data: { session: session ? { user: { id: session } } : null } }) },
    from() {
      const q = { _mode: null };
      q.select = () => { q._mode = 'select'; return q; };
      q.eq = () => q;
      q.maybeSingle = async () => {
        if (server.fail) return { data: null, error: { message: 'network down' } };
        return { data: server.row ? { state: server.row } : null, error: null };
      };
      q.upsert = async row => {
        if (server.fail) return { error: { message: 'network down' } };
        log.upserts.push(row.state); server.row = row.state; return { error: null };
      };
      return q;
    }
  };
  const A = { client, signIn: null, signOut: async () => { signOutCalls++; return { error: null }; } };

  const docStub = { createElement: () => ({ dataset: {}, classList: { add() {}, remove() {} }, setAttribute() {}, textContent: '' }),
    body: { appendChild() {} }, addEventListener() {}, hidden: false };
  const ctx = {
    console: { warn() {}, log() {} },
    document: docStub,
    localStorage: ls,
    setTimeout: (fn, ms) => { log.timers.push(ms); return 0; },
    clearTimeout() {},
    location: { reload: () => { log.reloads++; } },
    D,
  };
  ctx.window = ctx;
  ctx.addEventListener = () => {};
  ctx.NocturneAuth = A;
  ctx.nxInsightIds = () => known;
  ctx.nxRepaint = () => { log.repaints = (log.repaints || 0) + 1; };
  ctx.sv = () => { store.nocturne_pro_v1 = JSON.stringify(D); if (ctx.nxSyncPush) ctx.nxSyncPush(); };
  ctx.window.sv = ctx.sv;
  ctx.window.nxInsightIds = ctx.nxInsightIds;
  ctx.window.nxRepaint = ctx.nxRepaint;
  vm.createContext(ctx);
  // Wrap as classic script: sync.js references NocturneAuth, D, document, localStorage, location.
  vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'js', 'sync.js'), 'utf8'), ctx);
  return { ctx, D, store, server, log, signOut: () => ctx.NocturneAuth.signOut(), signOutCalls: () => signOutCalls, pull: () => ctx.nxSyncPull(), push: () => ctx.nxSyncPush() };
}

const night = (hit, gro = 2, tags = []) => ({ hit, gro, tags, bed: 1380, wake: 420 });
const local = { xp: 0, mastered: ['a'], logs: { '2026-12-01': night(true), '2026-12-02': { ...night(false), demo: 1 } }, commits: { '2026-12-01': 1 }, tips: true, pro: true, trialEnds: 'X', trialUsed: true, meP: {} };

(async () => {
  // 1. First sync on a device with local nights and an empty account: uploads real nights only, no demo, no Pro fields.
  {
    const e = makeEnv({ local, server: { row: null } });
    await e.pull();
    const up = e.server.row;
    assert.ok(up, 'uploaded');
    assert.strictEqual(JSON.stringify(Object.keys(up.logs)), '["2026-12-01"]', 'demo night not uploaded');
    assert.strictEqual(up.pro, undefined); assert.strictEqual(up.trialEnds, undefined);
    assert.strictEqual(e.D.xp, 40 + 50 + 25, 'xp derived: 1 night + 1 commit + 1 insight');
    assert.strictEqual(e.store.nocturne_owner, 'u1', 'owner recorded');
    console.log('ok 1 first sync uploads local progress, excludes demo and Pro fields');
  }

  // 2. Merge: other device's nights and insights are kept; known-only mastered ids; bad rows dropped.
  {
    const server = { row: {
      logs: { '2026-11-30': night(true, 1, ['Late Coffee']), '2026-12-01': night(false, 4), 'bad-date': night(true), '2026-11-29': { hit: 'yes' } },
      mastered: ['b', 'zzz'], commits: { '2026-11-30': 1 }, meP: {}, plan: { bed: '23:00' } } };
    const e = makeEnv({ local, server, storage: {} });
    await e.pull();
    assert.ok('2026-11-30' in e.D.logs, 'remote night kept');
    assert.strictEqual(e.D.logs['2026-12-01'].hit, false, 'same date: server copy wins');
    assert.ok(!('bad-date' in e.D.logs) && !('2026-11-29' in e.D.logs), 'malformed rows dropped');
    assert.strictEqual(JSON.stringify([...e.D.mastered].sort()), '["a","b"]', 'unknown insight id dropped');
    assert.ok(!('2026-12-02' in e.server.row.logs), 'demo still not uploaded');
    assert.strictEqual(e.D.xp, 40 * 2 + 50 * 2 + 25 * 2, 'xp derived after merge');
    assert.ok(e.store.nocturne_wiz_v4, 'plan copied to a device without one');
    assert.strictEqual(e.D.pro, true, 'Pro flag untouched by sync');
    assert.ok(e.log.repaints >= 1, 'view repainted after a real change');
    console.log('ok 2 merge keeps both sides, validates input, derives xp, leaves Pro alone');
  }

  // 3. Offline first pull: nothing is written to the account, even after later changes.
  {
    const server = { fail: true, row: { logs: { '2026-11-01': night(true) } } };
    const e = makeEnv({ local, server });
    await e.pull();
    e.push();
    await e.signOut();   // flush should do nothing: never pulled successfully
    assert.strictEqual(JSON.stringify(server.row), JSON.stringify({ logs: { '2026-11-01': night(true) } }), 'account untouched while offline');
    assert.strictEqual(e.server.row.logs['2026-11-01'].hit, true);
    console.log('ok 3 offline first pull never overwrites the account');
  }

  // 4. Sign-out saves pending changes first, while the session still works.
  {
    const e = makeEnv({ local, server: { row: { logs: {} } } });
    await e.pull();
    e.D.logs['2026-12-03'] = night(true);
    e.ctx.sv();    // a change; schedules a push
    await e.signOut();
    assert.ok('2026-12-03' in e.server.row.logs, 'pending night saved before sign-out');
    assert.strictEqual(e.signOutCalls(), 1, 'original sign-out still runs');
    console.log('ok 4 sign-out flushes pending progress first');
  }

  // 5. Another account on this device: its progress is dropped, the new account gets its own, and the page reloads once.
  {
    const storage = { nocturne_owner: 'someone-else', nocturne_wiz_v4: '{"bed":"02:00"}' };
    const server = { row: { logs: { '2026-10-10': night(true) } }, plan: { bed: '23:00' } };
    const e = makeEnv({ local, storage, server, session: 'u2' });
    await e.pull();
    assert.ok(!('2026-12-01' in e.D.logs), "previous account's nights removed from this device");
    assert.ok('2026-10-10' in e.D.logs, 'new account nights loaded');
    assert.strictEqual(e.log.reloads, 1, 'reloaded once for the new account');
    assert.strictEqual(e.store.nocturne_owner, 'u2');
    console.log('ok 5 switching accounts does not mix progress');
  }

  // 6. Signed out: sync does nothing and makes no requests.
  {
    const e = makeEnv({ local, server: { row: null }, session: null });
    await e.pull();
    assert.strictEqual(e.server.row, null); assert.strictEqual(e.log.upserts.length, 0);
    console.log('ok 6 no session, no requests');
  }
  console.log('\nAll sync checks passed.');
})().catch(err => { console.error('FAILED:', err.message); process.exit(1); });
