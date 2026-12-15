import React, { useState, useRef, useEffect } from 'react';
import { ch, chord, pick, voicings, analyse, lead, path, keyOf, ROMAN, SEVROMAN, scaleOf, MODES, modeOf, CIRCLE, sigOf, relMinor, secondary, borrowed, slashName, drops, pickDrop, SETS, setName, shells, stack, grip, fstr, midi, mod, INV, INV4, GROUPS, TONES, QNAME, SEV, IV, role, invName, fretsOf, total, moves, parseNote, spell } from './engine.js';
import { Board, Box, Row, Seg, Roots, Sel, Modes, Key, Voices, MoveList, Detail, TC, say } from './ui.jsx';
import { playVoicing, playSeq, stop, audioOK } from './audio.js';
import { ivKind } from './w-neck.jsx';
const near = (c, g = 3, mid = 7) => { const vs = voicings(c, g).filter(v => !v.open && v.hi <= 15); return vs.reduce((a, b) => Math.abs((b.lo + b.hi) / 2 - mid) < Math.abs((a.lo + a.hi) / 2 - mid) ? b : a); };
const useLive = () => { const r = useRef(true); useEffect(() => { r.current = true; return () => { r.current = false; stop(); }; }, []); return r; };
function Player({ vs, label = 'Play', gap = 1.15, onStep }) {
  const [on, setOn] = useState(false), live = useLive();
  if (!audioOK) return null;
  return <button type="button" className="pri" onClick={() => { if (on) { stop(); return; } setOn(true); playSeq(vs, { gap, onStep: i => live.current && onStep && onStep(i), onEnd: () => live.current && setOn(false) }); }}>{on ? 'Stop' : label}</button>;
}
const SEVQ = [['maj7', 'maj7'], ['dom7', '7'], ['min7', 'm7'], ['hdim', 'm7♭5'], ['dim7', '°7']];

// Circle of fifths
const ORDER = { s: 'FCGDAEB', f: 'BEADGCF' };
export function Circle() {
  const [i, setI] = useState(0), pc = CIRCLE[i], k = keyOf(pc, 'maj'), rm = relMinor(k), sig = sigOf(k), ord = sig.sharps ? ORDER.s : ORDER.f, acc = k.notes.filter(n => /♯|♭/.test(n)).sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0]));
  const wedge = (j, r1, r2) => { const a0 = (j * 30 - 105) * Math.PI / 180, a1 = (j * 30 - 75) * Math.PI / 180, P = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; return `M${P(r2, a0)} A${r2} ${r2} 0 0 1 ${P(r2, a1)} L${P(r1, a1)} A${r1} ${r1} 0 0 0 ${P(r1, a0)} Z`; };
  const at = (j, r) => { const a = (j * 30 - 90) * Math.PI / 180; return { x: r * Math.cos(a), y: r * Math.sin(a) }; };
  const lab = p => { const x = keyOf(p, 'maj'); return p === 6 ? 'F♯/G♭' : x.notes[0]; }, mlab = p => { const x = relMinor(keyOf(p, 'maj')); return p === 6 ? 'D♯m/E♭m' : x.notes[0] + 'm'; };
  const nb = j => j === mod(i - 1, 12) || j === mod(i + 1, 12);
  return <section className="tool"><h4>Circle of fifths</h4><div className="circle"><svg viewBox="-112 -112 224 224" role="group" aria-label="Circle of fifths. Choose a key.">
    {CIRCLE.map((p, j) => { const a = at(j, 84), b = at(j, 66), m = at(j, 46), s = sigOf(keyOf(p, 'maj')); return <g key={j} className={'seg2' + (j === i ? ' on' : nb(j) ? ' nb' : '')} role="button" tabIndex={0} aria-pressed={j === i} aria-label={`${say(lab(p))} major, relative minor ${say(mlab(p))}, ${s.text === 'none' ? 'no sharps or flats' : s.text.replace('♯', ' sharps').replace('♭', ' flats')}`} onClick={() => setI(j)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(j); } if (e.key === 'ArrowRight') setI(mod(i + 1, 12)); if (e.key === 'ArrowLeft') setI(mod(i - 1, 12)); }}>
      <path d={wedge(j, 34, 104)} /><text x={a.x} y={a.y + 5}>{lab(p)}</text><text className="sg" x={b.x} y={b.y + 4}>{s.text === 'none' ? '' : s.text}</text><text className="mi" x={m.x} y={m.y + 4}>{mlab(p)}</text></g>; })}
    <circle r="34" fill="none" stroke="var(--line)" /><text x="0" y="5" textAnchor="middle" style={{ fontSize: 13, fill: 'var(--mut)' }}>{sig.text === 'none' ? 'no ♯ or ♭' : sig.text}</text></svg>
    <div><h4>{k.name}</h4><dl><dt>Key signature</dt><dd>{acc.length ? acc.join(' ') : 'No sharps or flats'}</dd><dt>Relative minor</dt><dd>{rm.notes[0]} minor, same notes, starting on the sixth</dd><dt>Notes</dt><dd>{k.notes.join(' ')}</dd><dt>Neighbors</dt><dd>{lab(CIRCLE[mod(i - 1, 12)])} (IV) to the left, {lab(CIRCLE[mod(i + 1, 12)])} (V) to the right. Each differs from {k.notes[0]} by one note.</dd></dl>
      <div className="degrees">{k.chords.map((c, d) => <button type="button" key={d} onClick={() => playVoicing(near(c))}><span>{ROMAN.maj[d]}</span><b>{c.name}</b></button>)}</div>
      <p className="sub">Tap a chord to hear it. I, IV and V sit side by side on the outer ring. ii, iii and vi sit side by side on the inner ring.</p></div></div></section>;
}

