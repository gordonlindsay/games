// Head Coach's match-day sheet (src/ui-coach.js, the owner's report of 22 Dec 2026: "Show a formation with players and the subs bench.
// Allow a drag and drop swap in or out. Hunting which subs or players can play in that position ... show the comparison between them in
// stats"; "Players then tire and lose"; "Pick for me didn't work"). Headless: fitness from a run of starts (Fresh, Tired at the 3rd start
// running, Spent from the 4th, Fresh after a Test off) and its figures over a Championship; the places a player can go (hcPlaces) and every
// swap keeping seven, nobody knocked coming on, the captain and kicker following; a hand-picked sheet lasting one Test; Pick For Me resting
// the tired where cover is close and answering every time (no changes, or how many); Undo; old saves; Kids. In a real browser at 844x390,
// 667x375 and 568x320: every squad player reaching every shirt by tap, by a finger's drag and by the mouse's; the places lit with their
// ratings; the tray's numbers under a finger, the mouse, a controller's ring and the keyboard's focus; a finger slid off a place swapping
// nothing; a drag never scrolling the page; Pick For Me pressed straight after the sheet opens, and on Squad Day; the sheet on one screen
// in English and French. Exits 1 on any failure.
// node tools/coach-sheet.mjs       (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips the browser part)
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed } = await import('./harness.mjs');
const H = T.coach, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const st = D.settings(); st.played = 99; st.half = 0; st.diff = 1; st.kids = false;
const HC = H.HC, hc = () => H.get(), sheet = () => H.sheet(hc()), man = id => H.man(hc(), id);
const seven = s => s.xi.length === HC.xi && new Set(s.xi).size === HC.xi && s.xi.every(id => hc().squad.includes(id) && !man(id).knock);
const fresh = (nat, seed) => { H.end(); H.start({ nat, cat:'men', seed }); H.announce(); };

// 1. fitness from a run of starts
{
  ok([0, 1, 2, 3, 4, 5, 9].map(H.fitOf).join() === '0,0,0,1,2,2,2', `Fresh for a 1st and 2nd start running, Tired at the 3rd, Spent from the 4th (${[0, 1, 2, 3, 4, 5, 9].map(H.fitOf).join()})`);
  ok(HC.fit[1] > -0.1 && HC.fit[2] > -0.25 && HC.fit[1] < 0 && HC.fit[2] < HC.fit[1], `Tired and Spent cost a little: ${HC.fit.join(', ')} on the 1 to 5 scale (about 1 and 3 rating points)`);
  // a Championship of Instants under Pick For Me, six nations, ten seeds: how many of the seven are Tired or Spent at each Test
  const per = [0, 0, 0, 0, 0].map(() => ({ tired:0, spent:0, n:0, rested:0 }));
  for (const nat of ['ENG', 'FRA', 'IRE', 'ITA', 'SCO', 'WAL']) for (let seed = 1; seed <= 10; seed++) {
    fresh(nat, seed);
    for (let r = 0; r < 5 && H.ahead(hc()) && H.ahead(hc()).kind === 'champ'; r++) {
      const s = sheet(), P = per[r];
      for (const id of s.xi) { const f = man(id).fit; if (f === 1) P.tired++; if (f === 2) P.spent++; }
      P.rested += H.rested(hc(), s).length; P.n++;
      H.sim();
    }
  }
  const line = per.map((P, i) => `Test ${i + 1}: ${(P.tired/P.n).toFixed(2)} Tired, ${(P.spent/P.n).toFixed(2)} Spent, ${(P.rested/P.n).toFixed(2)} rested`).join('; ');
  ok(per.every(P => P.n >= 50 && (P.tired + P.spent)/P.n <= 2) && per[1].tired + per[1].spent === 0, `the seven Pick For Me sends out over a Championship (60 runs): ${line}`);
  // one start never tires; a Test off and he is Fresh again
  fresh('ENG', 3); const s0 = sheet(), first = s0.xi[0]; H.sim();
  ok(man(first).rs === 1 && man(first).fit === 0, `one start: his run 1, Fresh (${man(first).rs}, ${man(first).fit})`);
  const m = man(first); m.rs = 3; m.fit = 1; hc().sheet = null;
  const pf = H.pickForMe(hc());
  if (pf.xi.includes(first)) { const b = H.bench(hc(), pf)[0]; H.swapMen(b.id, first); }   // kept (no cover close enough): left out by hand
  H.sim(); ok(man(first).rs === 0 && man(first).fit === 0, `Tired, then a Test off: his run 0, Fresh again (${man(first).rs}, ${man(first).fit})`);
}

// 2. Pick For Me rests the tired where cover is close, keeps them where it is not
{
  let rested = 0, kept = 0, wrong = 0;
  for (let seed = 1; seed <= 30; seed++) {
    fresh(['ENG', 'FRA', 'IRE'][seed % 3], seed); hc().sheet = null;
    const s = sheet(), n = 1 + (seed % 7), id = s.xi[n - 1], m = man(id);
    const best = H.squadMen(hc()).filter(x => x.id !== id && !x.knock && !s.xi.includes(x.id)).sort((a, b) => H.rating(b, n) - H.rating(a, n))[0];
    m.rs = 3; m.fit = 1;
    const now = H.pickForMe(hc()).xi, gap = H.rating(m, n) - (best ? H.rating(best, n) : 0);
    if (!now.includes(id)) rested++; else kept++;
    if (best && gap > HC.rest[1] + 6 && !now.includes(id)) wrong++;   // far better than any cover (a swap elsewhere can still move him): never rested
    m.rs = 0; m.fit = 0;
  }
  ok(rested >= 10 && kept >= 1 && !wrong, `a starter made Tired: Pick For Me rests him for close cover (${rested} of 30), keeps him where none is close (${kept}), never rests one far better than the cover (${wrong})`);
}

// 2b. the window's last Test (the review of 22 Dec 2026: a Tired 87 benched for an 84): no rest margin, nothing after it to rest for
{
  let tried = 0, wrong = 0, rest = 0;
  for (let seed = 1; seed <= 24; seed++) {
    fresh(['ENG', 'FRA', 'IRE', 'SCO'][seed % 4], seed);
    while (H.ahead(hc()) && H.ahead(hc()).round < 4) { hc().sheet = null; H.sim(); }
    if (!H.ahead(hc()) || !H.lastTest(hc())) continue;
    hc().sheet = null;
    const s = sheet(), n = 1 + (seed % 7), id = s.xi[n - 1], m = man(id);
    m.rs = 3; m.fit = 1; tried++;
    const pf = H.pickForMe(hc()).xi, flat = H.pickSeven(H.squadMen(hc()), false).map(x => x && x.id);
    if (JSON.stringify(pf) !== JSON.stringify(flat)) wrong++;
    if (!pf.includes(id)) rest++;
    m.rs = 0; m.fit = 0;
  }
  ok(tried >= 20 && !wrong, `the window's last Test: Pick For Me picks on ratings today alone (${tried} Tests, ${wrong} otherwise; a Tired starter left out ${rest} times, only where cover is better today)`);
}

