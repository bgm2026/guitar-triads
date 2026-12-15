import { useSyncExternalStore } from 'react';
// Progress is kept as per-key records so two devices can be merged without losing work.
// done / plan: {key:{v:bool,t:ms}}   quiz: {lesson:{best,n}}   skills / areas: {key:{n,p,r:[last 10 scores]}}
export const blank = () => ({ epoch: 0, done: {}, plan: {}, quiz: {}, skills: {}, areas: {} });
const KEY = 'triads-progress-v1';
const clean = x => { const b = blank(); if (!x || typeof x !== 'object') return b; for (const k in b) if (k === 'epoch') b.epoch = +x.epoch || 0; else if (x[k] && typeof x[k] === 'object') b[k] = { ...x[k] }; return b; };
export function merge(a, b) {
  a = clean(a); b = clean(b); if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  const o = blank(); o.epoch = a.epoch; const by = (k, win) => { for (const i of new Set([...Object.keys(a[k]), ...Object.keys(b[k])])) { const x = a[k][i], y = b[k][i]; o[k][i] = !x ? y : !y ? x : win(x, y); } };
  by('done', (x, y) => x.t >= y.t ? x : y); by('plan', (x, y) => x.t >= y.t ? x : y); by('quiz', (x, y) => x.best >= y.best ? x : y); by('skills', (x, y) => x.n >= y.n ? x : y); by('areas', (x, y) => x.n >= y.n ? x : y); return o;
}
const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(i => [i, v[i]])) : v);
let state = blank(), mode = 'local', subs = new Set(), doc = null, timer = null, busy = false, remote = null;
try { state = clean(JSON.parse(localStorage.getItem(KEY))); } catch { mode = 'session'; }
try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); } catch { mode = 'session'; }
let snap = { s: state, mode };
const emit = () => { snap = { s: state, mode }; subs.forEach(f => f()); };
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } };
async function push() {
  if (!doc || remote === null || busy) return; if (canon(state) === remote) return; busy = true; const out = clean(state), c = canon(out);
  try { await doc.set(JSON.parse(JSON.stringify(out))); remote = c; if (mode !== 'account') { mode = 'account'; emit(); } } catch { mode = 'local'; emit(); busy = false; return; }
  busy = false; if (canon(state) !== remote) later();
}
const later = () => { clearTimeout(timer); timer = setTimeout(push, 900); };
export function update(fn) { const n = clean(state); fn(n); state = n; local(); emit(); later(); }
export const useProgress = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => snap);
export async function connect() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; doc = db.doc('data/users/' + id + '/progress');
    doc.onSnapshot(sn => {
      if (sn.metadata && sn.metadata.fromCache) return; const d = sn.exists ? clean(sn.data()) : blank(); remote = canon(d);
      const m = merge(state, d); mode = 'account'; if (canon(m) !== canon(state)) { state = m; local(); } emit(); if (canon(state) !== remote) later();
    }, () => { mode = mode === 'session' ? 'session' : 'local'; emit(); });
  } catch { }
}
export const setDone = (id, v) => update(s => { s.done[id] = { v, t: Date.now() }; });
export const setPlan = (id, v) => update(s => { s.plan[id] = { v, t: Date.now() }; });
export const setQuiz = (id, best, n) => update(s => { if (!s.quiz[id] || s.quiz[id].best < best) s.quiz[id] = { best, n }; });
const rec = (o, k, p) => { const x = o[k] || { n: 0, p: 0, r: [] }; o[k] = { n: x.n + 1, p: x.p + p, r: [...x.r, p].slice(-10) }; };
export const score = (skill, p, areas = []) => update(s => { rec(s.skills, skill, p); areas.forEach(a => rec(s.areas, a, p)); });
export const reset = () => update(s => { Object.assign(s, blank(), { epoch: Date.now() }); });
export const pct = r => r && r.n ? Math.round(100 * r.r.reduce((a, b) => a + b, 0) / r.r.length) : null;
