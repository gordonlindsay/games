// Several players on one phone (src/players.js, 20 Dec 2026: the owner's "Separate branch needed for player setup with new game or new profile on
// existing saves", and his choice, "Several players"). What is checked, and why: nothing of a family's saves may ever be lost or mixed.
//  1. a phone with one player keeps its storage byte for byte: a launch and a save write tryline.v1 alone, the same text, with no who
//  2. today's save into player 1 (real-shaped saves, each made by the game: a fresh phone, a career, a Head Coach job, a championship, Kids
//     with a rating, a Full Game purchase, an old Not Say): the backup the exact text, every field equal, and doing it twice changes nothing
//  3. p1, p2, p1: every player's field as it was, the phone's settings and purchases carried, a refund never brought back
//  4. two players kept apart: a new player's game is a new phone's, with the union of the player who added them
//  5. a crash after every write, and a full phone at every write, in each sequence (the first Add Player, a change, Add Player, Cancel and
//     Remove): no player lost, the active one the one tryline.v1 names, and a second launch changing nothing
//  6. nothing saved once a change is committed; 7. no change mid-match, mid-drill or before the app's copy has settled
//  8. the app's copy: the order (parked saves, tryline.v1, the index, removals), every point of that order put back into an empty web view,
//     a key put back only where the web view lacks it, tryline.v1 last, the copy that comes late, nothing before Preferences answers, and a
//     phone with one player making exactly the calls it made before
//  9. (with the setup) a new player's setup, its Cancel, the home and Play a Quick Match ending it, a union in another language
//  10. Remove: never the active player or the last, finished at the next launch, an unlisted key never deleted
//  11. the index's guard; 12. names; 13. badges; 15. the size budget; 17. two tabs on one phone (one changes player, the other must not
//     write its game over the new one's); 18. a long name (twelve wide letters, twelve kana) whole on Who's Playing? in every language
// Each launch of the game it needs runs in a Node process of its own (--page), as a reload gives a page of its own: nothing of one
// player's can be left in the next one's globals there. node tools/players.mjs   Exits 1 on any failure.
import { langs } from './langs.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';

const SELF = fileURLToPath(import.meta.url);
const json = JSON.stringify;

/* ---------- a page: one launch of the game in a process of its own ---------- */
if (process.argv[2] === '--page') {
  const job = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  process.env.SEED ??= '71';
  const { T } = await import('./harness.mjs');
  const mem = new Map(Object.entries(job.mem || {})), ses = new Map(Object.entries(job.session || {})), writes = [];
  globalThis.localStorage = {
    getItem:k => (mem.has(k) ? mem.get(k) : null),
    setItem:(k, v) => { if (job.refuse && job.refuse.includes(k)) throw new Error('QuotaExceededError'); writes.push(['set', k]); mem.set(k, String(v)); },
    removeItem:k => { writes.push(['rm', k]); mem.delete(k); },
    key:i => [...mem.keys()][i] ?? null, get length() { return mem.size; },
  };
  globalThis.sessionStorage = { getItem:k => (ses.has(k) ? ses.get(k) : null), setItem:(k, v) => { ses.set(k, String(v)); }, removeItem:k => { ses.delete(k); } };
  let reloads = 0;
  T.players.setReload(() => { reloads++; }); T.lang.setReload(() => { reloads++; });
  const said = []; T.players.setSay(s => said.push(s));
  T.players.reset();
  { const s = T.debug.settings(); s.tut = []; s.tips = []; s.drillSeen = []; }   // the game's own defaults: the harness plays as someone who has seen every tutorial, and a page here is a new launch
  T.teams.load();                                            // as start() does first
  T.lang.setUnion(T.debug.settings().union);                 // then the save's union, as start() does
  const out = {};
  for (const step of job.steps || []) await new Function('T', 'out', `return (async () => { ${step} })();`)(T, out);
  for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r));
  const D = T.debug, X = T.teams, own = o => JSON.parse(json(o ?? null));
  out.mem = Object.fromEntries(mem); out.session = Object.fromEntries(ses); out.reloads = reloads; out.writes = writes; out.said = said;
  out.state = { settings:own({ ...D.settings() }), champ:own(X.champ()), career:own(T.career.get()), coach:own(T.coach.get()), cup:own(T.cups.get()),
    locker:own(T.locker.state()), form:own(T.home.form.get()), profile:own(T.profile.get()), custom:own(X.custom()), bought:own(T.store.bought()), records:own(T.awards.values()),
    players:own(T.players.list()), first:T.profile.first(), union:T.lang.union() };
  process.stdout.write('\n@@' + json(out) + '\n');
  process.exit(0);
}