// Move the third: major, sus2, sus4 from the same grip
export function SusFlip({ start = 2 }) {
  const [r, setR] = useState(start), [g, setG] = useState(3), M = chord(r, 'maj');
  return <section className="tool"><h4>Suspend the third</h4><div className="ctls"><Roots value={r} onChange={setR} /><Seg label="Strings" value={g} onChange={setG} options={GROUPS.map(x => [x.id, x.nums])} /></div>
    {[0, 1, 2].map(i => { let a = pick(M, g, i); const t0 = a.notes.find(n => n.tone === 1); if (t0.f < 2) a = pick(M, g, i, a.lo + 12); const t = a.notes.find(n => n.tone === 1);
      const mv = (q, d) => analyse(chord(M.names[0], q), a.notes.map(n => ({ s: n.s, f: n === t ? n.f + d : n.f })));
      const s2 = mv('sus2', -2), s4 = mv('sus4', 1);
      return <div key={i}><h5>{INV[i]}</h5><Row><Box v={s2} ghost={t} cap={<><b>{s2.c.name}</b> third down 2 frets</>} /><Box v={a} cap={<><b>{M.name}</b> the triad</>} /><Box v={s4} ghost={t} cap={<><b>{s4.c.name}</b> third up 1 fret</>} /></Row></div>; })}
    <Key other="2 or 4, replacing the third" /><p>Root and fifth never move. Only the gold note leaves, which is why a suspended chord sounds open and unresolved: there is no third to say major or minor.</p></section>;
}

// Five seventh chords from four triads
export function SevenStack() {
  const [r, setR] = useState(0), [set, setSet] = useState(2), base = pickDrop(chord(r, 'maj7'), 'drop2', set, 0), mid = (base.lo + base.hi) / 2;
  return <section className="tool"><h4>Five seventh chords, one root</h4><div className="ctls"><Roots value={r} onChange={setR} /><Seg label="Strings" value={set} onChange={setSet} options={SETS.drop2.map((s, j) => [j, setName(s)])} /></div>
    <table><thead><tr><th>Chord</th><th>Triad</th><th>Plus</th><th>Spelling</th></tr></thead><tbody>{SEVQ.map(([q, s]) => { const c = chord(r, q), tri = { maj7: 'major', dom7: 'major', min7: 'minor', hdim: 'diminished', dim7: 'diminished' }[q]; return <tr key={q}><td><b>{c.name}</b></td><td>{tri}</td><td>{TONES[q][3]}</td><td>{c.names.join(' ')}</td></tr>; })}</tbody></table>
    <Row>{SEVQ.map(([q]) => { const v = pickDrop(chord(r, q), 'drop2', set, 0, mid); return <Box key={q} v={v} cap={<b>{v.c.name}</b>} />; })}</Row>
    <Key other="Seventh" /><p>All five in drop 2 root position on strings {setName(SETS.drop2[set])}. Compare neighbors: one or two fingers change each time.</p></section>;
}