// 3. the places, and every swap keeping seven
{
  fresh('IRE', 7); hc().sheet = null;
  const s = sheet(), bench = H.bench(hc(), s);
  ok(bench.length === HC.squad - HC.xi && bench.every(m => !s.xi.includes(m.id)), `the bench: the other ${bench.length} of the 12`);
  let bad = 0;
  for (const id of s.xi) { const P = H.sheetPlaces(id); if (P.length !== HC.xi - 1 + bench.filter(m => !m.knock).length || P.some(p => !Number.isInteger(p.show) || !Number.isInteger(p.d))) bad++; }
  for (const m of bench) { const P = H.sheetPlaces(m.id); if (P.length !== HC.xi || P.some(p => s.xi[p.shirt - 1] !== p.id)) bad++; }
  ok(!bad, 'every starter can go to the six other shirts or be swapped for any bench player; every bench player onto any of the seven shirts');
  const P = H.sheetPlaces(s.xi[5]), best = Math.max(...P.map(p => p.d));
  ok(P.filter(p => p.tier === 'best').every(p => p.d === best) && P.filter(p => p.tier === 'poor').every(p => p.d <= -4) && P.some(p => p.tier === 'best'), `each place marked: best (${best > 0 ? '+' : ''}${best}), poor (4 or more worse), else ok`);
  // every squad player to every shirt, by hcSwapMen, then back with the snapshot
  const snap = H.sheetSnap(hc());
  let tried = 0, wrong = 0, notes = 0;
  for (const id of hc().squad) for (let n = 1; n <= HC.xi; n++) {
    H.sheetRestore(snap); const cur = sheet(); if (cur.xi[n - 1] === id) continue;
    tried++;
    const r = H.swapMen(id, cur.xi[n - 1]), now = sheet();
    if (!r || now.xi[n - 1] !== id || !seven(now) || !now.xi.includes(now.c) || !now.xi.includes(now.k)) wrong++;
    if (r && (r.swap ? r.swap.length === 2 : r.on === id || r.off === id)) notes++;
  }
  H.sheetRestore(snap);
  ok(tried >= 70 && !wrong && notes === tried, `every one of the 12 to every shirt (${tried} swaps): seven kept, nobody twice, the captain and the kicker in the seven (${wrong} wrong)`);
  // the captain: kept while in the seven; swapped off, the most capped of the new seven; yours kept wherever he plays
  const c = sheet().c, cn = sheet().xi.indexOf(c) + 1, b0 = H.bench(hc())[0];
  H.swapMen(b0.id, c); const after = sheet(), men = after.xi.map(man), most = men.slice().sort((a, b) => b.caps - a.caps || b.age - a.age || a.id - b.id)[0];
  ok(!after.xi.includes(c) && after.c === H.pickCaptain(men).id && after.c === most.id, `the captain taken off: the armband to the most capped of the new seven (${H.name(man(after.c))})`);
  H.sheetRestore(snap); const other = sheet().xi.find(x => x !== c), on = sheet().xi.indexOf(other) + 1;
  H.swapMen(c, other); ok(sheet().c === c && sheet().xi[on - 1] === c && sheet().xi[cn - 1] === other, 'the captain and another starter swap shirts: the armband stays with the captain');
  H.sheetRestore(snap);
  const mine = sheet().xi[3]; H.captain(mine);
  H.swapMen(H.bench(hc())[0].id, sheet().xi[6] === mine ? sheet().xi[5] : sheet().xi[6]);
  ok(sheet().c === mine, 'your captain kept through a swap elsewhere');
  H.swapMen(H.bench(hc())[0].id, mine); ok(sheet().c !== mine && sheet().xi.includes(sheet().c), 'your captain taken off: the armband to one of the seven');
  // the kicker: the seven's best kicker unless you picked one, and yours kept while he plays
  H.sheetRestore(snap); hc().pref = { c:null, k:null };
  const k0 = sheet().k, kb = H.bench(hc())[0].id; H.swapMen(kb, k0);
  ok(sheet().k === H.pickKicker(sheet().xi.map(man)).id, 'the kicker taken off: the new seven\'s best kicker takes the boot');
  H.sheetRestore(snap);
  // nobody knocked comes on, nor is a place offered to them
  const kn = H.bench(hc())[0]; kn.knock = true;
  ok(H.swapMen(kn.id, sheet().xi[0]) === null && !H.sheetPlaces(kn.id).length && !H.sheetPlaces(sheet().xi[0]).some(p => p.id === kn.id), 'a knocked bench player: no places, offered to nobody, never dragged on (swapMen refuses)');
  kn.knock = false; H.sheetRestore(snap);
  // Undo: the snapshot before a swap, for this Test only
  const before = JSON.stringify(sheet()), u = H.sheetSnap(hc()); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]);
  ok(JSON.stringify(sheet()) !== before && H.sheetRestore(u) && JSON.stringify(sheet()) === before, 'Undo: the sheet as it was');
  H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim();
  ok(!H.sheetRestore(u), 'an Undo never reaches past the Test it was for');
}

// 4. the carried-sheet rule (the review of 22 Dec 2026: a seven changed by hand went back to Pick For Me's after the Test, said only to a
// screen reader, and the player taken out was tagged Rested): a seven of your own stays yours from Test to Test until Pick For Me is
// pressed, a knock in it covered by the bench's best at that shirt, and the sheet says so on screen as it opens; Pick For Me's own seven
// is picked afresh for each Test; only the Tired and Spent are ever Rested
{
  const k0 = HC.knock; HC.knock = 0;
  fresh('FRA', 2); hc().sheet = null;
  const b = H.bench(hc())[0].id, off = sheet().xi[1]; H.swapMen(b, off);
  const mine = JSON.stringify(sheet().xi);
  ok(hc().sheet && sheet().xi.includes(b), 'a hand change: the sheet set by hand');
  H.sim();
  ok(hc().sheet && JSON.stringify(sheet().xi) === mine, 'after the Test: your seven carried into the next, the player you brought on still on');
  ok(!H.rested(hc(), sheet()).some(m => m.id === off) && man(off).fit === 0, 'the player you took off, Fresh after one start, is not tagged Rested');
  H.sheetOpen();
  const note = H.sheetState().note, shown = $('hz-pitch').innerHTML;
  ok(note && /^Your seven from the last Test\./.test(note.text) && shown.includes('Your seven from the last Test.'), `the sheet opens saying so, on the pitch: "${note && note.text}"`);
  // a knock in your seven: off for the bench's best at that shirt, the sheet saying who
  const s1 = sheet(), hurt = s1.xi[3], cover = H.bench(hc(), s1).filter(m => !m.knock).sort((x, y) => H.rating(y, 4) - H.rating(x, 4) || x.id - y.id)[0];
  hc().sheet = { ...s1, xi:s1.xi.slice() }; man(hurt).knock = true; H.carry(hc());
  ok(hc().sheet && sheet().xi[3] === cover.id && !sheet().xi.includes(hurt) && seven(sheet()), `a knock in your seven: off for the bench's best at that shirt (${H.name(cover)})`);
  H.sheetOpen();
  ok(new RegExp(`Knock: ${H.name(man(hurt))} off, ${H.name(cover)} on\\.`).test(H.sheetState().note.text) && $('hz-pitch').innerHTML.includes(H.name(cover)), `and says so: "${H.sheetState().note.text}"`);
  man(hurt).knock = false;
  // who in your seven is Tired or Spent: on their own cards, the note keeping to what changed
  const t = sheet().xi[0], sp = sheet().xi[6]; man(t).fit = 1; man(sp).fit = 2; H.sheetOpen();
  const card = id => ($('hz-pitch').innerHTML.match(new RegExp(`data-id="${id}"[^>]*aria-label="([^"]*)"`)) || [])[1] || '';
  ok(/Tired/.test(card(t)) && /Spent/.test(card(sp)) && !/Tired|Spent/.test(H.sheetState().note.text), `your seven's Tired and Spent on their cards ("${card(t)}"), not in the note`);
  man(t).fit = 0; man(sp).fit = 0;
  // Pick For Me pressed: no sheet of your own, its seven picked afresh for every Test, its button pressed
  ok(H.auto() && hc().sheet === null && JSON.stringify(sheet().xi) === JSON.stringify(H.pickForMe(hc()).xi), 'Pick For Me pressed: no seven of your own, Pick For Me\'s');
  H.sim(); ok(hc().sheet === null && JSON.stringify(sheet().xi) === JSON.stringify(H.pickForMe(hc()).xi), 'after the Test: Pick For Me\'s seven again, picked afresh');
  // a captain chosen under Pick For Me leaves the seven Pick For Me's (it rests the tired next Test still)
  const cap = sheet().xi.find(id => id !== sheet().c); H.captain(cap);
  ok(hc().sheet === null && sheet().c === cap, 'a captain chosen under Pick For Me: the armband theirs, the seven still Pick For Me\'s');
  // Pick For Me's seven names only the Tired and Spent it rested
  const r = H.rested(hc(), sheet());
  ok(r.every(m => m.fit > 0 && !sheet().xi.includes(m.id)), `Rested: only the Tired and Spent left out (${r.map(H.name).join(', ') || 'nobody'})`);
  // Skip Ahead: Pick For Me picks every seven after the first, a seven of your own or not
  fresh('ENG', 6); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.skip('test');
  ok(hc().sheet === null, 'a skip: no seven of your own carried past it');
  HC.knock = k0;
}

