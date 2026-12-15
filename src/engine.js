// Pure music engine. String index 0 = low E ... 5 = high E.
export const TUNING = [40, 45, 50, 55, 59, 64];
export const STR = ['E', 'A', 'D', 'G', 'B', 'e'];
export const MAXF = 24;
export const IV = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8] };
export const QNAME = { maj: 'major', min: 'minor', dim: 'diminished', aug: 'augmented' };
export const QSUF = { maj: '', min: 'm', dim: '°', aug: '+' };
export const TONES = { maj: ['R', '3', '5'], min: ['R', '♭3', '5'], dim: ['R', '♭3', '♭5'], aug: ['R', '3', '♯5'] };
export const INV = ['Root position', 'First inversion', 'Second inversion'];
export const GROUPS = [
  { id: 0, name: 'E-A-D', long: 'strings 6, 5, 4', nums: '6‑5‑4' },
  { id: 1, name: 'A-D-G', long: 'strings 5, 4, 3', nums: '5‑4‑3' },
  { id: 2, name: 'D-G-B', long: 'strings 4, 3, 2', nums: '4‑3‑2' },
  { id: 3, name: 'G-B-E', long: 'strings 3, 2, 1', nums: '3‑2‑1' },
];
const LET = 'CDEFGAB', LPC = [0, 2, 4, 5, 7, 9, 11];
export const mod = (a, n) => ((a % n) + n) % n;
const accOf = (pc, l) => { const d = mod(pc - LPC[l] + 6, 12) - 6; return d; };
const accStr = a => a > 0 ? (a === 2 ? '𝄪' : '♯'.repeat(a)) : (a === -2 ? '♭♭' : '♭'.repeat(-a));
export const spell = (pc, l) => LET[l] + accStr(accOf(pc, l));
export const parseNote = n => {
  const l = LET.indexOf(n[0].toUpperCase()); let a = 0;
  for (const c of n.slice(1)) a += (c === '#' || c === '♯') ? 1 : (c === 'b' || c === '♭') ? -1 : 0;
  return { l, pc: mod(LPC[l] + a, 12) };
};
const bestLetter = (pc, iv, steps) => {
  let best = null;
  for (let l = 0; l < 7; l++) {
    if (Math.abs(accOf(pc, l)) > 1) continue;
    if (Math.abs(accOf(pc, l)) === 1 && [0, 2, 4, 5, 7, 9, 11].includes(pc)) continue;
    const accs = iv.map((s, i) => accOf(mod(pc + s, 12), (l + steps[i]) % 7));
    let cost = accs.reduce((t, a) => t + (Math.abs(a) > 1 ? 3 : Math.abs(a)), 0);
    if (pc === 6 && accOf(pc, l) < 0) cost += .1; if (pc === 3 && accOf(pc, l) > 0) cost += .1;
    if (!best || cost < best.cost) best = { l, cost };
  }
  return best.l;
};
export function chord(root, q = 'maj') { // root: pc number or name
  let pc, l;
  if (typeof root === 'number') { pc = mod(root, 12); l = bestLetter(pc, IV[q], [0, 2, 4]); }
  else ({ pc, l } = parseNote(root));
  const names = IV[q].map((s, i) => spell(mod(pc + s, 12), (l + 2 * i) % 7));
  return { pc, q, names, pcs: IV[q].map(s => mod(pc + s, 12)), name: names[0] + QSUF[q], full: names[0] + ' ' + QNAME[q] };
}
export const ch = s => { // "C", "Am", "B°", "Cdim", "C+"
  const m = s.match(/^([A-G][#b♯♭]?)(m|°|dim|\+|aug)?$/); const q = !m[2] ? 'maj' : m[2] === 'm' ? 'min' : (m[2] === '°' || m[2] === 'dim') ? 'dim' : 'aug';
  return chord(m[1], q);
};
export const midi = (s, f) => TUNING[s] + f;
export const hz = m => 440 * 2 ** ((m - 69) / 12);
// Turn raw positions [{s,f}] into an analysed voicing, or null when it is not a triad of chord c.
export function analyse(c, pos) {
  const notes = pos.map(({ s, f }) => ({ s, f, m: midi(s, f), tone: c.pcs.indexOf(midi(s, f) % 12) }));
  if (notes.length !== 3 || notes.some(n => n.tone < 0) || new Set(notes.map(n => n.tone)).size !== 3 || new Set(notes.map(n => n.s)).size !== 3) return null;
  notes.sort((a, b) => a.s - b.s);
  const byPitch = [...notes].sort((a, b) => a.m - b.m);
  const fr = notes.map(n => n.f).filter(f => f > 0);
  const span = fr.length ? Math.max(...fr) - Math.min(...fr) : 0;
  return {
    c, notes, inv: byPitch[0].tone, close: byPitch[2].m - byPitch[0].m < 12, width: byPitch[2].m - byPitch[0].m, span, frets: notes.map(n => n.f), open: notes.some(n => n.f === 0),
    lo: Math.min(...notes.map(n => n.f)), hi: Math.max(...notes.map(n => n.f)),
    id: notes.map(n => n.s + ':' + n.f).join('|'), group: notes[2].s - notes[0].s === 2 ? notes[0].s : -1
  };
}
const cache = {};
export function voicings(c, group) { // all close-position voicings on an adjacent string group, frets 0-24
  const k = c.names[0] + c.q + group; if (cache[k]) return cache[k];
  const out = [];
  for (let f = 0; f <= MAXF; f++) {
    const p0 = midi(group, f), t = c.pcs.indexOf(p0 % 12); if (t < 0) continue;
    const p1 = p0 + mod(c.pcs[(t + 1) % 3] - c.pcs[t], 12), p2 = p1 + mod(c.pcs[(t + 2) % 3] - c.pcs[(t + 1) % 3], 12);
    const f1 = p1 - TUNING[group + 1], f2 = p2 - TUNING[group + 2];
    if (f1 < 0 || f2 < 0 || f1 > MAXF || f2 > MAXF) continue;
    const v = analyse(c, [{ s: group, f }, { s: group + 1, f: f1 }, { s: group + 2, f: f2 }]);
    if (v) out.push(v);
  }
  return cache[k] = out;
}
export const allVoicings = c => [0, 1, 2, 3].flatMap(g => voicings(c, g));
export const inRange = (v, lo, hi) => v.lo >= lo && v.hi <= hi;
// Voicing by inversion nearest a fret. Default: lowest position without open strings where possible.
export function pick(c, group, inv, near) {
  const vs = voicings(c, group).filter(v => v.inv === inv);
  if (near == null) return vs.find(v => !v.open && v.hi <= 15) || vs[0];
  const mid = v => (v.lo + v.hi) / 2;
  return vs.reduce((a, b) => Math.abs(mid(b) - near) < Math.abs(mid(a) - near) ? b : a);
}
export const byFrets = (c, group, frets) => analyse(c, frets.map((f, i) => ({ s: group + i, f })));
// Voice movement, low voice to high voice
export const moves = (a, b) => a.notes.map((n, i) => b.notes[i].m - n.m);
export const dist = (a, b) => moves(a, b).reduce((t, d) => t + Math.abs(d), 0);
export const shared = (a, b) => a.pcs.filter(p => b.pcs.includes(p));
const regCost = (v, lo, hi) => v.notes.reduce((t, n) => t + (n.f < lo ? lo - n.f : n.f > hi ? n.f - hi : 0), 0) * 3;
// Viterbi search across the whole progression
export function lead(chords, { group = 3, lo = 0, hi = 12, start = null, fixed = false, locks = {} } = {}) {
  if (!chords.length) return [];
  const cand = chords.map((c, i) => {
    let vs = voicings(c, group); const want = locks[i] != null ? locks[i] : fixed ? (start ?? 0) : i === 0 ? start : null;
    if (want != null) vs = vs.filter(v => v.inv === want); return vs;
  });
  let layer = cand[0].map(v => ({ v, cost: regCost(v, lo, hi) + v.lo * .001, prev: null }));
  for (let i = 1; i < cand.length; i++) layer = cand[i].map(v => {
    let best = null;
    for (const p of layer) { const mv = moves(p.v, v).map(Math.abs); const cost = p.cost + mv[0] + mv[1] + mv[2] + Math.max(...mv) * .05; if (!best || cost < best.cost) best = { cost, prev: p }; }
    return { v, cost: best.cost + regCost(v, lo, hi), prev: best.prev };
  });
  let n = layer.reduce((a, b) => b.cost < a.cost ? b : a); const out = [];
  while (n) { out.unshift(n.v); n = n.prev; } return out;
}
export const total = vs => vs.slice(1).reduce((t, v, i) => t + dist(vs[i], v), 0);
// Keys
export const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };
export const DIAT = { maj: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'], min: ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'] };
export const ROMAN = { maj: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], min: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] };
export function keyOf(pc, mode) {
  const l = bestLetter(pc, SCALE[mode], [0, 1, 2, 3, 4, 5, 6]);
  const notes = SCALE[mode].map((s, i) => spell(mod(pc + s, 12), (l + i) % 7));
  return { pc, mode, notes, pcs: SCALE[mode].map(s => mod(pc + s, 12)), name: notes[0] + (mode === 'maj' ? ' major' : ' minor'), chords: notes.map((n, i) => chord(n, DIAT[mode][i])) };
}
export const PENTA = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
// CAGED forms, written as the open chord they come from; null = muted
export const CAGED = {
  C: { pc: 0, maj: [null, 3, 2, 0, 1, 0], min: [null, 3, 1, 0, 1, null] },
  A: { pc: 9, maj: [null, 0, 2, 2, 2, 0], min: [null, 0, 2, 2, 1, 0] },
  G: { pc: 7, maj: [3, 2, 0, 0, 0, 3], min: [3, 1, 0, 0, 3, 3] },
  E: { pc: 4, maj: [0, 2, 2, 1, 0, 0], min: [0, 2, 2, 0, 0, 0] },
  D: { pc: 2, maj: [null, null, 0, 2, 3, 2], min: [null, null, 0, 2, 3, 1] },
};
export function caged(form, c) {
  const F = CAGED[form], sh = mod(c.pc - F.pc, 12);
  const notes = F[c.q].map((f, s) => f == null ? null : { s, f: f + sh, m: midi(s, f + sh), tone: c.pcs.indexOf(midi(s, f + sh) % 12) }).filter(Boolean);
  const inside = [0, 1, 2, 3].map(g => { const p = notes.filter(n => n.s >= g && n.s < g + 3); return p.length === 3 ? analyse(c, p) : null; }).filter(Boolean);
  return { form, shift: sh, notes, inside };
}
export const label = (v, n, mode) => mode === 'note' ? v.c.names[n.tone] : mode === 'fret' ? String(n.f) : TONES[v.c.q][n.tone];
export const fstr = v => v.frets.join('‑');

// Tablature. Bar: {c, ev:[[step, dur, [[stringNumber 1-6, fret]...]]], n: steps}
export const tabOf = (v) => v.notes.map(n => [6 - n.s, n.f]);
export const arp = (v, pat, d = 1) => ({ c: v.c, n: pat.length * d, ev: pat.map((p, i) => [i * d, d, (Array.isArray(p) ? p : [p]).map(k => tabOf(v)[k])]).filter((_, i) => pat[i] !== null) });
export const hold = (v, n = 8) => ({ c: v.c, n, ev: [[0, n, tabOf(v)]] });
export const ascii = bars => [1, 2, 3, 4, 5, 6].map(s => ['e', 'B', 'G', 'D', 'A', 'E'][s - 1] + '|' + bars.map(b => {
  let cells = Array(b.n).fill('---'); b.ev.forEach(([t, , ns]) => ns.forEach(([st, f]) => { if (st === s) cells[t] = String(f).padEnd(3, '-'); })); return '-' + cells.join('');
}).join('|') + '|').join('\n');
