import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Lesson } from './lessons.jsx';
import { MODULES, ALL, byId, isDone } from './course.jsx';
import { Explorer, Library, Progression } from './tools.jsx';
import { Practice } from './practice.jsx';
import { Progress } from './progress.jsx';
import { useProgress, setDone, setQuiz, connect } from './store.js';
import { stop } from './audio.js';
const NAV = [['lessons', 'Course', 'Course'], ['explorer', 'Explorer', 'Explore'], ['shapes', 'Shapes', 'Shapes'], ['progressions', 'Progressions', 'Chords'], ['practice', 'Practice', 'Practice'], ['progress', 'Progress', 'Progress']];
const read = () => { const h = decodeURIComponent(location.hash.slice(1)); return (h.startsWith('lesson-') && byId(h.slice(7))) || NAV.some(n => n[0] === h) ? h : 'lessons'; };
class Guard extends React.Component { state = { e: null }; static getDerivedStateFromError(e) { return { e }; } render() { return this.state.e ? <main className="page"><h1>This view hit an error</h1><p>{String(this.state.e.message)}</p><button type="button" onClick={() => this.setState({ e: null })}>Try again</button></main> : this.props.children; } }
const TOOLS = [['explorer', 'Triad explorer', 'Every triad on the neck'], ['shapes', 'Shape library', 'The 24 core triad shapes'], ['progressions', 'Progression builder', 'Voice-led triads for any chords'], ['practice:note:0:-1', 'Note trainer', 'Name and find notes'], ['practice:ear:0:-1', 'Ear trainer', 'Qualities and progressions'], ['practice', 'Triad practice', 'Seven scored exercises'], ['progress', 'Progress', 'Plan, scores and weak spots']];
const PATH = [['Triads', 'the foundation; finish at least lessons 1 to 8'], ['Fretboard memory', 'start alongside triads, five minutes a day'], ['Circle of fifths and CAGED', 'how keys and chord forms fit together'], ['Scales up the neck', 'pentatonic first, then the full scales'], ['Sus, add9 and sevenths', 'new chord colors on familiar grips'], ['Shells, slash chords, borrowed chords', 'the harmony of real songs'], ['Modes and triad pairs', 'color and vocabulary for soloing'], ['Ear training', 'ten minutes a day, from the start']];
function Home({ s, go }) {
  const n = ALL.filter(L => isDone(s, L.id)).length, nx = ALL.find(L => !isDone(s, L.id));
  const jump = id => { const el = document.getElementById('mod-' + id); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  return <main className="page wide"><h1>Your guitar roadmap</h1><p className="lead">{MODULES.length} modules that start with triads and build out to the whole neck. Jump to any section, or carry on where you left off.</p>
    <div className="bar"><button type="button" className="pri" onClick={() => go('lesson-' + (nx ? nx.id : ALL[0].id))}>{n === 0 ? 'Start with lesson 1' : nx ? `Continue: ${nx.t}` : 'Review from the start'}</button><span className="sub">{n} of {ALL.length} lessons complete</span></div>
    <nav aria-label="Jump to a module"><p className="lab">Jump to a module</p><div className="mods">{MODULES.map((m, i) => { const d = m.lessons.filter(L => isDone(s, L.id)).length; return <button type="button" key={m.id} onClick={() => jump(m.id)}>{i + 1}. {m.t}<em>{d}/{m.lessons.length}</em></button>; })}</div></nav>
    <section className="path"><h2 style={{ margin: 0, fontSize: 18 }}>A suggested path</h2><ol>{PATH.map(([a, b]) => <li key={a}><b>{a}</b>: {b}</li>)}</ol></section>
    <section><h2>Tools</h2><ul className="tools">{TOOLS.map(([to, t, d]) => <li key={to}><button type="button" onClick={() => go(to)}><b>{t}</b><span>{d}</span></button></li>)}</ul></section>
    {MODULES.map((m, i) => { const d = m.lessons.filter(L => isDone(s, L.id)).length; return <section key={m.id} className="mod" id={'mod-' + m.id} aria-labelledby={'mh-' + m.id}><span className="mn">Module {i + 1}</span><h2 id={'mh-' + m.id}>{m.t}</h2><p className="why">{m.s} {d}/{m.lessons.length} complete.</p><div className="meter" aria-hidden="true"><i style={{ width: d / m.lessons.length * 100 + '%' }} /></div>
      <ol className="cards">{m.lessons.map((L, k) => <li key={L.id}><button type="button" onClick={() => go('lesson-' + L.id)}><span className="num">{k + 1}</span><b>{L.t}</b><span>{L.s}</span>{isDone(s, L.id) && <em>Complete</em>}</button></li>)}</ol></section>; })}</main>;
}
function App() {
  const [v, setV] = useState(read), [pre, setPre] = useState({ k: 0 }), { s } = useProgress(), n = ALL.filter(L => isDone(s, L.id)).length;
  useEffect(() => { const f = () => { stop(); setV(read()); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = t => { if (t.startsWith('practice:')) { const [, skill, d, g] = t.split(':'); setPre(p => ({ k: p.k + 1, skill, d: +d, g: +g })); t = 'practice'; } stop(); if (location.hash.slice(1) !== t) location.hash = t; setV(t); window.scrollTo(0, 0); };
  const L = v.startsWith('lesson-') ? byId(v.slice(7)) : null, li = L ? ALL.indexOf(L) : -1, sec = L ? 'lessons' : v;
  return <div className="app"><header><a className="brand" href="#lessons"><svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><path d="M5 25L13 15L21 5" /><circle cx="5" cy="25" r="4" className="r" /><circle cx="13" cy="15" r="4" className="t" /><circle cx="21" cy="5" r="4" className="f" /></svg><b>Guitar triads</b></a><nav aria-label="Sections">{NAV.map(([k, t, sh]) => <a key={k} href={'#' + k} aria-label={t} aria-current={sec === k ? 'page' : undefined}><span className="lg">{t}</span><span className="sm">{sh}</span></a>)}</nav><p className="pct">{Math.round(n / ALL.length * 100)}% complete</p></header>
    <div className="main">{L && <nav className="side" aria-label="Lessons"><select aria-label="Jump to lesson" value={L.id} onChange={e => go('lesson-' + e.target.value)}>{MODULES.map((m, i) => <optgroup key={m.id} label={`${i + 1}. ${m.t}`}>{m.lessons.map((x, k) => <option key={x.id} value={x.id}>{k + 1}. {x.t}{isDone(s, x.id) ? ' (done)' : ''}</option>)}</optgroup>)}</select>
      <ol><li><a className="all" href="#lessons">All modules</a></li><li><h2>Module {L.mi + 1}. {L.m.t}</h2></li>{L.m.lessons.map((x, k) => <li key={x.id}><a href={'#lesson-' + x.id} aria-current={x.id === L.id ? 'page' : undefined}><i className={isDone(s, x.id) ? 'd' : ''}>{k + 1}</i>{x.t}</a></li>)}</ol></nav>}
      <Guard key={v}>{L ? <Lesson key={L.id} L={L} i={li} all={ALL} st={s} done={isDone(s, L.id)} setDone={setDone} setQuiz={setQuiz} go={go} /> : v === 'explorer' ? <Explorer /> : v === 'shapes' ? <Library /> : v === 'progressions' ? <Progression /> : v === 'practice' ? <Practice key={pre.k} preset={pre.skill ? pre : null} /> : v === 'progress' ? <Progress go={go} /> : <Home s={s} go={go} />}</Guard></div></div>;
}
createRoot(document.getElementById('root')).render(<App />); connect();
