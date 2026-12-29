// Your player's picture in 3D (src/person-3d.js). node tools/person-3d.mjs (needs Playwright and Chromium, and says so and passes where there are none; about a minute).
// Every one of the 21 hair styles on both bodies is drawn, whole and unlike the next; the colours picked are the colours shown; the picture waits for its file and
// is then drawn by itself; New Player, Your Look, My Profile and Who's Playing? have it at five sizes, clear of what stands by it; a pick redraws no other tile;
// the match behind the menu and its random numbers are untouched; and with no people's file, no WebGL 2, or the graphics lost, a picture is still there.
import { createRequire } from 'node:module';
import { serve } from './listing-shots.mjs';
let chromium = null; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not installed here */ }
if (process.env.NO_BROWSER || !chromium) { console.log(`Your player in 3D: skipped, ${chromium ? 'NO_BROWSER set' : 'Playwright is not installed'}. 0 passed, 0 failed`); process.exit(0); }
let passed = 0, failed = 0; const ok = (c, m) => { if (c) passed++; else { failed++; console.log('FAIL ' + m); } };
const browser = await chromium.launch({ args:['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), server = await serve(), url = `http://127.0.0.1:${server.address().port}/trylinerugby/index.html`;
const HELP = () => {
  window.px = cv => { const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data; let n = 0, side = 0, top = 0, sum = [0, 0, 0], sig = ''; const cells = new Array(48).fill(0); for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = 4*(y*w + x); if (d[i+3] < 128) continue; n++; if (x < 2 || x > w - 4) side++; if (y < 2) top++; for (let c = 0; c < 3; c++) sum[c] += d[i+c]; cells[Math.floor(y/h*6)*8 + Math.floor(x/w*8)] += d[i] + d[i+1] + d[i+2]; } sig = cells.map(v => Math.round(v/n)).join(); return { n:4*n/(w*h), side, top, rgb:sum.map(v => v/n), sig, w, h }; };
  window.until = async (f, ms = 50000) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await new Promise(r => setTimeout(r, 40)); } return false; };
};
async function page(o = {}) {
  const ctx = await browser.newContext({ viewport:{ width:o.w || 844, height:o.h || 390 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  if (o.gone) await p.route('**/assets/people/**', r => r.fulfill({ status:404, body:'' })); if (o.flat) await p.addInitScript(() => { delete window.WebGL2RenderingContext; });
  await p.addInitScript(() => localStorage.getItem('tryline.v1') || localStorage.setItem('tryline.v1', JSON.stringify({ settings:{ union:'ENG', coach:false, sound:false } }))); await p.addInitScript(HELP);
  await p.goto(url); await p.waitForFunction(() => window.__tryline?.debug); return { p, errors, ev:(f, a) => p.evaluate(f, a), close:() => ctx.close() };
}
const section = async (name, f) => { const was = failed, n = passed; try { await f(); } catch (e) { ok(false, name + ': ' + e.message.split('\n')[0]); } console.log(`${name.padEnd(34)} ${failed > was ? 'FAIL' : 'ok'} (${passed - n})`); };

const heads = section('1 the heads', async () => {
  const F = await page(); await F.ev(async () => { __tryline.sidesOf.personWarm(); await until(() => __tryline.sidesOf.personReady()); }); ok(await F.ev(() => __tryline.sidesOf.personReady()), 'made ready');
  const r = await F.ev(() => { const S = __tryline.sidesOf, kit = { id:'X', name:'X', kit:'#1f4fa0', trim:'#f1eee4' }, M = __tryline.M, calls = [], real = Math.random; Math.random = () => { calls.push(1); return real(); };
    const make = looks => { const l = looks.map(look => { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 240; return { cv, look }; }); const done = S.personHeads(l, kit, 4, () => {}); return done && l.map(a => px(a.cv)); }, base = { b:1, skin:2, hair:0, style:0, g:0 }, out = {};
    out.style = [0, 1].map(g => make(Array.from({ length:21 }, (_, style) => ({ ...base, g, style })))); out.skin = make([0, 1, 2, 3, 4, 5].map(skin => ({ ...base, style:20, skin }))); out.hair = make(Array.from({ length:12 }, (_, hair) => ({ ...base, style:13, hair }))); Math.random = real; out.calls = calls.length; out.same = M === __tryline.M; return out; });
  for (const g of [0, 1]) { const l = r.style[g]; ok(l && l.length === 21 && l.every(q => q.n > 0.12 && q.n < 0.75), `body ${g}: all 21 styles drawn (${l && l.map(q => q.n.toFixed(2))})`); ok(l.every(q => !q.top), `body ${g}: no hair cut off at the top (${l.map((q, i) => (q.top ? i : '')).filter(String)})`);
    const twins = []; l.forEach((q, i) => l.forEach((k, j) => { if (j > i && q.sig === k.sig) twins.push(i + '=' + j); })); ok(!twins.length, `body ${g}: no two styles alike (${twins})`); }
  const lum = q => q.rgb[0] + q.rgb[1] + q.rgb[2]; ok(r.skin.every((q, i) => !i || lum(q) < lum(r.skin[i-1])), `six skins, each darker than the last (${r.skin.map(q => Math.round(lum(q)))})`);
  const red = q => q.rgb[0] - q.rgb[2]; ok(red(r.hair[5]) > red(r.hair[0]) + 15 && r.hair[11].rgb[2] > r.hair[0].rgb[2] + 10 && lum(r.hair[10]) > lum(r.hair[0]) + 60, 'red, blue and white hair are red, blue and white');
  ok(!r.calls && r.same, `no random number is drawn, and the match behind is the one it was (${r.calls})`); ok(!F.errors.length, `no page errors (${F.errors})`); await F.close();
});
const screens = section('2 the screens', async () => {
  await Promise.all([[844, 390], [725, 331], [667, 375], [667, 320], [568, 320]].map(async ([w, h]) => { const F = await page({ w, h }), at = `${w}x${h}`;
    ok(await F.ev(async () => { __tryline.sidesOf.careerNewOpen(); const c = document.getElementById('cn-preview'); return !c.hidden && await until(() => px(c).n > 0.1); }), `${at}: New Player's picture comes by itself`);
    const q = await F.ev(async () => { const S = __tryline.sidesOf; S.careerLookOpen('career'); await new Promise(r => setTimeout(r, 200)); const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, c = document.getElementById('ck-pic'), n0 = S.P3D.made, tiles = [...document.querySelectorAll('#ck-style canvas')].map(px), full = px(c); S.careerLookSet('style', 6); const one = S.P3D.made - n0; S.careerLookSet('hair', 5); const all = S.P3D.made - n0 - one;
      document.getElementById('ck-tab-skin').click(); const skins = [...document.querySelectorAll('#ck-skin canvas')].map(px); return { pic:R(c), box:R(c.parentElement), name:R(document.getElementById('ck-name')), tiles:tiles.map(t => t.n), full, one, all, skins:skins.map(t => t.n), over:document.documentElement.scrollWidth > innerWidth }; });
    ok(q.pic[0] >= q.box[0] - 1 && q.pic[2] <= q.box[2] + 1 && q.pic[1] >= q.box[1] && q.pic[3] <= q.name[1] + 2, `${at}: he stands inside his panel, over his name (${q.pic.map(Math.round)} in ${q.box.map(Math.round)}, ${Math.round(q.name[1])})`); ok(q.full.n > 0.1 && !q.full.side && !q.full.top, `${at}: whole, with nothing cut off (${q.full.side}, ${q.full.top})`);
    ok(q.tiles.length === 21 && q.tiles.every(n => n > 0.1) && q.skins.length === 6 && q.skins.every(n => n > 0.1), `${at}: 21 heads and 6 skins`); ok(q.one === 1 && q.all >= 3 && q.all <= 4, `${at}: a style picked draws him alone, a hair colour the tiles too (${q.one}, ${q.all})`); ok(!q.over, `${at}: no sideways scroll`);
    ok(await F.ev(async () => { const P = __tryline.profile; P.set({ ...P.get(), name:'Sam', look:{ b:1, skin:2, hair:5, style:10, g:1 } }); P.profileOpen(); const c = document.getElementById('pf-cv'); const a = !c.hidden && await until(() => px(c).n > 0.05, 4000); __tryline.players.ensure(); __tryline.players.open(); const k = document.querySelector('#pl-grid .pl-pic canvas'); return a && !!k && px(k).n > 0.05; }), `${at}: My Profile and Who's Playing? have it`);
    ok(!F.errors.length, `${at}: no page errors (${F.errors})`); await F.close(); }));
});
const without = section('3 without', async () => {
  await Promise.all([['no people\'s file', { gone:true }], ['no WebGL 2', { flat:true }]].map(async ([what, o]) => { const F = await page(o);
    ok(await F.ev(async () => { __tryline.sidesOf.careerNewOpen(); const c = document.getElementById('cn-preview'); return await until(() => (c.hidden ? !!document.querySelector('#cn-mine svg, #cn-mine .cr-shirt') : c.width === 126 && px(c).n > 0.05), 12000); }), `${what}: the picture of before, at its own size`);
    ok(await F.ev(() => { __tryline.sidesOf.careerLookOpen('career'); return [...document.querySelectorAll('#ck-style canvas')].every(c => px(c).n > 0.05); }), `${what}: and the drawn faces`); ok(!F.errors.length, `${what}: no page errors (${F.errors})`); await F.close(); }));
  { const F = await page(), q = await F.ev(async () => { const S = __tryline.sidesOf; S.careerNewOpen(); await until(() => S.P3D.gl && S.P3D.steps); await new Promise(r => setTimeout(r, 60)); const gl = S.P3D.gl, half = !S.personReady(); gl.getExtension('WEBGL_lose_context').loseContext(); const c = document.getElementById('cn-preview'); return [half, await until(() => S.personReady() && S.P3D.gl !== gl && c.width > 126 && px(c).n > 0.1), S.P3D.broken]; });
    ok(q[0] && q[1] && !q[2], `the graphics lost half way through its making: from the start again, and drawn (${q})`); ok(!F.errors.length, `no page errors (${F.errors})`); await F.close(); }   // a slow machine's fault, found on GitHub: it had given up for good
  for (const late of [200, 0]) {                            // the page told of it, and the screen opened before it has been
    const F = await page(); ok(await F.ev(async late => { const T = __tryline, S = T.sidesOf; S.careerNewOpen(); await until(() => S.personReady()); const gl = S.P3D.gl; gl.getExtension('WEBGL_lose_context').loseContext(); if (late) await new Promise(r => setTimeout(r, late)); S.careerLookOpen('career'); const c = document.getElementById('ck-pic'), cv = document.querySelector('#ck-style canvas'); return await until(() => S.personReady() && S.P3D.gl !== gl && c.width > 126 && px(c).n > 0.1 && !!cv.tag); }, late), `the graphics lost ${late}ms before: made again, and drawn`); ok(!F.errors.length, `no page errors (${F.errors})`); await F.close(); }
});
await Promise.all([heads, screens, without]); await browser.close(); server.close();
console.log(`Your player in 3D: ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