// 5. Pick For Me on the sheet always answers, and Squad Day's too
{
  fresh('SCO', 5); hc().sheet = null; H.sheetOpen();
  ok(H.sheetAuto() && /Pick For Me: no changes\./.test(H.sheetState().note.text), `Pick For Me on its own seven: "${H.sheetState().note.text}"`);
  H.swapMen(H.bench(hc())[0].id, sheet().xi[4]); const hand = JSON.stringify(sheet()); H.sheetOpen();
  ok(H.sheetAuto() && /Pick For Me: [1-9]\d* changes?\./.test(H.sheetState().note.text) && H.sheetState().note.undo, `Pick For Me after a hand change: "${H.sheetState().note.text}", with Undo`);
  ok(H.sheetUndo() && JSON.stringify(sheet()) === hand, 'Undo puts the hand change back');
  H.end(); H.start({ nat:'SCO', cat:'men', seed:5 }); H.squadOpen('pick');
  const one = [...H.sel()][0]; H.squadTap(one); H.squadAuto();
  ok(/Pick For Me: 1 change\./.test($('hq-line').textContent) && H.sel().has(one), `Squad Day, one taken out then Pick For Me: "${$('hq-line').textContent}"`);
  H.squadAuto(); ok(/Pick For Me: no changes\./.test($('hq-line').textContent), `and again: "${$('hq-line').textContent}"`);
}

// 6. old saves: a Tired from one start loads Fresh; a run of three stays Tired; the job reloads exactly
{
  fresh('WAL', 9); const j = JSON.parse(JSON.stringify(hc()));
  j.pool[0].fit = 1; j.pool[0].rs = 1; j.pool[1].fit = 2; j.pool[1].rs = 0; j.pool[2].fit = 1; j.pool[2].rs = 3;
  const c = H.clean(j);
  ok(c.pool[0].fit === 0 && c.pool[1].fit === 0 && c.pool[2].fit === 1, `an older save: Tired after one start loads Fresh, Spent with no run Fresh, a run of three Tired (${c.pool.slice(0, 3).map(m => m.fit).join(', ')})`);
  H.set(c); T.teams.save(); const was = JSON.stringify(H.get()); H.set(null); T.teams.restore(JSON.parse(memory['tryline.v1']));
  ok(JSON.stringify(H.get()) === was, 'and saved and read back, the same job byte for byte');
}

// 7. Kids: the formation and the bench, all Fresh, nothing to change, a tap opens a player's sheet
{
  fresh('ENG', 4); for (let r = 0; r < 3; r++) H.sim();
  st.kids = true; st.diff = 0; H.kids(hc());
  ok(H.squadMen(hc()).every(m => m.fit === 0 && !m.knock), 'Kids: everyone Fresh, no knocks');
  H.sheetOpen();
  ok($('hz-auto').hidden && $('hz-tray').hidden, 'Kids: no Pick For Me, no tray');
  const id = sheet().xi[2]; H.sheetTap(id);
  ok(!$('s-coach-player').hidden && H.sheetState().pick === null, 'Kids: a tap on a player opens their sheet, nothing picked up');
  st.kids = false; st.diff = 1; H.end();
}

// 7b. Watch from the new sheet (Head Coach Stage 5, merged 22 Dec 2026): it kicks off with the seven the sheet picked, a carried seven and
// its knock cover included; watched with no input it is Instant to the byte (G1, tools/coach-watch.mjs, here with a seven of your own);
// and fitness rule B (Tired at the third start running, Fresh after a Test off) is the same after a watched Test as after Instant
{
  const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
  const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined });   // Watch's own marks aside, as G1's
  const job = (j = hc()) => canon({ ...j, layer:undefined, live:undefined, pool:j.pool.map(m => ({ ...m, sw:undefined })) });
  const back = snap => H.set(H.clean(JSON.parse(snap)));
  const watchOut = () => { for (let i = 0; i < 40000 && H.watchState() && H.watchState().mode !== 'full'; i++) { if (H.watchState().mode === 'half') H.watchSecond(); else H.watchFrame(0.25); } const c = H.last(); H.watchFinishTap(); return c; };
  const k0 = HC.knock; HC.knock = 0;
  let g1 = 0, n = 0, kicked = 0;
  const one = (snap, tag) => {
    back(snap); reseed(1234); const want = JSON.stringify(sheet()), a = H.sim(), ja = job();
    back(snap); reseed(98765); H.watchGo();
    const L = hc().live, kept = !!L && JSON.stringify({ xi:L.s.xi, c:L.s.c, k:L.s.k }) === want; if (kept) kicked++; else ok(false, `${tag}: Watch kicks off with the sheet's seven`);
    const b = watchOut(); n++;
    if (card(a) === card(b) && ja === job()) g1++; else ok(false, `${tag}: watched with no input, the Instant card and job`);
  };
  for (const [nat, seed] of [['ENG', 5], ['FRA', 2], ['WAL', 9]]) {
    fresh(nat, seed); hc().sheet = null;
    H.swapMen(H.bench(hc())[0].id, sheet().xi[2]);          // a seven of your own
    one(JSON.stringify(hc()), `${nat} a hand-picked seven`);
    back(JSON.stringify(hc())); H.sim();                       // carried into the next Test
    ok(!!hc().sheet, `${nat}: the hand-picked seven carried into the next Test`);
    one(JSON.stringify(hc()), `${nat} a carried seven`);
    const s1 = sheet(), hurt = s1.xi[3]; man(hurt).knock = true; hc().sheet = { ...s1, xi:s1.xi.slice() }; H.carry(hc());   // a knock in it, covered
    const covered = !sheet().xi.includes(hurt) && seven(sheet()) && H.carried().ko.length === 1;
    ok(covered, `${nat}: a knock in the carried seven covered from the bench (${H.carried().ko.map(p => p.join(' for ')).join()})`);
    one(JSON.stringify(hc()), `${nat} a carried seven with a knock covered`);
    back(JSON.stringify(hc())); H.watchGo(); watchOut();
    ok(!H.get().pool.find(m => m.id === hurt).rs, `${nat}: the knocked player watched from the bench, his run of starts 0`);
  }
  ok(kicked === n && g1 === n, `Watch from the new sheet kicks off with the seven it picked in ${kicked} of ${n} Tests (a hand-picked seven, a carried one, a carried one with a knock covered; three nations), and watched with no input is Instant's card and job in ${g1} of ${n}`);
  // fitness rule B: the same seven watched three Tests in a row is Tired, Spent at a fourth; a Test off and Fresh again; the same as Instant
  const runOf = how => {
    fresh('IRE', 4); hc().sheet = null; H.swapMen(H.bench(hc())[0].id, sheet().xi[5]);
    const xi = sheet().xi.slice(), seen = [];
    for (let r = 0; r < 3; r++) { if (how === 'watch') { H.watchGo(); watchOut(); } else H.sim(); seen.push(xi.map(id => man(id).fit).join('')); }
    const off = xi[0]; H.swapMen(H.bench(hc())[0].id, off);   // his Test off
    if (how === 'watch') { H.watchGo(); watchOut(); } else H.sim();
    return { seen, off:[man(off).rs, man(off).fit], rest:xi.slice(1).map(id => man(id).fit).join(''), pool:hc().pool.map(m => [m.id, m.rs, m.fit]).join(';'), layer:hc().layer };
  };
  const W = runOf('watch'), I = runOf('instant');
  ok(W.seen.join() === '0000000,0000000,1111111' && W.off.join() === '0,0' && /^2+$/.test(W.rest) && W.layer === 'watch', `rule B after watched Tests: the seven Fresh, Fresh, then Tired at the third start running (${W.seen.join(' ')}); the one rested Fresh again after a Test off (run ${W.off[0]}), the six who played on Spent (${W.rest})`);
  ok(W.pool === I.pool, 'and every player\'s run of starts and fitness after those four watched Tests is what four Instants give');
  HC.knock = k0;
}

