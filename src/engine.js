// Pure music engine. String index 0 = low E ... 5 = high E.
export const TUNING = [40, 45, 50, 55, 59, 64];
export const STR = ['E', 'A', 'D', 'G', 'B', 'e'];
export const MAXF = 24;
// Chord qualities. TRI are three-note chords that have close voicings on adjacent string groups.
export const IV = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 2], madd9: [0, 3, 7, 2], maj7: [0, 4, 7, 11], dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], hdim: [0, 3, 6, 10], dim7: [0, 3, 6, 9], six: [0, 4, 7, 9], min6: [0, 3, 7, 9], sus7: [0, 5, 7, 10] };
export const TRI = ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4'];
export const SEV = ['maj7', 'dom7', 'min7', 'hdim', 'dim7'];
// Letter steps above the root for each chord tone, so every chord is spelled with the right letters.
const STEPS = { maj: [0, 2, 4], min: [0, 2, 4], dim: [0, 2, 4], aug: [0, 2, 4], sus2: [0, 1, 4], sus4: [0, 3, 4], add9: [0, 2, 4, 1], madd9: [0, 2, 4, 1], maj7: [0, 2, 4, 6], dom7: [0, 2, 4, 6], min7: [0, 2, 4, 6], hdim: [0, 2, 4, 6], dim7: [0, 2, 4, 6], six: [0, 2, 4, 5], min6: [0, 2, 4, 5], sus7: [0, 3, 4, 6] };
export const QNAME = { maj: 'major', min: 'minor', dim: 'diminished', aug: 'augmented', sus2: 'suspended second', sus4: 'suspended fourth', add9: 'add nine', madd9: 'minor add nine', maj7: 'major seventh', dom7: 'dominant seventh', min7: 'minor seventh', hdim: 'half-diminished seventh', dim7: 'diminished seventh', six: 'major sixth', min6: 'minor sixth', sus7: 'seventh suspended fourth' };
export const QSUF = { maj: '', min: 'm', dim: '°', aug: '+', sus2: 'sus2', sus4: 'sus4', add9: 'add9', madd9: 'm(add9)', maj7: 'maj7', dom7: '7', min7: 'm7', hdim: 'm7♭5', dim7: '°7', six: '6', min6: 'm6', sus7: '7sus4' };
export const TONES = { maj: ['R', '3', '5'], min: ['R', '♭3', '5'], dim: ['R', '♭3', '♭5'], aug: ['R', '3', '♯5'], sus2: ['R', '2', '5'], sus4: ['R', '4', '5'], add9: ['R', '3', '5', '9'], madd9: ['R', '♭3', '5', '9'], maj7: ['R', '3', '5', '7'], dom7: ['R', '3', '5', '♭7'], min7: ['R', '♭3', '5', '♭7'], hdim: ['R', '♭3', '♭5', '♭7'], dim7: ['R', '♭3', '♭5', '𝄫7'], six: ['R', '3', '5', '6'], min6: ['R', '♭3', '5', '6'], sus7: ['R', '4', '5', '♭7'] };
// Color role of each chord tone: root, third, fifth, or x (any other tone, drawn neutral).
const ROLE = { sus2: ['r', 'x', 'f'], sus4: ['r', 'x', 'f'], sus7: ['r', 'x', 'f', 'x'] };
export const role = (c, t) => t < 0 ? 'p' : (ROLE[c.q] || ['r', 't', 'f', 'x'])[t];
export const INV = ['Root position', 'First inversion', 'Second inversion'];
export const INV4 = [...INV, 'Third inversion'];
export const invName = v => v.c.pcs.length === 4 && v.notes.length === 4 ? INV4[v.inv] : v.notes.length === 3 && v.c.pcs.length === 3 ? INV[v.inv] : (v.inv === 0 ? 'Root' : TONES[v.c.q][v.inv]) + ' in the bass';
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
  if (typeof root === 'number') { pc = mod(root, 12); l = bestLetter(pc, IV[q], STEPS[q]); }
  else ({ pc, l } = parseNote(root));
  const names = IV[q].map((s, i) => spell(mod(pc + s, 12), (l + STEPS[q][i]) % 7));
  return { pc, q, names, pcs: IV[q].map(s => mod(pc + s, 12)), name: names[0] + QSUF[q], full: names[0] + ' ' + QNAME[q] };
}
const SUF = { '': 'maj', m: 'min', '°': 'dim', dim: 'dim', '+': 'aug', aug: 'aug', sus2: 'sus2', sus4: 'sus4', sus: 'sus4', add9: 'add9', 'm(add9)': 'madd9', madd9: 'madd9', maj7: 'maj7', 7: 'dom7', m7: 'min7', 'm7♭5': 'hdim', m7b5: 'hdim', 'ø': 'hdim', '°7': 'dim7', dim7: 'dim7', 6: 'six', m6: 'min6', '7sus4': 'sus7' };
export const ch = s => { // "C", "Am", "B°", "Cdim", "C+", "Gsus4", "Dm7", "Bm7b5", "C°7"
  const m = s.match(/^([A-G](?:bb|♭♭|[#b♯♭])?)(.*)$/); if (!m || !(m[2] in SUF)) throw Error('unknown chord ' + s);
  return chord(m[1], SUF[m[2]]);
};
export const noteName = (pc, l) => spell(mod(pc, 12), l);
export const midi = (s, f) => TUNING[s] + f;
export const hz = m => 440 * 2 ** ((m - 69) / 12);
// Turn raw positions [{s,f}] into an analysed voicing, or null when it is not a voicing of chord c:
// every note in the chord, one per string, each chord tone once. partial: a subset of the tones is enough.
export function analyse(c, pos, { partial = false } = {}) {
  const notes = pos.map(({ s, f }) => ({ s, f, m: midi(s, f), tone: c.pcs.indexOf(midi(s, f) % 12) })), k = notes.length;
  if (k < 2 || notes.some(n => n.tone < 0 || n.f < 0 || n.f > MAXF) || new Set(notes.map(n => n.tone)).size !== k || new Set(notes.map(n => n.s)).size !== k) return null;
  if (!partial && k !== c.pcs.length) return null;
  notes.sort((a, b) => a.s - b.s);
  const byPitch = [...notes].sort((a, b) => a.m - b.m), top = byPitch[k - 1].m, bot = byPitch[0].m;
  const fr = notes.map(n => n.f).filter(f => f > 0);
  const span = fr.length ? Math.max(...fr) - Math.min(...fr) : 0;
  return {
    c, notes, inv: byPitch[0].tone, close: top - bot < 12, width: top - bot, span, frets: notes.map(n => n.f), open: notes.some(n => n.f === 0),
    lo: Math.min(...notes.map(n => n.f)), hi: Math.max(...notes.map(n => n.f)), set: notes.map(n => n.s),
    id: notes.map(n => n.s + ':' + n.f).join('|'), group: k === 3 && notes[2].s - notes[0].s === 2 ? notes[0].s : -1
  };
}
// Stack chord tones in the given order, one per string, each the next pitch up. One result per playable start fret.
export function stack(c, strings, order, maxSpan = 4) {
  const out = [];
  for (let f = 0; f <= MAXF; f++) {
    let m = midi(strings[0], f); if (mod(m, 12) !== c.pcs[order[0]]) continue;
    const pos = [{ s: strings[0], f }]; let ok = true;
    for (let i = 1; i < order.length; i++) { m = m + 1 + mod(c.pcs[order[i]] - m - 1, 12); const fr = m - TUNING[strings[i]]; if (fr < 0 || fr > MAXF) { ok = false; break; } pos.push({ s: strings[i], f: fr }); }
    const v = ok && analyse(c, pos, { partial: true }); if (v && v.span <= maxSpan) out.push(v);
  }
  return out;
}
// Four-note voicings. Drop 2 lives on four adjacent strings; drop 3 skips one string above the bass.
export const SETS = { drop2: [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5]], drop3: [[0, 2, 3, 4], [1, 3, 4, 5]] };
export const setName = st => st.map(s => 6 - s).join('‑');
const dropOrder = (kind, t) => (kind === 'drop2' ? [t + 2, t, t + 1, t + 3] : [t + 1, t, t + 2, t + 3]).map(x => x % 4);
const dcache = {};
export function drops(c, kind, set) {
  const k = c.names[0] + c.q + kind + set; if (dcache[k]) return dcache[k];
  return dcache[k] = [0, 1, 2, 3].flatMap(t => stack(c, SETS[kind][set], dropOrder(kind, t), 4)).sort((a, b) => a.lo - b.lo || a.hi - b.hi);
}
export const pickDrop = (c, kind, set, inv, near) => { const vs = drops(c, kind, set).filter(v => v.inv === inv); if (near == null) return vs.find(v => !v.open && v.hi <= 15) || vs[0]; const mid = v => (v.lo + v.hi) / 2; return vs.reduce((a, b) => Math.abs(mid(b) - near) < Math.abs(mid(a) - near) ? b : a); };
// Shell voicings: root, third and seventh with the root lowest. Root on string 6 or 5, never more than four frets wide.
export const SHELL_SETS = [[0, 1, 2], [0, 2, 3], [1, 2, 3], [1, 3, 4]];
export function shells(c) { return SHELL_SETS.flatMap(st => [[0, 1, 3], [0, 3, 1]].flatMap(o => stack(c, st, o, 4))).sort((a, b) => a.set[0] - b.set[0] || a.lo - b.lo); }
// Any set of notes as a drawable shape. Doubled tones are fine; notes outside the chord get tone -1.
export function grip(c, pos) {
  const notes = pos.map(({ s, f }) => ({ s, f, m: midi(s, f), tone: c.pcs.indexOf(midi(s, f) % 12) })).sort((a, b) => a.s - b.s), byP = [...notes].sort((a, b) => a.m - b.m), fr = notes.map(n => n.f).filter(f => f > 0);
  return { c, notes, inv: byP[0].tone, frets: notes.map(n => n.f), lo: Math.min(...notes.map(n => n.f)), hi: Math.max(...notes.map(n => n.f)), span: fr.length ? Math.max(...fr) - Math.min(...fr) : 0, open: notes.some(n => n.f === 0), set: notes.map(n => n.s), id: notes.map(n => n.s + ':' + n.f).join('|'), group: -1, close: false };
}
export const atFrets = (c, strings, frets, partial = false) => analyse(c, frets.map((f, i) => ({ s: strings[i], f })).filter(p => p.f != null), { partial });
const cache = {};
export function voicings(c, group) { // all close-position voicings on an adjacent string group, frets 0-24
  const k = c.names[0] + c.q + group; if (cache[k]) return cache[k]; if (c.pcs.length !== 3) return [];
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
// Viterbi search across the whole progression. cand: one list of same-sized voicings per chord.
export function path(cand, { lo = 0, hi = 12 } = {}) {
  if (!cand.length || cand.some(x => !x.length)) return [];
  let layer = cand[0].map(v => ({ v, cost: regCost(v, lo, hi) + v.lo * .001, prev: null }));
  for (let i = 1; i < cand.length; i++) layer = cand[i].map(v => {
    let best = null;
    for (const p of layer) { if (p.v.notes.length !== v.notes.length) continue; const mv = moves(p.v, v).map(Math.abs); const cost = p.cost + mv.reduce((t, x) => t + x, 0) + Math.max(...mv) * .05; if (!best || cost < best.cost) best = { cost, prev: p }; }
    return best ? { v, cost: best.cost + regCost(v, lo, hi), prev: best.prev } : null;
  }).filter(Boolean);
  if (!layer.length) return [];
  let n = layer.reduce((a, b) => b.cost < a.cost ? b : a); const out = [];
  while (n) { out.unshift(n.v); n = n.prev; } return out;
}
export function lead(chords, { group = 3, lo = 0, hi = 12, start = null, fixed = false, locks = {} } = {}) {
  if (!chords.length) return [];
  const cand = chords.map((c, i) => {
    let vs = voicings(c, group); const want = locks[i] != null ? locks[i] : fixed ? (start ?? 0) : i === 0 ? start : null;
    if (want != null) vs = vs.filter(v => v.inv === want); return vs;
  });
  return path(cand, { lo, hi });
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
// Frets from the lowest string to the highest, with x for a skipped string inside the shape.
export const fstr = v => { const a = v.notes[0].s, b = v.notes[v.notes.length - 1].s, out = []; for (let s = a; s <= b; s++) { const n = v.notes.find(x => x.s === s); out.push(n ? n.f : 'x'); } return out.join('‑'); };

// Scales and modes. Letters climb one step per degree, so every scale is spelled with seven letters.
export const MODES = { ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10] };
export const DEG = ['1', '2', '3', '4', '5', '6', '7'];
const DEGN = s => ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][s];
// Quality of a three-note stack from its two intervals.
export const qualOf = (a, b) => Object.keys(IV).find(q => IV[q].length === 3 && IV[q][1] === a && IV[q][2] === b);
export function scaleOf(pc, ivs, root) {
  const l = root != null ? parseNote(root).l : bestLetter(pc, ivs, [0, 1, 2, 3, 4, 5, 6]);
  const notes = ivs.map((s, i) => spell(mod(pc + s, 12), (l + i) % 7)), pcs = ivs.map(s => mod(pc + s, 12));
  const chords = ivs.map((_, i) => { const a = mod(ivs[(i + 2) % 7] - ivs[i], 12), b = mod(ivs[(i + 4) % 7] - ivs[i], 12); return chord(notes[i], qualOf(a, b)); });
  const sevenths = ivs.map((_, i) => { const t = [2, 4, 6].map(k => mod(ivs[(i + k) % 7] - ivs[i], 12)).join(','); const q = SEV.find(x => IV[x].slice(1).join(',') === t); return chord(notes[i], q); });
  return { pc, ivs, notes, pcs, degs: ivs.map(DEGN), chords, sevenths };
}
export const modeOf = (pc, name, root) => ({ ...scaleOf(pc, MODES[name], root), mode: name });
export const SEVROMAN = { maj: ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'], min: ['i7', 'iiø7', '♭IIImaj7', 'iv7', 'v7', '♭VImaj7', '♭VII7'] };

// Fretboard notes
export const NAT = [0, 2, 4, 5, 7, 9, 11];
export const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
export const pcName = (pc, flat = false) => (flat ? FLATS : SHARPS)[mod(pc, 12)];
export const fretsOf = (s, pc, to = 12) => { const out = []; for (let f = 0; f <= to; f++) if (mod(midi(s, f), 12) === mod(pc, 12)) out.push(f); return out; };
// Octave partner of a note, one shape up: two strings higher, two frets up (three across the B string).
export function octaveUp(s, f) { if (s > 3) return null; const t = s + 2, fr = midi(s, f) + 12 - TUNING[t]; return fr >= 0 && fr <= MAXF ? { s: t, f: fr } : null; }

// Pentatonic boxes: two notes per string, each box starting on a different scale tone on the low E string.
// minor: box 1 starts on the minor root. major: box 1 starts on the major root. Same five shapes either way.
export const PENTA_IV = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
export function pentaBoxes(pc, q) {
  const ivs = PENTA_IV[q], pcs = ivs.map(s => mod(pc + s, 12));
  return ivs.map((_, k) => {
    let f0 = mod(pcs[k] - TUNING[0], 12), notes;
    for (let tries = 0; tries < 2; tries++) {
      notes = []; let m = midi(0, f0), i = k;
      for (let j = 0; j < 12; j++) { const s = Math.floor(j / 2); notes.push({ s, f: m - TUNING[s], m, deg: i }); i = (i + 1) % 5; m += mod(pcs[i] - m, 12) || 12; }
      if (notes.every(n => n.f >= 0)) break; f0 += 12;
    }
    return box(notes, ivs, k + 1);
  });
}
const box = (notes, ivs, n) => { const fr = notes.map(n => n.f); return { n, notes: notes.map(x => ({ ...x, iv: ivs[x.deg] })), lo: Math.min(...fr), hi: Math.max(...fr) }; };
// Seven-note scale in five positions: the matching pentatonic box plus the two missing notes, each placed on
// the string of its lower neighbor when that stays inside the box, otherwise on the next string up.
export function scalePositions(pc, q) {
  const full = q === 'maj' ? MODES.ionian : MODES.aeolian, pcs = full.map(s => mod(pc + s, 12));
  return pentaBoxes(pc, q).map(b => {
    const out = []; const ns = b.notes;
    for (let j = 0; j < ns.length; j++) {
      out.push({ s: ns[j].s, f: ns[j].f, m: ns[j].m, iv: ns[j].iv });
      const nx = ns[j + 1]; if (!nx) break;
      for (let m = ns[j].m + 1; m < nx.m; m++) if (pcs.includes(mod(m, 12))) {
        const lowF = m - TUNING[ns[j].s], upF = m - TUNING[nx.s];
        const s = lowF <= b.hi ? ns[j].s : upF >= Math.max(0, b.lo - 1) ? nx.s : ns[j].s;
        out.push({ s, f: m - TUNING[s], m, iv: full[pcs.indexOf(mod(m, 12))] });
      }
    }
    const fr = out.map(x => x.f); return { n: b.n, notes: out, lo: Math.min(...fr), hi: Math.max(...fr) };
  });
}
// Three notes per string, starting from each scale degree on the low E string.
export function threeNps(pc, ivs) {
  const pcs = ivs.map(s => mod(pc + s, 12));
  return ivs.map((_, k) => {
    let f0 = mod(pcs[k] - TUNING[0], 12), notes;
    for (let tries = 0; tries < 2; tries++) {
      notes = []; let m = midi(0, f0), i = k;
      for (let j = 0; j < 18; j++) { const s = Math.floor(j / 3); notes.push({ s, f: m - TUNING[s], m, iv: ivs[i] }); i = (i + 1) % 7; m += mod(pcs[i] - m, 12) || 12; }
      if (notes.every(n => n.f >= 0)) break; f0 += 12;
    }
    const fr = notes.map(n => n.f); return { n: k + 1, notes, lo: Math.min(...fr), hi: Math.max(...fr) };
  });
}
// Which CAGED form a set of notes sits around: the form of chord c whose fretted notes all fall inside [lo-1, hi+1].
export function formAround(c, lo, hi) {
  let best = null; const mid = (lo + hi) / 2;
  for (const f of 'CAGED') for (const d of [0, 12, -12]) { const fr = caged(f, c).notes.map(n => n.f + d); if (fr.some(x => x < 0 || x < lo - 1 || x > hi + 1)) continue; const k = Math.abs((Math.min(...fr) + Math.max(...fr)) / 2 - mid); if (!best || k < best.k) best = { f, k }; }
  return best && best.f;
}
// CAGED forms of one chord in the order they appear up the neck, lowest first.
export function cagedChain(c) { return [...'CAGED'].map(f => caged(f, c)).sort((a, b) => a.shift - b.shift); }
// Nearest CAGED form of chord c to a fret window, trying each form an octave up or down too.
// Closest CAGED form to frets lo..hi. Away from the nut, movable forms beat open strings.
export function cagedNear(c, lo, hi) {
  let best = null;
  for (const f of 'CAGED') for (const d of [0, 12, -12]) {
    const k = caged(f, c), notes = k.notes.map(n => ({ ...n, f: n.f + d, m: n.m + d })); if (notes.some(n => n.f < 0 || n.f > MAXF)) continue;
    const fr = notes.map(n => n.f).filter(Boolean), cost = notes.reduce((t, n) => t + (n.f && n.f < lo ? lo - n.f : n.f > hi ? n.f - hi : 0), 0) + (fr.length ? Math.max(...fr) - Math.min(...fr) : 0) * .01 + (lo >= 2 ? notes.filter(n => !n.f).length * .3 : 0);
    if (!best || cost < best.cost) best = { form: f, notes, cost, shift: k.shift + d };
  }
  return best;
}

// Circle of fifths
export const CIRCLE = [...Array(12).keys()].map(i => mod(i * 7, 12));
export const relMinor = k => modeOf(mod(k.pc + 9, 12), 'aeolian', k.notes[5]);
export const sigOf = k => { const s = k.notes.filter(n => /♯|𝄪/.test(n)).length, f = k.notes.filter(n => /♭/.test(n)).length; return { sharps: s, flats: f, text: s ? s + '♯' : f ? f + '♭' : 'none' }; };

// Secondary dominants and borrowed chords
export function secondary(key, deg, seventh = false) { const t = parseNote(key.notes[deg]), root = spell(mod(t.pc + 7, 12), (t.l + 4) % 7); return chord(root, seventh ? 'dom7' : 'maj'); }
export const BORROW = [[2, '♭III'], [3, 'iv'], [5, '♭VI'], [6, '♭VII']];
export const borrowed = pc => { const m = keyOf(pc, 'min'); return BORROW.map(([d, r]) => ({ r, c: m.chords[d] })); };

// Name a triad played over a separate bass note, from the intervals above the bass.
const SLASH = { '0,4,7': '', '0,3,7': 'm', '0,4,7,11': 'maj7', '0,4,7,10': '7', '0,3,7,10': 'm7', '0,3,6,10': 'm7♭5', '0,3,6,9': '°7', '0,4,7,9': '6', '0,3,7,9': 'm6', '0,2,4,7': 'add9', '0,2,3,7': 'm(add9)', '0,5,7,10': '7sus4', '0,2,5,10': '9sus4 (no 5th)', '0,2,7,11': 'maj9 (no 3rd)', '0,2,7,10': '9 (no 3rd)', '0,2,4,7,11': 'maj9', '0,2,4,7,10': '9', '0,2,3,7,10': 'm9', '0,2,4,7,9': '6/9', '0,4,6,11': 'maj7♯11 (no 5th)', '0,4,8,11': 'maj7♯5', '0,2,5,7': 'sus2sus4' };
export function slashName(bass, upper) { // bass: {pc,name}, upper: chord
  const set = [...new Set([0, ...upper.pcs.map(p => mod(p - bass.pc, 12))])].sort((a, b) => a - b).join(',');
  if (upper.pcs.includes(bass.pc)) { const t = upper.pcs.indexOf(bass.pc); return { name: upper.name + '/' + bass.name, read: t === 0 ? 'root position, nothing new' : (t === 1 ? 'first' : 'second') + ' inversion of ' + upper.name }; }
  const b7 = mod(upper.pc - bass.pc, 12) === 2; // bass a whole step below the triad root
  if (b7 && upper.q === 'maj') return { name: upper.name + '/' + bass.name, read: upper.names[0] + '7 with its seventh in the bass' };
  if (b7 && upper.q === 'min') return { name: upper.name + '/' + bass.name, read: upper.names[0] + 'm7 with its seventh in the bass' };
  return SLASH[set] != null ? { name: upper.name + '/' + bass.name, read: bass.name + SLASH[set], ivs: set } : { name: upper.name + '/' + bass.name, read: (/^[AEF]/.test(upper.name) ? 'an ' : 'a ') + upper.name + ' triad over ' + bass.name, ivs: set };
}

// Tablature. Bar: {c, ev:[[step, dur, [[stringNumber 1-6, fret]...]]], n: steps}
export const tabOf = (v) => v.notes.map(n => [6 - n.s, n.f]);
export const arp = (v, pat, d = 1) => ({ c: v.c, n: pat.length * d, ev: pat.map((p, i) => [i * d, d, (Array.isArray(p) ? p : [p]).map(k => tabOf(v)[k])]).filter((_, i) => pat[i] !== null) });
export const hold = (v, n = 8) => ({ c: v.c, n, ev: [[0, n, tabOf(v)]] });
export const ascii = bars => [1, 2, 3, 4, 5, 6].map(s => ['e', 'B', 'G', 'D', 'A', 'E'][s - 1] + '|' + bars.map(b => {
  let cells = Array(b.n).fill('---'); b.ev.forEach(([t, , ns]) => ns.forEach(([st, f]) => { if (st === s) cells[t] = String(f).padEnd(3, '-'); })); return '-' + cells.join('');
}).join('|') + '|').join('\n');
