// Head Coach's match-day sheet (src/ui-coach.js, the owner's report of 22 Dec 2026: "Show a formation with players and the subs bench.
// Allow a drag and drop swap in or out. Hunting which subs or players can play in that position ... show the comparison between them in
// stats"; "Players then tire and lose"; "Pick for me didn't work"). Headless: fitness from a run of starts (Fresh, Tired at the 3rd start
// running, Spent from the 4th, Fresh after a Test off) and its figures over a Championship; the places a player can go (hcPlaces) and every
// swap keeping seven, nobody knocked coming on, the captain and kicker following; a hand-picked sheet lasting one Test; Pick For Me resting
// the tired where cover is close and answering every time (no changes, or how many); Undo; old saves; Kids. In a real browser at 844x390,
// 667x375 and 568x320: every squad player reaching every shirt by tap, by a finger's drag and by the mouse's; at a club the bench still while a starter is dragged, so the player aimed at comes on; a second
// finger and a held Escape doing nothing; the places lit with their
// ratings; the tray's numbers under a finger, the mouse, a controller's ring and the keyboard's focus; a finger slid off a place swapping
// nothing; a drag never scrolling the page; Pick For Me pressed straight after the sheet opens, and on Squad Day; the sheet on one screen
// in English and French. Exits 1 on any failure.
// Since 25 Dec 2026 (part 5, the owner: "show the squad with their headshots", "a separate sublist ... that you scroll down on") a panel stands
// beside the pitch: a player tapped is shown there with where he plays best and who could come in, a list that scrolls; nothing changes before
// its one yellow button. Where the lines above say the tray, the bench's pages or a tap that swaps, sections 7c, 7d and 8 say how it is now.
// Since 29 Dec 2026 (src/ui-manage-nav.js) Play, Watch and Instant are a card (#m-how) down from the button beside Kick Off, the page's Key is Help with This Page behind
// the bar's cog, Team, Formation and Scout are the list under its Tactics tab, and the captain and the goal kicker are two buttons in the pitch's corner while one of the seven is shown, each theirs at one press.
// node tools/coach-sheet.mjs       (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips the browser part; ONLY=club the browser's main part alone; PART=moves, taps, fit or rest one of its four, LANGS=FRA,JPN those of the fit's languages)
import { langs } from './langs.mjs';
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed } = await import('./harness.mjs');
const H = T.coach, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const st = D.settings(); st.played = 99; st.half = 0; st.diff = 1; st.kids = false; st.calls = 0;   // Full Auto: a match watched with no input (its penalty calls: tools/coach-calls.mjs)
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
  // (26 Dec 2026) 2 until then: a player out of position could rest another. Now a rest is by one of the shirt's own, and the five on the bench cover five shirts, so two of the seven play on (1.95 over 1,440 runs)
  ok(per.every(P => P.n >= 50 && (P.tired + P.spent)/P.n <= 2.3) && per[1].tired + per[1].spent === 0, `the seven Pick For Me sends out over a Championship (60 runs): ${line}`);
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
  // the opening note only while the seven is the one carried (the review of 23 Dec 2026: with the cover swapped off again, or a seven begun
  // afresh after a skip or Kids, it still said the old one's knock, or that it was your seven from the last Test); Undo brings it back
  {
    const noted = () => { H.sheetOpen(); return (H.sheetState().note || {}).text || ''; };
    fresh('ENG', 7); H.sim(); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim(); man(sheet().xi[0]).knock = true; H.carry(hc());
    const full = noted(), on = sheet().xi[0]; H.sheetTap(on); H.sheetTap(H.bench(hc()).find(m => !m.knock).id); H.sheetGo();
    const swapped = !sheet().xi.includes(on), after = noted(); H.sheetOpen();
    ok(/^Your seven from the last Test\. Knock: /.test(full) && swapped && after === '', `the cover swapped off by hand, the sheet opened again: no word of the knock's cover ("${full}", then "${after}")`);
    fresh('ENG', 7); H.sim(); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim(); H.sheetOpen(); H.sheetTap(sheet().xi[4]); H.sheetTap(H.bench(hc())[1].id); H.sheetGo(); H.sheetUndo();
    const undone = noted(); H.sheetAuto(); const auto = noted(); H.sheetOpen(); H.sheetAuto(); ok(undone === 'Your seven from the last Test.' && !/Your seven/.test(auto), `a swap undone: your carried seven said again ("${undone}"); Pick For Me: not ("${auto}")`);
    fresh('ENG', 6); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.skip('test'); H.swapMen(H.bench(hc())[2].id, sheet().xi[5]); const skipped = noted();
    fresh('ENG', 6); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim(); st.kids = true; st.diff = 0; H.kids(hc()); st.kids = false; st.diff = 1; H.swapMen(H.bench(hc())[2].id, sheet().xi[5]); const kidded = noted();
    ok(hc().sheet && skipped === '' && kidded === '', `a seven begun afresh after a skip, or after Kids on and off, is not said to be the last Test's ("${skipped}", "${kidded}")`);
  }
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
  const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined });   // Watch's own marks aside, as G1's: a full-time talk still to give, and the card kept for it, included
  const iv = () => { T.interview.now(); return canon(hc().iv || {}); };   // the interview its result puts up (src/coach-interview.js): Watch's result page has asked for it already, Instant's here has not been opened
  const job = (j = hc()) => canon({ ...j, iv:undefined, layer:undefined, live:undefined, leftCard:undefined, pool:j.pool.map(m => ({ ...m, sw:undefined })) });
  const back = snap => H.set(H.clean(JSON.parse(snap)));
  const watchOut = () => { for (let i = 0; i < 40000 && H.watchState() && H.watchState().mode !== 'full'; i++) { if (H.watchState().mode === 'half') H.watchSecond(); else H.watchFrame(0.25); } const c = H.last(); H.watchFinishTap(); return c; };
  const k0 = HC.knock; HC.knock = 0;
  let g1 = 0, n = 0, kicked = 0;
  const one = (snap, tag) => {
    back(snap); reseed(1234); const want = JSON.stringify(sheet()), a = H.sim(), ja = job(), ask = iv();
    back(snap); reseed(98765); H.watchGo();
    const L = hc().live, kept = !!L && JSON.stringify({ xi:L.s.xi, c:L.s.c, k:L.s.k }) === want; if (kept) kicked++; else ok(false, `${tag}: Watch kicks off with the sheet's seven`);
    const b = watchOut(); n++;
    if (card(a) === card(b) && ja === job() && (b.talk || ask === iv())) g1++; else ok(false, `${tag}: watched with no input, the Instant card and job`);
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
  ok(kicked === n && g1 === n, `Watch from the new sheet kicks off with the seven it picked in ${kicked} of ${n} Tests (a hand-picked seven, a carried one, a carried one with a knock covered; three nations), and watched with no input is Instant's card, job and interview (none over a talk still to give) in ${g1} of ${n}`);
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

// 7c. the same sheet at a club (club mode, merged 23 Dec 2026): the whole squad there for every game, up to 24, so up to 17 on the bench, five
// to a page; nobody picked up, by shirt then rating; a starter picked up, the best fit for that shirt first, from the first page, and back
// where it was as they are put down; a bench player picked up kept as the pages turn; swaps, Undo, the captain and the kicker; your seven
// carried from game to game, a knock covered, until the season ends; Play, Watch and Instant on the seven shown, Watch with no input
// Instant's own result; and none of the nation's words: never Test, never its rule for tiredness. The nation's job is never touched
{
  const C = T.club, canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
  fresh('ENG', 7); H.sim(); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]);   // a nation's job beside it, with a seven of its own
  const nation = canon(hc()), nid = hc().squad.length;
  const squadOf = (j, n = 24) => { for (let i = 0; j.pool.length < n; i++) { const m = JSON.parse(JSON.stringify(j.pool[(i*4 + 2) % 21])); m.id = ++j.nid; m.s = ['Ashgrove', 'Bramling', 'Cotterby'][i % 3]; m.sk = m.sk.map(v => Math.max(1, v - 3 - i)); j.pool.push(m); } j.squad = j.pool.map(m => m.id); return j; };
  const club = (seed = 5) => { C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; return squadOf(j); };
  const j = club(), cs = () => H.sheet(C.job), cm = id => H.man(C.job, id), whole = s => s.xi.length === 7 && new Set(s.xi).size === 7 && s.xi.every(id => C.job.squad.includes(id) && !cm(id).knock) && s.xi.includes(s.c) && s.xi.includes(s.k);
  ok(C.jobOf() === j && j.squad.length === 24 && H.bench(j).length === 17, `a club's squad of ${j.squad.length}: ${H.bench(j).length} on the bench`);
  H.sheetOpen();
  // (the owner, 25 Dec 2026) the bench is a list that scrolls in the panel, in place of the pages of five along the bottom he did not see were pages
  const rows = k => H.sheetList().rows.filter(r => !k || r.k === k), ids = k => rows(k).map(r => r.m.id);
  const b0 = H.bench(j), drawn = () => ($('hz-blist').innerHTML.match(/data-id="\d+"/g) || []).map(x => +x.match(/\d+/)[0]);
  ok(H.sheetList().title === 'Bench' && ids().join() === b0.map(m => m.id).join() && drawn().join() === ids().join() && b0.every((m, i) => !i || b0[i - 1].pos < m.pos || (b0[i - 1].pos === m.pos && H.rating(b0[i - 1], m.pos) >= H.rating(m, m.pos))), `the bench one list of ${ids().length}, by shirt then rating, every one of them drawn`);
  // a starter shown: Who Could Come In, best fit first for their shirt, then the other six under Swap Shirts; put away, the bench again
  let order = 0, own = 0, six = 0, back = 0, same = 0;
  for (let n = 1; n <= 7; n++) {
    const on = cs().xi[n - 1], was = canon(cs()); H.sheetTap(on);
    const men = ids('in').map(cm); if (H.sheetList().title === 'Who Could Come In' && men.length === 17 && men.every((m, i) => !i || H.rating(men[i - 1], n) >= H.rating(m, n))) order++;
    if (ids('swap').length === 6 && ids('swap').every(id => cs().xi.includes(id) && id !== on) && /Swap Shirts/.test($('hz-blist').innerHTML)) six++;
    const top = H.sheetPlaces(on).filter(p => !cs().xi.includes(p.id)).sort((a, b) => b.d - a.d)[0]; if (H.rating(men[0], n) === top.show) own++;
    H.sheetRow(ids()[0]); if (canon(cs()) === was && H.sheetState().cmp === ids()[0]) same++;
    H.sheetCancel(); const one = H.sheetState(); H.sheetCancel(); if (one.pick === on && one.cmp == null && H.sheetState().pick == null && H.sheetList().title === 'Bench') back++;
  }
  ok(order === 7 && own === 7 && six === 7, `each of the seven shown: who could come in, best first for that shirt (${order} of 7), the first the best who can (${own}), then the other six to swap with (${six})`);
  ok(same === 7 && back === 7, `a tap on the first of them puts the two side by side and changes nothing (${same} of 7); × or B back to the one, then the bench (${back})`);
  { const kn = H.bench(j).slice().sort((a, b) => H.rating(b, 5) - H.rating(a, 5))[0], gone = H.bench(j)[3]; kn.knock = true; j.squad = j.squad.filter(id => id !== gone.id); H.sheetTap(cs().xi[4]); const l = ids('in').slice(-2), html = $('hz-blist').innerHTML, was = canon(cs());
    ok(l.includes(kn.id) && l.includes(gone.id) && /Knock/.test(html) && /Called Up/.test(html), 'a knocked player and one called up are last in it, whatever their rating, each with why');
    let still = 0; for (const [m, why] of [[kn, /A Knock misses the next game\./], [gone, /Away with the national side this week\./]]) { H.sheetRow(m.id); if (!/id="hz-go"/.test($('hz-tray').innerHTML) && why.test($('hz-tray').innerHTML) && !H.sheetGo() && canon(cs()) === was) still++; H.sheetCancel(); }
    ok(still === 2, `shown beside the man in the shirt, neither can be brought in, and the panel says why (${still} of 2)`); H.sheetCancel(); kn.knock = false; j.squad = j.pool.map(m => m.id); H.sheetDraw(); }
  // the tray where the two's skills are the same (the owner, 23 Dec 2026: "Age and potential"): two or more alike give way to their ages and
  // potential, the ones that differ kept; one alike, or none, and the five are shown as ever; past the growing years no potential is claimed
  { const cells = () => ($('hz-tray').innerHTML.match(/class="hz-st( at| pot| age)?"/g) || []).map(x => (/ pot/.test(x) ? 'P' : / age/.test(x) ? 'A' : / at/.test(x) ? 'R' : 's')).join('');
    const a = cm(cs().xi[4]), keep = JSON.stringify(j.pool);
    const look = (d, by = 3) => { for (const m of j.pool) { m.sk = [40, 40, 40, 40, 40].map((v, i) => (m !== a && i < d ? v - by : v)); m.age = m === a ? 31 : 21; m.pot = m === a ? 5 : 99; }   // everyone else alike, so whoever is the best fit is this one
      H.sheetTap(a.id); H.sheetRow(ids()[0]); const c = cells(), t = $('hz-tray').innerHTML; H.sheetCancel(); H.sheetCancel(); return c + (/class="v"><span>31<\/span><span>21<\/span>/.test(t) ? ' ages' : '') + (/>–<\/span>/.test(t) ? ' none' : ''); };
    const got = [0, 1, 2, 3, 4, 5].map(d => look(d)), near = look(5, 1); JSON.parse(keep).forEach((m, i) => Object.assign(j.pool[i], m));
    ok(got.join() === 'RAP ages none,RsAP ages none,RssAP ages none,RsssAP ages none,Rsssss,Rsssss', `skills alike give way to age and potential, two or more of them; past the growing years no potential is claimed (none to all five differing: ${got.join(', ')})`);
    ok(near === got[0], `and so do skills a point apart that read the same: 39 and 40 are both 63 as shown (${near})`); }
  // a bench player shown: the seven shirts, the one they are best at first; a tap on a shirt, there or on the pitch, the two side by side; the
  // panel's button brings them on, and only that
  { H.sheetOpen(); const id = ids()[9], m = cm(id), was = canon(cs()); H.sheetTap(id); const L = rows('where'), sorted = L.length === 7 && L.every((r, i) => !i || H.rating(m, L[i - 1].n) >= H.rating(m, r.n)), off = cs().xi[5];
    H.sheetTap(off); const a = H.sheetState(), still = canon(cs()) === was; H.sheetCancel(); H.sheetCancel(); H.sheetTap(id); H.sheetRow(off); const b = H.sheetState();
    ok(sorted && a.pick === off && a.cmp === id && b.pick === off && b.cmp === id && still && /id="hz-go"/.test($('hz-tray').innerHTML), 'a bench player shown: the seven shirts best first, and a tap on one, in the list or on the pitch, puts the two side by side, nothing changed');
    ok(H.sheetGo() && cs().xi[5] === id && whole(cs()) && ids().includes(off) && H.sheetState().pick == null && H.sheetState().note.undo, 'Bring On: they are in, whoever came off back on the bench, with Undo'); H.sheetUndo(); ok(canon(cs()) === was, 'and Undo puts it back'); }
  // two starters swap shirts from the list
  { H.sheetTap(cs().xi[1]); const [a, b] = [cs().xi[1], cs().xi[6]]; H.sheetRow(b); const t = $('hz-tray').innerHTML; H.sheetGo(); ok(/Swap Shirts/.test(t) && /goes to Winger: \d+/.test(t) && cs().xi[1] === b && cs().xi[6] === a && whole(cs()), 'two starters side by side: Swap Shirts, and where the other goes'); H.sheetUndo(); }
  // every one of the 24 to every shirt, Undo after each
  { let tried = 0, wrong = 0; const was = canon(cs()); for (const id of j.squad) for (let n = 1; n <= 7; n++) { if (cs().xi[n - 1] === id) continue; tried++; const snap = H.sheetSnap(), r = H.swapMen(id, cs().xi[n - 1]); if (!r || cs().xi[n - 1] !== id || !whole(cs())) wrong++; if (!H.sheetRestore(snap) || canon(cs()) !== was) wrong++; }
    ok(tried === 24*7 - 7 && !wrong, `every one of the 24 to every shirt (${tried} swaps), seven kept with a captain and a kicker, and Undo puts each back (${wrong} wrong)`); }
  { const cap = cs().xi.find(x => x !== cs().c), kick = cs().xi.find(x => x !== cs().k && x !== cap); H.sheetTap(cap); const a = H.sheetLead('c'), again = H.sheetLead('c'); H.sheetTap(kick); const b = H.sheetLead('k'), up = H.sheetState().pick === kick; H.sheetCancel(); const none = H.sheetLead('c'); H.sheetTap(H.bench(j)[0].id); const off = H.sheetLead('c'); H.sheetCancel();
    ok(cs().c === cap && cs().k === kick && j.pref.c === cap && j.pref.k === kick && a && b && up && !again && !none && !off, 'the captain and the goal kicker moved at a club, each to the one shown, who stays shown, kept for the next game; nobody shown, one of the bench, or the captain already: nothing done'); }
  // your seven carried over several games, one with a knock, covered; until the season's end, when Pick For Me picks
  {
    const k0 = HC.knock; HC.knock = 0; club(6); const J = C.job; H.swapMen(H.bench(J)[8].id, cs().xi[3]); H.swapMen(cs().xi[1], cs().xi[2]);
    const mine = cs().xi.join(); let held = 0, tired = 0;
    for (let g = 0; g < 6; g++) { H.sim(); if (cs().xi.join() === mine && J.sheet) held++; tired += J.pool.filter(m => m.fit).length; }
    ok(held === 6 && !tired, `your seven carried over ${held} club games, every one of them the same seven, and nobody Tired from starting them all (${tired})`);
    H.sheetOpen(); ok(/^Your seven from the last game\.$/.test(H.sheetState().note.text), `and the sheet says so: "${H.sheetState().note.text}"`);
    // a knock taken in a game: every starter's certain, the seven after it whole, each covered from the bench
    HC.knock = 0.3; let g = 0; do { H.sim(); g++; } while (!H.carried().ko.length && g < 6); HC.knock = 0;
    const ko = H.carried().ko; H.sheetOpen(); const said = H.sheetState().note.text;
    ok(ko.length > 0 && whole(cs()) && ko.every(([off, on]) => cm(off).knock && !cs().xi.includes(off) && cs().xi.includes(on)) && ko.every(([off, on]) => said.includes(`Knock: ${H.name(cm(off))} off, ${H.name(cm(on))} on.`)), `a knock in a club game covered, the rest of your seven kept, and said ("${said}")`);
    const seven1 = canon(J.sheet); T.teams.save(); C.job = null; T.teams.restore(JSON.parse(memory['tryline.v1'])); C.mode = true;
    ok(canon(C.job.sheet) === seven1 && ko.every(([off]) => cm(off).knock && cm(off).fit === 2), 'saved and read back: your carried seven, and the knocked player as they were');
    H.sim(); const after = ko.map(([off]) => cm(off).fit); { const q = JSON.parse(JSON.stringify(C.job)), c = C.cleanJob(q); ok(after.every(f => f === 1) && ko.every(([off]) => H.man(c, off).fit === 1), 'back from it the player is Tired for a game, the club\'s own rule, and still is once saved and read back'); }
    let last = 0; while (C.job.stage === 'tests' && last < 40) { H.sim(); last++; }
    ok(C.job.stage === 'done' && C.job.sheet === null, 'the season over: no seven carried past it');
    C.job.board = { target:{ id:'stay', place:9 }, strikes:0, since:0 }; C.advance(); if (C.job.stage === 'sacked') C.take(C.job.offers[0]); else { const ids = new Set(C.job.pool.map(m => m.id)); ok(C.job.sheet === null && C.newSeason() && cs().xi.every(id => ids.has(id)) && C.job.sheet === null && canon(cs().xi) === canon(H.pickForMe(C.job).xi), 'a new season opens on Pick For Me\'s seven, nobody retired in it'); }
    // Skip Ahead: Pick For Me picks after the first
    club(8); H.swapMen(H.bench(C.job)[3].id, cs().xi[2]); C.skip('game'); ok(C.job.sheet === null && C.games(C.job) === 1, 'Skip Ahead to the next game: Pick For Me picks from there, no seven of yours carried past it');
    // the opening note only while the seven is the one carried (the review of 23 Dec 2026), as a nation's
    const noted = () => { H.sheetOpen(); return (H.sheetState().note || {}).text || ''; };
    H.swapMen(H.bench(C.job)[2].id, cs().xi[5]); const skipped = noted();
    club(8); H.swapMen(H.bench(C.job)[3].id, cs().xi[2]); H.sim(); st.kids = true; st.diff = 0; H.kids(C.job); st.kids = false; st.diff = 1; H.swapMen(H.bench(C.job)[2].id, cs().xi[5]); const kidded = noted();
    club(8); H.swapMen(H.bench(C.job)[3].id, cs().xi[2]); H.sim(); cm(cs().xi[0]).knock = true; H.carry(C.job); const full = noted(), on = cs().xi[0]; H.sheetTap(on); H.sheetTap(ids().find(id => !cm(id).knock)); H.sheetGo(); const swapped = !cs().xi.includes(on), gone = noted();
    ok(/^Your seven from the last game\. Knock: /.test(full) && swapped && !gone && !skipped && !kidded, `a club's opening note: gone once the cover is swapped off ("${full}", then "${gone}"), and never on a seven begun afresh after a skip or Kids ("${skipped}", "${kidded}")`);
    HC.knock = k0;
  }
  // Rested at a club: due a rest after a long run of starts, left out by Pick For Me; never for one start
  {
    const k0 = HC.knock; HC.knock = 0; club(5); H.sim(); H.sheetOpen(); const early = H.rested(C.job, cs()).length; let named = 0, right = 0, all = 0;
    for (let g = 0; g < 6; g++) { H.sim(); H.sheetOpen(); const r = H.rested(C.job, cs()), t = (H.sheetState().note || {}).text || ''; all += r.length; if (r.every(m => (C.due(m) || m.fit > 0) && !cs().xi.includes(m.id))) right++; if (r.length) named += t === 'Rested: ' + r.map(H.name).join(', ') ? 1 : -99; }
    ok(!early && all > 0 && right === 6 && named > 0, `Rested at a club: nobody after one game, then only those due a rest after a long run of starts (${all} over 6 games), named on the sheet`); HC.knock = k0;
  }
  // the words: nothing on the sheet, its note, its cards' names, the tray or the Key says Test, or states the nation's rule for tiredness
  {
    club(9); const said = [], hear = () => { said.push($('hz-title').ariaLabel); for (const id of ['hz-rate', 'hz-title', 'hz-pitch', 'hz-blist', 'hz-note', 'hz-tray', 'hz-bname', 'hz-live', 'hk-keylist']) said.push($(id).innerHTML || '', $(id).textContent || ''); };
    H.sheetOpen(); hear(); H.keyOpen(); hear(); const key = $('hk-keylist').innerHTML; H.keyClose();
    const xi = cs().xi; H.sheetTap(xi[3]); hear(); H.sheetTap(H.bench(C.job)[0].id); hear(); H.sheetCancel(); hear(); H.sheetLead('k'); hear(); H.sheetCancel(); H.bench(C.job)[1].knock = true; H.sheetDraw(); hear(); cm(cs().xi[0]).knock = true; H.carry(C.job); H.sheetOpen(); hear(); H.sheetAuto(); hear();
    for (let g = 0; g < 5; g++) { H.sim(); H.sheetOpen(); hear(); }
    const bad = said.join(' ').match(/[^<>"]*\b(Tests?|in a row|three|caps?)\b[^<>"]*/i);
    ok(!bad && /A Knock misses the next game\./.test(said.join(' ')) && /Tired and Spent play below their best\. A Knock misses the next game\./.test(key), `no Test, and none of the nation's rule for tiredness, anywhere on a club's sheet or its Key${bad ? ': "' + bad[0] + '"' : ''}`);
    C.mode = false; H.keyOpen(); ok(/Tired after three Tests in a row, Fresh after a Test off\. A Knock misses the next Test\./.test($('hk-keylist').innerHTML), 'the nation\'s Key keeps its own rule'); H.keyClose(); C.mode = true;
  }
  // Play, Watch and Instant each on the seven shown (a seven of your own, a carried one, one with a knock covered); Watch with no input is
  // Instant's result and job
  {
    const k0 = HC.knock; HC.knock = 0;
    const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined }), iv = () => { T.interview.now(); return canon(C.job.iv || {}); }, job = () => canon({ ...C.job, iv:undefined, layer:undefined, live:undefined, leftCard:undefined, pool:C.job.pool.map(m => ({ ...m, sw:undefined })) });
    const back = snap => { C.job = C.cleanJob(JSON.parse(snap)); C.mode = true; };
    const watchOut = () => { for (let i = 0; i < 40000 && H.watchState() && H.watchState().mode !== 'full'; i++) { if (H.watchState().mode === 'half') H.watchSecond(); else H.watchFrame(0.25); } const c = H.last(); H.watchFinishTap(); return c; };
    let n = 0, play = 0, watch = 0, instant = 0, same = 0;
    const one = () => {
      const snap = JSON.stringify(C.job); n++; back(snap); H.sheetOpen(); const want = cs(), shown = [...$('hz-pitch').innerHTML.matchAll(/data-id="(\d+)" data-n="([1-7])"/g)].sort((a, b) => a[2] - b[2]).map(m => +m[1]);
      const is = s => canon({ xi:s.xi, c:s.c, k:s.k }) === canon(want) && shown.join() === s.xi.join();
      reseed(55); if (H.play() && is({ xi:T.M.hc.ids, c:T.M.hc.c, k:T.M.hc.k }) && T.M.hc.club) play++; D.exitMatch();
      back(snap); reseed(1234); const starts = new Map(C.job.pool.map(m => [m.id, m.caps])), a = H.sim(), ja = job(), ask = iv(); if (C.job.pool.filter(m => m.caps > starts.get(m.id)).map(m => m.id).sort((x, y) => x - y).join() === want.xi.slice().sort((x, y) => x - y).join()) instant++;
      back(snap); reseed(98765); H.watchGo(); const L = C.job.live; if (L && is(L.s)) watch++; const b = watchOut(); if (card(a) === card(b) && ja === job() && (b.talk || ask === iv())) same++;
      back(snap);
    };
    for (const seed of [5, 6, 9]) { club(seed); H.swapMen(H.bench(C.job)[11].id, cs().xi[4]); one(); H.sim(); one(); cm(cs().xi[2]).knock = true; H.carry(C.job); ok(H.carried().ko.length === 1, `a carried club seven with a knock covered (seed ${seed})`); one(); }
    ok(n === 9 && play === n && watch === n && instant === n, `a club's Play (${play}), Watch (${watch}) and Instant (${instant}) each kick off with the seven shown, of ${n}`);
    ok(same === n, `a club game watched with no input is Instant's card, job and interview (none over a talk still to give) in ${same} of ${n}`);
    HC.knock = k0;
  }
  // Kids at a club: a tap opens a player's sheet, nothing to change
  { club(5); st.kids = true; st.diff = 0; H.sheetOpen(); const n = ids().length, id = ids()[9]; H.sheetTap(id); ok(n === 17 && !$('s-coach-player').hidden && H.sheetState().pick === null, 'Kids at a club: the whole bench listed, a tap opens a player\'s sheet, nobody picked up'); st.kids = false; st.diff = 1; }
  // the nation's sheet, its job untouched by all of it
  { C.job = null; C.mode = false; ok(canon(hc()) === nation, 'the nation\'s job untouched by everything done at the club'); H.sheetOpen(); ok(nid === 12 && ids().length === 5 && ids().every(id => !sheet().xi.includes(id)), 'the nation\'s bench of five in the same list'); H.end(); }
}

