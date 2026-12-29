// The interview's pop-up (#m-interview, src/ui-coach-interview.js; the owner, 26 Dec 2026: "every so often with questions to the media", "have an image or a few
// different ones for media, journos, bloggers etc"), in Chromium with real touches at five phone sizes, the two iPhone ones with its margins. Which question,
// when, and what an answer does are src/coach-interview.js's, and tools/coach-interview.mjs holds them: this one is how they look and what a press does.
//   1. from a real result by touch (Team, Instant, Kick Off) that has a question of its own, one for each of the three answers and one for No Comment: the question,
//      the headline, Continue, the result as it was, and on. A second tap 40 to 330ms after each step comes up, on the result's Next, on the answer or on Continue, does nothing
//   2. each step whole: nothing cut, over another word, scrolling, in an iPhone's margins or under 11px, no button under 44px, one yellow button at most; the photo
//      loaded, and no face of the eight past its edges or behind the foot with the name on it
//   3. what is under it takes no press and no Tab; a finger down before it came up, a second finger, Enter pressed twice or held, all answer nothing
//   4. the keyboard alone, a controller alone, Escape, a controller's B and Android's Back; what a screen reader is told
//   5. it comes up with a result and goes with it: never over another screen, over a team talk, on a match finished without you or in Automatic; once only
//   6. the page loaded again with it up: the same question on the same result; the photo blocked; words a third longer with the longest names, two things on every answer; less motion asked for
//   7. a line on the result, and in Automatic, for what came back of an earlier answer (hcLast.said)
//   8. every question there is, in both its wordings and answered every way, with the longest names there can be (a player's of 12 letters, the widest of them; a club's of 24), at 568x320
//      and on an iPhone at 844x390: whole, the question and the answers on two lines at most, nothing smaller for it but a question with a long name in it, a headline on two, and what comes
//      back whole on the result; with names of 14 letters, longer than any can be, whole at 568x320 and 844x340; the frame in five languages at 568x320
// TRYLINE_PLAYWRIGHT=1 node tools/coach-interview-page.mjs     SIZES=568x320 one size; SHOTS=dir keeps pictures; VERBOSE=1 lists every check. Three to four minutes.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); process.exit(0); }
let chromium = null; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); process.exit(0); }
let passed = 0, failed = 0;
const ok = (c, msg) => { if (c) { passed++; if (process.env.VERBOSE) console.log('ok   ' + msg); } else { failed++; console.log('FAIL ' + msg); } };
const wait = ms => new Promise(r => setTimeout(r, ms)), list = a => (a.length ? ': ' + a.slice(0, 6).join(' | ') + (a.length > 6 ? ` and ${a.length - 6} more` : '') : '');
const dir = fileURLToPath(new URL('../', import.meta.url)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch(), url = `http://127.0.0.1:${server.address().port}/index.html`;
const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } };
// where the face is in each photo, hat and hair to chin, in its own 456x608 (looked at, 26 Dec 2026). A new photo needs its own line
const FACES = { tv1:[163, 68, 310, 262], tv2:[152, 45, 312, 272], paper1:[155, 40, 338, 278], paper2:[147, 58, 304, 262], blog1:[148, 35, 316, 275], blog2:[106, 32, 274, 305], pod1:[155, 34, 320, 285], pod2:[124, 49, 349, 300] };