// Drop 2 and drop 3 explorer
export function DropMap({ kind: k0 = 'drop2' }) {
  const [r, setR] = useState(0), [q, setQ] = useState('maj7'), [kind, setKind] = useState(k0), [set, setSet] = useState(k0 === 'drop2' ? 2 : 0), [inv, setInv] = useState(-1), [s, setS] = useState(null), [m, setM] = useState('int');
  const c = chord(r, q), st = Math.min(set, SETS[kind].length - 1), vs = drops(c, kind, st).filter(v => v.hi <= 17 && (inv < 0 || v.inv === inv)), v = vs.find(x => x.id === s) || vs.find(x => !x.open) || vs[0];
  return <section className="tool"><h4>{kind === 'drop2' ? 'Drop 2' : 'Drop 3'} voicings of {c.full}</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} /><Seg label="Quality" value={q} onChange={setQ} options={SEVQ} /><Seg label="Voicing" value={kind} onChange={x => { setKind(x); setSet(0); setS(null); }} options={[['drop2', 'Drop 2'], ['drop3', 'Drop 3']]} /><Seg label="Strings" value={st} onChange={x => { setSet(x); setS(null); }} options={SETS[kind].map((x, j) => [j, setName(x)])} /><Seg label="Inversion" value={inv} onChange={setInv} options={[[-1, 'All'], [0, 'Root'], [1, '3rd'], [2, '5th'], [3, '7th']]} /><Modes value={m} onChange={setM} /></div>
    {v ? <><Board shapes={vs} sel={v.id} onSel={x => setS(x.id)} to={17} mode={m} strings={SETS[kind][st]} /><Key other="Seventh" /><div className="chips">{vs.map(x => <button type="button" key={x.id} aria-pressed={x.id === v.id} onClick={() => { setS(x.id); playVoicing(x); }}>{INV4[x.inv].replace(' inversion', '').replace(' position', '')} <b>{fstr(x)}</b></button>)}</div><Detail v={v} mode={m} /></> : <p>No shape fits this filter below fret 17.</p>}</section>;
}

// Shells and guide tones through a progression
const SHELLP = [['ii V I in C', ['Dm7', 'G7', 'Cmaj7']], ['ii V i in A minor', ['Bm7b5', 'E7', 'Am7']], ['I vi ii V in F', ['Fmaj7', 'Dm7', 'Gm7', 'C7']], ['Blues in A', ['A7', 'D7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7']], ['Blues in G', ['G7', 'C7', 'G7', 'G7', 'C7', 'C7', 'G7', 'G7', 'D7', 'C7', 'G7', 'D7']]];
export function ShellLab({ guide = false }) {
  const [p, setP] = useState(0), [lo, setLo] = useState(guide ? 5 : 3), [cur, setCur] = useState(0), cs = SHELLP[p][1].map(ch);
  const cand = c => guide ? [[2, 3], [3, 4]].flatMap(st => [[1, 3], [3, 1]].flatMap(o => stack(c, st, o, 4))).filter(v => v.hi <= 15) : shells(c).filter(v => v.hi <= 15);
  const vs = path(cs.map(cand), { lo, hi: lo + 5 }), i = Math.min(cur, vs.length - 1);
  return <section className="tool"><h4>{guide ? 'Guide-tone lines' : 'Shell voicings'}: {SHELLP[p][0]}</h4><div className="ctls"><Seg label="Progression" value={p} onChange={x => { setP(x); setCur(0); }} options={SHELLP.map(([t], j) => [j, t])} /><Sel label="Region" value={lo} onChange={setLo} options={[1, 3, 5, 7, 9].map(f => [f, `Frets ${f} to ${f + 5}`])} /></div>
    <div className="chords">{vs.map((v, j) => <div key={j} className={j === i ? 'on' : ''}><Box v={v} sel={j === i} onClick={() => { setCur(j); playVoicing(v); }} cap={<b>{v.c.name}</b>} sub={guide ? `${TONES[v.c.q][v.notes[0].tone]} below ${TONES[v.c.q][v.notes[1].tone]}` : 'root on ' + (6 - v.notes[0].s)} /></div>)}</div>
    <div className="bar"><Player vs={vs} label="Play the progression" gap={guide ? 1 : 1.15} onStep={setCur} /><p><b>{total(vs)} semitones</b> of total movement</p></div>
    <Voices vs={vs} title={guide ? 'Third and seventh of every chord' : 'Root, third and seventh of every chord'} /><Key other="Seventh" /></section>;
}

