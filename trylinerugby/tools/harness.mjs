// Loads the game's page and local script into Node with a stub DOM,
// so the match engine can run headless. Exports the engine handle, a scripted
// "average player", and its duel and goal-kick behaviour. SEED=n makes runs repeatable.
import { readGameSource } from './source.mjs';

// GAME=path loads another copy of the game (a pinned snapshot, or a scratch copy with one line reverted)
const html = readGameSource();
let js = html.match(/<script>([\s\S]*)<\/script>/)[1];
// BURST='{ ok:[1.12,2.0], perfect:[1.18,2.5], knock:[1.08,1.2] }' tries other duel bursts without editing the game
if (process.env.BURST) js = js.replace(/const BURST = \{[^}]*\};/, `const BURST = ${process.env.BURST};`);
// GKTUNE='{"band":[0.15,0.13,0.10]}' tries other goal-kick levers the same way
if (process.env.GKTUNE) js = js.replace('// GKTUNE', 'Object.assign(KICK, ' + process.env.GKTUNE + ');');
// EASY_AIM=preset: Easy's arrow handed the wind-corrected aim with its band fixed there, as before 20 Dec 2026 (the arrow on the posts), so
// kickBot kicks it as handed (below): the proof behind every fingerprint re-pinned for it, which gives each old pin back exactly. An older
// build (GAME=) already hands it, and kickBot reads that from the aim, so its pins need no flag
if (process.env.EASY_AIM === 'preset' && js.includes("if (g.aid === 'path' && M.kids) {")) {
  const cut = js.replace("if (g.aid === 'path' && M.kids) {", "if (g.aid === 'path') {").replace("if (g.aid === 'path' && g.type !== 'drop' && !g.cpu) bandOf(g, aim);", '');
  if (cut.includes('!g.cpu) bandOf(g, aim)')) throw new Error('EASY_AIM=preset: the Easy band line is not in the build');
  js = cut;
}
// CLUB_RATED=off rates no club from its table (every list's own abilities, as before the teams builder), the proof behind a re-pin;
// CLUB_RATED=band is the table as the teams builder left it (5e0aa24: main's band, 61 to 75, Farnham 75, Scotland and Quins as written),
// the proof behind the real order's re-pins; CLUB_RATED='{"HAS":67}' tries other club ratings the same way
export const CLUB_BAND = {
  NTH:75, BTH:72, EXE:72, LEI:72, LNO:70, BRS:70, SAL:67, GLO:67, LWE:67, NCL:67,
  TLS:75, MPL:72, PAR:72, PAU:72, NAN:72, LRO:70, CLE:70, BOR:70, TLN:70, CAS:70, LYO:67, BAY:67, PGN:67, MTB:67,
  DUB:75, GLA:72, LIM:72, CDF:70, GAL:70, BEL:70, SWA:70, EDI:67, TRE:67, LLA:67, NPT:67, PRM:67,
  CPT:72, PRE:72, JHB:70, DUR:70, KIM:67, BLM:67, MBO:67,
  BRI:70, CAN:70, PTH:70, SYD:67, MEL:67, ADL:67, DUN:67,
  EAL:67, BED:67, COV:67, WOR:67, CHN:67, HPY:67, CWL:67, DON:67, NOT:64, AMP:64, CAL:64, RIC:64, CAM:64,
  FAR:75, WIM:72, IRO:72, GUI:70, COB:70, WEY:70, ORU:67, KIN:64, HAS:64, ALD:64, GDN:61,
  EFF:64, WAN:61, EGH:61, MER:61, MIT:61, FEL:61,
};
{
  const v = process.env.CLUB_RATED, wipe = 'for (const k in CLUB_RATED) delete CLUB_RATED[k];' + (js.includes('const LOCAL_RATED = {};') ? ' for (const k in LOCAL_RATED) delete LOCAL_RATED[k];' : '');   // the county clubs' ratings (LOCAL) too
  if (v) js = js.replace('// CLUB_TUNE', v === 'off' ? wipe : v === 'band' ? wipe + ' Object.assign(CLUB_RATED, ' + JSON.stringify(CLUB_BAND) + ');' : 'Object.assign(CLUB_RATED, ' + v + ');');
}
// NEW_LISTS=off leaves PR #14's England 2 and Counties off the team lists (ALL_TEAMS as before them: the menu demo draws from it), the
// other half of that proof
if (process.env.NEW_LISTS === 'off') js = js.replace(/\n  \{ key:'en2'[^\n]*/, '').replace(/\n  \{ key:'cty'[^\n]*/, '');
// LOCAL='{"on":false}' builds the game without the county clubs (src/data.js, src/clubs-local.js: the game is exactly 1.6, b9fa00d, draw for draw
// and screen for screen: the proof behind every re-pin since, each kept at its pin as BEFORE_LOCAL). Deep-merged, as the levers below. It acts
// as the game loads, so a proof runs a spawned copy (offRun). LOCAL='{"view":false}' keeps the county clubs and puts Aldershot back in
// Surrey's draws, as 7c864c2 had it (listPlays, src/data.js): the proof behind the review's re-pins (BEFORE_VIEW), offRun(url, { LOCAL:... })
// LOCAL='{"rerate":false}' keeps the county clubs and puts back 8089294's ratings (National League 61 with Regional 1's top, Farnham 61),
// before the owner's rerating of 14 Nov 2026 (src/ratings.js, LOCAL_RERATE): the proof behind the rerating's re-pins (BEFORE_RERATE)
if (process.env.LOCAL) { const cut = js.replace('// LOCAL_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(LOCAL, ${process.env.LOCAL}); }`); if (cut === js && !process.env.GAME) throw new Error('LOCAL: no LOCAL_TUNE in the build'); js = cut; }
// WORLD='{"on":false}' builds the game without the world's amateur leagues (src/data.js, src/clubs-world.js: France's, Spain's, Italy's, Japan's
// and Argentina's, 21 Dec 2026): the team lists, the ladder, the ratings and every draw as they were before them. It acts as the game loads,
// so a proof runs a spawned copy. Deep-merged, as the levers below
if (process.env.WORLD) { const cut = js.replace('// WORLD_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(WORLD, ${process.env.WORLD}); }`); if (cut === js && !process.env.GAME) throw new Error('WORLD: no WORLD_TUNE in the build'); js = cut; }
// KITS='{"on":false}' draws every side plain or hooped exactly as 1.7 (02b9700): no design or third colour on any club, icon, sprite or
// close-up (src/data.js, src/kit-design.js; the proof behind tools/kits.mjs's BEFORE_KITS, run as KITS_CHILD with GAME=<02b9700's index.html>).
// It acts as the game loads, so a proof runs a spawned copy. Deep-merged, as the levers below
if (process.env.KITS) { const cut = js.replace('// KITS_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(KITS, ${process.env.KITS}); }`); if (cut === js && !process.env.GAME) throw new Error('KITS: no KITS_TUNE in the build'); js = cut; }
// NAT_MORE='{"on":false}' builds the game without the nations beyond the twelve (src/data.js: Tonga and Samoa, and their unions): build 12's
// fourteen nations exactly, draw for draw and screen for screen, the proof behind every re-pin they moved (each kept as MORE_ON ? new : old).
// NAT_MORE='{"drop":["SAM"]}' takes Samoa out alone (Tonga alone). It acts as the game loads, so a proof runs a spawned copy (offRun, whose
// children all run with it off). Deep-merged, as the levers below
if (process.env.NAT_MORE) { const cut = js.replace('// NAT_MORE_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(NAT_MORE, ${process.env.NAT_MORE}); }`); if (cut === js && !process.env.GAME) throw new Error('NAT_MORE: no NAT_MORE_TUNE in the build'); js = cut; }
// RESULTS='{"on":false}' builds the game without the real results (src/results.js: no file read, no result line, no Form): with no table it is
// the game as before draw for draw, on or off, the proof tools/results-game.mjs runs. RESULTS='{"table":{...},"now":"2026-11-17"}' loads a
// results.json table and a fixed UK date as the game loads (T.real.set does the same afterwards). Deep-merged, as the levers below
if (process.env.RESULTS) { const cut = js.replace('// RESULTS_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(RESULTS, ${process.env.RESULTS}); }`); if (cut === js && !process.env.GAME) throw new Error('RESULTS: no RESULTS_TUNE in the build'); js = cut; }
// MAUL='{"on":false}' turns the maul off (the build before it exactly: b706c3e on its branch; on wt/pr14int the pressure merge, and with PRESSURE='{"on":false}' as well 0b1293c: the proof behind every re-pin since); MAUL='{"cpu":{"base":0.1}}' tries other levers. Deep-merged, as the contact levers below
if (process.env.MAUL) js = js.replace('// MAUL_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(MAUL, ${process.env.MAUL}); }`);
// REPLAY3D='{"on":false}' draws every try and tackle replay in 2D, as before src/replay-3d.js
if (process.env.REPLAY3D) js = js.replace('// REPLAY3D_TUNE', `Object.assign(REPLAY3D, ${process.env.REPLAY3D});`);
// SCENE3D='{"on":false}' draws every close-up in 2D and leaves the jackal out, as before src/scenes-3d.js
if (process.env.SCENE3D) js = js.replace('// SCENE3D_TUNE', `Object.assign(SCENE3D, ${process.env.SCENE3D});`);
// LOOK3D='{"on":false}' is every 3D picture as it was before src/look-3d.js; '{"wet":false}' leaves out one part of it
if (process.env.LOOK3D) js = js.replace('// LOOK3D_TUNE', `Object.assign(LOOK3D, ${process.env.LOOK3D});`);
// GROUND3D='{"on":false}' keeps the club's ground the flat picture, as before src/ground-3d.js
if (process.env.GROUND3D) js = js.replace('// GROUND3D_TUNE', `Object.assign(GROUND3D, ${process.env.GROUND3D});`);
// EDGE='{"on":false}' turns the edge off (src/edge.js: Easy against the CPU plays exactly as 90353c3, the build before it, draw for draw: the
// proof behind every re-pin since); EDGE='{"hold":0.9,"fire":{"need":3}}' tries other levers. Deep-merged, as the contact levers below
if (process.env.EDGE) js = js.replace('// EDGE_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(EDGE, ${process.env.EDGE}); }`);
// SPACE='{"on":false}' turns off the moment on the ball after a pick-up (src/space.js: Adults plays exactly as 32a8e74, draw for draw)
if (process.env.SPACE) js = js.replace('// SPACE_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(SPACE, ${process.env.SPACE}); }`);
// KNOCK='{"on":false}' turns the knock-on levers off (src/knock.js: the game plays exactly as 20cbcaf, the build before them, draw for draw:
// the proof behind every re-pin since); KNOCK='{"base":0.6}' tries other levers. Deep-merged, as the contact levers below
if (process.env.KNOCK) js = js.replace('// KNOCK_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(KNOCK, ${process.env.KNOCK}); }`);
// PASS_LEN='{"on":false}' turns off the hold setting the pass's length (src/passing.js: the game plays exactly as 32643fa, the build before it, draw for draw)
if (process.env.PASS_LEN) js = js.replace('// PASS_LEN_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(PASS_LEN, ${process.env.PASS_LEN}); }`);
// CALLS='{"on":false}' turns the possession calls and the interception rules off (src/calls.js) and CHASE='{"on":false}' the kick chase
// (src/chase.js): both off, the game plays exactly as b4a25d5, the build before them, draw for draw (the proof behind every re-pin since,
// each kept at its pin as BEFORE_CALLS_CHASE or as the tool names it); the calls off alone plays as wt/chase (fc90ec0) and the chase off
// alone as wt/calls (a032b3a), each feature's own pin (WITH_CHASE, WITH_CALLS). CALLS='{"release":1.0}' and CHASE='{"pace":1.1,"react":0.3}'
// try other levers. Deep-merged, as the contact levers below
if (process.env.CALLS) js = js.replace('// CALLS_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(CALLS, ${process.env.CALLS}); }`);
if (process.env.CHASE) js = js.replace('// CHASE_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(CHASE, ${process.env.CHASE}); }`);
// PICKS='{"on":false}' puts the interceptions back as often as before 25 Dec 2026, draw for draw; '{"share":{"cpu":0.6}}' tries another size (src/calls.js)
if (process.env.PICKS) js = js.replace('// PICKS_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; deep(PICKS, ${process.env.PICKS}); }`);
// CHASE_LATE=off builds the game without the catching side's late start (matchTargets' chaseLate line, src/movement.js): at react 0, as
// the chase ships, the game plays exactly as this build, draw for draw (tools/chase.mjs section 0, the proof that the path is a no-op there)
if (process.env.CHASE_LATE === 'off') { const cut = js.replace(/\n  if \(mode === 'kick' && chaseLate\(att\)\)[^\n]*/, ''); if (cut === js) throw new Error('CHASE_LATE=off: the late-start line is not in the build'); js = cut; }
// CONTACT='{"bind":0.3}' RUCK='{"flatBase":0.09}' SPRINT='{"mul":[1.25,1.25,1.2]}' RUNON='{"cpu":0.6}' PASS_FLIGHT='{"kids":1.4}' SUPPORT='{"mark":4}' MOVES='{"step":{"push":4}}' DUEL_SLOW='{"rate":1}' TDUEL='{"hold":0.3}' PRESSURE='{"on":false}' RUCKPICK='{"on":false}' deep-merge into the contact, ruck, Sprint, passing, pass flight, support, open-play move, duel slow-motion, Tackle duel trigger, pressure and ruck picker levers
// (RUCKPICK off: the ruck picker as 8fb3bc0 (1.10), the nearest man to the mark and a stick that places him anywhere, draw for draw: the proof behind 1.10.1's re-pins)
{
  const tune = ['CONTACT', 'RUCK', 'SPRINT', 'RUNON', 'PASS_FLIGHT', 'SUPPORT', 'MOVES', 'DUEL_SLOW', 'TDUEL', 'PRESSURE', 'RUCKPICK', 'DIFF'].filter(k => process.env[k]).map(k => `deep(${k}, ${process.env[k]});`).join(' ');
  if (tune) js = js.replace('// CONTACT_TUNE', `{ const deep = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? deep(Object.assign({}, a[k]), v) : v; return a; }; ${tune} }`);
}

let seedState = null;
const mulberry = () => { seedState = seedState + 0x6D2B79F5 | 0; let t = Math.imul(seedState ^ seedState >>> 15, 1 | seedState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
if (process.env.SEED) { seedState = +process.env.SEED >>> 0; Math.random = mulberry; }   // swapped in before the game captures Math.random
/* A tool run again with the county clubs off (LOCAL='{"on":false}': 1.6), as LOCAL_CHILD: the child runs the checks of 1.6's world (the older
   pins' chain, which it alone can check: LOCAL acts as the game loads), prints its pin as its last line and exits. Every re-pin LOCAL moved
   checks its 1.6 pin (BEFORE_LOCAL) this way first. { last, fails }: that line, and any FAIL lines the child printed. Every child proves a world
   older than 1.10.1, so it runs with the ruck picker as it was then (RUCKPICK off: 8fb3bc0's, draw for draw) unless env says otherwise, and
   every child proves a world before Tonga and Samoa, so it runs with NAT_MORE off (the fourteen nations) unless env says otherwise, and
   every child proves a world before the hold set the pass's length, so it runs with PASS_LEN off (32643fa's passing) unless env says otherwise, and
   every child proves a world before a won Get Past came back just past the tackler, so it runs with MOVES.past off (the old exit, 19 Dec 2026)
   unless env says otherwise, and every child proves a world before the world's amateur leagues, so it runs with WORLD off (21 Dec 2026)
   unless env says otherwise. */
export async function offRun(fileUrl, env = {}) {
  const { spawnSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url');
  const out = spawnSync(process.execPath, [fileURLToPath(fileUrl)], { env:{ ...process.env, LOCAL:'{"on":false}', RUCKPICK:'{"on":false}', NAT_MORE:'{"on":false}', PASS_LEN:'{"on":false}', MOVES:'{"past":{"on":false},"run":{"on":false}}', WORLD:'{"on":false}', LOCAL_CHILD:'1', ...env }, encoding:'utf8', maxBuffer:64*1024*1024 });
  const lines = ((out.stdout || '') + (out.stderr || '')).trim().split('\n').filter(Boolean);
  return { last:(out.stdout || '').trim().split('\n').filter(Boolean).pop() || '', fails:lines.filter(l => /^FAIL|Error/.test(l)), status:out.status };
}
export const LOCAL_CHILD = !!process.env.LOCAL_CHILD;
export function reseed(s) { if (seedState == null) throw new Error('reseed needs SEED'); seedState = s >>> 0; }
let rndN = 0;                                     // every Math.random the game draws is counted, so a test can prove a stretch draws none
{ const base = Math.random; Math.random = () => { rndN++; return base(); }; }
export const rndCalls = () => rndN;
const noop = () => {};
// every ctx method call and property set reaches globalThis.__ctxSpy(name, args) when a test installs one
const spy = k => (...args) => { if (globalThis.__ctxSpy) globalThis.__ctxSpy(k, args); };
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop: noop }) : k === 'globalAlpha' ? 1 : spy(k)),
  set: (t, k, v) => { if (globalThis.__ctxSpy) globalThis.__ctxSpy(k, [v]); return true; } });
// an element stub that remembers its classes, custom properties and click listeners, so a test can read what updateHud set and
// press a card's buttons (el.click() runs the game's own handlers); document.querySelectorAll knows the modals and the screens by id
const el = id => {
  const cls = new Set(), props = {}, L = {}; let html = '';
  return {
    id, style: { setProperty: (k, v) => { props[k] = String(v); }, getPropertyValue: k => props[k] || '' },
    classList: { add: (...a) => a.forEach(c => cls.add(c)), remove: (...a) => a.forEach(c => cls.delete(c)), toggle: (c, on) => { if (on == null) on = !cls.has(c); if (on) cls.add(c); else cls.delete(c); return on; }, contains: c => cls.has(c) },
    addEventListener: (type, fn) => { (L[type] ||= []).push(fn); }, click() { for (const fn of L.click || []) fn({ preventDefault: noop }); },
    fire(type, ev) { for (const fn of L[type] || []) fn(Object.assign({ preventDefault: noop }, ev)); },   // any listener the game added (the stick zone's pointer events, say), with the event a test shapes
    getContext: () => ctx2d, children: [], dataset: {}, querySelectorAll: () => [], appendChild: noop, setPointerCapture: noop, insertAdjacentHTML: noop,
    ariaLabel: '', setAttribute(k, v) { if (k === 'aria-label') this.ariaLabel = String(v); },   // kept, and read by the property a browser gives it too: what a page's title says in full (hcTitle, src/ui-coach.js)
    set innerHTML(v) { html = String(v); }, get innerHTML() { return html; },   // kept, so a test can read the markup the game wrote (the tutorial's keycaps)
    rect: null, getBoundingClientRect() { return this.rect || { left:0, top:0, right:0, bottom:0, width:0, height:0 }; },   // no layout here: a test sets el.rect to a measured box where the game reads one (the hints card under the plates)
    textContent: '', hidden: false, disabled: false,
  };
};
const els = {};
const MODALS = ['m-pen', 'm-break', 'm-pause', 'm-tut', 'm-practice'], SCREENS = ['s-home', 's-teams', 's-build', 's-hub', 's-help', 's-join', 's-practice'];
// the home and team screens' rows (.seg[data-key]): one stub a row, with its data-key and a child button for each of the row's own (Hints On and Off, Camera's four),
// so the game wires its handlers and a test can press any of them. The Settings row and the pause card's Camera row are a stub each, in page order (segOf)
const SEGS = [...html.matchAll(/<div class="seg" data-key="([a-z]+)"[^>]*>([\s\S]*?)<\/div>/g)].map((m, n) => { const seg = el('seg-' + m[1] + '-' + n); seg.dataset.key = m[1]; seg.children = [...m[2].matchAll(/<button\b/g)].map((_, i) => el('seg-' + m[1] + '-' + n + '-' + i)); if (seg.children.length < 2) seg.children = [el('seg-' + m[1] + '-' + n + '-0'), el('seg-' + m[1] + '-' + n + '-1')]; return seg; });
export const segOf = (key, nth = 0) => SEGS.filter(s => s.dataset.key === key)[nth];
for (const s of [0, 1]) { const seg = els['pz-h' + s] = el('pz-h' + s); seg.children = [el('pz-h' + s + '-0'), el('pz-h' + s + '-1')]; }   // the pause card's Hints rows have their On and Off buttons, so the game wires them and a test can press one
// document listeners are kept and never fired on their own, as the window's below: fireDoc('visibilitychange') or fireDoc('touchend', ev) drives them from a test
const docListeners = {};
export const fireDoc = (type, ev) => { for (const fn of docListeners[type] || []) fn(ev || {}); };
// What the ? of a page says (PAGE_HELP, src/page-help.js): helpSays('money') presses it as a finger would and returns the card's words, '' where no card came. The rules a page used to say are read here now
export const helpSays = id => {
  const q = { dataset:{ help:id }, focus:noop, closest:s => (s === '[data-help]' ? q : null) }, card = document.getElementById('m-hkey'), list = document.getElementById('hk-keylist'); card.hidden = true; list.innerHTML = '';
  fireDoc('click', { type:'click', target:q, preventDefault:noop, stopPropagation:noop, stopImmediatePropagation:noop }); if (card.hidden) return '';
  const says = list.innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); document.getElementById('hk-keyclose').click(); return says;
};
globalThis.document = { getElementById: id => (els[id] ||= el(id)), querySelectorAll: sel => (sel === '.modal' ? MODALS : sel === '.screen' ? SCREENS : []).map(id => (els[id] ||= el(id))).concat(sel === '.seg[data-key]' ? SEGS : []), addEventListener: (type, fn) => { (docListeners[type] ||= []).push(fn); }, createElement: () => el(''), createTextNode: () => ({}), hidden: false };
globalThis.window = globalThis;
globalThis.innerWidth = 844; globalThis.innerHeight = 390; globalThis.devicePixelRatio = 2;
// window listeners are kept and never fired on their own: fire('gamepadconnected', { gamepad }) or fire('blur') drives them from a test
const listeners = {};
globalThis.addEventListener = (type, fn) => { (listeners[type] ||= []).push(fn); };
export const fire = (type, ev) => { for (const fn of listeners[type] || []) fn(ev || {}); };
// padStub([gp, ...]) is what navigator.getGamepads() returns from then on: plain objects shaped like a Gamepad ({ index, mapping, buttons:[{ pressed, value }], axes, connected })
export function padStub(pads) { navigator.getGamepads = () => pads; }
globalThis.requestAnimationFrame = noop;
// SAVE='{"settings":{"cam":0}}' boots the game on that save. Only tryline.v1 answers (20 Dec 2026, several players: src/players.js reads its index
// and parked saves under other keys, and a save's JSON for every key would be taken for them); removeItem, key and length as a browser's
globalThis.localStorage = { getItem: k => (k === 'tryline.v1' ? process.env.SAVE || null : null), setItem: noop, removeItem: noop, key: () => null, length: 0 };
// sessionStorage (Who's Playing?'s quiet flag and the setup's draft across a language's reload): an empty one of the tools' own, whatever Node has
{ const mem = new Map(); Object.defineProperty(globalThis, 'sessionStorage', { configurable:true, writable:true, value:{ getItem:k => (mem.has(k) ? mem.get(k) : null), setItem:(k, v) => { mem.set(k, String(v)); }, removeItem:k => { mem.delete(k); }, clear:() => mem.clear() } }); }
globalThis.getComputedStyle = () => ({ fontSize: "24px" });
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop, addListener: noop });
// The tools read the English game whatever this computer speaks. GAME_LANG=fr runs one in another language, GAME_LANG=xx in brackets: ⟦every phrase that went through T_⟧ (src/lang.js)
Object.defineProperty(globalThis.navigator, 'languages', { value:['en-GB'], configurable:true });
new Function(js)();

export const T = window.__tryline;
export const MORE_ON = !!(T.teams.NAT_MORE && T.teams.NAT_MORE.on && T.teams.NATIONS.some(t => t.more));   // the nations beyond the twelve are in the game (NAT_MORE, src/data.js)
if (process.env.GAME_LANG && T.lang) T.lang.set(process.env.GAME_LANG);
/* The owner's rerating (LOCAL rerate, 14 Nov 2026: Regional 1 and every level under it a step down) moved every pin a Local club plays in.
   LOCAL_ON and RERATE say which world a run is in. rerateProofs(url, before, ok): a re-pinned tool's proofs, each in a child (offRun),
   both giving its pin from before, `before`: LOCAL off (1.6, b9fa00d, every older pin in its chain checked there too), and the rerating
   off (8089294, the county clubs at their first ratings). A tool whose 8089294 pin is not 1.6's passes it as `was`. */
export const LOCAL_ON = !!(T.local && T.local.LOCAL.on), RERATE = LOCAL_ON && !!T.local.LOCAL.rerate;
export async function rerateProofs(fileUrl, before, ok, was = before) {
  const tell = r => (r.fails.length ? '; ' + r.fails.join('; ') : '');
  const off = await offRun(fileUrl);
  ok(!off.fails.length && off.last === before, `with the county clubs off (LOCAL), as 1.6 (b9fa00d), and every older pin as before (${off.last}, pinned ${before}${tell(off)})`);
  if (!RERATE) return;
  const r = await offRun(fileUrl, { LOCAL:'{"rerate":false}' });
  ok(!r.fails.length && r.last === was, `with the rerating off (LOCAL rerate), as 8089294 (${r.last}, pinned ${was}${tell(r)})`);
}
/* Adults' moment on the ball after a pick-up (src/space.js, 2026-12-16) came after every build the fingerprints are pinned to, so they
   are taken with it off: withoutSpace(fn) is fn, run that way. The rest of each tool runs with it on; tools/space.mjs pins it on. */
/* The hold setting the pass's length (PASS_LEN, src/passing.js, 2026-12-19) came after every build the fingerprints are pinned to as well, and it
   moves every match a pass is thrown in, AI v AI included, so they are taken with it off too: withoutPassLen(fn) is fn, run that way, and
   withoutSpace runs with both off. The rest of each tool runs with it on; tools/pass-length.mjs pins it on, and off as 32643fa. */
export const withoutPassLen = fn => (...a) => { const P = T.contact && T.contact.PASS_LEN, on = !!(P && P.on); if (P) P.on = false; try { return fn(...a); } finally { if (P) P.on = on; } };
export const withoutSpace = fn => withoutPassLen((...a) => { const S = T.space && T.space.SPACE, on = !!(S && S.on); if (S) S.on = false; try { return fn(...a); } finally { if (S) S.on = on; } });
/* The ruck's Use It (19 Dec 2026, RUCKPICK in src/duels.js) narrowed the pick-up box from 5/4/3m to 4/3/2m and gave Adults and up the Use It
   call, so a pin taken from an older build's bundle and claimed draw for draw holds only with the ruck as it was: ruckBeforeUseIt(fn) is fn,
   run with the box at 5/4/3m and no Use It, what RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives. Pins of the game as it ships are re-pinned. */
export const ruckBeforeUseIt = fn => (...a) => { const R = T.contact && T.contact.RUCKPICK, was = R && { wide:R.wide, useIt:R.useIt }; if (R) { R.wide = [5, 4, 3]; R.useIt = 0; } try { return fn(...a); } finally { if (R) Object.assign(R, was); } };
/* A won Get Past's hand-back (19 Dec 2026, MOVES.past in src/duels.js: the owner, "Line breaks jolt the player too far forward from the line")
   puts the runner just past the tackler and builds the burst over 0.5s, so every match with a won Get Past in it moves. A pin taken from an older
   build and claimed draw for draw holds only with the old exit: getPastBefore(fn) is fn, run with MOVES.past off, what MOVES='{"past":{"on":false}}'
   gives. Pins of the game as it ships are re-pinned. */
export const getPastBefore = fn => (...a) => { const X = T.contact && T.contact.MOVES && T.contact.MOVES.past, was = X && X.on; if (X) X.on = false; try { return fn(...a); } finally { if (X) X.on = was; } };
/* The runner's moves (24 Dec 2026, MOVES.run in src/duels.js) took the place of the flick and the pull back at every level, so
   every match the bot plays moves: its swerves no longer make Side Steps. flickInputs() turns MOVES.run off for the rest of the process, what
   MOVES='{"run":{"on":false}}' gives, which is c23dc3a draw for draw (tools/running-moves.mjs section 8). A tool whose pins are older calls
   it first, so each pin holds as it was taken and none was re-pinned. The game as it ships is pinned in tools/running-moves.mjs. */
export const flickInputs = () => { const X = T.contact && T.contact.MOVES && T.contact.MOVES.run, H = T.traits && T.traits.TRAIT && T.traits.TRAIT.handoff; if (X) X.on = false; if (H && 'minis' in H) H.minis = true; const P = T.calls && T.calls.PICKS; if (P) P.on = false; };   // and the Hand-Off star back in Minis, with its Fend: the same pins are older than its going too; and the interceptions as often as before 25 Dec 2026 (PICKS, src/calls.js), which the same pins are older than as well (tools/calls.mjs pins the cut itself)
// The old one-player fingerprints predate team tactics and adaptive cover. Restore those
// match options after the UI starts a pinned match, before the first tick. Each new match sets its own options.
export function historicalOpposition() {
  T.M.cpuPlan = 'standard';
  T.M.adaptive = false;
}
/* Counties 5 Surrey spread by its table (1.9.3, the owner's "Spread by Table", 16 Nov 2026: PART_SUM, src/ratings.js): Wandsworth and
   Guildfordians 42, Egham and Merton 41, so every pin one of them plays in moved. SPREAD_OFF puts those four back at 40 (CLUB_RATED, the
   CLUB_TUNE line), which gives every side in the game exactly as b8c634e had it (tools/ratings.mjs section 2b pins that), so their abilities
   are the sole change. spreadProof(url, before, ok): a re-pinned tool run again in a child (offRun) with them back, giving its pin from
   before the spread, `before`. In the rerated world only: with LOCAL rerate off Counties 5 is 43, a whole sum, and nothing moved. */
export const SPREAD_OFF = '{"GDN":40,"WAN":40,"EGH":40,"MER":40}';
export async function spreadProof(fileUrl, before, ok) {
  if (!RERATE) return;
  const r = await offRun(fileUrl, { LOCAL:'{}', CLUB_RATED:SPREAD_OFF });
  ok(!r.fails.length && r.last === before, `with Counties 5 back at 40 (CLUB_RATED, the four spread sides at the floor: every side as b8c634e), as b8c634e (${r.last}, pinned ${before}${r.fails.length ? '; ' + r.fails.join('; ') : ''})`);
}
/* The ruck picker (1.10.1, RUCKPICK in src/duels.js): a human side's ruck picker from behind the ball and kept in a box near its base, so every
   pin a bot plays a human side's rucks in moved; AI v AI and the demo did not (no CPU ruck has a picker). ruckpickProof(url, before, ok): a
   re-pinned tool run again in a child (offRun) with the county clubs as they ship and RUCKPICK off, giving its pin from 8fb3bc0 (1.10),
   `before`, exactly. */
export async function ruckpickProof(fileUrl, before, ok) {
  const r = await offRun(fileUrl, { LOCAL:'{}', RUCKPICK:'{"on":false}' });
  ok(!r.fails.length && r.last === before, `with the ruck picker as 1.10 (RUCKPICK off), as 8fb3bc0 (${r.last}, pinned ${before}${r.fails.length ? '; ' + r.fails.join('; ') : ''})`);
}
export const camStart = T.debug.settings().cam;   // the camera this boot opened on, before the line below
T.debug.settings().cam = 0;                       // the tools write the stick in world directions, so they play on Top unless they ask for a behind view (camera.mjs does, with its own turn)
if (T.debug.TUT_IDS) T.debug.settings().tut = T.debug.TUT_IDS.slice(); else T.debug.settings().duelSeen = T.debug.settings().kickSeen = true;   // the tools play as a player who has had the tutorial: no moment pauses, no first-time aid (tutorial.mjs empties it where it tests them); a GAME= snapshot from before the tutorial gets its old flags set the same way
if (T.debug.CONFIRM) T.debug.CONFIRM.gap = 0;            // the tools press a two-tap confirm twice in one turn; tools/career.mjs checks the gap itself
if (T.drills && T.drills.DRILL_IDS) T.debug.settings().drillSeen = T.drills.DRILL_IDS.slice();   // and who has seen every drill's Watch How, so a drill opens on its ready card (drilldemo.mjs empties it where it tests the demo)
if (T.debug.COACH_IDS) T.debug.settings().tips = T.debug.COACH_IDS.slice();   // and who has heard every coach line, so a tool's updateHud stays quiet (tutorial.mjs clears them where it tests the coach)
export const inputs = T.inputs;                   // one slot a seat; T.input is slot 0
const inp = T.input;
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const D2R = Math.PI/180;

// An average human in a duel: aims at the middle of the window with some
// spread, misses 5% outright, and bites on a feint, step or dummy half the time.
export function duelBot(d, sigma = +process.env.DUEL_SIGMA || 0.095) {
  if (!d.bot) {
    const centre = (d.win[0] + d.win[1]) / 2;
    const tricked = d.open0 !== d.open || d.stepDir || d.dummy || d.fakeAt != null;
    d.bot = { at: centre + gauss() * sigma, none: Math.random() < 0.05, fooled: !!tricked && Math.random() < 0.5,
      misread: d.kind === 'pass' && Math.random() < 0.10, done: false };
    if (d.bot.fooled && d.kind !== 'past' && d.kind !== 'pass') d.bot.at = centre - 0.30;
  }
  if (d.bot.done || d.bot.none || d.res || d.t < 0.3 || d.t < d.bot.at) return;
  d.bot.done = true;
  const slot = T.sides.inputOf(d.own);               // the timer acts from the owner's slot
  if (d.kind === 'past') slot.flick = d.bot.fooled ? d.open0 : d.open;
  else if (d.kind === 'pass') {
    // Pass when he comes at you, Dummy when he drifts to the runner; a fake or a misread flips it
    let dummy = !!d.drift;
    if (d.bot.fooled || d.bot.misread) dummy = !dummy;
    if (dummy) slot.bPressed = true; else slot.aPressed = true;
  } else slot.aPressed = true;
}

// An average human at a goal kick, driving the real input path. He reads the
// wind as well as his aid lets him, steers the arrow to his target, then holds
// Kick and lets go near the band's centre with a 60ms spread; 4% of releases
// are fumbles at a random moment. CPU kicks are watched, never skipped.
// o.m / o.aim force the release level or the aim target (tests).
// Easy (20 Dec 2026, the arrow now starts on the posts): he reads the bent path. He steers until its end dot sits inside the posts,
// stopping somewhere between 20% and 80% of the way from the centre to the near post's allowance (short of the middle, where the dot gives
// back the aim Easy handed him before), with half a degree of thumb; a dot already that far in he leaves alone. He reads the path as the game
// redraws it at each aim, at the band of that aim (aimAt). An arrow handed to him already aimed (Kids, EASY_AIM=preset, a build before it) he kicks with
// the old spread and the old draws exactly.
export function kickBot(c, o = {}) {
  const g = c.g, inp = c.inp || T.input;              // the kicker's slot
  if (g.watch || c.after || c.t <= 0.22) return;
  let b = g.bot;
  if (!b) {
    const line = g.aid !== 'path', reader = !line && g.aim === 0 && o.aim == null;   // the arrow on the posts: never exactly 0 when aimFor set it
    let aim;
    if (reader) aim = readPath(g);
    else {
      const ideal = T.kick.aimFor(g, g.ctr);
      const comp = !line ? 1 : g.di >= 2 ? 0.55 + 0.35*gauss() : 0.75 + 0.25*gauss();
      const sA = !line ? 0.35 : g.di >= 2 ? 0.9 : 0.7;
      aim = o.aim != null ? o.aim : Math.max(-30*D2R, Math.min(30*D2R, ideal*comp + sA*D2R*gauss()));
    }
    b = g.bot = { aim, tRel: 0 };
  }
  if (g.stage === 'aim') {
    const err = b.aim - g.aim;
    if (Math.abs(err) >= 0.003) { inp.jx = Math.sign(err) * Math.max(0.15, Math.min(1, Math.abs(err) / 0.05)); return; }
    inp.jx = 0;
    if (!inp.aDown) { b.tRel = planRelease(g, o, 0.060); inp.aPressed = inp.aDown = true; }   // an ignored release re-plans
  } else if (g.stage === 'power') {
    if (g.pt + 1.5*T.STEP >= b.tRel) inp.aDown = false;   // update adds a step before it sees the release, so this strikes on the step nearest tRel
  }
}
// Easy's path reader: the aim at which the band-centre path's end dot (what the close-up draws while aiming) is inside by u of the half gap.
// The dot is read at the band of each aim tried, on a copy (aimAt re-derives the band as he steers, so the game redraws the path there): the
// review of 20 Dec 2026 found the band at aim 0 read instead, so on a wide kick he could stop with the dot drawn outside the posts
// (6.7% of touchline conversions) while he thought it was in. PATH_READ=aim0 reads it that way again: the proof behind the pins re-pinned
// for the fix, which gives each of them back exactly
const PATH_AIM0 = process.env.PATH_READ === 'aim0';
function readPath(g) {
  const K = T.kick, k = K.KICK, half = (k.upR - k.upL)/2 - k.R;
  const endY = a => { const c = PATH_AIM0 ? g : { ...g }; if (!PATH_AIM0) K.aimAt(c, a); return K.crossOf(K.launchOf(c, c.ctr, a, 0)).y; };
  const y0 = endY(g.aim), lim = (0.2 + 0.6*Math.random())*half;
  let a = g.aim;
  if (Math.abs(y0 - 35) > lim) {                        // steer until the dot comes in to 35 +- lim, on the side it drifts to
    const want = 35 + Math.sign(y0 - 35)*lim;
    let lo = -0.6, hi = 0.6;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi)/2; if (endY(mid) < want) lo = mid; else hi = mid; }
    a = (lo + hi)/2;
  }
  return Math.max(-30*D2R, Math.min(30*D2R, a + 0.5*D2R*gauss()));
}
function planRelease(g, o, sig) {
  if (o.m != null) return o.m * g.fill + 1e-6;
  let t = g.ctr * g.fill + 0.012 + sig * gauss() - (o.ahead || 0);   // ahead: a player who knows they are slow lets go this much early
  if (Math.random() < 0.04) t = Math.random() * g.fill * 1.15;
  return t;
}
// The same man at a drop goal (Phase 2): the small button, timed from the meter's start, a wider aim spread.
export function dropBot(c, o = {}) {
  const g = c.g, inp = c.inp || T.input;              // the kicker's slot
  if (c.after || c.t <= 0.22) return;
  let b = g.bot;
  if (!b) {
    const ideal = T.kick.aimFor(g, g.ctr);
    b = g.bot = { aim: o.aim != null ? o.aim : Math.max(-30*D2R, Math.min(30*D2R, ideal + 1.0*D2R*gauss())), tRel: 0 };
  }
  const err = b.aim - g.aim;
  inp.jx = Math.abs(err) >= 0.003 ? Math.sign(err) * Math.max(0.15, Math.min(1, Math.abs(err) / 0.05)) : 0;
  if (g.stage === 'wait' && !inp.bDown) { b.tRel = planRelease(g, o, 0.065); inp.bPressed = inp.bDown = true; }
  else if (g.stage === 'hold') { if (!b.tRel) b.tRel = planRelease(g, o, 0.065); if (g.pt + 1.5*T.STEP >= b.tRel) inp.bDown = false; }   // as kickBot: the step nearest tRel
}

// Two player's close-up bots (twoplayer.mjs drives them explicitly; bot() below is one player's and is left exactly as it was).
// ownerBot: duelBot's timing on the timer's slot, with a reaction model: what the screen shows registers with him after a lag of
// N(react, sd) seconds, and he acts on the stance he had registered by his press, re-timing his press when a step or a dummy he
// has registered moves the window. 5% never press; 10% misread a Key Pass.
const shownOpen = c => (c.feintAt != null && c.t < c.feintAt + 0.06 ? c.open0 : c.open);   // the guarded side as drawn (the feint's animation is 0.12s; he reads it half way)
const shownDrift = c => (c.driftAt != null && c.t >= c.driftAt) || (c.fakeAt != null && c.t >= c.fakeAt && c.t < c.fakeAt + 0.26);   // a drift, or a fake while it still looks like one
export function ownerBot(c, o = {}) {
  const react = o.react == null ? 0.25 : o.react, sd = o.sd == null ? 0.05 : o.sd;
  if (!c.obot) c.obot = { noise: gauss()*(o.sigma || 0.095), none: Math.random() < 0.05, lag: Math.max(0.06, react + gauss()*sd), done:false, hist:[], centre:null, at:0, misread: c.kind === 'pass' && Math.random() < 0.10 };
  const b = c.obot;
  b.hist.push({ t:c.t, open:shownOpen(c), drift:shownDrift(c), centre:c.centre });   // what the screen shows, step by step
  let known = b.hist[0]; for (const h of b.hist) { if (h.t <= c.t - b.lag) known = h; else break; }   // the latest frame old enough to have registered
  if (known.centre !== b.centre) { b.centre = known.centre; b.at = known.centre + b.noise; }
  if (b.done || b.none || c.res || c.t < 0.3 || c.t < b.at) return;
  b.done = true;
  const slot = T.sides.inputOf(c.own);
  if (c.kind === 'past') slot.flick = known.open;
  else if (c.kind === 'pass') { let dummy = known.drift; if (b.misread) dummy = !dummy; if (dummy) slot.bPressed = true; else slot.aPressed = true; }
  else slot.aPressed = true;
}
// chooserBot: the other player's hand through the real input path (dev 'stick' writes his slot's stick, 'keys' presses his seat's own
// sideways keys through onKey). A stance from early in the cut; `trick` of the time a feint (Get Past) or a fake (Key Pass) that
// switches up to `late` seconds before the lock; a Tackle step 30%, a Block dummy 15%. { idle:true } never touches the slot.
export function chooserBot(c, o = {}) {
  if (o.idle || c.locked) return;
  const seat = T.sides.seatOfTeam(1 - c.own), inp = T.sides.inputOf(1 - c.own);
  if (!c.cbot) {
    const trick = o.trick == null ? 0.3 : o.trick, late = o.late == null ? 0.1 : o.late;
    c.cbot = { side: Math.random() < 0.5 ? -1 : 1, drift: Math.random() < 0.5, trick: Math.random() < trick, at: c.lock - Math.random()*late, step: Math.random() < 0.3, dummy: Math.random() < 0.15,
      dir: Math.random() < 0.5 ? -1 : 1, start: 0.04 + Math.random()*0.12, dev: o.dev || 'stick', key:null, pressed:false };
  }
  const b = c.cbot, t = c.t;
  const hand = x => {                                      // -1, 0, 1 through the chosen device
    if (b.dev === 'keys') {
      const sch = T.debug.seatScheme(seat), codes = sch === 'right' ? ['ArrowLeft', 'ArrowRight'] : ['KeyA', 'KeyD'], want = x < 0 ? codes[0] : x > 0 ? codes[1] : null;
      if (want === b.key) return;
      if (b.key) T.onKey({ code:b.key }, false);
      if (want) T.onKey({ code:want }, true);
      b.key = want;
    } else inp.jx = x;
  };
  if (c.kind === 'block') { if (b.dummy && !b.pressed && t >= b.start) { inp.bPressed = true; b.pressed = true; } return; }
  if (c.kind === 'tackle') { if (b.step && t >= (b.trick ? b.at : b.start)) hand(b.dir); return; }   // a trick step comes just before the lock, so the lock sweep can see it
  if (t < b.start) { hand(0); return; }
  const sw = b.trick && t >= b.at;
  if (c.kind === 'past') hand(sw ? -b.side : b.side);
  else { const drift = sw ? b.drift : (b.trick ? !b.drift : b.drift); hand(drift ? c.side : -c.side); }
}
export function chooserRelease(c) { const b = c && c.cbot; if (b && b.key) { T.onKey({ code:b.key }, false); b.key = null; } }   // a key the bot still holds at the end of a duel
// scrumBot(side, rate, hitP): a hit on Set with probability hitP (0.05 ± 0.08s after it), then taps at `rate` a second. He still holds the stick forward, as a player might; since 2026-10-17 it plays no part
export function scrumBot(side, rate = 6, hitP = 0.7) {
  const c = T.M.cut, inp = T.sides.inputOf(side);
  if (!c || c.kind !== 'scrum' || c.result || !inp) return;
  const s = (c.sbot ||= [null, null]);
  if (!s[side]) s[side] = { hit: Math.random() < hitP, hitAt: 1.45 + gauss()*0.08, hitDone:false, next: 1.5 + Math.random()/rate };
  const b = s[side]; inp.jx = side === 0 ? 1 : -1; inp.jy = 0;
  if (b.hit && !b.hitDone && c.t >= b.hitAt) { inp.aPressed = true; b.hitDone = true; b.next = c.t + 1/rate; return; }
  if (rate > 0 && c.t >= 1.4 && c.t >= b.next) { inp.aPressed = true; b.next = c.t + 1/rate; }
}
// maulBot(side, rate): taps Push at `rate` a second (an 18% jitter on each interval) from the Drive call, the stick left alone, an ordinary
// thumb in the maul's close-up (src/maul.js). bot() uses it, so a match the bot plays never leaves a maul undefended; with MAUL off no
// maul ever opens, and the bot plays exactly as before
export function maulBot(side, rate = +process.env.MAUL_RATE || 5.5) {
  const c = T.M.cut, inp = T.sides.inputOf(side);
  if (!c || c.kind !== 'maul' || c.result || !inp || rate <= 0) return;
  const s = (c.mbot ||= [null, null]);
  if (!s[side]) s[side] = { next: T.maul.MAUL.set + Math.random()*0.12 };
  if (c.t >= s[side].next) { inp.aPressed = true; s[side].next = c.t + Math.max(0.05, (1/rate)*(1 + 0.18*gauss())); }
}
// lineBot(side, sigma): one Jump, at the perfect moment with a spread of sigma seconds
export function lineBot(side, sigma = 0.10) {
  const c = T.M.cut, inp = T.sides.inputOf(side);
  if (!c || c.kind !== 'lineout' || c.winner != null || !inp) return;
  const s = (c.lbot ||= [null, null]);
  if (!s[side]) s[side] = { at: c.arrive - 0.57 + gauss()*sigma, done:false };
  const b = s[side]; if (!b.done && c.jump[side] == null && c.t >= b.at) { inp.aPressed = true; b.done = true; }
}

// A deliberately ordinary human: runs at the line, swerves from the nearest
// tackler, passes late under pressure, chases the carrier and dives close in.
// Contact habits (HABITS=0 gives the old bot exactly, which mashes Pass in a tackle):
//   held in a tackle he never presses Pass, and offloads on 40% of Offload cues 0.08–0.20s in;
//   he holds Sprint to run down a CPU carrier who is clean through, 2.5–12m away from level or behind,
//   and with the ball when the nearest defender ahead is over 6m off, letting go inside 2.5m.
// NOSPRINT=1 never touches Sprint, NOSPRINTBALL=1 never sprints with the ball, NODIVE=1 never presses Tackle.
// The open-play moves (off unless asked, so the baseline bot is the bot it always was): MOVE_BOT=dummy pulls the stick back and on once
// a carry, half the time, when the nearest man ahead is 3.5-7m off and the ring is on a teammate; MOVE_BOT=step flicks across away from
// a tackler 1.6-3.4m off, once per approach, half the time; MOVE_BOT=both does both. MOVE_P=0.5 is the chance of each.
export const HABITS = process.env.HABITS !== '0' && !!T.contact;
const NOSPRINT = !!process.env.NOSPRINT, NOSPRINTBALL = !!process.env.NOSPRINTBALL, NODIVE = !!process.env.NODIVE;
const OFFLOAD_P = process.env.BOT_OFF != null ? +process.env.BOT_OFF : 0.4;
const MAUL_BOT = +process.env.MAUL_BOT || 0;              // MAUL_BOT=0.5: held in a tackle with the Maul lit, he calls it half the time (off unless asked: the bot never presses Switch in a tackle)
const MOVE_BOT = process.env.MOVE_BOT || '', MOVE_P = process.env.MOVE_P != null ? +process.env.MOVE_P : 0.5;
const MOVE_STEP = MOVE_BOT === 'step' || MOVE_BOT === 'both', MOVE_DUMMY = MOVE_BOT === 'dummy' || MOVE_BOT === 'both';
const moveState = [null, null];                           // per seat: the carrier it is tracking, the men it has already stepped for, whether it has dummied this carry, and the gesture under way
function moveHabit(side, c, inp, dir) {                   // after bot() has set the stick for a carrier: a scripted flick or pull-back, on the stick the bot writes
  const M = T.M, G = (moveState[side] ||= { carrier:null, seen:new Set(), dummied:false, g:null });
  if (G.carrier !== c) { G.carrier = c; G.seen = new Set(); G.dummied = false; G.g = null; }
  if (!G.g) {
    let nearQ = null, nd = 99, ahead = 99;
    for (const q of M.players) { if (q.team === side || q.down > 0) continue; const dd = Math.hypot(q.x - c.x, q.y - c.y); if ((q.x - c.x)*dir > -0.5 && dd < nd) { nd = dd; nearQ = q; } if ((q.x - c.x)*dir > 0.5) ahead = Math.min(ahead, dd); }
    if (MOVE_STEP && nearQ && nd >= 1.6 && nd <= 3.4 && c.side <= -0.9 && !G.seen.has(nearQ)) { G.seen.add(nearQ); if (Math.random() < MOVE_P) G.g = { kind:'step', k:0, s:nearQ.y > c.y ? -1 : 1, L0:inp.jy }; }
    else if (MOVE_DUMMY && !G.dummied && ahead >= 3.5 && ahead <= 7 && T.contact.pickReceiver(c, inp.jy)) { G.dummied = true; if (Math.random() < MOVE_P) G.g = { kind:'dummy', k:0, L0:inp.jy }; }
  }
  const g = G.g; if (!g) return;
  const k = g.k++;
  if (g.kind === 'step') {                                 // three steps to 0.85 across, held 0.2s, then the bot's own steering again
    if (k >= 15) { G.g = null; return; }
    const L = k < 3 ? g.L0 + (g.s*0.85 - g.L0)*(k + 1)/3 : g.s*0.85;
    inp.jy = L; inp.jx = dir*Math.sqrt(Math.max(0, 1 - L*L));
  } else {                                                 // F 1 to -0.3 over three steps, held two, back over four
    if (k >= 9) { G.g = null; return; }
    const F = k < 3 ? 1 - 1.3*(k + 1)/3 : k < 5 ? -0.3 : -0.3 + 1.3*(k - 4)/4;
    inp.jx = dir*F; inp.jy = g.L0*0.5;
  }
}
// bot(side) plays side 0 or side 1 (a match made with humans:[false, true]): the same man, mirrored through dirOf(side)
export function bot(side = 0) {
  const M = T.M, b = M.ball, c = T.sides.ctrlOf(side), inp = T.sides.inputOf(side), dir = side === 0 ? 1 : -1, opp = 1 - side;
  inp.jx = 0; inp.jy = 0;
  if (M.phase === 'cut' && M.cut && M.cut.duel) { duelBot(M.cut); return; }
  if (M.phase === 'cut' && M.cut && M.cut.kind === 'goal') { (M.cut.g.type === 'drop' ? dropBot : kickBot)(M.cut); return; }
  if (M.phase === 'cut' && M.cut && M.cut.kind === 'maul') { maulBot(side); return; }   // a maul (src/maul.js): he taps. None opens with MAUL off
  if (!c || M.phase !== 'play') { if (HABITS) inp.cDown = false; if (moveState[side]) moveState[side].g = null; return; }
  const S = HABITS ? M.spr[side] : null, k = HABITS ? M.contact : null, held = !!(k && k.c === c);
  let hold = false;
  if (b.state === 'held' && b.carrier === c) {
    let near = 99, ny = 0;
    for (const q of M.players) {
      if (q.team !== opp || q.down > 0) continue;
      const dx = (q.x - c.x) * dir, dy = q.y - c.y, d = Math.hypot(dx, dy);
      if (dx > -1 && d < near) { near = d; ny = dy; }
    }
    const jx = 1, jy = near < 8 ? (ny > 0 ? -0.7 : 0.7) : (c.y < 10 ? 0.5 : c.y > 60 ? -0.5 : 0);
    const m = Math.hypot(jx, jy); inp.jx = dir * jx / m; inp.jy = jy / m;
    if (held) {                                                 // in a tackle: the offload, on its cue, or nothing
      if (MAUL_BOT && k.mbAt == null) { k.mbAt = T.maul.can(k) && Math.random() < MAUL_BOT; if (k.mbAt) { inp.bPressed = true; return; } }   // MAUL_BOT: the Maul instead
      if (k.botAt == null) k.botAt = T.contact.canOffload(k) && Math.random() < OFFLOAD_P ? 0.08 + Math.random() * 0.12 : -1;
      if (k.botAt > 0 && k.t >= k.botAt) { inp.aPressed = true; k.botAt = -1; }
    } else if (near < 2.6 && c.hold > 0.4 && Math.random() < 0.12) inp.aPressed = true;   // a tap: aPressed without aDown. Holding aDown past 0.18s would charge a long pass
    if (HABITS && !NOSPRINT && !NOSPRINTBALL && !held) hold = S.p === c ? near > 2.5 : (near > 6 && S.m > 0.5);
    if ((MOVE_STEP || MOVE_DUMMY) && !held && !c.bind) moveHabit(side, c, inp, dir);
  } else if (b.state === 'held' && b.carrier.team === opp) {
    const t = b.carrier, dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy) || 1;
    inp.jx = dx / d; inp.jy = dy / d;
    if (!NODIVE && d < 2.4 && Math.random() < 0.2) inp.aPressed = true;
    if (d > 12 && Math.random() < 0.03) inp.bPressed = true;
    if (HABITS && !NOSPRINT) hold = S.p === c ? (d > 1.5 && d < 14) : (dx * dir >= -1 && d > 2.5 && d < 12 && T.contact.ahead(t, side) <= 1);
  } else {
    const tx = b.state === 'air' ? b.f.x1 : b.x, ty = b.state === 'air' ? b.f.y1 : b.y;
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    if (d > 0.5) { inp.jx = dx / d; inp.jy = dy / d; }
  }
  if (HABITS) { if (hold && !inp.cDown) inp.cPressed = true; inp.cDown = hold; }
}

