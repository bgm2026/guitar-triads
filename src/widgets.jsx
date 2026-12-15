import React, { useState, useMemo } from 'react';
import { ch, chord, voicings, allVoicings, pick, analyse, inRange, INV, GROUPS, TONES, QNAME, IV, TUNING, STR, fstr, caged, keyOf, ROMAN, PENTA, SCALE, midi, hz, mod, dist, moves } from './engine.js';
import { Board, Box, Row, Seg, Roots, Sel, Modes, Detail, Play, Voices, Key, TC } from './ui.jsx';
import { playVoicing } from './audio.js';
export const QOPT = [['maj', 'Major'], ['min', 'Minor'], ['dim', 'Diminished'], ['aug', 'Augmented']];
const CHROM = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'];
export const Trio = ({ c, g, mode = 'int', sub }) => <Row>{[0, 1, 2].map(i => <Box key={i} v={pick(c, g, i)} mode={mode} cap={<><b>{c.name}</b> {INV[i]}</>} sub={sub} />)}</Row>;
// Parallel major and minor, with the moved third ghosted
export const Pairs = ({ root, g, mode = 'int' }) => { const M = chord(root, 'maj'), m = chord(root, 'min'); return <div className="pairs">{[0, 1, 2].map(i => { const a = pick(M, g, i), b = pick(m, g, i, (a.lo + a.hi) / 2), t = a.notes.find(n => n.tone === 1); return <div className="pair" key={i}><h4>{INV[i]}</h4><div><Box v={a} mode={mode} cap={<b>{M.name}</b>} /><Box v={b} mode={mode} ghost={t} cap={<b>{m.name}</b>} /></div><p>The third is on string {6 - t.s}. Fret {t.f} drops to {t.f - 1}.</p></div>; })}</div>; };
export function Ladder() {
  const [r, setR] = useState(0), [q, setQ] = useState('maj'); const c = chord(r, q), t = IV[q];
  return <section className="tool"><h4>Build all four qualities</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} /><Seg label="Quality" value={q} onChange={setQ} options={QOPT} /></div>
    <div className="ladder" role="img" aria-label={`${QNAME[q]}: semitones ${t.join(', ')} from the root`}>{CHROM.map((n, i) => { const k = t.indexOf(i); return <div key={i} className={k < 0 ? '' : TC[k]}><b>{k < 0 ? '' : TONES[q][k]}</b><span>{i}</span><em>{k < 0 ? '' : c.names[k]}</em></div>; })}</div>
    <p>{c.full}: {t[1]} semitones from root to third, then {t[2] - t[1]} more to the fifth.</p><Trio c={c} g={3} mode="note" /></section>;
}
// Whole neck for one string group with root picker
export function Neck({ g, qs = ['maj'], start = 0, to = 15, hint }) {
  const [r, setR] = useState(start), [q, setQ] = useState(qs[0]), [m, setM] = useState('int'), [s, setS] = useState(null); const c = chord(r, q), vs = voicings(c, g).filter(v => v.hi <= to), v = vs.find(x => x.id === s) || vs.find(x => !x.open) || vs[0];
  return <section className="tool"><h4>Every {c.full} triad on strings {GROUPS[g].nums}</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} />{qs.length > 1 && <Seg label="Quality" value={q} onChange={setQ} options={QOPT.filter(o => qs.includes(o[0]))} />}<Modes value={m} onChange={setM} /></div>
    <Board shapes={vs} sel={v.id} onSel={x => setS(x.id)} to={to} mode={m} /><div className="chips">{vs.map(x => <button type="button" key={x.id} aria-pressed={x.id === v.id} onClick={() => { setS(x.id); playVoicing(x); }}>{INV[x.inv]} <b>{fstr(x)}</b></button>)}</div>{hint && <p>{hint}</p>}</section>;
}
export function RootHunt({ g }) {
  const c = ch('C'), rows = [0, 1, 2].map(i => pick(c, g, i));
  return <section className="tool"><h4>Where the root hides</h4><Row>{rows.map((v, i) => { const n = v.notes.find(x => x.tone === 0); return <Box key={i} v={v} cap={<><b>{INV[i]}</b> root on the {['lowest', 'highest', 'middle'][i]} string ({6 - n.s})</>} />; })}</Row><p>Learn this as bottom, top, middle. It is true on every string group and for every quality, because each inversion simply rotates the same three notes.</p></section>;
}
// Fret offsets from the lowest string, by group
export function Geometry({ groups }) {
  const [q, setQ] = useState('maj'); const c = chord(0, q);
  return <section className="tool"><h4>Same inversion, different string groups</h4><Seg label="Quality" value={q} onChange={setQ} options={QOPT.slice(0, 2)} />{[0, 1, 2].map(i => <div key={i} className="geo"><h5>{INV[i]}</h5><Row>{groups.map(g => { const v = pick(c, g, i), o = v.frets.map(f => f - v.frets[0]); return <Box key={g} v={v} cap={<><b>{GROUPS[g].nums}</b> offsets {o.map(x => x > 0 ? '+' + x : x < 0 ? '−' + -x : '0').join(', ')}</>} />; })}</Row></div>)}</section>;
}
export function Across() {
  const [r, setR] = useState(0), [q, setQ] = useState('maj'), [view, setV] = useState('h'), [g, setG] = useState(3), [lo, setLo] = useState(3), [s, setS] = useState(null), [m, setM] = useState('int'); const c = chord(r, q);
  const vs = view === 'h' ? voicings(c, g).filter(v => v.hi <= 17) : view === 'v' ? allVoicings(c).filter(v => inRange(v, lo, lo + 5)) : allVoicings(c).filter(v => v.hi <= 17); const v = vs.find(x => x.id === s) || (view === 'a' ? null : vs[0]);
  const near = v && allVoicings(c).filter(x => x.id !== v.id).map(x => ({ x, k: x.notes.filter(n => v.notes.some(o => o.s === n.s && o.f === n.f)).length })).filter(o => o.k === 2).map(o => o.x);
  return <section className="tool"><h4>Navigate one chord</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} /><Seg label="Quality" value={q} onChange={setQ} options={QOPT.slice(0, 2)} /><Seg label="Direction" value={view} onChange={x => { setV(x); setS(null); }} options={[['h', 'Along one string group'], ['v', 'Across in one region'], ['a', 'Whole neck']]} />{view === 'h' && <Seg label="Strings" value={g} onChange={setG} options={GROUPS.map(x => [x.id, x.nums])} />}{view === 'v' && <Sel label="Region" value={lo} onChange={setLo} options={[0, 2, 3, 5, 7, 9, 12].map(f => [f, `Frets ${f} to ${f + 5}`])} />}<Modes value={m} onChange={setM} /></div>
    <Board shapes={vs} sel={v && v.id} onSel={x => setS(x.id)} to={17} mode={m} region={view === 'v' ? [lo, lo + 5] : null} />{!vs.length && <p>No complete close shape fits here. Shift the region.</p>}
    <div className="chips">{view !== 'a' && vs.map(x => <button type="button" key={x.id} aria-pressed={v && x.id === v.id} onClick={() => setS(x.id)}>{GROUPS[x.group].nums} <b>{fstr(x)}</b></button>)}</div>
    {v ? <p><b>{INV[v.inv]}, {fstr(v)}.</b> {near.length ? `Overlapping neighbors that share two of these three notes: ${near.map(x => `${fstr(x)} on ${GROUPS[x.group].nums} (${INV[x.inv].toLowerCase()})`).join('; ')}.` : 'No neighbor shares two notes here.'}</p> : <p>Tap any dot to light up one shape. Every line on this neck joins the same three note names.</p>}</section>;
}
export function Caged({ start = 'E' }) {
  const [r, setR] = useState(0), [q, setQ] = useState('maj'), [f, setF] = useState(start), [s, setS] = useState(0), [m, setM] = useState('int'); const c = chord(r, q), k = caged(f, c), t = k.inside[Math.min(s, k.inside.length - 1)];
  return <section className="tool"><h4>Triads inside the five CAGED forms</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} /><Seg label="Quality" value={q} onChange={setQ} options={QOPT.slice(0, 2)} /><Seg label="Form" value={f} onChange={x => { setF(x); setS(0); }} options={[...'CAGED'].map(x => [x, x + ' form'])} /><Modes value={m} onChange={setM} /></div>
    <Board shapes={[t]} sel={t.id} to={16} mode={m} extra={k.notes.map(n => ({ s: n.s, f: n.f, kind: 'cg', text: m === 'note' ? c.names[n.tone] : m === 'fret' ? n.f : TONES[q][n.tone] }))} />
    <div className="chips">{k.inside.map((v, i) => <button type="button" key={v.id} aria-pressed={v === t} onClick={() => { setS(i); playVoicing(v); }}>{GROUPS[v.group].nums} {INV[v.inv].toLowerCase()} <b>{fstr(v)}</b></button>)}</div>
    <p>{c.name} in the {f} form{k.shift === 0 ? ', as the open chord' : `, shifted up ${k.shift} frets from the open ${f}${q === 'min' ? 'm' : ''} chord`}. The gray dots are the rest of the full chord. {f === 'G' && 'The full G form is a stretch, and few people play all of it. The small triads inside are the useful part.'}{f === 'D' && 'The D form only holds one adjacent-string triad; strings 4, 3, 2 give root, fifth, root.'}</p></section>;
}
export function ScaleMap() {
  const [n, setN] = useState('C'), [sc, setSc] = useState('p'), [i, setI] = useState(0); const c = ch(n), v = pick(c, 3, i), from = Math.max(0, v.lo - 3), to = v.hi + 3; const minor = c.q === 'min', pcs = (sc === 'p' ? PENTA[c.q] : SCALE.maj).map(s => mod((sc === 'p' ? c.pc : 0) + s, 12)); const nm = keyOf(0, 'maj');
  const ex = []; for (let s = 2; s < 6; s++) for (let f = from; f <= to; f++) { const p = midi(s, f) % 12; if (pcs.includes(p) && !v.notes.some(x => x.s === s && x.f === f)) ex.push({ s, f, text: nm.notes[nm.pcs.indexOf(p)] }); }
  return <section className="tool"><h4>A triad and its neighbors</h4><div className="ctls"><Seg label="Chord in C major" value={n} onChange={setN} options={['C', 'Dm', 'Em', 'F', 'G', 'Am'].map(x => [x, x])} /><Seg label="Scale notes" value={sc} onChange={setSc} options={[['p', minor ? 'Minor pentatonic' : 'Major pentatonic'], ['d', 'C major scale']]} /><Seg label="Inversion" value={i} onChange={setI} options={INV.map((x, j) => [j, x.replace(' inversion', '').replace(' position', '')])} /></div><Board shapes={[v]} from={from} to={to} extra={ex} sel={v.id} /><p>Colored dots are home. Gray dots are steps on the way. Play any gray note, then resolve to the nearest color.</p></section>;
}
export function Symmetry() {
  const c = chord(0, 'aug'), vs = voicings(c, 3).filter(v => v.hi <= 17);
  return <><Board title="C augmented on G-B-E. One shape, every four frets." shapes={vs} to={17} mode="int" /><p>The grip never changes. Only the job of each string rotates. C+, E+ and G♯+ contain the same three pitches, so there are only four different-sounding augmented triads.</p></>;
}
export function Diatonic() {
  const [k, setK] = useState(0), [m, setM] = useState('maj'), [g, setG] = useState(3), [lo, setLo] = useState(5), [d, setD] = useState(0), [md, setMd] = useState('note'), [view, setView] = useState('r'); const key = keyOf(k, m), c = key.chords[d], any = g === -1, all = cc => any ? allVoicings(cc) : voicings(cc, g);
  const vs = all(c).filter(v => view === 'r' ? inRange(v, lo, lo + 5) : v.hi <= 17); const scale = []; if (view === 'r') for (let s = 0; s < 6; s++) if (any || (s >= g && s <= g + 2)) for (let f = lo; f <= lo + 5; f++) { const i = key.pcs.indexOf(midi(s, f) % 12); if (i >= 0) scale.push({ s, f, text: key.notes[i] }); }
  return <section className="tool"><h4>Harmonize any key</h4><div className="ctls"><Roots value={k} onChange={setK} q={m} label="Key" /><Seg label="Scale" value={m} onChange={setM} options={[['maj', 'Major'], ['min', 'Natural minor']]} /><Seg label="Strings" value={g} onChange={setG} options={[...GROUPS.map(x => [x.id, x.nums]), [-1, 'All']]} /><Seg label="View" value={view} onChange={setView} options={[['r', 'One region'], ['n', 'Whole neck']]} />{view === 'r' && <Sel label="Region" value={lo} onChange={setLo} options={[0, 2, 3, 5, 7, 9, 10, 12].map(f => [f, `Frets ${f} to ${f + 5}`])} />}<Modes value={md} onChange={setMd} /></div>
    <div className="degrees">{key.chords.map((x, i) => <button type="button" key={i} aria-pressed={i === d} onClick={() => { setD(i); const v = all(x).find(v => view === 'r' && inRange(v, lo, lo + 5)) || pick(x, any ? 3 : g, 0); playVoicing(v); }}><span>{ROMAN[m][i]}</span><b>{x.name}</b><em>{x.names.join(' ')}</em></button>)}</div>
    <Board shapes={vs} to={17} mode={md} extra={scale} region={view === 'r' ? [lo, lo + 5] : null} strings={any ? undefined : [g, g + 1, g + 2]} /><p>{vs.length ? `${c.name} here: ${vs.map(v => `${fstr(v)}${any ? ' on ' + GROUPS[v.group].nums : ''} (${INV[v.inv].toLowerCase()})`).join(', ')}.` : `No complete ${c.name} triad fits in this window on these strings. Move the region or choose All strings.`}{view === 'r' && ' Small gray dots are the other notes of ' + key.name + '.'}</p></section>;
}
export function Registers() {
  const rows = [['Bass guitar, open E to 12th fret G', 41.2, 196], ...GROUPS.map(g => ['Triads on ' + g.name + ', frets 0 to 12', hz(TUNING[g.id]), hz(TUNING[g.id + 2] + 12)]), ['Lead vocal, most fundamentals (about)', 100, 700]], p = f => Math.log2(f / 40) / Math.log2(800 / 40) * 100;
  return <section className="tool"><h4>Who lives where</h4><div className="reg">{rows.map(([n, a, b], i) => <div key={n}><span>{n}</span><div><i className={i > 0 && i < 5 ? 'g' : ''} style={{ left: p(a) + '%', width: p(b) - p(a) + '%' }} /></div><em>{Math.round(a)} to {Math.round(b)} Hz</em></div>)}</div><p>Fundamental frequencies only, on a logarithmic scale. Overtones reach much higher, which is why tone and gain matter as much as register.</p></section>;
}
export function DelayCalc() {
  const [b, setB] = useState('92'); const n = +b, ok = n >= 30 && n <= 300, q = 60000 / n;
  return <section className="tool"><h4>Delay times for your tempo</h4><div className="ctl"><label className="lab" htmlFor="bpm">Tempo in BPM</label><input id="bpm" type="number" inputMode="numeric" min="30" max="300" value={b} onChange={e => setB(e.target.value)} /></div>{ok ? <dl className="stats">{[['Quarter', 1], ['Dotted eighth', .75], ['Eighth', .5], ['Quarter triplet', 2 / 3]].map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{Math.round(q * x)} ms</dd></div>)}</dl> : <p>Enter a tempo from 30 to 300.</p>}</section>;
}
export function Spread() {
  const c = ch('C'), a = pick(c, 2, 0), d = analyse(c, [{ s: 1, f: 3 }, { s: 2, f: 5 }, { s: 4, f: 5 }]);
  return <Row><Box v={a} cap={<><b>Close</b> within one octave</>} /><Box v={d} cap={<><b>Spread</b> third moved up an octave</>} /><Box v={pick(c, 2, 1)} cap={<><b>Close</b> first inversion</>} /></Row>;
}
