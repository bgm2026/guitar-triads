import React, { useState, useRef, useEffect } from 'react';
import { chord, midi, mod, NAT, pcName, octaveUp, pentaBoxes, scalePositions, threeNps, scaleOf, MODES, cagedChain, cagedNear, caged, grip, keyOf, role, TONES, formAround, fstr, ROMAN, fretsOf, STR, TUNING } from './engine.js';
import { Board, Box, Row, Seg, Roots, Sel, Key, say } from './ui.jsx';
import { playNote, playSeq, playVoicing, stop, audioOK } from './audio.js';
import { score, useProgress, pct } from './store.js';
const IVN = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
const rnd = a => a[Math.floor(Math.random() * a.length)];
// Tonic-triad role of a scale interval, so root, third and fifth keep their colors inside scales.
export const ivKind = (iv, q) => iv === 0 ? 'r' : iv === (q === 'min' ? 3 : 4) ? 't' : iv === 7 ? 'f' : 'sc';
const line = (ms, onEnd) => playSeq(ms.map(m => ({ notes: [{ m }] })), { gap: .26, onEnd });

// Every note name on the neck, with octave shapes for a chosen note.
export function NoteNeck({ start = 'nat', sel0 = null }) {
  const [show, setShow] = useState(start), [sel, setSel] = useState(sel0), [oct, setOct] = useState(true), [to, setTo] = useState(12);
  const ex = [];
  for (let s = 0; s < 6; s++) for (let f = 0; f <= to; f++) { const pc = midi(s, f) % 12; if (show !== 'all' && !NAT.includes(pc) && pc !== sel) continue; if (show === 'land' && s > 1 && pc !== sel) continue; ex.push({ s, f, pc, kind: pc === sel ? 'sel' : 'sc', text: pcName(pc), label: `${say(pcName(pc))}, string ${6 - s}, fret ${f}` }); }
  const links = sel == null || !oct ? [] : ex.filter(e => e.pc === sel).map(e => [e, octaveUp(e.s, e.f)]).filter(([, b]) => b && b.f <= to);
  const n = sel == null ? 0 : ex.filter(e => e.pc === sel).length;
  return <section className="tool"><h4>Note names on the neck</h4><div className="ctls"><Seg label="Show" value={show} onChange={setShow} options={[['land', 'Strings 6 and 5'], ['nat', 'Natural notes'], ['all', 'All 12 notes']]} /><Seg label="Frets" value={to} onChange={setTo} options={[[12, '0 to 12'], [17, '0 to 17']]} /><Seg label="Octave shapes" value={oct} onChange={setOct} options={[[true, 'Show'], [false, 'Hide']]} /></div>
    <Board extra={ex} to={to} strings={[0, 1, 2, 3, 4, 5]} links={links} onExtra={e => { setSel(e.pc); playNote(e.s, e.f); }} title={sel == null ? 'Tap any note to find all of its copies' : `${pcName(sel)}: ${n} places between fret 0 and ${to}`} />
    <p>{sel == null ? 'Light dots are the chosen note. Dashed lines join octave pairs: two strings up and two frets up, or three frets up when the jump crosses the B string.' : `Every ${pcName(sel)} is lit. Follow the dashed lines to see the octave shape that connects them.`}</p></section>;
}

