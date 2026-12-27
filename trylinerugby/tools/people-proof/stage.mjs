// The proof's page: the game as it is in src/, with the proof's own files added inside the same closure as it is served. Nothing in src/ or game.js is written.
// import { stage } from './stage.mjs'; const { page, close } = await stage({ inject:['scene.js'], w:844, h:390, dpr:2 });
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { assembleBundle } from '../build.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..');
let chromium; for (const from of [import.meta.url, '/opt/node22/lib/node_modules/']) try { ({ chromium } = createRequire(from)('playwright')); break; } catch (e) { /* the next place */ }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.json':'application/json', '.webmanifest':'application/json' };
export function bundleWith(files, data = '') {
  const { bundle } = assembleBundle(), end = bundle.lastIndexOf('})();');
  return bundle.slice(0, end) + data + files.map(f => fs.readFileSync(path.join(here, f), 'utf8')).join('\n') + '\n' + bundle.slice(end);
}
export async function stage({ inject = [], w = 844, h = 390, dpr = 2, args = [], data = '' } = {}) {
  const js = bundleWith(inject, data);
  const server = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html');
    if (u === '/game.js') { r.writeHead(200, { 'content-type':TYPES['.js'] }); return r.end(js); }
    const f = path.join(root, u);
    if (u === '/sw.js' || !f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args] });
  const page = await browser.newPage({ viewport:{ width:w, height:h }, deviceScaleFactor:dpr });
  page.on('pageerror', e => console.log('page error:', e.message)); page.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) console.log('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => !!window.PROOF);
  return { page, browser, close:async () => { await browser.close(); server.close(); } };
}
