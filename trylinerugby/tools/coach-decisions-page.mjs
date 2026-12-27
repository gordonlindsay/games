// The match decisions on the page (look B, the owner, 26 Dec 2026: "I like it"; src/ui-coach-watch.js, "the calls"): the card a watched match stops for at a scrum
// of yours, a man of yours through and a penalty of yours, what it draws on the pitch, and what is said of a call after it. The rules, the odds and what a call is
// worth are not this file's (src/coach-calls.js and its own checks): here every word and number shown is held against the question itself. Headless through the
// game's own calls, then in Chromium (TRYLINE_PLAYWRIGHT=1):
//   1. each card's words and numbers are the question's own, in its order: the call, a scrum's side, who, the chance, at most two reasons with their sign, Riskier
//      with no number; the assistant marked at a penalty alone; the line under the pitch, and a screen reader told all of it; men and women, clubs and nations
//   2. the match waits; nothing covers the card; a call goes on at once, paused or not, the line and a screen reader saying it, Tactics back if it was open; only a
//      call that is on the card, and once
//   3. the page never moves the match: the same calls given to the rules with no screen are the same result, what was shown stands, and Finish Now answers no card
//   4. the pitch: a scrum packed nearer its short side, a wide man each side with theirs facing; the run after it down the side called; a man through where he went
//      through, and nothing of how far he gets till it is answered; no number covered at a phone's size
//   5. a try from a call says Your Call and what it was, and is held long enough to read; no other try does
//   6. full time: the call that mattered most, when, how the match stood, who scored; the points; never how many came off; the panel as it was with nothing to say
//   7. Kids, and Full Auto: nothing of it anywhere; the slider's three words; the words themselves
//   8. in Chromium at 844x390 (an iPhone's margins too), 667x375 and 568x320: by touch, the keyboard, a mouse and a controller; the side under a finger or the ring lit on
//      the pitch; a double tap answers nothing by mistake; reduced motion; every card, the flash and full time whole, nothing under 11px, every button 44px, with
//      the longest names and reasons too; in five languages with ALL_LANGS=1
// node tools/coach-decisions-page.mjs     (VERBOSE=1 lists every check; NO_BROWSER=1 leaves out part 8, SIZES=568x320 runs part 8 alone at some of its sizes; SHOTS=folder keeps its pictures)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '19';
const { T } = await import('./harness.mjs');
const U = T.coach, C = T.club, D = T.debug, $ = id => document.getElementById(id), read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}, t0 = performance.now();
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
{ let now = Date.UTC(2026, 11, 26); Date.now = () => (now += 997); }
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined });
const st = D.settings(); st.played = 99; st.kids = false; st.diff = 1; st.calls = 2; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;

