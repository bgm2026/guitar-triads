// Bundles src/ into one self-contained index.html at the repo root, which GitHub Pages serves.
import { build } from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), at = p => path.join(root, p);
async function run() {
  const r = await build({ entryPoints: [at('src/main.jsx')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' }, charset: 'utf8' });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script').replace(/<!--/g, '<\\!--');
  const html = fs.readFileSync(at('src/template.html'), 'utf8').replace('/*CSS*/', () => fs.readFileSync(at('src/style.css'), 'utf8')).replace('/*JS*/', () => js);
  fs.writeFileSync(at('index.html'), html); console.log('index.html', Math.round(html.length / 1024) + ' KB'); return html;
}
await run();
if (process.argv.includes('--serve')) http.createServer(async (q, s) => { if (q.url !== '/') { s.writeHead(404).end(); return; } try { const h = await run(); s.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(h); } catch (e) { s.writeHead(500).end(String(e)); } }).listen(5173, '127.0.0.1', () => console.log('http://localhost:5173 (rebuilds on every refresh)'));
