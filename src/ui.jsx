import React, { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import { STR, TONES, INV, GROUPS, QNAME, label, fstr, moves, dist, chord, voicings, inRange, ascii, midi, shared, analyse, pick, role, invName, setName } from './engine.js';
import { playVoicing, playNote, playParts, stop, audioOK } from './audio.js';
import { EX } from './examples.js';
export const TC = ['r', 't', 'f']; // css suffix for root, third, fifth
const toneWord = (c, t) => ({ r: 'root', t: 'third', f: 'fifth' })[role(c, t)] || TONES[c.q][t];
export const say = s => s.replace(/𝄫/g, ' double flat').replace(/♭/g, ' flat').replace(/♯/g, ' sharp').replace(/°/g, ' diminished').replace(/\+$/, ' augmented');
export const useWidth = () => { const ref = useRef(null), [w, set] = useState(0); useLayoutEffect(() => { const el = ref.current; const ro = new ResizeObserver(() => set(el.clientWidth)); ro.observe(el); set(el.clientWidth); return () => ro.disconnect(); }, []); return [ref, w]; };
export const Seg = ({ label: l, value, onChange, options, small }) => <div className={'ctl' + (small ? ' small' : '')} role="group" aria-label={l}>{l && <span className="lab">{l}</span>}<div className="seg">{options.map(([v, t]) => <button type="button" key={String(v)} aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}</div></div>;
export const Roots = ({ value, onChange, q = 'maj', label: l = 'Root' }) => <div className="ctl" role="group" aria-label={l}><span className="lab">{l}</span><div className="roots">{[...Array(12).keys()].map(p => { const n = chord(p, q).names[0]; return <button type="button" key={p} aria-pressed={p === value} aria-label={say(n)} onClick={() => onChange(p)}>{n}</button>; })}</div></div>;
export const Sel = ({ label: l, value, onChange, options }) => { const id = useId(); return <div className="ctl"><label className="lab" htmlFor={id}>{l}</label><select id={id} value={String(value)} onChange={e => onChange(options.find(o => String(o[0]) === e.target.value)[0])}>{options.map(([v, t]) => <option key={String(v)} value={String(v)}>{t}</option>)}</select></div>; };
export const Modes = ({ value, onChange }) => <Seg label="Show on dots" value={value} onChange={onChange} options={[['note', 'Notes'], ['int', 'Intervals'], ['fret', 'Frets']]} />;
export const Key = ({ other, oc = 'x' }) => <p className="key"><span><i className="r" />Root</span><span><i className="t" />Third</span><span><i className="f" />Fifth</span>{other && <span><i className={oc} />{other}</span>}<span><i className="o" />Hollow dot: open string</span></p>;
export const Play = ({ v, arp = true }) => audioOK && <span className="play"><button type="button" onClick={() => playVoicing(v)}>Strum</button>{arp && <button type="button" onClick={() => playVoicing(v, 'arp')}>Arpeggio</button>}</span>;

const MARK = [3, 5, 7, 9, 15, 17, 19, 21];
// Horizontal fretboard, high E on top.
// shapes: voicings. extra: single dots {s,f,tone?,text?,kind}. picks: plain selected dots. onDot / onCell make it clickable.
export function Board({ shapes = [], sel = null, onSel, from = 0, to = 12, mode = 'note', extra = [], strings, lines = true, hide, onCell, cells = [], title, links = [], region, onNote, onExtra }) {
  const [ref, w] = useWidth(), sc = useRef(null); const fr = []; for (let f = Math.max(1, from); f <= to; f++) fr.push(f);
  const H = 36, top = 20, ow = from === 0 ? 40 : 8, avail = Math.max(0, w - 34), fw = Math.max(44, Math.min(92, (avail - ow - 8) / fr.length)), W = ow + fr.length * fw + 8, HT = top * 2 + H * 5;
  const y = s => top + (5 - s) * H, x = f => f === 0 ? 20 : ow + (f - Math.max(1, from) + .5) * fw;
  const vis = shapes.filter(v => v.lo >= from && v.hi <= to); const act = strings || [...new Set([...vis.flatMap(v => v.notes.map(n => n.s)), ...extra.map(e => e.s)])];
  const dots = new Map(); vis.forEach(v => v.notes.forEach(n => { const k = n.s + ':' + n.f, d = dots.get(k) || { n, v, on: false, vs: [] }; d.vs.push(v); if (v.id === sel) { d.on = true; d.v = v; d.n = n; } dots.set(k, d); }));
  const hasSel = sel && vis.some(v => v.id === sel);
  const focus = hasSel ? vis.find(v => v.id === sel) : vis[0]; const fx = focus ? x(Math.max(from, (focus.lo + focus.hi) / 2)) : null;
  useEffect(() => { const el = sc.current; if (!el || fx == null || el.scrollWidth <= el.clientWidth + 2) return; el.scrollTo({ left: Math.max(0, fx - el.clientWidth / 2), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, [hasSel ? sel : fx, W, w > 0]);
  const pickDot = d => { if (onNote) { onNote(d.n.s, d.n.f); return; } if (!onSel) { playNote(d.n.s, d.n.f); return; } const i = d.vs.findIndex(v => v.id === sel); onSel(d.vs[(i + 1) % d.vs.length]); };
  const poly = (v, cls) => <polyline key={v.id + cls} className={cls} points={v.notes.map(n => x(n.f) + ',' + y(n.s)).join(' ')} />;
  const key = fn => ({ role: 'button', tabIndex: 0, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } } });
  return <figure className="board" ref={ref}>{title && <figcaption>{title}</figcaption>}<div className="bw">
    <svg className="names" width="34" height={HT + 26} aria-hidden="true">{STR.map((n, s) => <text key={s} x="16" y={y(s) + 5} className={act.includes(s) ? 'on' : ''}>{n}</text>)}</svg>
    <div className="bs" ref={sc} tabIndex={w && W > avail + 2 ? 0 : undefined} role="group" aria-label={title || 'Fretboard'}>{w > 0 && <svg width={W} height={HT + 26}>
      <title>{'Fretboard, frets ' + from + ' to ' + to + '. ' + (hide ? 'Labels hidden.' : vis.slice(0, 6).map(v => say(v.c.full) + ' ' + invName(v) + ' frets ' + fstr(v)).join('. '))}</title>
      <rect x="0" y="0" width={W} height={HT} rx="4" className="wood" />{region && <rect className="region" x={x(Math.max(region[0], from)) - (region[0] === 0 ? 20 : fw / 2)} width={x(region[1]) + fw / 2 - x(Math.max(region[0], from)) + (region[0] === 0 ? 20 : fw / 2)} y="0" height={HT} />}
      {fr.map(f => <g key={f}>{MARK.includes(f) && <circle className="inlay" cx={x(f)} cy={HT / 2} r="7" />}{f % 12 === 0 && <><circle className="inlay" cx={x(f)} cy={HT / 2 - H} r="7" /><circle className="inlay" cx={x(f)} cy={HT / 2 + H} r="7" /></>}<line className="fret" x1={x(f) + fw / 2} x2={x(f) + fw / 2} y1="2" y2={HT - 2} /><text x={x(f)} y={HT + 18} className={'fn' + (MARK.includes(f) || f % 12 === 0 ? ' m' : '')}>{f}</text></g>)}
      {from === 0 && <><rect className="nut" x={ow - 5} y="0" width="5" height={HT} /><text x="20" y={HT + 18} className="fn">0</text></>}
      {STR.map((_, s) => <line key={s} className={'str' + (act.includes(s) ? ' on' : '')} style={{ strokeWidth: 1 + (5 - s) * .45 }} x1="0" x2={W} y1={y(s)} y2={y(s)} />)}
      {onCell && STR.map((_, s) => [...(from === 0 ? [0] : []), ...fr].map(f => <rect key={s + '-' + f} className="cell" x={x(f) - (f ? fw / 2 : 20)} y={y(s) - H / 2} width={f ? fw : 40} height={H} onClick={() => onCell(s, f)} {...key(() => onCell(s, f))} aria-label={`String ${6 - s}, fret ${f}`} />))}
      {lines && vis.filter(v => v.id !== sel).map(v => poly(v, hasSel ? 'shp dim' : 'shp'))}{lines && hasSel && poly(vis.find(v => v.id === sel), 'shp sel')}
      {links.map((l, i) => <line key={'l' + i} className="lnk" x1={x(l[0].f)} y1={y(l[0].s)} x2={x(l[1].f)} y2={y(l[1].s)} />)}
      {extra.filter(e => e.f >= from && e.f <= to && !dots.has(e.s + ':' + e.f)).map(e => <g key={'e' + e.s + ':' + e.f} className={'dot ' + (e.kind || 'sc') + (onExtra ? ' ext' : '')} {...(onExtra ? { onClick: () => onExtra(e), ...key(() => onExtra(e)), 'aria-label': e.label || `String ${6 - e.s}, fret ${e.f}${e.text ? ', ' + e.text : ''}` } : {})}><circle cx={x(e.f)} cy={y(e.s)} r={e.kind ? 13 : 10} />{e.text != null && <text x={x(e.f)} y={y(e.s) + 4.5}>{e.text}</text>}</g>)}
      {[...dots.values()].map(d => { const { n, v } = d, k = n.s + ':' + n.f, cls = hide ? 'plain' : role(v.c, n.tone); return <g key={k} className={`dot ${cls}${n.f === 0 ? ' open' : ''}${hasSel && !d.on ? ' dim' : ''}`} onClick={() => pickDot(d)} {...key(() => pickDot(d))} aria-label={hide ? `String ${6 - n.s}, fret ${n.f}` : `${say(v.c.names[n.tone])}, ${toneWord(v.c, n.tone)}, string ${6 - n.s}, fret ${n.f}`}>
        {n.tone === 0 && !hide && <circle className="ring" cx={x(n.f)} cy={y(n.s)} r="16" />}<circle cx={x(n.f)} cy={y(n.s)} r="13" /><text x={x(n.f)} y={y(n.s) + 4.5}>{hide ? (hide === 'q' ? '?' : '') : label(v, n, mode)}</text></g>; })}
      {cells.map(c => <g key={'c' + c.s + ':' + c.f} className="dot plain" pointerEvents="none"><circle cx={x(c.f)} cy={y(c.s)} r="13" /><text x={x(c.f)} y={y(c.s) + 4.5}>{c.text || ''}</text></g>)}
    </svg>}</div></div></figure>;
}
// Compact vertical chord diagram, low E on the left.
export function Box({ v, mode = 'int', ghost, cap, onClick, sel, hide, sub, play = true }) {
  const fretted = v.notes.map(n => n.f).concat(ghost ? [ghost.f] : []).filter(Boolean), mn = fretted.length ? Math.min(...fretted) : 1, mx = fretted.length ? Math.max(...fretted) : 1;
  const st = mx <= 4 ? 1 : mn, rows = Math.max(4, mx - st + 1), gx = 22, gy = 30, L = 34, T = 28, x = s => L + s * gx, y = f => T + (f - st + .5) * gy, on = v.notes.map(n => n.s);
  const body = <><svg viewBox={`0 0 ${L + 5 * gx + 18} ${T + rows * gy + 6}`} role="img" aria-label={hide ? 'Unlabeled shape, frets ' + fstr(v) : `${say(v.c.full)}, ${invName(v)}, frets ${fstr(v)}, strings ${v.notes.map(n => 6 - n.s).join(' ')}`}>
    {[...Array(rows + 1).keys()].map(i => <line key={i} className={i === 0 && st === 1 ? 'nutl' : 'gl'} x1={x(0)} x2={x(5)} y1={T + i * gy} y2={T + i * gy} />)}
    {STR.map((_, s) => <line key={s} className={on.includes(s) ? 'gs on' : 'gs'} x1={x(s)} x2={x(s)} y1={T} y2={T + rows * gy} />)}
    {[...Array(rows).keys()].map(i => <text key={i} className="bf" x={L - 20} y={y(st + i) + 4}>{st + i}</text>)}
    {STR.map((_, s) => !on.includes(s) && <text key={s} className="mx" x={x(s)} y={T - 9}>×</text>)}
    <polyline className="bl" points={v.notes.map(n => x(n.s) + ',' + (n.f ? y(n.f) : T - 13)).join(' ')} />
    {ghost && <g className="ghost"><circle cx={x(ghost.s)} cy={ghost.f ? y(ghost.f) : T - 13} r="10" /></g>}
    {v.notes.map(n => { const cy = n.f ? y(n.f) : T - 13; return <g key={n.s} className={`dot ${hide ? 'plain' : role(v.c, n.tone)}${n.f ? '' : ' open'}`}><circle cx={x(n.s)} cy={cy} r="11" />{!hide && <text x={x(n.s)} y={cy + 4}>{label(v, n, mode)}</text>}</g>; })}
  </svg></>;
  const c = cap === undefined ? (hide ? null : <><b>{v.c.name}</b> {invName(v)}</>) : cap;
  return <div className={'box' + (sel ? ' sel' : '')}>{onClick ? <button type="button" className="bx" aria-pressed={!!sel} onClick={() => onClick(v)}>{body}</button> : play && audioOK ? <button type="button" className="bx" aria-label={hide ? 'Play this shape' : 'Play ' + say(v.c.full) + ', ' + invName(v)} onClick={() => playVoicing(v)}>{body}</button> : body}{c && <p>{c}</p>}<p className="fs">{fstr(v)}{sub && <span> {sub}</span>}</p></div>;
}
export const Row = ({ children }) => <div className="row">{children}</div>;
// Shape details panel
export function Detail({ v, mode }) {
  const c = v.c; return <section className="detail" aria-live="polite"><Box v={v} mode={mode} cap={null} /><div><h3>{c.full}</h3><p className="sub">{invName(v)}, {v.group >= 0 ? 'strings ' + GROUPS[v.group].nums : 'strings ' + setName(v.set)}, {v.close ? 'close position' : 'open (spread) voicing'}{v.open ? ', uses an open string' : ''}</p>
    <table><thead><tr><th>String</th><th>Fret</th><th>Note</th><th>Interval</th></tr></thead><tbody>{[...v.notes].reverse().map(n => <tr key={n.s}><td>{6 - n.s} ({STR[n.s]})</td><td>{n.f === 0 ? 'open' : n.f}</td><td>{c.names[n.tone]}</td><td><i className={role(c, n.tone)} />{TONES[c.q][n.tone]}</td></tr>)}</tbody></table>
    <p>{v.notes.length !== 3 ? 'Root on string ' + (6 - v.notes.find(n => n.tone === 0).s) + '.' : v.notes[0].tone === 0 ? 'Root on the lowest string of the shape.' : v.notes[1].tone === 0 ? 'Root on the middle string of the shape.' : 'Root on the highest string of the shape.'}{c.q === 'aug' && ' Augmented triads are symmetrical, so any of the three notes could be called the root. The inversion name follows the root you chose.'}</p><Play v={v} /></div>
    <pre className="tab" aria-label="Tablature">{ascii([{ c, n: v.notes.length + 2, ev: [...v.notes.map((n, i) => [i, 1, [[6 - n.s, n.f]]]), [v.notes.length + 1, 1, v.notes.map(n => [6 - n.s, n.f])]] }])}</pre></section>;
}
// Tab with chord-tone colouring
export function Tab({ bars, now = -1 }) {
  let off = 0; return <div className="tabs">{bars.map((b, i) => { const st = off; off += b.n; const cw = 25, W = b.n * cw + 14, y = s => 34 + (s - 1) * 17; return <svg key={i} width={W} height={130} role="img" aria-label={`Bar ${i + 1}, ${say(b.nm || b.c.name)}: ` + b.ev.map(e => e[2].map(([s, f]) => `string ${s} fret ${f}`).join(' with ')).join(', ')}>
    <text className="cn" x="6" y="16">{b.nm || b.c.name}</text>{[1, 2, 3, 4, 5, 6].map(s => <line key={s} className="tl" x1="0" x2={W} y1={y(s)} y2={y(s)} />)}<line className="tb" x1="1" x2="1" y1={y(1)} y2={y(6)} /><line className="tb" x1={W - 1} x2={W - 1} y1={y(1)} y2={y(6)} />
    {now >= st && now < st + b.n && <rect className="cur" x={8 + (now - st) * cw} y={y(1) - 9} width={cw - 2} height={17 * 5 + 18} rx="4" />}
    {b.ev.flatMap(([t, , ns]) => ns.map(([s, f]) => { const tone = b.c.pcs.indexOf(midi(6 - s, f) % 12), x = 19 + t * cw; return <g key={t + '-' + s} className={'tn ' + role(b.c, tone)}><rect x={x - 10} y={y(s) - 8} width="20" height="16" rx="8" /><text x={x} y={y(s) + 4.5}>{f}</text></g>; }))}</svg>; })}</div>;
}
export function Example({ id }) {
  const e = EX[id], [now, setNow] = useState(-1), [on, setOn] = useState(false), [mute, setMute] = useState({}), [fx, setFx] = useState(e.fx ? 'both' : 'dry'), [bpm, setBpm] = useState(e.bpm), [copied, setC] = useState(''), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const go = () => { if (on) { stop(); return; } const ps = e.parts.filter((_, i) => !mute[i]); if (!ps.length) return; playParts(ps, { bpm, fx, onStep: i => alive.current && setNow(i), onEnd: () => { if (alive.current) { setOn(false); setNow(-1); } } }).catch(() => { }); setOn(true); };
  const copy = () => navigator.clipboard.writeText(e.parts.map(p => e.title + (e.parts.length > 1 ? ', ' + p.name : '') + '\n' + p.bars.map(b => b.nm || b.c.name).join(' | ') + '\n' + ascii(p.bars)).join('\n\n')).then(() => setC('Copied'), () => setC('Copy blocked')).finally(() => setTimeout(() => alive.current && setC(''), 1600));
  return <section className="ex"><h4>{e.title}</h4><p>{e.note}</p>{e.parts.map((p, i) => <div key={i} className={mute[i] ? 'part off' : 'part'}>{e.parts.length > 1 && <label className="mute"><input type="checkbox" checked={!mute[i]} onChange={() => { if (on) stop(); setMute({ ...mute, [i]: !mute[i] }); }} /> {p.name}</label>}<Tab bars={p.bars} now={mute[i] ? -1 : now} /></div>)}
    <div className="bar">{audioOK && <button type="button" className="pri" onClick={go}>{on ? 'Stop' : 'Play'}</button>}{audioOK && <Sel label="Tempo" value={bpm} onChange={v => { if (on) stop(); setBpm(v); }} options={[...new Set([60, 72, e.bpm, 100, 120])].sort((a, b) => a - b).map(v => [v, v + ' BPM'])} />}{e.fx && audioOK && <Sel label="Effect" value={fx} onChange={v => { if (on) stop(); setFx(v); }} options={[['dry', 'Dry'], ['delay', 'Dotted-eighth delay'], ['reverb', 'Reverb'], ['both', 'Delay and reverb']]} />}<button type="button" onClick={copy}>{copied || 'Copy tab'}</button></div></section>;
}
// Voice-leading diagram: pitch is vertical, one column per chord.
export function Voices({ vs, now = -1, title }) {
  const [ref, w] = useWidth(), ms = vs.flatMap(v => v.notes.map(n => n.m)), hi = Math.max(...ms), lo = Math.min(...ms), k = 11, T = 40, H = T + (hi - lo) * k + 30, col = Math.max(104, Math.min(190, (w - 60) / Math.max(1, vs.length - 1))), W = 64 + (vs.length - 1) * col, x = i => 32 + i * col, y = m => T + (hi - m) * k;
  return <figure className="voices" ref={ref}>{title && <figcaption>{title}</figcaption>}<div className="scroll">{w > 0 && <svg width={Math.max(W, 80)} height={H} role="img" aria-label={vs.slice(1).map((v, i) => `${say(vs[i].c.name)} to ${say(v.c.name)}: voices move ${moves(vs[i], v).join(', ')} semitones`).join('. ')}>
    {vs.slice(1).map((v, i) => moves(vs[i], v).map((d, j) => { const a = vs[i].notes[j], b = v.notes[j], mx = (x(i) + x(i + 1)) / 2, my = (y(a.m) + y(b.m)) / 2; return <g key={i + '-' + j} className={d === 0 ? 'vl held' : 'vl'}><line x1={x(i)} y1={y(a.m)} x2={x(i + 1)} y2={y(b.m)} /><rect x={mx - (d ? 15 : 20)} y={my - 9} width={d ? 30 : 40} height="18" rx="9" /><text x={mx} y={my + 4.5}>{d === 0 ? 'held' : (d > 0 ? '+' : '−') + Math.abs(d)}</text></g>; }))}
    {vs.map((v, i) => <g key={i}><text className={'cn' + (now === i ? ' now' : '')} x={x(i)} y="18">{v.c.name}</text>{v.notes.map(n => <g key={n.s} className={'dot ' + role(v.c, n.tone)}><circle cx={x(i)} cy={y(n.m)} r="14" /><text x={x(i)} y={y(n.m) + 4.5}>{v.c.names[n.tone]}</text></g>)}</g>)}</svg>}</div></figure>;
}
export const MoveList = ({ vs }) => <ul className="mv">{vs.slice(1).map((v, i) => { const a = vs[i], m = moves(a, v), held = a.notes.filter((_, j) => m[j] === 0).map(n => a.c.names[n.tone]), sh = shared(a.c, v.c).map(p => a.c.names[a.c.pcs.indexOf(p)]); return <li key={i}><b>{a.c.name} to {v.c.name}</b> {dist(a, v)} {dist(a, v) === 1 ? 'semitone' : 'semitones'} in total. {held.length ? 'Held in place: ' + held.join(', ') + '.' : sh.length ? 'Common tone ' + sh.join(', ') + ' changes voice.' : 'No common tones.'}</li>; })}</ul>;
export function Quiz({ qs, onDone, best }) {
  const [a, setA] = useState({}); const n = Object.keys(a).length, right = qs.filter((q, i) => a[i] === q.c).length;
  const ans = (i, j) => { if (a[i] != null) return; const b = { ...a, [i]: j }; setA(b); if (Object.keys(b).length === qs.length) onDone(qs.filter((q, k) => b[k] === q.c).length, qs.length); };
  return <section className="quiz"><h3>Check yourself</h3>{qs.map((q, i) => <fieldset key={i}><legend>{q.q}</legend><div className="opts">{q.a.map((t, j) => <button type="button" key={j} className={a[i] == null ? '' : j === q.c ? 'ok' : a[i] === j ? 'no' : 'un'} disabled={a[i] != null} onClick={() => ans(i, j)}>{t}</button>)}</div>{a[i] != null && <p className="why" role="status"><b>{a[i] === q.c ? 'Right.' : 'Not quite.'}</b> {q.why}</p>}</fieldset>)}
    <p className="bar">{n === qs.length ? <><b>{right} of {qs.length} correct.</b> <button type="button" onClick={() => setA({})}>Try again</button></> : best ? `Best so far: ${best.best} of ${best.n}.` : 'Answer all the questions to record a score.'}</p></section>;
}