// 7d. where he plays best (the owner, 25 Dec 2026: "a player that was rated 61 ... What it doesn't tell me is which position should they be
// playing in"), and the photos (src/squad-face.js): the same player the same face, from his own id; an older save as it was
{
  fresh('ENG', 7); let worse = 0, said = 0, quiet = 0, own = 0;
  for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) {
    if (a === b) continue;
    const snap = H.sheetSnap(), id = sheet().xi[a - 1]; H.swapMen(id, sheet().xi[b - 1]); H.sheetOpen(); H.sheetTap(id);
    const m = man(id), here = H.rating(m, b), all = [1, 2, 3, 4, 5, 6, 7].map(n => H.rating(m, n)), top = Math.max(...all), w = H.sheetBest(m), t = $('hz-tray').innerHTML, line = (t.match(/>([^<]*Best at [^<]*)</) || [])[1] || '';
    if (all[w.n - 1] !== top || w.r !== top || (H.rating(m, m.pos) === top && w.n !== m.pos)) own++;
    if (top > here) { worse++; if (line.includes(': ' + top) && t.includes('Out of Position')) said++; } else if (!line) quiet++;
    H.sheetRestore(snap);
  }
  ok(worse > 20 && said === worse && !own && quiet === 42 - worse, `out of position, the panel says which shirt he is best at and his rating there (${said} of ${worse}; no word where no shirt suits him better, ${quiet})`);
  H.sheetOpen(); H.sheetTap(sheet().xi[0]); const t = $('hz-tray').innerHTML, m = man(sheet().xi[0]);
  ok(t.includes('Age ' + m.age) && t.includes('No. 1 Loosehead prop') && t.includes('>' + H.rating(m, 1) + '<') && (t.match(/class="hz-st(?: at)?"/g) || []).length === 6 && /hz-fit f/.test(t) && /data-face=/.test(t), 'the panel: photo, name, shirt and position, age, fitness, his rating there and his five skills');
  // the faces
  const S = H.SQUAD_SHEET, face = (m, j) => { const f = H.squadFaceOf(m, j); return f.cell + '|' + f.hair; }, cells = S.cols*S.rows;
  ok(S.men.length === 6 && S.women.length === 6 && [...S.men, ...S.women].every(c => c.length && c.every(x => Number.isInteger(x) && x >= 0 && x < cells)), `the sheet's table: ${cells} cells, a list for each of the six skin tones, men and women`);
  let moved = 0, twins = 0, sides = 0, tones = 0;
  for (const cat of ['men', 'women']) for (let seed = 1; seed <= 30; seed++) {
    H.end(); H.start({ nat:'ENG', cat, seed }); H.announce(); const j = hc(), men = j.pool.map(m => face(m, j)); if (men.join() !== JSON.parse(JSON.stringify(j.pool)).reverse().map(m => face(m, j)).reverse().join()) moved++;
    const seven = sheet().xi.map(id => face(man(id), j)); sides++; if (new Set(seven).size < 7) twins++;
    if (new Set(j.pool.filter(m => m.id <= 6).map(m => S[cat].findIndex(c => c.includes(H.squadFaceOf(m, j).cell)))).size === 6) tones++;
    if (j.pool.some(m => !S[cat].flat().includes(H.squadFaceOf(m, j).cell))) moved++;
  }
  ok(!moved && tones === sides, `the same player the same face however the squad is asked, of the squad's own category, and every six of them all six skin tones (${sides} squads)`);
  ok(twins <= sides*0.1, `two of a seven alike in photo and hair in ${twins} of ${sides} squads`);
  { const big = JSON.parse(JSON.stringify(S)); S.cols = 8; S.rows = 6; S.men = [0, 1, 2, 3, 4, 5].map(t => [0, 1, 2, 3].map(i => t*4 + i)); S.women = S.men.map(c => c.map(x => x + 24)); let one = 0; for (let seed = 1; seed <= 30; seed++) { H.end(); H.start({ nat:'FRA', cat:'women', seed }); const j = hc(); if (new Set(j.pool.map(m => H.squadFaceOf(m, j).cell)).size === j.pool.length) one++; } Object.assign(S, big); ok(one === 30, `with four photos a tone (the bigger sheet to come) nobody in a pool shares one (${one} of 30)`); }
  { const j = hc(), m = { ...j.pool[0], look:{ skin:5, hair:3 } }, f = H.squadFaceOf(m, j); ok(S.women[5].includes(f.cell) && f.hair === 3, 'a player with a look of their own has its skin and hair'); }
  // adults alone: the shirt on Juniors and on Kids
  const faces = () => (H.sheetOpen(), /data-face=/.test($('hz-blist').innerHTML)); fresh('ENG', 7);
  const adult = faces(); st.diff = 0; const junior = faces(); st.kids = true; const kids = faces(); st.kids = false; st.diff = 1; ok(adult && !junior && !kids && /cr-shirt/.test($('hz-blist').innerHTML), `photos for adults (${adult}), the shirt on Juniors (${junior}) and Kids (${kids})`);
  const j1 = JSON.stringify(H.clean(JSON.parse(JSON.stringify(hc())))); H.sheetOpen(); H.sheetTap(sheet().xi[2]); H.sheetCancel(); ok(JSON.stringify(H.clean(JSON.parse(JSON.stringify(hc())))) === j1, 'looking at players writes nothing in the save'); H.end();
}

// 7e. the seven lined up (26 Dec 2026): every one of the 36 sets of tactics stands all seven on the pitch, no two shirts touching at the size
// they are drawn on the smallest phone (26px across a pitch 299 by 193), and each choice moves the picture
{
  const seen = new Set(), bad = [];
  for (const shape of T.coach.TAC.shape) for (const push of T.coach.TAC.push) {
    const at = T.coach.tacSpots({ shape, push, style:'pass' }), P = Object.values(at).map(([x, y]) => [x*2.99, y*1.93]); seen.add(JSON.stringify(at));
    if (Object.keys(at).sort().join('') !== '1234567') bad.push(`${shape} ${push}: not seven`);
    P.forEach((a, i) => { if (a[0] < 13 || a[0] > 286 || a[1] < 13 || a[1] > 180) bad.push(`${shape} ${push}: one off the pitch`); P.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 28) bad.push(`${shape} ${push}: two touch`); }); });
  }
  ok(!bad.length && seen.size === 12, `every shape and push lines up seven, none touching, each its own picture (${seen.size})${bad.length ? ': ' + [...new Set(bad)].join('; ') : ''}`);
}