let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } if (process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-players-'));
let pageN = 0;
/* One launch: storage in, the steps run (JavaScript with T, the game's handle, and out to report into), storage and the game's state out. */
function page(mem, steps = [], o = {}) {
  const f = path.join(tmp, `page-${++pageN}.json`);
  fs.writeFileSync(f, json({ mem:mem || {}, steps, session:o.session || {}, refuse:o.refuse || null }));
  const r = spawnSync(process.execPath, [SELF, '--page', f], { encoding:'utf8', env:{ ...process.env, SEED:'71' }, maxBuffer:256*1024*1024 });
  const at = (r.stdout || '').lastIndexOf('\n@@');
  if (at < 0) { console.log('FAIL a page did not run:', (r.stderr || r.stdout || '').slice(-1500)); failed++; return { mem:{}, state:{}, writes:[], said:[], session:{} }; }
  return JSON.parse(r.stdout.slice(at + 3));
}
const V1 = 'tryline.v1', IDX = 'tryline.players', BAK = 'tryline.v1.before-players', K = id => 'tryline.p.' + id;
const same = (a, b) => json(a) === json(b);
const parse = t => { try { return JSON.parse(t); } catch (e) { return null; } };
const minusWho = t => { const s = parse(t); if (s) delete s.who; return s; };
const keysOf = mem => Object.keys(mem).sort().join();

/* ---------- the fixtures: real-shaped saves, each made by the game in a launch of its own ---------- */
/* A save the game made, then read and written back once by a launch: a phone's save has been through many, and a fresh championship's
   fields come back in cleanChamp's order (its id last), so only a save read back once is the same text at every launch after. */
const made = steps => page(page({}, [...steps, 'T.teams.save();']).mem, ['T.teams.save();']).mem[V1];
const FIX = {
  'a fresh phone':null,
  'a career':made(["T.career.start({ name:'Sam', pos:'B', num:7, club:T.teams.CLUBS[0] });"]),
  'a Head Coach job':made(["T.coach.start({ nat:'ENG', cat:'men', seed:5 });"]),
  'a championship':made(['T.teams.newChamp(T.teams.CLUBS[0], T.teams.CLUBS.slice(1, 6));']),
  'Kids with a rating':made(['const s = T.debug.settings(); s.kids = true; s.diff = 0; s.kidsR = 0.42; s.kidsTop = 2; s.played = 6;']),
  'a Full Game purchase':made(["T.store.setBought(['tryline.full']);"]),
  'an old Not Say':made(["T.profile.set({ age:'junior', gender:'na', look:null }); T.debug.settings().cat = 'men';"]),
};
ok(Object.entries(FIX).every(([k, v]) => k === 'a fresh phone' || (typeof v === 'string' && v.length > 20)), 'every fixture was made by the game: ' + Object.entries(FIX).map(([k, v]) => k + ' ' + (v ? v.length : 0)).join(', '));
ok(parse(FIX['a career']).career && parse(FIX['a Head Coach job']).coach && parse(FIX['a championship']).champ && parse(FIX['Kids with a rating']).settings.kidsR === 0.42 && parse(FIX['a Full Game purchase']).store.owned[0] === 'tryline.full' && parse(FIX['an old Not Say']).profile.gender === 'na', 'each fixture holds what it is named for');

// ---------- 1. a phone with one player: its storage as it was, byte for byte ----------
for (const [what, text] of Object.entries(FIX)) {
  if (!text) continue;
  const a = page({ [V1]:text }, ['T.teams.save();']);
  ok(keysOf(a.mem) === V1 && a.mem[V1] === text && a.writes.every(([, k]) => k === V1), `${what}: a launch and a save write tryline.v1 alone, the same text (${a.writes.length} writes)`);
  ok(!('who' in parse(a.mem[V1])) && a.state.players === null, `${what}: no who and no index`);
  const b = page(a.mem, ['T.teams.save();']);
  ok(same(b.mem, a.mem), `${what}: and a second launch the same again`);
}
{
  const a = page({}, ['T.teams.save();']), named = page(a.mem, ["T.profile.set({ ...T.profile.get(), name:'Ann' }); T.teams.save();"]);
  const was = parse(a.mem[V1]), now = parse(named.mem[V1]);
  ok(keysOf(named.mem) === V1 && same(now.profile, { age:null, gender:null, look:null, name:'Ann' }) && same({ ...now, profile:undefined }, { ...was, profile:undefined }), 'a name given adds the profile field with the name, and nothing else changes');
  ok(!('profile' in was) && page(named.mem, []).state.profile.name === 'Ann', 'a save with no name has no profile field still, and one with a name reads it back');
}

// ---------- 2. today's one save into player 1 ----------
const IDX1 = json({ v:1, on:'p1', n:1, list:[{ id:'p1', c:0 }], gone:[] }), IDX1B = json({ v:1, on:'p1', n:1, list:[{ id:'p1', c:0 }], gone:[], b:'p1' });
for (const [what, text] of Object.entries(FIX)) {
  const mem = text ? { [V1]:text } : {};
  const a = page(mem, ['out.ok = T.players.ensure();']);
  ok(a.ok === true && a.mem[IDX] === (text ? IDX1B : IDX1), `${what}: player 1 made, the index exact${text ? ', the backup theirs (b)' : ''}`);
  if (text) {
    ok(a.mem[BAK] === text, `${what}: the backup is the save's exact text`);
    ok(a.mem[V1] === text.slice(0, -1) + ',"who":"p1"}', `${what}: tryline.v1 is the same text with who added at its end`);
    ok(same(minusWho(a.mem[V1]), parse(text)), `${what}: every field equal`);
    const before = page(mem, []).state, after = page(a.mem, []).state;
    ok(same({ ...before, players:null, first:null }, { ...after, players:null, first:null }), `${what}: the game the save gives is the same in every part (settings, championship, career, Head Coach, cup, Locker, form, profile, teams, purchases, records)`);
  } else ok(!(BAK in a.mem) && parse(a.mem[V1]).who === 'p1', `${what}: no backup (there was no save), and its first save is player 1's`);
  const b = page(a.mem, ['out.ok = T.players.ensure(); T.teams.save();']), c = page(b.mem, ['T.teams.save();']);
  ok(b.ok === true && same(b.mem, a.mem) && same(c.mem, a.mem), `${what}: done twice, and launched and saved twice more, nothing changes`);
}
{
  const text = FIX['a career'], a = page({ [V1]:text }, ['out.ok = T.players.ensure();'], { refuse:[BAK] });
  ok(a.ok === false && keysOf(a.mem) === V1 && a.mem[V1] === text, 'a backup that cannot be written: nothing is changed, and player 1 is not made');
  const b = page({ [V1]:text }, ['out.ok = T.players.ensure();'], { refuse:[IDX] });
  ok(b.ok === false && b.mem[V1] === text && b.mem[BAK] === text && !(IDX in b.mem), 'an index that cannot be written: the save as it was, its backup kept');
}

/* ---------- a family: Ann (p1), Ben (p2) and Cat (p3), each with something of their own ---------- */
const named = (name, more) => `T.profile.set({ ...T.profile.get(), age:'adult', name:'${name}' }); ${more || ''}`;
const ANN = made([named('Ann', "T.career.start({ name:'Ann', pos:'B', num:7, club:T.teams.CLUBS[0] }); T.debug.settings().union = 'FRA'; T.debug.settings().diff = 2;")]);
/* Add Player from a page: the new player's save and the change to it, then that new page; then its setup ended with a name. */
function addPlayer(mem, name, steps = []) {
  const a = page(mem, ['out.ok = T.players.add();']);
  const b = page(a.mem, [`out.first = T.profile.first(); T.players.setupDone(); ${named(name)} ${steps.join(' ')} T.teams.save();`], { session:a.session });
  return { add:a, page:b };
}

// ---------- 3 and 4. two players kept apart, and a round trip ----------
{
  const fresh = page({}, []).state;
  const A = page({ [V1]:ANN }, [
    'T.teams.newChamp(T.teams.CLUBS[0], T.teams.CLUBS.slice(1, 6));',
    "T.coach.start({ nat:'ENG', cat:'men', seed:5 });",
    "T.cups.set(T.cups.cupNew('world', { user:T.teams.NATIONS[0] }));",
    "T.home.form.set([{ k:'c:FAR', w:2, d:0, l:1, last:'WLW' }]);",
    "T.teams.custom().push({ key:'my0', name:'Farnham Minis', id:'FAN', kit:'#123456', trim:'#abcdef', custom:true, pace:3, power:3, handling:3, kicking:3, stamina:3 });",
    'T.awards.read({ [T.awards.all[0].key]:5 });',
    "const L = T.locker.state(); L.drills = ['egg']; L.ball = T.locker.BALLS[1] ? T.locker.BALLS[1].id : L.ball;",
    "T.store.setBought(['tryline.full']); const s = T.debug.settings(); s.sound = false; s.cam = 3; s.camPick = true; s.tut = ['pass', 'tackle']; s.tips = ['step']; s.drillSeen = ['egg']; s.played = 9;",
    'T.teams.save();']);
  A.mem = page(A.mem, ['T.teams.save();']).mem;               // read back once, as a phone's save has been
  const sA = page(A.mem, []).state;                          // Ann's game as a launch reads it back
  ok(sA.champ && sA.career && sA.coach && sA.cup && sA.form.length && sA.custom.length && Object.keys(sA.records).length && sA.locker.drills.length && sA.bought.length, 'Ann has a championship, a career, Head Coach, a cup, form, a team made, a record, a Locker and the Full Game');
  const { add, page:B } = addPlayer(A.mem, 'Ben');
  ok(add.ok === true && add.reloads === 1 && add.session['tryline.quiet'] === '1', 'Add Player: made, and the page loads again (Who\'s Playing? not asked after it)');
  ok(add.mem[BAK] === A.mem[V1] && parse(add.mem[V1]).who === 'p2' && parse(add.mem[K('p1')]).who === 'p1' && minusWho(add.mem[K('p1')]) && same(minusWho(add.mem[K('p1')]), minusWho(A.mem[V1])), 'Ann\'s save parked as it was, the backup her exact text, Ben\'s in tryline.v1');
  ok(B.first === true, 'the new player is a first launch: the setup runs in their own game');
  const sB = B.state, mine = ['champ', 'career', 'coach', 'cup', 'form', 'custom', 'records', 'locker'];
  ok(mine.every(k => same(sB[k], fresh[k])), 'nothing of Ann\'s is in Ben\'s game: ' + mine.filter(k => !same(sB[k], fresh[k])).join(', '));
  ok(sB.settings.played === 0 && sB.settings.tut.length === 0 && sB.settings.tips.length === 0 && sB.settings.drillSeen.length === 0 && sB.settings.myClubLegacy === false && sB.settings.myClub === null && sB.settings.diff === fresh.settings.diff && !sB.settings.kids, 'Ben starts as a new phone does: the gentler start, every tutorial, no club, no Farnham');
  ok(sB.settings.union === 'FRA' && sB.union === 'FRA', 'Ann\'s union seeded for Ben, so a family\'s language carries over (Skip on Your Union keeps it)');
  ok(sB.settings.sound === false && sB.settings.cam === 3 && sB.settings.camPick === true && same(sB.bought, ['tryline.full']), 'the phone\'s Sound, camera and the Full Game carried to Ben');
  ok(sB.profile.name === 'Ben' && sB.players.list.length === 2 && sB.players.on === 'p2' && !sB.players.list[1].fresh, 'Ben is player 2, his setup ended');
  // Ben plays, then a refund comes, then back to Ann
  const B2 = page(B.mem, ["const s = T.debug.settings(); s.diff = 0; s.commentary = true; s.sound = true; T.store.setBought([]); T.teams.newChamp(T.teams.CLUBS[2], T.teams.CLUBS.slice(3, 8)); T.teams.save(); out.ok = T.players.switch('p1');"]);
  ok(B2.ok === true && B2.reloads === 1 && parse(B2.mem[V1]).who === 'p1' && parse(B2.mem[K('p2')]).who === 'p2' && !(K('p1') in B2.mem), 'Switch Player to Ann: hers in tryline.v1, Ben\'s parked, her parked copy gone');
  const A2 = page(B2.mem, []).state;
  ok(['champ', 'career', 'coach', 'cup', 'form', 'custom', 'records', 'locker', 'profile'].every(k => same(A2[k], sA[k])), 'back on Ann: every field of hers as she left it');
  const own = s => { const o = { ...s }; for (const k of ['sound', 'commentary', 'cam', 'camPick', 'twoHints', 'twoDiff', 'sduel']) delete o[k]; return o; };
  ok(same(own(A2.settings), own(sA.settings)), 'her settings as she left them, but the phone\'s');
  ok(A2.settings.sound === true && A2.settings.commentary === true && A2.settings.cam === 3, 'the phone\'s Sound and Commentary, set while Ben played, carried back');
  ok(same(A2.bought, []), 'a refund while Ben played is not brought back by Ann\'s save');
  const B3 = page(page(page(B2.mem, ["out.ok = T.players.switch('p2');"]).mem, []).mem, []).state;
  ok(B3.champ && B3.champ.teams[B3.champ.user].id === page({}, ['out.id = T.teams.CLUBS[2].id;']).id && B3.settings.diff === 0 && B3.profile.name === 'Ben' && B3.career === null, 'and Ben again: his championship and Difficulty, and no career of Ann\'s');
}

// ---------- 5. a crash after every write, and a full phone at every write ----------
/* In this process: the game's storage frozen after N writes (the phone switched off: nothing after it is kept), or refusing only write N
   (full), then two launches. Each player is known by a mark in their save (their name), wherever their save is. */
{
  const { T } = await import('./harness.mjs');
  const P = T.players, X = T.teams;
  let mem = new Map(), n = 0, freeze = Infinity, full = -1;
  const w = () => { n++; if (n === full) throw new Error('QuotaExceededError'); if (n > freeze) throw new Error('off'); };
  globalThis.localStorage = { getItem:k => (mem.has(k) ? mem.get(k) : null), setItem:(k, v) => { w(); mem.set(k, String(v)); }, removeItem:k => { w(); mem.delete(k); }, key:i => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  P.setReload(() => {}); P.setSay(() => {});
  const save = (name, who) => json({ settings:{ myClubLegacy:false, played:3 }, champ:null, custom:[], champHistory:[], seasonSerial:0, career:null, importLeague:null, profile:{ age:'adult', gender:null, look:null, name }, ...(who ? { who } : {}) });
  const three = () => new Map([[V1, save('Ann', 'p1')], [K('p2'), save('Ben', 'p2')], [K('p3'), save('Cat', 'p3')], [IDX, json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] })]]);
  const BASES = {
    'the first Add Player':{ mem:() => new Map([[V1, save('Ann')]]), act:() => P.add(), keep:['Ann'] },
    'the first player made alone':{ mem:() => new Map([[V1, save('Ann')]]), act:() => P.ensure(), keep:['Ann'] },
    'a change':{ mem:three, act:() => P.switch('p2'), keep:['Ann', 'Ben', 'Cat'] },
    'Add Player':{ mem:three, act:() => P.add(), keep:['Ann', 'Ben', 'Cat'] },
    'Cancel':{ mem:() => { const m = three(); m.set(K('p1'), save('Ann', 'p1')); m.set(V1, json({ settings:{ myClubLegacy:false }, profile:{ age:null, gender:null, look:null }, who:'p4' })); m.set(IDX, json({ v:1, on:'p4', n:4, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }, { id:'p4', c:3, fresh:1, prev:'p1' }], gone:[] })); return m; }, act:() => P.cancel(), keep:['Ann', 'Ben', 'Cat'] },
    'Remove':{ mem:three, act:() => P.remove('p3'), keep:['Ann', 'Ben'] },
    'Remove with the backup':{ mem:() => { const m = three(); m.set(V1, save('Ben', 'p2')); m.set(K('p1'), save('Ann', 'p1')); m.delete(K('p2')); m.set(BAK, save('Ann')); m.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[], b:'p1' })); return m; }, act:() => P.remove('p1'), keep:['Ben', 'Cat'] },
  };
  const nameIn = t => { const s = parse(t); return s && s.profile && s.profile.name; };
  const where = name => [...mem.keys()].filter(k => (k === V1 || /^tryline\.p\./.test(k)) && nameIn(mem.get(k)) === name);
  const run = async (b, f, q) => { mem = b.mem(); P.reset(); n = 0; freeze = Infinity; full = -1; X.load(); n = 0; freeze = f; full = q; try { b.act(); } catch (e) { /* the phone went off */ } for (let i = 0; i < 4; i++) await new Promise(r => setImmediate(r)); freeze = Infinity; full = -1; };
  const settle = () => { P.reset(); X.load(); const once = json([...mem]); P.reset(); X.load(); return once === json([...mem]); };
  let cases = 0;
  for (const [what, b] of Object.entries(BASES)) {
    await run(b, Infinity, -1);
    const total = n, bad = [];
    for (let f = 0; f <= total; f++) for (const q of [-1, f + 1]) {
      if (q > total) continue;
      await run(b, q > 0 ? Infinity : f, q);
      const twice = settle(), list = P.list(), who = parse(mem.get(V1)) && parse(mem.get(V1)).who;
      const lost = b.keep.filter(nm => !where(nm).length), listed = !list || list.list.every(e => e.id === list.on || mem.has(K(e.id)));
      const onOk = !list || !who || who === list.on, parkedNames = list ? list.list.filter(e => e.id !== list.on).map(e => nameIn(mem.get(K(e.id)))) : [];
      const everyone = !list || b.keep.every(nm => (nameIn(mem.get(V1)) === nm) || parkedNames.includes(nm));
      cases++;
      if (!(twice && !lost.length && listed && onOk && everyone)) bad.push(`${q > 0 ? 'full at' : 'off after'} write ${q > 0 ? q : f}: ${!twice ? 'a second launch changed storage; ' : ''}${lost.length ? 'lost ' + lost.join() + '; ' : ''}${!listed ? 'a listed player with no save; ' : ''}${!onOk ? 'the active player not tryline.v1\'s; ' : ''}${!everyone ? 'a player not in the index; ' : ''}`);
    }
    ok(!bad.length, `${what}: ${total} writes; the phone off after each, and full at each: no player lost, each listed, the active one tryline.v1's, a second launch changing nothing${bad.length ? ' (' + bad.join(' | ') + ')' : ''}`);
  }
  ok(cases > 60, `${cases} cases`);

  // 6. the leaving guard: once tryline.v1 is the next player's, nothing is saved before the reload
  {
    mem = three(); P.reset(); X.load(); n = 0;
    let reloaded = 0; P.setReload(() => { reloaded++; });
    ok(P.switch('p2') === true && P.leaving() === true, 'a change committed');
    const text = mem.get(V1); X.save(); T.debug.settings().diff = 2; X.save();
    ok(mem.get(V1) === text && nameIn(text) === 'Ben', 'save() after it writes nothing: Ben\'s save is not overwritten with Ann\'s game');
    await new Promise(r => setImmediate(r));
    ok(reloaded === 1, 'and the page loads again');
    P.reset(); P.setReload(() => {});
  }
  // 7. refused mid-match, mid-drill, and before the app's copy has settled
  {
    mem = three(); P.reset(); X.load();
    T.debug.startMatch(X.CLUBS[0], X.CLUBS[1], false);
    ok(P.switch('p2') === false && P.add() === false && nameIn(mem.get(V1)) === 'Ann', 'no change and no Add Player in a match');
    T.debug.exitMatch(); T.debug.goHome();
    T.practice.start('defend');
    ok(P.switch('p2') === false && P.add() === false && nameIn(mem.get(V1)) === 'Ann', 'nor in a drill');
    T.practice.leave(); T.debug.goHome();
    const N = T.native.state(), was = { ...N };
    globalThis.Capacitor = { isNativePlatform:() => true, Plugins:{} };
    N.ready = true; N.hold = true;
    ok(P.ready() === false && P.switch('p2') === false && P.add() === false && P.remove('p3') === null && mem.has(K('p3')), 'nor in the app before Preferences has answered, nor a removal');
    N.hold = false; N.late = '{}';
    ok(P.ready() === false && P.switch('p2') === false && P.remove('p3') === null && mem.has(K('p3')), 'nor while a copy that came late waits to go back');
    N.late = null;
    ok(P.ready() === true, 'and once it has settled, a change may go ahead');
    delete globalThis.Capacitor; Object.assign(N, was);
    ok(P.ready() === true && P.switch('p2') === true, 'in a browser, ready at once');
    P.reset();
  }

  // 10. Remove: never the active player nor the last; gone finished at the next launch; an unlisted key never deleted
  {
    mem = three(); mem.set('tryline.p.p9', save('Zed', 'p9')); P.reset(); X.load();
    ok(P.remove('p1') === null && mem.has(V1) && P.list().list.length === 3, 'the active player cannot be removed');
    const done = P.remove('p3');
    ok(done && typeof done.then === 'function' && !mem.has(K('p3')) && !P.list().list.some(e => e.id === 'p3'), 'another player removed: their save gone, and out of the index');
    await done;
    ok(P.list().gone.length === 0 && parse(mem.get(IDX)).gone.length === 0, 'and the index, once the copy has let go, with no gone');
    P.remove('p2'); await new Promise(r => setImmediate(r));
    ok(P.list().list.length === 1 && P.remove('p1') === null, 'never the last');
    ok(mem.has('tryline.p.p9'), 'a parked save the index does not list is never deleted');
    // a player with no name goes by their id's number, never their place (the review, 20 Dec 2026: removing Player 2 renamed Player 3)
    mem = three(); mem.set(K('p2'), save('', 'p2')); mem.set(K('p3'), save('', 'p3')); P.reset(); X.load();
    const label = () => P.saves().map(x => (x.name || 'Player ' + x.num) + '/' + P.initial(x.name, x.num)).join();
    ok(label() === 'Ann/A,Player 2/2,Player 3/3', 'unnamed players: Player 2 and Player 3, badges 2 and 3 (' + label() + ')');
    await P.remove('p2');
    ok(label() === 'Ann/A,Player 3/3', 'Player 2 removed: Player 3 is still Player 3, badge 3 (' + label() + ')');
    mem = three(); mem.set(IDX, json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }], gone:['p3'] })); P.reset(); X.load();
    ok(!mem.has(K('p3')) && same(P.list().gone, []) && P.list().list.length === 2, 'a removal cut short is finished at the launch');
    mem = three(); mem.set(IDX, json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:['p1'] })); P.reset(); X.load();
    ok(mem.has(V1) && nameIn(mem.get(V1)) === 'Ann' && P.list().gone.length === 0, 'and never for the active player: that removal is cancelled');
    // the backup goes with the player it was made from, and only with them (the review, 20 Dec 2026: Remove left player 1's game in it)
    const fam = () => { const m = three(); m.set(V1, save('Ben', 'p2')); m.set(K('p1'), save('Ann', 'p1')); m.delete(K('p2')); m.set(BAK, save('Ann')); m.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[], b:'p1' })); return m; };
    mem = fam(); P.reset(); X.load();
    await P.remove('p3');
    ok(mem.get(BAK) === save('Ann') && P.list().b === 'p1', 'Cat removed: the backup, Ann\'s, stays');
    await P.remove('p1');
    ok(!mem.has(BAK) && !mem.has(K('p1')) && !('b' in parse(mem.get(IDX))) && same(Object.keys(parse(mem.get(IDX))), ['v', 'on', 'n', 'list', 'gone']) && !keysOf(mem).includes('Ann') && ![...mem.values()].some(v => v.includes('"Ann"')), 'Ann removed: her parked save and the backup gone, nothing of hers or her name left on the phone');
    mem = fam(); mem.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p2', c:1 }, { id:'p3', c:2 }], gone:['p1'], b:'p1' })); P.reset(); X.load();
    ok(!mem.has(BAK) && !mem.has(K('p1')) && same(P.list().gone, []) && !('b' in P.list()), 'a removal of Ann cut short: finished at the launch, the backup with it');
    mem = fam(); mem.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] })); P.reset(); X.load();
    await P.remove('p1');
    ok(mem.get(BAK) === save('Ann'), 'an index with no b (whose backup it is not known): the backup is never removed');
    mem = new Map([[V1, save('Ann')], [BAK, save('Zed')]]); P.reset(); X.load(); P.ensure();
    ok(!('b' in P.list()) && mem.get(BAK) === save('Zed'), 'a backup already here from another save is never taken for this player\'s');
  }

  // 11. the index's guard
  {
    const C = P.clean;
    ok(C(parse(save('Ann'))) === null && C(null) === null && C([]) === null && C({ v:1, on:'p1', n:1, list:[] }) === null && C({ v:2, on:'p1', n:1, list:[{ id:'p1', c:0 }] }) === null, 'a save\'s JSON, nothing, a list and an empty or unknown index are refused');
    ok(C({ v:1, on:'p2', n:1, list:[{ id:'p1', c:0 }] }) === null && C({ v:1, on:'p1', n:1, list:[{ id:'p1', c:0 }, { id:'p1', c:1 }] }) === null && C({ v:1, on:'p1', n:2, list:[{ id:'p1', c:0 }, { id:'p2', c:0 }] }) === null && C({ v:1, on:'p1', n:1, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }] }) === null && C({ v:1, on:'x', n:1, list:[{ id:'x', c:0 }] }) === null, 'an active player not listed, an id twice, a colour twice, an id past n, a bad id: refused');
    // more than six (re-pinned 20 Dec 2026, the review: a newer build's seven lost a save): read, never dropped; colours round again past six only
    const seven = { v:1, on:'p7', n:7, list:Array.from({ length:7 }, (_, i) => ({ id:'p' + (i + 1), c:i % 6 })), gone:[] };
    ok(same(C(seven), seven) && C({ ...seven, list:seven.list.map((e, i) => ({ ...e, c:i === 6 ? 2 : e.c })) }) !== null && C({ v:1, on:'p1', n:2, list:[{ id:'p1', c:0 }, { id:'p2', c:0 }] }) === null, 'seven read as they are; a colour again only once all six are used');
    {
      const m = new Map([[V1, save('Gus', 'p7')], [IDX, json(seven)]]);
      for (let i = 1; i <= 6; i++) m.set(K('p' + i), save(['Ann', 'Ben', 'Cat', 'Dee', 'Eve', 'Fay'][i - 1], 'p' + i));
      mem = m; P.reset(); X.load();
      ok(P.list().on === 'p7' && P.list().list.length === 7 && parse(mem.get(V1)).who === 'p7', 'a newer build\'s seven, Gus (p7) playing: all seven kept, Gus the one playing');
      ok(P.add() === false, 'and this build adds no eighth');
      P.reset(); X.load(); P.switch('p2'); P.reset(); X.load();
      ok(nameIn(mem.get(K('p7'))) === 'Gus' && nameIn(mem.get(V1)) === 'Ben' && ['Ann', 'Cat', 'Dee', 'Eve', 'Fay'].every((nm, i) => nameIn(mem.get(K('p' + [1, 3, 4, 5, 6][i]))) === nm), 'a change to Ben: Gus parked as himself, every other save where it was (the review\'s case lost Ann)');
      mem = new Map([...m].filter(([k]) => k !== IDX)); mem.set(IDX, '{lost'); P.reset(); X.load();
      ok(P.list().on === 'p2' && P.list().list.length === 7 && nameIn(mem.get(V1)) === 'Ben', 'and an index that cannot be read, made again from the seven saves: seven, Ben (tryline.v1\'s) playing');
    }
    ok(same(C({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p3', c:5, fresh:1, prev:'p1', junk:1 }], gone:['p2', 'bad'] }), { v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p3', c:5, fresh:1, prev:'p1' }], gone:['p2'] }), 'a good one read back, anything else dropped');
    mem = three(); mem.set(IDX, '{broken'); P.reset(); X.load();
    ok(mem.get('tryline.players.bad') === '{broken' && P.list() && P.list().on === 'p1' && same(P.list().list.map(e => e.id), ['p1', 'p2', 'p3']), 'an index that cannot be read: set aside, and made again from the saves, the active one tryline.v1\'s');
    mem.set(IDX, 'junk again'); P.reset(); X.load();
    ok(mem.get('tryline.players.bad') === '{broken', 'set aside once, never overwritten');
    mem = new Map([[V1, save('Ann')], [IDX, save('Ann')]]); P.reset(); X.load();
    ok(P.list() === null && mem.get(V1) === save('Ann'), 'a save\'s JSON where the index should be (a stand-in that answers every key with one): no players made, the save untouched');
    // tryline.v1 that cannot be read (re-pinned 20 Dec 2026, the review: it used to open the first readable parked save, another player's)
    mem = three(); mem.set(V1, '{cut sho');
    const cut = page(Object.fromEntries(mem), ['out.name = T.profile.get().name || null; T.teams.save();']);   // a launch of its own: a page's globals start fresh
    ok(cut.mem['tryline.v1.broken.p1'] === '{cut sho' && cut.state.players.on === 'p1' && same(cut.state.players.list.map(e => e.id), ['p1', 'p2', 'p3']) && nameIn(cut.mem[K('p2')]) === 'Ben' && nameIn(cut.mem[K('p3')]) === 'Cat' && cut.name === null, 'tryline.v1 that cannot be read: set aside as Ann\'s, Ann still the one playing (a fresh game, as one save that could not be read gave), Ben and Cat parked and listed');
    ok(parse(cut.mem[V1]).who === 'p1' && !nameIn(cut.mem[V1]) && cut.state.champ === null, 'her first save: a fresh game of hers, nobody else\'s mixed in');
    mem = new Map(Object.entries(cut.mem)); mem.set(V1, '{cut again'); P.reset(); X.load();
    ok(mem.get('tryline.v1.broken.p1') === '{cut sho', 'cut again: the text first set aside is never overwritten');
    mem = three(); mem.set(V1, save('Ben', 'p2')); mem.set(K('p1'), save('Ann', 'p1')); mem.delete(K('p2')); mem.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] }));
    mem.set(V1, mem.get(V1).slice(0, 60)); P.reset(); X.load();
    ok(P.list().on === 'p2' && P.list().list.length === 3 && nameIn(mem.get(K('p1'))) === 'Ann' && mem.has('tryline.v1.broken.p2') && !mem.has('tryline.v1.broken.p1'), 'Ben\'s tryline.v1 cut at 60 characters: Ben still playing and listed, Ann\'s game parked, untouched (the review\'s case)');
    mem = three(); mem.set(K('p1'), save('Ann', 'p1')); mem.set(V1, '{cut sho'); P.reset(); X.load();
    ok(nameIn(mem.get(V1)) === 'Ann' && !mem.has(K('p1')) && P.list().on === 'p1', 'with a parked copy of the active player\'s own: that put back');
    mem = three(); mem.set(V1, save('Ben', 'p2')); mem.set(K('p1'), save('Ann', 'p1')); mem.delete(K('p2')); mem.set('tryline.v1.broken.p1', '{old cut'); mem.set(IDX, json({ v:1, on:'p2', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] })); P.reset(); X.load();
    await P.remove('p1');
    ok(!mem.has('tryline.v1.broken.p1') && !mem.has(K('p1')), 'Ann removed: what was set aside of hers goes with her');
  }

  // 17. two tabs (20 Dec 2026, the review): tab B open on Ann; tab A changes player, makes the first Add Player, or removes a player;
  //     then tab B saves, changes player or removes one. Nothing of tab B's may be written, it loads again, and every player is kept.
  {
    const tabA = steps => { const a = page(Object.fromEntries(mem), steps); mem = new Map(Object.entries(a.mem)); return a; };
    let reloaded = 0; P.setReload(() => { reloaded++; });
    mem = three(); P.reset(); X.load(); reloaded = 0;           // tab B on Ann
    const a = tabA(["out.ok = T.players.switch('p2');"]);
    ok(a.ok === true && nameIn(mem.get(V1)) === 'Ben' && nameIn(mem.get(K('p1'))) === 'Ann', 'tab A: Switch Player to Ben');
    const before = json([...mem]);
    ok(P.stale() === true, 'tab B sees it has gone stale');
    T.debug.settings().diff = 3; X.save();
    ok(json([...mem]) === before && reloaded === 1 && P.leaving() === true, 'tab B\'s save after it writes nothing, and tab B loads again');
    X.save(); ok(json([...mem]) === before && reloaded === 1, 'nor any save after that, and it loads again once');
    P.reset(); X.load(); P.reset(); X.load();
    ok(nameIn(mem.get(V1)) === 'Ben' && nameIn(mem.get(K('p1'))) === 'Ann' && nameIn(mem.get(K('p3'))) === 'Cat' && same(P.list().list.map(e => e.id), ['p1', 'p2', 'p3']) && P.list().on === 'p2', 'two launches after: Ben active, Ann and Cat parked, all three listed');
    // the first Add Player in tab A, tab B a phone with one player
    mem = new Map([[V1, save('Ann')]]); P.reset(); X.load(); reloaded = 0;
    ok(P.list() === null, 'tab B: one player');
    const b = tabA(['out.ok = T.players.add();']), mid = json([...mem]);
    T.debug.settings().diff = 1; X.save();
    ok(b.ok === true && json([...mem]) === mid && reloaded === 1, 'tab A\'s first Add Player, then tab B\'s save: nothing written, and tab B loads again');
    P.reset(); X.load();
    ok(nameIn(mem.get(K('p1'))) === 'Ann' && mem.get(BAK) === save('Ann') && P.list().on === 'p2' && P.list().list.length === 2 && P.fresh(), 'Ann parked and backed up, the new player\'s setup still to run');
    // tab B, stale, tries a change, Add Player and Remove: each refused before anything is written, and it loads again
    for (const [what, act] of [['Switch Player', () => P.switch('p3')], ['Add Player', () => P.add()], ['Remove', () => P.remove('p3')]]) {
      mem = three(); P.reset(); X.load(); reloaded = 0;
      tabA(["out.ok = T.players.switch('p2');"]);
      const was = json([...mem]), r = act();
      ok(!r && json([...mem]) === was && reloaded === 1, `${what} in tab B after tab A changed player: refused, nothing written, and it loads again`);
    }
    // a removal in tab A: tab B stale too (its list is not storage's), so its index is never written over tab A's
    mem = three(); P.reset(); X.load(); reloaded = 0;
    const r3 = tabA(["T.players.remove('p3');"]);
    ok(!mem.has(K('p3')) && P.stale() === true, 'tab A removes Cat: tab B is stale');
    const was3 = json([...mem]); X.save();
    ok(json([...mem]) === was3 && reloaded === 1, 'and tab B\'s save writes nothing');
    // the browser's storage event: another page's change loads this one again at once; a save of the same player's does not
    mem = three(); P.reset(); X.load(); reloaded = 0;
    mem.set(V1, mem.get(V1)); P.storage({ key:V1 });
    ok(reloaded === 0 && P.leaving() === false, 'another tab saving Ann\'s game: no reload');
    tabA(["out.ok = T.players.switch('p2');"]); P.storage({ key:IDX });
    ok(reloaded === 1 && P.leaving() === true, 'another tab changing player: this one loads again');
    P.reset(); P.setReload(() => {});
  }

  // 12. names, 13. badges
  {
    const nm = v => T.profile.clean({ name:v }).name || null;
    ok(nm('Alexandra-Louise Smith') === 'Alexandra-Lo' && nm('  Sam  ') === 'Sam' && nm('Zoë') === 'Zoë' && nm('さくら') === 'さくら' && nm('R2-D2 \u{1F3C9}') === 'R-D' && nm('12345') === null && nm('') === null && nm(42) === null, 'names: twelve letters at most, spaces tidied, accents and Japanese kept, digits and emoji dropped, nothing left is no name');
    ok(T.profile.clean({ age:'adult', name:'<b>Sam</b>' }).name === 'bSamb', 'markup is never kept (no < or >)');
    ok(P.initial('', 3) === '3' && P.initial('sam', 1) === 'S' && P.initial('élodie', 1) === 'É' && P.initial('さくら', 2) === 'さ', 'the badge: a blank name shows the player\'s place, else the first letter in capitals, whole');
    ok(/style="--pc:#5fd38a">S<\/span>/.test(P.badge(0, 'sam', 1)) && /aria-hidden="true"/.test(P.badge(0, 'sam', 1)) && /&amp;/.test(P.badge(1, '&', 1)), 'the badge\'s markup: hidden from a screen reader, escaped');
    const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const worst = Math.min(...P.COLOURS.map(c => ratio(c, P.INK)));
    ok(new Set(P.COLOURS).size === 6 && P.COLOURS.length === P.MAX && worst >= 4.5, `six badge colours, each different, the ink on each at least 4.5:1 (the lowest ${worst.toFixed(2)})`);
  }
}