/* What the page is asked, put into it as it loads. */
function inPage(FACES) {
  const T = window.__tryline, C = T.club, H = T.coach, I = T.interview, $ = id => document.getElementById(id), box = e => e.getBoundingClientRect();
  const W = window.iv = { log:[], inset:0 };
  T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;   // no dilemma between two games
  W.on = () => ([...document.querySelectorAll('.screen')].find(s => !s.hidden) || {}).id || '';
  const step = () => ($('m-interview').hidden ? 'shut' : (I.up() || {}).step || 'nothing in it');
  W.now = () => ({ on:W.on(), step:step(), asks:!!I.now(), inert:!!$('s-coach-result').inert, at:document.activeElement && document.activeElement !== document.body ? document.activeElement.id || document.activeElement.dataset.iv || document.activeElement.tagName : '', ring:(r => (r ? r.id || r.dataset.iv || r.className : ''))(document.querySelector('.padfocus')), t:performance.now() });
  new MutationObserver(() => { const s = step(), last = W.log[W.log.length - 1]; if (!last || last.s !== s) W.log.push({ s, on:W.on(), t:performance.now() }); }).observe($('m-interview'), { attributes:true, attributeFilter:['hidden'], childList:true, subtree:true });   // every step as it comes up: over what, and when
  W.job = (seed, games = 0, nation = false, made = null) => {   // made: a club of your own, by its name
    T.debug.goHome(); H.set(null); C.job = null; C.mode = !nation;
    if (nation) { H.start({ nat:'NZL', cat:'women', seed }); H.announce(H.squadPick(H.get())); } else C.start({ union:'ENG', county:'SUR', seed, ...(made ? { made:{ name:made, id:'ADW', kit:'#2050b0', trim:'#f2efe6', design:'plain' } } : { id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }) });
    for (let g = 0; g < games; g++) H.sim(); W.hub(nation); return true;
  };
  W.hub = nation => { if (nation) { H.hub(); return; } C.hubOpen(); for (let k = 0; k < 3 && C.askNow(C.job); k++) { C.askPick(1); C.hubOpen(); } };   // a dilemma that was waiting (an earlier one's sequel) answered: the hub itself
  /* A match to play next: a season over is a new job, a nation's window over is on to the next. */
  W.ready = () => { for (let g = 0; g < 20; g++) { const j = C.mode ? C.job : H.get(); if (j.stage === 'tests') return true; if (C.mode) W.job(50 + g); else if (j.stage === 'squad') H.announce(); else if (j.stage === 'close') H.newYear(); else H.advance(); } return false; };
  W.play = () => { W.ready(); H.sheetOpen(); return H.simGo(); };   // a game by Instant, as Kick Off has it, its result up
  W.playAsk = id => { for (let g = 0; g < 6; g++) { if (g) { I.shut(); W.press('#hr-go'); } W.play(); if (W.ask(id)) return true; } return false; };   // one with a question up over it: a window's last result has none, with no game to follow
  W.upTo = (seed, nation, games) => { W.job(seed, 0, nation); for (let g = 0; g < games; g++) { W.play(); if (I.up()) W.press('#iv-no'); W.press('#hr-go'); } W.ready(); W.hub(nation); };   // a job again as far as a result known to have a question, the next one
  /* That question up over the result that is showing, whatever is due: one of those seen to be asked, or the job's first. */
  W.ask = id => { I.shut(); if (!I.now() || (id && I.now().id !== id)) { if (!I.ask(id)) I.ask(); } return I.open() && !!I.up(); };
  W.press = sel => document.querySelector(sel).click();   // no finger and no key behind it: never held
  /* What is wrong with the step that is up, in a line each. */
  W.look = (small = 11) => {
    const M = $('m-interview'), card = $('iv'), out = [], R = box(card), side = W.inset ? 47 : 0, foot = W.inset ? 21 : 0;
    if (M.hidden) return ['not up'];
    if (R.left < side - 0.5 || R.right > innerWidth - side + 0.5 || R.top < -0.5 || R.bottom > innerHeight - foot + 0.5) out.push(`the card is in the margins (${[R.left, R.top, R.right, R.bottom].map(Math.round)})`);
    for (const e of [document.scrollingElement, M, ...M.querySelectorAll('*')]) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1) out.push(`${e.id || e.className || e.tagName} scrolls ${e.scrollHeight - e.clientHeight}`);
    const runs = [], walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const e = n.parentElement, words = n.nodeValue.trim(); if (!words || !e.checkVisibility()) continue;
      const r = document.createRange(); r.selectNodeContents(n); const px = parseFloat(getComputedStyle(e).fontSize), ink = [...r.getClientRects()].filter(q => q.width > 0.5).map(q => { const t = Math.max(0, (q.height - px*0.78)/2); return { left:q.left, right:q.right, top:q.top + t, bottom:q.bottom - t }; });
      const own = box(e.closest('.cr-chip, .btn, .iv-face') || card), say = `“${words.slice(0, 26)}”`;
      if (ink.some(q => q.left < own.left - 0.5 || q.right > own.right + 0.5 || q.top < own.top - 0.5 || q.bottom > own.bottom + 0.5)) out.push(say + ' runs out of its place');
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(say + ' is cut');
      if (px < small - 0.01) out.push(`${say} is ${px}px`);
      runs.push(...ink.map(q => ({ ...q, e, say })));
    }
    for (let a = 0; a < runs.length; a++) for (let b = a + 1; b < runs.length; b++) if (runs[a].e !== runs[b].e && Math.min(runs[a].right, runs[b].right) - Math.max(runs[a].left, runs[b].left) > 1 && Math.min(runs[a].bottom, runs[b].bottom) - Math.max(runs[a].top, runs[b].top) > 1) out.push(`${runs[a].say} over ${runs[b].say}`);
    const btns = [...card.querySelectorAll('button')].filter(e => e.checkVisibility());
    for (const b of btns) { const q = box(b); if (q.width < 43.9 || q.height < 43.9) out.push(`${b.textContent.trim().slice(0, 20)} is ${Math.round(q.width)}x${Math.round(q.height)}`); if (q.left < R.left || q.right > R.right || q.top < R.top || q.bottom > R.bottom) out.push(b.textContent.trim().slice(0, 20) + ' runs out of the card'); for (const o of btns) if (o !== b) { const p = box(o); if (q.left < p.right && p.left < q.right && q.top < p.bottom && p.top < q.bottom) out.push('two buttons overlap'); } }
    const main = btns.filter(b => b.matches('.primary')).length, ask = (I.up() || {}).step === 'ask';
    if (new Set([...card.querySelectorAll('[data-iv]:not(:focus-visible)')].map(b => getComputedStyle(b).borderColor)).size > 1) out.push('one answer looks picked, or put forward');   // the place last touched, on a phone
    if (main !== (ask ? 0 : 1) || btns.length !== (ask ? 4 : 1)) out.push(`${btns.length} buttons, ${main} of them yellow`);
    return out;
  };
  /* The photo: which, whether it is there, and whether each of the eight, in its place, has its face whole and clear of the foot. */
  W.photo = () => {
    const p = document.querySelector('#iv img'), place = document.querySelector('.iv-face'), who = document.querySelector('.iv-who'); if (!p || !place) return { got:'', bad:['no photo'] };
    const P = box(place), Q = box(p), bad = [], [px, py] = getComputedStyle(p).objectPosition.split(' ').map(v => parseFloat(v)/100), k = Math.max(Q.width/456, Q.height/608), x0 = Q.left + (Q.width - 456*k)*px, y0 = Q.top + (Q.height - 608*k)*py;
    if (Math.abs(Q.width - P.width) > 1 || Math.abs(Q.height - P.height) > 1 || getComputedStyle(p).objectFit !== 'cover') bad.push('it does not fill its place');
    for (const [name, [a, b, c, d]] of Object.entries(FACES)) { const f = [x0 + a*k, y0 + b*k, x0 + c*k, y0 + d*k]; if (f[0] < P.left || f[1] < P.top || f[2] > P.right || f[3] > box(who).top) bad.push(`${name}'s face ${f.map(Math.round)} in ${[P.left, P.top, P.right, box(who).top].map(Math.round)}`); }
    return { got:p.complete && p.naturalWidth === 456 && p.naturalHeight === 608 && p.checkVisibility() ? p.currentSrc.replace(/.*\//, '') : '', bad };
  };
  /* Where everything on the card is, for one card against another. */
  W.places = () => [...$('iv').querySelectorAll('.iv-face, .iv-who, .iv-who *, h2, .btn, .cr-chip, .eyebrow')].map(e => { const r = box(e); return [r.left, r.top, r.width, r.height].map(v => Math.round(v*10)/10).join(','); }).join(' ');
  /* The lines each of these runs to. */
  W.lines = sel => [...$('iv').querySelectorAll(sel)].map(e => { const r = document.createRange(); r.selectNodeContents(e); const t = [...r.getClientRects()].map(q => q.top).sort((a, b) => a - b); return t.filter((v, i) => !i || v - t[i - 1] > 4).length; });
  /* Section 8. A job with the longest names there can be, two results in: a player's, the widest twelve letters there are, and a club's of twenty-four. What is wrong already. */
  const NAME = 'Moengangongo', CLUB = 'Ashgrove Downs Wanderers', HOLDS = C.W.holds.slice(); let J = null;
  W.longest = kind => { const nat = kind === 'nation'; W.job(nat ? 4 : 5, 0, nat, nat ? null : CLUB); W.play(); I.shut(); I.pass(); W.press('#hr-go'); W.play(); I.shut(); I.pass(); J = nat ? H.get() : C.job; for (const m of J.pool) m.s = NAME; H.resultShow(); I.shut(); return nat || $('hr-score').textContent.includes(CLUB) ? [] : ['the club’s name is not on the result']; };
  /* The result under it, whole: nothing scrolls, Next in view, both sides' names and the line that came back (said) uncut. */
  const under = (at, said) => { const S = $('s-coach-result'), out = [], cut = e => { const r = document.createRange(); r.selectNodeContents(e); const q = box(r), p = box(e); return q.right > p.right + 0.5 || q.left < p.left - 0.5 || parseFloat(getComputedStyle(e).fontSize) < 11; }, names = [...S.querySelectorAll('.hr-fix .fx-team > span:last-child')], line = S.querySelector('.hr-said span');
    if (S.scrollHeight > S.clientHeight + 1 || box($('hr-go')).bottom > innerHeight) out.push(at + ': the result runs over'); if (names.length !== 2 || names.some(cut)) out.push(at + ': a side’s name is cut on the result'); if (said && (!line || line.textContent !== said || cut(line))) out.push(`${at}: “${said}” is ${line ? 'cut' : 'not there'}`); return out; };
  /* One question in both its wordings and answered every way, No Comment too: { n, heads, backs, small how far a question went down to stay on two lines, out what is wrong }. The second
     wording is asked in a ground with no room and with everybody unhappy, and the first about a player who takes things well: the longest chips there are. */
  W.whole = async id => {
    const d = I.ASKS.find(x => x.id === id), nat = !!d.nat, out = [], c = $('iv'), r = { n:0, heads:0, backs:0, small:1, out }, drawn = () => new Promise(r => setTimeout(r, 0));
    for (const w of [0, 1]) { if (!nat) C.W.holds.splice(0, HOLDS.length, ...(w ? HOLDS.map(() => 60) : HOLDS)); for (const m of J.pool) { m.md = w ? -9 : 0; m.form = 0; }
      for (const i of [0, 1, 2, 3]) { const at = `${id}, wording ${w + 1}`; I.shut(); J.iv = { n:1, due:999, log:[] }; I.ask(id); J.iv.log[0][1] = w; { const m = !nat && J.iv.now.who != null && J.pool.find(m => C.charOf(J, m).id === (w ? 'amb' : 'pro')); if (m) J.iv.now.who = m.id; } if (!I.open() || I.up().q.id !== id) { out.push(at + ': it would not come up'); break; }
        if (!i) { await drawn(); r.n++; const q = c.querySelector('.iv-q'), two = +q.style.getPropertyValue('--iv-two') || 1, l = [...W.lines('.iv-q'), ...W.lines('.iv-say')]; r.small = Math.min(r.small, two); out.push(...W.look().map(x => `${at}: ${x}`)); if (Math.max(...l) > 2) out.push(`${at}: on ${l} lines`);
          if (+c.style.getPropertyValue('--iv-k') !== 1 || c.classList.contains('close') || (two < 1 && !q.textContent.includes(NAME))) out.push(at + ': made smaller to fit'); if (/[{}]|undefined|null/.test(c.textContent)) out.push(`${at}: ${c.textContent}`); }
        if (i === 3) { W.press('#iv-no'); if (I.up() || I.now()) out.push(at + ': No Comment, and still there'); out.push(...under(at)); continue; }
        W.press(`[data-iv="${i}"]`); if (!I.up() || I.up().step !== 'said') { out.push(`${at}, answer ${i + 1}: no headline`); continue; } if (w) continue;
        await drawn(); r.heads++; const as = `${id}, answer ${i + 1}`, h = W.lines('.iv-head')[0]; out.push(...W.look().map(x => `${as}: ${x}`)); if (h > 2 || +c.style.getPropertyValue('--iv-k') !== 1) out.push(`${as}: its headline on ${h} lines, or smaller`);
        const o = d.opts[i], fx = o.fx.miss || {}, L = T.lang; if (!o.back) continue; const was = H.last(), said = L.T(o.back, NAME) + ' ' + (fx.rep ? L.T('You drew: Reputation Holds.') : fx.feel ? L.T('You drew: {0} Off Form.', NAME) : L.T('You drew: Morale Down.')); r.backs++; H.setLast({ ...was, said:{ good:false, text:said } }); H.resultShow(); I.shut(); out.push(...under(as + ', come back', said)); H.setLast(was); H.resultShow(); } }
    I.shut(); C.W.holds.splice(0, HOLDS.length, ...HOLDS); return r;
  };
  /* Its words made longer, or others, drawn in place: the frame is what is asked about. */
  W.words = o => { const c = $('iv'), name = 'Moengangongosa', long = t => (o.long ? t.replace(/\p{L}{4,}/gu, w => (w === name ? w : w + w.slice(-Math.max(1, Math.round(w.length*0.36))))) : t), put = (e, t) => { if (e) e.textContent = long(t); };
    put(c.querySelector('.iv-q'), o.q || c.querySelector('.iv-q').textContent); for (const e of c.querySelectorAll('.iv-who b, .iv-who span')) put(e, e.textContent);
    [...c.querySelectorAll('[data-iv]')].forEach((b, i) => { const [say, chips] = (o.a || [[`“${name} starts next week, I promise.”`, [`${name} Happier`, 'Must Start Next Game']], ['“Nobody walks into this team for free.”', ['Reputation Up', `${name} Less Happy`]], ['“Come next week and we will put it right.”', ['Bigger Home Crowd', 'No Win Next: Reputation Down']]])[i]; put(b.querySelector('.iv-say'), say); const box = b.querySelector('.cr-chips'); box.replaceChildren(...chips.map((t, k) => { const e = document.createElement('span'); e.className = 'cr-chip'; e.style.setProperty('--k', k ? '#ff8466' : '#c4e65a'); e.textContent = long(t); return e; })); });
    dispatchEvent(new Event('resize')); };
}
const PHONES = [[844, 390, true], [844, 340, true], [667, 375], [667, 320], [568, 320]].filter(([w, h]) => !process.env.SIZES || process.env.SIZES.split(',').includes(`${w}x${h}`));
const open = async ([w, h, inset], o = {}) => {
  const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block', ...o.ctx }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, SAVE);
  if (o.before) await o.before(page);
  const load = async () => { await page.goto(url, { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(250); await page.evaluate(inPage, FACES); if (inset) await page.evaluate(() => { window.iv.inset = 1; const R = document.documentElement.style; for (const [k, v] of [['--sal', '47px'], ['--sar', '47px'], ['--sab', '21px']]) R.setProperty(k, v); }); };
  await load();
  const cdp = await ctx.newCDPSession(page), P = { ctx, page, errors, load, at:`${w}x${h}${inset ? ' (an iPhone)' : ''}: `, size:`${w}x${h}` };
  P.do = (f, a) => Promise.race([page.evaluate(f, a), wait(30000).then(() => { throw new Error('the page gave no answer in 30 seconds'); })]);
  P.now = () => page.evaluate(() => window.iv.now());
  P.shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/${n}-${P.size}.png` }) : null);
  P.mid = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, sel);
  /* Until the page says so, up to six seconds: a busy machine is slow, not wrong. */
  P.until = async f => { for (let i = 0; i < 120; i++) { const s = await P.now(); if (f(s)) return s; await wait(50); } return P.now(); };
  /* Past the moment each step is held for, counted from when it was drawn. */
  P.settle = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 560)))));
  /* A finger at a point: from is the page's own time it lands (now, if none is given), whatever the machine is doing, and it lifts hold ms later. */
  P.finger = async ([x, y], from, hold = 40) => {
    const t0 = await page.evaluate(t => new Promise(r => { const go = () => (performance.now() >= t ? r(performance.timeOrigin) : setTimeout(go, 2)); go(); }), from || 0), at = from ? (t0 + from)/1000 : undefined;
    await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }], ...(at ? { timestamp:at } : null) }); if (!at) await wait(hold);
    await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[], ...(at ? { timestamp:at + hold/1000 } : null) });
  };
  P.fingers = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:points.map(([x, y], id) => ({ x, y, id })) });
  P.tap = async sel => { await P.settle(); const p = await P.mid(sel); await P.finger(p); return p; };
  /* A second tap gap ms after what the first brought came up. */
  P.again = async (p, gap) => { const last = await P.do(() => window.iv.log[window.iv.log.length - 1]); await P.finger(p, last.t + gap); await wait(120); };
  return P;
};

/* The questions there are to look at, a club's and a nation's: those that come up by themselves over seasons played a game at a time (ids), and all there are (every). */
const ids = { club:[], nation:[] }, every = { club:[], nation:[] }, asked = { club:[], nation:[] }; let bold = 0;   // asked: [seed, games before it], each result that had one; bold: how many answers have a line that comes back
{
  const P = await open([667, 375]), r = await P.do(() => {
    const T = window.__tryline, I = T.interview, H = T.coach, W = window.iv, got = { club:new Map(), nation:new Map() }, asked = { club:[], nation:[] }, bad = [], shape = []; let games = 0, up = 0;
    for (const [seed, nation] of [[5, false], [9, false], [4, true], [6, true]]) { W.job(seed, 0, nation);
      for (let g = 0; g < 26; g++) { const J = nation ? H.get() : T.club.job; if (!J || (!nation && J.stage !== 'tests')) break; W.play(); games++; const q = I.now(), u = I.up();
        if (!!q !== !!u || (q && q.id !== u.q.id)) bad.push(`${q ? q.id : 'nothing'} due, ${u ? u.q.id : 'nothing'} up`);
        if (q) { up++; got[nation ? 'nation' : 'club'].set(q.id, 1); asked[nation ? 'nation' : 'club'].push([seed, g]); if (!q.who || !q.note || !q.q || q.opts.length !== 3 || q.opts.some(o => !o.say || !o.chips.length || o.chips.length > 2) || !/^[a-z]+\d$/.test(q.face)) shape.push(q.id); W.press('#iv-no'); if (I.now() || I.up()) bad.push(q.id + ' asked twice'); }
        W.press('#hr-go'); } }
    const all = nat => I.ASKS.filter(d => !d.nat === !nat).map(d => d.id);
    return { club:[...got.club.keys()], nation:[...got.nation.keys()], asked, games, up, bad, shape, all:{ club:all(false), nation:all(true) }, bold:I.ASKS.flatMap(d => d.opts).filter(o => o.back).length }; });
  for (const k of ['club', 'nation']) { asked[k].push(...r.asked[k]); ids[k].push(...r[k]); every[k].push(...r.all[k]); } bold = r.bold;
  ok(!r.bad.length && r.up > 0 && ids.club.length && ids.nation.length, `${r.games} results a game at a time: the pop-up is up after every one with a question due (${r.up}; ${ids.club.length} different at a club, ${ids.nation.length} with a nation), and after no other${list(r.bad)}`);
  ok(!r.shape.length, `each says who is asking, and has three answers with one or two things each${list(r.shape)}`);
  ok(!P.errors.length, 'no page errors on the way' + list(P.errors)); await P.ctx.close();
}

const phone = async (size, n) => {
  const P = await open(size), { page, at } = P, nation = size[0] === 667 && size[1] === 375, some = ids[nation ? 'nation' : 'club'], id = k => some[(n + k) % some.length];
  // 1 and 2. by touch from a real result, one that has a question of its own: each answer, then No Comment
  const bad = [], held = [], went = [], come = asked[nation ? 'nation' : 'club'].filter(x => x[1] < 20);
  for (let k = 0; k < 4; k++) {
    await P.do(([[seed, g], nation]) => window.iv.upTo(seed, nation, g), [come[(3*n + k) % come.length], nation]);
    await P.tap(nation ? '#hk-play' : '#cb-play'); await P.until(s => s.on === 's-coach-sheet'); await P.tap('#hz-how'); await P.tap('#hz-sim');
    await P.tap('#hz-kick'); let s = await P.until(s => s.on === 's-coach-result'); if (s.step !== 'ask') { bad.push(`no question came up by itself (${s.step})`); break; }
    const next = await P.mid('#hr-go'), GAPS = [40, 150, 330, 240]; await P.again(next, GAPS[k]); s = await P.now(); if (s.step !== 'ask' || !s.asks) held.push(`a tap where Next is, ${GAPS[k]}ms after the question: ${s.step}`);
    if (!s.inert || await P.do(([x, y]) => !!document.elementFromPoint(x, y).closest('#s-coach-result'), next)) bad.push('the result under it can be pressed');
    await page.waitForFunction(() => { const p = document.querySelector('#iv img'); return p && p.complete; }, null, { timeout:8000 }).catch(() => {});
    const q = await P.do(() => { const q = window.__tryline.interview.up().q; return { id:q.id, face:q.face, said:document.getElementById('iv').innerText, words:[q.who, q.note, q.q, ...q.opts.flatMap(o => [o.say, ...o.chips.map(c => c[1])])] }; }), said = q.said.replace(/\s+/g, ' ').toLowerCase();
    { const live = await P.do(() => document.getElementById('iv-live').textContent); if (!live.includes(q.words[0]) || !live.includes(q.words[2])) bad.push(`${q.id}: a screen reader is told “${live}”`); }
    bad.push(...(await P.do(() => window.iv.look())).map(x => `${q.id}: ${x}`)); for (const w of q.words) if (!said.includes(w.replace(/\s+/g, ' ').toLowerCase())) bad.push(`${q.id}: “${w}” is not on it`);
    const pic = await P.do(() => window.iv.photo()); bad.push(...pic.bad); if (pic.got !== q.face + '.jpg') bad.push(`${q.face}'s photo is not there (${pic.got || 'nothing'})`);
    await P.shot(`${k + 1}-ask`);
    if (k === 3) { const p = await P.tap('#iv-no'); s = await P.until(s => s.step === 'shut'); await P.again(p, 150); s = await P.now(); if (s.step !== 'shut' || s.on !== 's-coach-result' || s.asks || s.inert) bad.push(`No Comment: ${JSON.stringify(s)}`); }
    else {
      const p = await P.tap(`[data-iv="${k}"]`); s = await P.until(s => s.step === 'said'); if (s.step !== 'said') { bad.push(`answer ${k + 1} pressed: ${s.step}`); break; }
      await P.again(p, GAPS[k]); s = await P.now(); if (s.step !== 'said') held.push(`answer ${k + 1} tapped twice, ${GAPS[k]}ms after the headline: ${s.step}`);
      // whose headline it is (over) has no small line of its own since 27 Dec 2026: a screen reader is still told
      const r = await P.do(() => { const v = window.__tryline.interview.up().said, t = document.getElementById('iv').innerText.replace(/\s+/g, ' ').toLowerCase(); const all = [v.over, v.head, v.line, ...v.chips.map(c => c[1])], live = document.getElementById('iv-live').textContent; return [...all.slice(1).filter(w => !w || !t.includes(w.toLowerCase())), ...(t.includes(v.over.toLowerCase()) ? ['no small line over the headline, but ' + v.over] : []), ...all.filter(w => !live.includes(w)).map(w => w + ', to a screen reader,')]; });
      bad.push(...r.map(w => `${q.id}, answer ${k + 1}: “${w}” is not on it`), ...(await P.do(() => window.iv.look())).map(x => `${q.id}, answer ${k + 1}: ${x}`)); await P.shot(`${k + 1}-said`);
      const c = await P.tap('#iv-go'); await P.until(s => s.step === 'shut'); await P.again(c, GAPS[k]); s = await P.now(); if (s.step !== 'shut' || s.on !== 's-coach-result') held.push(`Continue tapped twice, ${GAPS[k]}ms after the result: ${s.on}, ${s.step}`);
    }
    const back = await P.do(() => { const S = document.getElementById('s-coach-result'), g = document.getElementById('hr-go').getBoundingClientRect(), I = window.__tryline.interview; window.__tryline.coach.resultShow(); return { scroll:S.scrollHeight - S.clientHeight, low:Math.round(g.bottom - innerHeight), inert:S.inert, again:!!I.up() || !!I.now() }; });
    if (back.scroll > 1 || back.low > 0 || back.inert || back.again) bad.push(`the result after it: ${JSON.stringify(back)}`);
    await P.tap('#hr-go'); s = await P.until(s => s.on !== 's-coach-result'); went.push(s.on);
  }
  ok(!bad.length, at + `four results by touch, each with a question of its own${nation ? ', a nation\'s' : ''}: each question, each answer's headline and No Comment, whole, with its photo, then the result as it was${list(bad)}`);
  ok(!held.length && went.length === 4 && went.every(x => x && x !== 's-coach-result'), at + `a second tap on Next's place, on an answer or on Continue does nothing, and Next goes on (${went.join(', ')})${list(held)}`);

  // 3. fingers that were not meant for it
  { const out = [];
    await P.do(i => { window.iv.playAsk(i); }, id(0)); const next = await P.mid('#hr-go'), rest = await P.mid('.iv-face');
    await P.fingers('touchStart', [rest]); await P.fingers('touchStart', [rest, next]); await wait(40); await P.fingers('touchEnd', [rest]); await wait(80); let s = await P.now(); if (s.step !== 'ask' || !s.asks) out.push('a second finger, as it comes up: ' + s.step);
    await P.settle(); await P.fingers('touchStart', [rest, next]); await wait(40); await P.fingers('touchEnd', []); await wait(120); s = await P.now(); if (s.step !== 'ask') out.push('two fingers lifted together: ' + s.step);
    // a press from before it came up, lifted long after: as a phone that makes a click of any press sends it (Chromium makes a long one a press and hold)
    const slow = await P.do(async i => { const I = window.__tryline.interview, still = ms => new Promise(r => setTimeout(r, ms)), ev = (K, t, o) => new K(t, { bubbles:true, cancelable:true, composed:true, clientX:5, clientY:5, pointerType:'touch', ...o });
      I.shut(); document.dispatchEvent(ev(PointerEvent, 'pointerdown')); await still(30); window.iv.ask(i); await still(700); document.dispatchEvent(ev(PointerEvent, 'pointerup')); document.querySelector('[data-iv="2"]').dispatchEvent(ev(MouseEvent, 'click', { detail:1 })); return I.up() ? I.up().step : 'shut'; }, id(1));
    if (slow !== 'ask') out.push('a press begun before it came up, lifted 700ms after: ' + slow);
    await P.do(i => window.iv.ask(i), id(2)); await P.tap('[data-iv="0"]'); s = await P.until(s => s.step === 'said'); if (s.step !== 'said') out.push('and a tap meant for it counts: ' + s.step);
    ok(!out.length, at + 'a finger down before it came up, or a second one, answers nothing; one meant for it does' + list(out)); await P.do(() => { window.__tryline.interview.shut(); window.iv.press('#hr-go'); }); }

  // 4. the keyboard alone, from the team sheet to the hub
  { const out = [], key = async (k, f) => { await page.keyboard.press(k); return f ? P.until(f) : (await wait(60), P.now()); }, say = (want, got) => { if (want !== got) out.push(`${want}: ${got}`); };
    await P.do(() => { window.iv.ready(); window.__tryline.coach.sheetOpen(); }); await P.settle(); await page.focus('#hz-kick'); await page.keyboard.down('Enter'); let s = await P.until(s => s.on === 's-coach-result');
    if (s.step === 'shut') { await P.do(i => window.iv.ask(i), id(3)); s = await P.now(); } say('0 ask', `${s.at} ${s.step}`);
    await page.keyboard.down('Enter'); await wait(650); await page.keyboard.down('Enter'); await wait(60); s = await P.now(); say('Enter held: ask', 'Enter held: ' + s.step); await page.keyboard.up('Enter');
    const round = []; for (const k of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) round.push((await key(k)).at); if (round.slice(0, 3).join() !== '1,2,iv-no' || round.some(x => x && !['0', '1', '2', 'iv-no'].includes(x))) out.push(`Tab goes to ${round.join(', ')}`);
    s = await key('Escape'); say('Escape on the question: ask', 'Escape on the question: ' + s.step);
    await page.focus('[data-iv="1"]'); s = await key('Enter', s => s.step === 'said'); say('iv-go said', `${s.at} ${s.step}`); s = await key('Enter'); say('Enter twice: said', 'Enter twice: ' + s.step);
    s = await key('Escape', s => s.step === 'shut'); say('hr-go shut s-coach-result', `${s.at} ${s.step} ${s.on}`);
    await P.do(i => window.iv.ask(i), id(4)); await P.settle(); await page.focus('[data-iv="2"]'); await page.keyboard.press('Space'); s = await P.until(s => s.step === 'said'); await P.settle(); s = await key('Enter', s => s.step === 'shut'); say('Continue, then Next: hr-go s-coach-result', `Continue, then Next: ${s.at} ${s.on}`);
    await P.settle(); s = await key('Enter', s => s.on !== 's-coach-result'); if (!s.on || s.on === 's-coach-result') out.push('Enter on Next: still there');
    ok(!out.length, at + 'the keyboard alone: the first answer in focus, Tab round the four and never under them, Enter once however long it is held, Escape nothing on the question and Continue on the headline, then Next' + list(out)); }

  // and a controller alone, with B and Android's Back
  { const out = [], pad = (f, ...a) => P.do(([f, a]) => { window.__tryline[f](0, ...a); return window.iv.now(); }, [f, a]), say = (want, got) => { if (want !== got) out.push(`${want}: ${got}`); };
    await P.do(() => { window.iv.ready(); window.__tryline.coach.sheetOpen(); window.__tryline.setFocus(document.getElementById('hz-kick')); }); await P.settle(); let s = await pad('navPress'); if (s.on === 's-coach-result' && s.step === 'shut') { await P.do(i => window.iv.ask(i), id(5)); }
    for (let i = 0; i < 4; i++) { await wait(110); s = await pad('navPress'); } say('A mashed: ask', 'A mashed: ' + s.step); await P.settle();
    await P.do(() => window.__tryline.setFocus(null)); const walk = []; for (const [x, y] of [[0, 1], [0, 1], [0, 1], [0, -1], [0, -1], [0, -1], [0, 1]]) walk.push((await pad('navMove', x, y)).ring); say('0,1,2,1,0,iv-no,0', walk.join());
    s = await pad('navBack'); say('B on the question: ask', 'B on the question: ' + s.step); s = await P.do(() => { window.__tryline.native.back(); return window.iv.now(); }); say('Back on the question: ask s-coach-result', `Back on the question: ${s.step} ${s.on}`);
    s = await pad('navPress'); say('iv-go said', `${s.ring} ${s.step}`); s = await pad('navBack'); say('B at once: said', 'B at once: ' + s.step); await P.settle(); s = await pad('navBack'); say('hr-go shut', `${s.ring} ${s.step}`);
    await P.do(i => window.iv.ask(i), id(6)); await P.settle(); await pad('navMove', 0, 1); s = await pad('navPress'); await P.settle(); s = await P.do(() => { window.__tryline.native.back(); return window.iv.now(); }); say('Android’s Back on the headline: shut s-coach-result', `Android’s Back on the headline: ${s.step} ${s.on}`);
    await P.settle(); s = await pad('navPress'); say('A on Next: shut', 'A on Next: ' + (s.on === 's-coach-result' ? 'still there' : s.step)); await P.do(() => window.__tryline.setFocus(null));
    ok(!out.length, at + 'a controller alone: A mashed answers nothing, the ring round the four, B and Android\'s Back nothing on the question and Continue on the headline, then Next' + list(out)); }

  // 5. it goes with the result
  { const out = []; for (const [how, f] of [['the hub', () => window.iv.hub(!window.__tryline.club.job)], ['the menu', () => window.__tryline.debug.goHome()], ['Next, the moment it comes up', () => window.iv.press('#hr-go')]]) {
      await P.do(i => { window.iv.playAsk(i); window.iv.log.length = 0; }, id(0)); if (how !== 'Next, the moment it comes up') { if (how === 'the menu') await P.do(() => window.iv.press('[data-iv="0"]')); await wait(200); }
      const s = await P.do(f => { new Function('return (' + f + ')()')(); return window.iv.now(); }, String(f)); await wait(700); const e = await P.now(), log = await P.do(() => window.iv.log.filter(x => x.s !== 'shut' && x.on !== 's-coach-result'));
      if (s.step !== 'shut' || s.inert || e.step !== 'shut' || e.on === 's-coach-result' || log.length) out.push(`${how}: ${s.step}, then ${e.step} on ${e.on}, ${log.length} over another screen`); }
    // a team talk is asked and no interview, then or after it; none on a match finished without you
    const talk = await P.do(nation => { const T = window.__tryline, H = T.coach, I = T.interview, W = window.iv, B = nation ? H.WHY.nation : H.WHY.club, big = B.big, out = []; W.hub(nation); W.ready(); B.big = 0; H.sheetOpen(); H.sim('watch'); B.big = big; H.resultShow(); out.push(!!H.talkUp(), !!I.up()); H.talkPass(); H.talkDone(); out.push(!!H.talkUp(), !!I.up()); H.resultShow(); out.push(!!I.up()); W.press('#hr-go');
      W.play(); W.ask(''); I.shut(); H.setLast({ ...H.last(), left:true }); H.resultShow(); out.push(!!I.up()); W.press('#hr-go'); return out.join(); }, nation);
    if (talk !== 'true,false,false,false,false,false') out.push('with a talk, and finished without you: ' + talk);
    if (!nation) { const run = await P.do(() => { const T = window.__tryline, R = T.seasonRun; let up = 0, n = 0; R.HX.hand = true; T.club.N.stop = false; window.iv.job(31); T.club.skipGo('auto'); while (R.state() && n < 6) { n++; if (T.interview.up()) up++; R.step(); } if (R.state()) document.getElementById('hx-stop').click(); R.HX.hand = false; return [n, up].join(); }); if (run !== '6,0') out.push('Automatic: ' + run); }
    ok(!out.length, at + 'gone with the result, at once and for good, however it is left; never with a team talk, on a match finished without you or in Automatic' + list(out)); }

  // 6. the longest words, and what an earlier answer brought, on the result and in Automatic
  { const out = [], club = k => ids.club[(n + k) % ids.club.length]; await P.do(() => { window.iv.job(33, 1); window.iv.play(); });
    for (const [what, o] of [['the longest names, two things each', { q:'Moengangongosa was left out again. What is wrong between you?' }], ['a third longer', { q:'Three defeats in a row now. What do you tell the fans?', long:true }]]) { await P.do(([i, o]) => { window.iv.ask(i); window.iv.words(o); }, [club(0), o]); await wait(60); out.push(...(await P.do(l => window.iv.look(l ? 9 : 11), !!o.long)).map(x => `${what}: ${x}`)); await P.shot(o.long ? 'long' : 'names'); }
    const calm = ['“One game at a time.”', ['Reputation Up']], hard = 'No Win Next: Reputation Down';   // and a question, or an answer beside a long thing it does, a little too long for two lines: on two all the same
    for (const [q, say, chips] of [['Is it time to take Netherwood out of the team?', '“Come and see Netherwood prove you wrong.”', ['Bigger Home Crowd', hard]], ['You lost in front of the whole country. What now?', '“Come to the next one. We will put it right.”', ['Bigger Home Crowd', hard]], ['A first game for Kilgour. What did you say before it?', '“Watch Tahuri next time, then ask me.”', ['Tahuri Recovers Form', 'No Win Next: Tahuri Off Form']]])
      { const l = await P.do(([i, o]) => { window.iv.ask(i); window.iv.words(o); return window.iv.lines('.iv-q, .iv-say'); }, [club(1), { q, a:[calm, [say, chips], calm] }]); if (Math.max(...l) > 2) out.push(`“${q.slice(0, 26)}” and its answers on ${l} lines`); out.push(...(await P.do(() => window.iv.look())).map(x => `${q.slice(0, 26)}: ${x}`)); }
    ok(!out.length, at + 'fits with names of 14 letters and two things on every answer, and with every word a third longer; a question or an answer a little too long for two lines is on two' + list(out)); await P.do(() => window.__tryline.interview.shut());
    const told = []; for (const [text, good] of [['You said you were going up. You won: Reputation Up.', true], ['You promised Moengangongosa a start and left them out: Moengangongosa Less Happy.', false]]) {
      const r = await P.do(([text, good]) => { const T = window.__tryline, H = T.coach, c = H.last(), man = T.club.job.pool[3], S = document.getElementById('s-coach-result'); Object.assign(c, { said:{ text, good }, news:['Gibson-Park takes a knock and misses the next game', 'First game for Moengangongosa'], pom:'Player of the match · ' + H.name(man), pomId:man.id }); H.resultShow(); T.interview.shut();
        const e = S.querySelector('.hr-said span'), g = document.getElementById('hr-go').getBoundingClientRect(), k = document.createRange(); if (e) k.selectNodeContents(e); return { said:e ? e.textContent : '', cut:!e || k.getBoundingClientRect().right > e.getBoundingClientRect().right + 0.5 || parseFloat(getComputedStyle(e).fontSize) < 11, scroll:S.scrollHeight - S.clientHeight, low:Math.round(g.bottom - innerHeight), lines:S.querySelectorAll('.hr-news > *').length, col:e && getComputedStyle(e).color }; }, [text, good]);
      if (r.said !== text || r.cut || r.scroll > 1 || r.low > 0 || r.lines !== 3) told.push(JSON.stringify(r)); told.col = (told.col || new Set()).add(r.col); await P.shot(good ? 'told-good' : 'told-bad'); }
    if (told.col.size !== 2) told.push('good and bad in one colour');
    await P.do(() => { const T = window.__tryline; T.seasonRun.HX.hand = true; T.club.N.stop = false; T.club.hubOpen(); T.club.skipGo('auto'); });
    for (const matter of [[], ['Into the promotion places · The transfer window is open', 'The transfer window is open']]) for (const text of ['You said you were going up. You won: Reputation Up.', 'You promised Moengangongosa a start and left them out: Moengangongosa Less Happy.']) {
      const r = await P.do(([text, matter]) => { const R = window.__tryline.seasonRun, X = R.state(), S = document.getElementById('s-coach-run'), next = X.run.next.bind(X.run); X.run = { next:on => { const r = next(on); if (r.value && r.value.sides) r.value.said = { good:!matter.length, text }; return r; } }; R.step(); const more = R.state().v.more; R.state().v.matter = matter; R.draw(); R.fit(); const e = S.querySelector('.hx-told'), c = S.querySelector('.hx-card'); return { said:e ? e.textContent : '', shown:!!e && e.checkVisibility(), cut:!e || e.scrollWidth > e.clientWidth + 1 || parseFloat(getComputedStyle(e).fontSize) < 11, scroll:S.scrollHeight - S.clientHeight, card:c.scrollHeight - c.clientHeight, more, read:R.state().v.say.includes(text.slice(0, 20)), bad:!!e && e.classList.contains('bad') }; }, [text, matter]);
      if (r.said !== text || !r.shown || r.cut || r.scroll > 1 || r.card > 1 || !r.more || !r.read || r.bad !== !!matter.length) told.push('Automatic: ' + JSON.stringify(r)); }
    await P.shot('auto'); await P.do(() => { document.getElementById('hx-stop').click(); window.__tryline.seasonRun.HX.hand = false; });
    ok(!told.length, at + 'what an earlier answer brought, a line on the result and in Automatic, whole, read out and a moment longer, with nothing pushed off' + list(told)); }

  // the page loaded again with it up: the same question, in the same words, on the same result; answered there, and on to the club
  { const out = []; await P.do(([seed, g]) => window.iv.upTo(seed, false, g), asked.club[n % asked.club.length]); await P.tap('#cb-play'); await P.until(s => s.on === 's-coach-sheet'); await P.tap('#hz-how'); await P.tap('#hz-sim'); await P.tap('#hz-kick'); let s = await P.until(s => s.on === 's-coach-result');
    const card = () => P.do(() => { const q = window.__tryline.interview.up(); return JSON.stringify([q && q.q, document.getElementById('hr-title').textContent, document.getElementById('hr-score').textContent, document.getElementById('hr-news').textContent]); }), was = s.step === 'ask' ? await card() : 'nothing'; if (was === 'nothing') out.push('no question came up by itself');
    await P.load(); await P.tap('#b-manage'); await P.until(s => s.on === 's-manage'); await P.tap('#mg-club'); s = await P.until(s => s.on === 's-club' || s.on === 's-coach-result');
    if (s.on !== 's-coach-result' || s.step !== 'ask') out.push(`${s.step} on ${s.on}`); else { const is = await card(); if (is !== was) out.push(`${is} for ${was}`); out.push(...await P.do(() => window.iv.look())); await P.tap('[data-iv="0"]'); await P.until(s => s.step === 'said'); await P.tap('#iv-go'); await P.until(s => s.step === 'shut'); await P.tap('#hr-go'); s = await P.until(s => s.on === 's-club'); if (s.on !== 's-club' || s.step !== 'shut' || s.inert || s.asks) out.push(JSON.stringify(s)); }
    ok(!out.length, at + 'the page loaded again with it up: the same question on the same result, answered there, and on to the club' + list(out)); }
  ok(!P.errors.length, at + 'no page errors' + list(P.errors)); await P.ctx.close();
};
/* Two phones at a time: a second tap is timed by the page's own clock, and four machines' worth of pages would still leave each one slow. */
{ const jobs = PHONES.map((s, n) => () => phone(s, n).catch(e => ok(false, `${s[0]}x${s[1]}: it stopped: ${e.message.split('\n')[0]}`))); await Promise.all([0, 1].map(async () => { while (jobs.length) await jobs.shift()(); })); }

// 6. no photo, and one that comes late: the same card, its place dark. And less motion asked for: none of the pop-up's own, either way
for (const size of PHONES.filter(([w]) => w === 844 || w === 568).slice(-2)) {
  let how = 'ok', free = null; const P = await open(size, { ctx:{ reducedMotion:'reduce' }, before:page => page.route('**/assets/media/*', async r => { if (how === 'none') return r.abort(); if (how === 'late') await new Promise(ok => { free = ok; }); return r.continue(); }) }), out = [], at = P.at;
  const look = async () => ({ places:await P.do(() => window.iv.places()), bad:await P.do(() => window.iv.look()), pic:(await P.do(() => window.iv.photo())).got, moves:await P.do(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest('#m-interview')).length) });
  const dark = async () => { const r = await P.do(() => { const b = document.querySelector('.iv-face').getBoundingClientRect(), f = document.querySelector('.iv-who').getBoundingClientRect(); return { x:b.left + 3, y:b.top + 3, width:b.width - 6, height:f.top - b.top - 6 }; }), png = (await P.page.screenshot({ clip:r })).toString('base64');
    return P.do(async png => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let top = 0; for (let i = 0; i < d.length; i += 4) top = Math.max(top, d[i], d[i + 1], d[i + 2]); return top; }, png); };
  const ask = f => P.do(([i, f]) => { const W = window.iv; W.job(5); W.play(); W.ask(i); return window.__tryline.interview.up().q.face; }, [ids.club[0], f]);
  await ask(); await P.page.waitForFunction(() => window.iv.photo().got, null, { timeout:8000 }).catch(() => {}); const whole = await look(), lit = await dark();
  await P.do(() => window.iv.press('[data-iv="0"]')); const blink = await P.do(() => window.iv.photo().got); if (!blink) out.push('the photo blinks as the headline comes up'); if (whole.moves || await P.do(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest('#m-interview')).length)) out.push('something on it moves');
  how = 'none'; await P.load(); await ask(); await wait(400); const none = await look(), d = await dark(); if (none.pic || none.places !== whole.places || none.bad.length) out.push(`blocked: ${none.pic || 'no photo'}, ${none.places === whole.places ? 'the same card' : 'something moved'}${list(none.bad)}`); if (d > 60 || lit < 120) out.push(`its place is ${d} bright without it, ${lit} with it`); await P.shot('no-photo');
  await P.do(() => window.iv.press('[data-iv="1"]')); if ((await P.now()).step !== 'said' || (await P.do(() => window.iv.look())).length) out.push('no headline without it');
  how = 'late'; await P.load(); await ask(); await wait(300); const before = await look(); if (free) free(); await P.page.waitForFunction(() => window.iv.photo().got, null, { timeout:8000 }).catch(() => {}); const after = await look(); if (before.pic || !after.pic || before.places !== after.places) out.push(`late: ${before.pic ? 'there at once' : after.pic ? 'something moved' : 'it never came'}`);
  ok(!out.length && whole.pic && !whole.bad.length, at + 'a photo that never comes leaves its place dark and nothing else changed, one that comes late moves nothing, and nothing on it moves by itself' + list(out)); ok(!P.errors.length, at + 'and no page errors' + list(P.errors)); await P.ctx.close();
}

