import React, { useState, useRef, useEffect } from 'react';
import { chord, pick, voicings, pickDrop, lead, keyOf, ROMAN, QNAME, INV } from './engine.js';
import { Box, Row, Seg } from './ui.jsx';
import { playVoicing, playSeq, stop, audioOK } from './audio.js';
import { score, useProgress, pct } from './store.js';
const rnd = a => a[Math.floor(Math.random() * a.length)], shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const nearest = (vs, mid) => vs.reduce((a, b) => Math.abs((b.lo + b.hi) / 2 - mid) < Math.abs((a.lo + a.hi) / 2 - mid) ? b : a);
export const EAR = {
  q2: { t: 'Major or minor', opts: [['maj', 'Major'], ['min', 'Minor']] },
  q4: { t: 'Four triad qualities', opts: [['maj', 'Major'], ['min', 'Minor'], ['dim', 'Diminished'], ['aug', 'Augmented']] },
  sus: { t: 'Major or suspended', opts: [['maj', 'Major'], ['sus2', 'Sus2'], ['sus4', 'Sus4']] },
  sev: { t: 'Seventh chords', opts: [['maj7', 'Major 7'], ['dom7', 'Dominant 7'], ['min7', 'Minor 7'], ['hdim', 'Half-diminished']] },
  top: { t: 'Top note of a major triad', opts: [[1, 'Root on top'], [2, 'Third on top'], [0, 'Fifth on top']] },
  prog: { t: 'Progressions', opts: [] },
};
// top: answer is the inversion. Root on top is first inversion, third on top is second, fifth on top is root position.
const PROG = [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 0], [5, 3, 0, 4], [0, 3, 0, 4], [1, 4, 0, 0]];
const pname = p => p.map(d => ROMAN.maj[d]).join(' ');
function make(kind) {
  const r = Math.floor(Math.random() * 12), g = rnd([1, 2, 3]);
  if (kind === 'prog') { const key = keyOf(rnd([0, 2, 5, 7, 9]), 'maj'), ans = rnd(PROG.map((_, i) => i)), opts = shuf([ans, ...shuf(PROG.map((_, i) => i).filter(i => i !== ans)).slice(0, 3)]); return { kind, ans, opts: opts.map(i => [i, pname(PROG[i])]), vs: lead(PROG[ans].map(d => key.chords[d]), { group: g, lo: 3, hi: 9 }), key }; }
  if (kind === 'sev') { const q = rnd(EAR.sev.opts)[0], c = chord(r, q), set = rnd([1, 2]), vs = [0, 1, 2, 3].map(i => pickDrop(c, 'drop2', set, i, 7)).filter(Boolean); return { kind, ans: q, c, v: rnd(vs), set }; }
  if (kind === 'top') { const c = chord(r, 'maj'), i = rnd([0, 1, 2]); return { kind, ans: i, c, v: nearest(voicings(c, g).filter(v => v.inv === i && !v.open), 7) }; }
  const q = rnd(EAR[kind].opts)[0], c = chord(r, q); return { kind, ans: q, c, v: nearest(voicings(c, g).filter(v => !v.open), 7), g };
}
const hear = Q => Q.kind === 'prog' ? playSeq(Q.vs, { gap: 1.1 }) : playVoicing(Q.v, Q.kind === 'top' ? 'arp' : 'strum');
export function EarTrainer({ kinds = Object.keys(EAR), start }) {
  const { s } = useProgress(), [kind, setKind] = useState(start || kinds[0]), [Q, setQ] = useState(() => make(start || kinds[0])), [res, setRes] = useState(null), [ses, setSes] = useState({ n: 0, p: 0 });
  useEffect(() => () => stop(), []);
  const next = (k = kind) => { stop(); const q = make(k); setQ(q); setRes(null); hear(q); };
  const opts = Q.kind === 'prog' ? Q.opts : EAR[Q.kind].opts;
  const other = k => { if (Q.kind === 'prog') return null; if (Q.kind === 'top') return nearest(voicings(Q.c, 3).filter(v => v.inv === k && !v.open), 7); const c = chord(Q.c.pc, k); return Q.kind === 'sev' ? pickDrop(c, 'drop2', Q.set, Q.v.inv, (Q.v.lo + Q.v.hi) / 2) : nearest(voicings(c, Q.g).filter(v => !v.open), (Q.v.lo + Q.v.hi) / 2); };
  const ansName = k => opts.find(o => o[0] === k)[1];
  const answer = k => { if (res) return; const ok = k === Q.ans; setRes({ k, ok }); setSes(x => ({ n: x.n + 1, p: x.p + (ok ? 1 : 0) })); score('ear', ok ? 1 : 0); };
  if (!audioOK) return <section className="tool"><h4>Ear trainer</h4><p>This browser cannot play audio, so the ear trainer is unavailable here.</p></section>;
  return <section className="tool ear"><h4>Ear trainer</h4>{kinds.length > 1 && <div className="ctls"><Seg label="Exercise" value={kind} onChange={k => { setKind(k); next(k); }} options={kinds.map(k => [k, EAR[k].t])} /></div>}
    <p className="tally"><span>This session <b>{ses.p} of {ses.n}</b></span><span>Last ten overall <b>{pct(s.skills.ear) == null ? 'none yet' : pct(s.skills.ear) + '%'}</b></span></p>
    <div className="bar"><button type="button" className="pri" onClick={() => hear(Q)}>{res ? 'Hear it again' : 'Play'}</button>{Q.kind === 'prog' && <span className="sub">In {Q.key.name}. The first chord is always home unless the answer starts elsewhere.</span>}</div>
    <p className="big">{Q.kind === 'prog' ? 'Which progression?' : Q.kind === 'top' ? 'Which chord tone is on top?' : 'What quality?'}</p>
    <div className="opts">{opts.map(([k, t]) => <button type="button" key={k} disabled={!!res} className={res ? k === Q.ans ? 'ok' : res.k === k ? 'no' : 'un' : ''} onClick={() => answer(k)}>{t}</button>)}</div>
    {res && <div className={'fb ' + (res.ok ? 'ok' : 'no')} role="status"><p><b>{res.ok ? 'Right.' : 'Not this time.'}</b> {Q.kind === 'prog' ? `That was ${pname(PROG[Q.ans])}: ${Q.vs.map(v => v.c.name).join(', ')}.` : Q.kind === 'top' ? `${Q.c.name} in ${INV[Q.ans].toLowerCase()}, so the ${['fifth', 'root', 'third'][Q.ans]} is the highest note.` : `That was ${Q.c.full}.`}</p></div>}
    {res && Q.kind !== 'prog' && <Row><Box v={Q.v} />{!res.ok && (() => { const o = other(res.k); return o && <Box v={o} cap={<><b>Your answer</b> {ansName(res.k)}</>} />; })()}</Row>}
    {res && !res.ok && Q.kind !== 'prog' && <p className="sub">Tap each diagram to compare the two sounds.</p>}
    <div className="bar"><button type="button" className={res ? 'pri' : ''} onClick={() => next()}>{res ? 'Next sound' : 'Skip'}</button></div></section>;
}
