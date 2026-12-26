// In a real browser: the home does not scroll at the phone sizes with every note showing, Tab follows the screen, and Tick and Trip, cues in play, are not lost under everything else.
// Needs Chrome, and says so and passes where there is none (a layout can't be measured in Node). Sizes are emulated; this is not a phone.
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
const usePlaywright = process.env.TRYLINE_PLAYWRIGHT === '1';
if (!usePlaywright && (!chrome || typeof WebSocket === 'undefined')) { console.log('Home fit: skipped, no Chrome here. 0 checks passed'); process.exit(0); }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.webmanifest':'application/json' };
const server = http.createServer((q, r) => { if (resultsServe(q.url, r)) return; const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control':'no-store' }); r.end(fs.readFileSync(f)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const site = 'http://127.0.0.1:' + server.address().port, dir = usePlaywright ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-fit-')), port = 9500 + Math.floor(Math.random()*400);
const browser = usePlaywright
  ? await createRequire(import.meta.url)('playwright').chromium.launch({ headless:true })
  : spawn(chrome, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio:'ignore' });
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const context = usePlaywright ? await browser.newContext() : null;
if (!context) for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break; } catch {} await wait(200); }
let passed = 0, failed = 0;
const PENDING = [];   // what waits for the builders since the PR #14 merge, named on the last line
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL ' + msg); } };
async function open(w, h, touch) {
  let send, close;
  if (context) {
    const page = await context.newPage();
    const client = await context.newCDPSession(page);
    send = async (method, params = {}) => ({ result:await client.send(method, params) });
    close = () => page.close();
  } else {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method:'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const pending = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id:i, method, params })); });
    close = async () => { ws.close(); await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}); };
  }
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.setCacheDisabled', { cacheDisabled:true });
  await send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:2, mobile:touch });
  if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled:true });
  await send('Page.navigate', { url:site + '/index.html' }); await wait(1500);
  // a fixture or a measure that throws fails the run here: a check after it would otherwise measure a page it never set up
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression:expr, returnByValue:true }); const x = r.result && r.result.exceptionDetails;
    if (r.error || x) throw Error('in the page: ' + (r.error ? r.error.message : (x.exception && x.exception.description) || x.text) + '\n  evaluating: ' + expr.slice(0, 160)); return r.result.result.value; };
  return { send, ev, close };
}
// a season under way, its line in the game's own mid-season format, on the five modes (Play's, Career's and Manage's notes), on Team and
// Settings' Team tab (the Trophy Cabinet's row) and on Competitions (Continue Championship, its note and New Championship), with the whole tools row: Install Game and Updating, Offline
// Ready giving way to Updating (re-pinned 2026-11-11: Updating takes its place, so the wordmark keeps its size). Shown, not saved, so the next page opens on the save as it was. It returns what does not show, so a fixture that stops matching the
// page fails rather than measures the plain home
const SEASON = view => `(() => { const T = window.__tryline, $ = i => document.getElementById(i), on = e => !e.hidden && !e.closest('[hidden]') && e.getBoundingClientRect().height > 0;
  T.debug.goHome(); if ('${view}' === 'champ') T.home.open('champ'); if ('${view}' === 'team') T.home.open('settings', null, 'team');
  const n1 = $('champ-note'); n1.textContent = 'Guildfordians · 2nd · Round 3 of 5'; n1.hidden = false; T.home.noteSet($('game-note'), 'Round 3 v Guildfordians'); T.home.noteSet($('career-note'), 'Round 3 v Guildfordians'); T.home.noteSet($('manage-note'), 'Round 2 v New Zealand');
  $('hc-go').hidden = false; $('hc-new').hidden = true; $('b-champ').textContent = 'Continue Championship'; $('b-cabinet').hidden = false;
  for (const id of ['app-tools', 'offline-update', 'offline-status', 'b-install']) $(id).hidden = false;
  T.home.fit();
  return ['b-install', 'offline-update', ...('${view}' === 'champ' ? ['b-champ', 'champ-note', 'hc-fresh'] : '${view}' === 'team' ? ['b-cabinet', 'b-locker', 'b-my'] : ['game-note', 'career-note', 'manage-note'])].filter(id => !on($(id))).concat(on($('offline-status')) ? ['Offline Ready beside Updating'] : []).join(); })()`;