// 7f. a push kept from the last match that is the wrong way for this one is said as the page opens, whichever way in it is on; the right way or none, nothing
{
  H.end(); let n = 0, right = 0; const other = { left:'right', right:'left' }, note = () => { H.sheetOpen(); const s = H.sheetState(); return (s.note && s.note.text) || ''; };
  for (let seed = 1; seed <= 12; seed++) { H.end(); H.start({ nat:'ENG', cat:'men', seed }); H.announce(); const hc = H.get(), t = H.tacTip(hc); if (!t) continue; n++; const says = /side is weak\. Push (left|right)\./;
    const none = !says.test(note()); H.tacSet(hc, 'push', t.push); const good = !says.test(note()); H.tacSet(hc, 'push', other[t.push]); const m = note().match(says); H.sheetLayer('play'); const play = says.test(note()); H.sheetLayer('watch'); if (none && good && m && m[1] === t.push && play) right++; }
  ok(n >= 6 && right === n, `a push the wrong way for this match is said as the page opens, and only then (${right} of ${n})`); H.end();
}

// 7g. out of position (the owner, 26 Dec 2026: "Pick for me should show if out of position but net positive"). Pick For Me moves a player out of his own
// position only where the side gains by it today, or where nobody who plays there is free (cover); a rest is by one of the shirt's own. The gain is over
// the seven it would name in their own positions, and is worked out again here another way: his shirt goes to the one who would have it, and any shirt that
// one leaves, or that he has himself, the same way, until nobody is left to move. Nobody on the bench who plays there is as good there as he is; what the
// panel offers as better for the side does not read as a loss once he is on; and no one change left undone would have been a gain. Your own picks say
// what they cost, Kids nothing
{
  const C = T.club, n7 = [1, 2, 3, 4, 5, 6, 7], R = H.rating, seen = { sheets:0, with:0, gain:0, cover:0, two:0, offers:0, sour:0 }, bad = new Set(), cards = () => [...$('hz-pitch').innerHTML.matchAll(/<button class="(hz-pl[^"]*)" data-id="(\d+)" data-n="(\d)" aria-label="([^"]*)"[\s\S]*?<\/button>/g)].map(m => ({ oop:/\boop\b/.test(m[1]), n:+m[3], label:m[4], words:(m[0].match(/class="hz-oo"[^>]*>([^<]*)</) || [])[1] || '', num:/class="hz-oo"[^>]*>[^<]*<\/span><b/.test(m[0]), foot:(m[0].match(/class="hz-foot"><span class="hz-ps"[^>]*><b>(\d)<\/b> ([^<]*)</) || []).slice(1).join(' ') })), FOOT = ['1 Loosehead', '2 Hooker', '3 Tighthead', '4 Scrum-half', '5 Fly-half', '6 Centre', '7 Winger'];
  // the card has the words alone (the owner, 27 Dec 2026: "make the UI cleaner"); what the side gains is in the panel, a tap on the player away
  const tells = d => (d == null ? 'Cover' : sign(d) + ' for the side'), panel = id => { H.sheetTap(id); const t = ($('hz-tray').innerHTML.match(/>Out of Position · ([^<]*)</) || [])[1] || ''; H.sheetCancel(); return t; };
  const sum = (t, f) => t.reduce((a, m, i) => a + (m ? f(m, i + 1) : 0), 0), sign = d => (d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : '\u00b10');
  const best = (men, n, read) => men.filter(m => !m.knock && m.pos === n).sort((a, b) => read(b, n) - read(a, n))[0] || null;
  // { gain, cover } by shirt for a seven: whoever covers is out of the reckoning for his own shirt
  const work = (xi, men, read) => {
    const out = n7.filter(n => xi[n - 1] && xi[n - 1].pos !== n), cover = new Set(); let left = men.slice(), more = true;
    while (more) { more = false; for (const n of out) if (!cover.has(n) && !best(left, n, read)) { cover.add(n); left = left.filter(m => m !== xi[n - 1]); more = true; break; } }
    const own = n7.map(n => best(left, n, read)), gain = new Map([...cover].map(n => [n, null]));
    for (const from of out) if (!cover.has(from)) { const t = xi.slice(), todo = [from], did = new Set(); while (todo.length) { const n = todo.pop(), m = own[n - 1], off = t[n - 1]; if (did.has(n)) continue; did.add(n); const was = t.indexOf(m) + 1, his = own.indexOf(off) + 1; t[n - 1] = m; if (was) todo.push(was); if (his) todo.push(his); } gain.set(from, sum(xi, R) - sum(t, R)); }
    return { out, gain, own };
  };
  const look = (job, tag, men, read) => {
    const s = H.sheet(job), xi = s.xi.map(id => H.man(job, id)), said = H.outNow(job, s), W = work(xi, men, read); seen.sheets++; if (W.out.length) seen.with++; if (W.out.length > 1) seen.two++;
    if (W.out.join() !== [...said.keys()].sort().join()) bad.add(`${tag}: ${W.out} out of position, ${[...said.keys()]} said`);
    for (const n of W.out) { const d = said.get(n); if (d === null) seen.cover++; else { seen.gain++; if (!(d > 0)) bad.add(`${tag}: No. ${n} out of position for ${d}`); } if (d !== W.gain.get(n)) bad.add(`${tag}: No. ${n} says ${d}, worked out again ${W.gain.get(n)}`);
      const as = men.find(x => !x.knock && x.pos === n && !xi.includes(x) && R(x, n) >= R(xi[n - 1], n)); if (as) bad.add(`${tag}: No. ${n} out of position with ${as.s} as good on the bench`); }
    // one more change: anybody left out into a shirt, or one of the seven across with the next of his own shirt in for him, a gain read both ways and nobody as good left out
    const fair = t => t.every((m, i) => m.pos === i + 1 || !men.some(x => !x.knock && x.pos === i + 1 && !t.includes(x) && R(x, i + 1) >= R(m, i + 1)));
    if (xi.every(m => m && !m.knock)) for (const n of n7) for (const m of men) { if (m.knock || m === xi[n - 1]) continue; const t = xi.slice(), a = xi.indexOf(m) + 1; t[n - 1] = m; if (a) { t[a - 1] = best(men.filter(x => !xi.includes(x)), a, read); if (!t[a - 1]) continue; }
      if (sum(t, read) > sum(xi, read) && sum(t, R) > sum(xi, R) && fair(t) && [...work(t, men, read).gain.values()].every(d => d === null || d > 0)) bad.add(`${tag}: ${m.s} at No. ${n} would have been a gain`); }
    // the panel's offers for each shirt: whoever is better for the side there, out of his position, brought on
    for (const n of n7) for (const p of H.sheetPlaces(s.xi[n - 1], job)) { const m = H.man(job, p.id); if (p.d <= 0 || s.xi.includes(p.id) || m.pos === n) continue; seen.offers++; const t = xi.slice(); t[n - 1] = m; const d = new Map(H.switches(t, men, read).flatMap(w => w.out.map(k => [k, w.d]))).get(n); if (d !== null && d <= 0) seen.sour++; }
    return W.out.length;
  };
  for (const nat of ['ENG', 'FRA', 'IRE', 'ITA', 'JPN', 'FIJ']) for (let seed = 1; seed <= 10; seed++) { fresh(nat, seed); for (let r = 0; r < 5 && H.ahead(hc()) && H.ahead(hc()).kind === 'champ'; r++) { const rest = !H.lastTest(hc()); look(hc(), `${nat} ${seed}, Test ${r + 1}`, H.squadMen(hc()), (m, n) => H.pickVal(m, n, rest)); H.sim(); } } H.end();
  const club = seed => { C.job = null; const at = [{ union:'ENG', county:'SUR' }, { union:'ENG', county:'CUM' }, { union:'FRA' }, { union:'WAL' }][seed % 4]; const j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
  let drawn = 0, wrong = 0;
  for (let seed = 1; seed <= 24; seed++) { const j = club(seed); for (let g = 0; g < 14 && j.stage === 'tests'; g++) { const n = look(j, `club ${seed}, game ${g + 1}`, H.squadMen(j), C.pickVal);
    if (n && g % 5 === 0) { H.sheetOpen(); const said = H.outNow(j, H.sheet(j)); drawn++; if (cards().length !== 7 || cards().map(c => c.foot).sort().join() !== FOOT.join() || cards().some(c => c.foot !== FOOT[c.n - 1] || c.oop !== said.has(c.n) || c.num || (c.oop ? c.words !== 'Out of Position' || !(said.get(c.n) == null || said.get(c.n) > 0) || !c.label.includes('Out of Position, ' + tells(said.get(c.n))) : c.words || /Out of Position/.test(c.label))) || H.sheet(j).xi.some((id, i) => panel(id) !== (said.has(i + 1) ? tells(said.get(i + 1)) : ''))) wrong++; } H.sim(); } }
  ok(!bad.size && seen.gain > 150 && seen.cover > 10 && seen.two > 20, `Pick For Me out of position only for a gain, or as cover, none missed (${seen.sheets} sevens, ${seen.with} with somebody, ${seen.gain} a gain, ${seen.cover} cover)${bad.size ? ': ' + [...bad].slice(0, 4).join('; ') + ` (${bad.size})` : ''}`);
  ok(seen.offers > 200 && seen.sour <= 0.01*seen.offers, `what the panel offers as better for the side does not turn into a loss on his card (${seen.sour} of ${seen.offers})`);
  ok(drawn > 20 && !wrong, `each card's foot says its shirt and position, such a one Out of Position too, its panel the gain, the others nothing (${drawn} sheets drawn, ${wrong} wrong)`);
  // yours: two starters who trade shirts, what it costs in both panels, with its minus; put back, no word of it
  C.job = null; C.mode = false; fresh('ENG', 4); H.sheetOpen(); const s = sheet(), clean = cards().filter(c => c.oop).length, snap = H.sheetSnap(); H.swapMen(s.xi[0], s.xi[6]); H.sheetOpen(); const mine = cards().filter(c => c.oop), d = R(man(s.xi[6]), 1) + R(man(s.xi[0]), 7) - R(man(s.xi[0]), 1) - R(man(s.xi[6]), 7);
  ok(!clean && mine.map(c => c.n).join() === '1,7' && d < 0 && mine.every(c => panel(sheet().xi[c.n - 1]) === tells(d) && c.label.includes(tells(d))), `your own swap of shirts 1 and 7 says what it costs in both panels (${mine.map(c => panel(sheet().xi[c.n - 1])).join(', ')})`);
  H.sheetRestore(snap); H.sheetOpen(); ok(!cards().some(c => c.oop), 'and put back, no word of it');
  // both fly-halves knocked: whoever covers says so, and a swap of yours elsewhere still says what it costs (the review: the whole seven said Cover)
  for (const m of H.squadMen(hc())) if (m.pos === 5) m.knock = true; hc().sheet = null; H.sheetOpen(); const c5 = cards().find(c => c.n === 5), q = sheet(); ok(c5.oop && panel(q.xi[4]) === 'Cover' && c5.label.includes('Out of Position, Cover'), `both fly-halves knocked: whoever covers says so (${c5.words}, ${panel(q.xi[4])})`);
  H.swapMen(q.xi[0], q.xi[3]); H.sheetOpen(); const two = cards().filter(c => c.oop), costs = two.map(c => panel(sheet().xi[c.n - 1])); ok(two.map(c => c.n).join() === '1,4,5' && /^\u2212\d+ for the side$/.test(costs[0]) && costs[1] === costs[0] && costs[2] === 'Cover', `and your swap of shirts 1 and 4 beside it says what it costs (${costs.join(', ')})`);
  st.kids = true; st.diff = 0; H.sheetOpen(); ok(cards().length === 7 && !cards().some(c => c.oop), 'Kids: no word of it'); st.kids = false; st.diff = 1; H.end();
}

// 8. the browser: the screens themselves
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (process.env.NO_BROWSER || !chrome) { console.log('skip the browser checks' + (chrome ? ' (NO_BROWSER set)' : ': Playwright is not installed')); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = union => ({ settings:{ union, tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, calls:0, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } });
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
  const drag = async (o, a0, b, { hold, release = true, out = 0 } = {}) => {
    const steps = 6; let a = a0;
    if (out) {                                           // off the panel's list a finger pulls sideways first: up or down scrolls it
      if (o.cdp) { await o.cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[a0] }); for (let j = 1; j <= 5; j++) await o.cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x:a0.x - out*j/5, y:a0.y }] }); }
      a = { x:a0.x - out, y:a0.y };
    }
    if (o.cdp) {
      const T2 = (type, p) => o.cdp.send('Input.dispatchTouchEvent', { type, touchPoints:p ? [p] : [] });
      if (!out) await T2('touchStart', a); for (let j = 1; j <= steps; j++) await T2('touchMove', { x:a.x + (b.x - a.x)*j/steps, y:a.y + (b.y - a.y)*j/steps });
      if (hold) await hold(); if (release) await T2('touchEnd');
    } else {
      await o.page.mouse.move(a0.x, a0.y); await o.page.mouse.down(); for (let j = 1; j <= steps; j++) await o.page.mouse.move(a.x + (b.x - a.x)*j/steps, a.y + (b.y - a.y)*j/steps);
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
    const cut = () => page => page.evaluate(() => { const s = document.getElementById('s-coach-sheet'), bad = [];
      for (const e of s.querySelectorAll('.hz-pl [data-hfit], .hz-pl .hz-nm, .hz-pl .hz-fit, .hz-pl .hz-pos, .hz-note [data-hfit], .hz-lead b, .hz-lead [data-hfit], #hz-rate, #hz-title, .hz-tray [data-hfit], .hz-st .k, #hz-bname, #hz-acts button, #hz-kick [data-hfit], .mbar .mb-tab b, .mbar .mb-pg, #hz-tac [data-hfit]')) {
        if (!e.offsetParent || e.style.display === 'none') continue;
        const r = e.getBoundingClientRect(), p = e.closest('.hz-pl, .hz-who, .hz-lead, .hz-st, .hz-do, .mb-tab') || e.parentElement, pr = p.getBoundingClientRect();
        const tall = e.getAttribute('data-hfit') === 'wrap' || e.matches('.hz-st .k');   // a line's own descenders aside, only words that wrap can run out of height
        const over = e.scrollWidth > e.clientWidth + 0.5 || (tall && e.scrollHeight > e.clientHeight + 1.5) || r.right > pr.right + 0.5 || r.bottom > pr.bottom + 0.5;
        const card = e.closest('.hz-pl'), covered = !!card && [...card.querySelectorAll('.hk-star, .hz-boot, .hk-form, .hz-rt, .hz-why')].some(x => !e.contains(x) && !x.contains(e) && (() => { const q = x.getBoundingClientRect(); return q.width && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; })());
        const fs = parseFloat(getComputedStyle(e).fontSize);
        if (over || covered || fs < 10) bad.push(`${e.textContent.trim().slice(0, 24)} [${over ? 'cut ' : ''}${covered ? 'covered ' : ''}${fs}px]`);
      }
      return [...new Set(bad)]; });
    const clubUp = (page, o = {}) => page.evaluate(async o => { const X = window.__tryline, C = X.club, U = X.coach; U.HC.knock = 0;
      const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] });
      for (let i = 0; j.pool.length < 24; i++) { const m = JSON.parse(JSON.stringify(j.pool[(i*4 + 2) % 21])); m.id = ++j.nid; m.s = ['Ashgrove', 'Bramling', 'Cotterby'][i % 3]; m.sk = m.sk.map(v => Math.max(1, v - 3 - i)); j.pool.push(m); } j.squad = j.pool.map(m => m.id);
      if (o.games) { C.mode = true; for (let g = 0; g < o.games; g++) U.sim(); }
      if (o.long) { const cx = document.createElement('canvas').getContext('2d'), h = getComputedStyle(document.getElementById('hz-title')); cx.font = `900 28px ${h.fontFamily}`; C.mode = true; const f = C.ahead(j), names = [...C.world().byId.values()].map(t => t.name).sort((a, b) => cx.measureText(b.toUpperCase()).width - cx.measureText(a.toUpperCase()).width); C.world().byId.get(f.teams[f.opp].id).name = names[0]; }
      C.hubOpen(); U.sheetOpen(); await new Promise(z => setTimeout(z, 500)); }, o);
    const cstate = page => page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.jobOf(), s = U.sheet(j); return { xi:s.xi.slice(), c:s.c, k:s.k, squad:j.squad.slice(), st:U.sheetState(), list:[...document.querySelectorAll('#hz-blist .hz-pl')].map(e => +e.dataset.id) }; });
    // the list's row for a player, brought into view as a scroll leaves it: its middle, or null; where the list and the screen are scrolled to
    const row = (page, id) => page.evaluate(id => { const L = document.getElementById('hz-blist'), e = L.querySelector(`.hz-pl[data-id="${id}"]`); if (!e) return null; L.scrollTop = e.offsetTop - (L.clientHeight - e.offsetHeight)/2; const b = e.getBoundingClientRect(), l = L.getBoundingClientRect(); return { x:b.left + b.width/2, y:(Math.max(b.top, l.top) + Math.min(b.bottom, l.bottom))/2 }; }, id);
    const still = page => page.evaluate(() => [scrollY, document.getElementById('s-coach-sheet').scrollTop].join());
    const HOLD = 480;                                    // past CAREER_PICK_HOLD: a double tap's hold on what a tap brought up
    // (the owner, 25 Dec 2026) every player to every shirt a squad has room to try, three ways: shown on the pitch, then the list's row, then the
    // panel's button (nothing changing before it); or a drag, off the list or from shirt to shirt. A nation's 12, a club's 24
    const part = k => !process.env.PART || process.env.PART === k;
    if (part('moves')) for (const who of ['a club', 'a nation']) for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      for (const how of ['tap', 'touch', 'mouse']) {
        const o = await open(w, h, how !== 'mouse'), { page } = o, kind = `${who} at ${w}x${h}, ${how === 'tap' ? 'a finger’s taps' : how === 'touch' ? 'a finger’s drags' : 'the mouse’s drags'}`;
        if (who === 'a club') await clubUp(page);
        const snap = await page.evaluate(() => JSON.stringify(window.__tryline.coach.sheetSnap())), s0 = await cstate(page), wrong = [], early = []; let tried = 0, scrolled = 0;
        for (const id of s0.squad) for (let n = 0; n < 7; n++) {
          if ((s0.squad.indexOf(id) + n) % (who === 'a club' ? 7 : how === 'tap' ? 3 : 2)) continue;   // a share of the shirts each, every shirt tried
          await page.evaluate(snap => { const U = window.__tryline.coach; U.sheetRestore(JSON.parse(snap)); U.sheetDraw(); }, snap);
          const s = await cstate(page); if (s.xi[n] === id) continue;
          tried++; const y0 = await still(page), to = await centre(page, `#hz-pitch .hz-pl[data-n="${n + 1}"]`);
          if (how === 'tap') {
            await tapAt(o, to); const a = await row(page, id); if (!a) { wrong.push(`${id} not listed`); continue; }
            await tapAt(o, a); const mid = await cstate(page); if (mid.xi.join() !== s.xi.join() || mid.st.pick !== s.xi[n] || mid.st.cmp !== id) early.push(`${id}@${n + 1}`);
            await wait(HOLD); await tapAt(o, await centre(page, '#hz-go'));
          } else if (s.xi.includes(id)) await drag(o, await centre(page, `#hz-pitch .hz-pl[data-id="${id}"]`), to);
          else await drag(o, await row(page, id), to, { out:40 });
          await wait(25); const t = await cstate(page);
          if (await still(page) !== y0) scrolled++;
          if (t.xi[n] !== id || new Set(t.xi).size !== 7 || !t.xi.includes(t.c) || !t.xi.includes(t.k)) wrong.push(`${id}@${n + 1}`);
        }
        ok(tried > (who === 'a club' ? 20 : 20) && !wrong.length && !early.length && !scrolled, `${kind}: ${tried} times a player sent to a shirt, everyone in the squad and every shirt; ${how === 'tap' ? 'nothing changed before the button; ' : ''}the screen never scrolled${wrong.length ? '; wrong: ' + wrong.slice(0, 6).join(' ') : ''}${early.length ? '; too soon: ' + early.slice(0, 6).join(' ') : ''}${scrolled ? '; scrolled ' + scrolled : ''}`);
        if (how !== 'tap') {
          // a starter dragged onto a row in view brings on that very player, the list still while he is dragged; dropped between two of them, the best there is (the bench has no name over it since 27 Dec 2026)
          const put = () => page.evaluate(snap => { const U = window.__tryline.coach; U.sheetRestore(JSON.parse(snap)); U.sheetDraw(); }, snap); let hit = 0, moved = 0;
          for (let k = 0; k < 6; k++) {
            await put(); const s = await cstate(page), onto = s.list[(k*2) % s.list.length], b = await row(page, onto), off = s.xi[k];
            await drag(o, await centre(page, `#hz-pitch .hz-pl[data-id="${off}"]`), b, { hold:async () => { if ((await cstate(page)).list.join() !== s.list.join()) moved++; } }); await wait(25);
            const t = await cstate(page); if (t.xi[k] === onto && !t.xi.includes(off)) hit++;
          }
          await put(); const s = await cstate(page), off = s.xi[4]; await drag(o, await centre(page, `#hz-pitch .hz-pl[data-id="${off}"]`), await page.evaluate(() => { const L = document.getElementById('hz-blist').getBoundingClientRect(), r = [...document.querySelectorAll('#hz-blist .hz-pl')].map(e => e.getBoundingClientRect()).find(q => q.top >= L.top - 1 && q.bottom + 4 < L.bottom); return { x:r.left + r.width/2, y:r.bottom + 2 }; })); await wait(25); const t = await cstate(page);
          const best = await page.evaluate(([off, on]) => { const U = window.__tryline.coach, j = window.__tryline.club.jobOf(); return [U.rating(U.man(j, on), 5), Math.max(...U.bench(j, { xi:U.sheet(j).xi }).filter(m => !m.knock && m.id !== off).map(m => U.rating(m, 5)), U.rating(U.man(j, on), 5))]; }, [off, t.xi[4]]);
          ok(hit === 6 && !moved && !t.xi.includes(off) && best[0] === best[1] && !(await ghosts(page)), `${kind}: a starter dropped on a row brings on that player (${hit} of 6), the list still meanwhile; dropped on the bench between two of them, the best there is (${best.join(' of ')})`);
        }
        if (how === 'touch' && who === 'a club') {       // a finger up the list scrolls it, and picks nobody up
          await page.evaluate(() => { window.__tryline.coach.sheetDraw(); document.getElementById('hz-blist').scrollTop = 0; }); const s = await cstate(page), box = await page.evaluate(() => { const b = document.getElementById('hz-blist').getBoundingClientRect(); return { x:b.left + b.width/2, y0:b.bottom - 14, y1:b.top + 14 }; });
          await drag(o, { x:box.x, y:box.y0 }, { x:box.x, y:box.y1 }); await wait(120); const y = await page.evaluate(() => document.getElementById('hz-blist').scrollTop), t = await cstate(page);
          ok(y > 40 && t.st.pick === null && t.xi.join() === s.xi.join() && !(await ghosts(page)) && await still(page) === '0,0', `${kind}: a finger drawn up the list scrolls it (${Math.round(y)}px), and picks nobody up`);
        }
        ok(!o.errors.length, `${kind}: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
      // a controller: the ring reaches every player and every button; Up from each comes to the bar, and Right to Kick Off; one from the bottom of the
      // list shown, a shirt, Bring On under the ring; the keyboard the same; B and Escape a step at a time
      {
        const o = await open(w, h, false), { page } = o, kind = `${who} at ${w}x${h}`; if (who === 'a club') await clubUp(page);
        const r = await page.evaluate(async HOLD => { const X = window.__tryline, U = X.coach, J = () => X.club.jobOf(), L = document.getElementById('s-coach-sheet'), key = el => (el ? (el.dataset.id ? (el.closest('#hz-pitch') ? 'p' : 'b') + el.dataset.id : el.id || el.className.replace(' padfocus', '')) : ''), z = ms => new Promise(q => setTimeout(q, ms));
          const walk = () => { X.home.ring(null); X.navMove(0, 0, 0); const first = document.querySelector('.padfocus'), seen = new Set([key(first)]), q = [first]; while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { X.home.ring(el); const to = X.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(key(to))) { seen.add(key(to)); q.push(to); } } } return seen; };
          U.sheetDraw(); const all = walk(), j = J(), xi = U.sheet(j).xi.slice(), bench = U.bench(j).map(m => m.id), stuck = [], down = [];
          const missed = [...xi.map(id => 'p' + id), ...bench.map(id => 'b' + id), 'hz-how', 'hz-kick', 'btn mb-cog', 'hz-hm', 'hz-squad', 'hz-team', ...(X.club.mode ? ['hz-home', 'hz-fin'] : []), 'hz-auto'].filter(k => !all.has(k));
          for (const c of L.querySelectorAll('.hz-pl')) { let el = c; for (let i = 0; i < 24 && !el.closest('#hz-bar'); i++) { X.home.ring(el); const to = X.navMove(0, 0, -1); if (!to || to === el) break; el = to; } for (let i = 0; i < 12 && el.closest('#hz-bar') && el.id !== 'hz-kick'; i++) { X.home.ring(el); const to = X.navMove(0, 1, 0); if (!to || to === el) break; el = to; } if (el.id !== 'hz-kick') stuck.push(key(c)); }
          for (const id of ['hz-how', 'hz-kick']) { X.home.ring(document.getElementById(id)); const to = X.navMove(0, 0, 1); if (!to || !to.closest('.hz-pl, .hz-lead')) down.push(id); }
          const id = bench[bench.length - 1], A = () => X.navPress(0), at = () => key(document.querySelector('.padfocus')), step = (n, dx, dy = 0) => { X.home.ring(L.querySelector(`#hz-pitch .hz-pl[data-n="${n}"]`)); const to = X.navMove(0, dx, dy); return to && to.dataset.n; }, along = [step(1, 1), step(2, 1), step(3, -1), step(2, -1), step(5, 1), step(4, 1), step(7, -1), step(4, -1), step(2, 0, 1), step(4, 0, -1), step(5, 0, 1), step(6, 0, -1)].join();   // along each row of the pitch, though No. 5 stands a few pixels lower than No. 4 and No. 7 lower again (the review of 26 Dec 2026; the formation's shape, 30 Dec 2026), and down it: the scrum-half behind the hooker, the centre behind the fly-half
          X.home.ring(L.querySelector('#hz-pitch .hz-pl[data-n="6"]')); A(); const pick = U.sheetState().pick === xi[5], two = walk(), names = two.has('hz-who a') && two.has('hz-x') && two.has('hz-c') && two.has('hz-k');
          X.home.ring(L.querySelector(`#hz-blist .hz-pl[data-id="${id}"]`)); A(); const beside = U.sheetState().cmp === id, ring = at(); A(); const quick = U.sheet(J()).xi[5] === xi[5], tight = walk(), btn = ['hz-go', 'hz-x', 'hz-who a', 'hz-who b'].filter(k => !tight.has(k));
          await z(HOLD + 450); X.home.ring(document.getElementById('hz-go')); A(); const on = U.sheet(J()).xi[5] === id, after = at();
          await z(HOLD); X.home.ring(L.querySelector('#hz-pitch .hz-pl[data-n="2"]')); A(); X.home.ring(L.querySelectorAll('#hz-blist .hz-pl')[0]); A(); const b0 = U.sheetState(); X.navBack(0); const b1 = U.sheetState(); X.navBack(0); const b2 = U.sheetState();
          return { along, n:all.size, missed, stuck, down, pick, names, beside, ring, btn, quick, on, after:after === 'p' + id, back:b0.cmp != null && b1.cmp == null && b1.pick === b0.pick && b2.pick == null && !L.hidden }; }, HOLD);
        ok(r.along === '2,3,2,1,4,7,4,5,4,2,6,5', `${kind}: Right and Left along each row of the pitch, and Up and Down between them, miss nobody (${r.along})`);
        ok(!r.missed.length && !r.stuck.length && !r.down.length, `${kind}: a controller's ring reaches everyone and every button (${r.n}; missed: ${r.missed.join(', ') || 'none'}); Up from each comes to the bar and Right along it to Kick Off (short: ${r.stuck.join(' ') || 'none'}), Down from Watch and Kick Off to a player (${r.down.join(' ') || 'all'})`);
        ok(r.pick && r.names && r.beside && r.ring === 'hz-go' && !r.btn.length && r.quick && r.on && r.after, `${kind}: by controller, a starter shown (${r.pick}), the last on the list beside him with the ring on the button (${r.ring}), Captain and Goal Kicker in reach while he is alone, then both names, the button and × (missed: ${r.btn.join(', ') || 'none'}), a double A changing nothing (${r.quick}), then in (${r.on}) with the ring on the shirt (${r.after})`);
        ok(r.back, `${kind}: B back to the one, then the bench, the sheet still up`);
        await wait(HOLD); await page.evaluate(() => { window.__tryline.home.ring(null); window.__tryline.coach.sheetDraw(); document.querySelector('#hz-pitch .hz-pl[data-n="3"]').focus(); }); const k0 = await cstate(page); await page.keyboard.press('Enter'); await page.evaluate(() => document.querySelectorAll('#hz-blist .hz-pl')[1].focus()); const want = await page.evaluate(() => +document.activeElement.dataset.id); await page.keyboard.press('Enter');
        const f1 = await page.evaluate(() => document.activeElement.id), k1 = await cstate(page); await page.keyboard.press('Enter'); await wait(30); const k2 = await cstate(page), f2 = await page.evaluate(() => document.activeElement.dataset.n);
        ok(f1 === 'hz-go' && k1.xi.join() === k0.xi.join() && k2.xi[2] === want && f2 === '3', `${kind}: by keyboard, Enter on a shirt, on a row and on the button brings him in (${k2.xi[2] === want}), the focus on the button (${f1}) then the shirt (${f2})`);
        await page.evaluate(() => { const U = window.__tryline.coach; U.sheetDraw(); U.sheetTap(U.sheet(window.__tryline.club.jobOf()).xi[3]); U.sheetRow(U.sheetList().rows[0].m.id); }); const esc = []; for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await wait(60); esc.push(await page.evaluate(() => { const s = window.__tryline.coach.sheetState(); return [s.pick != null, s.cmp != null, !document.getElementById('s-coach-sheet').hidden].map(Number).join(''); })); }
        ok(esc.join() === '101,001,000', `${kind}: Escape back to the one, then the bench, then the hub (${esc.join()})`);
        ok(!o.errors.length, `${kind} by controller and keyboard: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
    }
    // a double tap: on a row the second changes nothing, on the button nobody is shown after it, on × the sheet stays; a photo is drawn for each
    if (part('taps')) for (const touch of [true, false]) for (const [w, h] of [[844, 390], [568, 320]]) {
      const o = await open(w, h, touch), { page } = o, kind = `${w}x${h}, ${touch ? 'a finger' : 'the mouse'}`; const twice = async p => { await tapAt(o, p); await wait(90); await tapAt(o, p); await wait(50); };
      const s = await cstate(page); await tapAt(o, await centre(page, cardSel(page, s.xi[4]))); await wait(HOLD); const id = (await cstate(page)).list[1]; await twice(await row(page, id)); const a = await cstate(page);
      await wait(HOLD); const face = await page.evaluate(() => { const c = [...document.querySelectorAll('#hz-panel canvas[data-face]')], in1 = c.filter(x => !x.hidden && x.getContext('2d').getImageData(56, 56, 1, 1).data[3] === 255); return [in1.length, c.length].join(); });
      await twice(await centre(page, '#hz-go')); const b = await cstate(page);
      ok(a.xi.join() === s.xi.join() && a.st.pick === s.xi[4] && a.st.cmp === id && b.xi[4] === id && b.st.pick === null && b.st.note && b.st.note.undo, `${kind}: a double tap on a row only puts him beside the man in the shirt; one on Bring On brings him in and shows nobody after`);
      ok(face.split(',')[0] === face.split(',')[1] && +face.split(',')[0] >= 11, `${kind}: every photo in the panel drawn (${face.replace(',', ' of ')})`);
      await wait(HOLD); await tapAt(o, await centre(page, cardSel(page, b.xi[0]))); await wait(HOLD); await twice(await centre(page, '#hz-x')); const c = await cstate(page); ok(c.st.pick === null && await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden), `${kind}: a double tap on × puts him away and shows nobody from the list come up under it`);
      // the review of the joined work, 25 Dec 2026: a double tap on a player on the pitch showed him and put him away again, one on Undo began choosing a
      // captain or a kicker (it may make nobody one now); the tap after one still counts at once on the player beside him; and the bench opened where it was last scrolled to
      { await page.evaluate(() => window.__tryline.coach.sheetDraw()); await wait(HOLD); const s1 = await cstate(page), lead = () => page.evaluate(() => { const e = document.querySelector('.hz-lead'); return e ? e.id : ''; });
        await twice(await centre(page, cardSel(page, s1.xi[1]))); const d = (await cstate(page)).st.pick; await tapAt(o, await centre(page, cardSel(page, s1.xi[2]))); await wait(40); await tapAt(o, await centre(page, cardSel(page, s1.xi[4]))); await wait(40); const e = (await cstate(page)).st.pick;
        await page.evaluate(([a, b]) => { const U = window.__tryline.coach; U.sheetDraw(); U.sheetTap(a); U.sheetRow(b); U.sheetGo(); }, [s1.xi[1], s1.list[0]]); await wait(HOLD); await twice(await centre(page, '#hz-undo')); const u = await cstate(page), l = await lead();
        ok(d === s1.xi[1] && e === s1.xi[4] && u.xi.join() === s1.xi.join() && u.c === s1.c && u.k === s1.k && u.st.pick === null && !l, `${kind}: a double tap on a player on the pitch leaves him shown, the next player tapped is shown at once; one on Undo puts the seven back and makes no leader${l ? ' (' + l + ')' : ''}`);
        const y = await page.evaluate(async HOLD => { const U = window.__tryline.coach, L = document.getElementById('hz-blist'), z = ms => new Promise(r => setTimeout(r, ms)); L.scrollTop = 90; const was = L.scrollTop || L.scrollHeight <= L.clientHeight + 1; document.getElementById('hz-back').click(); await z(HOLD); U.sheetOpen(); await z(60); const top = L.scrollTop;
          const id = U.sheet(window.__tryline.club.jobOf()).xi[1]; U.sheetTap(id); L.scrollTop = 90; U.manOpen(id, { to:'sheet', pick:id }); await z(HOLD); document.getElementById('hn-back').click(); await z(60); return [was, top, L.scrollTop, U.sheetState().pick === id, U.sheetState().note]; }, HOLD);
        ok(y[0] && y[1] === 0 && y[2] === 90 && y[3] && !y[4], `${kind}: Pick Team opens the bench at its top (${y[1]}, left at ${y[0] === true ? 'its top, all of it in view' : y[0]}); a player's own sheet and Back keeps the list's place (${y[2]}) and brings back no note put away`); }   // a nation's bench of five fits, since 29 Dec 2026 at 568 wide too: a club's, which never does, below
      // the controller's ring and the keyboard's focus never lost as the panel changes under them (the same review: gone after Undo, ×, the captain's
      // button and any bench row past the seventh)
      if (!touch) for (const how of ['ring', 'keys']) { await page.evaluate(() => window.__tryline.coach.sheetDraw()); const lost = [], where = () => page.evaluate(how => { const e = how === 'ring' ? document.querySelector('.padfocus') : document.activeElement; return e && document.getElementById('s-coach-sheet').contains(e) && e.offsetParent ? e.id || (+e.dataset.n ? 'shirt' : 'row') : ''; }, how);
        const press = async (sel, i, want) => { await wait(HOLD); await page.evaluate(([how, sel, i]) => { const e = document.querySelectorAll(sel)[i], X = window.__tryline; if (how === 'ring') X.home.ring(e); else e.focus(); }, [how, sel, i]); if (how === 'ring') await page.evaluate(() => window.__tryline.navPress(0)); else await page.keyboard.press('Enter'); await wait(60); const w = await where(); if (w !== want) lost.push(`${sel} ${i}: ${w || 'gone'}`); };
        const list = '#hz-blist .hz-pl', pitch = '#hz-pitch .hz-pl'; await clubUp(page); await press(list, 14, 'row'); await press('#hz-x', 0, 'row'); await press(pitch, 1, 'shirt'); await press(list, 3, 'hz-go'); await press('#hz-x', 0, 'hz-x'); await press(list, 3, 'hz-go'); await press('#hz-go', 0, 'shirt'); const off = await page.evaluate(() => { const L = document.getElementById('hz-blist').getBoundingClientRect(), e = document.querySelector('#hz-blist .flash').getBoundingClientRect(); return e.top >= L.top - 1 && e.top < L.bottom; });
        await press('#hz-undo', 0, 'shirt'); await press(pitch, 2, 'shirt'); await press('#hz-c', 0, 'hz-c'); await press(pitch, 3, 'shirt'); await press('#hz-k', 0, 'hz-k'); await press('#hz-auto', 0, 'hz-auto');
        ok(!lost.length && off, `${kind}: ${how === 'ring' ? 'a controller’s ring' : 'the keyboard’s focus'} kept through a player shown, put away, brought on, Undo and the leaders; whoever came off in view on the bench${lost.length ? ': ' + lost.join('; ') : ''}`); }
      { await clubUp(page); const y = await page.evaluate(async HOLD => { const U = window.__tryline.coach, L = document.getElementById('hz-blist'), z = ms => new Promise(r => setTimeout(r, ms)); U.sheetDraw(); L.scrollTop = 90; const was = L.scrollTop; document.getElementById('hz-back').click(); await z(HOLD); const away = document.getElementById('s-coach-sheet').hidden; U.sheetOpen(); await z(60); return [was, away, L.scrollTop]; }, HOLD);
        ok(y.join() === '90,true,0', `${kind}: a club's bench, left scrolled down, is at its top as Pick Team opens it again (${y})`); }
      ok(!o.errors.length, `${kind}, double taps: no page errors (${o.errors.join('; ')})`); await o.ctx.close();
    }
    // the sheet on one screen in every state, every word whole, nothing of the panel under 11px but the skills' names (10), targets 44px, one
    // main button; five languages, at a club and for a women's nation
    if (part('fit')) for (const [union, word] of [['ENG', 'Bench'], ['FRA', 'Banc'], ['ESP', 'Banquillo'], ['ITA', 'Panchina'], ['JPN', 'ベンチ']].filter(x => (process.env.LANGS ? process.env.LANGS.includes(x[0]) : langs([x]).length))) for (const [w, h] of union === 'ENG' || union === 'FRA' ? [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]] : [[844, 390], [667, 375], [568, 320]]) for (const who of ['a club', 'a nation']) {
      const o = await open(w, h, true, union), { page } = o;
      if (who === 'a club') await clubUp(page, { long:true, games:3 }); else await page.evaluate(async () => { const U = window.__tryline.coach; U.end(); U.start({ nat:'FRA', cat:'women', seed:7 }); U.announce(); U.sim(); U.sim(); U.sheetOpen(); await new Promise(z => setTimeout(z, 500)); });
      const bad = [];
      const at = async tag => { await wait(40); const c = await cut()(page), a = await page.evaluate(() => { const s = document.getElementById('s-coach-sheet'), r = e => e.getBoundingClientRect(), on = e => e.offsetParent && r(e).width > 0, L = document.getElementById('hz-blist'), P = r(document.getElementById('hz-panel')), hit = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5, bad = [];
          if (s.scrollHeight > s.clientHeight + 1 || scrollY) bad.push('scrolls'); for (const e of s.querySelectorAll('#hz-pitch, #hz-pitch .hz-pl, #hz-bar button, #hz-panel, #hz-tray > *, .hz-lead, #hz-form, .tc-dot, #hz-tac, #hz-tac > *')) if (on(e) && (r(e).bottom > innerHeight + 0.5 || r(e).right > innerWidth + 0.5 || r(e).top < -0.5 || r(e).left < -0.5)) bad.push('off: ' + (e.id || e.className));
          for (const e of s.querySelectorAll('#hz-tray > *')) if (r(e).right > P.right - 4 || r(e).bottom > P.bottom) bad.push('out of the panel: ' + e.className); if (on(L) && L.clientHeight < 46) bad.push('list ' + L.clientHeight);
          const T = document.getElementById('hz-tac'), rows = [...T.children].filter(on); rows.forEach((e, i) => { if (r(e).bottom > r(T).bottom - 4 || (i && r(e).top < r(rows[i - 1]).bottom - 0.5)) bad.push('the tactics run out of their panel or into each other: ' + e.textContent.slice(0, 20)); });
          for (const e of s.querySelectorAll('#hz-panel button, #hz-bar button, #hz-tac button, #hz-pitch .hz-pl, .hz-lead, .hz-undo')) if (on(e) && (r(e).height < 43.5 || r(e).width < 43.5)) bad.push(`${e.id || e.className} ${Math.round(r(e).width)}x${Math.round(r(e).height)}`);
          for (const e of s.querySelectorAll('#hz-panel *, #hz-tac *, #hz-bar *')) if (on(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < (e.closest('.hz-st .k') ? 10 : 11) && e.closest('.hz-st i, .hk-pot') == null) bad.push(`${e.textContent.trim()} ${getComputedStyle(e).fontSize}`);
          for (const st of s.querySelectorAll('#hz-tray .hz-st')) if (on(st) && hit(r(st.querySelector('.k')), r(st.querySelector('.v')))) bad.push('on its number: ' + st.textContent); const yellow = [...s.querySelectorAll('.btn.primary')].filter(on).length, why = document.querySelector('#hz-tray .hz-do .hz-at'), cannot = !!why && on(why) && !on(document.getElementById('hz-acts')); if (yellow !== (cannot ? 0 : 1)) bad.push(yellow + ' main buttons');   // two side by side who cannot swap, on a short phone: why, and nothing to press but ×
          for (const c of s.querySelectorAll('#hz-pitch:not(.picking) .hz-pl.oop')) { const q = k => c.querySelector(k), b = r(q('.hz-foot')), w = q('.hz-oo'); if (!on(c)) continue; if (b.left < r(c).left || b.right > r(c).right || b.bottom > r(c).bottom || r(q('.hz-nm')).bottom > b.top + 1) bad.push('the Out of Position band over its card: ' + c.textContent.trim().slice(0, 20)); if (!on(w) || parseFloat(getComputedStyle(w).fontSize) < 11 || w.scrollWidth > w.clientWidth + 1 || r(w).right > b.right - 2 || r(w).left < r(q('.hz-ps')).right || !on(q('.hz-ps')) || (document.documentElement.lang === 'en' && !/^Out( of Position)?$/.test(w.textContent))) bad.push('Out of Position not whole: ' + q('.hz-foot').textContent); }
          // each card's foot: its shirt and its position, whole, at 11px or more, under the name and everything else on the card, with nothing over it; and the seven as they stand in Formation (by where each is put: the one shown is lifted a little): the front row, the scrum-half behind the hooker, the fly-half to his left and a little deeper, the winger out to the right and deeper again, the centre behind the fly-half
          const men = [...s.querySelectorAll('#hz-pitch .hz-pl')].filter(on); if (men.length) { const at = Object.fromEntries(men.map(c => [c.dataset.n, { left:c.offsetLeft, right:c.offsetLeft + c.offsetWidth, top:c.offsetTop, bottom:c.offsetTop + c.offsetHeight, width:c.offsetWidth }])), mid = n => at[n].left + at[n].width/2, level = (a, b) => Math.abs(at[a].top - at[b].top) < 1, under = (a, b) => at[a].top >= at[b].bottom, behind = (a, b) => under(a, b) && Math.abs(mid(a) - mid(b)) < 1, right = (a, b) => at[a].left >= at[b].right;
            for (const c of men) { const p = c.querySelector('.hz-ps'), f = c.querySelector('.hz-foot'), b = r(c), q = r(p), t = document.createRange(); t.selectNodeContents(p); const x = t.getBoundingClientRect(), n = +c.dataset.n, name = p.lastChild.data.trim(), en = ['Loosehead', 'Hooker', 'Tighthead', 'Scrum-half', 'Fly-half', 'Centre', 'Winger'][n - 1];
              if (!on(p) || p.querySelector('b').textContent !== String(n) || (!name && !(document.documentElement.lang !== 'en' && c.matches('.oop'))) || !c.getAttribute('aria-label').includes(name) || (document.documentElement.lang === 'en' && name !== en)) bad.push(`No. ${n}'s foot says "${p.textContent}"`); if (parseFloat(getComputedStyle(p).fontSize) < 11 || p.scrollWidth > p.clientWidth + 1 || x.right > q.right + 1 || x.left < b.left + 2 || x.right > b.right - 2 || q.bottom > b.bottom + 0.5) bad.push(`No. ${n}'s position not whole: ${p.textContent} ${getComputedStyle(p).fontSize}`);
              for (const e of c.querySelectorAll('.sq-face, .cr-shirt, .hz-tags > *, .hz-rt, .hz-nm, .hz-fit, .hz-badge, .hz-armb, .hz-oo')) if (on(e) && getComputedStyle(e).visibility !== 'hidden' && hit(r(e), { left:x.left, right:x.right, top:Math.max(x.top, r(f).top) + 1, bottom:x.bottom - 1 })) bad.push(`No. ${n}'s position under ${e.className.baseVal || e.className}`); }
            if (men.length !== 7 || !level(1, 2) || !level(2, 3) || !right(2, 1) || !right(3, 2) || !behind(4, 2) || !behind(5, 1) || !behind(7, 3) || !(at[4].top < at[5].top && at[5].top < at[7].top) || !behind(6, 5)) bad.push('not in the formation\'s order: ' + men.map(c => `${c.dataset.n} ${c.offsetLeft},${c.offsetTop}`).join(' '));
            window.__stood = Object.fromEntries(men.map(c => [c.dataset.n, [mid(c.dataset.n), at[c.dataset.n].top]])); }
          const cards = [...s.querySelectorAll('#hz-pitch .hz-pl, #hz-note > *')].filter(on); cards.forEach((a, i) => cards.slice(i + 1).forEach(b => { if (hit(r(a), r(b))) bad.push('one on another: ' + a.textContent.trim().slice(0, 12) + ' / ' + b.textContent.trim().slice(0, 12)); }));
          return [...new Set(bad)]; }); if (a.length || c.length) bad.push(`${tag}: ${[...a, ...c].join('; ')}`); };
      await at('the bench'); const name = await page.evaluate(() => (document.getElementById('hz-bname').offsetParent ? 'a name over the bench: ' : '') + document.getElementById('hz-bench').getAttribute('aria-label')), J = () => page.evaluate(() => window.__tryline.coach.sheetDraw());
      const seven = (await cstate(page)).xi;
      for (const n of [0, 3, 4, 6]) { await page.evaluate(id => window.__tryline.coach.sheetTap(id), seven[n]); await at(`No. ${n + 1}`); await page.evaluate(() => { const U = window.__tryline.coach; U.sheetRow(U.sheetList().rows[1].m.id); }); await at(`No. ${n + 1} and one of the bench`); await page.evaluate(() => { const U = window.__tryline.coach; U.sheetRow(U.sheetList().rows.filter(r => r.k === 'swap')[3].m.id); }); await at(`No. ${n + 1} and a swap`); }
      await J(); for (const k of [0, 3]) { await page.evaluate(k => { const U = window.__tryline.coach; U.sheetDraw(); U.sheetTap(U.bench(window.__tryline.club.jobOf())[k].id); }, k); await at('a bench player'); }
      await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.jobOf(); U.sheetDraw(); const s = U.sheet(j); U.swapMen(s.xi[3], s.xi[0]); U.sheetDraw(); U.sheetTap(U.sheet(j).xi[0]); }); await at('one out of position');
      await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.jobOf(); U.bench(j)[2].knock = true; U.bench(j)[1].fit = 1; U.sheetDraw(); U.sheetTap(U.sheet(j).xi[2]); U.sheetRow(U.bench(j)[2].id); }); await at('one with a knock');
      // out of position as cover, both fly-halves knocked, and on Juniors, a shirt and a form arrow in place of the photo: the words whole on the smallest card too (the review, 26 Dec 2026)
      await page.evaluate(() => { const X = window.__tryline, U = X.coach, j = X.club.jobOf(); window.__was = [U.sheetSnap(), j.pool.filter(m => m.pos === 5 && !m.knock)]; for (const m of window.__was[1]) m.knock = true; j.sheet = null; U.sheetDraw(); }); await at('cover');
      const covers = await page.evaluate(() => [...document.querySelectorAll('#hz-pitch .oop')].filter(e => /, Cover/.test(e.getAttribute('aria-label') || '')).length);
      await page.evaluate(() => { const X = window.__tryline, U = X.coach, j = X.club.jobOf(), st = X.debug.settings(); for (const m of window.__was[1]) m.knock = false; U.sheetRestore(window.__was[0]); window.__diff = st.diff; st.diff = 0; const s = U.sheet(j); U.swapMen(s.xi[0], s.xi[5]); for (const id of U.sheet(j).xi) { const m = U.man(j, id); m.form = m.form || 1; } U.sheetDraw(); }); await at('Juniors');
      const shirts = await page.evaluate(() => { const X = window.__tryline, n = document.querySelectorAll('#hz-pitch .oop .cr-shirt').length; X.debug.settings().diff = window.__diff; X.coach.sheetRestore(window.__was[0]); X.coach.sheetDraw(); return n; });
      if (covers < 1 || shirts < 2) bad.push(`the two cases not on the page (${covers} cover, ${shirts} in shirts)`);
      await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.jobOf(); U.sheetDraw(); U.sheetTap(U.sheet(j).xi[5]); U.sheetRow(U.bench(j)[0].id); U.sheetGo(); }); await at('brought on');
      for (const k of ['c', 'k']) { const up = await page.evaluate(k => { const U = window.__tryline.coach, s = U.sheet(window.__tryline.club.jobOf()); U.sheetDraw(); U.sheetTap(s.xi.find(id => id !== s.c && id !== s.k)); return U.sheetLead(k) && ['hz-c', 'hz-k'].every(id => { const b = document.getElementById(id); return b && b.offsetParent && b.getAttribute('aria-pressed') === String(id === 'hz-' + k); }); }, k); if (!up) bad.push('the leaders not up, or not pressed: ' + k); await at(k === 'c' ? 'the captain' : 'the kicker'); }
      // Formation: four sets of tactics, the shirts and the three rows whole, and what the assistant says under them (a fixture that has it)
      await page.evaluate(() => { const U = window.__tryline.coach, C = window.__tryline.club; for (let i = 0; i < 6 && !U.tacTip(C.jobOf()); i++) U.sim(); U.sheetOpen(); U.sheetView('formation'); }); let tip = '';
      for (const c of [['neutral', 'centre', 'pass'], ['attack', 'left', 'pass'], ['attack', 'flanks', 'kick'], ['defence', 'right', 'run']]) { tip = await page.evaluate(c => { ['shape', 'push', 'style'].forEach((k, i) => document.querySelector(`#hz-tac [data-tac="${k}"][data-v="${c[i]}"]`).click()); return document.querySelector('#hz-tac .tc-tip').textContent; }, c); await wait(260); await at('Formation, ' + c.join(' '));
        if (c.join() === 'neutral,centre,pass') { const off = await page.evaluate(() => { const S = window.__stood, D = [...document.querySelectorAll('#hz-form .tc-dot')].map(d => [parseFloat(d.style.left), parseFloat(d.style.top)]), out = []; if (!S || D.length !== 7) return ['nothing to compare']; for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) for (const [i, far, way] of [[0, 25, 'right of'], [1, 9, 'deeper than']]) if (D[a - 1][i] - D[b - 1][i] >= far && S[a][i] <= S[b][i] + 1) out.push(`${a} not ${way} ${b}`); return out; }); if (off.length) bad.push('the team does not stand as Formation has it: ' + off.join(', ')); } }   // whoever is well to the right of another there, or well behind him, is so on the team page
      // the card of Play, Watch and Instant, the cog's, and Tactics' three pages: each on the screen, whole, 11px or more, every button 44px
      for (const [press, id, n] of [['#hz-how', 'm-how', 3], ['#hz-bar [data-mn-menu]', 'm-menu', 3], ['#hz-team', 'm-pages', 3]]) { await wait(HOLD); const w = await page.evaluate(([press, id, n]) => { document.querySelector(press).click(); const M = document.getElementById(id), B = [...M.querySelectorAll('button')].filter(b => b.offsetParent), out = M.hidden || B.length !== n ? [`${id} ${M.hidden ? 'not up' : B.length + ' buttons'}`] : []; for (const b of B) { const r = b.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5 || r.top < 0 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || b.scrollWidth > b.clientWidth + 1 || parseFloat(getComputedStyle(b).fontSize) < 11) out.push(`${id}: ${b.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`); } return out; }, [press, id, n]); bad.push(...w); await wait(HOLD); await page.evaluate(id => document.querySelector(`#${id} [data-back]`).click(), id); }
      const does = await page.evaluate(() => document.querySelector('#hz-tac .tc-does').textContent); if (union === 'ENG' && does !== 'Fewer knock-ons, fewer line breaks.') bad.push(`nothing said of the choice made ("${does}")`);
      { const w = await page.evaluate(async () => { const U = window.__tryline.coach, q = c => document.querySelector('#hz-tac ' + c).textContent; U.sheetLayer('play'); const p = [q('.tc-tip'), q('.tc-does')]; U.sheetLayer('watch'); return [...p, q('.tc-tip')]; }); if (union === 'ENG' && (w[0] !== w[2] || w[1] !== 'Runners closer in. Fewer knock-ons.' || !/side is weak/.test(w[2]))) bad.push('on Play it says ' + w.join(' / ')); await page.evaluate(() => window.__tryline.coach.sheetLayer('play')); await at('Formation, on Play'); await page.evaluate(() => window.__tryline.coach.sheetLayer('watch')); }
      if (union === 'ENG' && !/^Their (left|right) side is weak\. Push (right|left)\.$/.test(tip)) bad.push(`no word from the assistant ("${tip}")`);
      ok(!bad.length && name === word, `${union} ${w}x${h}, ${who}: in every state on one screen, only the list scrolling, every word whole, every target 44px, one main button ("${name}")${bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''}`);
      ok(!o.errors.length, `${union} ${w}x${h}, ${who}: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // the review of 23 Dec 2026, at a club and for a nation alike
    // Tactics' three pages and the tactics (the owner, 26 Dec 2026; in the list under the bar's Tactics since 29 Dec 2026), by a finger and by the mouse: Formation in the pitch's place and the
    // tactics in the bench's, whoever was shown put away; each choice pressed is the job's, saved, one a row; a tap on the pitch, a picture, changes
    // nothing; a double tap on it in the list changes the view once and presses nothing under it; the page opens on Players whatever it was left on.
    // The knobs (he chose them the same morning): each goes with the finger, picks the stop nearest it on the way and sits on it when let go, also
    // after a slide too short to leave the button it began on; Both Flanks has a knob at each end
    if (part('taps')) for (const touch of [true, false]) for (const [w, h] of [[844, 390], [568, 320]]) {
      const o = await open(w, h, touch), { page } = o, kind = `${touch ? 'a finger' : 'the mouse'} at ${w}x${h}`; await clubUp(page);
      const on = () => page.evaluate(() => { const U = window.__tryline.coach, vis = id => !!document.getElementById(id).offsetParent; return { view:U.viewNow(), pitch:vis('hz-pitch'), bench:vis('hz-panel'), form:vis('hz-form'), tac:vis('hz-tac'), pick:U.sheetState().pick, t:U.tac(window.__tryline.club.jobOf()), down:[...document.querySelectorAll('#hz-tac [aria-pressed="true"]')].map(b => b.dataset.v).join(), dots:document.querySelectorAll('.tc-dot').length }; });
      const s = await cstate(page); await wait(HOLD); await tapAt(o, await centre(page, cardSel(page, s.xi[1]))); await wait(HOLD); const a = await on(); await tapAt(o, await centre(page, '#hz-team')); await wait(HOLD); const tog = await centre(page, '#mn-list [data-page="formation"]'); await tapAt(o, tog); await wait(40); await tapAt(o, tog); await wait(80); const b = await on();
      ok(a.view === 'players' && a.pitch && a.bench && !a.form && a.pick === s.xi[1] && b.view === 'formation' && !b.pitch && !b.bench && b.form && b.tac && b.pick === null && b.dots === 7 && b.down === 'neutral,centre,pass', `${kind}: Formation shows the seven lined up and the tactics (${b.down}), whoever was shown put away; a double tap on it is one`);
      await wait(HOLD);   // the list was a card: the double tap's second is held on the page under it, and quick taps straight after it with it (careerTapEarly)
      const did = []; for (const [k, v] of [['shape', 'attack'], ['style', 'run'], ['push', 'flanks'], ['shape', 'defence'], ['style', 'kick']]) { await wait(60); await tapAt(o, await centre(page, `#hz-tac [data-tac="${k}"][data-v="${v}"]`)); await wait(40); const n = await on(); did.push(n.t[k] === v && n.down === [n.t.shape, n.t.push, n.t.style].join()); }
      ok(did.every(Boolean), `${kind}: each choice pressed is the job's, one a row (${did.join(' ')})`);
      const F = await page.evaluate(() => { const r = document.getElementById('hz-form').getBoundingClientRect(); return { l:r.left, w:r.width, y:r.top + r.height*0.9 }; }), sides = [];
      for (const x of [0.1, 0.9, 0.5]) { await wait(60); await tapAt(o, { x:F.l + F.w*x, y:F.y }); await wait(40); sides.push((await on()).t.push); }
      ok(sides.join() === 'flanks,flanks,flanks', `${kind}: a tap on the picture of the seven changes nothing (${sides.join(' ')})`);
      const line = k => page.evaluate(k => { const e = document.querySelector(`#hz-tac [data-tac="${k}"]`).closest('.tc-line'), r = e.getBoundingClientRect(), n = e.querySelector('.tc-knob').getBoundingClientRect(); return { x:r.left + 12, w:r.width - 24, y:r.top + 13, at:(n.left + n.width/2 - r.left - 12)/(r.width - 24)*2, two:!!e.querySelector('.tc-knob.two').offsetWidth }; }, k);
      const go = (type, x, y) => (touch ? o.cdp.send('Input.dispatchTouchEvent', { type:{ down:'touchStart', move:'touchMove', up:'touchEnd' }[type], touchPoints:type === 'up' ? [] : [{ x, y, id:1 }] }) : type === 'move' ? page.mouse.move(x, y) : type === 'down' ? page.mouse.move(x, y).then(() => page.mouse.down()) : page.mouse.up());
      const slide = async (x0, x1, y, mid) => { await go('down', x0, y); for (let i = 1; i <= 6; i++) await go('move', x0 + (x1 - x0)*i/6, y); await wait(30); const v = mid ? await mid() : null; await go('up'); await wait(260); return v; };
      { const got = [], f0 = await line('push'), near = (a, b) => Math.abs(a - b) < 0.06;
        for (const [k, a, z, want] of [['shape', 0, 1.7, 'attack'], ['style', 0, 0.8, 'pass'], ['push', 2, 0.4, 'left'], ['shape', 2, 0.9, 'neutral']]) { await wait(60); const L = await line(k), held = await slide(L.x + L.w*a/2, L.x + L.w*z/2, L.y, async () => [(await line(k)).at, (await on()).t[k]]), end = await line(k), n = await on();
          got.push(near(held[0], z) && held[1] === want && n.t[k] === want && !end.two && near(end.at, { defence:0, neutral:1, attack:2, left:0, centre:1, right:2, kick:0, pass:1, run:2 }[want]) && n.down === [n.t.shape, n.t.push, n.t.style].join()); }
        ok(f0.two && got.every(Boolean), `${kind}: a knob goes with it, picks the stop nearest it and sits there when let go, Both Flanks' two knobs become one (${got.join(' ')})`); }
      { const L = await line('shape'), third = (L.w + 24)/3, x = L.x - 12 + third - 4; await slide(L.x + L.w/2, L.x, L.y); const a = (await on()).t.shape; await slide(x - 9, x, L.y); const b = (await on()).t.shape, c = await line('shape');   // nearer the middle than the end, on Defence's own button from first to last
        ok(a === 'defence' && b === 'neutral' && Math.abs(c.at - 1) < 0.06, `${kind}: a slide too short to leave the button it began on stays where the knob was let go (${a} ${b})`);
        // the way in is a button and a card now (29 Dec 2026), nothing to slide: a press drawn off it on to Kick Off is neither, and changes nothing
        const B = await page.evaluate(() => ['hz-how', 'hz-kick'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })); await slide(B[0][0], B[1][0], B[0][1]); const w = await page.evaluate(() => { const j = window.__tryline.club.jobOf(); return [j.layer || 'watch', !!j.live, document.getElementById('m-how').hidden, !document.getElementById('s-coach-sheet').hidden]; });
        ok(w.join() === 'watch,false,true,true', `${kind}: a press drawn from Watch on to Kick Off brings up no card and kicks nothing off (${w})`); }
      if (!touch) { const got = await page.evaluate(async () => { const X = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), id = () => { const e = document.querySelector('.padfocus'); return e ? (e.matches('[data-mn-menu]') ? 'hz-menu' : e.id || (e.dataset.tac ? e.dataset.tac + ' ' + e.dataset.v : e.className)) : ''; }, seen = new Set(), todo = ['hz-kick'], find = k => (k === 'hz-menu' ? document.querySelector('#hz-bar [data-mn-menu]') : k.includes(' ') ? document.querySelector(`#hz-tac [data-tac="${k.split(' ')[0]}"][data-v="${k.split(' ')[1]}"]`) : document.getElementById(k));
          while (todo.length) { const k = todo.pop(); if (seen.has(k)) continue; seen.add(k); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { X.home.ring(find(k)); X.navMove(0, dx, dy); const n = id(); if (/^(shape|push|style|hz-(kick|how|menu|hm|home|squad|team|fin|auto))/.test(n)) todo.push(n); } }
          X.home.ring(find('push right')); X.navMove(0, 1, 0); const next = id(); X.navPress(0); await z(60); const t = X.coach.tac(X.club.jobOf()).push; return { seen:[...seen], next, t }; });
        ok(['shape defence', 'shape neutral', 'shape attack', 'push left', 'push centre', 'push right', 'push flanks', 'style kick', 'style pass', 'style run', 'hz-how', 'hz-kick', 'hz-auto', 'hz-menu', 'hz-hm', 'hz-home', 'hz-squad', 'hz-team', 'hz-fin'].every(k => got.seen.includes(k)) && got.next === 'push flanks' && got.t === 'flanks', `${kind}: a controller reaches every stop, the bar, its cog, Pick For Me and Watch from Kick Off, and picks Both Flanks (${got.seen.length} places; ${got.next}, ${got.t})`);
        await page.evaluate(() => { const X = window.__tryline; X.coach.tacSet(X.club.jobOf(), 'push', 'centre'); X.home.ring(null); X.coach.sheetDraw(); X.coach.sheetView('formation'); }); await wait(HOLD); }
      { const both = [], tap = async () => { await wait(330); await tapAt(o, await centre(page, '#hz-tac [data-v="flanks"]')); await wait(220); const n = await on(), L = await line('push'); both.push(`${n.t.push} ${L.two ? 'two' : 'one'} ${await page.evaluate(() => document.querySelector('#hz-tac [data-v="flanks"]').getAttribute('aria-pressed'))}`); }; await tap(); await tap(); ok(both.join() === 'flanks two true,centre one false', `${kind}: Both Flanks, and pressed again back in the middle (${both.join(', ')})`); }
      for (const [k, v] of [['shape', 'defence'], ['style', 'kick']]) { await wait(60); await tapAt(o, await centre(page, `#hz-tac [data-tac="${k}"][data-v="${v}"]`)); }
      const kept = await page.evaluate(() => { const j = window.__tryline.club.jobOf(), U = window.__tryline.coach, back = JSON.parse(localStorage.getItem('tryline.v1')); U.sheetOpen(); return { saved:JSON.stringify(back).includes('"tac":{"shape":"defence","push":"centre","style":"kick"}'), view:U.viewNow(), t:U.tac(j) }; });
      ok(kept.saved && kept.view === 'players' && kept.t.shape === 'defence' && kept.t.style === 'kick', `${kind}: saved with the job, and the page opens on Players again`);
      ok(!o.errors.length, `${kind}, Formation: no page errors (${o.errors.join('; ')})`); await o.ctx.close();
    }
    if (part('rest')) for (const who of ['a club', 'a nation']) {
      const at = async (w, h, touch, union) => { const o = await open(w, h, touch, union); if (who === 'a club') await clubUp(o.page, { games:union ? 2 : 0 }); return o; };
      const now = page => page.evaluate(() => { const X = window.__tryline, U = X.coach, s = U.sheet(X.club.jobOf()); return { xi:s.xi.slice(), st:U.sheetState(), list:[...document.querySelectorAll('#hz-blist .hz-pl')].map(e => +e.dataset.id), ghosts:document.querySelectorAll('.hz-ghost').length, up:!document.getElementById('s-coach-sheet').hidden }; });
      // a second finger while one drags: its touch, its move and its lift do nothing, wherever it is; the first finger's lift still swaps
      {
        const o = await at(844, 390, true), { page } = o, T2 = (type, ...p) => o.cdp.send('Input.dispatchTouchEvent', { type, touchPoints:p }), bad = [];   // a touchMove without a finger lifts it
        const s = await now(page), id = s.list[1], to = s.xi[3], far = s.xi[6], g = await grass(page);   // the row pulled across to the pitch: sideways, so the list keeps still
        for (const [name, p] of [['the grass', g], ['another shirt', await centre(page, cardSel(page, far))], ['a bench card', await centre(page, cardSel(page, s.list[3]))]]) {
          await page.evaluate(() => { const X = window.__tryline, U = X.coach; U.sheetCancel(); if (U.sheetState().note && U.sheetState().note.undo) U.sheetUndo(); });
          const a = { ...await row(page, id), id:1 }, b = { ...await centre(page, cardSel(page, to)), id:1 }, q = { ...p, id:2 };
          await T2('touchStart', a); for (let j = 1; j <= 4; j++) await T2('touchMove', { x:a.x + (b.x - a.x)*j/4, y:a.y + (b.y - a.y)*j/4, id:1 });
          await T2('touchStart', b, q); await T2('touchMove', b, { ...q, x:q.x + 14 }); await wait(30);
          const m1 = await now(page); await T2('touchMove', b); await wait(60); const m2 = await now(page);
          await T2('touchEnd'); await wait(60); const e = await now(page);
          if (m1.st.cmp !== to || m1.xi.join() !== s.xi.join() || m2.xi.join() !== s.xi.join() || !m2.st.drag || m2.st.cmp !== to || m2.ghosts !== 1) bad.push(`${name}: the second finger counted (${m1.st.cmp}/${m2.st.cmp} for ${to}, ${m2.st.note ? m2.st.note.text : 'no note'})`);
          if (e.xi[3] !== id || e.xi.filter((x, i) => x !== s.xi[i]).length !== 1 || e.ghosts || e.st.drag) bad.push(`${name}: the first finger's own swap (${e.xi.join()})`);
        }
        ok(!bad.length, `${who}: a second finger touching, moving and lifting while one drags does nothing (on the grass, another shirt, a bench card); the drag's own lift swaps${bad.length ? ': ' + bad.join('; ') : ''}`);
        // and a finger only resting, no drag begun: a second one's move does not lift the player under the first; the next tap is as ever
        const s1 = await now(page), a = { ...await centre(page, cardSel(page, s1.xi[1])), id:1 }, q = { ...g, id:2 };
        await T2('touchStart', a); await T2('touchStart', a, q); await T2('touchMove', a, { ...q, x:q.x - 60, y:q.y - 20 }); const r1 = await now(page); await T2('touchMove', a); await T2('touchEnd'); await wait(60); const r2 = await now(page);
        await page.evaluate(() => window.__tryline.coach.sheetCancel()); await tapAt(o, await centre(page, cardSel(page, s1.xi[2]))); await wait(40); const r3 = await now(page);
        ok(!r1.st.drag && !r1.ghosts && r2.st.pick === s1.xi[1] && r3.st.pick === s1.xi[2] && r3.xi.join() === s1.xi.join(), `${who}: a second finger's move never lifts the player under the first; his own lift is a tap, and the next tap counts`);
        // a drag whose lift never came (the system took the finger away): the next finger down drops it where it was, and counts as itself
        await page.evaluate(() => window.__tryline.coach.sheetCancel()); await wait(HOLD); const lost = await centre(page, cardSel(page, s1.xi[1]));   // past the last tap's hold on this same player (25 Dec 2026)
        await page.evaluate(p => { const fire = (type, x, y) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent(type, { pointerId:77, isPrimary:true, pointerType:'touch', bubbles:true, cancelable:true, clientX:x, clientY:y })); fire('pointerdown', p.x, p.y); fire('pointermove', p.x + 90, p.y + 60); }, lost);
        // the card under the finger is the card it was: its name, rating, fitness and shirt where they were (at 568x320 the name lay over Fresh)
        const moved = await page.evaluate(() => { const g = document.querySelector('.hz-ghost'), src = [...document.querySelectorAll('.hz-pl')].find(e => e !== g && e.dataset.id === g.dataset.id), at = (c, k) => { const e = c.querySelector(k); return e ? [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight] : null; };
          return ['.hz-nm', '.hz-rt', '.hz-fit', '.cr-shirt'].filter(k => { const x = at(g, k), y = at(src, k); return !x !== !y || (x && x.some((v, i) => Math.abs(v - y[i]) > 1)); }).join(' '); });
        ok(!moved, `${who}: a dragged card keeps its layout (${moved || 'name, rating, fitness and shirt where they were'})`);
        const l1 = await now(page); await tapAt(o, await centre(page, cardSel(page, s1.xi[2]))); await wait(40); const l2 = await now(page);
        ok(l1.st.drag && l1.ghosts === 1 && !l2.ghosts && !l2.st.drag && l2.st.pick === s1.xi[2] && l2.xi.join() === s1.xi.join(), `${who}: a drag whose lift never came is dropped by the next finger down, whose tap picks up its own player`);
        ok(!o.errors.length, `${who}, two fingers: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
      // Escape held: the player put down, the sheet still up however long; pressed again: Back
      {
        const o = await at(844, 390, false), { page } = o, s = await now(page);
        await tapAt(o, await centre(page, cardSel(page, s.xi[3]))); await wait(30); const p = (await now(page)).st.pick;
        for (let i = 0; i < 6; i++) await page.keyboard.down('Escape'); await wait(40); const held = await now(page); await page.keyboard.up('Escape');
        await page.keyboard.press('Escape'); await wait(60); const again = await now(page);
        ok(p === s.xi[3] && held.st.pick === null && held.up && !again.up, `${who}: Escape held puts the player down and stays on the sheet (${held.up}); pressed again, Back (${!again.up})`);
        await o.ctx.close();
      }
      // 568x320: each bench card says its player's own shirt; and four knocks covered in one game, every word of them, in five languages
      for (const union of langs(['ENG', 'FRA', 'ESP', 'ITA', 'JPN'])) {
        const o = await at(568, 320, true, union), { page } = o;
        const wrong = await page.evaluate(() => { const X = window.__tryline, U = X.coach, j = X.club.jobOf(); return [...document.querySelectorAll('#hz-blist .hz-pl')].filter(c => { const n = c.querySelector('.hz-pos'), r = n.getBoundingClientRect(), b = c.getBoundingClientRect(); return !(r.width > 0 && n.textContent.trim() && parseFloat(getComputedStyle(n).fontSize) >= 11 && r.right <= b.right && r.bottom <= b.bottom && c.querySelector('.sq-face')); }).map(c => c.textContent.replace(/\s+/g, ' ').trim()); });
        ok(!wrong.length, `${who}, ${union} 568x320: every row of the bench with a photo and its player's own position${wrong.length ? ': ' + wrong.slice(0, 4).join('; ') : ''}`);
        const k = await page.evaluate(async () => { const X = window.__tryline, U = X.coach, j = X.club.jobOf(); U.HC.knock = 0; U.swapMen(U.bench(j)[0].id, U.sheet(j).xi[2]); U.sim(); const xi = U.sheet(j).xi.slice();
          for (const i of [0, 1, 3, 4]) U.man(j, xi[i]).knock = true; U.carry(j); U.sheetOpen(); await new Promise(z => setTimeout(z, 500));
          const n = document.getElementById('hz-note'), e = n.querySelector('.hz-say > span'), P = document.getElementById('hz-pitch').getBoundingClientRect(), b = e.getBoundingClientRect(), ko = U.carried().ko;
          return { ko:ko.length, named:ko.flat().every(id => e.textContent.includes(U.name(U.man(j, id)))), over:e.scrollHeight - e.clientHeight, px:parseFloat(getComputedStyle(e).fontSize), inside:b.top >= P.top - 0.5 && b.bottom <= P.bottom + 0.5, text:e.textContent, heard:document.getElementById('hz-live').textContent }; });
        const c4 = (await cut()(page)).filter(x => /cut|covered/.test(x));
        ok(k.ko === 4 && k.named && k.over <= 0.5 && k.px >= 10 && k.inside && !c4.length && k.heard.length >= k.text.length, `${who}, ${union} 568x320: four knocks covered, every one of the eight named and every line whole at ${k.px}px ("${k.text}"${k.over > 0.5 ? ', over by ' + k.over + 'px' : ''}${c4.length ? '; ' + c4.join('; ') : ''})`);
        ok(!o.errors.length, `${who}, ${union} 568x320: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
    }
    if (process.env.ONLY === 'club' || !part('rest')) return;               // while working on them: everything above alone
    // the places lit with their ratings while a bench player is shown; a starter shown lights none, and a tap on another starter shows that one
    // (the owner, 25 Dec 2026: "It just selects suggested subs"); a knocked player shown, never dragged on
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const o = await open(w, h, true), { page } = o, s = await state(page), lit = () => page.evaluate(() => document.querySelectorAll('#hz-pitch .hz-pl.cand').length);
      await tapAt(o, await centre(page, cardSel(page, s.xi[5]))); await wait(40); const one = [(await state(page)).st.pick === s.xi[5], await lit()];
      await tapAt(o, await centre(page, cardSel(page, s.xi[1]))); await wait(40); const t = await state(page); ok(one[0] && one[1] === 0 && t.st.pick === s.xi[1] && t.st.cmp === null && t.xi.join() === s.xi.join(), `${w}x${h}: a starter tapped is shown, then another; nothing lit, nothing changed`);
      await page.evaluate(() => window.__tryline.coach.sheetDraw()); await wait(HOLD); const id = await page.evaluate(() => window.__tryline.coach.sheetList().rows[1].m.id); await tapAt(o, await row(page, id)); await wait(40);
      const L = await page.evaluate(id => { const U = window.__tryline.coach, P = U.sheetPlaces(id); return { n:P.length, badges:P.every(p => { const e = document.querySelector(`#hz-pitch .hz-pl[data-id="${p.id}"] .hz-badge`); return e && e.firstChild.textContent.trim() === String(p.show); }), best:document.querySelectorAll('#hz-pitch .hz-pl.cand.best').length }; }, id);
      ok(L.n === 7 && await lit() === 7 && L.badges && L.best >= 1, `${w}x${h}: a bench player shown, the seven shirts lit with his rating at each`);
      await tapAt(o, await centre(page, cardSel(page, s.xi[2]))); await wait(40);
      const two = await page.evaluate(([id, a]) => { const U = window.__tryline.coach, st = U.sheetState(), A = U.man(U.get(), a), B = U.man(U.get(), id), v = [...document.querySelectorAll('#hz-tray .hz-st:not(.age):not(.pot) .v')].map(e => [...e.children].map(c => +c.textContent)), all = [[U.rating(A, 3), U.rating(B, 3)], ...A.sk.map((x, i) => [U.shown(x), U.shown(B.sk[i])])]; return { cmp:st.cmp === id && st.pick === a, right:v.length >= 4 && v.every(x => all.some(y => y.join() === x.join())) && v[0].join() === all[0].join(), names:[...document.querySelectorAll('#hz-tray [data-player]')].map(e => +e.dataset.player).join() === [a, id].join() }; }, [id, s.xi[2]]);
      ok(two.cmp && two.right && two.names && (await state(page)).xi.join() === s.xi.join(), `${w}x${h}: a tap on a shirt then puts the two side by side, their ratings there and their skills right, nothing changed`);
      await page.evaluate(() => { const U = window.__tryline.coach, b = U.bench(U.get())[0]; b.knock = true; U.sheetDraw(); }); await wait(HOLD);
      const kn = await page.evaluate(() => { const b = window.__tryline.coach.get().pool.find(m => m.knock), e = document.querySelector(`#hz-blist .hz-pl[data-id="${b.id}"]`); return { id:b.id, cls:e.className, name:e.getAttribute('aria-label') }; }), k0 = await state(page);
      await drag(o, await row(page, kn.id), await centre(page, cardSel(page, k0.xi[0])), { out:40 }); await wait(40); const k1 = await state(page), at = await row(page, kn.id); await wait(150); await tapAt(o, at); await wait(160);   // the first tap after a drag, of which Chromium may make no click: the lift does it, 90ms on
      ok(/knock/.test(kn.cls) && /A Knock misses the next Test\./.test(kn.name) && k1.xi.join() === k0.xi.join() && (await state(page)).st.pick === kn.id && await page.evaluate(() => /A Knock misses the next Test\./.test(document.getElementById('hz-tray').textContent)), `${w}x${h}: a knocked player hatched and named with the Knock, never dragged on; a tap shows him, and why`);
      ok(!o.errors.length, `${w}x${h} the places and the knocked: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // presses decided as they lift (the review of 22 Dec 2026): a wander inside the card is a tap, a lit place can be dragged, a slide off
    // it onto the grass moves nothing, a long press on a place swaps once, Escape mid-drag leaves no ghost; and a mouse's drag let go
    // outside the window eats no click after it
    for (const touch of [true, false]) {
      const o = await open(568, 320, touch), { page } = o, who = touch ? '568x320 a finger' : '568x320 the mouse', draw = () => page.evaluate(() => window.__tryline.coach.sheetDraw());
      let s = await state(page);
      const a = await centre(page, cardSel(page, s.xi[2]));
      await drag(o, a, { x:a.x + 10, y:a.y + 3 }); await wait(40);
      ok((await state(page)).st.pick === s.xi[2] && !(await ghosts(page)), `${who}: a press that wanders 10px inside its card is a tap: shown, no ghost left`);
      let t = await state(page);
      await draw(); s = await state(page);
      await tapAt(o, await centre(page, cardSel(page, s.xi[2]))); await wait(30);
      const from = s.xi[5], onto = s.xi[0];
      await drag(o, await centre(page, cardSel(page, from)), await centre(page, cardSel(page, onto))); await wait(40);
      t = await state(page);
      ok(t.xi[0] === from && t.xi[5] === onto && !(await ghosts(page)), `${who}: with one shown, another dragged onto a third: those two swap`);
      if (touch) {                                       // held long, lifted there: a tap once, the browser's click eaten
        await draw(); s = await state(page); const pq = await centre(page, cardSel(page, s.xi[1]));
        await o.cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[pq] }); await wait(700); await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(60);
        t = await state(page); ok(t.st.pick === s.xi[1] && JSON.stringify(t.xi) === JSON.stringify(s.xi), `${who}: a long press on a player shows him, once`);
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
    for (const touch of [true, false]) for (const [w, h] of [[568, 320]]) {   // where one of the list's rows lies under the Close (tools/taps.mjs: every size)
      const o = await open(w, h, touch), { page } = o, who = `${w}x${h} ${touch ? 'a finger' : 'the mouse'}`;
      await page.evaluate(() => { window.__clicks = 0; addEventListener('click', () => { window.__clicks++; }); });
      await tapAt(o, await page.evaluate(() => { const b = document.querySelector('#hz-bar [data-mn-menu]').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; })); await wait(700);
      await tapAt(o, await centre(page, '#mn-help')); await wait(700); ok(await page.evaluate(() => !document.getElementById('m-hkey').hidden && document.getElementById('m-menu').hidden), `${who}: the cog, then Help with This Page: the Key`);
      const c = await page.evaluate(() => { const b = document.getElementById('hk-keyclose').getBoundingClientRect(), C = window.__tryline.coach; C.keyClose(); let at = null; for (let x = b.left + 6; x < b.right - 6 && !at; x += 8) for (let y = b.top + 6; y < b.bottom - 5 && !at; y += 6) { const e = document.elementFromPoint(x, y); if (e && e.closest('#hz-blist .hz-pl')) at = { x, y }; } C.keyOpen(document.querySelector('#hz-bar [data-mn-menu]')); return at || { x:b.left + b.width/2, y:b.top + b.height/2 }; });   // where the Close lies over a player (the panel's rows, 25 Dec 2026)
      await wait(700);                                   // the Key up again: past its own hold
      await tapAt(o, c); await wait(90); await tapAt(o, c); await wait(60);
      const under = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), k = e && e.closest('.hz-pl'); return k ? +k.dataset.id : null; }, c);   // whatever lies under it now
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
        return { reached:seen.has(String(b.id)), open:U.sheetState().pick === b.id && !document.getElementById('hz-tray').hidden };
      });
      ok(r.reached && r.open, `a controller's ring reaches a knocked bench player (${r.reached}), and A there shows them (${r.open}; their sheet until 25 Dec 2026)`);
      ok(!o.errors.length, `the knocked card by controller: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // the carried seven said on screen as the sheet opens (the review of 22 Dec 2026: only a screen reader heard it), every word of it: a
    // long note (two knocks covered) whole at 10px or more; and the leaders' two buttons in its place once one of the seven is shown, or a seven of your own could never
    // have its captain changed here (29 Dec 2026)
    for (const [union, w, h] of langs([['ENG', 568, 320], ['FRA', 568, 320], ['FRA', 667, 375], ['ITA', 667, 375], ['JPN', 667, 375], ['FRA', 844, 390]])) {
      const o = await open(w, h, true, union), { page } = o;
      const r = await page.evaluate(() => { const U = window.__tryline.coach, j = U.get(), k0 = U.HC.knock; U.HC.knock = 0; U.swapMen(U.bench(j)[0].id, U.sheet(j).xi[2]); U.sim(); U.HC.knock = k0;
        const xi = U.sheet(j).xi.slice(); U.man(j, xi[1]).knock = true; U.man(j, xi[4]).knock = true; U.carry(j); U.sheetOpen();
        const n = document.getElementById('hz-note'), b = n.getBoundingClientRect(), say = n.querySelector('.hz-say > span'), sb = say ? say.getBoundingClientRect() : null;
        return { text:n.textContent, on:!!say && say.offsetParent !== null && b.width > 0, inside:b.bottom <= innerHeight && b.right <= innerWidth && !!sb && sb.bottom <= b.bottom + 0.5,
          whole:!!say && say.scrollHeight <= say.clientHeight + 0.5, px:say ? parseFloat(getComputedStyle(say).fontSize) : 0, knocks:(U.carried() || { ko:[] }).ko.length, leads:(U.sheetTap(U.sheet(j).xi[0]), ['hz-c', 'hz-k'].every(id => { const e = document.getElementById(id); return !!e && e.offsetParent !== null; })) }; });
      ok(r.on && r.inside && r.whole && r.px >= 10 && r.knocks === 2 && (union !== 'ENG' || /Your seven from the last Test\./.test(r.text)), `${union} ${w}x${h}: the sheet opens on your carried seven saying so on the pitch, every word at ${r.px}px ("${r.text.trim().slice(0, 70)}")`);
      ok(r.leads, `${union} ${w}x${h}: one of that seven shown, Captain and Goal Kicker are there to press`);
      await o.ctx.close();
    }
    // ×, a name opening that player's sheet and Back, and the leaders. (Until 25 Dec 2026 the hover, the ring and the focus compared too; now
    // two are side by side only when asked for)
    {
      const o = await open(844, 390, false), { page } = o, s = await state(page), id = s.xi[1];
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(30); await tapAt(o, await centre(page, '#hz-x')); await wait(30);
      ok((await state(page)).st.pick === null && await page.evaluate(() => document.getElementById('hz-tray').hidden && !document.getElementById('hz-acts').hidden), '× puts the player away, the bench back');
      await wait(HOLD); await tapAt(o, await centre(page, cardSel(page, id))); await wait(HOLD); const other = await page.evaluate(() => window.__tryline.coach.sheetList().rows[0].m.id); await tapAt(o, await row(page, other)); await wait(HOLD); await tapAt(o, await centre(page, '#hz-tray .hz-who.b')); await wait(60);
      ok(await page.evaluate(id => !document.getElementById('s-coach-player').hidden && document.getElementById('hn-title').textContent === window.__tryline.coach.name(window.__tryline.coach.man(window.__tryline.coach.get(), id)), other), "a name in the panel opens that player's sheet");
      await page.evaluate(() => document.getElementById('hn-back').click()); await wait(60);
      { const t = await state(page); ok(t.st.pick === id && t.st.cmp === other && await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden), 'Back from it: the sheet, the two still side by side'); }
      // the leaders: the armband and the boot each moved by a tap on one of the seven, then on the button in the corner; they stay shown, the button pressed
      await page.evaluate(() => window.__tryline.coach.sheetDraw());
      const s2 = await state(page), to = s2.xi.find(x => x !== s2.c && x !== s2.k);
      const pressed = () => page.evaluate(() => ['hz-c', 'hz-k'].map(id => (document.getElementById(id) || { getAttribute:() => 'gone' }).getAttribute('aria-pressed')).join()), marks = () => page.evaluate(id => [...document.querySelectorAll('#hz-pitch .hz-pl')].filter(e => +e.dataset.id === id).map(e => !!e.querySelector('.hz-armb') + ',' + !!e.querySelector('.hz-boot')).join(), to);
      await tapAt(o, await centre(page, cardSel(page, to))); await wait(HOLD); const p0 = await pressed(); await tapAt(o, await centre(page, '#hz-c')); await wait(40); const a1 = await state(page), p1 = await pressed(), m1 = await marks();
      ok(p0 === 'false,false' && a1.c === to && a1.k === s2.k && a1.st.pick === to && p1 === 'true,false' && m1 === 'true,false', `a player, then Captain in the corner: the armband theirs, on their card, and they stay shown (${p0}; ${p1}; ${m1})`);
      await wait(HOLD); await tapAt(o, await centre(page, '#hz-k')); await wait(40); const a2 = await state(page), p2 = await pressed(), m2 = await marks();
      ok(a2.k === to && a2.c === to && a2.st.pick === to && p2 === 'true,true' && m2 === 'true,true', `then Goal Kicker: the boot theirs too (${p2}; ${m2})`);
      ok(!o.errors.length, `×, the names and the leaders: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // Watch and Kick Off (29 Dec 2026; a slider of the three before, and three buttons before that): the first says how the job is played, Kick Off is the
    // yellow one and the ring's start; a controller and the keyboard reach both, and each of the three in the card; a double tap on the first leaves its card up; a double tap on × never kicks off (the screens' one hold), a tap
    // on Kick Off a moment later does, with the seven the sheet shows; Kids keeps Watch (talks only)
    for (const touch of [true, false]) {
      const o = await open(844, 390, touch), { page } = o, who = touch ? 'a finger' : 'the mouse';
      const yellow = () => page.evaluate(() => [...document.querySelectorAll('#hz-acts .btn.primary')].map(b => b.id).join());
      const lays = [];
      for (const lay of ['watch', 'instant', 'play', 'watch']) lays.push(await page.evaluate(lay => { const U = window.__tryline.coach; U.get().layer = lay; U.sheetDraw(); return [document.getElementById('hz-how').textContent, ...[...document.querySelectorAll('#m-how [aria-pressed="true"], #hz-acts .btn.primary')].map(b => b.id).sort()].join('+'); }, lay));
      ok(lays.join() === 'Watch+hz-kick+hz-watch,Instant+hz-kick+hz-sim,Play+hz-kick+hz-play,Watch+hz-kick+hz-watch', `${who}: the button beside Kick Off and the card's pressed one are how the job was left, Kick Off the one yellow button (${lays.join(' ')})`);
      const ring = await page.evaluate(() => { const X = window.__tryline; X.navMove(0, 0, 0); const f = document.querySelector('.padfocus'); return f ? f.id : ''; });
      ok(ring === 'hz-kick', `${who}: a controller's ring starts on Kick Off (${ring})`);
      const reach = await page.evaluate(() => { const X = window.__tryline, L = document.getElementById('s-coach-sheet'), key = el => (el ? el.dataset.id || el.id || el.className : '');
        X.home.ring(document.getElementById('hz-how')); const seen = new Set(['hz-how']), q = [document.getElementById('hz-how')];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { X.home.ring(el); const to = X.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(key(to))) { seen.add(key(to)); q.push(to); } } }
        return ['hz-how', 'hz-kick', 'hz-team'].every(id => seen.has(id)); });
      const tab = await page.evaluate(() => { const w = document.getElementById('hz-how'); w.focus(); return document.activeElement === w; });
      ok(reach && tab, `${who}: a controller's ring reaches Watch, Kick Off and Tactics (${reach}), and the keyboard's focus Watch (${tab})`);
      // Tactics' list, by A on its tab: the ring on the page you are on, all three and nothing behind in reach, A on each goes there with the list gone, B leaves the page as it was and the focus on the tab
      { await wait(HOLD); const list = await page.evaluate(async HOLD => { const X = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), M = document.getElementById('m-pages'), tabB = document.getElementById('hz-team'), at = () => (document.querySelector('.padfocus') || { dataset:{} }).dataset.page || '', up = async () => { await z(HOLD); X.home.ring(tabB); X.navPress(0); await z(HOLD); X.navMove(0, 0, 0); }, out = [];
          await up(); out.push(!M.hidden, at()); const got = new Set([at()]); for (const dy of [-1, -1, -1, 1, 1, 1, 1]) { X.navMove(0, 0, dy); got.add(at()); } out.push([...got].sort().join(' ')); X.navBack(0); await z(60); out.push(M.hidden, X.coach.viewNow(), document.activeElement === tabB, !document.getElementById('s-coach-sheet').hidden);
          for (const v of ['formation', 'scout', 'players']) { await up(); X.home.ring(document.querySelector(`#mn-list [data-page="${v}"]`)); X.navPress(0); await z(60); out.push(M.hidden && X.coach.viewNow()); } X.home.ring(null); return out; }, HOLD);
        ok(list.join() === 'true,players,formation players scout,true,players,true,true,formation,scout,players', `${who}: by a controller, A on Tactics brings its list with the ring on Team, Team, Formation and Scout in reach and nothing behind, B puts it away and leaves the page, and A on each goes there (${list})`); await wait(HOLD); }
      { const now = () => page.evaluate(() => [window.__tryline.coach.get().layer, document.getElementById('hz-how').textContent, document.getElementById('m-how').hidden].join('+')), seen = [];
        for (const id of ['hz-sim', 'hz-play', 'hz-watch']) { await wait(HOLD); await tapAt(o, await centre(page, '#hz-how')); await wait(HOLD); if (await page.evaluate(() => document.getElementById('m-how').hidden)) seen.push('no card'); await tapAt(o, await centre(page, '#' + id)); await wait(60); seen.push(await now()); }
        ok(seen.join() === 'instant+Instant+true,play+Play+true,watch+Watch+true' && await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden && !window.__tryline.coach.get().live), `${who}: Instant, Play and Watch each picked in the card, which goes, nothing kicked off (${seen.join(' ')})`);
        await wait(HOLD); const h = await centre(page, '#hz-how'); await tapAt(o, h); await wait(90); await tapAt(o, h); await wait(60); const twice = await page.evaluate(() => !document.getElementById('m-how').hidden); await wait(HOLD); await tapAt(o, { x:12, y:378 }); await wait(60); const beside = await now(), f = await page.evaluate(() => document.activeElement.id);
        ok(twice && beside === 'watch+Watch+true' && f === 'hz-how', `${who}: a double tap on Watch leaves its card up (${twice}); a tap beside it puts it away, how it is played as it was and the focus on its button (${beside}, ${f})`);
        await wait(HOLD); const pad = await page.evaluate(async HOLD => { const X = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), M = document.getElementById('m-how'), out = [], at = () => (document.querySelector('.padfocus') || {}).id || ''; X.home.ring(document.getElementById('hz-how')); X.navPress(0); await z(HOLD); X.navMove(0, 0, 0); out.push(!M.hidden, at()); const got = new Set([at()]); for (const dy of [-1, -1, -1, 1, 1, 1, 1]) { X.navMove(0, 0, dy); got.add(at()); } out.push(['hz-play', 'hz-watch', 'hz-sim'].every(id => got.has(id)), [...got].every(id => M.contains(document.getElementById(id)))); X.navBack(0); await z(60); out.push(M.hidden, !document.getElementById('s-coach-sheet').hidden); X.home.ring(null); return out; }, HOLD);
        ok(pad.join() === 'true,hz-watch,true,true,true,true', `${who}: by a controller, A brings the card up with the ring on Watch, it reaches all of it and nothing behind, and B puts it away and leaves the page (${pad})`); await wait(HOLD); }
      const s = await state(page), id = s.xi[1], n0 = await page.evaluate(() => window.__tryline.coach.get().totals.tests);
      await tapAt(o, await centre(page, cardSel(page, id))); await wait(40);
      const x = await centre(page, '#hz-x'); await tapAt(o, x); await wait(10); await tapAt(o, x); await wait(60);   // a double tap on ×
      const early = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), b = e && e.closest('#hz-acts button'); return { under:b ? b.id : '', sheet:!document.getElementById('s-coach-sheet').hidden, live:!!window.__tryline.coach.get().live, tests:window.__tryline.coach.get().totals.tests }; }, x);
      const wb = await centre(page, '#hz-kick');
      await wait(600); await tapAt(o, wb); await wait(120);
      const late = await page.evaluate(() => { const U = window.__tryline.coach, L = U.get().live; return { watch:!document.getElementById('s-coach-watch').hidden, xi:L && L.s ? L.s.xi.slice() : null }; });
      ok(early.sheet && !early.live && early.tests === n0 && late.watch && JSON.stringify(late.xi) === JSON.stringify(s.xi), `${who}: a double tap on × never starts the Test: the sheet stays; Kick Off a moment later, on Watch, kicks off with the sheet's seven (${late.watch})`);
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
        const ids = [...document.querySelectorAll('#hz-acts button')].filter(b => b.offsetParent).map(b => b.id).join(); document.getElementById('hz-team').click(); const list = !document.getElementById('m-pages').hidden || document.getElementById('hz-team').hasAttribute('aria-haspopup'); document.getElementById('hz-how').click(); const how = [...document.querySelectorAll('#m-how button')].filter(b => b.offsetParent).map(b => b.id).join(); document.getElementById('hz-watch').click(); document.getElementById('hz-kick').click(); await new Promise(z => setTimeout(z, 60));
        const tac = document.getElementById('hw-tac'); return { list, ids:ids + ';' + how, watch:!document.getElementById('s-coach-watch').hidden, tactics:!!tac && !!tac.offsetParent }; });
      ok(k.ids === 'hz-how,hz-kick;hz-play,hz-watch,hz-sim' && !k.list && k.watch && !k.tactics, `Kids 568x320: Watch and Kick Off on the sheet, the three in the card, no list of Formation or Scout under Tactics (${k.ids}; ${k.list}); Watch kicks off, with no Tactics (talks only)`);
      ok(!o.errors.length, `Kids Watch: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // Pick For Me pressed straight after the sheet opens, by a tap on Pick Team then one on it; and Squad Day's
    for (const touch of [true, false]) {
      const o = await open(844, 390, touch), { page } = o;
      await page.evaluate(() => { const U = window.__tryline.coach, hc = U.get(); const b = U.bench(hc)[0]; U.swapMen(b.id, U.sheet(hc).xi[4]); U.hub(); });
      await wait(500);
      await tapAt(o, await centre(page, '#hk-now')); await wait(120);
      const on = await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden);
      await tapAt(o, await centre(page, '#hz-auto')); await wait(60);
      const r = await state(page);
      ok(on && r.st.note && /Pick For Me: [1-9]\d* changes?\./.test(r.st.note.text) && JSON.stringify(r.xi) === await page.evaluate(() => { const U = window.__tryline.coach; return JSON.stringify(U.pickForMe(U.get()).xi); }), `${touch ? 'a finger' : 'the mouse'}: Pick For Me tapped 120ms after Pick Team opens the sheet counts ("${r.st.note && r.st.note.text}")`);
      ok(await page.evaluate(() => document.getElementById('hz-auto').getAttribute('aria-pressed') === 'true'), 'and shows pressed, the seven its own');
      ok(!o.errors.length, `Pick For Me straight away: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // three small faults on a small phone (24 Dec 2026): Meilleur choix over the ×, Cansado at 9px beside the arrow, the star and the boot, and
    // Tallonatore against the first card of its row. Every fitness word with every mix of marks on every shirt, in five languages at three sizes
    for (const union of langs(['ENG', 'FRA', 'ESP', 'ITA', 'JPN'])) await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
      const o = await open(w, h, true, union), { page } = o, who = `${union} ${w}x${h}`;
      const r = await page.evaluate(async () => {
        const U = window.__tryline.coach, j = U.get(), bad = new Set(), box = e => e.getBoundingClientRect(), all = q => [...document.querySelectorAll(q)], still = () => new Promise(z => setTimeout(z, 60)); let cards = 0, fresh = 0;   // Tired and Spent: a fresh player's card says nothing (27 Dec 2026)
        const look = () => { for (const e of all('#s-coach-sheet .hz-fit [data-hfit]')) { if (!e.offsetParent) continue; cards++; if (e.closest('#hz-pitch') && /Fresh/.test(e.textContent)) fresh++;
          const row = e.closest('.hz-marks, .sub'), card = e.closest('.hz-pl, .hz-who'), last = box([...row.children].filter(x => x.offsetParent || x.getClientRects().length).pop()), rt = card.querySelector('.hz-rt'), R = rt && box(rt), px = parseFloat(getComputedStyle(e).fontSize);
          const cut = e.scrollWidth > e.clientWidth + 0.5 || last.right > box(card).right - 2, over = R && last.right > R.left - -0.5 && last.top < R.bottom - 3 && last.bottom > R.top + 3;
          if (px < 11 || cut || over) bad.add(`${e.textContent} ${px}px${cut ? ' cut' : ''}${over ? ' over the rating' : ''}`); } };
        const xi = U.sheet(j).xi.slice(), sk = xi.map(id => U.man(j, id).sk);
        for (const fit of [0, 1, 2]) for (const form of [0, 1]) for (const star of [0, 1]) for (let k = 0; k < xi.length; k++) {   // the stars from the kicker's shirt on, so the kicker has one too
          for (const m of U.squadMen(j)) { m.fit = fit; m.form = form; } xi.forEach((id, i) => { U.man(j, id).sk = sk[i].map(() => (star && i >= k ? 100 : 50)); });
          U.kicker(xi[k]); U.sheetDraw(); await null; look();
        }
        U.sheetTap(xi[4]); await still(); look();
        const names = () => all('#hq-cols .hq-col').map(c => { const l = c.querySelector('.hq-head .lbl'), q = document.createRange(); q.selectNodeContents(l); const L = box(q), m = box(c.querySelector('.hq-man')); return m.top >= L.bottom ? null : [m.left - L.right, l.textContent]; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
        U.sheetCancel(); U.squadOpen('view'); await still(); const over = names().length;   // the hub's Squad: over their column at every size
        const { nat, cat } = U.get(); U.end(); U.start({ nat, cat, seed:9 }); U.squadOpen('pick'); await still(); const gaps = names();   // Squad Day: beside their row on a narrow phone
        return { cards, fresh, bad:[...bad], gap:gaps[0] || null, beside:gaps.length, over, pick:all('#hq-cols .hq-pick').length };
      });
      ok(r.cards > 350 && !r.fresh && !r.bad.length, `${who}: Fresh said on no card, and every fitness word whole at 11px or more beside any marks (${r.cards} looked at${r.bad.length ? '; ' + r.bad.slice(0, 5).join('; ') : ''})`);
      ok(r.over === 0 && r.pick > 14 && (w > 620 ? !r.beside : r.beside === 7 && r.gap[0] >= 3), `${who}: the squad's shirt names over their column, and on Squad Day clear of the first card${r.gap ? ` (nearest ${r.gap[1]}, ${r.gap[0].toFixed(1)}px)` : ', which is under them'}`);
      ok(!o.errors.length, `${who}: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }));
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach's match-day sheet: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