// 8. the browser: the screens themselves
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (process.env.NO_BROWSER || !chrome) { console.log('skip the browser checks' + (chrome ? ' (NO_BROWSER set)' : ': Playwright is not installed')); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = union => ({ settings:{ union, tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } });
  const open = async (w, h, touch, union = 'ENG') => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE(union));
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const U = window.__tryline.coach; U.start({ nat:'ENG', cat:'men', seed:7 }); U.announce(); U.sim(); U.sim(); U.sheetOpen(); });
    await wait(500);                                     // past the sheet's own hold (CAREER_PICK_HOLD)
    const cdp = touch ? await ctx.newCDPSession(page) : null;
    return { ctx, page, errors, cdp };
  };
  const centre = (page, sel) => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; }, sel);
  const cardSel = (page, id) => `#s-coach-sheet .hz-pl[data-id="${id}"]`;
  const tapAt = async (o, p) => { if (o.cdp) { await o.cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[p] }); await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); } else await o.page.mouse.click(p.x, p.y); };
  const drag = async (o, a, b, { hold, release = true } = {}) => {
    const steps = 6;
    if (o.cdp) {
      const T2 = (type, p) => o.cdp.send('Input.dispatchTouchEvent', { type, touchPoints:p ? [p] : [] });
      await T2('touchStart', a); for (let j = 1; j <= steps; j++) await T2('touchMove', { x:a.x + (b.x - a.x)*j/steps, y:a.y + (b.y - a.y)*j/steps });
      if (hold) await hold(); if (release) await T2('touchEnd');
    } else {
      await o.page.mouse.move(a.x, a.y); await o.page.mouse.down(); for (let j = 1; j <= steps; j++) await o.page.mouse.move(a.x + (b.x - a.x)*j/steps, a.y + (b.y - a.y)*j/steps);
      if (hold) await hold(); if (release) await o.page.mouse.up();
    }
  };
  const ghosts = page => page.evaluate(() => document.querySelectorAll('.hz-ghost').length);
  const grass = page => page.evaluate(() => {           // a point on the pitch with no card and no note under it
    const P = document.getElementById('hz-pitch').getBoundingClientRect();
    for (let y = P.bottom - 3; y > P.top; y -= 4) for (let x = P.left + 3; x < P.right; x += 4) {
      const els = document.elementsFromPoint(x, y); if (!els.some(e => e.closest && e.closest('.hz-pl, #hz-note'))) return { x, y };
    }
    return null;
  });
  const state = page => page.evaluate(() => { const U = window.__tryline.coach, s = U.sheet(U.get()); return { xi:s.xi.slice(), c:s.c, k:s.k, squad:U.get().squad.slice(), st:U.sheetState() }; });
  try {
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      for (const how of ['tap', 'touch', 'mouse']) {
        const o = await open(w, h, how !== 'mouse'), { page } = o, kind = `${w}x${h} ${how === 'tap' ? 'a tap and a tap' : how === 'touch' ? "a finger's drag" : "the mouse's drag"}`;
        const snap = await page.evaluate(() => JSON.stringify(window.__tryline.coach.sheetSnap(window.__tryline.coach.get())));
        const s0 = await state(page);
        let tried = 0, wrong = [], scrolled = 0;
        for (const id of s0.squad) for (let n = 1; n <= 7; n++) {
          const go = await page.evaluate(([snap, id, n]) => {   // the sheet as it was, drawn again; where the player and the shirt are; how far scrolled
            const U = window.__tryline.coach; U.sheetRestore(JSON.parse(snap)); U.sheetDraw();
            const s = U.sheet(U.get()); if (s.xi[n - 1] === id) return null;
            const at = x => { const b = document.querySelector(`#s-coach-sheet .hz-pl[data-id="${x}"]`).getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; };
            return { a:at(id), b:at(s.xi[n - 1]), y:[scrollY, document.getElementById('s-coach-sheet').scrollTop].join() };
          }, [snap, id, n]);
          if (!go) continue;
          tried++;
          if (how === 'tap') { await tapAt(o, go.a); await tapAt(o, go.b); } else await drag(o, go.a, go.b);
          await wait(20);
          const t = await page.evaluate(() => { const U = window.__tryline.coach, s = U.sheet(U.get()); return { xi:s.xi.slice(), c:s.c, k:s.k, y:[scrollY, document.getElementById('s-coach-sheet').scrollTop].join() }; });
          if (t.y !== go.y) scrolled++;
          if (t.xi[n - 1] !== id || new Set(t.xi).size !== 7 || !t.xi.includes(t.c) || !t.xi.includes(t.k)) wrong.push(`${id}@${n}`);
        }
        ok(tried >= 70 && !wrong.length, `${kind}: every one of the 12 to every shirt (${tried} swaps), seven kept with a captain and a kicker${wrong.length ? '; wrong: ' + wrong.slice(0, 6).join(' ') : ''}`);
        if (how !== 'tap') ok(!scrolled, `${kind}: the page never scrolls under a drag (${scrolled} of ${tried})`);
        // a drag from the seven onto the bench's band (not a card): off, for the bench's best fit
        if (how !== 'tap') {
          await page.evaluate(snap => { const U = window.__tryline.coach; U.sheetRestore(JSON.parse(snap)); U.sheetDraw(); }, snap);
          const s = await state(page), off = s.xi[3], best = await page.evaluate(off => { const U = window.__tryline.coach, s = U.sheet(U.get()); return U.sheetPlaces(off).filter(p => !s.xi.includes(p.id)).sort((a, b) => b.d - a.d)[0].id; }, off);
          const a = await centre(page, cardSel(page, off)), band = await page.evaluate(() => { const b = document.getElementById('hz-bench').getBoundingClientRect(); return { x:b.left + 4, y:b.top + 3 }; });
          await drag(o, a, band); await wait(40);
          const t = await state(page);
          ok(!t.xi.includes(off) && t.xi[3] === best, `${kind}: a starter dropped on the bench's band goes off for the bench's best fit (${t.xi[3]}, best ${best})`);
        }
        ok(!o.errors.length, `${kind}: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
      // the places lit with their ratings; the tray under a finger, a slide off; the knocked never lifted
      {
        const o = await open(w, h, true), { page } = o;
        const s = await state(page), id = s.xi[5];
        await tapAt(o, await centre(page, cardSel(page, id))); await wait(60);
        const lit = await page.evaluate(id => { const U = window.__tryline.coach, P = U.sheetPlaces(id);
          return { n:P.length, cand:document.querySelectorAll('#s-coach-sheet .hz-pl.cand').length, badges:P.every(p => { const e = document.querySelector(`#s-coach-sheet .hz-pl[data-id="${p.id}"] .hz-badge`); return e && e.firstChild.textContent.trim() === String(p.show); }), tray:!document.getElementById('hz-tray').hidden && document.getElementById('hz-acts').hidden, best:document.querySelectorAll('#s-coach-sheet .hz-pl.cand.best').length }; }, id);
        ok(lit.n === lit.cand && lit.badges && lit.tray && lit.best >= 1, `${w}x${h}: a player picked up, the ${lit.n} places lit with their ratings there (the best ${lit.best}), the tray in Play and Instant's place`);
        // a finger pressed on a place: the comparison under it; lifted: the swap; the tray's numbers right
        const cand = await page.evaluate(id => window.__tryline.coach.sheetPlaces(id).find(p => p.tier !== 'best').id, id);
        const p = await centre(page, cardSel(page, cand));
        await o.cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[p] }); await wait(40);
        const tray = await page.evaluate(([id, cand]) => { const U = window.__tryline.coach, A = U.man(U.get(), id), B = U.man(U.get(), cand), P = U.sheetPlaces(id).find(q => q.id === cand);
          const v = [...document.querySelectorAll('#hz-tray .hz-st .v')].map(e => [...e.children].map(c => +c.textContent));
          const want = [[U.rating(A, P.shirt), U.rating(B, P.shirt)], ...A.sk.map((x, i) => [x, B.sk[i]])];
          return { right:JSON.stringify(v) === JSON.stringify(want), b:+document.querySelector('#hz-tray .hz-who.b').dataset.player === cand, cmp:U.sheetState().cmp === cand }; }, [id, cand]);
        await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(60);
        ok(tray.right && tray.b && tray.cmp && (await state(page)).xi.includes(cand) !== s.xi.includes(cand) || (s.xi.includes(cand) && (await state(page)).xi.indexOf(id) === s.xi.indexOf(cand)), `${w}x${h}: a finger on a place shows its comparison (the shirt's rating and the five skills, right: ${tray.right}), and lifting there swaps`);
        // slid off onto the grass: nothing changes
        await page.evaluate(() => { const U = window.__tryline.coach; U.sheetDraw(); });
        const s1 = await state(page), id1 = s1.xi[2]; await tapAt(o, await centre(page, cardSel(page, id1))); await wait(40);
        const c1 = await page.evaluate(id => window.__tryline.coach.sheetPlaces(id)[0].id, id1), p1 = await centre(page, cardSel(page, c1));
        await drag(o, p1, await grass(page)); await wait(40);
        ok(JSON.stringify((await state(page)).xi) === JSON.stringify(s1.xi) && !(await ghosts(page)), `${w}x${h}: a finger pressed on a place and slid off it onto the grass swaps nothing, no ghost left`);
        // a knocked bench player: hatched, never lifted, but no disabled button (the review of 22 Dec 2026: a controller never reached them)
        await page.evaluate(() => { const U = window.__tryline.coach, hc = U.get(), b = U.bench(hc)[0]; b.knock = true; U.sheetDraw(); });
        const kn = await page.evaluate(() => { const U = window.__tryline.coach, b = U.get().pool.find(m => m.knock); const e = document.querySelector(`#s-coach-sheet .hz-pl[data-id="${b.id}"]`); return { id:b.id, cls:e.className, dis:e.getAttribute('aria-disabled'), name:e.getAttribute('aria-label') }; });
        const k0 = await state(page), kp = await centre(page, cardSel(page, kn.id)), tgt = await centre(page, cardSel(page, k0.xi[0]));
        await drag(o, kp, tgt); await wait(40);
        ok(/knock/.test(kn.cls) && kn.dis === null && /A Knock misses the next Test\./.test(kn.name) && JSON.stringify((await state(page)).xi) === JSON.stringify(k0.xi), `${w}x${h}: a knocked bench player hatched, named with the Knock ("${kn.name}"), and dragged onto a shirt, nothing changes`);
        ok(!o.errors.length, `${w}x${h} the places and the tray: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
    }
    // presses decided as they lift (the review of 22 Dec 2026): a wander inside the card is a tap, a lit place can be dragged, a slide off
    // it onto the grass moves nothing, a long press on a place swaps once, Escape mid-drag leaves no ghost; and a mouse's drag let go
    // outside the window eats no click after it
    for (const touch of [true, false]) {
      const o = await open(568, 320, touch), { page } = o, who = touch ? '568x320 a finger' : '568x320 the mouse', draw = () => page.evaluate(() => window.__tryline.coach.sheetDraw());
      let s = await state(page);
      const a = await centre(page, cardSel(page, s.xi[2]));
      await drag(o, a, { x:a.x + 10, y:a.y + 3 }); await wait(40);
      ok((await state(page)).st.pick === s.xi[2] && !(await ghosts(page)), `${who}: a press that wanders 10px inside its card is a tap: picked up, no ghost left`);
      const c = (await page.evaluate(id => window.__tryline.coach.sheetPlaces(id), s.xi[2]))[0], pc = await centre(page, cardSel(page, c.id));
      await drag(o, pc, { x:pc.x + 10, y:pc.y }); await wait(40);
      let t = await state(page);
      ok(t.st.pick === null && JSON.stringify(t.xi) !== JSON.stringify(s.xi) && t.st.note && t.st.note.undo, `${who}: a lit place pressed, wandered 10px inside it and lifted: the swap, once ("${t.st.note && t.st.note.text}")`);
      await draw(); s = await state(page);
      await tapAt(o, await centre(page, cardSel(page, s.xi[2]))); await wait(30);
      const from = s.xi[5], onto = s.xi[0];
      await drag(o, await centre(page, cardSel(page, from)), await centre(page, cardSel(page, onto))); await wait(40);
      t = await state(page);
      ok(t.xi[0] === from && t.xi[5] === onto && !(await ghosts(page)), `${who}: with a player picked up, a lit place dragged onto another shirt: those two swap`);
      if (touch) {                                       // held on a place, lifted there: one swap, the browser's click eaten
        await draw(); s = await state(page);
        await tapAt(o, await centre(page, cardSel(page, s.xi[1]))); await wait(30);
        const q = (await page.evaluate(id => window.__tryline.coach.sheetPlaces(id), s.xi[1])).find(p => !s.xi.includes(p.id)), pq = await centre(page, cardSel(page, q.id));
        await o.cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[pq] }); await wait(700); await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(60);
        t = await state(page);
        ok(t.xi[1] === q.id && t.st.pick === null, `${who}: a long press on a lit place, lifted there: the swap, and nothing picked up after it`);
      }
      await draw(); s = await state(page);
      await drag(o, await centre(page, cardSel(page, s.xi[1])), await centre(page, cardSel(page, s.xi[4])), { release:false });
      const mid = await ghosts(page);
      await page.keyboard.press('Escape'); await wait(30);
      const left = await ghosts(page);
      if (o.cdp) await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); else await page.mouse.up();
      await wait(30); t = await state(page);
      ok(mid === 1 && !left && !(await ghosts(page)) && JSON.stringify(t.xi) === JSON.stringify(s.xi) && t.st.pick === null && await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden), `${who}: Escape mid-drag: the ghost gone at once (${mid} then ${left}), nothing moved, the sheet still up`);
      if (!touch) {
        await draw(); s = await state(page);
        const m0 = await centre(page, cardSel(page, s.xi[1]));
        await page.mouse.move(m0.x, m0.y); await page.mouse.down(); await page.mouse.move(m0.x, 4, { steps:4 }); await page.mouse.move(-40, -40, { steps:2 }); await page.mouse.up();
        const m3 = await centre(page, cardSel(page, s.xi[3])); await page.mouse.click(m3.x, m3.y); await wait(30);
        t = await state(page);
        ok(t.st.pick === s.xi[3] && JSON.stringify(t.xi) === JSON.stringify(s.xi), `${who}: a drag let go outside the window, then a click at once: the click counts`);
      }
      ok(!o.errors.length, `${who} presses: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // a double tap on the Key's Close: the second, on the card that comes up under the finger, picks nobody up; the same tap 600ms later
    // does, and its click reaches the window (its sound; tools/taps.mjs counts it) (the review of 22 Dec 2026: the press decided as it
    // lifted had stepped past the screens' one hold)
    for (const touch of [true, false]) for (const [w, h] of [[844, 390]]) {   // where a bench card lies under the Close (tools/taps.mjs: every size)
      const o = await open(w, h, touch), { page } = o, who = `${w}x${h} ${touch ? 'a finger' : 'the mouse'}`;
      await page.evaluate(() => { window.__clicks = 0; addEventListener('click', () => { window.__clicks++; }); });
      await tapAt(o, await page.evaluate(() => { const b = document.getElementById('hz-key').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; })); await wait(700);
      const c = await page.evaluate(() => { const b = document.getElementById('hk-keyclose').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; });
      await tapAt(o, c); await wait(90); await tapAt(o, c); await wait(60);
      const under = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), k = e && e.closest('.hz-pl'); return k ? +k.dataset.id : null; }, c);
      const second = await state(page);
      const n0 = await page.evaluate(() => window.__clicks); await wait(600); await tapAt(o, c); await wait(80);
      const third = await state(page), n1 = await page.evaluate(() => window.__clicks);
      ok(under != null && second.st.pick === null && third.st.pick === under && n1 === n0 + 1, `${who}: a double tap on the Key's Close picks nobody up under it (${second.st.pick}); the same tap 600ms later picks them up (${third.st.pick === under}), its click reaching the window (${n1 - n0})`);
      await o.ctx.close();
    }
    // a controller reaches a knocked player's card, and A there opens their sheet (the review of 22 Dec 2026: aria-disabled kept the ring off)
    {
      const o = await open(844, 390, false), { page } = o;
      const r = await page.evaluate(async () => {
        const X = window.__tryline, U = X.coach, b = U.bench(U.get())[0]; b.knock = true; U.sheetDraw();
        const L = document.getElementById('s-coach-sheet'), key = el => (el ? el.dataset.id || el.id || el.className : '');
        X.navMove(0, 0, 0); const first = document.querySelector('.padfocus'), seen = new Set([key(first)]), q = [first];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { X.home.ring(el); const to = X.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(key(to))) { seen.add(key(to)); q.push(to); } } }
        const card = L.querySelector(`.hz-pl[data-id="${b.id}"]`); X.home.ring(card); X.navPress(0); await new Promise(z => setTimeout(z, 80));
        return { reached:seen.has(String(b.id)), open:!document.getElementById('s-coach-player').hidden };
      });
      ok(r.reached && r.open, `a controller's ring reaches a knocked bench player's card (${r.reached}), and A there opens their sheet (${r.open})`);
      ok(!o.errors.length, `the knocked card by controller: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // Down from every card reaches Play, Watch or Instant, and Up from each comes back to a card, at every size (the review of 22 Dec 2026:
    // at 844x390 Down stopped on the bench cards over the wide Play and over the line between Play and Watch, src/input-devices.js navOver)
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const o = await open(w, h, false), { page } = o;
      const r = await page.evaluate(() => { const X = window.__tryline, L = document.getElementById('s-coach-sheet'), name = el => !el ? 'none' : el.id || (el.closest('#hz-blist') ? 'b' : 'p') + el.dataset.id;
        const stuck = [], up = [];
        for (const c of L.querySelectorAll('.hz-pl')) { let el = c; for (let i = 0; i < 6 && !el.closest('#hz-acts'); i++) { X.home.ring(el); const to = X.navMove(0, 0, 1); if (!to || to === el) break; el = to; } if (!el.closest('#hz-acts')) stuck.push(name(c) + '>' + name(el)); }
        for (const id of ['hz-play', 'hz-watch', 'hz-sim']) { X.home.ring(document.getElementById(id)); const to = X.navMove(0, 0, -1); if (!to || !to.closest('.hz-pl')) up.push(id); }
        return { cards:L.querySelectorAll('.hz-pl').length, stuck, up }; });
      ok(r.cards >= 12 && !r.stuck.length && !r.up.length, `${w}x${h}: a controller's Down from every one of the ${r.cards} cards reaches Play, Watch or Instant (stopped short: ${r.stuck.join(' ') || 'none'}), Up from each comes back to a card (${r.up.join(' ') || 'all'})`);
      await o.ctx.close();
    }
    // the carried seven said on screen as the sheet opens (the review of 22 Dec 2026: only a screen reader heard it), every word of it: a
    // long note (two knocks covered) whole at 10px or more, the leaders stepping aside only where it needs their room
    for (const [union, w, h] of [['ENG', 568, 320], ['FRA', 568, 320], ['FRA', 667, 375], ['ITA', 667, 375], ['JPN', 667, 375], ['FRA', 844, 390]]) {
      const o = await open(w, h, true, union), { page } = o;
      const r = await page.evaluate(() => { const U = window.__tryline.coach, j = U.get(), k0 = U.HC.knock; U.HC.knock = 0; U.swapMen(U.bench(j)[0].id, U.sheet(j).xi[2]); U.sim(); U.HC.knock = k0;
        const xi = U.sheet(j).xi.slice(); U.man(j, xi[1]).knock = true; U.man(j, xi[4]).knock = true; U.carry(j); U.sheetOpen();
        const n = document.getElementById('hz-note'), b = n.getBoundingClientRect(), say = n.querySelector('.hz-say > span'), sb = say ? say.getBoundingClientRect() : null;
        return { text:n.textContent, on:!!say && say.offsetParent !== null && b.width > 0, inside:b.bottom <= innerHeight && b.right <= innerWidth && !!sb && sb.bottom <= b.bottom + 0.5,
          whole:!!say && say.scrollHeight <= say.clientHeight + 0.5, px:say ? parseFloat(getComputedStyle(say).fontSize) : 0, alone:n.classList.contains('hz-note-only'), knocks:(U.carried() || { ko:[] }).ko.length }; });
      ok(r.on && r.inside && r.whole && r.px >= 10 && r.knocks === 2 && (union !== 'ENG' || /Your seven from the last Test\./.test(r.text)), `${union} ${w}x${h}: the sheet opens on your carried seven saying so on the pitch, every word at ${r.px}px${r.alone ? ', the leaders aside' : ''} ("${r.text.trim().slice(0, 70)}")`);
      await o.ctx.close();
    }
    // the mouse's hover, the controller's ring and the keyboard's focus compare; B, Escape and × put down
    {
      const o = await open(844, 390, false), { page } = o, s = await state(page), id = s.xi[1];
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(40);
      const P = await page.evaluate(id => window.__tryline.coach.sheetPlaces(id).map(p => p.id), id);
      await page.mouse.move(...Object.values(await centre(page, cardSel(page, P[2])))); await wait(40);
      ok((await state(page)).st.cmp === P[2], 'the mouse over a lit place compares it');
      await page.evaluate(sel => window.__tryline.home.ring(document.querySelector(sel)), cardSel(page, P[3])); await wait(30);
      ok((await state(page)).st.cmp === P[3] && await page.evaluate(c => +document.querySelector('#hz-tray .hz-who.b').dataset.player === c, P[3]), "a controller's ring moved onto a lit place compares it");
      await page.evaluate(sel => document.querySelector(sel).focus(), cardSel(page, P[4])); await wait(30);
      ok((await state(page)).st.cmp === P[4], "the keyboard's focus on a lit place compares it");
      await page.evaluate(() => window.__tryline.navBack(0)); await wait(30);
      ok((await state(page)).st.pick === null && !(await page.evaluate(() => document.getElementById('s-coach-sheet').hidden)), "a controller's B puts the player down first, the sheet stays");
      await tapAt(o, await centre(page, cardSel(page, id))); await page.keyboard.press('Escape'); await wait(30);
      ok((await state(page)).st.pick === null && !(await page.evaluate(() => document.getElementById('s-coach-sheet').hidden)), 'Escape puts the player down first');
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(30); await tapAt(o, await centre(page, '#hz-x')); await wait(30);
      ok((await state(page)).st.pick === null && !(await page.evaluate(() => document.getElementById('hz-acts').hidden)), '× puts the player down, Play and Instant back');
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(30); await tapAt(o, await centre(page, '#hz-tray .hz-who.a')); await wait(60);
      ok(await page.evaluate(() => !document.getElementById('s-coach-player').hidden), "the tray's name opens that player's sheet");
      await page.evaluate(() => document.getElementById('hn-back').click()); await wait(60);
      ok((await state(page)).st.pick === id && await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden), 'Back from it: the sheet, the player still picked up');
      // the leaders: the armband and the boot each moved by a tap on the leader, then one of the seven
      await page.evaluate(() => window.__tryline.coach.sheetDraw());
      const s2 = await state(page), to = s2.xi.find(x => x !== s2.c && x !== s2.k);
      await tapAt(o, await centre(page, '#hz-c')); await wait(30); await tapAt(o, await centre(page, cardSel(page, to))); await wait(40);
      ok((await state(page)).c === to, 'Captain in the corner, then a player: the armband theirs');
      await tapAt(o, await centre(page, '#hz-k')); await wait(30); await tapAt(o, await centre(page, cardSel(page, to))); await wait(40);
      ok((await state(page)).k === to, 'Goal Kicker in the corner, then a player: the boot theirs');
      ok(!o.errors.length, `the hover, the ring and the keys: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // Watch on the new sheet (Stage 5): the yellow button the last pressed of Play, Watch and Instant, the ring starting on it; a controller
    // and the keyboard reach it; × then Watch at once never kicks off (the screens' one hold), a tap a moment later does, with the seven
    // the sheet shows; Kids keeps Watch (talks only)
    for (const touch of [true, false]) {
      const o = await open(844, 390, touch), { page } = o, who = touch ? 'a finger' : 'the mouse';
      const yellow = () => page.evaluate(() => [...document.querySelectorAll('#hz-acts .btn.primary')].map(b => b.id).join());
      const lays = [];
      for (const lay of ['watch', 'instant', 'play', 'watch']) lays.push(await page.evaluate(lay => { const U = window.__tryline.coach; U.get().layer = lay; U.sheetDraw(); return [...document.querySelectorAll('#hz-acts .btn.primary')].map(b => b.id).join(); }, lay));
      ok(lays.join() === 'hz-watch,hz-sim,hz-play,hz-watch', `${who}: the yellow one is the last pressed of Play, Watch and Instant (${lays.join(' ')})`);
      const ring = await page.evaluate(() => { const X = window.__tryline; X.navMove(0, 0, 0); const f = document.querySelector('.padfocus'); return f ? f.id : ''; });
      ok(ring === 'hz-watch', `${who}: with Watch last pressed, a controller's ring starts on Watch (${ring})`);
      const reach = await page.evaluate(() => { const X = window.__tryline, L = document.getElementById('s-coach-sheet'), key = el => (el ? el.dataset.id || el.id || el.className : '');
        X.home.ring(document.getElementById('hz-play')); const seen = new Set(['hz-play']), q = [document.getElementById('hz-play')];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { X.home.ring(el); const to = X.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(key(to))) { seen.add(key(to)); q.push(to); } } }
        return ['hz-play', 'hz-watch', 'hz-sim'].every(id => seen.has(id)); });
      const tab = await page.evaluate(() => { const w = document.getElementById('hz-watch'); w.focus(); return document.activeElement === w; });
      ok(reach && tab, `${who}: a controller's ring reaches Play, Watch and Instant (${reach}), and the keyboard's focus Watch (${tab})`);
      const s = await state(page), id = s.xi[1], n0 = await page.evaluate(() => window.__tryline.coach.get().totals.tests);
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(40);
      const x = await centre(page, '#hz-x'); await tapAt(o, x); await wait(10); await tapAt(o, x); await wait(60);   // a double tap on ×: the second lands on the action row come back under it
      const early = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), b = e && e.closest('#hz-acts .btn'); return { under:b ? b.id : '', sheet:!document.getElementById('s-coach-sheet').hidden, live:!!window.__tryline.coach.get().live, tests:window.__tryline.coach.get().totals.tests }; }, x);
      const wb = await centre(page, '#hz-watch');
      await wait(600); await tapAt(o, wb); await wait(120);
      const late = await page.evaluate(() => { const U = window.__tryline.coach, L = U.get().live; return { watch:!document.getElementById('s-coach-watch').hidden, xi:L && L.s ? L.s.xi.slice() : null }; });
      ok(!!early.under && early.sheet && !early.live && early.tests === n0 && late.watch && JSON.stringify(late.xi) === JSON.stringify(s.xi), `${who}: a double tap on × never starts the Test from the button come back under it (${early.under}): the sheet stays; Watch tapped a moment later kicks off with the sheet's seven (${late.watch})`);
      await page.evaluate(() => { const U = window.__tryline.coach; U.watchFinishTap(); U.sheetOpen && U.get().stage === 'tests' && U.sheetOpen(); });
      await wait(500);
      await page.keyboard.press('Escape'); await wait(60);
      ok(await page.evaluate(() => document.getElementById('s-coach-sheet').hidden && !document.getElementById('s-coach').hidden), `${who}: Escape on the sheet, nothing picked up: Back to the hub`);
      ok(!o.errors.length, `${who}: Watch on the sheet, no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    {
      const o = await open(568, 320, true), { page } = o;
      const k = await page.evaluate(async () => { const X = window.__tryline, U = X.coach, st = X.debug.settings(); st.kids = true; st.diff = 0; U.kids(U.get()); U.sheetOpen(); await new Promise(z => setTimeout(z, 500));
        const ids = [...document.querySelectorAll('#hz-acts .btn')].filter(b => b.offsetParent).map(b => b.id).join(); document.getElementById('hz-watch').click(); await new Promise(z => setTimeout(z, 60));
        const tac = document.getElementById('hw-tac'); return { ids, watch:!document.getElementById('s-coach-watch').hidden, tactics:!!tac && !!tac.offsetParent }; });
      ok(k.ids === 'hz-play,hz-watch,hz-sim' && k.watch && !k.tactics, `Kids 568x320: Play, Watch and Instant on the sheet (${k.ids}); Watch kicks off, with no Tactics (talks only)`);
      ok(!o.errors.length, `Kids Watch: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // Pick For Me pressed straight after the sheet opens, by a tap on Pick Team then one on it; and Squad Day's
    for (const touch of [true, false]) {
      const o = await open(844, 390, touch), { page } = o;
      await page.evaluate(() => { const U = window.__tryline.coach, hc = U.get(); const b = U.bench(hc)[0]; U.swapMen(b.id, U.sheet(hc).xi[4]); U.hub(); });
      await wait(500);
      await tapAt(o, await centre(page, '#hk-play')); await wait(120);
      const on = await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden);
      await tapAt(o, await centre(page, '#hz-auto')); await wait(60);
      const r = await state(page);
      ok(on && r.st.note && /Pick For Me: [1-9]\d* changes?\./.test(r.st.note.text) && JSON.stringify(r.xi) === await page.evaluate(() => { const U = window.__tryline.coach; return JSON.stringify(U.pickForMe(U.get()).xi); }), `${touch ? 'a finger' : 'the mouse'}: Pick For Me tapped 120ms after Pick Team opens the sheet counts ("${r.st.note && r.st.note.text}")`);
      ok(await page.evaluate(() => document.getElementById('hz-auto').getAttribute('aria-pressed') === 'true'), 'and shows pressed, the seven its own');
      ok(!o.errors.length, `Pick For Me straight away: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // the sheet on one screen at each size, English and French, idle and with the tray
    // and every word whole, nothing under 10px and no mark over a word (the review of 22 Dec 2026: the eyebrow, FRES beside the star and
    // the boot, NETHERWOOI on the bench, ハンドリング in the tray, Goal Kicker CALLOW in the leaders' corner), in all five languages
    const cut = () => page => page.evaluate(() => { const s = document.getElementById('s-coach-sheet'), bad = [];
      for (const e of s.querySelectorAll('.hz-pl [data-hfit], .hz-pl .hz-nm, .hz-pl .hz-fit, .hz-pl .hz-pos, .hz-note [data-hfit], .hz-lead b, #hz-eyebrow, #hz-title, .hz-tray [data-hfit], .hz-st .k')) {
        if (!e.offsetParent || e.style.display === 'none') continue;
        const r = e.getBoundingClientRect(), p = e.closest('.hz-pl, .hz-who, .hz-lead, .hz-st') || e.parentElement, pr = p.getBoundingClientRect();
        const tall = e.getAttribute('data-hfit') === 'wrap' || e.matches('.hz-st .k');   // a line's own descenders aside, only words that wrap can run out of height
        const over = e.scrollWidth > e.clientWidth + 0.5 || (tall && e.scrollHeight > e.clientHeight + 1.5) || r.right > pr.right + 0.5 || r.bottom > pr.bottom + 0.5;
        const card = e.closest('.hz-pl'), covered = !!card && [...card.querySelectorAll('.hk-star, .hz-boot, .hk-form, .hz-rt')].some(x => !e.contains(x) && !x.contains(e) && (() => { const q = x.getBoundingClientRect(); return q.width && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; })());
        const fs = parseFloat(getComputedStyle(e).fontSize);
        if (over || covered || fs < 10) bad.push(`${e.textContent.trim().slice(0, 24)} [${over ? 'cut ' : ''}${covered ? 'covered ' : ''}${fs}px]`);
      }
      return [...new Set(bad)]; });
    for (const [union, word] of [['ENG', 'Bench'], ['FRA', 'Banc'], ['ESP', 'Banquillo'], ['ITA', 'Panchina'], ['JPN', 'ベンチ']]) for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const o = await open(w, h, true, union), { page } = o;
      await page.evaluate(() => { const U = window.__tryline.coach; U.sim(); U.sheetOpen(); });   // Round 4: rested players, the note and the tags
      await wait(500);
      const fit = async () => page.evaluate(() => { const s = document.getElementById('s-coach-sheet'), r = el => el.getBoundingClientRect();
        const vis = [...s.querySelectorAll('.hz-pl, #hz-acts:not([hidden]), #hz-tray:not([hidden]), #hz-note')].filter(e => e.offsetParent);
        return { scroll:s.scrollHeight - s.clientHeight, off:vis.filter(e => r(e).bottom > innerHeight + 0.5 || r(e).right > innerWidth + 0.5 || r(e).left < -0.5).length, word:document.getElementById('hz-bname').textContent }; });
      const a = await fit(), ca = await cut()(page);
      const acts = await page.evaluate(() => [...document.querySelectorAll('#hz-acts .btn')].map(b => { const r = b.getBoundingClientRect(); return [b.id, Math.round(r.height), b.scrollWidth <= b.clientWidth + 1 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5]; }));
      ok(acts.map(x => x[0]).join() === 'hz-play,hz-watch,hz-sim' && acts.every(x => x[1] >= 44 && x[2]), `${union} ${w}x${h}: Play, Watch and Instant in the action row, each whole, on screen and 44px or more (${acts.map(x => x[1]).join('/')})`);
      const s = await state(page); await tapAt(o, await centre(page, cardSel(page, s.xi[4]))); await wait(60);
      const b = await fit(), cb = await cut()(page);
      ok(a.scroll <= 1 && !a.off && b.scroll <= 1 && !b.off && a.word === word, `${union} ${w}x${h}: the sheet on one screen, idle and with the tray (scroll ${a.scroll}, ${b.scroll}; off-screen ${a.off}, ${b.off}; "${a.word}")`);
      ok(!ca.length && !cb.length, `${union} ${w}x${h}: every word whole at 10px or more, no mark over one, idle and with the tray${ca.length || cb.length ? ': ' + [...ca, ...cb].join('; ') : ''}`);
      await o.ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach's match-day sheet: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