// A triad over a bass note
export function SlashLab({ bass: b0 = 0 }) {
  const [b, setB] = useState(b0), [r, setR] = useState(4), [q, setQ] = useState('min'), up = chord(r, q), bn = chord(b, 'maj').names[0], res = slashName({ pc: b, name: bn }, up);
  let best = null; for (const g of [2, 3]) for (const v of voicings(up, g).filter(v => v.hi <= 15)) for (const s of [0, 1]) { if (s >= g) continue; for (const f of fretsOf(s, b, 15)) { if (midi(s, f) >= Math.min(...v.notes.map(n => n.m))) continue; const fr = [f, ...v.frets].filter(Boolean), cost = (fr.length ? Math.max(...fr) - Math.min(...fr) : 0) + v.lo * .01 + (s === g - 1 ? 0 : .5); if (!best || cost < best.cost) best = { v, s, f, cost }; } }
  const all = best && grip(up, [{ s: best.s, f: best.f }, ...best.v.notes]);
  const TRY = [['Em', 'C'], ['G', 'C'], ['Am', 'C'], ['D', 'C'], ['B♭', 'C'], ['E♭', 'C'], ['G', 'B'], ['C', 'E'], ['D', 'F♯'], ['F', 'G']];
  return <section className="tool"><h4>Triad over a bass note</h4><div className="ctls"><Roots value={b} onChange={setB} label="Bass note" /><Roots value={r} onChange={setR} q={q} label="Triad root" /><Seg label="Triad" value={q} onChange={setQ} options={[['maj', 'Major'], ['min', 'Minor']]} /></div>
    <p className="big">{res.name} <span className="sub">sounds as {res.read}</span></p>
    {best ? <><Board shapes={[best.v]} sel={best.v.id} extra={[{ s: best.s, f: best.f, kind: 'sc', text: bn }]} from={Math.max(0, Math.min(best.f, best.v.lo) - 2)} to={Math.max(best.f, best.v.hi) + 3} mode="int" title={`${up.name} on strings ${GROUPS[best.v.group].nums}, ${bn} on string ${6 - best.s}`} /><div className="bar">{audioOK && <button type="button" className="pri" onClick={() => playVoicing(all)}>Strum</button>}<button type="button" onClick={() => playVoicing(best.v)}>Triad alone</button></div></> : <p>No compact grip fits. Try another pair.</p>}
    <Key other="Bass note, dark gray" /><p className="sub">Try:</p><div className="chips">{TRY.map(([u, bb]) => { const U = ch(u.replace('♭', 'b')), B = parseNote(bb); return <button type="button" key={u + bb} onClick={() => { setB(B.pc); setR(U.pc); setQ(U.q); }}>{u}/{bb} <b>{slashName({ pc: B.pc, name: bb }, U).read}</b></button>; })}</div></section>;
}