/* ---------- a match to watch, and what its card says ---------- */
const nation = (nat, seed, cat = 'men') => { U.end(); C.job = null; C.mode = false; U.start({ nat, cat, seed }); U.announce(); };
const club = (seed, cat = 'men') => { U.end(); C.job = null; const at = { union:'ENG', county:'SUR' }; C.start({ ...at, seed, cat, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; };
const live = () => (C.mode ? C.job : U.get()).live;
/* The screen's own frames till f holds; every question on the way answered by how(call), its first button if nothing is given (or true: how has made the call itself). */
const run = (f, how = q => q.opts[0].id, dt = 0.25) => { for (let i = 0; i < 40000; i++) { const W = U.watchState(); if (!W) return null; if (f(W)) return W; if (W.mode === 'full') return null; if (W.mode === 'half') U.watchSecond(); else if (W.call) { const c = how(W.call); if (c !== true && !U.watchCallTap(c)) return null; } else U.watchFrame(dt); } return null; };
const text = h => h.replace(/<[^>]*>/g, ' ').replace(/&#39;/g, '’').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), one = (h, re) => text((h.match(re) || ['', ''])[1]);
/* The card as drawn: its heading, and each button's words in the order they stand. */
const drawn = () => {
  const h = $('hw-side').innerHTML, big = one(h, /class="hw-qh"><b[^>]*>([\s\S]*?)<\/b>/), small = one(h, /class="hw-qh"><b[^>]*>[\s\S]*?<\/b><span[^>]*>([\s\S]*?)<\/span>/);
  const btns = h.split('<button').slice(1).map(b => ({ id:(b.match(/data-call="(\w+)"/) || [])[1], own:/ data-own/.test(b), label:((b.match(/aria-label="([^"]*)"/) || [])[1] || '').replace(/&#39;/g, '’'), name:one(b, /class="hw-(?:qn|ct)"><b[^>]*>([\s\S]*?)<\/b>/), side:one(b, /<i>([\s\S]*?)<\/i>/), who:one(b, /<em[^>]*>([\s\S]*?)<\/em>/), p:one(b, /class="hw-qp">([\s\S]*?)<\/span>/), says:one(b, /class="hw-cs"[^>]*>([\s\S]*?)<\/span>/),
    why:[...b.matchAll(/<span class="hw-why([^"]*)">([\s\S]*?)<\/span>/g)].map(m => [text(m[2]), m[1].trim()]) })).filter(b => b.id);
  return { h, big, small, btns, head:one(h, /class="lbl hw-ph"[^>]*>([\s\S]*?)<\/p>/) };
};
/* What it should say, from the question alone: this file's own copy of the words. */
const NAMES = { left:'Left', hold:'Keep Hold', right:'Right', pass:'Pass', posts:'Posts', corner:'Corner', tap:'Tap', scrum:'Scrum' }, WHY = { quick:['Quicker', 'Slower'], hands:['Good Hands', 'Poor Hands'], fresh:['Fresher', 'Tired'], weak:['Their Weak Side', 'Their Strong Side'], seen:['They Expect It', 'They Expect It'], near:['Within Reach', 'Less Room'], far:['More Room', 'Long Way Out'] }, STARS = { burst:'Burst', handoff:'Hand-Off', crunch:'Crunch', safe:'Safe Hands', boot:'Long Boot', engine:'Engine' };
const reason = t => (t.id === 'safe' ? ['Safest', ''] : [`${t.id === 'star' ? STARS[t.t] : WHY[t.id][t.v < 0 ? 1 : 0]} ${t.v < 0 ? '−' : '+'}${Math.abs(t.v)}`, t.v < 0 ? 'down' : 'up']);
const want = (q, o, W, her) => ({ id:o.id, own:!!o.own && q.q === 'pen', name:o.id === 'go' ? (her ? 'Back Herself' : 'Back Himself') : NAMES[o.id], side:o.side === 'short' ? 'Short Side' : o.side === 'open' ? 'Open Side' : '', who:q.q === 'pen' ? '' : o.id === 'hold' ? 'Forwards' : W.names[o.n - 1], p:q.q === 'pen' ? '' : `${o.p}%`,
  why:q.q === 'pen' ? [] : [...o.tags.filter(t => t.id === 'safe' || t.v).slice(0, 2).map(reason), ...(o.risky ? [['Riskier', 'down risk']] : [])] });
const wrong = (W, q, her = false) => {
  const c = drawn(), bad = [], say = $('hw-live').textContent, tick = W.said, must = (a, b, what) => { if (canon(a) !== canon(b)) bad.push(`${what}: ${canon(a)}, not ${canon(b)}`); };
  must(c.btns.map(b => b.id), q.opts.map(o => o.id), 'the buttons');
  if (q.q === 'scrum') { must([c.big, c.small], ['Your Scrum', 'Chance of a Big Gain'], 'the heading'); must(tick, `Scrum, our ball, ${Math.round(q.x)} metres out.`, 'the line'); }
  else if (q.q === 'through') { must([c.big, c.small], [`${W.names[q.n - 1]} Is Through`, 'Chance of a Try'], 'the heading'); must(tick, `${W.names[q.n - 1]} is through! ${Math.round(q.x)} metres to go.`, 'the line'); }
  else { must(c.head, 'Your Call', 'the heading'); must(tick, `Penalty · ${Math.round(q.x)} m out`, 'the line'); }
  if (!say.includes(tick.replace(/\.$/, '')) || !say.includes(c.small || 'Your Call')) bad.push('a screen reader is told ' + say);
  c.btns.forEach((b, i) => {
    const o = q.opts[i], w = want(q, o, W, her); if (!o) return;
    for (const k of ['id', 'own', 'name', 'side', 'who', 'p', 'why']) must(b[k], w[k], `${o.id}, ${k}`);
    const parts = q.q === 'pen' ? [b.name, b.says, ...(b.own ? ['Assistant'] : [])] : [b.name, b.side, b.who, b.p, ...b.why.map(x => x[0])].filter(Boolean);
    if (!say.includes(parts.join(', '))) bad.push(`a screen reader is not told ${parts.join(', ')}`); if (q.q !== 'pen' && b.label !== parts.join(', ')) bad.push(`its label: ${b.label}`);
  });
  if (q.q === 'pen') {
    const says = Object.fromEntries(c.btns.map(b => [b.id, b.says])), k = q.call; if (k.g && says.posts !== `3 points · ${k.g}% chance`) bad.push(says.posts);
    if (says.corner !== `${k.m > 2 ? k.m + ' m gained' : '5 m from the line'}, then ${k.z ? 'the whistle' : 'a lineout'}`) bad.push(says.corner); if (says.tap !== 'Run it from here' || (says.scrum && says.scrum !== 'Pack down, then pick a side')) bad.push(says.tap + ' ' + says.scrum);
  }
  return bad;
};
const pick = q => q.opts[(q.at*7 + q.opts.length) % q.opts.length].id;   // some call or other, the same each time

const SIZES = (process.env.SIZES || '').split(',').filter(Boolean), whole = !SIZES.length;
// 1. the words and the numbers
if (whole) {
  const seen = { pen:0, scrum:0, through:0 }, bad = [], tags = new Set(), sides = new Set(); let most = 0, assistant = 0;
  const watch = (tag, her) => { U.watchGo(); run(W => { if (!W.call) return false; const q = U.watchAsk(W.m, W.at); if (!q) { bad.push(`${tag}: a card with no question at ${W.at}`); return true; } seen[q.q]++; const w = wrong(W, q, her); if (w.length) bad.push(`${tag} at ${W.at}, ${q.q}: ${w[0]}`); if (q.short) sides.add(q.short); for (const o of q.opts) { for (const t of o.tags || []) tags.add(t.id + (t.v < 0 ? '-' : '')); most = Math.max(most, (o.tags || []).length); if (o.own && q.q === 'pen') assistant++; } return false; }, pick); U.watchFinishTap(); };
  for (const [nat, seed] of [['ENG', 4], ['FRA', 12], ['FIJ', 3], ['WAL', 9]]) for (const cat of ['men', 'women']) { nation(nat, seed, cat); watch(`${nat} ${cat}`, cat === 'women'); }
  for (let seed = 1; seed <= 6; seed++) { club(seed, seed % 2 ? 'men' : 'women'); watch('club ' + seed, seed % 2 === 0); }
  ok(!bad.length, `every card's words and numbers are the question's own, on the button and to a screen reader: ${seen.scrum} scrums, ${seen.through} through, ${seen.pen} penalties${bad.length ? `; ${bad.length} not: ${bad.slice(0, 3).join(' | ')}` : ''}`);
  ok(seen.scrum > 8 && seen.through > 8 && seen.pen > 8 && sides.size === 2 && assistant === seen.pen, `every kind of card came up, both short sides, the assistant's marked once at each penalty (${canon(seen)}; reasons ${[...tags].sort().join(' ')})`);
  // every reason and every sign, whatever the rules sent today: on a card put up by hand
  club(5); U.watchGo(); const W = run(w => w.call && w.call.q === 'scrum'), real = W && W.call, miss = []; let n = 0;
  for (const t of [...Object.keys(WHY).flatMap(id => [{ id, v:7 }, { id, v:-4 }]), ...Object.keys(STARS).map(k => ({ id:'star', v:3, t:k }))]) for (const [c, short] of [['left', 'left'], ['right', 'left']]) {
    const o = (id, side) => ({ id, n:id === 'left' ? 6 : 7, p:21, side, risky:side === 'open', tags:c === id ? [t, { id:'nonsense', v:2 }, { id:'quick', v:0 }] : [] }); W.call = { ...real, short, opts:[o('left', 'short'), { id:'hold', p:6, tags:[{ id:'safe' }] }, o('right', 'open')] }; U.watchPanel('call'); n++;
    const b = drawn().btns.find(x => x.id === c).why, w = [reason(t), ...(c === 'right' ? [['Riskier', 'down risk']] : [])]; if (canon(b) !== canon(w)) miss.push(`${canon(b)} not ${canon(w)}`);
  }
  W.call = { ...real, opts:real.opts.map(o => (o.id === 'left' ? { ...o, tags:[{ id:'quick', v:9 }, { id:'fresh', v:-8 }, { id:'weak', v:5 }] } : o)) }; U.watchPanel('call'); if (drawn().btns[0].why.filter(x => x[1] !== 'down risk').length !== 2) miss.push('three reasons shown');
  ok(!miss.length, `each reason has its word and its sign, one with nothing to add or no name is left out, and never more than two (${n} cards)${miss.length ? ': ' + miss.slice(0, 3).join('; ') : ''}`); W.call = real; U.watchFinishTap();
}

// 2. it waits, and a call goes on
if (whole) {
  const bad = []; let calls = 0, tactics = 0, chain = 0, gone = 0;
  for (let seed = 1; seed <= 5; seed++) {
    club(seed); U.watchGo(); let guard = 0;
    while (run(W => !!W.call) && guard++ < 40) {
      const W = U.watchState(), q = W.call, at = W.at, p = W.p, c = pick(q), o = q.opts.find(x => x.id === c), shown = canon(W.m.events.slice(0, at - 1)), who = o.n ? W.names[o.n - 1] : '', note = m => bad.push(`club ${seed} at ${at}, ${q.q} ${c}: ${m}`);
      for (let i = 0; i < 40; i++) U.watchFrame(0.25); if (W.at !== at || W.p !== p || W.mode !== 'call') note('the match went on');
      for (const m of ['tactics', 'stats', 'unit']) { U.watchPanel(m); if (W.mode !== 'call') note(m + ' covered it'); } if (U.watchCallTap('nonsense') || (q.q !== 'pen' && U.watchCallTap('tap')) || !W.call) note('a call that is not on the card was taken');
      if (guard % 2) U.watchPause(); const open = W.from; if (open === 'tactics') tactics++;
      if (!U.watchCallTap(c)) { note('refused'); break; } calls++;
      const now = q.q === 'pen' ? NAMES[c] : c === 'left' ? `Left It Goes: ${who}` : c === 'right' ? `Right It Goes: ${who}` : c === 'hold' ? 'We Keep Hold' : c === 'go' ? `${W.names[q.n - 1]} Backs Himself` : `Pass to ${who}`;
      if (W.said !== now || $('hw-live').textContent !== now) note(`the line says ${W.said}, a screen reader ${$('hw-live').textContent}, not ${now}`); if (W.paused || W.call) note('not on at once'); if (W.mode !== (open === 'tactics' ? 'tactics' : 'stats')) note('back in ' + W.mode);
      if (canon(W.m.events.slice(0, at - 1)) !== shown) note('what was shown has changed'); if (U.watchCallTap(c)) note('called twice');
      if (q.q === 'pen' && c === 'scrum' && W.m.events[at] && W.m.events[at].k === 'scrum') { const after = (W.m.events[at + 1] || {}).k, lost = after === 'turnover'; U.watchFrame(0.02); if (W.at !== at + 1) note('the scrum called was not packed at once'); else if (W.call && W.call.q === 'scrum') chain++; else if (!lost) { if (!['half', 'full', 'golden'].includes(after)) note('it was won, and not asked about'); } else { gone++; for (let i = 0; i < 9; i++) U.watchFrame(0.05); if (W.at !== at + 1) note('lost, and never seen to be packed'); } }
      if (guard === 3) U.watchPanel('tactics'); if (W.mode === 'tactics' && guard > 6) U.watchPanel('stats');
    }
    U.watchFinishTap();
  }
  ok(!bad.length && calls > 30, `${calls} calls: the match waits, nothing covers the card, and each goes on at once, said on the line and to a screen reader${bad.length ? `; ${bad.length} not: ${bad.slice(0, 3).join(' | ')}` : ''}`);
  ok(tactics > 0, `a card that came up over Tactics gives it back (${tactics})`); ok(chain > 0, `Scrum called at a penalty: packed there, its own card next (${chain}), or lost and seen to be (${gone})`);
  { // from the call to what comes of it, on the screen: at Highlights about a second and a half whatever it is, at Fast never so quick that the line goes unread
    const out = { key:[], normal:[], fast:[] }, slow = {}; for (const speed of Object.keys(out)) for (let seed = 1; seed <= 4; seed++) { club(seed); U.watchGo(); U.watchState().speed = speed; run(W => W.mode === 'full', q => { const W = U.watchState(), c = pick(q); if (q.q === 'pen') return c; const at = W.at; U.watchCallTap(c); let n = 0; while (U.watchState().at === at && n < 400) { U.watchFrame(0.05); n++; } out[speed].push(n*0.05); if (c === 'hold') slow[speed] = Math.max(slow[speed] || 0, n*0.05); return true; }); U.watchFinishTap(); }
    const span = v => [Math.min(...v), Math.max(...v)].map(x => x.toFixed(1)).join(' to '), K = out.key, F = out.fast; ok(K.length > 5 && Math.min(...K) >= 1.3 && Math.max(...K) <= 1.8 && F.length > 5 && Math.min(...F) >= 0.85 && Math.max(...F) <= 1.8 && Math.min(...out.normal) >= 1.3, `from a call to what comes of it: ${span(K)} seconds in Highlights, ${span(out.normal)} at Normal, ${span(F)} at Fast`); }
  { // what comes of it is said as it comes, never a hint in its place
    const bad = [], n = { caught:0, run:0 }; for (let seed = 1; seed <= 26; seed++) { club(seed); U.watchGo(); run(W => W.mode === 'full', q => { const W = U.watchState(), c = pick(q); if (q.q === 'pen') return c; const at = W.at, o = q.opts.find(x => x.id === c); U.watchCallTap(c); while (W.at === at) U.watchFrame(0.05);
        const was = W.m.events[at - 1], e = W.m.events[at], next = W.m.events[at + 1]; if (W.at !== at + 1 || W.call || W.mode === 'full' || W.mode === 'half') return true;
        if (q.q === 'through' && (c === 'go' ? was.tk : e.k === 'tackle')) { n.caught++; if (W.said !== `${W.names[o.n - 1]} is caught short of the line.`) bad.push(`${seed} at ${at}, ${c}: ${W.said}`); } else if (e.s === 0 && ['tackle', 'error', 'break'].includes(e.k)) { n.run++; if (!W.said.includes(W.names[e.n - 1])) bad.push(`${seed} at ${at}, ${c}: ${W.said}`); } return true; }); U.watchFinishTap(); }
    ok(!bad.length && n.caught > 3 && n.run > 5, `what comes of a call is said as it comes: ${n.run} runs, ${n.caught} caught short${bad.length ? `; ${bad.length} not: ${bad.slice(0, 3).join(' | ')}` : ''}`); }
  { // the tactics changed under a card (a line let go as it came up): its numbers are asked for again
    club(3); U.watchGo(); const W = run(w => w.call && w.call.q === 'scrum'), at = W.at; W.call = { ...W.call, opts:W.call.opts.map(o => ({ ...o, p:99 })) }; const done = U.watchTacSet('push', 'left'); ok(done && W.mode === 'call' && !wrong(W, U.watchAsk(W.m, at)).filter(x => !/screen reader|its label/.test(x)).length && !/99%/.test($('hw-side').innerHTML), 'a change of tactics as a card comes up: its numbers are drawn again'); U.watchFinishTap(); }
}

// 3. the page never moves the match
if (whole) {
  let same = 0, n = 0, calls = 0; const bad = [];
  for (const [kind, seed] of [...[1, 2, 3, 4, 5, 6].map(s => ['club', s]), ...[4, 9, 12].map(s => ['ENG', s])]) {
    const begin = () => (kind === 'club' ? club(seed) : nation(kind, seed)), made = [];
    begin(); U.watchGo(); run(W => W.mode === 'full', q => { const c = pick(q); made.push([q.at, c]); return c; }); const shown = card(U.last()); U.watchFinishTap();
    begin(); U.watchStart(); const took = made.every(([at, c]) => U.watchCall(c, at)); U.watchFinish(); n++; calls += made.length; if (took && card(U.last()) === shown) same++; else bad.push(`${kind} ${seed}${took ? '' : ' (a call refused)'}`);
  }
  ok(same === n && calls > 30, `the same calls with no screen at all: the same result, ${same} of ${n} matches, ${calls} calls${bad.length ? ': not ' + bad.join(', ') : ''}`);
  { // Finish Now with a card still up is no answer to it: with nothing called it is Instant's match, after some calls it is theirs
    const kinds = { pen:0, scrum:0, through:0 }, off = []; let ends = 0;
    for (let seed = 1; seed <= 12; seed++) for (const most of [0, 3]) {
      const made = []; club(seed); U.watchGo(); const W = run(w => w.call && made.length >= most, q => { const c = pick(q); made.push([q.at, c]); return c; }); if (!W) { U.watchFinishTap(); continue; }
      const kind = W.call.q; kinds[kind]++; ends++; U.watchFinishTap(); const shown = card(U.last()), gone = !U.watchState();
      club(seed); if (made.length) { U.watchStart(); for (const [at, c] of made) U.watchCall(c, at); U.watchFinish(); } else U.sim(); if (!gone || card(U.last()) !== shown) off.push(`club ${seed}, a ${kind} card after ${made.length} calls`);
    }
    ok(!off.length && ends > 18 && Object.values(kinds).every(Boolean), `Finish Now with a card still up answers nothing: Instant's match with no call made, the calls' own after some (${ends} matches, ${canon(kinds)})${off.length ? `; ${off.length} not: ${off.slice(0, 3).join(', ')}` : ''}`);
  }
  const src = read('src/ui-coach-watch.js').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ''); ok(!/\brnd\(|Math\.random|hcRng|modelMatch\(|\.w\.(cl|lv)\s*=|\bsave\(\)/.test(src), 'the page draws no random number, plays no match of its own and writes nothing in the log');
}

// 4. the pitch
if (whole) {
  const bad = [], GAPS = { 568:5.64, 844:4.07 }, near = { 568:Infinity, 844:Infinity }; let scrums = 0, runs = 0, clear = 0, homes = 0;   // GAPS: a dot's width in metres at 568x320, and at 844x390 with an iPhone's margins
  const nearest = r => { let d = Infinity; const all = r.p.flat(); all.forEach((a, i) => all.forEach((b, j) => { if (j > i) d = Math.min(d, Math.hypot(a[0] - b[0], a[1] - b[1])); })); return d; };
  const placed = W => { const out = {}; for (const [w, g] of Object.entries(GAPS)) { W.gap = g; out[w] = U.watchPlace(W.m.events[W.at - 1], W.at); near[w] = Math.min(near[w], nearest(out[w])/g); } return out[844]; };
  for (let seed = 1; seed <= 12; seed++) {
    club(seed); U.watchGo(); let prev = null; const note = m => bad.push(`club ${seed} at ${U.watchState().at}: ${m}`);
    run(W => {
      if (prev && W.at === prev.at + 1) {                 // the run after a scrum's call
        const e = W.m.events[W.at - 1], y = placed(W).ball[1]; if (['tackle', 'break', 'error'].includes(e.k)) { runs++; if (prev.c === 'hold' ? y < 15 || y > 55 : prev.c === 'left' ? y > 26 : y < 44) note(`${prev.c} called and the run at ${y.toFixed(0)}`); }
        prev = null;
      }
      return W.mode === 'full';
    }, q => {
      const W = U.watchState(), e = W.m.events[W.at - 1], r = placed(W), [us, them] = r.p, c = pick(q);
      if (q.q === 'scrum') {
        scrums++; const pack = us.slice(0, 3).reduce((a, v) => a + v[1], 0)/3;
        if (q.short === 'left' ? pack > 30 : pack < 40) note(`packed at ${pack.toFixed(0)}, its short side the ${q.short}`); if (Math.abs(r.ball[0] - (110 - q.x)) > 1) note('not where it was given');
        if (!(us[5][1] < pack - 6 && us[6][1] > pack + 6)) note('no wide man of yours each side'); if (Math.abs(them[6][1] - us[5][1]) > 6 || Math.abs(them[5][1] - us[6][1]) > 6 || them[6][0] < us[5][0] + 8 || them[5][0] < us[6][0] + 8) note('theirs not facing them');
        prev = { at:q.at, c };
      }
      if (q.q === 'through') {
        clear++; const man = us[q.n - 1], told = [W.said, $('hw-live').textContent, $('hw-side').innerHTML.replace(/<[^>]*>/g, ' ')].join(' ');
        if (Math.abs(man[0] - 10 - q.from) > 0.6 || Math.abs(q.from + q.x - 100) > 1.01) note(`the man at ${man[0] - 10}, through at ${q.from}`); if (r.car[0] !== 0 || r.car[1] !== q.n) note('not on the ball'); if (them.filter(v => v[0] < man[0]).length < 5) note('not past them');
        if (e.m && e.m !== Math.round(q.x) && new RegExp(`\\b${e.m}\\b ?(m\\b|metres)`).test(told)) note(`his ${e.m} metres told`);
        U.watchCallTap(c); W.gap = GAPS[844]; const next = W.m.events[W.at], go = U.watchPlace(W.m.events[W.at - 1], W.at), n = c === 'pass' ? q.opts.find(o => o.id === 'pass').n : q.n;
        if (go.car[1] !== n) note(`${c} called and No. ${go.car[1]} on the ball`); if (next && next.k === 'try' && next.s === 0) { homes++; if (go.ball[0] < 108 || go.p[1].some(v => v[0] > go.p[0][n - 1][0])) note(`a try, and his run stops at ${go.ball[0].toFixed(0)}`); } else if (go.ball[0] < 10 + q.from) note('he goes back');
        return true;
      }
      return c;
    });
    U.watchFinishTap();
  }
  ok(!bad.length && scrums > 8 && clear > 8 && runs > 8 && homes > 2, `${scrums} scrums packed nearer their short side with a wide man each side, ${runs} runs down the side called, ${clear} men through where they went through and nothing said of how far, ${homes} of them run to the line for a try${bad.length ? `; ${bad.length} not: ${bad.slice(0, 4).join(' | ')}` : ''}`);
  ok(near[568] > 0.97 && near[844] > 0.97, `no number covered on any of them (the nearest two dots ${near[568].toFixed(2)} of a dot apart at 568x320, ${near[844].toFixed(2)} at 844x390)`);
}

// 5. the flash, and 6. full time
if (whole) {
  const bad = [], full = []; let mine = 0, other = 0, matches = 0, named = 0, own = 0, his = 0;
  for (let seed = 1; seed <= 16; seed++) {
    const her = seed % 4 === 0; club(seed, her ? 'women' : 'men'); U.watchGo(); let on = false, held = 0, was = null; const made = []; matches++;   // made: every call, the ones the match does anyway too
    for (let i = 0; i < 40000; i++) {
      const W = U.watchState(); if (!W || W.mode === 'full') break; if (W.mode === 'half') { U.watchSecond(); continue; } if (W.call) { const c = pick(W.call); made.push({ e:W.at, ...(W.call.q === 'pen' ? null : { q:W.call.q }), c }); if (c === W.call.a) own++; U.watchCallTap(c); continue; } const at0 = W.at; U.watchFrame(0.05);
      const is = W.flash > 0 && !$('hw-flash').hidden;
      if (is && !on) { const e = W.m.events[W.at - 1], k = e.s === 0 ? U.watchCredited(W.m, W.at, { ...live().w, cl:made }) : null, h = $('hw-flash').innerHTML, says = one(h, /class="hw-fc"><i>[^<]*<\/i><b[^>]*>([\s\S]*?)<\/b>/), name = k && k.n ? W.names[k.n - 1] : '';
        const w = !k ? '' : { left:`Left, to ${name}`, right:`Right, to ${name}`, hold:'Keep Hold', pass:`Pass to ${name}`, go:`${name} Backs ${her ? 'Herself' : 'Himself'}` }[k.c] || NAMES[k.c];
        if (says !== w || /Your Call/.test(h) !== !!k || (k && !$('hw-live').textContent.endsWith(`Your Call: ${w}.`))) bad.push(`club ${seed} at ${W.at}: "${says}", not "${w}"`); if (k) { mine++; if (!(live().w.cl || []).some(x => x.e === k.at)) his++; } else other++; held = 0; was = { at:W.at, k }; }
      if (is) held += 0.05; if (is && W.at !== was.at) bad.push(`club ${seed}: the match went on under it (${at0})`); if (!is && on && held < (was.k ? 1.9 : 1.1)) bad.push(`club ${seed}: up ${held.toFixed(1)}s`); on = is;
    }
    const W = U.watchState(), K = W.credit, h = $('hw-side').innerHTML, t = text(h), us = W.view.score[0], them = W.view.score[1];
    if (K && K.best) { named++; if (/hw-chart/.test(h)) full.push(`club ${seed}: the line and the call`); if (!t.startsWith(`Full Time ${us > them ? 'Won' : us < them ? 'Lost' : 'Drew'} ${us} – ${them} Your Call `)) full.push(t.slice(0, 80)); const e = K.best.by ? K.best.by : 0; if (K.best.tries && !e) full.push(`club ${seed}: a try from it and nobody named`); if (e && !t.includes(e === K.best.n ? (her ? ' She scored.' : ' He scored.') : ` ${W.names[e - 1]} scored.`)) full.push(t); if (!t.includes(`At ${U.watchClockText ? U.watchClockText(K.best.mins) : ''}`)) full.push('when'); }
    else if (!/hw-chart/.test(h)) full.push(`club ${seed}: no call to name, and no line`);
    if (K && K.pts ? !t.includes(`All Your Calls ${K.pts} of Your ${us} Points`) : /Your Calls/.test(t)) full.push(`club ${seed}: ${t}`); if (/came off|\d of \d+ calls|worked/i.test(t)) full.push('a count: ' + t); if (!/id="hw-go"[^>]*>\s*<span[^>]*>Result</.test(h)) full.push('no Result');
    U.watchFinishTap();
  }
  ok(!bad.length && mine > 3 && other > 3, `${mine} tries from a call say Your Call and what it was, and stay up two seconds; ${other} others say nothing of it${bad.length ? `; ${bad.length} not: ${bad.slice(0, 3).join(' | ')}` : ''}`);
  ok(!own || his > 0, `a call that is what the match does anyway is yours too when you press it (${his} of those tries, ${own} such calls)`);
  ok(!full.length && named > 3, `full time in ${matches} matches: the one call that mattered most, who scored, the points of them all, and never a count (${named} named)${full.length ? `; ${full.length} not: ${full.slice(0, 3).join(' | ')}` : ''}`);
  // every way it can read, put up by hand
  const says = (cat, best, pts = 7) => { club(2, cat); U.watchGo(); const W = run(w => w.mode === 'full', pick); W.credit = { pts, best }; U.watchPanel('full'); const t = text($('hw-side').innerHTML), names = W.names.slice(); U.watchFinishTap(); return [t, names]; }, b = o => ({ at:9, q:'scrum', c:'right', n:7, side:'open', mins:71.34, d:-2, pts:7, tries:1, by:7, ...o }), miss = [], has = (cat, o, f, pts) => { const [t, n] = says(cat, o && b(o), pts), w = f(n); if (![].concat(w).every(x => t.includes(x))) miss.push(`"${t}" has not "${w}"`); };
  has('men', {}, n => `Your Call Right, to ${n[6]} At 71:20, two points down. He scored. All Your Calls 7 of Your`); has('women', {}, () => 'two points down. She scored.'); has('men', { by:3 }, n => `two points down. ${n[2]} scored.`);
  has('men', { c:'left', n:6, by:6, d:0 }, n => [`Left, to ${n[5]}`, 'At 71:20, level. He scored.']); has('men', { c:'hold', n:0, d:1, by:2 }, n => ['Your Call Keep Hold At', `one point up. ${n[1]} scored.`]); has('men', { c:'go', q:'through', n:7, d:-1 }, n => [`${n[6]} Backs Himself`, 'one point down. He scored.']); has('women', { c:'go', q:'through', n:5, by:5, d:10 }, n => [`${n[4]} Backs Herself`, 'ten points up. She scored.']);
  has('men', { c:'pass', q:'through', n:6, by:6, d:-17 }, n => [`Pass to ${n[5]}`, 'At 71:20, 17 points down. He scored.']); has('men', { c:'posts', q:'pen', n:0, by:0, tries:0, pts:3, d:0 }, () => 'Your Call Posts At 71:20, level. It brought three points.'); has('men', { c:'corner', q:'pen', n:0, by:0, tries:1, pts:5 }, () => ['Corner', 'It led to a try.']);
  { const [t] = says('men', null, 5); if (!/^Full Time All Your Calls 5 of Your \d+ Points Result$/.test(t)) miss.push('the points alone: ' + t); const [u] = says('men', null, 0); if (u !== 'Full Time Result') miss.push('nothing to say: ' + u); }
  ok(!miss.length, `and every way it can read: ahead, behind and level, who scored, his and hers, a goal, the points alone, nothing at all${miss.length ? ': ' + miss.slice(0, 3).join('; ') : ''}`);
}

// 7. Kids, Full Auto, the slider and the words
if (whole) {
  const quiet = (tag, set) => { club(3); set(); U.watchGo(); let asked = 0; const seen = []; for (let i = 0; i < 40000; i++) { const W = U.watchState(); if (!W || W.mode === 'full') break; if (W.mode === 'half') { U.watchSecond(); continue; } if (W.call) { asked++; U.watchCallTap(pick(W.call)); continue; } U.watchFrame(0.25); if (/hw-fc/.test($('hw-flash').innerHTML) || /hw-q/.test($('hw-side').innerHTML)) seen.push(W.at); } const h = $('hw-side').innerHTML; U.watchFinishTap(); ok(!asked && !seen.length && /hw-chart/.test(h) && !/hw-wc/.test(h), `${tag}: never asked, no Your Call, full time as it was (${asked}, ${seen.length})`); };
  $('hw-flash').innerHTML = ''; quiet('Full Auto', () => { st.calls = 0; }); quiet('Kids', () => { st.calls = 2; st.kids = true; st.diff = 0; }); st.kids = false; st.diff = 1; st.calls = 2;
  ok(U.CALL.modes.join() === 'Full Auto,Key Moments,Every Moment', 'the Decisions slider keeps its three words');
  const src = read('src/ui-coach-watch.js').replace(/\/\*[\s\S]*?\*\//g, ''), part = src.slice(src.indexOf('const HW_CALLS'), src.indexOf('function hwExcite')), words = [...part.matchAll(/\b[TK]_\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1]), plain = words.map(w => w.replace(/##.*/, ''));
  ok(words.length > 45 && !plain.some(w => /[\u2014\u2192\u25b6]/.test(w)), `${words.length} phrases, no em dash and no arrow in them`);
  const other = w => w.replace(/\b(Himself|He|Herself|She)\b/g, x => ({ Himself:'Herself', He:'She', Herself:'Himself', She:'He' }[x])), his = plain.filter(w => /\b(he|him|his|himself|she|her|hers|herself|man|men|woman|women)\b/i.test(w)); ok(his.length === 6 && his.every(w => plain.includes(other(w))), `what is said of a man or a woman has both (${his.join(', ')})`);
  const label = w => w.replace(/\{\d\}/g, 'X').split(' ').every((x, i) => /^[A-Z0-9(·,]/.test(x) || (i && /^(a|of|the|to|in|or|and|with|is)[,:]?$/.test(x))), labels = plain.filter(w => !/[.!]$/.test(w) && !/^\d|\{0\} m|^5 m|^(two|three|four|five|six|seven|eight|nine|ten)$|, then|from here|chance$/.test(w)); ok(labels.every(label), `labels are Title Case${labels.every(label) ? '' : ': ' + labels.filter(w => !label(w)).join(', ')}`);
}
if (whole) console.log(`  (headless: ${((performance.now() - t0)/1000).toFixed(1)}s)`);

// 8. in Chromium
/* What the page's own side needs, put in once a page: a match watched up to a card of the kind asked for, the ways out lit on the pitch, and whether all of it fits. */
function inPage() {
  const T = window.__tryline, H = T.coach, C = T.club, $ = id => document.getElementById(id), st = T.debug.settings();
  st.calls = 2; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
  const pick = q => q.opts[(q.at*7 + q.opts.length) % q.opts.length].id;
  const club = (seed, cat = 'men') => { H.end(); C.job = null; const at = { union:'ENG', county:'SUR' }; C.start({ ...at, seed, cat, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; H.watchGo(); };
  /* a match from kick-off to where f holds, the calls on the way made by how; the seed it was found at, and how many calls there were. Out of sight till it is there, so that nothing on the way is drawn or measured */
  const find = (f, how = pick, o = {}) => {
    const S = $('s-coach-watch'), shown = r => { S.style.display = ''; const W = H.watchState(); if (r && W) H.watchPanel(W.mode); return r; };
    for (let seed = o.seed || 1; seed < 90; seed++) { club(seed, o.cat); if (o.before) o.before(); S.style.display = 'none'; let n = 0; for (let i = 0; i < 40000; i++) { const W = H.watchState(); if (!W) break; if (f(W, n)) return shown({ seed, n }); if (W.mode === 'full') break; if (W.mode === 'half') H.watchSecond(); else if (W.call) { n++; if (!H.watchCallTap(how(W.call))) break; } else H.watchFrame(o.dt || 0.25); } if (o.only) break; }
    return shown(null);
  };
  const to = (kind, o = {}) => find(W => W.call && W.call.q === kind && (!o.at || o.at(W.call)), pick, o);
  /* the floodlight's gold on the pitch: how much of it, and its middle across the pitch (0 the top, 1 the foot) */
  const gold = () => { H.watchFrame(0.001); const cv = $('hw-pitch'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0, y = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 255) < 12 && Math.abs(d[i + 1] - 207) < 12 && Math.abs(d[i + 2] - 61) < 26) { n++; y += Math.floor(i/4/cv.width); } return { n, y:n ? y/n/cv.height : 0 }; };
  const fits = sel => {
    const S = document.querySelector(sel), R = S.getBoundingClientRect(), out = [], seen = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', say = e => (e.textContent || e.id).trim().slice(0, 24);
    if (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1) out.push(`runs over by ${S.scrollHeight - S.clientHeight}`);
    for (const e of S.querySelectorAll('*')) {
      if (!seen(e) || ['CANVAS', 'INPUT', 'I'].includes(e.tagName) && !e.textContent.trim()) continue; const r = e.getBoundingClientRect(), own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
      if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5 || r.top < -0.5 || r.right > R.right + 1 || r.bottom > R.bottom + 1) out.push('past the edge: ' + say(e)); if (own && parseFloat(getComputedStyle(e).fontSize) < 10.99) out.push(`${getComputedStyle(e).fontSize}: ${say(e)}`);
      const box = e.closest('.btn, .hw-wc'); if (box) { const b = box.getBoundingClientRect(); if (r.bottom > b.bottom - 0.5 || r.right > b.right - 0.5 || r.top < b.top + 0.5) if (e !== box) out.push('over its box: ' + say(e)); } if (own) { const q = document.createRange(); q.selectNodeContents(e); const w = q.getBoundingClientRect(), c = e.getBoundingClientRect(); if (w.right > c.right + 1.5 && getComputedStyle(e).display !== 'inline') out.push('cut: ' + say(e)); }
    }
    for (const b of S.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.height < 43.99 || r.width < 43.99) out.push(`${Math.round(r.width)}x${Math.round(r.height)}: ${say(b)}`); if (b.scrollHeight > b.clientHeight + 1) out.push('cut: ' + say(b)); }
    { const b = S.querySelector('.hw-qh b'); if (b && b.getBoundingClientRect().top - R.top < 0.14*parseFloat(getComputedStyle(b).fontSize)) out.push('an accent over the heading would be cut'); }   // Echeverría Is Through, Terminé: the panel cuts what stands over its edge
    // two runs of words on each other
    const runs = [...S.querySelectorAll('b, i, em, .hw-why, .hw-qp, .lbl, p, .hw-cs, .hw-fw')].filter(e => seen(e) && !e.querySelector('b, i, em, .hw-why') && e.textContent.trim()).map(e => [e, e.getBoundingClientRect()]); runs.forEach(([a, x], i) => runs.forEach(([c, y], j) => { if (j > i && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1.5 && y.top < x.bottom - 1.5) out.push(`${say(a)} on ${say(c)}`); }));
    return [...new Set(out)];
  };
  /* a card by hand, as full as it can be: the longest name, the longest reasons on both sides */
  const longest = kind => { const W = H.watchState(), q = W.call, long = 'Moengangongo'; W.names = W.names.map(() => long); const t = (id, v, t) => ({ id, v, t });
    W.call = { ...q, opts:q.opts.map(o => (o.id === 'left' || o.id === 'right' ? { ...o, p:48, risky:o.side === 'open', tags:o.id === 'left' ? [t('weak', -12), t('seen', -6)] : [t('weak', 12), t('seen', -6)] } : o.id === 'go' ? { ...o, p:88, tags:[t('far', -21), t('star', 11, 'handoff')] } : o.id === 'pass' ? { ...o, p:88, tags:[t('near', 14), t('quick', -11)] } : o)) }; H.watchPanel('call'); return kind; };
  const card = () => { const W = H.watchState(); return { mode:W.mode, at:W.at, p:W.p, paused:W.paused, said:W.said, call:W.call && W.call.q, ids:W.call ? W.call.opts.map(o => o.id) : [], ring:(e => (e ? e.dataset.call || e.id : null))(document.querySelector('.padfocus')), whole:(e => { if (!e) return null; const r = e.getBoundingClientRect(), p = $('hw-side').getBoundingClientRect(), k = getComputedStyle(e), o = parseFloat(k.outlineOffset) + parseFloat(k.outlineWidth); return r.left - o >= p.left - 0.5 && r.right + o <= p.right + 0.5 && r.bottom + o <= p.bottom + 0.5; })(document.querySelector('#hw-side .padfocus')), key:(e => (e && e.dataset ? e.dataset.call || null : null))(document.activeElement), live:$('hw-live').textContent, press:W.press }; };
  window.dz = { T, H, C, st, pick, club, find, to, gold, fits, longest, card, $ };
}
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  if (process.env.SHOTS) fs.mkdirSync(process.env.SHOTS, { recursive:true });
  const open = async (w, h, o = {}) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:!o.mouse, hasTouch:!o.mouse, serviceWorkers:'block', reducedMotion:o.calm ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9, calls:2 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(250); await page.evaluate(inPage);
    if (o.inset) await page.evaluate(() => { for (const [k, v] of [['--sal', '47px'], ['--sar', '47px'], ['--sab', '21px']]) document.documentElement.style.setProperty(k, v); });
    const cdp = o.mouse ? null : await ctx.newCDPSession(page), card = () => page.evaluate(() => window.dz.card()), mid = sel => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }, sel);
    const finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:p ? [{ x:p.x, y:p.y }] : [] });
    return { ctx, page, errors, card, mid, finger, down:p => finger('touchStart', p), up:() => finger('touchEnd'), shot:(n, l = 'en') => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/${n}-${w}x${h}${o.inset ? 'i' : ''}${l === 'en' ? '' : '-' + l}.png` }) : null) };
  };
  try {
    for (const [w, h, inset, look1] of [[844, 390, 1], [667, 375], [568, 320], [844, 340, 1, 1], [667, 320, 0, 1]].filter(([w, h]) => whole || SIZES.includes(`${w}x${h}`))) {   // look1: Safari with its address bar up, the cards looked at alone
      const g = await open(w, h, { inset }), { page, card, mid } = g, at = `${w}x${h}${inset ? ', an iPhone’s margins' : ''}: `, sel = c => `[data-call="${c}"]`, gold = () => page.evaluate(() => window.dz.gold()), to = (kind, o) => page.evaluate(([k, o]) => window.dz.to(k, o), [kind, o]);
      if (!look1) {
      // a finger: what is under it lit, and nothing called till it lifts there
      const found = await to('scrum'); await wait(700); const c0 = await card(), g0 = await gold(), lit = {};
      for (const c of ['left', 'hold', 'right']) { const p = await mid(sel(c)); await g.down(p); await wait(60); lit[c] = await gold(); if (c === 'right') await g.shot('scrum-lit'); await g.finger('touchMove', { x:p.x - w*0.5, y:p.y }); await wait(30); await g.up(); await wait(60); }
      const g1 = await gold(), c1 = await card(), ways = await page.evaluate(() => window.dz.H.watchState().call.short); ok(found && c0.call === 'scrum' && c1.mode === 'call' && c1.at === c0.at, at + `a finger put on each way and slid off it calls nothing (${c1.mode})`);
      ok(['left', 'hold', 'right'].every(c => lit[c].n > g0.n + 150) && lit.left.y < lit.hold.y && lit.hold.y < lit.right.y && g1.n < g0.n + 60, at + `the way under it lit in gold on the pitch, the left at the top and the right at the foot, and out again (${[g0, lit.left, lit.hold, lit.right, g1].map(v => `${v.n} at ${v.y.toFixed(2)}`).join(', ')}; short side ${ways})`);
      await g.shot('scrum'); await page.touchscreen.tap(...Object.values(await mid(sel('right')))); await wait(40); { const c = await card(), v = await gold(); ok(c.mode === 'stats' && /^Right It Goes: ./.test(c.said) && c.live === c.said && v.n > g0.n + 150, at + `Right by touch: "${c.said}", said to a screen reader, its way still lit till the run comes`); }
      // held as it comes up, and a double tap: the second lands on nothing
      { let held = null; for (let k = 0; k < 6 && held == null; k++) {   // brought up by the match's own frames, a finger landing where a button will be as it comes
          await page.evaluate(k => { const D = window.dz; D.find(W => { const q = !W.call && W.mode === 'stats' && D.H.watchAsk(W.m, W.at + 1); return q && q.q === 'scrum'; }, D.pick, { seed:3 + k }); D.H.watchState().paused = true; }, k); await wait(600);
          const p0 = await page.evaluate(() => { const D = window.dz, W = D.H.watchState(); W.paused = false; for (let i = 0; i < 4000 && !W.call; i++) D.H.watchFrame(0.02); window.__up = performance.now(); window.__tap = null; addEventListener('pointerdown', () => { window.__tap = performance.now() - window.__up; }, { once:true, capture:true }); const b = document.querySelector('[data-call="left"]').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; });
          await page.touchscreen.tap(p0.x, p0.y); await wait(30); const late = await page.evaluate(() => window.__tap); if (late != null && late < 300) held = (await card()).mode === 'call'; }
        ok(held === true, at + 'a tap as the card comes up is held'); await wait(800); await page.touchscreen.tap(...Object.values(await mid(sel('left')))); await wait(40); ok((await card()).mode === 'stats', at + 'and one after it counts'); }
      { await to('scrum', { seed:5 }); await wait(700); const p = await mid(sel('right')); await g.down(p); await g.up(); await wait(30); await g.down(p); await g.up(); await wait(120); const c = await card(); ok(c.mode === 'stats' || (c.mode === 'call' && c.call !== 'scrum'), at + `Right tapped twice: called once, and Tactics under the finger does not open (${c.mode})`); }
      { // Scrum at a penalty, tapped twice: its own card comes up at once under the second tap
        const chain = await page.evaluate(() => { const D = window.dz; for (let seed = 1; seed < 60; seed++) { let hit = null; D.find((W, n) => { if (hit != null) return true; if (W.call && W.call.q === 'pen' && W.call.opts.some(o => o.id === 'scrum')) { D.H.watchCallTap('scrum'); D.H.watchFrame(0.02); if (W.call && W.call.q === 'scrum') hit = n; } return hit != null; }, D.pick, { seed, only:1 }); if (hit != null) { let seen = 0; const again = D.find((W, n) => W.call && W.call.q === 'pen' && n === hit, q => { seen++; return q.q === 'pen' && q.opts.some(o => o.id === 'scrum') ? 'scrum' : D.pick(q); }, { seed, only:1 }); if (again) return seed; } } return null; });
        if (chain == null) console.log(`note: ${at}no scrum called at a penalty was won, so its card was not tapped`);
        else { await wait(700); const p = await mid(sel('scrum')); await g.down(p); await g.up(); await wait(50); await g.down(p); await g.up(); await wait(150); const c = await card(); ok(c.call === 'scrum' && /^Scrum, our ball/.test(c.said), at + `Scrum at a penalty tapped twice: packed there, its card up, and the second tap answers nothing (${c.call}, "${c.said}")`); } }
      // a controller
      { await page.evaluate(() => { const D = window.dz; D.club(4); D.T.setFocus(D.$('hw-tac')); D.to('scrum', { before:() => D.T.setFocus(D.$('hw-tac')) }); }); const r0 = await card(), y0 = await gold(); await page.evaluate(() => window.__tryline.navPress(0)); await wait(40); const m0 = await card(); await wait(700);
        await page.evaluate(() => window.__tryline.navMove(0, 0, -1)); const r1 = await card(), y1 = await gold(); await page.evaluate(() => { window.__tryline.navMove(0, 0, 1); window.__tryline.navMove(0, 0, 1); }); const r2 = await card(), y2 = await gold(); await page.evaluate(() => window.__tryline.navBack(0)); const b1 = await card(); await wait(800); await page.evaluate(() => window.__tryline.navBack(0)); const b2 = await card(); await wait(800); await page.evaluate(() => window.__tryline.navPress(0)); await wait(40); const r3 = await card();
        ok(r0.ring === 'hold' && r1.ring === 'left' && r2.ring === 'right' && r0.whole && r1.whole && r2.whole && y1.y < y0.y && y0.y < y2.y && Math.min(y0.n, y1.n, y2.n) > 150, at + `a controller: the ring starts on Keep Hold, Up is Left, Down is Right, whole, each way lit (${[r0, r1, r2].map(r => `${r.ring} ${r.whole}`)})`);
        ok(m0.mode === 'call' && b1.paused && b1.mode === 'call' && !b2.paused && /^Right It Goes/.test(r3.said) && r3.ring && r3.ring !== 'right', at + `A as it comes up is held, B pauses and plays on with the card still there, A calls it and the ring goes on to ${r3.ring}`); }
      { const rings = {}; for (const kind of ['through', 'pen']) { await page.evaluate(kind => { const D = window.dz; D.to(kind, { before:() => D.T.setFocus(D.$('hw-tac')) }); }, kind); rings[kind] = await page.evaluate(() => { const W = window.dz.H.watchState(), o = W.call.opts.find(x => x.own), c = window.dz.card(); return [c.whole && c.ring, W.call.q === 'pen' ? o.id : 'go']; }); } ok(Object.values(rings).every(([a, b]) => a === b), at + `the ring on what he does anyway for a man through, on the assistant’s at a penalty (${JSON.stringify(rings)})`); await page.evaluate(() => window.__tryline.setFocus(null)); }
      // the keyboard
      { await to('scrum', { seed:2 }); await wait(500); await page.evaluate(() => document.activeElement && document.activeElement.blur()); const seen = [], y = []; for (let k = 0; k < 12 && seen[seen.length - 1] !== 'right'; k++) { await page.keyboard.press('Tab'); const c = await card(); if (c.key) { seen.push(c.key); y.push((await gold()).y); } }
        await page.keyboard.press('Escape'); const p1 = await card(); await page.keyboard.press('Escape'); await page.keyboard.press('Enter'); await wait(40); const c = await card(); ok(seen.join() === 'left,hold,right' && y[0] < y[1] && y[1] < y[2] && p1.paused && c.mode === 'stats' && /^Right It Goes/.test(c.said), at + `the keyboard: Tab goes ${seen.join(', ')}, each lit; Escape pauses; Enter calls it`); }
      }
      // every card, the flash and full time, whole, in each language, with the longest names and reasons
      for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) {
        await page.evaluate(l => window.__tryline.lang.set(l), l); const all = [], look = async (n, shot = true) => { await wait(l === 'en' ? 120 : 260); const b = await page.evaluate(() => window.dz.fits('#hw-side')); if (b.length) all.push(`${n}: ${b.slice(0, 4).join('; ')}`); if (shot) await g.shot(n, l); };
        for (const [n, kind, o] of [['scrum-left-short', 'scrum', 'left'], ['scrum-right-short', 'scrum', 'right'], ['through', 'through'], ['penalty', 'pen', 'g'], ['penalty-last', 'pen', 'z']]) {
          const f = await page.evaluate(([kind, o]) => window.dz.to(kind, { at:q => !o || q.short === o || (o === 'g' && q.g > 0) || (o === 'z' && q.z) }), [kind, o]); if (!f) { all.push('none found: ' + n); continue; } await wait(500); await look(n);
          if (kind === 'through') { const two = await page.evaluate(() => { const b = document.querySelector('.hw-qh b'), i = document.querySelector('.hw-qh span'); return window.dz.H.watchState().names[window.dz.H.watchState().call.n - 1].length <= 8 && i.getBoundingClientRect().top > b.getBoundingClientRect().top + b.offsetHeight*0.8 ? b.textContent : ''; }); if (two && l === 'en') all.push(`the heading on two lines: ${two}`); }
          { const tall = await page.evaluate(() => [...document.querySelectorAll('#hw-side [data-call]')].map(b => b.getBoundingClientRect().height)); if (kind !== 'pen' && Math.max(...tall) - Math.min(...tall) > 1) all.push(`${n}: buttons of ${tall.map(Math.round).join(', ')}`); }
          if (kind !== 'pen') { await page.evaluate(k => window.dz.longest(k), n); await look(n + '-longest'); const why = await page.evaluate(() => [...document.querySelectorAll('#hw-side .hw-q')].map(b => [b.dataset.call, b.querySelectorAll('.hw-why:not([hidden])').length, !!b.querySelector('.risk:not([hidden])')])); if (why.some(([c, k, r]) => (c !== 'hold' && k < (r ? 2 : 1)))) all.push(`${n}: a reason short, ${JSON.stringify(why)}`); }
          if (kind === 'scrum') { // less room than any phone has, as a longer language would leave it: the smaller reasons go, and nothing is cut
            const r = await page.evaluate(() => { const D = window.dz, S = D.$('hw-side'); for (let h = S.clientHeight; h > 150 && !S.querySelector('.hw-why[hidden]'); h -= 2) { S.style.maxHeight = h + 'px'; D.H.watchPanel('call'); } const bad = D.fits('#hw-side'), why = [...S.querySelectorAll('.hw-q')].map(b => [b.querySelectorAll('.hw-why:not([hidden])').length, !!b.querySelector('.risk:not([hidden])')]), gone = S.querySelectorAll('.hw-why[hidden]').length; S.style.maxHeight = ''; D.H.watchPanel('call'); return { bad, why, gone }; });
            if (r.bad.length || !r.gone || r.why.some(([k]) => !k) || !r.why.some(([, k]) => k)) all.push(`${n}, short of room: ${JSON.stringify(r).slice(0, 200)}`); }
        }
        const f = await page.evaluate(() => { const D = window.dz, r = D.find(W => W.flash > 0 && /hw-fc/.test(D.$('hw-flash').innerHTML), D.pick, { dt:0.05 }); if (r) { const W = D.H.watchState(); W.flash = 1e6; D.$('hw-flash').style.animation = 'none'; } return r; }); await wait(150); const flash = await page.evaluate(() => { const D = window.dz, b = D.$('hw-flash'), r = b.getBoundingClientRect(), long = b.querySelector('.hw-fc b'); const one = D.fits('#hw-flash'), n = b.querySelector('.hw-fc').textContent; long.textContent = D.T.lang.T('{0} Backs Himself', 'Moengangongo'); return { bad:[...one, ...D.fits('#hw-flash').map(x => 'longest, ' + x)], full:r.width > innerWidth*0.8 && r.height > innerHeight*0.8, n }; });
        if (!f || flash.bad.length || !flash.full) all.push(`the flash: ${flash.bad.slice(0, 3).join('; ')}`); await g.shot('flash', l);
        const F = await page.evaluate(() => { const D = window.dz; return D.find(W => W.mode === 'full' && W.credit && W.credit.best && W.credit.best.tries > 0, D.pick, {}); }); await wait(200); if (!F) all.push('no full time with a call to name'); await look('full-time');
        for (const [n, c] of [['full-time-longest', { c:'go', q:'through', n:7, by:3 }], ['full-time-hold', { c:'hold', q:'scrum', n:0, by:2 }], ['full-time-points', null]]) { await page.evaluate(c => { const D = window.dz, W = D.H.watchState(); W.names = W.names.map(() => 'Moengangongo'); W.view = { ...W.view, score:[47, 45] }; W.credit = { pts:47, best:c && { at:9, side:'open', mins:71.34, d:-10, pts:7, tries:1, ...c } }; D.H.watchPanel('full'); }, c); await look(n); }
        ok(!all.length, at + `${l}: every card, the flash and full time whole, nothing under 11px, every button 44px, the longest names and reasons too${all.length ? ': ' + all.slice(0, 6).join(' | ') : ''}`);
      }
      ok(!g.errors.length, at + 'no page errors' + (g.errors.length ? ': ' + g.errors[0] : '')); await g.ctx.close();
    }
    { // a mouse: the way under it lit, a click calls it
      const g = await open(844, 390, { mouse:true }), { page, card, mid } = g; await page.evaluate(() => window.dz.to('scrum')); await wait(600); const g0 = await page.evaluate(() => window.dz.gold()), p = await mid('[data-call="left"]'); await page.mouse.move(p.x, p.y); await wait(40); const g1 = await page.evaluate(() => window.dz.gold()); await page.mouse.move(100, 200); await wait(40); const g2 = await page.evaluate(() => window.dz.gold()); await page.mouse.move(p.x, p.y); await page.mouse.down(); await wait(120); await page.mouse.up(); await wait(40);
      const c = await card(); ok(g1.n > g0.n + 150 && g2.n < g0.n + 60 && /^Left It Goes/.test(c.said), `a mouse: the way under it lit, out as it leaves, and a click calls it ("${c.said}")`); ok(!g.errors.length, 'a mouse: no page errors'); await g.ctx.close();
    }
    { // reduced motion: the dots at their places at once, the flash still
      const g = await open(844, 390, { calm:true }), { page } = g, r = await page.evaluate(() => { const D = window.dz, near = (a, b) => a.flat(2).every((v, i) => Math.abs(v - b.flat(2)[i]) < 1e-6), out = []; for (const kind of ['scrum', 'through']) { D.to(kind); const W = D.H.watchState(), e = W.m.events[W.at - 1]; D.H.watchFrame(0.001); D.H.watchFrame(0.001); out.push(near(W.pos, D.H.watchPlace(e, W.at).p)); } D.find(W => W.flash > 0 && /hw-fc/.test(D.$('hw-flash').innerHTML), D.pick, { dt:0.05 }); out.push(getComputedStyle(D.$('hw-flash')).animationName === 'none' && !D.$('hw-flash').hidden); return out; });
      ok(r.every(Boolean), `reduced motion: the dots are at a card's places at once, and the flash is still (${r})`); await g.ctx.close();
    }
    { // a screen reader: where it is told
      const g = await open(844, 390), r = await g.page.evaluate(() => { const D = window.dz, L = D.$('hw-live'); D.to('scrum'); const a = L.textContent; D.to('through'); return { polite:L.getAttribute('aria-live'), role:L.getAttribute('role'), seen:L.getClientRects().length, a, b:L.textContent, flash:D.$('hw-flash').getAttribute('aria-hidden'), named:[...document.querySelectorAll('#hw-side .hw-q')].every(q => q.getAttribute('aria-label').startsWith(q.querySelector('b').textContent)) }; });
      ok(r.polite === 'polite' && r.role === 'status' && r.named && /^Scrum, our ball, \d+ metres out\. Chance of a Big Gain\. Left, /.test(r.a) && /is through! \d+ metres to go\. Chance of a Try\. Back Himself, /.test(r.b), `a screen reader is told the question and every way to answer it ("${r.a.slice(0, 120)}")`); await g.ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();
console.log(`Match decisions, the page: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