const FIT = `(() => { const s = document.getElementById('s-home'); return JSON.stringify([s.scrollHeight, s.clientHeight]); })()`;
try {
  for (const [w, h, touch] of [[844, 390, false], [844, 390, true], [667, 375, false], [667, 375, true]]) {
    const pg = await open(w, h, touch), name = `${w}x${h} ${touch ? 'touch' : 'desk'}`;
    const [a0, a1] = JSON.parse(await pg.ev(FIT));
    ok(a0 <= a1, `${name}: a fresh home does not scroll (${a0} of ${a1})`);
    const mid = [];
    for (const view of ['boxes', 'champ', 'team']) {
      const missing = await pg.ev(SEASON(view));
      ok(missing === '', `${name}: ${view === 'champ' ? 'Competitions' : view === 'team' ? 'the Team tab' : 'the five modes'}: the fixture shows ${view === 'champ' ? 'Continue Championship, its note and New Championship' : view === 'team' ? 'My Team, the Locker and the Trophy Cabinet' : 'Play\'s, Career\'s and Manage\'s notes (Manage\'s since 20 Dec 2026, the owner\'s five-mode menu)'}, Install Game and Updating in Offline Ready's place (missing: ${missing || 'none'})`);
      const [b0, b1] = JSON.parse(await pg.ev(FIT));
      ok(b0 <= b1, `${name}: a championship and a career under way, ${view === 'champ' ? 'on Competitions' : view === 'team' ? 'on the Team tab with the Trophy Cabinet' : 'on the five modes'}, Install Game and Updating: the home does not scroll (${b0} of ${b1})`);
      mid.push(`${view} ${b0} of ${b1}`);
    }
    console.log(`${name}: ${a0} of ${a1}, mid-season ${mid.join(', ')}`);
    await pg.close();
  }
  // the sign under the clock and the career caption, in a real layout, with and without an iPhone's notch and home bar
  for (const [w, h] of [[844, 390], [667, 375]]) for (const insets of [{ top:0, left:0, bottom:0, right:0 }, { top:0, left:47, bottom:21, right:47 }, { top:0, left:59, bottom:21, right:59 }]) {
    const pg = await open(w, h, true), name = `${w}x${h} inset ${insets.left}`;
    await pg.send('Emulation.setSafeAreaInsetsOverride', { insets });
    const box = JSON.parse(await pg.ev(`(() => { const T = window.__tryline, D = T.debug, S = D.settings(), N = T.teams.NATIONS; S.tut = D.TUT_IDS.slice(); S.tips = D.COACH_IDS.slice(); S.cam = 2; D.startMatch(N[0], N[1], false);
      const M = T.M, b = M.ball; M.phase = 'play'; M.set = null; b.state = 'loose'; b.carrier = null; b.f = null; M.career = true; M.capUntil = M.rt + 99; D.updateHud();
      const R = e => { const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, r:r.right, b:r.bottom, on:!e.hidden && r.width > 0 }; }, $ = i => document.getElementById(i);
      const on = { word:$('h-stat-w').textContent, stat:R($('h-stat')), cap:R($('h-cap')), bug:R(document.querySelector('.bug')), sub:R($('h-sub')), pause:R($('b-pause')), stick:R($('stick')), A:R($('btnA')), B:R($('btnB')), C:R($('btnC')), W:innerWidth, H:innerHeight };
      M.phase = 'set'; M.set = { kind:'kickoff', team:0, x:60, y:35, t:1 }; D.updateHud(); on.noSign = !$('h-stat').hidden; on.capAlone = R($('h-cap'));
      return JSON.stringify(on); })()`));
    const hit = (a, c) => a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b, inside = a => a.l >= insets.left && a.r <= box.W - insets.right && a.t >= 0;
    ok(box.word === 'Get the Ball' && box.stat.on && box.cap.on, `${name}: the sign and the caption show (${box.word})`);
    for (const k of ['stat', 'cap']) {
      ok(!hit(box[k], box.bug) && !hit(box[k], box.sub) && !hit(box[k], box.pause), `${name}: ${k} is clear of the score, the clock and pause`);
      ok(inside(box[k]), `${name}: ${k} is on the screen, out of the notch`);
    }
    ok(!hit(box.stat, box.cap), `${name}: the sign and the caption don't touch`);
    ok(!box.noSign && box.capAlone.on && box.capAlone.t === box.cap.t && box.capAlone.l === box.cap.l, `${name}: the caption does not move when the sign comes and goes (${box.capAlone.t}, ${box.cap.t})`);
    for (const k of ['stick', 'A', 'B', 'C']) ok(box[k].on && !hit(box.cap, box[k]), `${name}: the caption is clear of ${k} at rest`);
    ok(box.cap.b <= box.H - insets.bottom, `${name}: and of the home bar`);
    if (!insets.left) console.log(`${name}: sign ${Math.round(box.stat.l)}-${Math.round(box.stat.r)} x ${Math.round(box.stat.t)}-${Math.round(box.stat.b)}, caption ${Math.round(box.cap.l)}-${Math.round(box.cap.r)} x ${Math.round(box.cap.t)}-${Math.round(box.cap.b)}`);
    await pg.close();
  }
  // the stars, in a real layout (the teams builder: PR #14's star display beside main's overall badge): every screen where a side is picked
  // or listed, at both phone sizes. Never under 12px a star, nothing outside its card or sideways off the screen, and the overall's badge
  // clear of the stars and the name.
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const pg = await open(w, h, true), name = `${w}x${h}`;
    const PRE = `const T = window.__tryline, D = T.debug, X = T.teams, C = T.career, H = T.home, S = D.settings(), $ = i => document.getElementById(i), by = id => X.ALL_TEAMS.find(t => t.id === id);`;
    const MEASURE = `(() => { const s = [...document.querySelectorAll('.screen')].find(e => !e.hidden), hit = (a, b) => a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5;
      const stars = [...s.querySelectorAll('.rstars')].filter(e => e.getBoundingClientRect().width > 0), o = { n:stars.length, min:99, out:[], hit:[], side:Math.max(s.scrollWidth - s.clientWidth, document.documentElement.scrollWidth - innerWidth) };
      for (const e of stars) { const r = e.getBoundingClientRect(), box = (e.closest('.team,.yours,.my-box,.lk-leg') || s).getBoundingClientRect(), card = e.closest('.team,.lk-leg'), tile = card && card.classList.contains('lk-leg'); o.min = Math.min(o.min, r.height, r.width/5);
        if (r.left < box.left - .5 || r.right > box.right + .5 || r.right > innerWidth || (tile && (r.top < box.top - .5 || r.bottom > box.bottom + .5))) o.out.push(e.getAttribute('aria-label'));
        if (card) { const v = card.querySelector('.ovr,.cr-rate'), t = card.querySelector('.tname,.lk-nat'), y = card.querySelector('.lk-yr'); if (v && hit(v.getBoundingClientRect(), r)) o.hit.push('overall on stars: ' + t.textContent); if (hit(t.getBoundingClientRect(), r)) o.hit.push('name on stars: ' + t.textContent); if (y && hit(y.getBoundingClientRect(), r)) o.hit.push('year on stars: ' + t.textContent); } }
      return JSON.stringify(o); })()`;
    const SCREENS = [
      ['the home (My Team\'s box)', `S.myClub = 'NTH'; D.goHome();`, 1],
      // re-pinned for Quick Match's simple team screen (1.0 build 9, Matchday menus): it shows each side's shirt and overall, no star rating
      // (.simple .pk-rate is hidden; Compare Stats adds the ability bars), so these six draw none. Earlier:
      // re-pinned for the side-by-side team screen (2026-11-11): one team a side, so a state draws two sets of stars (one in the one-side modes)
      ['Quick Match, both sides', `S.myClub = 'FAR'; S.pick = [null, null]; D.openTeams('quick');`, 0],   // My Team's club Farnham, a fixture (1.10: none by default)
      ['a nation on each side', `const P = T.picker, at = (n, k) => P.group(n, P.view(n).ladder.findIndex(g => g.key === k) - P.view(n).gi); at(0, 'nat.rsa'); at(1, 'nat.nzl');`, 0],
      ['Surrey on both sides', `const P = T.picker, at = (n, k) => P.group(n, P.view(n).ladder.findIndex(g => g.key === k) - P.view(n).gi); at(0, 'sur'); at(1, 'sur'); P.step(1, 3);`, 0],
      // re-pinned for the county clubs (LOCAL, 2026-11-14): Counties' sides are Surrey's, off the ladder; the longest county's name in its place (its group's button on two lines)
      ['Notts Lincs & Derbyshire on both sides', `const P = T.picker, at = (n, k) => P.group(n, P.view(n).ladder.findIndex(g => g.key === k) - P.view(n).gi); at(0, 'nld'); at(1, 'nld'); P.step(1, 2);`, 0],
      ['England 2 on both sides', `const P = T.picker, at = (n, k) => P.group(n, P.view(n).ladder.findIndex(g => g.key === k) - P.view(n).gi); at(0, 'en2'); at(1, 'en2'); P.step(1, 5);`, 0],
      ['a side picked, the Opponent on England', `const P = T.picker; S.pick = [null, null]; D.openTeams('quick'); D.pickTeam(X.CLUBS[7]); P.group(1, P.view(1).ladder.findIndex(g => g.key === 'eng') - P.view(1).gi);`, 0],
      ['My Team\'s screen', `D.openTeams('my');`, 1],
      ['the career club list', `C.set(null); C.newOpen(); C.clubOpen();`, 1],
      ['the career club list, England 2', `const P = T.picker; P.group(0, P.view(0).ladder.findIndex(g => g.key === 'en2') - P.view(0).gi);`, 1],
      ['the transfer window', `const cr = C.create({ name:'Sam', pos:'B', num:7, club:X.CLUBS[0], cat:'women' }); C.set(cr); cr.phase = 'transfer'; cr.offers = ['GAL', 'BLM', 'JHB']; C.open();`, 4],
      ['the Locker\'s Legends', `C.set(null); const L = T.locker; window.__lkWas = L.state(); L.set(L.clean({ n:{ hat:10, sharp:10, hit:10, clean:10, golden:10, comeback:10, drop:10, fire:10, champ:10, star:10 } })); L.open(3);`, w > 731 ? 14 : 0],   // every Legend won: its stars beside its year, inside its tile; none on a 667 phone, where a tile is too narrow for them (styles.css). Nine Golds (star:10 is no Gold): nine men's and the five women's, 14 (18 with ten women's, before 2026-11-09)
    ];
    const line = [];
    for (const [where, js, want] of SCREENS) {
      await pg.ev(`(() => { ${PRE} ${js} })()`); await wait(120);
      const m = JSON.parse(await pg.ev(MEASURE));
      ok(m.n === want, `${name}: ${where} draws ${want} sets of stars (${m.n})`);
      ok(m.min >= 12 - 0.005, `${name}: ${where}: no star under 12px (${m.min})`);   // 0.005px allows the layout's float noise only: a run on 2026-11-10 measured 11.99997 for a 12px star, then 12 on two reruns
      ok(!m.out.length, `${name}: ${where}: every star stays in its card (${m.out})`);
      ok(!m.hit.length, `${name}: ${where}: stars clear of the overall and the name (${m.hit})`);
      ok(m.side <= 0, `${name}: ${where}: nothing goes sideways (${m.side})`);
      line.push(where + ' ' + m.min);
    }
    console.log(`${name} stars, smallest px: ${line.join(', ')}`);
    await pg.ev(`(() => { const T = window.__tryline; if (window.__lkWas) { T.locker.set(window.__lkWas); T.teams.save(); } })()`);   // the Legends won for the Locker's screen stay on this page: the save the next size opens on has none
    await pg.close();
  }
  // the level list and Import's preview fit a phone sideways with their buttons in the first view, and the overall's badge is clear of Stronger Side
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const pg = await open(w, h, true), name = `${w}x${h}`;
    const PRE = `const T = window.__tryline, D = T.debug, X = T.teams, Y = T.yourTeam, I = T.importer, S = D.settings(), $ = i => document.getElementById(i);`;
    const SEE = `(() => { const m = document.getElementById('m-import'), s = m && !m.hidden ? m : [...document.querySelectorAll('.screen')].find(e => !e.hidden), last = Math.max(...[...s.querySelectorAll('.btn')].map(b => b.getBoundingClientRect()).filter(r => r.height).map(r => r.bottom)); return JSON.stringify({ over:s.scrollHeight - s.clientHeight, last, H:innerHeight }); })()`;
    const PAGE = `{ source:'pitchero', club:{ name:'Testers RFC' }, league:[{ name:'Testers RFC', own:true }, { name:'Ash Vale' }, { name:'Bourne' }, { name:'Chobham' }], teams:[] }`;
    for (const [where, js] of [
      ['the first level list', `S.myTeam = 'FAR'; D.openTeams('quick'); Y.openBuilder(null);`],
      ['Change Level', `$('bd-level-grid').querySelector('[data-level=top]').click(); $('bd-level-change').click();`],
      ['the Import preview with its colours', `$('bd-back').click(); I.open(); Object.assign(I.state(), { step:'preview', data:${PAGE}, pick:true, level:'r1', draft:{ kit:'#2050b0', trim:'#f2efe6', hoops:false } }); I.render();`],
    ]) {
      await pg.ev(`(() => { ${PRE} ${js} })()`); await wait(120);
      const m = JSON.parse(await pg.ev(SEE));
      ok(m.over <= 0 && m.last <= m.H, `${name}: ${where} is all in the first view (${m.over} over, last button ends ${Math.round(m.last)} of ${m.H})`);
    }
    await pg.ev(`(() => { ${PRE} $('im-back').click(); S.myTeam = 'FAR'; D.openTeams('quick'); })()`);
    for (const [g, pool] of [['men', 'int'], ['women', 'int'], ['minis', 'int']]) {   // main's Men | Women | Minis, against Farnham (main's 75: only nations are Stronger Sides): PR #14 had Men's | Women's and its tab numbers here
      const bad = await pg.ev(`(() => { ${PRE} const P = T.picker; S.cat = '${g}'; S.pick = [null, null]; D.openTeams('quick'); D.pickTeam(X.CLUBS[0]); let n = 0, all = 0;   // Farnham set, the Opponent on each nation in turn (the side-by-side screen, 2026-11-11)
        for (const gr of P.view(1).ladder.filter(x => x.key.startsWith('nat.'))) { P.group(1, P.view(1).ladder.indexOf(gr) - P.view(1).gi); const c = document.querySelector('#t-side1 .pk-pick'), a = c && c.querySelector('.gap'), v = c && c.querySelector('.ovr'); if (!a || !v) continue; all++; const r = a.getBoundingClientRect(), o = v.getBoundingClientRect(); if (r.top < o.bottom - .01 && r.left < o.right && o.left < r.right) n++; } return JSON.stringify([n, all]); })()`);
      const [n, all] = JSON.parse(bad);
      ok(!n && all > 0, `${name}: side ${g} tab ${pool}: the overall's badge is clear of Stronger Side (${n} of ${all})`);
    }
    await pg.close();
  }
  const pg = await open(844, 390, false);
  // A fresh page has no install offer in headless Chromium. Exercise the game's
  // normal install event handler without changing visibility or moving focus.
  const offered = await pg.ev(`(() => {
    const event = new Event('beforeinstallprompt', { cancelable:true });
    event.prompt = async () => {};
    window.dispatchEvent(event);
    return event.defaultPrevented && document.getElementById('b-install').getBoundingClientRect().height > 0;
  })()`);
  ok(offered, 'The browser install offer makes Install Game visible before the keyboard check');
  const order = [await pg.ev(`document.activeElement.id`)];
  for (let i = 0; i < 2; i++) { await pg.send('Input.dispatchKeyEvent', { type:'keyDown', key:'Tab', code:'Tab', windowsVirtualKeyCode:9, modifiers:8 }); await pg.send('Input.dispatchKeyEvent', { type:'keyUp', key:'Tab', code:'Tab', windowsVirtualKeyCode:9, modifiers:8 }); order.push(await pg.ev(`document.activeElement.id`)); }
  console.log('Shift+Tab from the start: ' + order.join(', '));
  // re-pinned 20 Dec 2026, the owner's five-mode menu: the focus starts on the Quick Match bar, the first mode in the markup (a bar at the modes' foot on the screen)
  ok(order.join() === 'b-quickgame,my-box,b-install', 'Tab order: back from the Quick Match bar (the first mode, Quick Game until 20 Dec 2026, the owner\'s call; Play before 20 Dec 2026, Continue before 1.10) goes to My Team\'s box, one button since its row left for the Team tab, then Install Game beside the wordmark (the fixture shows it) (' + order.join(', ') + ')');
  await pg.close();
  // the two cues, rendered through the real bus: the loudest 50 ms, whole and above 300 Hz (roughly what a phone speaker plays). The numbers, not the ear
  const snd = await open(844, 390, false); await snd.send('Page.navigate', { url:site + '/sounds.html' }); await wait(1200);
  await snd.send('Runtime.evaluate', { expression:`window.__lv = (async () => { const rate = 48000;
    const hp = (d, fc) => { const w = 2*Math.PI*fc/rate, c = Math.cos(w), s = Math.sin(w), a = s/(2*0.7071), b0 = (1 + c)/2, b1 = -(1 + c), b2 = (1 + c)/2, a0 = 1 + a, a1 = -2*c, a2 = 1 - a; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const o = new Float32Array(d.length); for (let i = 0; i < d.length; i++) { const x = d[i], y = (b0*x + b1*x1 + b2*x2 - a1*y1 - a2*y2)/a0; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; } return o; };
    const win = d => { const n = Math.floor(rate*0.05); let sum = 0, b = 0; for (let i = 0; i < d.length; i++) { sum += d[i]*d[i]; if (i >= n) sum -= d[i - n]*d[i - n]; if (sum > b) b = sum; } return 10*Math.log10(Math.max(1e-12, b/n)); };
    const out = {}; for (const k of ['tick', 'trip', 'whistle']) { let w = 0, h = 0; for (let i = 0; i < 6; i++) { const m = await soundRender(k, { secs:2, samples:true, rate }); w += win(m.samples)/6; h += win(hp(m.samples, 300))/6; } out[k] = [w, h]; } return JSON.stringify(out); })();0` });
  const lv = JSON.parse((await snd.send('Runtime.evaluate', { expression:'window.__lv', awaitPromise:true, returnByValue:true })).result.result.value);
  console.log('Loudest 50 ms, dB (whole, above 300 Hz): ' + Object.entries(lv).map(([k, v]) => k + ' ' + v.map(x => x.toFixed(1)).join(', ')).join('; '));
  ok(lv.tick[1] >= -33, 'Tick can be heard on a small speaker (' + lv.tick[1].toFixed(1) + ' dB above 300 Hz)');
  ok(lv.trip[1] >= -33, 'Trip can be heard on a small speaker (' + lv.trip[1].toFixed(1) + ' dB above 300 Hz)');
  ok(lv.tick[1] < lv.whistle[1] && lv.trip[1] < lv.whistle[1], 'and neither is louder than the whistle');
  // the recordings: each decoded by the browser itself, and each played through the real bus as loud as the recipe it replaces (so SOUND.level
  // still means what it did): the loudest 50 ms, the crowd's swells by their loudest 400 ms, the bed by its RMS, and none clips. (21 Dec 2026, the owner:
  // "steady the check") Each side was eight renders with Math.random as it came, so the recording's take, its pitch and gain, and the recipe's own draws
  // were new every run, and the recipes' white and pink noise (made once a page, from Math.random) too: catch read 2.1, tackle -2.5 and whiff -2.2 under
  // a busy machine, then 0.3 to 0.6 on a re-run. Now the noise is made again from a fixed seed, every render draws from a seeded Math.random (the same
  // seeds each run, put back before the render runs, so nothing else on the page draws from it), and the recording is each of its takes in turn, four
  // seeds each, against the recipe's eight: the same figures every run, the 2 dB limit and the sounds as they were
  await snd.send('Runtime.evaluate', { expression:`window.__rec = (async () => { const rate = 48000;
    ac(); sndLoad(); for (let i = 0; i < 300 && SAMPLE.state !== 'done'; i++) await new Promise(r => setTimeout(r, 100));
    const win = (d, s) => { const n = Math.floor(rate*s); let sum = 0, b = 0; for (let i = 0; i < d.length; i++) { sum += d[i]*d[i]; if (i >= n) sum -= d[i - n]*d[i - n]; if (sum > b) b = sum; } return 10*Math.log10(Math.max(1e-12, b/n)); };
    const how = k => k === 'bed' ? (m => m.rmsDb) : (m => win(m.samples, ['roar', 'cheer', 'groan'].includes(k) ? 0.4 : 0.05));
    const out = { gain:SOUND.crowd.gain, rouse:SOUND.crowd.rouse, state:SAMPLE.state, files:Object.values(SOUND_FILES).flat().map(([f, d, m]) => { const b = SAMPLE.bufs[f]; return b ? [f, b.lead, b.buf.duration - d - 2*(m || 0)] : [f]; }), keys:{} };
    const seeded = (s, f) => { let seed = s | 0; const real = Math.random; Math.random = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; try { return f(); } finally { Math.random = real; } };
    NOISE = PINK = null; seeded(0x5eed, () => sndNoiseMake(new OfflineAudioContext(1, 1, rate)));   // the noise every recipe is made of, made once a page (sndNoiseMake): from the same seed too, not from whatever drew first
    const one = async (k, synth, take, s) => { const a = new OfflineAudioContext(1, Math.floor(rate*(k === 'bed' ? 8 : 4)), rate);   // soundRender's render, its draws seeded and the take named (sndStart's take)
      seeded(s, () => { sndNoiseMake(a); const bus = sndBus(a); if (k === 'bed') bedBuild(a, bus.input, synth); else sndStart(a, bus.input, k, undefined, synth, take); });
      const d = (await a.startRendering()).getChannelData(0), m = sndMeasure(d, rate); m.samples = d; return m; };
    for (const k of Object.keys(SOUND_FILES).filter(k => k === 'bed' || SOUND_NAMES[k])) { const r = [0, 0], clip = [0, 0], takes = k === 'bed' ? [undefined] : SOUND_FILES[k].map((_, t) => t);
      for (const [j, synth] of [[0, false], [1, true]]) { const runs = synth ? [[undefined, 8]] : takes.map(t => [t, k === 'bed' ? 8 : 4]), n = runs.reduce((a, [, c]) => a + c, 0);
        for (const [take, count] of runs) for (let i = 0; i < count; i++) { const m = await one(k, synth, take, 1 + i); r[j] += how(k)(m)/n; clip[j] += m.clipped; } }
      out.keys[k] = [r[0], r[1], clip[0] + clip[1]]; }
    const all = await soundRender(Object.keys(SOUND_NAMES), { secs:4, rate }); out.all = [all.peakDb, all.clipped];
    // the recorded crowd at rest and at full cry, with no matchday director (AI v AI): the stage's gain, and the rouse taking over from the murmur
    const cry = async e => { let db = 0, clip = 0; for (let i = 0; i < 8; i++) { const a = new OfflineAudioContext(1, rate*8, rate); sndNoiseMake(a); const bus = sndBus(a);
      bedBuild(a, bus.input, false, { e, tense:0, t:0, sink:-1 }); const m = sndMeasure((await a.startRendering()).getChannelData(0), rate); db += m.rmsDb/8; clip += m.clipped; } return [db, clip]; };
    out.cry = [await cry(0), await cry(1)];
    // a try (the owner played build 13, 2026-12-19: "It still looks like a white noise cheer when I scored the try"): the crowd at full cry, the swell under the
    // roar and the roar, each alone and together, the same takes in each (Math.random seeded for the render). The roar's loudest 400 ms over the crowd's at full cry;
    // the limiter's most pull on the mix (its power against the sum of its parts', each 100 ms); and the crowd after the roar against itself untouched (a dip is pumping)
    { let seed = 1; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }, real = Math.random;
      const pw = (d, a, b) => { let s = 0; for (let i = Math.floor(a*rate); i < Math.floor(b*rate); i++) s += d[i]*d[i]; return s/(Math.floor(b*rate) - Math.floor(a*rate)); }, db = p => 10*Math.log10(Math.max(1e-12, p));
      const loud = (d, a, b) => { const n = Math.floor(rate*0.4); let s = 0, best = 0; for (let i = Math.floor(a*rate); i < Math.floor(b*rate); i++) { s += d[i]*d[i]; if (i - n >= Math.floor(a*rate)) s -= d[i - n]*d[i - n]; if (s > best) best = s; } return db(best/n); };
      const go = async o => { seed = o.seed; Math.random = rnd; const T = 2.5, a = new OfflineAudioContext(1, rate*9, rate); sndNoiseMake(a); const bus = sndBus(a);
        const V = o.bed ? bedBuild(a, bus.input, false, { e:1, tense:0, t:0, sink:-1 }) : null;
        // the swell as the game sets it for a crowd at full cry (bedSwellTo, src/sound.js: since the review of 2026-12-19 a crowd at full cry gives way to the roar).
        // A copy of the game from before then has no bedSwellTo and swelled to SOUND.swell.roar[0] from any crowd: that is read instead, so this check measures
        // that copy as it was and fails on it, rather than stopping in the suspended render (an error in this callback would leave it suspended for ever)
        a.suspend(T).then(() => { try { if (V && o.swell) { const g = V.swell.gain, [up0, hold, back] = SOUND.swell.roar, up = typeof bedSwellTo === 'function' ? bedSwellTo('roar', 1) : up0; g.setValueAtTime(1, T); g.linearRampToValueAtTime(up, T + 0.25); g.setTargetAtTime(1, T + 0.25 + hold, back/3); }
          if (o.roar) { seed = o.seed + 99; sndStart(a, bus.input, 'roar'); } } finally { a.resume(); } });
        const d = (await a.startRendering()).getChannelData(0); Math.random = real; return d; };
      const t = { lead:0, over:0, pull:0, after:0, n:4 };
      for (let i = 0; i < t.n; i++) {
        const s = 500 + i*1000, still = await go({ seed:s, bed:true }), bed = await go({ seed:s, bed:true, swell:true }), roar = await go({ seed:s, roar:true }), mix = await go({ seed:s, bed:true, swell:true, roar:true });
        t.lead += (loud(roar, 0, 9) - loud(still, 2, 9))/t.n; t.over += (loud(roar, 0, 9) - loud(bed, 2.5, 7))/t.n;
        let pull = 0; for (let x = 2.5; x < 8.9; x += 0.1) pull = Math.min(pull, db(pw(mix, x, x + 0.1)) - db(pw(bed, x, x + 0.1) + pw(roar, x, x + 0.1)));
        t.pull += pull/t.n; t.after += (db(pw(mix, 7.5, 9)) - db(pw(bed, 7.5, 9) + pw(roar, 7.5, 9)))/t.n;
        if (i === 0) { t.rest = await cry(0); t.full = db(pw(still, 2, 9)); t.roar = loud(roar, 0, 9); }
      }
      out.try = t; }
    return JSON.stringify(out); })();0` });
  const rec = JSON.parse((await snd.send('Runtime.evaluate', { expression:'window.__rec', awaitPromise:true, returnByValue:true })).result.result.value);
  ok(rec.state === 'done' && rec.files.every(f => f.length === 3), `every recording fetched and decoded by the browser (${rec.files.filter(f => f.length === 3).length} of ${rec.files.length})`);
  ok(rec.files.every(f => f[1] < 0.002 && Math.abs(f[2]) < 0.002), 'each starting at once and as long as the table says: the encoder\'s priming is not heard');
  console.log('Recording v recipe through the bus, dB: ' + Object.entries(rec.keys).map(([k, v]) => k + ' ' + v[0].toFixed(1) + ' v ' + v[1].toFixed(1)).join('; '));
  for (const [k, [r, s]] of Object.entries(rec.keys)) ok(Math.abs(r - s) <= 2, `${k}: the recording as loud as its recipe, within 2 dB (${(r - s).toFixed(1)})`);
  ok(Object.values(rec.keys).every(v => v[2] === 0) && rec.all[1] === 0, `nothing clips, recordings or recipes, one at a time or all at once (all at once: ${rec.all[0].toFixed(1)} dB peak)`);
  // the stage's range and how much of the rouse is heard at full cry are read from the page (SOUND.crowd.gain and .rouse): 0.85 to 1.4 and 0.7 since 2026-12-19,
  // 0.85 to 1.75 and 1 before (when this check had 20*log10(1.75/0.85) and 3 to 9 dB written in). The rouse's file is 6 dB over the murmur's (tools/sound-make.py TARGET)
  { const [[rest, c0], [full, c1]] = rec.cry, [g0, g1] = rec.gain, [, top, keep] = rec.rouse, stage = 20*Math.log10(g1/g0), rouse = 10*Math.log10(top*top*Math.pow(10, 0.6) + keep*keep);
    console.log(`The recorded crowd through the bus, RMS dB: at rest ${rest.toFixed(1)}, at full cry ${full.toFixed(1)} (the stage's gain alone is ${stage.toFixed(1)} of it, the rouse ${rouse.toFixed(1)} by its gains)`);
    ok(Math.abs(full - rest - stage - rouse) < 2 && !c0 && !c1, `at full cry the excited crowd over the murmur adds ${(full - rest - stage).toFixed(1)} dB to the stage's own, ${rouse.toFixed(1)} by its gains within 2, and nothing clips`); }
  { const t = rec.try;
    console.log(`A try through the bus, dB: the crowd at rest ${t.rest[0].toFixed(1)} RMS, at full cry ${t.full.toFixed(1)}, the roar's loudest 400 ms ${t.roar.toFixed(1)}; the roar over the crowd's loudest 400 ms at full cry ${t.lead.toFixed(1)}, over the crowd swelled under it ${t.over.toFixed(1)}; the limiter's most pull on the try ${t.pull.toFixed(1)}; the crowd after it ${t.after.toFixed(1)}`);
    // the owner, 2026-12-19, build 13: "the sounds I'm not really hearing". The crowd at rest was 23 dB under the roar (-44.3 against -20.9); now within 18
    ok(t.rest[0] > t.roar - 18, `the crowd at rest can be heard under the play: ${(t.roar - t.rest[0]).toFixed(1)} dB under the roar, never more than 18`);
    // 5.5 until the review of 2026-12-19, 6 since: 6.3 on 2026-12-19, the crowd at full cry as it was, the stage's 1.4 with the rouse at 0.7
    ok(t.lead >= 6, `the roar stands 6 dB or more over the crowd at full cry (${t.lead.toFixed(1)})`);
    // and over the crowd under it while it plays (SOUND.swell.roar). 3 until the review of 2026-12-19, when the crowd at full cry still swelled to 1.4 under the
    // roar (4.3 dB, build 13's 3.3); 6 since the crowd at full cry gives way to the roar (7.3 on 2026-12-19): the try is the roar's, not the crowd's loops'
    ok(t.over >= 6, `and 6 or more over the crowd under it while it plays (${t.over.toFixed(1)} dB)`);
    ok(t.pull > -3 && Math.abs(t.after) < 1, `and the bus's limiter does not pump: it takes at most ${(-t.pull).toFixed(1)} dB off the try, under 3, and the crowd after it is itself (${t.after.toFixed(1)} dB)`); }
  // The try, a cheer and a groan in a match you play (the review of 2026-12-19: every match you play has the matchday director, and nothing had measured the
  // try through it). tools/crowd-mix.mjs plays each moment through the real game in Node and writes down every value the game sets on the crowd bed (the
  // swell, the stage's gain and tone, the murmur and the excited loop, the ground's mood with the booth's ducking) and every crowd sound it plays. Here they
  // play through the real bed and bus in stereo, with the real ground (src/grounds.js: its filters, its echo, and its stereo panner, which at the centre takes
  // 3 dB off the mono bed; the review's own emulation had no panner and read the crowd 3 dB louder): four seeded renders of the crowd, the sound, and the two
  // together. A try: the roar's loudest 400 ms over the crowd's loudest at full cry before it, and over the crowd's loudest while it plays. A cheer or a
  // groan: its loudest 400 ms over the crowd in the same 400 ms, the crowd as it is at the moment it plays. And the limiter on each: its most pull on any 100 ms
  // under 3 dB, and the crowd after it within 1 dB of itself
  { const cm = spawnSync(process.execPath, [path.join(root, 'tools/crowd-mix.mjs')], { encoding:'utf8', maxBuffer:64*1024*1024 });
    if (cm.status !== 0) throw Error('tools/crowd-mix.mjs: ' + cm.stderr);
    await snd.send('Runtime.evaluate', { expression:`window.__mix = (async () => { const rate = 48000, CASES = ${cm.stdout.trim()};
      // the director's ground on the test page: the real src/grounds.js, and matchdayBed as src/matchday.js has it (the rain's patter left out)
      if (typeof K_ !== 'function') window.K_ = s => s;
      window.__day = null; window.dayCurrent = () => window.__day;
      window.matchdayBed = (v, swell) => { if (!window.__day) { swell.connect(v.out); return; } const g = v.mood = sndAdd(v, v.a.createGain()); g.gain.value = 1; dayGroundBus(v, swell, g); g.connect(v.out); };
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'src/grounds.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      let seed = 1; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }, real = Math.random;
      const db = p => 10*Math.log10(Math.max(1e-12, p)), pw = (d, a, b) => { let s = 0; const i0 = Math.floor(a*rate), i1 = Math.floor(b*rate); for (let i = i0; i < i1; i++) s += d[i]; return s/(i1 - i0); };
      const loud = (d, a, b) => { const n = Math.floor(rate*0.4), i0 = Math.floor(a*rate); let s = 0, best = 0, at = a; for (let i = i0; i < Math.min(d.length, Math.floor(b*rate)); i++) { s += d[i]; if (i - n >= i0) s -= d[i - n]; if (s > best) { best = s; at = (i - n + 1)/rate; } } return [db(best/n), Math.max(a, at)]; };
      const go = async (C, o) => { seed = o.seed; Math.random = rnd; const a = new OfflineAudioContext(2, rate*10, rate); sndNoiseMake(a); const bus = sndBus(a);
        if (o.bed) { window.__day = C.ground ? { ground:DAY_GROUNDS[C.ground] } : null;
          const V = bedBuild(a, bus.input, false, { e:C.e, tense:0, t:0, sink:-1 }); window.__day = null;
          const P = { swell:V.swell.gain, crowd:V.crowd.gain, tone:V.tone.frequency, rouse:V.rouse && V.rouse.gain, murmur:V.murmur && V.murmur.gain, mood:V.mood && V.mood.gain };
          for (const [k, { init, ev }] of Object.entries(C.params)) { const p = P[k]; p.setValueAtTime(init, 0);
            for (const [ty, v, t, c] of ev) { if (ty === 'cancel') p.cancelScheduledValues(v); else if (ty === 'set') p.setValueAtTime(v, t); else if (ty === 'lin') p.linearRampToValueAtTime(v, t); else if (ty === 'exp') p.exponentialRampToValueAtTime(v, t); else p.setTargetAtTime(v, t, c); } } }
        if (o.snd) C.sounds.forEach(([t, k], i) => a.suspend(Math.round(t*rate/128)*128/rate).then(() => { try { seed = o.seed + 99 + i; sndStart(a, bus.input, k); } finally { a.resume(); } }));
        const b = await a.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), d = new Float32Array(L.length); Math.random = real;
        for (let i = 0; i < L.length; i++) d[i] = (L[i]*L[i] + R[i]*R[i])/2;   // the power of the two sides: the same wherever the ground's panner leans
        return d; };
      const out = [];
      for (const C of CASES) { const r = { name:C.name, kind:C.kind, ground:C.ground, full:0, lead:0, over:0, same:0, pull:0, after:0 }, n = 4, at = C.at;
        for (let i = 0; i < n; i++) { const s = 500 + i*1000, bed = await go(C, { seed:s, bed:true }), snd = await go(C, { seed:s, snd:true }), mix = await go(C, { seed:s, bed:true, snd:true });
          const [sl, sp] = loud(snd, at, at + 4.5), [fl] = loud(bed, 1.6, at), [ol] = loud(bed, at, at + (C.kind === 'try' ? 4.5 : 2.2));
          r.full += fl/n; r.lead += (sl - fl)/n; r.over += (sl - ol)/n; r.same += (db(pw(snd, sp, sp + 0.4)) - db(pw(bed, sp, sp + 0.4)))/n;
          let pull = 0; for (let x = at; x < 9.8; x += 0.1) pull = Math.min(pull, db(pw(mix, x, x + 0.1)) - db(pw(bed, x, x + 0.1) + pw(snd, x, x + 0.1)));
          r.pull += pull/n; r.after += (db(pw(mix, at + 5, at + 6.3)) - db(pw(bed, at + 5, at + 6.3) + pw(snd, at + 5, at + 6.3)))/n; }
        out.push(r); }
      return JSON.stringify(out); })();0` });
    const mx = JSON.parse((await snd.send('Runtime.evaluate', { expression:'window.__mix', awaitPromise:true, returnByValue:true })).result.result.value);
    const f = x => x.toFixed(1), calm = r => r.pull > -3 && Math.abs(r.after) < 1, tries = mx.filter(r => r.kind === 'try'), shots = mx.filter(r => r.kind !== 'try');
    console.log('The crowd in a match, through the bus in stereo, dB (the crowd\'s loudest 400 ms before; the sound over it: before, while it plays, in its own loudest 400 ms; the limiter\'s pull; the crowd after): ' + mx.map(r => `${r.name} ${f(r.full)}, ${f(r.lead)}, ${f(r.over)}, ${f(r.same)}, ${f(r.pull)}, ${f(r.after)}`).join('; '));
    // the four grounds the review measured (a915b06: the roar 10.8 and 10.0 at a club ground, 9.5 and 8.7 late in a one-score game, 7.1 and 6.5 at an
    // international ground and 5.6 and 5.0 late there): every one 6 or more, both ways
    const dir = tries.filter(r => r.ground);
    ok(dir.length === 4 && dir.every(r => r.lead >= 6 && r.over >= 6 && calm(r)), `a try in a match you play, at a club ground and an international one, late in a one-score game or not: the roar 6 dB or more over the crowd at full cry and over the crowd while it plays, and the limiter does not pump (${dir.map(r => r.name + ' ' + f(r.lead) + ' and ' + f(r.over) + ', pull ' + f(r.pull) + ', after ' + f(r.after)).join('; ')})`);
    // with no director (AI v AI), as the game moves the crowd through it (the excitement letting go to 0.55 under the roar): a915b06 6.6 and 5.5
    const ai = tries.find(r => !r.ground);
    ok(ai && ai.lead >= 6 && ai.over >= 6 && calm(ai), `and with no director (AI v AI), the crowd as the game moves it: ${f(ai.lead)} and ${f(ai.over)}, pull ${f(ai.pull)}, after ${f(ai.after)}`);
    // a cheer (a conversion, a line break near the line, the relief at a home turnover) or a groan (a missed kick, a home attack lost 3m out): with no director, at
    // a club ground and an international one. a915b06: a line break's cheer 2.8 dB under the crowd with no director and 2.0 over it at an international ground
    ok(shots.length === 15 && shots.every(r => r.same >= 3 && calm(r)), `every cheer and groan 3 dB or more over the crowd at the moment it plays, and the limiter does not pump (${shots.map(r => r.name + ' ' + f(r.same)).join('; ')})`); }
  await snd.close();
} finally { if (context) await browser.close(); else browser.kill('SIGKILL'); server.close(); }
console.log((failed ? `Home fit: ${passed} passed, ${failed} failed` : `Home fit: ${passed} checks passed`) + (PENDING.length ? ` · ${PENDING.length} pending for the builders: ${PENDING.join('; ')}` : ''));
process.exit(failed ? 1 : 0);