// Upper structure: a triad over a dominant seventh shell
export function UpperDom() {
  const [u, setU] = useState('A'), C7 = ch('C7'), sh = shells(C7).find(v => v.set[0] === 0 && v.set[2] === 2 && v.lo >= 6), U = ch(u);
  const tri = voicings(U, 3).filter(v => v.hi <= 15).reduce((a, x) => Math.abs(x.lo - sh.lo) < Math.abs(a.lo - sh.lo) ? x : a);
  const iv = n => ['R', '♭9', '9', '♯9', '3', '11', '♯11', '5', '♭13', '13', '♭7', '7'][mod(midi(n.s, n.f) - C7.pc, 12)];
  const OPTS = [['A', 'C13♭9'], ['D', 'C13♯11'], ['E♭', 'C7♯9'], ['A♭', 'C7♯5♯9']];
  return <section className="tool"><h4>Upper structures over C7</h4><div className="ctls"><Seg label="Triad on top" value={u} onChange={setU} options={OPTS.map(([x, n]) => [x, `${x} gives ${n}`])} /></div>
    <Board shapes={[tri]} sel={tri.id} extra={sh.notes.map(n => ({ s: n.s, f: n.f, kind: 'sc', text: TONES.dom7[n.tone] }))} from={Math.max(0, sh.lo - 2)} to={Math.max(sh.hi, tri.hi) + 2} mode="int" title={`C7 shell ${fstr(sh)} on strings 6‑5‑4, ${U.name} triad on top`} />
    <p>Against C, the {U.name} triad's notes are {tri.notes.map(n => U.names[n.tone] + ' (' + iv(n) + ')').join(', ')}. {audioOK && <button type="button" onClick={() => playVoicing(grip(C7, [...sh.notes, ...tri.notes]))}>Strum it</button>}</p></section>;
}

// Diatonic and borrowed chords in one major key
const BPROG = [['I ♭VII IV I', ['I', '♭VII', 'IV', 'I']], ['I iv I', ['I', 'iv', 'I']], ['I ♭VI ♭VII I', ['I', '♭VI', '♭VII', 'I']], ['I IV iv I', ['I', 'IV', 'iv', 'I']], ['I ♭III IV I', ['I', '♭III', 'IV', 'I']]];
export function BorrowLab() {
  const [k, setK] = useState(0), [p, setP] = useState(0), [cur, setCur] = useState(null), key = keyOf(k, 'maj'), bor = borrowed(k);
  const all = { ...Object.fromEntries(key.chords.map((c, d) => [ROMAN.maj[d], c])), ...Object.fromEntries(bor.map(x => [x.r, x.c])) };
  const cs = BPROG[p][1].map(r => all[r]), vs = lead(cs, { group: 3, lo: 3, hi: 9 }), out = c => c.names.filter((n, j) => !key.pcs.includes(c.pcs[j]));
  return <section className="tool"><h4>Borrowing from {key.notes[0]} minor</h4><div className="ctls"><Roots value={k} onChange={setK} label="Key" /></div>
    <p className="sub">{key.name}</p><div className="degrees">{key.chords.map((c, d) => <button type="button" key={d} aria-pressed={cur === c.name} onClick={() => { setCur(c.name); playVoicing(near(c)); }}><span>{ROMAN.maj[d]}</span><b>{c.name}</b></button>)}</div>
    <p className="sub">Borrowed from {key.notes[0]} minor</p><div className="degrees">{bor.map(x => <button type="button" key={x.r} aria-pressed={cur === x.c.name} onClick={() => { setCur(x.c.name); playVoicing(near(x.c)); }}><span>{x.r}</span><b>{x.c.name}</b><em>new: {out(x.c).join(' ')}</em></button>)}</div>
    <h5>Hear them in a progression</h5><div className="ctls"><Seg label="Progression" value={p} onChange={setP} options={BPROG.map(([t], j) => [j, t])} /></div>
    <div className="chords">{vs.map((v, j) => <div key={j}><Box v={v} cap={<><b>{v.c.name}</b> {BPROG[p][1][j]}</>} /></div>)}</div><div className="bar"><Player vs={vs} label="Play" /></div><MoveList vs={vs} /></section>;
}