// Name the dot, or find a named note on one string. Scored as the "note" skill.
export function NoteTrainer() {
  const { s } = useProgress(), [mode, setMode] = useState('name'), [lv, setLv] = useState(0), [q, setQ] = useState(() => mk('name', 0)), [res, setRes] = useState(null), [ses, setSes] = useState({ n: 0, p: 0 }), t0 = useRef(Date.now()), [sec, setSec] = useState(0);
  function mk(m, l) { const strs = l === 0 ? [0, 1] : [0, 1, 2, 3, 4, 5]; for (;;) { const st = rnd(strs), f = Math.floor(Math.random() * 13), pc = midi(st, f) % 12; if (l < 2 && !NAT.includes(pc)) continue; return { m, st, f, pc }; } }
  const next = (m = mode, l = lv) => { setQ(mk(m, l)); setRes(null); t0.current = Date.now(); };
  const answer = (ok, t) => { if (res) return; const secs = Math.round((Date.now() - t0.current) / 100) / 10; setSec(secs); setRes({ ok, t }); setSes(x => ({ n: x.n + 1, p: x.p + (ok ? 1 : 0) })); score('note', ok ? 1 : 0); };
  const names = lv < 2 ? NAT.map(p => [p, pcName(p)]) : [...Array(12).keys()].map(p => [p, NAT.includes(p) ? pcName(p) : pcName(p) + '/' + pcName(p, true)]);
  const where = `string ${6 - q.st} (${STR[q.st]}), fret ${q.f}`;
  return <section className="tool"><h4>Fretboard note trainer</h4><div className="ctls"><Seg label="Exercise" value={mode} onChange={m => { setMode(m); next(m); }} options={[['name', 'Name the dot'], ['find', 'Find the note']]} /><Seg label="Level" value={lv} onChange={l => { setLv(l); next(mode, l); }} options={[[0, 'Strings 6 and 5, naturals'], [1, 'All strings, naturals'], [2, 'All 12 notes']]} /></div>
    <p className="tally"><span>This session <b>{ses.p} of {ses.n}</b></span><span>Last ten overall <b>{pct(s.skills.note) == null ? 'none yet' : pct(s.skills.note) + '%'}</b></span></p>
    {mode === 'name' ? <><p className="big">What note is this?</p><Board extra={[{ s: q.st, f: q.f, kind: res ? 'sel' : 'sel', text: res ? pcName(q.pc) : '?' }]} to={12} strings={[q.st]} />
      <div className="opts">{names.map(([p, t]) => <button type="button" key={p} disabled={!!res} className={res ? p === q.pc ? 'ok' : res.k === p ? 'no' : 'un' : ''} onClick={() => { playNote(q.st, q.f); answer(p === q.pc, `${where} is ${pcName(q.pc)}${NAT.includes(q.pc) ? '' : ' (also called ' + pcName(q.pc, true) + ')'}.`); setRes(r => r && { ...r, k: p }); }}>{t}</button>)}</div></>
      : <><p className="big">Find {pcName(q.pc)}{NAT.includes(q.pc) ? '' : '/' + pcName(q.pc, true)} on string {6 - q.st} ({STR[q.st]})</p><Board to={12} strings={[q.st]} onCell={res ? null : (st, f) => { playNote(st, f); const ok = st === q.st && midi(st, f) % 12 === q.pc; answer(ok, ok ? `Yes. ${pcName(q.pc)} on string ${6 - q.st} is at fret ${fretsOf(q.st, q.pc, 12).join(' and ')}.` : st !== q.st ? `That tap was on string ${6 - st}. Stay on string ${6 - q.st}.` : `That is ${pcName(midi(st, f) % 12)}. ${pcName(q.pc)} on this string is at fret ${fretsOf(q.st, q.pc, 12).join(' and ')}.`); }} extra={res ? fretsOf(q.st, q.pc, 12).map(f => ({ s: q.st, f, kind: 'sel', text: pcName(q.pc) })) : []} /></>}
    {res && <div className={'fb ' + (res.ok ? 'ok' : 'no')} role="status"><p><b>{res.ok ? 'Right.' : 'Not this time.'}</b> {res.t} <span className="timer">{sec} seconds.</span></p></div>}
    <div className="bar"><button type="button" className={res ? 'pri' : ''} onClick={() => next()}>{res ? 'Next note' : 'Skip'}</button></div></section>;
}

