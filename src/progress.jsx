import React, { useState } from 'react';
import { useProgress, setDone, setPlan, reset, pct } from './store.js';
import { SKILLS, TRAIN } from './practice.jsx';
import { MODULES, ALL, isDone } from './course.jsx';
const SK = { ...SKILLS, ...TRAIN };
import { GROUPS, INV, QNAME } from './engine.js';
// [title, link, [minutes, task]...]. link: lesson-N, or practice:skill:difficulty:group
export const PLAN = [
  ['Major triads on the top three strings', [
    ['Root, third, fifth', 'lesson-1', [5, 'Read lesson 1 and play the diagrams'], [4, 'Flip 5‑5‑3 to 5‑4‑3'], [3, 'Say the interval on each string']],
    ['Root position', 'lesson-2', [4, 'C at 5‑5‑3, name red, gold, blue'], [5, 'Move it to G, D, F and A'], [3, 'Strum each for four slow beats']],
    ['First inversion', 'lesson-2', [4, 'C at 9‑8‑8, root on high E'], [5, 'Move it through five keys'], [4, 'Alternate with root position']],
    ['Second inversion', 'lesson-2', [4, 'C at 12‑13‑12, root on the B string'], [5, 'Move it through five keys'], [4, 'Alternate with first inversion']],
    ['All three in one key', 'practice:root:0:3', [5, 'Climb and fall through C, then G'], [5, 'Root identification, easy'], [3, 'Play I, IV, V from lesson 2']],
    ['Recall test', 'practice:recall:0:3', [8, 'Shape recall, easy, strings 3‑2‑1'], [5, 'Replay any shape you missed']]]],
  ['Minor triads and major/minor conversion', [
    ['Where the third lives', 'lesson-3', [5, 'Lesson 3 side-by-side diagrams'], [5, 'Flip all three C shapes'], [3, 'Repeat in A']],
    ['Minor shapes alone', 'lesson-3', [5, 'Cm, Am and Em in three inversions'], [5, 'Barre shape through six roots'], [3, 'Name the third each time']],
    ['Conversion drill', 'practice:conv:0:3', [8, 'Major-to-minor conversion, easy'], [5, 'Play each answer on the guitar']],
    ['Minor loop', 'lesson-3', [4, 'Play the falling third example'], [6, 'Loop Am, F, C, G'], [3, 'Vary the strum rhythm']],
    ['Mixed identification', 'practice:id:0:3', [8, 'Chord identification, easy'], [5, 'Play each shape and flip its quality']],
    ['Two-week review', 'practice:recall:1:3', [8, 'Shape recall, medium, strings 3‑2‑1'], [5, 'Improvise with any two triads']]]],
  ['Remaining string groups', [
    ['Strings 4‑3‑2', 'lesson-4', [5, 'Lesson 4 major shapes'], [5, 'Minor shapes'], [3, 'Compare with 3‑2‑1']],
    ['Middle strings in use', 'lesson-4', [5, 'Offbeat stab example'], [5, 'C to F vamp, frets 5 to 7'], [3, 'Flip majors to minors']],
    ['Strings 5‑4‑3', 'lesson-5', [5, 'Lesson 5 major shapes'], [5, 'Minor shapes'], [3, 'Am, F, C, G on this group']],
    ['Strings 6‑5‑4', 'lesson-6', [5, 'Lesson 6 shapes in C and G'], [5, 'Em, G, D riff'], [3, 'Compare clean and driven']],
    ['Placement drill', 'practice:place:1:-1', [8, 'Fretboard placement, medium'], [5, 'Play each answer on the guitar']],
    ['Any group recall', 'practice:recall:1:-1', [9, 'Shape recall, medium, any strings'], [4, 'Redo your weakest group']]]],
  ['Connecting inversions and CAGED', [
    ['Along the strings', 'lesson-7', [5, 'Lesson 7, Along one string group'], [5, 'Repeat on 4‑3‑2'], [3, 'Call out each inversion']],
    ['Across the strings', 'lesson-7', [5, 'C on all groups, frets 3 to 8'], [5, 'Same in G and A'], [3, 'Reverse direction']],
    ['Inside the E and A forms', 'lesson-7', [5, 'Find the triads in an E-form barre'], [5, 'Find them in an A-form barre'], [3, 'Do it in two keys']],
    ['Inside the C, G and D forms', 'lesson-7', [6, 'CAGED tool, C, G and D forms'], [4, 'Pick each inner triad'], [3, 'Link two forms']],
    ['Whole neck', 'explorer', [6, 'Explorer, all groups, one chord'], [6, 'Walk fret 0 to 12 by overlaps']],
    ['Identify anything', 'practice:id:1:-1', [8, 'Chord identification, medium'], [5, 'Root identification, medium']]]],
  ['Voice leading and melodic application', [
    ['Common tones', 'lesson-8', [5, 'Lesson 8 theory and diagrams'], [5, 'C, G, Am, F voice led'], [3, 'Name every held note']],
    ['Three progressions', 'lesson-8', [5, 'G, D, Em, C'], [5, 'Am, F, C, G'], [3, 'A, D, E']],
    ['Closest move', 'practice:vl:1:-1', [8, 'Voice-leading challenge, medium'], [5, 'Play each answer in time']],
    ['Arpeggio and motif', 'lesson-9', [5, 'Lesson 9 arpeggio and motif'], [5, 'Change the rhythm, keep the notes'], [3, 'Record one pass']],
    ['Targets and double stops', 'lesson-9', [5, 'Improvise on thirds only'], [5, 'Double stop example'], [3, 'Add passing notes']],
    ['Your own progression', 'progressions', [6, 'Build four chords in the explorer'], [6, 'Write a top-line melody over them']]]],
  ['Diatonic harmony, advanced triads and songwriting', [
    ['Diminished and augmented', 'lesson-10', [5, 'Lesson 10 shapes'], [5, 'C, C♯°, Dm and C, C+, F'], [3, 'Move both to G']],
    ['Harmonized scale', 'lesson-11', [5, 'C major on one string group'], [5, 'Same in G'], [3, 'Say the numerals']],
    ['One-region key', 'lesson-11', [6, 'All seven chords of G, frets 2 to 7'], [6, 'All seven of E minor']],
    ['Play by region', 'practice:music:1:-1', [10, 'Musical application, medium'], [4, 'Repeat your hardest one']],
    ['Layered parts', 'lesson-12', [5, 'Two complementary guitars'], [5, 'Melody on top'], [4, 'Static bass']],
    ['Write and record', 'lesson-12', [10, 'Two-guitar sketch over your own chords'], [4, 'Listen back, remove one layer']]]],
];
const aname = k => k[0] === 'g' ? 'Strings ' + GROUPS[+k.slice(1)].nums : k[0] === 'i' ? INV[+k.slice(1)] : QNAME[k.slice(1)][0].toUpperCase() + QNAME[k.slice(1)].slice(1) + ' triads';
const SKL = { recall: 2, root: 2, id: 4, conv: 3, place: 4, vl: 8, music: 11 }, AL = { g0: 6, g1: 5, g2: 4, g3: 2, i0: 2, i1: 2, i2: 2, qmaj: 2, qmin: 3, qdim: 10, qaug: 10 };
export function recs(s) {
  const out = [], sk = Object.entries(s.skills).filter(([, r]) => r.n >= 3).map(([k, r]) => ({ k, p: pct(r) })).sort((a, b) => a.p - b.p), ar = Object.entries(s.areas).filter(([k, r]) => r.n >= 3 && AL[k]).map(([k, r]) => ({ k, p: pct(r) })).sort((a, b) => a.p - b.p);
  if (ar[0] && ar[0].p < 80) out.push({ t: `${aname(ar[0].k)}: ${ar[0].p}% over your last answers`, w: `Review lesson ${AL[ar[0].k]}`, to: 'lesson-' + AL[ar[0].k] });
  if (sk[0] && sk[0].p < 80) out.push({ t: `${SK[sk[0].k] || sk[0].k}: ${sk[0].p}% lately`, w: 'Practice it on easy', to: `practice:${sk[0].k}:0:-1` });
  const bad = Object.entries(s.quiz).find(([, r]) => r.best / r.n < .75); if (bad) out.push({ t: `${ALL.find(L => L.id === bad[0])?.t || 'Lesson ' + bad[0]} check: best ${bad[1].best} of ${bad[1].n}`, w: 'Revisit the lesson', to: 'lesson-' + bad[0] });
  const un = Object.keys(SKILLS).find(k => !s.skills[k] && (s.done[SKL[k]]?.v || k === 'recall')); if (un) out.push({ t: `${SKILLS[un]} has no score yet`, w: 'Try a round', to: `practice:${un}:0:-1` });
  const nl = ALL.find(L => !isDone(s, L.id)); if (nl) out.push({ t: `Next lesson: ${nl.t}`, w: `Open it`, to: 'lesson-' + nl.id }); else out.push({ t: 'All lessons complete', w: 'Raise the difficulty', to: 'practice:vl:2:-1' });
  return out.slice(0, 4);
}
export function Progress({ go }) {
  const { s, mode } = useProgress(), [ask, setAsk] = useState(false), nd = ALL.filter(L => isDone(s, L.id)).length, days = PLAN.flatMap((w, i) => w[1].map((_, j) => `${i + 1}-${j + 1}`)), dd = days.filter(d => s.plan[d]?.v).length, all = Object.values(s.skills), tn = all.reduce((t, r) => t + r.n, 0), tp = all.reduce((t, r) => t + r.p, 0), nextDay = days.find(d => !s.plan[d]?.v), [wk, setWk] = useState(null), open = wk ?? (nextDay ? +nextDay[0] : 1);
  const R = recs(s), weak = Object.entries(s.areas).filter(([k]) => AL[k]).map(([k, r]) => ({ k, r, p: pct(r) })).sort((a, b) => a.p - b.p), bar = p => <div className="meter"><i style={{ width: (p ?? 0) + '%' }} /></div>;
  return <main className="page wide"><h1>Progress and practice plan</h1>
    <dl className="stats"><div><dt>Course complete</dt><dd>{Math.round(nd / ALL.length * 100)}%</dd><span>{nd} of {ALL.length} lessons</span></div><div><dt>Practice days</dt><dd>{dd}</dd><span>of 36 in the plan</span></div><div><dt>Practice score</dt><dd>{tn ? Math.round(tp / tn * 100) + '%' : 'None yet'}</dd><span>{tn} {tn === 1 ? 'question' : 'questions'} answered</span></div></dl>
    <section><h2>Do this next</h2><ul className="recs">{R.map(r => <li key={r.t}><span>{r.t}</span><button type="button" onClick={() => go(r.to)}>{r.w}</button></li>)}</ul></section>
    <section><h2>Six-week plan</h2><p>Six sessions a week, 10 to 15 minutes each. Take the seventh day off or repeat a favorite.</p><div className="seg weeks">{PLAN.map((w, i) => { const n = w[1].filter((_, j) => s.plan[`${i + 1}-${j + 1}`]?.v).length; return <button type="button" key={i} aria-pressed={open === i + 1} onClick={() => setWk(i + 1)}>Week {i + 1}<em>{n}/6</em></button>; })}</div><h3>{PLAN[open - 1][0]}</h3>
      <ol className="days">{PLAN[open - 1][1].map(([t, to, ...tasks], j) => { const id = `${open}-${j + 1}`; return <li key={id}><label className="chk"><input type="checkbox" checked={!!s.plan[id]?.v} onChange={e => setPlan(id, e.target.checked)} /> <b>Day {j + 1}. {t}</b></label><ul>{tasks.map(([m, x]) => <li key={x}><em>{m} min</em>{x}</li>)}</ul><button type="button" onClick={() => go(to)}>{to.startsWith('lesson') ? 'Open lesson ' + to.slice(7) : to.startsWith('practice') ? 'Start exercise' : 'Open tool'}</button></li>; })}</ol></section>
    <section className="two"><div><h2>Skills</h2><p className="sub">Average of your last ten answers in each.</p><ul className="bars">{Object.entries(SK).map(([k, n]) => { const p = pct(s.skills[k]); return <li key={k}><span>{n}</span><b>{p == null ? 'Not started' : p + '%'}</b>{bar(p)}</li>; })}</ul></div>
      <div><h2>Areas to work on</h2><p className="sub">Weakest first, by string group, inversion and quality.</p>{weak.length ? <ul className="bars">{weak.map(({ k, r, p }) => <li key={k}><span>{aname(k)}</span><b>{p}%{r.n < 3 ? ' so far' : ''}</b>{bar(p)}</li>)}</ul> : <p>Answer a few practice questions and your weak spots will show up here.</p>}</div></section>
    <section><h2>Lessons</h2>{MODULES.map((m, mi) => <div key={m.id}><h3>Module {mi + 1}. {m.t}</h3><ul className="lessons">{m.lessons.map((L, i) => <li key={L.id}><label className="chk"><input type="checkbox" checked={isDone(s, L.id)} onChange={e => setDone(L.id, e.target.checked)} aria-label={L.t + ' complete'} /></label><button type="button" className="lk" onClick={() => go('lesson-' + L.id)}>{i + 1}. {L.t}</button><span>{s.quiz[L.id] ? `Check ${s.quiz[L.id].best}/${s.quiz[L.id].n}` : ''}</span></li>)}</ul></div>)}</section>
    <section className="save"><p>{mode === 'account' ? 'Progress is saved to your Claude account and follows you between devices.' : mode === 'local' ? 'Progress is saved in this browser only. Other devices will not see it.' : 'This browser is blocking storage, so progress lasts only until you close the page.'}</p>{ask ? <div className="bar"><span>Erase all lessons, plan days and scores?</span><button type="button" onClick={() => { reset(); setAsk(false); }}>Erase everything</button><button type="button" className="pri" onClick={() => setAsk(false)}>Keep my progress</button></div> : <button type="button" onClick={() => setAsk(true)}>Reset progress</button>}</section></main>;
}