// Secondary dominants: V of each diatonic chord
export function SecDomLab() {
  const [k, setK] = useState(0), [d, setD] = useState(1), [sev, setSev] = useState(false), key = keyOf(k, 'maj'), sd = secondary(key, d, sev), tri = secondary(key, d), tg = key.chords[d];
  const vs = lead([key.chords[0], tri, tg], { group: 3, lo: 3, hi: 10 }), lt = tri.names[1];
  return <section className="tool"><h4>Secondary dominants in {key.name}</h4><div className="ctls"><Roots value={k} onChange={setK} label="Key" /><Seg label="Target" value={d} onChange={setD} options={[1, 2, 3, 4, 5].map(x => [x, `${ROMAN.maj[x]} (${key.chords[x].name})`])} /><Seg label="Show" value={sev} onChange={setSev} options={[[false, 'Triad'], [true, 'Seventh chord']]} /></div>
    <p className="big">V/{ROMAN.maj[d]} = {sd.name} <span className="sub">{sd.names.join(' ')}</span></p>
    <p>{sd.name} is the V chord of {tg.name}. {key.pcs.includes(tri.pcs[1]) ? <>As a plain triad it is just {tri.name}, already in the key. The seventh, {secondary(key, d, true).names[3]}, is the note that points it at {tg.name}.</> : <>Its third, {lt}, is not in {key.name}. It sits one semitone below {tg.names[0]} and pulls straight into it.</>}</p>
    <div className="chords">{vs.map((v, j) => <div key={j}><Box v={v} cap={<><b>{v.c.name}</b> {['I', 'V/' + ROMAN.maj[d], ROMAN.maj[d]][j]}</>} /></div>)}</div><div className="bar"><Player vs={vs} label="Play I, V of target, target" /></div><Voices vs={vs} /></section>;
}

// Modes as chord colors
const MODEI = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
export const MODEINFO = {
  ionian: { ch: 11, v: [0, 3, 4, 0], vr: 'I IV V I', t: 'Major. The natural 7 leans up to the root.' },
  dorian: { ch: 9, v: [0, 3], vr: 'i IV', t: 'Minor with a natural 6, which turns IV major. Bright minor.' },
  phrygian: { ch: 1, v: [0, 1], vr: 'i ♭II', t: 'Minor with a ♭2 a semitone above the root. Dark and tense.' },
  lydian: { ch: 6, v: [0, 1], vr: 'I II', t: 'Major with a ♯4, which turns II major. Floating and bright.' },
  mixolydian: { ch: 10, v: [0, 6, 3, 0], vr: 'I ♭VII IV I', t: 'Major with a ♭7. Rock and blues major.' },
  aeolian: { ch: 8, v: [0, 5, 6, 0], vr: 'i ♭VI ♭VII i', t: 'Natural minor. The ♭6 gives it weight.' },
  locrian: { ch: 6, v: [0, 1], vr: 'i° ♭II', t: 'Diminished tonic. Rare as a home base.' },
};
export const mname = m => m[0].toUpperCase() + m.slice(1);
const IVM = (iv, m) => iv === 6 ? (m === 'lydian' ? '♯4' : '♭5') : ['R', '♭2', '2', '♭3', '3', '4', '', '5', '♭6', '6', '♭7', '7'][iv];
export function ModeLab({ start = 'dorian', r: r0 = 2 }) {
  const [r, setR] = useState(r0), [m, setM] = useState(start), [lo, setLo] = useState(null);
  const md = modeOf(r, m), I = MODEINFO[m], idx = MODEI.indexOf(m), parent = md.notes[(7 - idx) % 7];
  const vamp = I.v.map(d => md.chords[d]), vs = lead(vamp, { group: 3, lo: 3, hi: 10 });
  const f0 = fretsOf(0, r, 15).filter(f => f >= 2)[0], a = lo ?? f0 - 1, ex = [];
  for (let s = 0; s < 6; s++) for (let f = a; f <= a + 5; f++) { const iv = mod(midi(s, f) - r, 12), j = md.ivs.indexOf(iv); if (j < 0) continue; ex.push({ s, f, kind: j === 0 ? 'r' : j === 2 ? 't' : j === 4 ? 'f' : iv === I.ch ? 'sel' : 'sc', text: IVM(iv, m) }); }
  return <section className="tool"><h4>{md.notes[0]} {m}</h4><div className="ctls"><Roots value={r} onChange={x => { setR(x); setLo(null); }} label="Root" /><Seg label="Mode" value={m} onChange={setM} options={MODEI.map(x => [x, mname(x)])} /></div>
    <div className="strip">{md.ivs.map((iv, j) => <div key={j} className={(j === 0 ? 'r' : j === 2 ? 't' : j === 4 ? 'f' : '') + (iv === I.ch ? ' ch' : '')}><b>{md.notes[j]}</b><span>{IVM(iv, m)}</span><span>{md.chords[j].name}</span></div>)}</div>
    <p><b>{I.t}</b> The outlined note is the one that sets {m} apart. Same notes as {parent} major, starting on {md.notes[0]}.</p>
    <Board extra={ex} from={Math.max(0, a - 1)} to={a + 6} strings={[0, 1, 2, 3, 4, 5]} region={[a, a + 5]} title={`${md.notes[0]} ${m} around fret ${a}. Light dot: the characteristic note.`} />
    <h5>Signature vamp: {I.vr}</h5><div className="chords">{vs.map((v, j) => <div key={j}><Box v={v} cap={<b>{v.c.name}</b>} /></div>)}</div><div className="bar"><Player vs={[...vs, ...vs]} label="Play the vamp twice" /></div></section>;
}