// 8. every question there is, in both its wordings, each answer of it and what comes back of it later, with the longest names there can be: on the smallest phone, and on an iPhone
for (const size of PHONES.filter(([w, h]) => w === 568 || (w === 844 && h === 390))) {
  const P = await open(size), all = { n:0, heads:0, backs:0, small:1, out:[] }, N = every.club.length + every.nation.length;
  for (const kind of ['club', 'nation']) { all.out.push(...await P.do(k => window.iv.longest(k), kind)); for (const id of every[kind]) { const r = await P.do(id => window.iv.whole(id), id); for (const k of ['n', 'heads', 'backs']) all[k] += r[k]; all.small = Math.min(all.small, r.small); all.out.push(...r.out); } }
  ok(!all.out.length && all.n === 2*N && all.heads === 3*N && all.backs === bold && bold > 30, P.at + `every question there is in both its wordings, ${all.n}, each of its ${all.heads} headlines and the ${all.backs} lines that come back, whole, with a player's name of 12 letters and a club's of 24: two lines at most, and only a question with a long name in it smaller for it, to ${Math.round(100*all.small)} in 100${list(all.out)}`); ok(!P.errors.length, P.at + 'and no page errors' + list(P.errors)); await P.ctx.close();
}
// and with names longer than any can be, on the smallest phone and the shortest iPhone; then the frame in five languages at 568x320 (the questions are in English for now, the frame's words where they have a line)
for (const size of PHONES.filter(([w, h]) => w === 568 || (w === 844 && h === 340))) {
  const P = await open(size), r = await P.do(async lists => { const T = window.__tryline, I = T.interview, W = window.iv, out = []; let n = 0, small = 0; const drawn = () => new Promise(r => setTimeout(r, 0));
    for (const [kind, list] of Object.entries(lists)) { W.job(kind === 'nation' ? 4 : 5, 0, kind === 'nation'); W.play(); W.play(); for (const m of (kind === 'nation' ? T.coach.get() : T.club.job).pool) m.s = 'Moengangongosa';   // the longest name there is
      for (const id of list) for (let i = 0; i < 3; i++) { if (!W.ask(id) || I.up().q.id !== id) { out.push(id + ' would not come up'); break; } if (!i) { n++; await drawn(); out.push(...W.look().map(x => `${id}: ${x}`)); if (+document.getElementById('iv').style.getPropertyValue('--iv-k') < 1) small++; }
        W.press(`[data-iv="${i}"]`); if (!I.up() || I.up().step !== 'said') { out.push(`${id}, answer ${i + 1}: no headline`); continue; } await drawn(); out.push(...W.look().map(x => `${id}, answer ${i + 1}: ${x}`)); } }
    return { n, small, out }; }, every);
  ok(!r.out.length && r.n > 0, P.at + `every question there is, ${r.n}, and each headline whole, every player's name 14 letters long (${r.small} a size smaller for it)${list(r.out)}`); ok(!P.errors.length, P.at + 'and no page errors' + list(P.errors)); await P.ctx.close();
}
if (PHONES.some(([w]) => w === 568)) {
  const P = await open([568, 320]), out = [];
  for (const l of ['en', 'fr', 'es', 'it', 'ja']) for (const i of ids.club.slice(0, 3)) {
    await P.do(([l, i]) => { const T = window.__tryline; T.lang.set(l); window.iv.job(5); window.iv.play(); window.iv.ask(i); }, [l, i]); await wait(80); out.push(...(await P.do(l => window.iv.look(l === 'en' ? 11 : 9), l)).map(x => `${l} ${i}: ${x}`)); if (i === ids.club[0]) await P.shot('ask-' + l);
    await P.do(() => window.iv.press('[data-iv="2"]')); await wait(80); out.push(...(await P.do(l => window.iv.look(l === 'en' ? 11 : 9), l)).map(x => `${l} ${i}, the headline: ${x}`)); if (i === ids.club[0]) await P.shot('said-' + l);
    const go = await P.do(() => [document.getElementById('iv-go').textContent, window.__tryline.lang.T('Continue')]); if (go[0] !== go[1]) out.push(`${l}: Continue is ${go[0]}`); }
  ok(!out.length, `568x320: both steps whole in five languages${list(out)}`); ok(!P.errors.length, '568x320: no page errors in any of them' + list(P.errors)); await P.ctx.close();
}
await browser.close(); server.close();
console.log(`Interview's pop-up: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