// ---------- 15. the size budget ----------
{
  const big = page({}, [
    "const C = T.career, X = T.teams; const cr = C.create({ name:'Alfie', pos:'B', num:7, club:X.CLUBS[0] }); C.set(cr);" +
    // ten years of a career, each season's league, county cup and transfer window played through as career-season.mjs scripts them
    'for (let i = 0; i < 30; i++) { const c = cr.season; if (c && c.fixtures && c.round < 5) { c.results = c.fixtures.map(rd => rd.map(([h, a]) => ({ h, a, hs:20, as:7, ht:3, at:1 }))); c.round = 5; }' +
    ' if (cr.cup && cr.phase !== "league") { let k = 0; while (C.ahead(cr) && k++ < 20) { const f = C.ahead(cr), home = f.home === f.user; T.cups.cupRecord(cr.cup, home ? { score:[20, 3], tries:[3, 0] } : { score:[3, 20], tries:[0, 3] }); } }' +
    ' if (cr.phase === "transfer") { C.sign(null); continue; } try { C.advance(); } catch (e) { out.err = String(e); } }' +
    "T.coach.start({ nat:'ENG', cat:'men', seed:5 });" +
    'const hist = []; for (let i = 0; i < 10; i++) { X.newChamp(X.CLUBS[0], X.CLUBS.slice(1, 6)); const c = X.champ(); c.results = c.fixtures.map(rd => rd.map(([h, a]) => ({ h, a, hs:21, as:14, ht:3, at:2 }))); c.round = 5; c.id = "s" + i; hist.push(JSON.parse(JSON.stringify(c))); }' +
    'T.cups.setHistory(hist); X.setChamp(null); X.save(); out.years = cr.year;']);
  const text = big.mem[V1] || '', s = parse(text) || {};
  const P = { BUDGET:page({}, ['out.b = T.players.BUDGET;']).b };
  ok(s.champHistory && s.champHistory.length === 10 && s.career && s.career.year >= 10 && s.coach, `a large save: ten seasons in the cabinet, a career (year ${big.years}), Head Coach (${text.length} characters)`);
  ok(text.length*7 + 7*30 + 400 <= P.BUDGET, `seven of it fit the budget (${text.length*7} of ${P.BUDGET} characters; the budget is an assumption, WebKit's quota is not measured here)`);
}