// Triad pairs
const PAIRS = [['IV and V', [3, 4]], ['ii and iii', [1, 2]], ['I and ii', [0, 1]]];
export function PairLab() {
  const [k, setK] = useState(0), [p, setP] = useState(0), [g, setG] = useState(3), [lo, setLo] = useState(5), key = keyOf(k, 'maj'), [A, B] = PAIRS[p][1].map(d => key.chords[d]);
  const vs = lead([A, B, A, B], { group: g, lo, hi: lo + 5 }), six = [...A.names, ...B.names], miss = key.notes.filter(n => !six.includes(n));
  const ms = [...vs.flatMap(v => [...v.notes].sort((a, b) => a.m - b.m).map(n => n.m))];
  const [on, setOn] = useState(false), live = useLive();
  return <section className="tool"><h4>Triad pair: {A.name} and {B.name}</h4><div className="ctls"><Roots value={k} onChange={setK} label="Key" /><Seg label="Pair" value={p} onChange={setP} options={PAIRS.map(([t], j) => [j, t])} /><Seg label="Strings" value={g} onChange={setG} options={GROUPS.map(x => [x.id, x.nums])} /><Sel label="Region" value={lo} onChange={setLo} options={[0, 2, 3, 5, 7, 9, 10].map(f => [f, `Frets ${f} to ${f + 5}`])} /></div>
    <p>Six notes, no overlap: <b>{six.join(' ')}</b>. The one note of {key.name} left out is <b>{miss.join(' ')}</b>.</p>
    <div className="chords">{vs.slice(0, 2).map((v, j) => <div key={j}><Box v={v} cap={<b>{v.c.name}</b>} /></div>)}</div>
    <Board shapes={vs.slice(0, 2)} to={Math.max(12, ...vs.map(v => v.hi + 1))} mode="note" region={[lo, lo + 5]} strings={[g, g + 1, g + 2]} title={`${A.name} and ${B.name} side by side on strings ${GROUPS[g].nums}`} />
    <div className="bar">{audioOK && <button type="button" className="pri" onClick={() => { if (on) { stop(); return; } setOn(true); playSeq(ms.map(m => ({ notes: [{ m }] })), { gap: .2, onEnd: () => live.current && setOn(false) }); }}>{on ? 'Stop' : 'Play the pair as a line'}</button>}</div></section>;
}
