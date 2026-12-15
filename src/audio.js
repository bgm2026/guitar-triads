import { midi, hz } from './engine.js';
let ctx, dry, wet, rev, master, bufs = {}, live = [], timers = [];
export const audioOK = typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
let onStop = null;
function boot() {
  if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createDynamicsCompressor(); master.threshold.value = -14; const out = ctx.createGain(); out.gain.value = .9; master.connect(out).connect(ctx.destination);
  dry = ctx.createGain(); dry.connect(master);
  wet = ctx.createDelay(2); const fb = ctx.createGain(), wg = ctx.createGain(), lp = ctx.createBiquadFilter(); fb.gain.value = .38; wg.gain.value = .42; lp.type = 'lowpass'; lp.frequency.value = 2400;
  wet.connect(lp); lp.connect(fb).connect(wet); lp.connect(wg).connect(master);
  rev = ctx.createConvolver(); const n = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .22; rev.connect(rg).connect(master);
}
// Karplus-Strong plucked string
function pluck(m) {
  if (bufs[m]) return bufs[m];
  const sr = ctx.sampleRate, f = hz(m), N = Math.floor(sr / f - .5), len = Math.floor(sr * 3.2), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
  const ex = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; ex[i] = p; }
  const pos = Math.max(1, Math.floor(N * .18)); let mean = 0; for (let i = 0; i < N; i++) { d[i] = ex[i] - ex[(i + N - pos) % N] * .8; mean += d[i] / N; }
  let mx = 0; for (let i = 0; i < N; i++) { d[i] -= mean; mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < N; i++) d[i] *= .55 / mx;
  const loss = Math.pow(.001, 1 / (f * 3.4));
  for (let i = N; i < len; i++) d[i] = loss * .5 * (d[i - N] + d[i - N - 1 < 0 ? 0 : i - N - 1]);
  for (let i = 0; i < 2000; i++) d[len - 1 - i] *= i / 2000;
  return bufs[m] = { b, rate: f * (N + .5) / sr };
}
function note(m, t, dur, gain, fx) {
  const { b, rate } = pluck(m), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate;
  g.gain.setValueAtTime(gain, t); g.gain.setValueAtTime(gain, t + dur); g.gain.exponentialRampToValueAtTime(.0008, t + dur + .25);
  s.connect(g); g.connect(dry); if (fx === 'delay' || fx === 'both') g.connect(wet); if (fx === 'reverb' || fx === 'both') g.connect(rev);
  s.start(t); s.stop(t + dur + .3); live.push(s); s.onended = () => { live = live.filter(x => x !== s); };
}
export function stop() { live.forEach(s => { try { s.stop(); } catch { } }); live = []; timers.forEach(clearTimeout); timers = []; const f = onStop; onStop = null; if (f) f(); }
async function ready() { if (!audioOK) return false; try { boot(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 600))]); return true; } catch { return false; } }
export async function playNote(s, f) { if (!await ready()) return; note(midi(s, f), ctx.currentTime + .02, 1.4, .6); }
export async function playVoicing(v, mode = 'strum') {
  stop(); if (!await ready()) return; const t = ctx.currentTime + .03;
  if (mode === 'arp') v.notes.forEach((n, i) => note(n.m, t + i * .26, 1.9 - i * .26, .5)); else v.notes.forEach((n, i) => note(n.m, t + i * .022, 2.1, .42));
}
export async function playSeq(vs, { gap = 1.15, onStep, onEnd } = {}) {
  stop(); if (!await ready()) { onEnd && onEnd(); return; } onStop = onEnd; const t = ctx.currentTime + .05;
  vs.forEach((v, i) => { v.notes.forEach((n, j) => note(n.m, t + i * gap + j * .02, gap - .05, .42)); timers.push(setTimeout(() => onStep && onStep(i), (i * gap + .05) * 1000)); });
  timers.push(setTimeout(() => { const f = onStop; onStop = null; f && f(); }, vs.length * gap * 1000 + 200));
}
export async function playParts(parts, { bpm, fx = 'dry', onStep, onEnd } = {}) {
  stop(); if (!await ready()) { onEnd && onEnd(); return; } onStop = onEnd;
  const st = 30 / bpm, t0 = ctx.currentTime + .06; wet.delayTime.value = 60 / bpm * .75; let len = 0;
  parts.forEach(p => { let off = 0; p.bars.forEach(b => { b.ev.forEach(([t, d, ns]) => ns.slice().sort((a, b) => b[0] - a[0]).forEach(([s, f], j) => note(midi(6 - s, f), t0 + (off + t) * st + j * .012, Math.max(d * st * (d <= 1 ? 1.6 : 1), .12), .34 / Math.sqrt(parts.length * .6)))); off += b.n; }); len = Math.max(len, off); });
  for (let i = 0; i < len; i++) timers.push(setTimeout(() => onStep && onStep(i), i * st * 1000 + 60));
  timers.push(setTimeout(() => { const f = onStop; onStop = null; f && f(); }, len * st * 1000 + 250));
}