// ---------- 8. the app's copy ----------
{
  const { T } = await import('./harness.mjs');
  const P = T.players, X = T.teams, N = T.native, A = N.state();
  let mem = new Map(); const sets = [];
  globalThis.localStorage = { getItem:k => (mem.has(k) ? mem.get(k) : null), setItem:(k, v) => { sets.push(k); mem.set(k, String(v)); }, removeItem:k => { mem.delete(k); }, key:i => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const prefs = new Map(), log = [];
  let getGate = null;
  const Preferences = {
    get:({ key }) => { log.push(['get', key]); const v = prefs.has(key) ? prefs.get(key) : null; return getGate ? getGate.then(() => ({ value:v })) : Promise.resolve({ value:v }); },
    set:({ key, value }) => { log.push(['set', key]); prefs.set(key, value); return Promise.resolve(); },
    remove:({ key }) => { log.push(['remove', key]); prefs.delete(key); return Promise.resolve(); },
  };
  globalThis.Capacitor = { isNativePlatform:() => true, Plugins:{ Preferences } };
  const flush = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };
  const fresh = () => Object.assign(A, { started:true, ready:false, restored:false, queued:false, mirrored:null, hold:true, late:null, lateMore:null, copied:{}, forget:[], chain:null, asking:null });
  const save = (name, who) => json({ settings:{ myClubLegacy:false }, champ:null, custom:[], profile:{ age:'adult', gender:null, look:null, name }, ...(who ? { who } : {}) });
  const nameIn = t => { const s = parse(t); return s && s.profile && s.profile.name; };
  const launch = async () => { fresh(); P.reset(); let went = 0; N.boot(() => { went++; X.load(); }); await flush(); return went; };
  let reloads = 0; P.setReload(() => { reloads++; }); P.setSay(() => {});

  // one player: exactly the calls it made before
  mem = new Map([[V1, save('Ann')]]); await launch(); X.save(); await flush();   // the save as the game writes it back
  prefs.clear(); log.length = 0;
  await launch();
  X.save(); await flush();
  ok(json(log) === json([['set', V1]]) && prefs.get(V1) === mem.get(V1), 'a phone with one player: no get with its save in the web view, and one copy, of tryline.v1 alone, as before (' + json(log) + ')');
  mem.clear(); log.length = 0; await launch();
  ok(log.filter(([m]) => m === 'get').map(([, k]) => k).sort().join() === [IDX, V1].sort().join() && nameIn(mem.get(V1)) === 'Ann' && !mem.has(IDX), 'its web view emptied: tryline.v1 and the index asked for, the save put back, nothing else written');

  // several players: the order of one change
  mem = new Map([[V1, save('Ann', 'p1')], [K('p2'), save('Ben', 'p2')], [K('p3'), save('Cat', 'p3')], [BAK, save('Ann')], [IDX, json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] })]]);
  prefs.clear(); log.length = 0;
  await launch(); X.save(); await flush();
  ok([V1, IDX, BAK, K('p2'), K('p3')].every(k => prefs.get(k) === mem.get(k)), 'the first copy after a launch heals every key: each parked save, the backup, tryline.v1 and the index');
  const start = new Map(prefs); log.length = 0;
  ok(P.switch('p2') === true, 'a change in the app');
  await flush();
  const ops = log.filter(([m]) => m !== 'get');
  const at = k => ops.findIndex(([, x]) => x === k);
  ok(ops.length >= 4 && at(K('p1')) < at(V1) && at(V1) < at(IDX) && at(IDX) < ops.findIndex(([m]) => m === 'remove') && ops.filter(([m]) => m === 'remove').every(([, k]) => k === K('p2')), 'the copy\'s order: the parked save, tryline.v1, the index, then the removal (' + ops.map(o => o.join(' ')).join(', ') + ')');
  ok(reloads === 1, 'the page loads again once the copy has gone');
  // every point of that order, put back into an empty web view
  const bad = [], end = new Map(prefs);                      // each key was copied once in the change, so its value then is its value now
  ok(new Set(ops.map(([, k]) => k)).size === ops.length, 'each key copied once in the change');
  for (let i = 0; i <= ops.length; i++) {
    const state = new Map(start);
    for (const [m, k] of ops.slice(0, i)) { if (m === 'set') state.set(k, end.get(k)); else state.delete(k); }
    prefs.clear(); for (const [k, v] of state) prefs.set(k, v);
    mem = new Map(); P.reset(); log.length = 0;
    await launch();
    const list = P.list(), who = parse(mem.get(V1)) && parse(mem.get(V1)).who;
    const names = new Set([nameIn(mem.get(V1)), ...(list ? list.list.filter(e => e.id !== list.on).map(e => nameIn(mem.get(K(e.id)))) : [])]);
    if (!['Ann', 'Ben', 'Cat'].every(x => names.has(x)) || !list || who !== list.on) bad.push(`after ${i}: ${[...names].join()} on ${list && list.on} who ${who}`);
  }
  ok(!bad.length, `every point of the copy's order put back into an empty web view: everyone there, the active one tryline.v1's (${ops.length + 1} points${bad.length ? '; ' + bad.join(' | ') : ''})`);
  // a key put back only where the web view lacks it, tryline.v1 last
  {
    prefs.clear(); for (const [k, v] of start) prefs.set(k, v);
    const ownV1 = save('Ann', 'p1').replace('"adult"', '"junior"');
    mem = new Map([[V1, ownV1], [IDX, start.get(IDX)], [K('p3'), start.get(K('p3'))]]); sets.length = 0;
    await launch();
    ok(mem.get(V1) === ownV1 && mem.get(K('p2')) === start.get(K('p2')) && !sets.includes(V1), 'a parked save the web view lacks is put back; its own readable tryline.v1 never replaced');
    mem = new Map(); sets.length = 0;
    await launch();
    const iv = sets.indexOf(V1);
    ok(iv > 0 && [K('p2'), K('p3'), BAK, IDX].every(k => sets.indexOf(k) >= 0 && sets.indexOf(k) < iv) && !sets.slice(iv + 1).some(k => k !== IDX), 'put back into an empty web view: the parked saves, the backup and the index first, tryline.v1 last (' + sets.join(', ') + ')');
    ok(nameIn(mem.get(V1)) === 'Ann' && nameIn(mem.get(K('p2'))) === 'Ben' && nameIn(mem.get(K('p3'))) === 'Cat' && mem.get(BAK) === start.get(BAK), 'and everyone is back');
  }
  // nothing copied before Preferences answers; the copy that comes late
  {
    prefs.clear(); for (const [k, v] of start) prefs.set(k, v);
    mem = new Map(); log.length = 0; A.wait = 5;
    let open; getGate = new Promise(r => { open = r; });
    fresh(); P.reset(); let went = 0; N.boot(() => { went++; X.load(); });
    await new Promise(r => setTimeout(r, 20)); await flush();
    ok(went === 1 && A.ready && A.hold, 'Preferences slow: the game starts without it');
    X.save(); await flush();
    ok(!log.some(([m]) => m === 'set'), 'and nothing is copied over Preferences before it answers');
    ok(P.ready() === false, 'no player action until it has');
    getGate = null; open(); await flush(); await new Promise(r => setTimeout(r, 5)); await flush();
    ok(nameIn(mem.get(V1)) === 'Ann' && nameIn(mem.get(K('p2'))) === 'Ben' && nameIn(mem.get(K('p3'))) === 'Cat' && P.list() && P.list().list.length === 3 && !A.late, 'the copy that came late goes back at the home: tryline.v1, both parked saves and the index');
    A.wait = 2000;
  }
  // a parked save the web view lost, and Preferences slow to give it back (the review, 21 Dec 2026): the game starts without it and Ann plays
  // on, her saves copied as ever, but Ben stays listed, in the web view's index and in the copy, until Preferences answers; then he is back.
  // The app closed before it answers: the next launch asks again and he is back. Preferences that never answers holds nothing back but Ben's
  // place: Ann's saves still reach it, and no player action is taken meanwhile
  {
    const ids = () => (P.list() ? P.list().list.map(e => e.id).join() : '');
    const lists = t => (parse(t) ? parse(t).list.map(e => e.id).join() : '');
    const lost = () => new Map([[V1, start.get(V1)], [BAK, start.get(BAK)], [IDX, start.get(IDX)], [K('p3'), start.get(K('p3'))]]);   // tryline.v1 readable, Ben's parked save gone
    const slow = () => { prefs.clear(); for (const [k, v] of start) prefs.set(k, v); mem = lost(); log.length = 0; A.wait = 5; let open; getGate = new Promise(r => { open = r; }); fresh(); P.reset(); let went = 0; N.boot(() => { went++; X.load(); }); return { open, went:() => went }; };
    const past = async () => { await new Promise(r => setTimeout(r, 20)); await flush(); };
    // answered late, in the same launch
    let b = slow(); await past();
    const diff = T.debug.settings().diff === 1 ? 2 : 1; T.debug.settings().diff = diff; X.save(); await flush();
    ok(b.went() === 1 && !mem.has(K('p2')) && ids() === 'p1,p2,p3' && lists(mem.get(IDX)) === 'p1,p2,p3', 'a parked save lost and Preferences slow past the start: the game starts, Ben still listed (' + ids() + '; the web view\'s index ' + lists(mem.get(IDX)) + ')');
    ok(lists(prefs.get(IDX)) === 'p1,p2,p3' && prefs.get(K('p2')) === start.get(K('p2')) && !log.some(([m]) => m === 'remove'), 'and the copy still lists Ben, his save there, nothing removed (' + lists(prefs.get(IDX)) + ')');
    ok(parse(prefs.get(V1)).settings.diff === diff && prefs.get(V1) === mem.get(V1), 'Ann\'s save copied meanwhile: nothing she does waits on the answer');
    ok(P.ready() === false && P.switch('p2') === false && P.list().on === 'p1', 'no player action until it has answered');
    { const said = []; P.setSay(t => said.push(t)); ok(P.switch('p3') === false && P.add() === false && said.length === 2 && said.every(t => t === 'Players are still loading. Try again in a moment.') && ids() === 'p1,p2,p3', 'each refusal says why: ' + json(said)); P.setSay(() => {}); }
    ok(P.remove('p2') === null && P.remove('p3') === null && ids() === 'p1,p2,p3' && mem.has(K('p3')) && prefs.get(K('p2')) === start.get(K('p2')) && !log.some(([m]) => m === 'remove'), 'nor a removal: Ben, whose only copy is Preferences\', and Cat both kept (' + ids() + ')');
    getGate = null; b.open(); await flush(); await new Promise(r => setTimeout(r, 5)); await flush();
    ok(nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && P.ready() === true && !A.asking, 'it answers: Ben back in the web view, listed in both, player actions open again');
    // the app closed before the answer: the next launch asks again
    b = slow(); await past(); X.save(); await flush();
    getGate = null; A.wait = 2000; log.length = 0;           // that launch's answer never comes; a new one, Preferences at once
    await launch(); X.save(); await flush();
    ok(log.some(([m, k]) => m === 'get' && k === K('p2')) && nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3', 'the app closed before Preferences answered: the next launch asks for Ben again and he is back (' + ids() + ')');
    // Preferences that never answers: Ann's saves still go to it, Ben's place kept, and a later launch that is answered brings him back
    b = slow(); await past();
    const keep = prefs.get(K('p2'));
    for (const d of [3, 0]) { T.debug.settings().diff = d; X.save(); await flush(); }
    ok(parse(prefs.get(V1)).settings.diff === 0 && prefs.get(V1) === mem.get(V1) && !A.hold && lists(prefs.get(IDX)) === 'p1,p2,p3' && prefs.get(K('p2')) === keep, 'Preferences never answering: every save of Ann\'s still copied, Ben listed and his copy kept');
    getGate = null; A.wait = 2000; await launch();
    ok(nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3', 'and the next launch it answers brings him back');
    A.wait = 2000;
  }
  // a Preferences read that fails outright (rejects, or throws) is no answer, never an empty one (build 17's playtest, 21 Dec 2026): Ben,
  // whose parked save the web view lost, stays listed in the web view's index and in the copy, player actions wait and say why, Ann's
  // saves are still copied, and the next launch asks again and brings him back. The same with the failure coming after the start's wait,
  // and with only his own save's read failing.
  // And a phone whose web view lost tryline.v1: a failed read never has a fresh game copied over the one in Preferences
  {
    const ids = () => (P.list() ? P.list().list.map(e => e.id).join() : '');
    const lists = t => (parse(t) ? parse(t).list.map(e => e.id).join() : '');
    const get0 = Preferences.get;
    const failing = { reject:k => Promise.reject(Error('gone')), throw:k => { throw Error('gone'); }, late:k => new Promise((_, no) => setTimeout(() => no(Error('gone')), 30)), ben:k => (k === K('p2') ? Promise.reject(Error('gone')) : Promise.resolve({ value:prefs.has(k) ? prefs.get(k) : null })) };   // ben: only his save's read fails
    for (const [how, fail] of Object.entries(failing)) {
      prefs.clear(); for (const [k, v] of start) prefs.set(k, v);
      mem = new Map([[V1, start.get(V1)], [BAK, start.get(BAK)], [IDX, start.get(IDX)], [K('p3'), start.get(K('p3'))]]); log.length = 0;
      Preferences.get = ({ key }) => { log.push(['get', key]); return fail(key); };
      if (how === 'late') A.wait = 5;
      await launch(); await new Promise(r => setTimeout(r, 200)); await flush(); A.wait = 2000;   // past every late failure: the index's, then each save's, 30ms apiece
      const said = []; P.setSay(t => said.push(t));
      T.debug.settings().diff = 3; X.save(); await flush();
      ok(ids() === 'p1,p2,p3' && lists(mem.get(IDX)) === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && prefs.get(K('p2')) === start.get(K('p2')) && !log.some(([m]) => m === 'remove'), `Preferences.get failing (${how}): Ben still listed, in the web view's index and in the copy (${ids()}; ${lists(mem.get(IDX))}; ${lists(prefs.get(IDX))})`);
      // (21 Dec 2026, the review) answered, a read failed: nothing asks again until the next launch, so never "in a moment"
      ok(P.ready() === false && P.switch('p3') === false && P.add() === false && said.length === 2 && said.every(t => t === 'Some players couldn’t be loaded. Close the game and open it again to change player.'), `and player actions wait, saying why and that the game must be opened again (${json(said)})`);
      ok(parse(prefs.get(V1)).settings.diff === 3 && prefs.get(V1) === mem.get(V1), 'and Ann\'s save is copied as ever');
      P.setSay(() => {}); Preferences.get = get0; log.length = 0;
      await launch();
      ok(log.some(([m, k]) => m === 'get' && k === K('p2')) && nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3', `the next launch asks again and Ben is back (${ids()})`);
    }
    prefs.clear(); prefs.set(V1, save('Ann')); mem = new Map(); log.length = 0;
    Preferences.get = ({ key }) => { log.push(['get', key]); return Promise.reject(Error('gone')); };
    await launch(); X.save(); await flush();
    ok(nameIn(prefs.get(V1)) === 'Ann' && !log.some(([m]) => m === 'set'), 'tryline.v1 lost from the web view and Preferences.get failing: the fresh game is never copied over Ann\'s save');
    Preferences.get = get0;
  }
  // The review of that fix (21 Dec 2026), each case of a web view wiped by iOS and a Preferences read failing:
  // a. only Ben's save unread, Preferences on time: Ben was dropped from both indexes, as he was in no index the web view still had
  // b. the same with an older index in the web view that lacks him: he keeps the place Preferences' index gives him
  // c. only the backup unread: nothing of a player's is unread, so player actions open as ever
  // d. the answer late, Ben's read failing: the whole answer was thrown away, so Ann played a fresh game and Cat stayed away
  // e. every read failing, then a launch where Preferences works: that launch trusted the fresh game and copied it over Ann's save.
  //    The same with Preferences never answering at all. A purchase made in the fresh game is kept with her save
  // f. (Codex's review of 84e4988) the answer late, only tryline.v1's read failing: the index and parked saves it read were thrown away
  {
    const UNREAD = 'tryline.native.unread';
    const ids = () => (P.list() ? P.list().list.map(e => e.id).join() : '');
    const lists = t => (parse(t) ? parse(t).list.map(e => e.id).join() : '');
    const get0 = Preferences.get, real = k => Promise.resolve({ value:prefs.has(k) ? prefs.get(k) : null });
    const failOn = test => { Preferences.get = ({ key }) => { log.push(['get', key]); return test(key) ? Promise.reject(Error('gone')) : getGate ? getGate.then(() => real(key)) : real(key); }; };
    const reset = () => { prefs.clear(); for (const [k, v] of start) prefs.set(k, v); log.length = 0; };
    const asked = k => log.some(([m, x]) => m === 'get' && x === k);
    // a.
    reset(); mem = new Map(); failOn(k => k === K('p2'));
    await launch(); X.save(); await flush();
    ok(ids() === 'p1,p2,p3' && lists(mem.get(IDX)) === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && prefs.get(K('p2')) === start.get(K('p2')) && nameIn(mem.get(V1)) === 'Ann' && nameIn(mem.get(K('p3'))) === 'Cat', `a web view wiped, only Ben's save unread: Ben still listed in both indexes, Ann and Cat back (${ids()}; ${lists(mem.get(IDX))}; ${lists(prefs.get(IDX))})`);
    ok(P.ready() === false && !mem.has(UNREAD), 'and player actions wait; tryline.v1 and the index were read, so nothing is marked to ask again');
    Preferences.get = get0; log.length = 0; await launch();
    ok(asked(K('p2')) && nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3' && P.ready() === true, `the next launch asks for Ben again and he is back (${ids()})`);
    // b.
    reset(); mem = new Map([[IDX, json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p3', c:2 }], gone:[] })], [K('p3'), start.get(K('p3'))]]); failOn(k => k === K('p2'));
    await launch(); X.save(); await flush();
    ok(ids() === 'p1,p3,p2' && lists(prefs.get(IDX)).split(',').sort().join() === 'p1,p2,p3' && prefs.get(K('p2')) === start.get(K('p2')), `an older index in the web view without Ben, his save unread: he keeps his place, in both (${ids()}; ${lists(prefs.get(IDX))})`);
    Preferences.get = get0; log.length = 0; await launch();
    ok(asked(K('p2')) && nameIn(mem.get(K('p2'))) === 'Ben', 'and the next launch brings his save back');
    // c.
    reset(); mem = new Map([[V1, start.get(V1)], [BAK, start.get(BAK)], [IDX, start.get(IDX)], [K('p3'), start.get(K('p3'))]]); failOn(k => k === BAK);
    await launch(); X.save(); await flush();
    ok(nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3' && P.ready() === true && !A.asking && prefs.get(BAK) === start.get(BAK), `only the backup unread: Ben back and player actions open (ready ${P.ready()}, asking ${json(A.asking)})`);
    // d.
    reset(); mem = new Map(); failOn(k => k === K('p2')); A.wait = 5;
    { let open; getGate = new Promise(r => { open = r; }); fresh(); P.reset(); N.boot(() => { X.load(); });
      await new Promise(r => setTimeout(r, 20)); await flush();
      getGate = null; open(); await flush(); await new Promise(r => setTimeout(r, 20)); await flush(); }
    A.wait = 2000; X.save(); await flush();
    ok(nameIn(mem.get(V1)) === 'Ann' && nameIn(prefs.get(V1)) === 'Ann' && nameIn(mem.get(K('p3'))) === 'Cat' && ids() === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && !A.late && P.ready() === false, `the answer late, Ben's read failing: Ann's save and Cat back, Ben still listed in both (${nameIn(mem.get(V1))}; ${ids()}; ${lists(prefs.get(IDX))})`);
    Preferences.get = get0; log.length = 0; await launch();
    ok(asked(K('p2')) && nameIn(mem.get(K('p2'))) === 'Ben' && ids() === 'p1,p2,p3' && nameIn(prefs.get(V1)) === 'Ann', 'and the next launch brings Ben back');
    // f. (21 Dec 2026, Codex's review of 84e4988) the answer late, tryline.v1's read failing, every other read answered: the index and the
    //    parked saves it did read were thrown away, so Ben and Cat stayed missing for the launch. Now they are back at once, listed, and
    //    the fresh game Ann plays meanwhile is still never copied over her save, tryline.v1 marked to ask again
    reset(); mem = new Map(); failOn(k => k === V1); A.wait = 5;
    { let open; getGate = new Promise(r => { open = r; }); fresh(); P.reset(); N.boot(() => { X.load(); });
      await new Promise(r => setTimeout(r, 20)); await flush();
      getGate = null; open(); await flush(); await new Promise(r => setTimeout(r, 20)); await flush(); }
    A.wait = 2000; X.save(); await flush();
    ok(nameIn(mem.get(K('p2'))) === 'Ben' && nameIn(mem.get(K('p3'))) === 'Cat' && ids() === 'p1,p2,p3' && lists(mem.get(IDX)) === 'p1,p2,p3', `the answer late, tryline.v1's read failing: Ben and Cat back at once and listed (${nameIn(mem.get(K('p2')))}, ${nameIn(mem.get(K('p3')))}; ${ids()}; ${lists(mem.get(IDX))})`);
    ok(prefs.get(V1) === start.get(V1) && A.hold && !log.some(([m, k]) => m === 'set' && k === V1) && json(parse(mem.get(UNREAD))) === json([V1]) && P.ready() === false, `and the fresh game is never copied over Ann's save, tryline.v1 marked to ask again (${mem.get(UNREAD)}; hold ${A.hold})`);
    // (21 Dec 2026, the review of that fix) Ben and Cat listed but not to be picked until the next launch: a tap on one said "Try again in
    // a moment", never true this launch. It says to open the game again
    { const said = []; P.setSay(t => said.push(t)); ok(P.switch('p2') === false && json(said) === json(['Some players couldn’t be loaded. Close the game and open it again to change player.']) && P.list().on === 'p1', `and a tap on Ben says to open the game again, not to wait (${json(said)})`); P.setSay(() => {}); }
    Preferences.get = get0; log.length = 0; await launch(); X.save(); await flush();
    ok(asked(V1) && nameIn(mem.get(V1)) === 'Ann' && nameIn(prefs.get(V1)) === 'Ann' && ids() === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && !mem.has(UNREAD), `and the next launch brings Ann's save back, everyone listed in both (${ids()}; ${lists(prefs.get(IDX))})`);
    // e.
    for (const how of ['fail', 'silent']) {
      reset(); mem = new Map();
      if (how === 'fail') failOn(() => true); else { A.wait = 5; getGate = new Promise(() => {}); failOn(() => false); }
      await launch(); if (how === 'silent') await new Promise(r => setTimeout(r, 20));
      T.store.setBought([T.store.FULL]); X.save(); await flush();
      ok(nameIn(prefs.get(V1)) === 'Ann' && !parse(mem.get(V1)).who && (parse(mem.get(UNREAD)) || []).slice().sort().join() === [V1, IDX].sort().join(), `every read ${how === 'fail' ? 'failing' : 'unanswered'}, the web view wiped: the fresh game plays, nothing copied over Ann, tryline.v1 and the index marked to ask again (${mem.get(UNREAD)})`);
      getGate = null; A.wait = 2000; Preferences.get = get0; log.length = 0; T.store.setBought([]);
      await launch(); X.save(); await flush();
      ok(asked(V1) && asked(IDX) && parse(mem.get(V1)).who === 'p1' && nameIn(mem.get(V1)) === 'Ann' && nameIn(prefs.get(V1)) === 'Ann' && ids() === 'p1,p2,p3' && lists(prefs.get(IDX)) === 'p1,p2,p3' && !mem.has(UNREAD), `the next launch, Preferences working: it asks again, and Ann's save and every player are back in both (${json(log.filter(([m]) => m === 'get').map(([, k]) => k))}; ${ids()})`);
      ok(json(T.store.bought()) === json([T.store.FULL]), 'and the purchase made in the fresh game is kept (' + json(T.store.bought()) + ')');
    }
    // a phone where nothing ever failed is never marked
    reset(); mem = new Map(); await launch(); X.save(); await flush();
    ok(!mem.has(UNREAD) && nameIn(mem.get(V1)) === 'Ann', 'answered at once: nothing marked');
    Preferences.get = get0;
  }
  delete globalThis.Capacitor; P.reset();
}

// ---------- 16. in Chromium (where Playwright is installed): Who's Playing? as a family meets it ----------
/* A launch with two players or more opens on Who's Playing?, never after the game's own reload; the card playing now goes on to the home, another
   changes player (the page loads again into their game); Add Player from the Team tab goes into the new player's setup; the badge on the home
   with two players or more only. Six players and Add Player at 844x390, 667x375, 844x340, 667x320 and 568x320, a finger and a computer: no
   scroll, nothing off the screen, every target 44px, Manage Players' Remove buttons the same. */
await (async () => {
  if (process.env.GAME || process.env.NO_BROWSER) { console.log('skip the browser checks (GAME or NO_BROWSER set)'); return; }
  const chrome = (() => { const require = createRequire(import.meta.url); for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) { try { return from().chromium; } catch (e) { /* not here */ } } return null; })();
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed'); return; }
  let browser;
  try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  const PERSON = () => { Object.defineProperty(Navigator.prototype, 'webdriver', { get:() => false }); };
  const save = (name, who, more) => json({ settings:{ myClubLegacy:false, myClub:'FAR', ...(more || {}) }, profile:{ age:'junior', gender:null, look:{ g:0, skin:2, hair:3, style:4, b:1 }, name }, ...(who ? { who } : {}) });
  const family = n => { const m = { [V1]:save('Ann', 'p1') }, list = [{ id:'p1', c:0 }]; for (let i = 2; i <= n; i++) { m[K('p' + i)] = save(['Ben', 'Cat', 'Dee', 'Eve', 'Fay'][i - 2], 'p' + i); list.push({ id:'p' + i, c:i - 1 }); } m[IDX] = json({ v:1, on:'p1', n, list, gone:[] }); return m; };
  const shown = () => [...document.querySelectorAll('.screen')].find(x => !x.hidden).id;
  const MEASURE = () => {
    const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden), vis = el => !!el && !el.hidden && !el.closest('[hidden]') && el.getBoundingClientRect().width > 0;
    const btns = [...s.querySelectorAll('button')].filter(vis), r = el => el.getBoundingClientRect();
    return { id:s.id, scroll:s.scrollHeight - s.clientHeight, wide:document.documentElement.scrollWidth - innerWidth, n:btns.length,
      small:btns.filter(b => r(b).height < 43.5 || r(b).width < 43.5).map(b => b.id || b.textContent.trim()),
      off:btns.filter(b => r(b).top < -0.5 || r(b).bottom > innerHeight + 0.5 || r(b).left < -0.5 || r(b).right > innerWidth + 0.5).map(b => b.id || b.textContent.trim()) };
  };
  try {
    // the launches, at a phone's size
    const ctx = await browser.newContext({ viewport:{ width:667, height:375 } });
    await ctx.addInitScript(PERSON);
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(base, { waitUntil:'load' });
    await page.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, family(3));
    await page.reload({ waitUntil:'load' }); await page.waitForTimeout(300);
    const first = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, document.getElementById('pl-back').hidden, document.querySelectorAll('#pl-grid .pl-card').length, (document.querySelector('#pl-grid [aria-current="true"]') || {}).getAttribute?.('aria-label')]);
    ok(first[0] === 's-players' && first[1] === true && first[2] === 4 && first[3] === 'Ann, Junior, Playing Now', 'a launch with three players: Who\'s Playing? first, no Back, three cards and Add Player, the one playing now named so (' + first.join(' | ') + ')');
    await page.click('#pl-grid [aria-current="true"]'); await page.waitForTimeout(500);   // (21 Dec 2026) a look at the home before the next tap: for a moment it takes none (tapUp, src/career-life.js)
    const home = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, document.getElementById('b-player').hidden, document.getElementById('b-player').getAttribute('aria-label')]);
    ok(home[0] === 's-home' && home[1] === false && home[2] === 'Switch Player: Ann', 'the one playing now picked: the home, with the badge beside the gear (' + home.join(' | ') + ')');
    await page.click('#b-player'); await page.waitForTimeout(500);   // a look before the next tap, as above
    ok(await page.evaluate(shown) === 's-players' && await page.evaluate(() => !document.getElementById('pl-back').hidden), 'the badge opens Who\'s Playing?, with Back');
    await Promise.all([page.waitForEvent('load'), page.click('#pl-grid [data-id="p2"]')]); await page.waitForTimeout(300);
    const ben = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, window.__tryline.profile.get().name, JSON.parse(localStorage.getItem('tryline.v1')).who, document.getElementById('b-player').getAttribute('aria-label')]);
    ok(json(ben) === json(['s-home', 'Ben', 'p2', 'Switch Player: Ben']), 'another card: the page loads again into Ben\'s game, on the home, not asked again (' + ben.join(' | ') + ')');
    await page.reload({ waitUntil:'load' }); await page.waitForTimeout(300);
    ok(await page.evaluate(shown) === 's-players', 'and the next launch asks again');
    await page.click('#pl-grid [aria-current="true"]');
    // Add Player from the Team tab with one player: into the new player's setup
    await page.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, { [V1]:save('Ann') });
    await page.reload({ waitUntil:'load' }); await page.waitForTimeout(300);
    const one = await page.evaluate(() => { const T = window.__tryline; T.home.open('settings', null, 'team'); return [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, document.getElementById('b-players').textContent, document.getElementById('b-player').hidden, document.getElementById('ts-pl-name').textContent]; });
    ok(json(one) === json(['s-home', 'Add Player', true, 'Ann']), 'one player: no Who\'s Playing?, no badge on the home; the Team tab says Ann and Add Player (' + one.join(' | ') + ')');
    await Promise.all([page.waitForEvent('load'), page.click('#b-players')]); await page.waitForTimeout(300);
    const added = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, JSON.parse(localStorage.getItem('tryline.players')).list.length, JSON.parse(localStorage.getItem('tryline.v1')).who, !!localStorage.getItem('tryline.v1.before-players')]);
    ok(json(added) === json(['s-setup', 2, 'p2', true]), 'Add Player: the page loads again into the new player\'s setup, Ann kept (' + added.join(' | ') + ')');
    // 9. the new player's setup: Cancel on its first step puts back the player who added them; a union in another language goes on in it
    const su = () => page.evaluate(() => { const T = window.__tryline, r = T.profile.run(); return [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, r && T.profile.STEPS[r.step].id, document.getElementById('su-back').textContent, document.getElementById('su-back').disabled, document.documentElement.lang]; });
    const first0 = await su();
    ok(json(first0) === json(['s-setup', 'union', 'Cancel', false, 'en']), 'the new player\'s setup opens on Your Union, with Cancel where Back would be (' + first0.join(' | ') + ')');
    await Promise.all([page.waitForEvent('load'), page.click('#su-back')]); await page.waitForTimeout(300);
    const back = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, window.__tryline.profile.get().name, JSON.parse(localStorage.getItem('tryline.players')).list.length, localStorage.getItem('tryline.p.p2'), JSON.parse(localStorage.getItem('tryline.v1')).who]);
    ok(json(back) === json(['s-home', 'Ann', 1, null, 'p1']), 'Cancel: back on Ann\'s home, the new player gone with nothing left of them (' + back.join(' | ') + ')');
    await page.evaluate(() => { window.__tryline.home.open('settings', null, 'team'); });
    await Promise.all([page.waitForEvent('load'), page.click('#b-players')]); await page.waitForTimeout(300);
    const fra = await page.evaluate(() => window.__tryline.lang.UNIONS.find(u => u.lang === 'fr').id);
    await Promise.all([page.waitForEvent('load'), page.click(`#su-opts [data-v="${fra}"]`)]); await page.waitForTimeout(300);
    const fr = await su();
    ok(json(fr) === json(['s-setup', 'name', 'Retour', false, 'fr']), `${fra}: the page loads again in French, on at Your Name, Back there (` + fr.join(' | ') + ')');
    await page.fill('#su-name', 'B\u00e9a'); await page.press('#su-name', 'Enter');
    await page.evaluate(() => { const T = window.__tryline; T.profile.answer('junior'); T.profile.skip(); });
    await page.click('#t-skip'); await page.waitForTimeout(500); await page.click('#ck-skip'); await page.waitForTimeout(200);   // a look at the next step first, as above
    const done = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, window.__tryline.profile.get().name, JSON.parse(localStorage.getItem('tryline.v1')).settings.union, JSON.parse(localStorage.getItem('tryline.players')).list.map(e => e.id + (e.fresh ? '*' : '')).join(), document.getElementById('b-player').getAttribute('aria-label'), sessionStorage.getItem('tryline.setup')]);
    ok(json(done) === json(['s-home', 'B\u00e9a', fra, 'p1,p3', 'Changer de joueur : B\u00e9a', null]), 'the end: B\u00e9a, her union kept, set up (no longer new; p3, as an id is never used twice), the badge in French (' + done.join(' | ') + ')');
    await page.reload({ waitUntil:'load' }); await page.waitForTimeout(300);
    const pick = await page.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, document.documentElement.lang, [...document.querySelectorAll('#pl-grid .pl-card')].map(b => b.getAttribute('aria-label')).join(' / ')]);
    ok(pick[0] === 's-players' && pick[1] === 'fr' && /^Ann, Junior \/ B\u00e9a, Junior, En jeu \/ /.test(pick[2]), 'the next launch: Who\'s Playing? in the playing player\'s language, both named (' + pick.join(' | ') + ')');
    // the home during a new player's setup ends it: a player like any other
    await Promise.all([page.waitForEvent('load'), page.click('#pl-add')]); await page.waitForTimeout(300);
    await page.evaluate(() => window.__tryline.debug.goHome()); await page.waitForTimeout(100);
    const ended = await page.evaluate(() => JSON.parse(localStorage.getItem('tryline.players')).list.map(e => e.id + (e.fresh ? '*' : '')).join());
    ok(ended === 'p1,p3,p4', 'the home during a new player\'s setup: they are a player from there (' + ended + ')');
    // 10. Remove, as a grown-up does it: Manage Players behind the grown-up check, a Remove under every card but the one playing now, the
    //     card asking first (Keep focused, Escape is Keep, a double tap removes nobody), then gone from storage and from the picker
    await page.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, family(3));
    await page.reload({ waitUntil:'load' }); await page.waitForTimeout(300);
    await page.click('#pl-manage'); await page.waitForTimeout(500);   // a look at the grown-up check before its first key, as above
    const gate = await page.evaluate(() => [!document.getElementById('m-gate').hidden, document.querySelectorAll('#pl-grid .pl-rm').length]);
    ok(gate[0] === true && gate[1] === 0, 'Manage Players: the grown-up check first, nothing to remove before it is answered (' + gate.join(' | ') + ')');
    for (const d of await page.evaluate(() => window.__tryline.kids.gate().answer)) await page.click('#pg-k' + d);
    await page.waitForTimeout(500);   // the check put away: a look at the page under it before the next tap (tapUp, src/career-life.js)
    const rms = await page.evaluate(() => [...document.querySelectorAll('#pl-grid .pl-rm')].map(b => b.dataset.rm + ':' + b.getAttribute('aria-label')).join(', '));
    ok(rms === 'p2:Remove Ben, p3:Remove Cat' && await page.evaluate(() => document.getElementById('pl-manage').textContent) === 'Done', 'answered: a Remove under Ben and Cat, none under Ann (playing now), and Done (' + rms + ')');
    await page.click('#pl-grid [data-rm="p3"]'); await page.waitForTimeout(50);
    const card = await page.evaluate(() => [!document.getElementById('m-remove').hidden, document.getElementById('rm-q').textContent, document.getElementById('rm-line').textContent, document.getElementById('rm-go').textContent, document.getElementById('rm-keep').textContent, document.activeElement && document.activeElement.id, document.getElementById('s-players').inert]);
    ok(json(card) === json([true, 'Remove Cat?', 'Cat\u2019s career, Head Coach, championships, cups, Locker and records go from this device. This can\u2019t be undone.', 'Remove Cat', 'Keep Cat', 'rm-keep', true]), 'Remove Cat?: what goes, that it cannot be undone, Keep Cat focused, the rest of the page inert (' + card.join(' | ') + ')');
    await page.click('#rm-go');
    ok(await page.evaluate(() => !document.getElementById('m-remove').hidden && !!localStorage.getItem('tryline.p.p3')), 'the tap that opened it, read twice, removes nobody');
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);   // and a look after each card goes, below
    ok(await page.evaluate(() => document.getElementById('m-remove').hidden && !!localStorage.getItem('tryline.p.p3') && !document.getElementById('s-players').inert), 'Escape is Keep: Cat kept, the page live again');
    await page.click('#pl-grid [data-rm="p3"]'); await page.waitForTimeout(600); await page.click('#rm-go'); await page.waitForTimeout(500);
    const gone = await page.evaluate(() => [localStorage.getItem('tryline.p.p3'), JSON.parse(localStorage.getItem('tryline.players')).list.map(e => e.id).join(), JSON.parse(localStorage.getItem('tryline.players')).gone.length, [...document.querySelectorAll('#pl-grid .pl-card')].map(b => b.dataset.id || 'add').join()]);
    ok(json(gone) === json([null, 'p1,p2', 0, 'p1,p2']), 'Remove Cat: her save gone, out of the index, and off the picker (' + gone.join(' | ') + ')');
    await page.click('#pl-grid [data-rm="p2"]'); await page.waitForTimeout(600); await page.click('#rm-go'); await page.waitForTimeout(500);
    const last = await page.evaluate(() => [document.querySelectorAll('#pl-grid .pl-rm').length, document.getElementById('pl-manage').hidden, JSON.parse(localStorage.getItem('tryline.players')).list.length]);
    ok(json(last) === json([0, true, 1]), 'Ben too: Ann alone, nothing more to remove, no Manage Players (' + last.join(' | ') + ')');
    await page.click('#pl-grid [aria-current="true"]'); await page.waitForTimeout(100);
    ok(await page.evaluate(() => document.getElementById('b-player').hidden && localStorage.getItem('tryline.v1').includes('"who":"p1"')), 'and the home has no badge: one player again, her save as it was');
    ok(!errors.length, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
    await ctx.close();
    // 17. two tabs on one phone, in a real browser: tab A changes player; tab B, told by the browser, loads again into the game storage holds
    {
      const c2 = await browser.newContext({ viewport:{ width:667, height:375 } }); await c2.addInitScript(PERSON);
      const A = await c2.newPage(), B = await c2.newPage(), errs = [];
      for (const pg of [A, B]) pg.on('pageerror', e => errs.push(e.message));
      await A.goto(base, { waitUntil:'load' });
      await A.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, family(3));
      await A.reload({ waitUntil:'load' }); await B.goto(base, { waitUntil:'load' }); await A.waitForTimeout(300);
      await A.click('#pl-grid [aria-current="true"]'); await B.click('#pl-grid [aria-current="true"]');
      await B.evaluate(() => { window.__tabB = 1; window.__tryline.debug.settings().diff = 3; });
      await Promise.all([A.waitForEvent('load'), A.evaluate(() => window.__tryline.players.switch('p2'))]);
      await B.waitForTimeout(800);
      const b = await B.evaluate(() => [window.__tabB || 0, [...document.querySelectorAll('.screen')].find(x => !x.hidden).id, JSON.parse(localStorage.getItem('tryline.v1')).who, JSON.parse(localStorage.getItem('tryline.v1')).profile.name, JSON.parse(localStorage.getItem('tryline.p.p1')).profile.name]);
      ok(json(b) === json([0, 's-players', 'p2', 'Ben', 'Ann']), 'tab A changes to Ben: tab B loads again at once, on Who\'s Playing?, Ben\'s game in tryline.v1 and Ann\'s parked (' + b.join(' | ') + ')');
      ok(!errs.length, 'no page errors in either tab (' + errs.slice(0, 3).join(' | ') + ')');
      await c2.close();
    }
    // the art late at a cold launch (the review, 21 Dec 2026): Who's Playing? comes first, its cards in shirts while the players' art loads;
    // once it is in, every card with a saved look shows it, the one playing now's and the others', and an inactive player's alone too
    {
      const LOOK = { g:0, skin:2, hair:3, style:4, b:1 }, LK = (name, who, look) => json({ settings:{ myClubLegacy:false, myClub:'FAR' }, profile:{ age:'junior', gender:null, look, name }, who });
      for (const [what, looks] of [['three players, each with a look', [LOOK, LOOK, LOOK]], ['two players, only Ben (not playing) with a look', [null, LOOK]]]) {
        const c = await browser.newContext({ viewport:{ width:667, height:375 } }); await c.addInitScript(PERSON);
        const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
        await p.goto(base, { waitUntil:'load' });
        const m = {}, list = [];
        looks.forEach((look, i) => { m[i ? K('p' + (i + 1)) : V1] = LK(['Ann', 'Ben', 'Cat'][i], 'p' + (i + 1), look); list.push({ id:'p' + (i + 1), c:i }); });
        m[IDX] = json({ v:1, on:'p1', n:looks.length, list, gone:[] });
        await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, m);
        let release; const held = new Promise(r => { release = r; });
        await p.route('**/assets/players/players.json', async r => { await held; await r.continue(); });
        await p.reload({ waitUntil:'load' }); await p.waitForTimeout(400);
        const PICS = () => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, window.__tryline.behind.ART.state, [...document.querySelectorAll('#pl-grid [data-pic]')].map(e => e.dataset.pic + ':' + (e.querySelectorAll('canvas').length === 1 && !e.querySelector('.jersey') ? 'look' : e.querySelector('.jersey') && !e.querySelector('canvas') ? 'shirt' : 'other')).join()];
        const want = after => looks.map((l, i) => 'p' + (i + 1) + ':' + (l && after ? 'look' : 'shirt')).join();
        const before = await p.evaluate(PICS);
        release();
        await p.waitForFunction(() => window.__tryline.behind.ART.state !== 'loading', null, { timeout:15000 }).catch(() => {});
        await p.waitForTimeout(200);
        const after = await p.evaluate(PICS);
        ok(before[0] === 's-players' && before[1] === 'loading' && before[2] === want(false), `${what}: Who's Playing? at a cold launch while the art loads, every card in its shirt (${before.join(' | ')})`);
        ok(after[0] === 's-players' && after[1] === 'ready' && after[2] === want(true) && !errs.length, `${what}: the art in, each saved look on its card, once, the rest in their shirts (${after.join(' | ')}${errs.length ? '; ' + errs[0] : ''})`);
        await c.close();
      }
    }
    // in the app, Ben's parked save lost and Preferences slow past the start (the review, 21 Dec 2026): a card, Add Player or Remove tapped
    // meanwhile says why nothing happens, and the line goes once it answers; a keyboard player on Ben's card when it answers keeps their
    // place, his card drawn again with his name, and the arrow keys still go on from it
    {
      const LOOK = { g:0, skin:2, hair:3, style:4, b:1 }, LK = (name, who) => json({ settings:{ myClubLegacy:false, myClub:'FAR' }, profile:{ age:'junior', gender:null, look:LOOK, name }, who });
      const all = { [V1]:LK('Ann', 'p1'), [K('p2')]:LK('Ben', 'p2'), [K('p3')]:LK('Cat', 'p3'), [IDX]:json({ v:1, on:'p1', n:3, list:[{ id:'p1', c:0 }, { id:'p2', c:1 }, { id:'p3', c:2 }], gone:[] }) };
      const WAIT = 'Players are still loading. Try again in a moment.';
      const slowApp = async () => {
        const c = await browser.newContext({ viewport:{ width:667, height:375 } }); await c.addInitScript(PERSON);
        await c.addInitScript(prefsAt => {
          const prefs = new Map(Object.entries(prefsAt)); let open; const gate = new Promise(r => { open = r; }); window.__answer = () => open();
          window.Capacitor = { isNativePlatform:() => true, Plugins:{ Preferences:{ get:({ key }) => gate.then(() => ({ value:prefs.has(key) ? prefs.get(key) : null })),
            set:({ key, value }) => { prefs.set(key, value); return Promise.resolve(); }, remove:({ key }) => { prefs.delete(key); return Promise.resolve(); } } } };
        }, all);
        const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
        await p.goto(base, { waitUntil:'load' });
        const lost = { ...all }; delete lost[K('p2')];
        await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, lost);
        await p.reload({ waitUntil:'load' }); await p.waitForTimeout(2600);   // past the start's wait (nativeApp.wait, 2000ms)
        return { c, p, errs };
      };
      const NOTE = () => { const n = document.getElementById('pl-note'); return n.hidden ? 'hidden' : n.textContent; };
      const AT = () => { const a = document.activeElement; return [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, a && a.isConnected ? (a.dataset.id || a.id || a.tagName) : 'gone', (document.querySelector('#pl-grid [data-id="p2"]') || {}).getAttribute?.('aria-label')]; };
      {
        const { c, p, errs } = await slowApp();
        await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
        const waiting = await p.evaluate(AT), said = await p.evaluate(NOTE);
        const add = await p.evaluate(() => { document.getElementById('pl-note').hidden = true; return [window.__tryline.players.add(), document.getElementById('pl-note').textContent, JSON.parse(localStorage.getItem('tryline.players')).list.length]; });
        ok(json(waiting) === json(['s-players', 'p2', 'Player 2']) && said === WAIT && add[0] === false && add[1] === WAIT && add[2] === 3, `Preferences slow: Ben's card, Enter on it, and Add Player each say why nothing happens (${said} | ${add.join(' | ')})`);
        await p.evaluate(() => { document.getElementById('pl-note').hidden = false; window.__answer(); }); await p.waitForTimeout(500);
        const answered = await p.evaluate(AT), gone = await p.evaluate(NOTE);
        await p.keyboard.press('ArrowRight');
        const next = await p.evaluate(AT);
        ok(json(answered) === json(['s-players', 'p2', 'Ben, Junior']) && next[1] === 'p3' && !errs.length, `Preferences answers while the keyboard is on Ben's card: the card drawn again with his name, the focus still on it, and the arrow keys go on (${waiting.join(' | ')} / ${answered.join(' | ')} / ${next[1]}${errs.length ? '; ' + errs[0] : ''})`);
        ok(gone === 'hidden', 'and the line saying why goes (' + gone + ')');
        await c.close();
      }
      {
        const { c, p, errs } = await slowApp();
        await p.click('#pl-manage'); await p.waitForTimeout(500);   // a look before each tap after a card comes or goes, as above
        for (const d of await p.evaluate(() => window.__tryline.kids.gate().answer)) await p.click('#pg-k' + d);
        await p.waitForTimeout(500);
        await p.click('#pl-grid [data-rm="p3"]'); await p.waitForTimeout(100);
        const rm = await p.evaluate(() => [document.getElementById('m-remove').hidden, document.getElementById('pl-note').hidden ? 'hidden' : document.getElementById('pl-note').textContent, !!localStorage.getItem('tryline.p.p3')]);
        ok(json(rm) === json([true, WAIT, true]) && !errs.length, `Preferences slow: Manage Players' Remove opens no card, says why, and Cat is kept (${rm.join(' | ')})`);
        await c.close();
      }
    }
    // a removal by keyboard: once it has finished and Who's Playing? is drawn again, the focus is on the next Remove, not lost to the page
    {
      const c = await browser.newContext({ viewport:{ width:667, height:375 } }); await c.addInitScript(PERSON);
      const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(base, { waitUntil:'load' });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, family(3));
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(300);
      await p.click('#pl-manage'); await p.waitForTimeout(500);   // a look before each tap after a card comes or goes, as above
      for (const d of await p.evaluate(() => window.__tryline.kids.gate().answer)) await p.click('#pg-k' + d);
      await p.waitForTimeout(500);
      await p.focus('#pl-grid [data-rm="p3"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
      await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      const at = await p.evaluate(() => { const a = document.activeElement; return [a && a.isConnected ? (a.dataset.rm ? 'Remove ' + a.dataset.rm : a.id || a.tagName) : 'gone', localStorage.getItem('tryline.p.p3')]; });
      ok(json(at) === json(['Remove p2', null]) && !errs.length, `Remove Cat by keyboard: Cat gone, the focus on Ben's Remove once the picker is drawn again (${at[0]}${errs.length ? '; ' + errs[0] : ''})`);
      await c.close();
    }
    // six players and Add Player, and Manage Players, at every size
    for (const [w, h] of [[844, 390], [667, 375], [844, 340], [667, 320], [568, 320]]) for (const touch of [true, false]) {
      const kind = `${w}x${h} ${touch ? 'touch' : 'desk'}`;
      const c = await browser.newContext({ viewport:{ width:w, height:h }, hasTouch:touch, isMobile:touch });
      await c.addInitScript(PERSON);
      const p = await c.newPage(); await p.goto(base, { waitUntil:'load' });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, family(6));
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(300);
      const a = await p.evaluate(MEASURE);
      ok(a.id === 's-players' && a.scroll <= 0 && a.wide <= 0 && !a.small.length && !a.off.length && a.n === 7, `${kind}: six players: no scroll, nothing off the screen, every target 44px (${json(a)})`);
      await p.evaluate(() => window.__tryline.players.manage(true));
      const b = await p.evaluate(MEASURE);
      ok(b.scroll <= 0 && b.wide <= 0 && !b.small.length && !b.off.length && b.n === 12, `${kind}: Manage Players, a Remove under five: the same (${json(b)})`);
      await c.close();
    }
    // 18. Shrink names to fit (20 Dec 2026, the owner: "Shrink names to fit"): a name of twelve wide letters, and twelve Japanese kana, whole on
    //     Who's Playing? in every language at every size, never cut and never on two lines, at 12px or more (careerFit's floor for a name);
    //     three players (the owner's 568x320), and six at 568x320 and 667x375, where a column gives way to make the room (playersFit)
    const LONG = ['WWWWWWWWWWWW', '\u30ef'.repeat(12), 'Sam', 'MMMMMMMMMMMM', 'Alexandra-Lo', '\u30e0'.repeat(12)];
    //     The text itself is measured, to a hundredth of a pixel (the review: scrollWidth's whole pixels passed MMMMMMMMMMMM at 17px at 736x414,
    //     0.03px too wide and drawn with its ellipsis), and its height inside the box (low: the accent over a capital, ÉLODIE's, was cut off the top)
    const NAMES = () => [...document.querySelectorAll('#pl-grid .pl-name')].map(e => {
      const k = getComputedStyle(e), r = e.getBoundingClientRect(), px = parseFloat(k.fontSize), g = document.createRange(); g.selectNodeContents(e);
      const t = g.getBoundingClientRect(), pad = n => parseFloat(k[n]) || 0;
      return { t:e.textContent, cut:t.width > r.width - pad('paddingLeft') - pad('paddingRight') + 0.01, low:t.top < r.top - 0.01 || t.bottom > r.bottom + 0.01, px, lines:Math.round((r.height - pad('paddingTop') - pad('paddingBottom'))/(parseFloat(k.lineHeight) || px)), w:+t.width.toFixed(2), room:+(r.width - pad('paddingLeft') - pad('paddingRight')).toFixed(2) };
    });
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h, n] of [[568, 320, 3], [667, 320, 3], [667, 375, 3], [736, 414, 3], [844, 340, 3], [844, 390, 3], [568, 320, 6], [667, 375, 6], [736, 414, 6]]) {
      const c = await browser.newContext({ viewport:{ width:w, height:h } }); await c.addInitScript(PERSON);
      const p = await c.newPage(); await p.goto(base, { waitUntil:'load' });
      const more = lang === 'en' ? {} : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }, m = {}, list = [];
      for (let i = 1; i <= n; i++) { m[i === 1 ? V1 : K('p' + i)] = save(LONG[i - 1], 'p' + i, more); list.push({ id:'p' + i, c:i - 1 }); }
      m[IDX] = json({ v:1, on:'p1', n, list, gone:[] });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, m);
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(300);
      const names = await p.evaluate(NAMES), a = await p.evaluate(MEASURE), lng = await p.evaluate(() => document.documentElement.lang);
      const bad = names.filter(x => x.cut || x.low || x.px < 12 || x.lines !== 1);
      ok(a.id === 's-players' && lng === lang && names.length === n + (n < 6 ? 1 : 0) && !bad.length && a.scroll <= 0 && !a.small.length && !a.off.length, `${w}x${h} ${lang}, ${n} players: every name whole on one line at 12px or more, no scroll, every target 44px (${names.map(x => `${x.t} ${x.px}px ${x.w}/${x.room}`).join(', ')}${bad.length ? '; cut: ' + bad.map(x => x.t).join(', ') : ''})`);
      if (n === 6) {
        await p.evaluate(() => window.__tryline.players.manage(true));
        const names2 = await p.evaluate(NAMES), b = await p.evaluate(MEASURE), bad2 = names2.filter(x => x.cut || x.low || x.px < 12 || x.lines !== 1);
        ok(!bad2.length && b.scroll <= 0 && !b.small.length && !b.off.length && b.n === 12, `${w}x${h} ${lang}: Manage Players the same, a Remove under five (${json(b)}${bad2.length ? '; cut: ' + bad2.map(x => x.t).join(', ') : ''})`);
      }
      await c.close();
    }
    // a name in letters of the typeface's Latin Extended part (ŴŴŴŴŴŴŴŴŴŴŴŴ), sent for only once the name is drawn, after fonts.ready: fitted
    // again as it arrives (loadingdone), never left at the fallback face's size with its ellipsis (the review: 19px and cut at 844x390)
    for (const [w, h] of [[844, 390], [740, 360]]) {
      const c = await browser.newContext({ viewport:{ width:w, height:h } }); await c.addInitScript(PERSON);
      const p = await c.newPage(); await p.goto(base, { waitUntil:'load' });
      const m = {}, list = [], ext = ['WWWWWWWWWWWW', '\u0174'.repeat(12), 'Sam'];
      ext.forEach((nm, i) => { m[i ? K('p' + (i + 1)) : V1] = save(nm, 'p' + (i + 1)); list.push({ id:'p' + (i + 1), c:i }); });
      m[IDX] = json({ v:1, on:'p1', n:3, list, gone:[] });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, m);
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(1500);
      const names = await p.evaluate(NAMES), bad = names.filter(x => x.cut || x.low || x.px < 12 || x.lines !== 1);
      ok(names.length === 4 && !bad.length && names[0].px === names[1].px, `${w}x${h}: ${ext[1]} whole once its letters' face is in, the size of WWWWWWWWWWWW beside it (${names.map(x => `${x.t} ${x.px}px ${x.w}/${x.room}`).join(', ')})`);
      await c.close();
    }
    // accents over and under capitals whole, top and bottom (the review: ÉLODIE, ÅSA and ZOË-ANN lost their marks to the clip at line-height 1),
    // on the cards with pictures and on the smallest phone's, where the name has the card's top line
    for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) {
      const c = await browser.newContext({ viewport:{ width:w, height:h } }); await c.addInitScript(PERSON);
      const p = await c.newPage(); await p.goto(base, { waitUntil:'load' });
      const m = {}, list = [], marks = ['\u00c9lodie', '\u00c5sa', 'Zo\u00eb-Ann', '\u00c7a\u011fr\u0131', '\u00c5ngstr\u00f6m-\u0104', 'Sam'];
      marks.forEach((nm, i) => { m[i ? K('p' + (i + 1)) : V1] = save(nm, 'p' + (i + 1)); list.push({ id:'p' + (i + 1), c:i }); });
      m[IDX] = json({ v:1, on:'p1', n:6, list, gone:[] });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, m);
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(1000);
      const names = await p.evaluate(NAMES), bad = names.filter(x => x.cut || x.low || x.px < 12 || x.lines !== 1);
      ok(names.length === 6 && !bad.length, `${w}x${h}: ${names.map(x => x.t).join(', ')}: every mark whole, above and below${bad.length ? ' (cut: ' + bad.map(x => x.t).join(', ') + ')' : ''}`);
      await c.close();
    }
    // every width a phone in landscape may be, 568 to 932 in 4s, at six heights, the page turned and fitted again as it goes (resize): the
    // widest names in English and in Japanese, three players and six, none drawn wider than its box, none under 12px
    for (const [lang, n] of langs([['en', 3], ['en', 6], ['ja', 3], ['ja', 6]])) for (const h of [320, 340, 375, 390, 414, 430]) {
      const c = await browser.newContext({ viewport:{ width:568, height:h } }); await c.addInitScript(PERSON);
      const p = await c.newPage(); await p.goto(base, { waitUntil:'load' });
      const more = lang === 'en' ? {} : { lang, union:'JPN' }, m = {}, list = [];
      for (let i = 1; i <= n; i++) { m[i === 1 ? V1 : K('p' + i)] = save(LONG[i - 1], 'p' + i, more); list.push({ id:'p' + i, c:i - 1 }); }
      m[IDX] = json({ v:1, on:'p1', n, list, gone:[] });
      await p.evaluate(m => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, m);
      await p.reload({ waitUntil:'load' }); await p.waitForTimeout(300);
      const bad = []; let seen = 0;
      for (let w = 568; w <= 932; w += 4) {
        await p.setViewportSize({ width:w, height:h }); await p.waitForTimeout(20);
        for (const x of await p.evaluate(NAMES)) { seen++; if (x.cut || x.low || x.px < 12 || x.lines !== 1) bad.push(`${w}: ${x.t} ${x.px}px ${x.w}/${x.room}`); }
      }
      ok(seen > 0 && !bad.length, `${lang}, ${n} players, ${h} tall, 568 to 932 wide: ${seen} names, every one whole on one line at 12px or more${bad.length ? ' (cut: ' + bad.slice(0, 6).join(', ') + ')' : ''}`);
      await c.close();
    }
  } finally { await browser.close(); server.close(); }
})();

fs.rmSync(tmp, { recursive:true, force:true });
console.log(`Players: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