// Scale shapes: pentatonic boxes, five positions of the major or natural minor scale, or three notes per string.
export function ScaleNeck({ r: r0 = 9, q: q0 = 'min', kind: k0 = 'pent', kinds = ['pent', 'full', '3nps'], to = 17 }) {
  const [r, setR] = useState(r0), [q, setQ] = useState(q0), [kind, setKind] = useState(kinds.includes(k0) ? k0 : kinds[0]), [pos, setPos] = useState(1), [lab, setLab] = useState('deg'), [on, setOn] = useState(false);
  useEffect(() => () => stop(), []);
  const full = q === 'maj' ? MODES.ionian : MODES.aeolian, sc = scaleOf(r, full), tonic = chord(sc.notes[0], q), ivs = kind === 'pent' ? (q === 'maj' ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10]) : full;
  const shapes = kind === 'pent' ? pentaBoxes(r, q) : kind === 'full' ? scalePositions(r, q) : threeNps(r, full), P = shapes[Math.min(pos, shapes.length) - 1];
  const nm = m => sc.notes[sc.pcs.indexOf(mod(m, 12))];
  const dot = (s, f) => { const m = midi(s, f), iv = mod(m - r, 12); return { s, f, m, kind: ivKind(iv, q), text: lab === 'deg' ? IVN[iv] : nm(m) }; };
  let ex = [];
  if (pos === 0) { for (let s = 0; s < 6; s++) for (let f = 0; f <= to; f++) if (ivs.includes(mod(midi(s, f) - r, 12))) ex.push(dot(s, f)); }
  else ex = P.notes.map(n => dot(n.s, n.f));
  const form = P && formAround(tonic, P.lo, P.hi), name = `${sc.notes[0]} ${q === 'maj' ? 'major' : 'minor'}${kind === 'pent' ? ' pentatonic' : q === 'min' ? ' (natural minor)' : ''}`;
  const play = () => { if (on) { stop(); setOn(false); return; } const ms = [...P.notes.map(n => n.m)].sort((a, b) => a - b); setOn(true); line([...ms, ...ms.slice(0, -1).reverse()], () => setOn(false)); };
  const kname = { pent: 'Pentatonic', full: q === 'maj' ? 'Major scale' : 'Natural minor', '3nps': 'Three per string' };
  return <section className="tool"><h4>{name}{pos ? `, ${kind === '3nps' ? 'pattern' : kind === 'pent' ? 'box' : 'position'} ${P.n}` : ', whole neck'}</h4><div className="ctls"><Roots value={r} onChange={setR} q={q} label="Key" /><Seg label="Tonality" value={q} onChange={setQ} options={[['maj', 'Major'], ['min', 'Minor']]} />{kinds.length > 1 && <Seg label="Shapes" value={kind} onChange={k => { setKind(k); setPos(1); }} options={kinds.map(k => [k, kname[k]])} />}<Seg label="Labels" value={lab} onChange={setLab} options={[['deg', 'Degrees'], ['note', 'Notes']]} /></div>
    <div className="chips"><button type="button" aria-pressed={pos === 0} onClick={() => setPos(0)}>Whole neck</button>{shapes.map(b => <button type="button" key={b.n} aria-pressed={pos === b.n} onClick={() => setPos(b.n)}>{kind === '3nps' ? 'Pattern' : kind === 'pent' ? 'Box' : 'Position'} {b.n}{kind !== '3nps' && <> · {formAround(tonic, b.lo, b.hi)} form</>} <b>{b.lo}‑{b.hi}</b></button>)}</div>
    <Board extra={ex} to={Math.max(to, P && pos ? P.hi : 0)} strings={[0, 1, 2, 3, 4, 5]} region={pos ? [P.lo, P.hi] : null} onExtra={e => playNote(e.s, e.f)} title={pos ? `Frets ${P.lo} to ${P.hi}${form && kind !== '3nps' ? `, built around the ${form} form of ${tonic.name}` : ''}` : `Every ${name} note from fret 0 to ${to}`} />
    <Key other="Other scale notes" oc="s" />
    {pos > 0 && <div className="bar">{audioOK && <button type="button" className="pri" onClick={play}>{on ? 'Stop' : 'Play up and down'}</button>}<p className="sub">{kind === '3nps' ? 'Three notes on every string. Each pattern starts one scale step higher than the last.' : kind === 'pent' ? 'Two notes on every string. The next box starts where this one ends.' : 'The pentatonic box plus the two missing notes. Two or three notes per string.'}</p></div>}</section>;
}

// The five CAGED forms of one chord, in order up the neck.
export function CagedNeck({ r: r0 = 0 }) {
  const [r, setR] = useState(r0), [q, setQ] = useState('maj'), [f, setF] = useState(null), [lab, setLab] = useState('int'); const c = chord(r, q);
  const forms = cagedChain(c).flatMap(k => { const out = [{ ...k, g: grip(c, k.notes) }]; if (Math.max(...k.notes.map(n => n.f)) + 12 <= 17) out.push({ ...k, shift: k.shift + 12, g: grip(c, k.notes.map(n => ({ s: n.s, f: n.f + 12 }))) }); return out; }).sort((a, b) => a.shift - b.shift);
  const cur = forms.find(x => x.g.id === f) || null;
  const roots = k => k.g.notes.filter(n => n.tone === 0).map(n => 6 - n.s).join(', ');
  return <section className="tool"><h4>Five forms of {c.full}</h4><div className="ctls"><Roots value={r} onChange={x => { setR(x); setF(null); }} q={q} /><Seg label="Quality" value={q} onChange={x => { setQ(x); setF(null); }} options={[['maj', 'Major'], ['min', 'Minor']]} /><Seg label="Show on dots" value={lab} onChange={setLab} options={[['note', 'Notes'], ['int', 'Intervals'], ['fret', 'Frets']]} /></div>
    <div className="chips"><button type="button" aria-pressed={!cur} onClick={() => setF(null)}>All forms</button>{forms.map(k => <button type="button" key={k.g.id} aria-pressed={cur === k} onClick={() => { setF(k.g.id); playVoicing(k.g); }}>{k.form} form <b>{k.g.lo}‑{k.g.hi}</b></button>)}</div>
    <Board shapes={forms.map(k => k.g)} sel={cur && cur.g.id} onSel={v => setF(v.id)} to={17} mode={lab} lines={!!cur} title={cur ? `${c.name}, ${cur.form} form: roots on strings ${roots(cur)}` : `${forms.filter(k => k.shift < 12).map(k => k.form).join(', ')}, then the chain repeats 12 frets higher`} />
    <Key /><p>{cur ? `The ${cur.form} form of ${c.name}${cur.shift === 0 ? ' is the open chord itself' : `, the open ${cur.form}${q === 'min' ? 'm' : ''} chord moved up ${cur.shift} frets`}. Its neighbors share the red root notes at each edge.` : 'Each form overlaps the next: the right edge of one form holds the same root as the left edge of the next. Tap a form to light it.'}</p></section>;
}

