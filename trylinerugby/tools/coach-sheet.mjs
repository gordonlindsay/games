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
// node tools/coach-sheet.mjs       (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips the browser part; ONLY=club the club's browser checks alone)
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
  // the opening note only while the seven is the one carried (the review of 23 Dec 2026: with the cover swapped off again, or a seven begun
  // afresh after a skip or Kids, it still said the old one's knock, or that it was your seven from the last Test); Undo brings it back
  {
    const noted = () => { H.sheetOpen(); return (H.sheetState().note || {}).text || ''; };
    fresh('ENG', 7); H.sim(); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim(); man(sheet().xi[0]).knock = true; H.carry(hc());
    const full = noted(), on = sheet().xi[0]; H.sheetTap(on); H.sheetTap(H.bench(hc()).find(m => !m.knock).id);
    const swapped = !sheet().xi.includes(on), after = noted(); H.sheetOpen();
    ok(/^Your seven from the last Test\. Knock: /.test(full) && swapped && after === '', `the cover swapped off by hand, the sheet opened again: no word of the knock's cover ("${full}", then "${after}")`);
    fresh('ENG', 7); H.sim(); H.swapMen(H.bench(hc())[0].id, sheet().xi[2]); H.sim(); H.sheetOpen(); H.sheetTap(sheet().xi[4]); H.sheetTap(H.bench(hc())[1].id); H.sheetUndo();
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
  const pageIds = () => H.benchView().list.map(m => m.id), pages = () => H.benchView().pages;
  // idle: by shirt, then rating; four pages, every one of the bench on one of them, round past either end
  const b0 = H.bench(j), seen = []; for (let i = 0; i < pages(); i++) { seen.push(...pageIds()); H.sheetPage(1); }
  ok(pages() === 4 && seen.join() === b0.map(m => m.id).join() && b0.every((m, i) => !i || b0[i - 1].pos < m.pos || (b0[i - 1].pos === m.pos && H.rating(b0[i - 1], m.pos) >= H.rating(m, m.pos))), `the bench on ${pages()} pages of five, by shirt then rating, every one of the ${seen.length} on one`);
  ok(H.sheetState().page === 0 && H.sheetPage(-1) && H.sheetState().page === 3 && pageIds().length === 2 && H.sheetPage(1) && H.sheetState().page === 0, 'the pages go round past either end');
  ok(!$('hz-bhead').hidden && $('hz-pmark').textContent === '1 of 4' && ($('hz-blist').innerHTML.match(/data-id=/g) || []).length === 5, `five cards shown, the mark "${$('hz-pmark').textContent}"`);
  // a starter picked up: best fit first for their shirt, from the first page; put down, the page it was on
  let order = 0, first = 0, own = 0, back = 0;
  for (let n = 1; n <= 7; n++) {
    H.sheetPage(1); H.sheetPage(1); H.sheetTap(cs().xi[n - 1]);
    if (H.sheetState().page === 0) first++;
    const list = []; for (let i = 0; i < 4; i++) { list.push(...pageIds()); H.sheetPage(1); }
    const men = list.map(cm); if (list.length === 17 && men.every((m, i) => !i || H.rating(men[i - 1], n) >= H.rating(m, n))) order++;
    const top = H.sheetPlaces(cs().xi[n - 1]).filter(p => !cs().xi.includes(p.id)).sort((a, b) => b.d - a.d)[0]; if (H.rating(men[0], n) === top.show) own++;
    H.sheetCancel(); if (H.sheetState().page === 2) back++;
    H.sheetPage(-1); H.sheetPage(-1);
  }
  ok(order === 7 && first === 7 && own === 7 && back === 7, `each of the seven picked up: the bench best fit first for that shirt (${order} of 7), from its first page (${first}), its first the best who can come on (${own}); put down, the page it was on (${back})`);
  { const kn = H.bench(j).slice().sort((a, b) => H.rating(b, 5) - H.rating(a, 5))[0]; kn.knock = true; H.sheetTap(cs().xi[4]); const l = []; for (let i = 0; i < 4; i++) { l.push(...pageIds()); H.sheetPage(1); } H.sheetCancel(); kn.knock = false; ok(l[l.length - 1] === kn.id, 'a knocked player, who cannot come on, is last in it, whatever their rating'); }
  // the tray's Best Fit is the first on the strip where a bench player is the best there is
  { let agree = 0, of = 0; for (let n = 1; n <= 7; n++) { H.sheetTap(cs().xi[n - 1]); const P = H.sheetPlaces(cs().xi[n - 1]), best = Math.max(...P.map(p => p.d)), f = pageIds()[0]; if (P.some(p => p.id === f && p.d === best)) { of++; if (new RegExp(`data-player="${f}"`).test($('hz-tray').innerHTML)) agree++; } H.sheetCancel(); } ok(of >= 3 && agree === of, `and the tray compares with the first on the strip where they are the best fit (${agree} of ${of})`); }
  // the tray where the two's skills are the same (the owner, 23 Dec 2026: "Age and potential"): two or more alike give way to their ages and
  // potential, the ones that differ kept; one alike, or none, and the five are shown as ever; past the growing years no potential is claimed
  { const cells = () => ($('hz-tray').innerHTML.match(/class="hz-st( at| pot| age)?"/g) || []).map(x => (/ pot/.test(x) ? 'P' : / age/.test(x) ? 'A' : / at/.test(x) ? 'R' : 's')).join('');
    const a = cm(cs().xi[4]), keep = JSON.stringify(j.pool);
    const look = d => { for (const m of j.pool) { m.sk = [40, 40, 40, 40, 40].map((v, i) => (m !== a && i < d ? v - 1 : v)); m.age = m === a ? 31 : 21; m.pot = m === a ? 5 : 99; }   // everyone else alike, so whoever is the best fit is this one
      H.sheetTap(a.id); const c = cells(), t = $('hz-tray').innerHTML; H.sheetCancel(); return c + (/class="v"><span>31<\/span><span>21<\/span>/.test(t) ? ' ages' : '') + (/>–<\/span>/.test(t) ? ' none' : ''); };
    const got = [0, 1, 2, 3, 4, 5].map(look); JSON.parse(keep).forEach((m, i) => Object.assign(j.pool[i], m));
    ok(got.join() === 'RAP ages none,RsAP ages none,RssAP ages none,RsssAP ages none,Rsssss,Rsssss', `skills alike give way to age and potential, two or more of them; past the growing years no potential is claimed (none to all five differing: ${got.join(', ')})`); }
  // a bench player picked up: the order as it was, kept through the pages, and on to any shirt from another page
  { H.sheetOpen(); H.sheetPage(1); const id = pageIds()[2], on0 = pageIds().join(); H.sheetTap(id); const same = pageIds().join() === on0; H.sheetPage(1); H.sheetPage(1);
    ok(same && H.sheetState().pick === id && !pageIds().includes(id) && $('hz-tray').innerHTML.includes(`data-player="${id}"`), 'a bench player picked up: the order as it was, and paged away from, still picked up and in the tray');
    const off = cs().xi[5]; H.sheetTap(off); ok(cs().xi[5] === id && whole(cs()) && pageIds().includes(off), 'and a tap on a shirt brings them on, the bench on the page of the player who came off'); H.sheetUndo(); }
  // every one of the 24 to every shirt, Undo after each
  { let tried = 0, wrong = 0; const was = canon(cs()); for (const id of j.squad) for (let n = 1; n <= 7; n++) { if (cs().xi[n - 1] === id) continue; tried++; const snap = H.sheetSnap(), r = H.swapMen(id, cs().xi[n - 1]); if (!r || cs().xi[n - 1] !== id || !whole(cs())) wrong++; if (!H.sheetRestore(snap) || canon(cs()) !== was) wrong++; }
    ok(tried === 24*7 - 7 && !wrong, `every one of the 24 to every shirt (${tried} swaps), seven kept with a captain and a kicker, and Undo puts each back (${wrong} wrong)`); }
  { const cap = cs().xi.find(x => x !== cs().c), kick = cs().xi.find(x => x !== cs().k && x !== cap); H.sheetLead('c'); H.sheetTap(cap); H.sheetLead('k'); H.sheetTap(kick);
    ok(cs().c === cap && cs().k === kick && j.pref.c === cap && j.pref.k === kick, 'the captain and the goal kicker moved at a club, kept for the next game'); }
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
    club(8); H.swapMen(H.bench(C.job)[3].id, cs().xi[2]); H.sim(); cm(cs().xi[0]).knock = true; H.carry(C.job); const full = noted(), on = cs().xi[0]; H.sheetTap(on); H.sheetTap(pageIds().find(id => !cm(id).knock)); const swapped = !cs().xi.includes(on), gone = noted();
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
    club(9); const said = [], hear = () => { for (const id of ['hz-eyebrow', 'hz-title', 'hz-pitch', 'hz-blist', 'hz-tray', 'hz-bhead', 'hz-live', 'hk-keylist', 'hz-btitle', 'hz-bfit', 'hz-pmark']) said.push($(id).innerHTML || '', $(id).textContent || ''); };
    H.sheetOpen(); hear(); H.keyOpen(); hear(); const key = $('hk-keylist').innerHTML; H.keyClose();
    const xi = cs().xi; H.sheetTap(xi[3]); hear(); H.sheetTap(H.bench(C.job)[0].id); hear(); H.sheetLead('k'); hear(); H.sheetCancel(); H.bench(C.job)[1].knock = true; H.sheetDraw(); hear(); cm(cs().xi[0]).knock = true; H.carry(C.job); H.sheetOpen(); hear(); H.sheetAuto(); hear();
    for (let g = 0; g < 5; g++) { H.sim(); H.sheetOpen(); hear(); }
    const bad = said.join(' ').match(/[^<>"]*\b(Tests?|in a row|three|caps?)\b[^<>"]*/i);
    ok(!bad && /A Knock misses the next game\./.test(said.join(' ')) && /Tired and Spent play below their best\. A Knock misses the next game\./.test(key), `no Test, and none of the nation's rule for tiredness, anywhere on a club's sheet or its Key${bad ? ': "' + bad[0] + '"' : ''}`);
    C.mode = false; H.keyOpen(); ok(/Tired after three Tests in a row, Fresh after a Test off\. A Knock misses the next Test\./.test($('hk-keylist').innerHTML), 'the nation\'s Key keeps its own rule'); H.keyClose(); C.mode = true;
  }
  // Play, Watch and Instant each on the seven shown (a seven of your own, a carried one, one with a knock covered); Watch with no input is
  // Instant's result and job
  {
    const k0 = HC.knock; HC.knock = 0;
    const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined }), job = () => canon({ ...C.job, layer:undefined, live:undefined, pool:C.job.pool.map(m => ({ ...m, sw:undefined })) });
    const back = snap => { C.job = C.cleanJob(JSON.parse(snap)); C.mode = true; };
    const watchOut = () => { for (let i = 0; i < 40000 && H.watchState() && H.watchState().mode !== 'full'; i++) { if (H.watchState().mode === 'half') H.watchSecond(); else H.watchFrame(0.25); } const c = H.last(); H.watchFinishTap(); return c; };
    let n = 0, play = 0, watch = 0, instant = 0, same = 0;
    const one = () => {
      const snap = JSON.stringify(C.job); n++; back(snap); H.sheetOpen(); const want = cs(), shown = [...$('hz-pitch').innerHTML.matchAll(/data-id="(\d+)" data-n="([1-7])"/g)].sort((a, b) => a[2] - b[2]).map(m => +m[1]);
      const is = s => canon({ xi:s.xi, c:s.c, k:s.k }) === canon(want) && shown.join() === s.xi.join();
      reseed(55); if (H.play() && is({ xi:T.M.hc.ids, c:T.M.hc.c, k:T.M.hc.k }) && T.M.hc.club) play++; D.exitMatch();
      back(snap); reseed(1234); const starts = new Map(C.job.pool.map(m => [m.id, m.caps])), a = H.sim(), ja = job(); if (C.job.pool.filter(m => m.caps > starts.get(m.id)).map(m => m.id).sort((x, y) => x - y).join() === want.xi.slice().sort((x, y) => x - y).join()) instant++;
      back(snap); reseed(98765); H.watchGo(); const L = C.job.live; if (L && is(L.s)) watch++; const b = watchOut(); if (card(a) === card(b) && ja === job()) same++;
      back(snap);
    };
    for (const seed of [5, 6, 9]) { club(seed); H.swapMen(H.bench(C.job)[11].id, cs().xi[4]); one(); H.sim(); one(); cm(cs().xi[2]).knock = true; H.carry(C.job); ok(H.carried().ko.length === 1, `a carried club seven with a knock covered (seed ${seed})`); one(); }
    ok(n === 9 && play === n && watch === n && instant === n, `a club's Play (${play}), Watch (${watch}) and Instant (${instant}) each kick off with the seven shown, of ${n}`);
    ok(same === n, `a club game watched with no input is Instant's card and job in ${same} of ${n}`);
    HC.knock = k0;
  }
  // Kids at a club: the pages turn, a tap opens a player's sheet, nothing to change
  { club(5); st.kids = true; st.diff = 0; H.sheetOpen(); const p = H.sheetPage(1) && H.sheetState().page === 1, id = pageIds()[0]; H.sheetTap(id); ok(p && !$('s-coach-player').hidden && H.sheetState().pick === null, 'Kids at a club: the bench\'s pages turn, a tap opens a player\'s sheet, nothing picked up'); st.kids = false; st.diff = 1; }
  // the nation's sheet: never paged nor put in another order, its job untouched by all of it
  { C.job = null; C.mode = false; ok(canon(hc()) === nation, 'the nation\'s job untouched by everything done at the club'); H.sheetOpen(); const o = $('hz-blist').innerHTML.match(/data-id="\d+"/g).join(), v = H.benchView(), page = H.sheetPage(1); H.sheetTap(sheet().xi[4]);
    ok(nid === 12 && v.pages === 1 && v.list.length === 5 && page === false && $('hz-bhead').hidden && $('hz-blist').innerHTML.match(/data-id="\d+"/g).join() === o && H.sheetState().fit === null, 'the nation\'s bench of five: no pages, no row over it, the same order with a starter picked up'); H.sheetCancel(); H.end(); }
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
    // a club's sheet (23 Dec 2026): a squad of 24, 17 of them on the bench, five to a page. Every one of the 24 reached and sent on by a
    // finger, the mouse and a controller at three sizes; the bench best fit first; the pages' buttons 44px, clear of everything; the
    // cards the nation's size; every word whole in five languages, the longest club name in the head
    const clubUp = (page, o = {}) => page.evaluate(async o => { const X = window.__tryline, C = X.club, U = X.coach; U.HC.knock = 0;
      const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] });
      for (let i = 0; j.pool.length < 24; i++) { const m = JSON.parse(JSON.stringify(j.pool[(i*4 + 2) % 21])); m.id = ++j.nid; m.s = ['Ashgrove', 'Bramling', 'Cotterby'][i % 3]; m.sk = m.sk.map(v => Math.max(1, v - 3 - i)); j.pool.push(m); } j.squad = j.pool.map(m => m.id);
      if (o.games) { C.mode = true; for (let g = 0; g < o.games; g++) U.sim(); }
      if (o.long) { const cx = document.createElement('canvas').getContext('2d'), h = getComputedStyle(document.getElementById('hz-title')); cx.font = `900 28px ${h.fontFamily}`; C.mode = true; const f = C.ahead(j), names = [...C.world().byId.values()].map(t => t.name).sort((a, b) => cx.measureText(b.toUpperCase()).width - cx.measureText(a.toUpperCase()).width); C.world().byId.get(f.teams[f.opp].id).name = names[0]; }
      C.hubOpen(); U.sheetOpen(); await new Promise(z => setTimeout(z, 500)); }, o);
    const cstate = page => page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.job, s = U.sheet(j); return { xi:s.xi.slice(), c:s.c, k:s.k, squad:j.squad.slice(), st:U.sheetState(), list:[...document.querySelectorAll('#hz-blist .hz-pl')].map(e => +e.dataset.id) }; });
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      for (const how of ['tap', 'touch', 'mouse']) {
        const o = await open(w, h, how !== 'mouse'), { page } = o, kind = `a club at ${w}x${h}, ${how === 'tap' ? 'a finger’s taps' : how === 'touch' ? 'a finger’s drags' : 'the mouse’s drags'}`;
        await clubUp(page);
        const snap = await page.evaluate(() => JSON.stringify(window.__tryline.coach.sheetSnap())), s0 = await cstate(page), wrong = []; let turned = 0, i = 0;
        for (const id of s0.squad) {
          await page.evaluate(snap => { const U = window.__tryline.coach; U.sheetRestore(JSON.parse(snap)); U.sheetDraw(); while (U.sheetState().page) U.sheetPage(1); }, snap);
          let s = await cstate(page); const n = s.xi.indexOf(id) === i % 7 ? (i + 1) % 7 : i % 7; i++;
          for (let k = 0; k < 4 && !s.xi.includes(id) && !s.list.includes(id); k++) { await tapAt(o, await centre(page, '#hz-next')); await wait(30); turned++; s = await cstate(page); }
          const a = await centre(page, cardSel(page, id)); if (!a) { wrong.push(`${id} never shown`); continue; }
          const b = await centre(page, cardSel(page, s.xi[n]));
          if (how === 'tap') { await tapAt(o, a); await tapAt(o, b); } else await drag(o, a, b);
          await wait(30); const t = await cstate(page);
          if (t.xi[n] !== id || new Set(t.xi).size !== 7 || !t.xi.includes(t.c) || !t.xi.includes(t.k)) wrong.push(`${id}@${n + 1}`);
          if (!s.xi.includes(id) && !t.list.includes(s.xi[n])) wrong.push(`${s.xi[n]} off, not in view`);
        }
        ok(i === 24 && turned >= 20 && !wrong.length, `${kind}: every one of the 24 reached (${turned} pages turned) and sent to a shirt, whoever came off in view on the bench${wrong.length ? '; wrong: ' + wrong.slice(0, 6).join(' ') : ''}`);
        if (how !== 'tap') {
          // each of the seven dragged onto each bench card in view, on the first page and the second: that very player comes on, the strip
          // still under the finger (the review of 23 Dec 2026: it went best fit first as the drag began, and somebody else came on 28 times of 35)
          const put = page1 => page.evaluate(([snap, page1]) => { const U = window.__tryline.coach; U.sheetCancel(); U.sheetRestore(JSON.parse(snap)); U.sheetDraw(); while (U.sheetState().page !== page1) U.sheetPage(1); }, [snap, page1]);
          let aimed = 0, hit = 0, moved = 0;
          for (let k = 0; k < 35; k++) {
            if (how === 'mouse' && k % 6) continue;       // the mouse: a sample
            await put(k % 2); const s = await cstate(page), off = s.xi[k % 7], onto = s.list[Math.floor(k/7)];
            await drag(o, await centre(page, cardSel(page, off)), await centre(page, cardSel(page, onto)), { hold:async () => { if ((await cstate(page)).list.join() !== s.list.join()) moved++; } }); await wait(30);
            const t = await cstate(page); aimed++; if (t.xi[k % 7] === onto && !t.xi.includes(off)) hit++;
          }
          ok(aimed === (how === 'mouse' ? 6 : 35) && hit === aimed && !moved, `${kind}: a starter dragged onto a bench card in view brings on that player (${hit} of ${aimed}), the bench still while he is dragged (moved ${moved} times)`);
          // with one starter picked up (the bench best fit first for him), another dragged onto a card: that card's player still
          await put(0); let s = await cstate(page); await tapAt(o, await centre(page, cardSel(page, s.xi[1]))); await wait(40); s = await cstate(page);
          await drag(o, await centre(page, cardSel(page, s.xi[5])), await centre(page, cardSel(page, s.list[3]))); await wait(40); let t = await cstate(page);
          ok(s.st.fit === s.xi[1] && t.xi[5] === s.list[3] && t.xi[1] === s.xi[1], `${kind}: with another starter picked up, the same`);
          // put back on his own place he is picked up, the bench best fit first now; dropped on the bench's band, the best there is comes on
          await put(1); s = await cstate(page); const from = await centre(page, cardSel(page, s.xi[4])), best = await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.job; return Math.max(...U.bench(j).map(m => U.rating(m, 5))); });
          const rate = id => page.evaluate(id => window.__tryline.coach.rating(window.__tryline.coach.man(window.__tryline.club.job, id), 5), id);
          await drag(o, from, await grass(page), { release:false }); const mid = await cstate(page);
          if (o.cdp) { await o.cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[from] }); await o.cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); } else { await page.mouse.move(from.x, from.y); await page.mouse.up(); }
          await wait(40); t = await cstate(page);
          ok(mid.list.join() === s.list.join() && t.st.pick === s.xi[4] && t.st.fit === s.xi[4] && t.st.page === 0 && await rate(t.list[0]) === best, `${kind}: a starter put back where he was is picked up, and only then is the bench best fit first`);
          await put(1); s = await cstate(page); const band = await page.evaluate(() => { const b = document.getElementById('hz-btitle').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; });
          await drag(o, await centre(page, cardSel(page, s.xi[4])), band); await wait(40); t = await cstate(page); const r = await rate(t.xi[4]);
          ok(!t.xi.includes(s.xi[4]) && r === best && !(await ghosts(page)), `${kind}: a starter dropped on the bench's band: the best there is comes on (${r} of ${best})`);
        }
        ok(!o.errors.length, `${kind}: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
      // a controller: its ring reaches every one of the 24, turning the pages with A; one from page 3 picked up and sent on; Down from every card on every page reaches Play, Watch or Instant
      {
        const o = await open(w, h, false), { page } = o; await clubUp(page);
        const r = await page.evaluate(async () => { const X = window.__tryline, U = X.coach, L = document.getElementById('s-coach-sheet'), key = el => (el ? el.dataset.id || el.id || el.className : ''), z = ms => new Promise(q => setTimeout(q, ms));
          const all = new Set(), stuck = [], over = [];
          for (let p = 0; p < 4; p++) {
            X.home.ring(null); X.navMove(0, 0, 0); const first = document.querySelector('.padfocus'), seen = new Set([key(first)]), q = [first];
            while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { X.home.ring(el); const to = X.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(key(to))) { seen.add(key(to)); q.push(to); } } }
            for (const k of seen) if (/^\d+$/.test(k)) all.add(+k);
            for (const id of ['hz-prev', 'hz-next', 'hz-play', 'hz-watch', 'hz-sim', 'hz-c', 'hz-k', 'hz-back', 'hz-key', 'hz-auto']) if (!seen.has(id)) over.push(id + ' on page ' + (p + 1));
            for (const c of L.querySelectorAll('.hz-pl')) { let el = c; for (let i = 0; i < 6 && !el.closest('#hz-acts'); i++) { X.home.ring(el); const to = X.navMove(0, 0, 1); if (!to || to === el) break; el = to; } if (!el.closest('#hz-acts')) stuck.push(key(c)); }
            X.home.ring(document.getElementById('hz-next')); X.navPress(0); await z(30);
            if (!document.getElementById('hz-next').classList.contains('padfocus')) over.push('the ring left Next');
          }
          const home = U.sheetState().page; X.navPress(0); X.navPress(0);
          const card = L.querySelectorAll('#hz-blist .hz-pl')[1], id = +card.dataset.id, xi = U.sheet(X.club.job).xi; X.home.ring(card); X.navPress(0); const pick = U.sheetState().pick === id;
          X.home.ring(document.getElementById('hz-prev')); X.navPress(0); const kept = U.sheetState().pick === id;
          X.home.ring(L.querySelector('.hz-pl[data-n="6"]')); X.navPress(0);
          return { all:all.size, squad:X.club.job.squad.length, stuck, over, home, pick, kept, on:U.sheet(X.club.job).xi[5] === id && xi[5] !== id }; });
        ok(r.all === 24 && r.squad === 24 && !r.stuck.length && !r.over.length && r.home === 0, `a club at ${w}x${h}: a controller's ring reaches every one of the ${r.all} players over the four pages, and every button (missed: ${r.over.join(', ') || 'none'}); Down from each reaches Play, Watch or Instant (stopped short: ${r.stuck.join(' ') || 'none'})`);
        ok(r.pick && r.kept && r.on, `a club at ${w}x${h}: by controller, one from page 3 picked up (${r.pick}), kept as the page turns (${r.kept}), and sent on at 6 (${r.on})`);
        await page.evaluate(() => { window.__tryline.home.ring(null); document.getElementById('hz-next').focus(); }); const p0 = (await cstate(page)).st.page; await page.keyboard.press('Enter'); await wait(40);
        ok((await cstate(page)).st.page === (p0 + 1) % 4 && await page.evaluate(() => document.activeElement === document.getElementById('hz-next')), `a club at ${w}x${h}: the keyboard's Enter turns the page, the focus staying on the button`);
        await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.job; U.sheetCancel(); U.sheetTap(U.sheet(j).xi[3]); }); await page.keyboard.press('Escape'); await wait(40);
        const e1 = await page.evaluate(() => [window.__tryline.coach.sheetState().pick, !document.getElementById('s-coach-sheet').hidden]); await page.keyboard.press('Escape'); await wait(60);
        ok(e1[0] === null && e1[1] && await page.evaluate(() => !document.getElementById('s-club').hidden), `a club at ${w}x${h}: Escape puts the player down first, then Back to the club's hub`);
        ok(!o.errors.length, `a club at ${w}x${h} by controller: no page errors (${o.errors.join('; ')})`);
        await o.ctx.close();
      }
    }
    // two quick taps on Next are two pages: nothing holds the second
    { const o = await open(844, 390, true), { page } = o; await clubUp(page); const p = await centre(page, '#hz-next'); await tapAt(o, p); await wait(90); await tapAt(o, p); await wait(60); ok((await cstate(page)).st.page === 2, 'a club: two quick taps on Next turn two pages'); await o.ctx.close(); }
    for (const [union, names] of [['ENG', ['Previous Players', 'Next Players']], ['FRA', ['Joueurs précédents', 'Joueurs suivants']], ['ESP', ['Jugadores anteriores', 'Jugadores siguientes']], ['ITA', ['Giocatori precedenti', 'Giocatori successivi']], ['JPN', ['前の選手', '次の選手']]]) for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const o = await open(w, h, true, union), { page } = o;
      const size = await page.evaluate(() => { const b = document.querySelector('#hz-blist .hz-pl').getBoundingClientRect(); return [b.width, b.height].map(x => Math.round(x*10)/10).join('x'); });
      await clubUp(page, { long:true, games:5 });
      const look = () => page.evaluate(() => { const s = document.getElementById('s-coach-sheet'), r = e => e.getBoundingClientRect(), on = e => e.offsetParent && r(e).width > 0;
        const hit = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
        const pg = [...s.querySelectorAll('.hz-pg')], rest = [...s.querySelectorAll('.hz-pl, .hz-badge, .hz-rest, #hz-pitch, #hz-acts, #hz-tray, .hz-btitle, .hz-bfit, .hz-pmark, .hz-who .tag')].filter(on);
        const bump = pg.flatMap(p => rest.filter(e => hit(r(p), r(e))).map(e => p.id + ' x ' + (e.id || e.className))), mark = r(document.getElementById('hz-pmark'));
        for (const e of s.querySelectorAll('.hz-badge, .hz-rest, .hz-pg, .hz-bfit')) if (on(e) && hit(r(e), { left:mark.left, right:mark.right, top:mark.top, bottom:mark.bottom })) bump.push('the mark x ' + e.className);
        const x = document.getElementById('hz-x'); if (x && on(x)) for (const t of s.querySelectorAll('.hz-who .tag')) if (hit(r(x), r(t))) bump.push('× x Best Fit');
        const head = [...s.querySelectorAll('.hz-head > div')].map(r); if (hit(head[0], head[1]) || hit(head[1], head[2])) bump.push('the head');
        const spill = [...s.querySelectorAll('.hz-btitle, .hz-bfit, .hz-pmark')].filter(e => on(e) && e.scrollWidth > e.clientWidth + 0.5).map(e => e.textContent);
        const cards = [...s.querySelectorAll('#hz-blist .hz-pl')].map(e => [r(e).width, r(e).height].map(v => Math.round(v*10)/10).join('x'));
        const vis = [...s.querySelectorAll('.hz-pl, .hz-pg, #hz-acts:not([hidden]), #hz-tray:not([hidden]), #hz-note')].filter(on);
        return { bump:[...new Set(bump)], spill, pg:pg.map(e => Math.min(r(e).width, r(e).height)), names:pg.map(e => e.getAttribute('aria-label')), cards:[...new Set(cards)].join(), scroll:s.scrollHeight - s.clientHeight, off:vis.filter(e => r(e).bottom > innerHeight + 0.5 || r(e).top < -0.5 || r(e).right > innerWidth + 0.5).length, title:document.getElementById('hz-title').textContent, px:parseFloat(getComputedStyle(document.getElementById('hz-title')).fontSize) }; });
      const bad = [], sizes = new Set(); let one = null;
      const at = async tag => { const a = await look(), c = await cut()(page); one = one || a; sizes.add(a.cards); if (a.bump.length || a.spill.length || c.length || a.scroll > 1 || a.off || a.pg.some(x => x < 44) || a.names.join() !== names.join()) bad.push(`${tag}: ${[...a.bump, ...a.spill, ...c].join('; ')} scroll ${a.scroll} off ${a.off} ${a.pg.join('/')} ${a.names.join()}`); };
      await at('idle');
      for (let p = 1; p < 4; p++) { await tapAt(o, await centre(page, '#hz-next')); await wait(40); await at('page ' + (p + 1)); }
      const s = await cstate(page);
      await tapAt(o, await centre(page, cardSel(page, s.list[0]))); await wait(50); await at('a bench player picked up'); await page.evaluate(() => window.__tryline.coach.sheetCancel());
      for (const n of [0, 4, 6]) { await tapAt(o, await centre(page, cardSel(page, s.xi[n]))); await wait(50); await at(`No. ${n + 1} picked up`); await tapAt(o, await centre(page, '#hz-next')); await wait(40); await at(`No. ${n + 1}, page 2`); await page.evaluate(() => window.__tryline.coach.sheetCancel()); }
      await page.evaluate(() => { const U = window.__tryline.coach, j = window.__tryline.club.job; U.swapMen(U.bench(j)[0].id, U.sheet(j).xi[2]); U.sim(); const xi = U.sheet(j).xi.slice(); U.man(j, xi[1]).knock = true; U.man(j, xi[4]).knock = true; U.carry(j); U.sheetOpen(); }); await wait(500);
      await at('a carried seven, two knocks covered');
      ok(!bad.length && sizes.size === 1 && [...sizes][0] === size, `${union} ${w}x${h}, a club: idle, each page, a starter and a bench player picked up and a carried seven, all on one screen, every word whole, the pages' buttons ${Math.min(...one.pg)}px and clear of everything, the bench cards the nation's ${size} ("${one.title}" at ${one.px}px)${bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''}${[...sizes].join() !== size ? '; cards ' + [...sizes].join(' ') : ''}`);
      ok(!o.errors.length, `${union} ${w}x${h}, a club: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }
    // the review of 23 Dec 2026, at a club and for a nation alike
    for (const who of ['a club', 'a nation']) {
      const at = async (w, h, touch, union) => { const o = await open(w, h, touch, union); if (who === 'a club') await clubUp(o.page, { games:union ? 2 : 0 }); return o; };
      const now = page => page.evaluate(() => { const X = window.__tryline, U = X.coach, s = U.sheet(X.club.jobOf()); return { xi:s.xi.slice(), st:U.sheetState(), list:[...document.querySelectorAll('#hz-blist .hz-pl')].map(e => +e.dataset.id), ghosts:document.querySelectorAll('.hz-ghost').length, up:!document.getElementById('s-coach-sheet').hidden }; });
      // a second finger while one drags: its touch, its move and its lift do nothing, wherever it is; the first finger's lift still swaps
      {
        const o = await at(844, 390, true), { page } = o, T2 = (type, ...p) => o.cdp.send('Input.dispatchTouchEvent', { type, touchPoints:p }), bad = [];   // a touchMove without a finger lifts it
        const s = await now(page), id = s.list[1], to = s.xi[3], far = s.xi[6], g = await grass(page);
        for (const [name, p] of [['the grass', g], ['another shirt', await centre(page, cardSel(page, far))], ['a bench card', await centre(page, cardSel(page, s.list[4]))]]) {
          await page.evaluate(() => { const X = window.__tryline, U = X.coach; U.sheetCancel(); if (U.sheetState().note && U.sheetState().note.undo) U.sheetUndo(); while (U.sheetState().page) U.sheetPage(1); });
          const a = { ...await centre(page, cardSel(page, id)), id:1 }, b = { ...await centre(page, cardSel(page, to)), id:1 }, q = { ...p, id:2 };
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
        await page.evaluate(() => window.__tryline.coach.sheetCancel()); const lost = await centre(page, cardSel(page, s1.xi[1]));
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
      for (const union of ['ENG', 'FRA', 'ESP', 'ITA', 'JPN']) {
        const o = await at(568, 320, true, union), { page } = o;
        const pages = who === 'a club' ? await page.evaluate(() => window.__tryline.coach.benchView().pages) : 1, wrong = [];
        for (let p = 0; p < pages; p++) {
          wrong.push(...await page.evaluate(() => { const X = window.__tryline, U = X.coach, j = X.club.jobOf(); return [...document.querySelectorAll('#hz-blist .hz-pl')].filter(c => { const n = c.querySelector('.hz-no'), r = n.getBoundingClientRect(), b = c.getBoundingClientRect(), m = c.querySelector('.hz-nm').getBoundingClientRect(); return !(n.offsetParent && r.width > 0 && n.textContent === String(U.man(j, +c.dataset.id).pos) && parseFloat(getComputedStyle(n).fontSize) >= 10 && r.left >= b.left && r.right <= m.left + 0.5 && r.bottom <= b.bottom); }).map(c => c.textContent.replace(/\s+/g, ' ').trim()); }), ...await cut()(page));
          if (pages > 1) { await tapAt(o, await centre(page, '#hz-next')); await wait(40); }
        }
        ok(!wrong.length, `${who}, ${union} 568x320: every bench card shows its player's own shirt, their name whole beside it${wrong.length ? ': ' + wrong.slice(0, 4).join('; ') : ''}`);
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
    if (process.env.ONLY === 'club') return;               // while working on them: the club's alone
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
    // three small faults on a small phone (24 Dec 2026): Meilleur choix over the ×, Cansado at 9px beside the arrow, the star and the boot, and
    // Tallonatore against the first card of its row. Every fitness word with every mix of marks on every shirt, in five languages at three sizes
    for (const union of ['ENG', 'FRA', 'ESP', 'ITA', 'JPN']) await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
      const o = await open(w, h, true, union), { page } = o, who = `${union} ${w}x${h}`;
      const r = await page.evaluate(async () => {
        const U = window.__tryline.coach, j = U.get(), bad = new Set(), box = e => e.getBoundingClientRect(), all = q => [...document.querySelectorAll(q)], still = () => new Promise(z => setTimeout(z, 60)); let cards = 0;
        const look = () => { for (const e of all('#s-coach-sheet .hz-fit [data-hfit]')) { if (!e.offsetParent) continue; cards++;
          const row = e.closest('.hz-marks, .sub'), card = e.closest('.hz-pl, .hz-who'), last = box([...row.children].filter(x => x.offsetParent || x.getClientRects().length).pop()), rt = card.querySelector('.hz-rt'), R = rt && box(rt), px = parseFloat(getComputedStyle(e).fontSize);
          const cut = e.scrollWidth > e.clientWidth + 0.5 || last.right > box(card).right - 2, over = R && last.right > R.left - (card.matches('.hz-onb') ? 4 : -0.5) && last.top < R.bottom - 3 && last.bottom > R.top + 3;
          if (px < 11 || cut || over) bad.add(`${e.textContent} ${px}px${cut ? ' cut' : ''}${over ? ' over the rating' : ''}`); } };
        const xi = U.sheet(j).xi.slice(), sk = xi.map(id => U.man(j, id).sk);
        for (const fit of [0, 1, 2]) for (const form of [0, 1]) for (const star of [0, 1]) for (let k = 0; k < xi.length; k++) {   // the stars from the kicker's shirt on, so the kicker has one too
          for (const m of U.squadMen(j)) { m.fit = fit; m.form = form; } xi.forEach((id, i) => { U.man(j, id).sk = sk[i].map(() => (star && i >= k ? 100 : 50)); });
          U.kicker(xi[k]); U.sheetDraw(); await null; look();
        }
        for (const m of U.bench(j)) m.knock = true; U.sheetDraw(); await null; look(); for (const m of U.bench(j)) m.knock = false; U.sheetDraw();   // the bench's longest word, Acciaccato
        U.sheetTap(xi[4]); await still(); look();
        const tag = document.querySelector('#hz-tray .tag'), x = box(document.getElementById('hz-x')).left - box(tag).right;
        U.sheetCancel(); U.squadOpen(); await still();
        const gaps = all('#hq-cols .hq-col').map(c => { const l = c.querySelector('.hq-head .lbl'), q = document.createRange(); q.selectNodeContents(l); const L = box(q), m = box(c.querySelector('.hq-man')); return m.top >= L.bottom ? null : [m.left - L.right, l.textContent]; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
        return { cards, bad:[...bad], tag:tag.textContent, x, gap:gaps[0] || null, beside:gaps.length };
      });
      ok(r.cards > 1000 && !r.bad.length, `${who}: every fitness word whole at 11px or more beside any marks (${r.cards} looked at${r.bad.length ? '; ' + r.bad.slice(0, 5).join('; ') : ''})`);
      ok(r.tag && r.x >= 3, `${who}: "${r.tag}" clear of the × (${r.x.toFixed(1)}px)`);
      ok(w > 620 ? !r.beside : r.beside === 7 && r.gap[0] >= 3, `${who}: the squad's shirt names clear of the first card${r.gap ? ` (nearest ${r.gap[1]}, ${r.gap[0].toFixed(1)}px)` : ', which is under them'}`);
      ok(!o.errors.length, `${who}: no page errors (${o.errors.join('; ')})`);
      await o.ctx.close();
    }));
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach's match-day sheet: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
