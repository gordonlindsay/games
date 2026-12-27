// The game as it is in src/, served with a door into its closure, for the tools that draw a scene and look at it. Nothing in src/ or game.js is written.
// import { stage } from './stage.mjs'; const { page, close } = await stage({ w:844, h:390, dpr:2 }); await page.evaluate(() => PROOF.run('M.players.length'));
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { assembleBundle } from '../build.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..');
let chromium; for (const from of [import.meta.url, '/opt/node22/lib/node_modules/']) try { ({ chromium } = createRequire(from)('playwright')); break; } catch (e) { /* the next place */ }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.json':'application/json', '.webmanifest':'application/json' };
const DOOR = `\nconst PROOF = window.PROOF = { run:code => eval(code) };\n`;                // a tool's own few lines, inside the closure
export function bundleWith(more = '') { const { bundle } = assembleBundle(), end = bundle.lastIndexOf('})();'); return bundle.slice(0, end) + DOOR + more + bundle.slice(end); }
export async function stage({ more = '', w = 844, h = 390, dpr = 2, args = [] } = {}) {
  const js = bundleWith(more);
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
