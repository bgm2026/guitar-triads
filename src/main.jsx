import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { LESSONS, Lesson } from './lessons.jsx';
import { Explorer, Library, Progression } from './tools.jsx';
import { Practice } from './practice.jsx';
import { Progress } from './progress.jsx';
import { useProgress, setDone, setQuiz, connect } from './store.js';
import { stop } from './audio.js';
import { Board, Key } from './ui.jsx';
import { ch, voicings } from './engine.js';
const NAV = [['lessons', 'Lessons', 'Lessons'], ['explorer', 'Explorer', 'Explore'], ['shapes', 'Shapes', 'Shapes'], ['progressions', 'Progressions', 'Chords'], ['practice', 'Practice', 'Practice'], ['progress', 'Progress', 'Progress']];
const read = () => { const h = location.hash.slice(1); return /^lesson-([1-9]|1[0-2])$/.test(h) || NAV.some(n => n[0] === h) ? h : 'lessons'; };
class Guard extends React.Component { state = { e: null }; static getDerivedStateFromError(e) { return { e }; } render() { return this.state.e ? <main className="page"><h1>This view hit an error</h1><p>{String(this.state.e.message)}</p><button type="button" onClick={() => this.setState({ e: null })}>Try again</button></main> : this.props.children; } }
function Home({ s, go }) {
  const [sel, setSel] = useState(null), vs = voicings(ch('C'), 3), n = LESSONS.filter((_, i) => s.done[i + 1]?.v).length, nx = LESSONS.findIndex((_, i) => !s.done[i + 1]?.v);
  return <main className="page wide"><h1>Guitar triads, mapped</h1><p className="lead">Three notes, three inversions, four string groups. Learn to see them everywhere on the neck.</p><Board shapes={vs} sel={sel} onSel={v => setSel(v.id)} to={17} mode="int" title="C major on the top three strings. Tap a shape." /><Key />
    <div className="bar"><button type="button" className="pri" onClick={() => go('lesson-' + (nx < 0 ? 1 : nx + 1))}>{n === 0 ? 'Start lesson 1' : nx < 0 ? 'Review from lesson 1' : 'Continue with lesson ' + (nx + 1)}</button><button type="button" onClick={() => go('progress')}>See the six-week plan</button></div>
    <h2>Course</h2><ol className="cards">{LESSONS.map((L, i) => <li key={i}><button type="button" onClick={() => go('lesson-' + (i + 1))}><span className="num">{i + 1}</span><b>{L.t}</b><span>{L.s}</span>{s.done[i + 1]?.v && <em>Complete</em>}</button></li>)}</ol></main>;
}
function App() {
  const [v, setV] = useState(read), [pre, setPre] = useState({ k: 0 }), { s } = useProgress(), n = LESSONS.filter((_, i) => s.done[i + 1]?.v).length;
  useEffect(() => { const f = () => { stop(); setV(read()); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = t => { if (t.startsWith('practice:')) { const [, skill, d, g] = t.split(':'); setPre(p => ({ k: p.k + 1, skill, d: +d, g: +g })); t = 'practice'; } stop(); if (location.hash.slice(1) !== t) location.hash = t; setV(t); window.scrollTo(0, 0); };
  const L = v.startsWith('lesson-') ? +v.slice(7) - 1 : -1, sec = L >= 0 ? 'lessons' : v;
  return <div className="app"><header><a className="brand" href="#lessons"><svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><path d="M5 25L13 15L21 5" /><circle cx="5" cy="25" r="4" className="r" /><circle cx="13" cy="15" r="4" className="t" /><circle cx="21" cy="5" r="4" className="f" /></svg><b>Guitar triads</b></a><nav aria-label="Sections">{NAV.map(([k, t, sh]) => <a key={k} href={'#' + k} aria-label={t} aria-current={sec === k ? 'page' : undefined}><span className="lg">{t}</span><span className="sm">{sh}</span></a>)}</nav><p className="pct">{Math.round(n / 12 * 100)}% complete</p></header>
    <div className="main">{L >= 0 && <nav className="side" aria-label="Lessons"><select aria-label="Jump to lesson" value={L} onChange={e => go('lesson-' + (+e.target.value + 1))}>{LESSONS.map((x, i) => <option key={i} value={i}>{i + 1}. {x.t}{s.done[i + 1]?.v ? ' (done)' : ''}</option>)}</select><ol>{LESSONS.map((x, i) => <li key={i}><a href={'#lesson-' + (i + 1)} aria-current={i === L ? 'page' : undefined}><i className={s.done[i + 1]?.v ? 'd' : ''}>{i + 1}</i>{x.t}</a></li>)}</ol></nav>}
      <Guard key={v}>{L >= 0 ? <Lesson key={L} i={L} st={s} done={s.done[L + 1]?.v} setDone={setDone} setQuiz={setQuiz} go={go} /> : v === 'explorer' ? <Explorer /> : v === 'shapes' ? <Library /> : v === 'progressions' ? <Progression /> : v === 'practice' ? <Practice key={pre.k} preset={pre.skill ? pre : null} /> : v === 'progress' ? <Progress go={go} /> : <Home s={s} go={go} />}</Guard></div></div>;
}
createRoot(document.getElementById('root')).render(<App />); connect();