// Play a progression without leaving one five-fret position, using the nearest CAGED form of each chord.
const PROGS = [['I IV V I', [0, 3, 4, 0]], ['I vi IV V', [0, 5, 3, 4]], ['I V vi IV', [0, 4, 5, 3]], ['ii V I', [1, 4, 0]], ['vi IV I V', [5, 3, 0, 4]]];
export function CagedChanges() {
  const [k, setK] = useState(7), [p, setP] = useState(0), [lo, setLo] = useState(2), [cur, setCur] = useState(0), [on, setOn] = useState(false), live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; stop(); }; }, []);
  const key = keyOf(k, 'maj'), cs = PROGS[p][1].map(d => key.chords[d]), fs = cs.map(c => { const n = cagedNear(c, lo, lo + 4); return { ...n, g: grip(c, n.notes) }; }), i = Math.min(cur, fs.length - 1);
  const play = () => { if (on) { stop(); return; } setOn(true); playSeq(fs.map(x => x.g), { gap: 1.2, onStep: j => live.current && setCur(j), onEnd: () => live.current && setOn(false) }); };
  return <section className="tool"><h4>Change chords without moving</h4><div className="ctls"><Roots value={k} onChange={setK} label="Key" /><Seg label="Progression" value={p} onChange={x => { setP(x); setCur(0); }} options={PROGS.map(([t], j) => [j, t])} /><Sel label="Position" value={lo} onChange={setLo} options={[0, 2, 3, 5, 7, 8, 10, 12].map(f => [f, `Frets ${f} to ${f + 4}`])} /></div>
    <div className="chords">{fs.map((x, j) => <div key={j} className={j === i ? 'on' : ''}><Box v={x.g} sel={j === i} onClick={() => { setCur(j); playVoicing(x.g); }} cap={<><b>{x.g.c.name}</b> {ROMAN.maj[PROGS[p][1][j]]}, {x.form} form</>} /></div>)}</div>
    <div className="bar">{audioOK && <button type="button" className="pri" onClick={play}>{on ? 'Stop' : 'Play the changes'}</button>}</div>
    <Board shapes={[fs[i].g]} sel={fs[i].g.id} to={17} mode="int" region={[lo, lo + 4]} title={`${fs[i].g.c.name} in the ${fs[i].form} form`} /><Key /></section>;
}

// I, IV, V and vi roots on strings 6 and 5, around the key root.
export function RootMap() {
  const [k, setK] = useState(7), [s0, setS0] = useState(0), key = keyOf(k, 'maj');
  const fI = fretsOf(s0, k, 15).filter(f => f >= 3)[0];
  const near = pc => { let best = null; for (const s of [s0, s0 + 1]) for (const f of fretsOf(s, pc, 15)) { const d = Math.abs(f - fI) + (s === s0 ? 0 : .1); if (!best || d < best.d) best = { s, f, d }; } return best; };
  const ex = [0, 3, 4, 5, 1].map(d => { const n = near(key.pcs[d]); return { s: n.s, f: n.f, kind: d === 0 ? 'sel' : 'sc', text: ROMAN.maj[d], label: `${ROMAN.maj[d]}, ${key.chords[d].name}, string ${6 - n.s} fret ${n.f}` }; });
  return <section className="tool"><h4>Find I, IV, V and vi without counting</h4><div className="ctls"><Roots value={k} onChange={setK} label="Key" /><Seg label="Root of I on" value={s0} onChange={setS0} options={[[0, 'String 6'], [1, 'String 5']]} /></div>
    <Board extra={ex} from={Math.max(0, fI - 4)} to={Math.max(fI + 5, 9)} strings={[s0, s0 + 1]} onExtra={e => playNote(e.s, e.f)} title={`${key.name}: ${[0, 3, 4, 5, 1].map(d => ROMAN.maj[d] + ' ' + key.chords[d].name).join(', ')}`} />
    <p>IV sits directly across on the next string. V is two frets above IV. vi is three frets below I on the same string, and ii is two frets above I. This box of roots works in every key, on strings 6 and 5 or strings 5 and 4.</p></section>;
}
