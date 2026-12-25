// Club mode: the dilemmas (the owner's decisions of 24 Dec 2026; docs/head-coach/Club mode plan.md, "Club dilemmas"). Headless, seeded, through the
// game's own calls (the last part in Chromium):
//   1. when: six a season, three on Kids and at Minis, never before the first game nor two rounds running, no card twice, the same after a reload
//   2. which: over many seasons every card comes up, and only when it fits (the bus away, the bog at home, a price only where it can be paid)
//   3. each answer does what its chips say, for the next game only, and no more; the money exact to the Oval
//   4. one never answered does nothing; Skip Ahead is never asked; Watch and Instant alike; what the answers are worth in wins, small
//   5. saves: round trips at every point, older and damaged ones
//   6. the pictures and the screen: by touch, a controller and the keyboard, in five languages at 844x390, 667x375 and 568x320 (TRYLINE_PLAYWRIGHT=1)
// node tools/club-ask.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, M = C.M, W = C.W;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 24); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v)), settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:o.union || 'ENG', county:'SUR' }), seed)[0], ...o }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); };
const summer = (seed, o) => { const j = fresh(seed, o); season(j); j.board.strikes = 0; C.advance(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const Q = C.Q, IDS = C.ASKS.map(d => d.id), man = (j, id) => j.pool.find(m => m.id === id), opt = q => C.ASKS.find(d => d.id === q.id).opts;
const mine = j => C.fixtures(j, j.chain.findIndex(c => c.ids.includes(j.id))).map((r, i) => (r.some(p => p.includes(j.id)) ? i : -1)).filter(i => i >= 0), rounds = j => { const g = mine(j); return C.askRounds(j).map(r => g.indexOf(r)); };   // which of the club's own games: a round it sits out is none (-1)
/* A question of the kind wanted (id), waiting before the next game: seasons played till it comes up. */
const upTo = (id, seed0 = 1, prep) => { for (let sd = seed0; sd < seed0 + 60; sd++) { const j = fresh(sd); j.funds = 9000; if (prep) prep(j); for (let g = 0; j.stage === 'tests' && g < 60; g++) { const q = C.askNow(j); if (q && q.id === id) return j; if (q) C.askPick(1); H.sim(); } } return null; };

// 1. when
{
  let n = [], close = 0, first = 0, same = true; for (let sd = 1; sd <= 200; sd++) { const j = fresh(sd), r = rounds(j); n.push(r.length); if (r.includes(0)) first++; for (let i = 1; i < r.length; i++) if (r[i] - r[i - 1] < 2) close++; if (r.join() !== rounds(j).join()) same = false; }
  ok(n.every(v => v === Q.n) && Q.n === 6 && !close && !first && same, `200 seasons: six rounds each (${Math.min(...n)} to ${Math.max(...n)}), never the first game, never two running`);
  // each answer for the game it was asked before, a round the club sits out between or not, and the same after a reload; the bog only with a game to come
  { let asked = 0, early = 0, byes = 0, bog = 0; const wrong = [], again = [], N = 24, two = v => +(+v).toFixed(4);
    for (let sd = 1; sd <= N; sd++) { let j = fresh(sd); const g = mine(j); for (let i = 0; j.stage === 'tests' && i < 60; i++) { j.funds = 9000; const q = C.askNow(j); if (q) { asked++; if (!i) early++;
      const f = H.ahead(j), bye = i && g[i - 1] !== f.round - 1, d = C.ASKS.find(x => x.id === q.id), o = d.id === 'rest' || d.opts[0].fx.stam ? 0 : d.opts[1].fx.stam || d.opts[1].fx.mood ? 1 : 0, fx = d.opts[o].fx, s0 = H.sheet(j), st = H.blend(j, s0, 0).stamina; if (bye) byes++; if (d.id === 'bog' && i === g.length - 1) bog++;
      const says = () => { const k = C.job, s = H.sheet(k); return [C.askMood(k), C.askOff(k, q.who), two(H.blend(k, s, 0).stamina)].join('/'); }; C.askPick(o); const got = says(), want = [Q.mood*(fx.mood || 0), !!fx.off, fx.off || fx.form ? got.split('/')[2] : two(Math.min(5, st + Q.stam*(fx.stam || 0)))].join('/'); if (got !== want) wrong.push(`${sd}:${f.round} ${q.id} ${got} for ${want}`); if (bye || sd % 6 === 0) { reload(); j = C.job; if (says() !== got) again.push(sd + ' ' + q.id); } } H.sim(); } }
    ok(!early && !wrong.length && !again.length && byes > 3, `${asked} answers each hold for the next game, ${byes} of them after a round off, over a reload too` + (wrong.length + again.length ? ': ' + [...wrong, ...again].slice(0, 5).join(' | ') : '')); ok(asked/N > 5.6 && !bog, `${(asked/N).toFixed(1)} asked a season, none lost to a round off; the bog never before the last game`); }
  const at = fresh(7), r0 = JSON.stringify(D.rnd ? 0 : 0); void r0; let g = 0; while (!C.askNow(at) && g++ < 20) H.sim(); const a = canon(C.askNow(at)); ok(a && canon(C.askNow(at)) === a && canon(C.askNow(reload())) === a, 'the same question however often it is looked at, and after a reload');
  settings.kids = true; settings.diff = 0; const kn = []; for (let sd = 1; sd <= 40; sd++) { const j = fresh(sd); kn.push(rounds(j).length); } ok(kn.every(v => v === Q.kids) && Q.kids === 3, `Kids: three (${Math.min(...kn)} to ${Math.max(...kn)})`);
  settings.kids = false; settings.diff = 1; setAge('mini'); ok(rounds(fresh(3)).length === 3, 'Minis: three'); setAge('junior'); ok(rounds(fresh(3)).length === 6, 'Juniors: six'); setAge('adult');
}

// 2. which
{
  const seen = Object.fromEntries(IDS.map(i => [i, 0])), bad = [], per = [];
  for (let sd = 1; sd <= 40; sd++) { const j = fresh(sd), had = []; j.funds = 4000; for (let g = 0; j.stage === 'tests' && g < 60; g++) {
    const q = C.askNow(j), f = H.ahead(j), s = H.sheet(j); if (q) { seen[q.id]++; if (had.includes(q.id)) bad.push('twice ' + q.id); had.push(q.id); const home = f.home === f.user, w = q.who == null ? null : man(j, q.who);
      if ((q.id === 'bus' && home) || (q.id === 'bog' && !home)) bad.push(q.id + ' in the wrong place'); if (q.id === 'rest' && !((w.rs | 0) >= Q.rest && s.xi.includes(w.id))) bad.push('rest for one not due'); if (q.id === 'mentor' && !(w.age >= Q.senior && man(j, q.young).age <= Q.young)) bad.push('mentor');
      for (const k of ['bus', 'bog', 'dinner']) if (q.id === k && j.funds < C.askMoney(j, k)) bad.push(k + ' unpaid'); C.askPick(sd & 1); if (C.askNow(j)) bad.push('asked again'); } H.sim(); } per.push(had.length); }
  ok(!bad.length, 'forty seasons: no card twice, each only when it fits' + (bad.length ? ': ' + [...new Set(bad)].join(', ') : '')); ok(IDS.every(i => seen[i] >= 5), `every card comes up: ${IDS.map(i => i + ' ' + seen[i]).join(', ')}`);
  ok(per.reduce((a, v) => a + v, 0)/per.length > 5, `${(per.reduce((a, v) => a + v, 0)/per.length).toFixed(1)} a season on average (${Math.min(...per)} to ${Math.max(...per)})`);
  const poor = []; for (let sd = 1; sd <= 12; sd++) { const j = fresh(sd); for (let g = 0; j.stage === 'tests' && g < 60; g++) { j.funds = 0; const q = C.askNow(j); if (q) { poor.push(q.id); C.askPick(1); } H.sim(); } } ok(poor.length && !poor.some(i => ['bus', 'bog', 'dinner'].includes(i)), 'a club with no money is never asked to spend it');
  settings.kids = true; settings.diff = 0; const K = new Set(), money = []; for (let sd = 1; sd <= 24; sd++) { const j = fresh(sd); for (let g = 0; j.stage === 'tests' && g < 60; g++) { const q = C.askNow(j); if (q) { K.add(q.id); const A = opt(q).map(o => o.kfx || o.fx); if (A.some(x => x.cost || x.gain || x.mood < 0 || x.fit || x.bog || x.off || (x.form && x.form[1] < 0))) money.push(q.id); const f0 = j.funds, l0 = canon(j.ledger); C.askPick(g & 1); if (j.funds !== f0 || canon(j.ledger) !== l0) money.push(q.id + ' books'); } H.sim(); } }
  ok(!money.length && [...K].sort().join() === 'dinner,photo,school', `Kids: ${[...K].sort().join(', ')}, no money and nothing bad` + (money.length ? ': ' + money : '')); settings.kids = false; settings.diff = 1;
}

// 3. what each answer does
{
  const pick = (id, i, prep) => { const j = upTo(id, 1, prep); if (!j) { ok(false, id + ' never came up'); return null; } const q = copy(C.askNow(j)), s = H.sheet(j), f = H.ahead(j), was = { funds:j.funds, L:copy(j.ledger), mood:H.moodNow(j, s), us:H.modelUs(j, f, s), xi:s.xi.slice(), who:q.who == null ? null : copy(man(j, q.who)) }; const r = C.askPick(i); return { j, q, r, was, who:q.who == null ? null : man(j, q.who), s2:H.sheet(j), f }; };
  const net = x => x.j.funds - x.was.funds, mood = x => +(H.moodNow(x.j, x.s2) - x.was.mood).toFixed(4), U = j => C.unit(j);
  let x = pick('bus', 0); ok(x.r && net(x) === -C.askMoney(x.j, 'bus') && x.j.ledger.extras - (x.was.L.extras || 0) === C.askMoney(x.j, 'bus') && C.askMood(x.j) === 0, `another bus: ${net(x)} Ovals, booked as an extra, nothing else`);
  ok(Math.abs(C.askMoney(x.j, 'bus') - 100) <= 25 && Math.abs(C.askMoney(x.j, 'bog') - 150) <= 35 && Math.abs(C.askMoney(x.j, 'photo') - 150) <= 35, `at the bottom level: a bus ${C.askMoney(x.j, 'bus')}, the pitch ${C.askMoney(x.j, 'bog')}, a photo day ${C.askMoney(x.j, 'photo')}`);
  x = pick('bus', 1); ok(net(x) === 0 && C.askMood(x.j) === -Q.mood && (mood(x) === -Q.mood || x.was.mood < Q.mood - 1), 'cars: free, the mood a quarter down'); H.sim(); ok(C.askMood(x.j) === 0, 'and gone after the game');
  x = pick('photo', 0); ok(net(x) === C.askMoney(x.j, 'photo') && x.j.ledger.photo === C.askMoney(x.j, 'photo') && C.askMood(x.j) === 0, `photo day: +${net(x)}, its own line in the books`); x = pick('photo', 1); ok(net(x) === 0 && C.askMood(x.j) === Q.mood, 'training: the mood up');
  x = pick('dinner', 0); ok(net(x) === -C.askMoney(x.j, 'dinner') && C.askMood(x.j) === Q.mood, 'dinner: paid, the mood up');
  x = pick('dinner', 1); { const now = H.modelUs(x.j, x.f, x.s2); ok(net(x) === 0 && Math.abs(now.row.stamina - x.was.us.row.stamina - Q.stam) < 1e-9 && ['pace', 'power', 'handling', 'kicking'].every(k => now.row[k] === x.was.us.row[k]), 'an early night: Stamina up, nothing else'); H.sim(); ok(C.askStam(x.j) === 0, 'for one game'); }
  x = pick('school', 0); ok(C.askMood(x.j) === Q.mood && x.who.fit === 1, 'a player sent to the school: the mood up, that player Tired'); x = pick('school', 1); ok(x.who.fit === x.was.who.fit && C.askStam(x.j) === Q.stam && C.askMood(x.j) === 0, 'or everyone trains');
  x = pick('extra', 0); ok(x.who.form === x.was.who.form + 1, 'an extra session: form up a step'); x = pick('extra', 1); ok(x.who.form === x.was.who.form && C.askStam(x.j) === Q.stam, 'or rest');
  x = pick('bog', 0); ok(net(x) === -C.askMoney(x.j, 'bog') && C.askBog(x.j, x.f.round) === 1, 'the pitch repaired: paid, knocks as ever'); x = pick('bog', 1); ok(net(x) === 0 && C.askBog(x.j, x.f.round) === 2 && C.askBog(x.j, x.f.round + 1) === 1, 'or played on: twice the knocks, that game only');
  { const base = canon([0]); void base; let one = 0, two = 0; for (let sd = 1; sd <= 160; sd++) for (const b of [0, 1]) { const j = fresh(sd); while (H.ahead(j).home !== H.ahead(j).user) H.sim(); if (b) j.ask = { y:j.year, used:['bog'], at:H.ahead(j).round, r:H.ahead(j).round, bog:1 }; H.sim(); const n = j.pool.filter(m => m.knock).length; if (b) two += n; else one += n; } ok(two > 1.5*one && two < 2.6*one, `160 games each way: ${one} knocks on a good pitch, ${two} on the bog`); }
  x = pick('mentor', 0); { const { j, q } = x; ok(x.who.form === -1 && j.ask.grow.id === q.young && j.ask.grow.y === j.year, 'the senior helps: form down a step, the youngster noted'); }
  // hcGrow shares a year's growth out in whole points, so a skill at its cap can now and then hold a point or two over to the next year
  { let more = 0, same = 0, less = 0; for (let sd = 1; sd <= 26; sd++) { const j0 = upTo('mentor', sd*7); if (!j0) continue; const id = C.askNow(j0).young; C.askPick(0); X.save(); const text = memory['tryline.v1'], end = help => { const s = JSON.parse(text); if (!help) delete s.club.ask.grow; X.restore(s); setAge('adult'); C.mode = true; const k = C.job; season(k); k.board.strikes = 0; C.advance(); const m = man(k, id); return m ? m.sk.reduce((a, v) => a + v, 0) : null; }, a = end(true), b = end(false); if (a == null || b == null) continue; if (a > b) more++; else if (a < b) less++; else same++; } ok(more >= 18 && less <= 2, `and grows faster: more by the summer ${more} times, the same ${same}, less ${less}`); }
  x = pick('mentor', 1); ok(x.who.form === 1 && !x.j.ask.grow, 'or not: form up a step');
  x = pick('rest', 0); { const { j, q, who } = x; ok(!x.s2.xi.includes(q.who) && x.was.xi.includes(q.who) && C.askOff(j, q.who) && x.s2.xi.length === 7 && new Set(x.s2.xi).size === 7, 'a rest: out of the seven for the game, somebody else in'); H.sim(); ok(!who.fit && !(who.rs | 0) && !C.askOff(j, q.who) && !who.knock, 'and back fresh after it, no knock'); }
  { const j = upTo('rest', 1), q = C.askNow(j), s = H.sheet(j); H.sheetSet ? H.sheetSet(s) : (j.sheet = copy(s)); C.askPick(0); const t = H.sheet(j); ok(!t.xi.includes(q.who), 'a seven you set: covered'); H.sim(); ok(H.sheet(j).xi.includes(q.who), 'and the shirt back after the rest'); }
  x = pick('rest', 1); ok(x.s2.xi.join() === x.was.xi.join() && C.askMood(x.j) === -Q.mood, 'or plays: the seven as it was, the mood down');
  const j = fresh(3); ok(!C.askPick(0) && !C.askNow(j), 'nothing to answer before the first game'); const k = upTo('bus', 1); ok(!C.askPick(2) && !C.askPick(-1) && C.askNow(k), 'no third answer');
}

// 3b. Kids and back; who is In Form; the sheet's note
{
  const bad = [], form = []; let n = 0; for (let sd = 1; sd <= 30; sd++) { const j = fresh(sd); for (let g = 0; j.stage === 'tests' && g < 60; g++) { j.funds = 9000; const q = C.askNow(j); if (q) { const a = canon(q); settings.kids = true; settings.diff = 0; const k = C.askNow(j); if (k && !C.ASKS.find(d => d.id === k.id).kids) bad.push(sd + ' ' + k.id); settings.kids = false; settings.diff = 1; n++; if (canon(C.askNow(j)) !== a) bad.push(sd + ' ' + q.id); const d = C.ASKS.find(x => x.id === q.id), o = d.opts.findIndex(x => x.fx.form && x.fx.form[1] > 0); if (o >= 0) { C.askPick(o); if (man(j, q.who).form !== 1) form.push(sd + ' ' + q.id); } else C.askPick(1); } H.sim(); } }
  ok(!bad.length && n > 100, `${n} questions: Kids and back shows the same one` + (bad.length ? ': ' + bad.slice(0, 5) : '')); ok(!form.length, '“in Form” is In Form' + (form.length ? ': ' + form.slice(0, 5) : ''));
  const j = upTo('rest', 1), q = C.askNow(j), s = H.sheet(j); H.sheetSet(s); const hurt = s.xi.find(id => id !== q.who && id !== s.c && id !== s.k); man(j, hurt).knock = true; H.carry(j); C.askPick(0); const N = H.carried(j); ok(N.ko.length === 1 && N.ko[0][0] === hurt && N.rest.length === 1 && N.rest[0][0] === q.who, 'a rest given beside a real knock: the note keeps both'); H.sheetOpen(); const say = H.sheetState().note.text; ok(/Knock: /.test(say) && new RegExp('Rested: .* for ' + H.name(man(j, q.who))).test(say), say); H.sheetCancel(); man(j, hurt).knock = false;
}

// 4. never answered, and what it is worth
{
  const line = (sd, look) => { const j = fresh(sd), out = []; for (let g = 0; j.stage === 'tests' && g < 60; g++) { if (look) C.askNow(j); H.sim(); out.push(canon([j.funds, j.pool.map(m => [m.id, m.form, m.fit, m.knock, m.sk])])); } return out.join(); };
  ok([61, 62, 63].every(sd => line(sd, true) === line(sd, false)), 'a season with its questions left unanswered is the season with none');
  { const j = summer(71); C.skip(2, { move:false, star:false, youth:false, deal:false, market:false }); ok(!C.job.ask || !(C.job.ask.used || []).length, 'Skip Ahead is never asked'); void j; }
  { let diff = 0, n = 0; for (const [id, i] of [['dinner', 0], ['dinner', 1], ['bus', 1], ['school', 0]]) { const j = upTo(id, 5); C.askPick(i); X.save(); const s = memory['tryline.v1'], run = f => { X.restore(JSON.parse(s)); setAge('adult'); C.mode = true; const k = C.job, r0 = k.round; f(); return canon([k.mine[r0], k.pool.map(m => [m.id, m.form, m.knock])]); }; n++; if (run(() => H.sim()) !== run(() => { H.watchStart(); H.watchFinish(); })) diff++; } ok(!diff, `watched untouched as on Instant, after ${n} answers`); }
  const j = fresh(13), f = H.ahead(j), s = H.sheet(j), them = H.modelUs(j, f, s, 0); them.home = 0; const N = 9000, win = (m, st) => { const a = H.modelUs(j, f, s, m); a.home = 0; a.row = { ...a.row, stamina:a.row.stamina + st }; let w = 0; for (let q = 0; q < N; q++) { const r = H.model(a, them, { seed:q*7919 + 3 }).score; w += r[0] > r[1] ? 1 : r[0] === r[1] ? 0.5 : 0; } return 100*w/N; };
  const e = win(0, 0), up = win(Q.mood, 0), dn = win(-Q.mood, 0), st = win(0, Q.stam); ok([up, dn, st].every(v => Math.abs(v - e) < 1.2), `an even game, in 100: ${e.toFixed(1)} wins; mood up ${up.toFixed(1)}, down ${dn.toFixed(1)}, Stamina up ${st.toFixed(1)}`);
}

// 5. saves
{
  const j = upTo('mentor', 1); let a = canon(j); ok(canon(reload()) === a, 'round trips with a question waiting'); C.askPick(0); a = canon(C.job); ok(canon(reload()) === a, 'and with an answer under way'); const k = upTo('rest', 1); void k; C.askPick(0); a = canon(C.job); ok(canon(reload()) === a, 'and with a player given the game off');
  X.save(); const base = JSON.parse(memory['tryline.v1']); let threw = 0; for (const bad of [null, 7, 'x', [], {}, { y:'a' }, { y:1, used:'no', at:'x', now:7 }, { y:1, used:['none', 3, 'bus', 'bus'], at:999, now:{ r:1, id:'constructor', who:1 } }, { y:1, r:2, mood:9, stam:5, bog:'1', off:99999, grow:{ y:1, id:99999 } }, { y:1, used:[], at:-1, now:{ r:4, id:'mentor', who:null, young:null } }]) { try { const s = copy(base); s.club.ask = bad; X.restore(s); setAge('adult'); C.mode = true; const q = C.job; if (!q) threw++; else { const A = q.ask; if (A && (A.mood || A.stam || A.bog || A.off || A.grow || A.now || A.used.some(u => !IDS.includes(u)) || new Set(A.used).size !== A.used.length)) threw++; C.askNow(q); H.moodNow(q, H.sheet(q)); } } catch (e) { threw++; } } ok(!threw, 'damaged ones put right');
  { const s = copy(base); delete s.club.ask; X.restore(s); setAge('adult'); ok(C.job && !C.job.ask, 'one from before the dilemmas loads as it was'); }
}

// 6. the pictures, and the screen
{
  const L = T.careerLife, bad = []; for (const d of C.ASKS) for (let i = 0; i < 2; i++) { const a = L.ART['club.' + d.id + '.' + i]; if (!a || /<(?!\/?(?:g|path|circle|ellipse|rect)\b)[a-z]|\bid=|url\(|href|NaN|undefined/i.test(a())) bad.push(d.id + i); } ok(!bad.length && C.ASKS.length === 8 && Object.keys(L.ART).filter(k => k.startsWith('club.')).length === 16, 'sixteen pictures, only shapes' + (bad.length ? ': ' + bad : ''));
  const words = [...fs.readFileSync(new URL('../src/club-ask.js', import.meta.url), 'utf8').matchAll(/K_\('([^']+)'/g), ...fs.readFileSync(new URL('../src/ui-club-ask.js', import.meta.url), 'utf8').matchAll(/T_\('([^']+)'/g)].map(m => m[1]), out = words.filter(w => /\b(sponsor|purchase|buy|bought|coin|gem|credit|premium|reward|unlock|advert|bonus|pounds|bet|beer|bribe)/i.test(w)); ok(words.length > 30 && !out.length, 'none of the words kept out of the club\'s screens' + (out.length ? ': ' + out : ''));
}

await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const SET = `const T = window.__tryline, C = T.club, H = T.coach; window.askUp = (id, kids) => { T.debug.goHome(); H.set(null); T.profile.get().age = 'adult'; for (let sd = 1; sd < 90; sd++) { C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:sd, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), sd)[0] }); C.mode = true; j.funds = 9000; for (let g = 0; j.stage === 'tests' && g < 24; g++) { const q = C.askNow(j); if (q && q.id === id) { T.teams.save(); C.hubOpen(); return true; } if (q) C.askPick(1); H.sim(); } } return false; };`;
  await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await page.evaluate(x => new Function(x)(), SET); await wait(300); }, go = s => page.evaluate(x => new Function(x)(), s), shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/ask-${n}-${w}.png` }) : null);
    const on = () => page.evaluate(() => [...document.querySelectorAll('.screen')].find(s => !s.hidden)?.id), used = () => page.evaluate(() => (window.__tryline.club.job.ask?.used || []).slice(-1)[0]);
    const fits = () => page.evaluate(() => { const S = document.getElementById('s-club-ask'), bad = []; if (S.hidden) return ['not up']; if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight)); for (const b of S.querySelectorAll('button')) { const r = b.getBoundingClientRect(); for (const c of b.querySelectorAll('.cr-chip')) { const q = c.getBoundingClientRect(); if (q.right > r.right - 1 || q.left < r.left + 1 || q.bottom > r.bottom - 1 || c.scrollWidth > c.clientWidth + 1) bad.push('chip out: ' + c.textContent); } if (r.height < 43.5) bad.push('short'); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1) bad.push('off the screen'); } for (const e of S.querySelectorAll('.cr-q, .cr-opt .nm, .cr-chip, .cq-eyebrow')) { if (e.scrollWidth > e.clientWidth + 1) bad.push('wide ' + e.textContent); const p = e.closest('button'); if (p) { const r = e.getBoundingClientRect(), q = p.getBoundingClientRect(); if (r.left < q.left - 1 || r.right > q.right + 1 || r.bottom > q.bottom + 1) bad.push('out ' + e.textContent); } } for (const a of S.querySelectorAll('.dk-art')) if (a.getBoundingClientRect().height < 40) bad.push('small picture'); return bad; });
    await load(); let bad = [];
    for (const id of IDS) { const up = await page.evaluate(i => window.askUp(i), id); if (!up) { bad.push(id + ' never up'); continue; } if (id === 'mentor') await go(`const j = window.__tryline.club.job, q = j.ask.now; for (const i of [q.who, q.young]) j.pool.find(m => m.id === i).s = 'Moengangongo';`); for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go('window.__tryline.club.hubOpen();'); await wait(60); const b = await fits(); if (b.length) bad.push(`${id} ${l}: ${b.slice(0, 2)}`); if (l === 'en' || process.env.SHOTS === undefined ? false : id === 'mentor' || id === 'bus') await shot(id + '-' + l); if (l === 'en') await shot(id); } await page.evaluate(() => window.__tryline.lang.set('en')); }
    ok(!bad.length, at + 'every card fits, five languages' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));
    await page.evaluate(() => window.askUp('bus')); await page.locator('#cq-opts [data-o="0"]').tap(); await wait(80); ok(await on() === 's-club-ask', at + 'a tap as it comes up is held'); await wait(700); await page.locator('#cq-opts [data-o="1"]').tap(); await wait(120); ok(await on() === 's-club' && await used() === 'bus', at + 'answered by touch, and the club after it');
    await page.evaluate(() => window.askUp('dinner')); await wait(700); await page.locator('#cq-back').tap(); await wait(120); const m = await on(); await load(); await go('const C = window.__tryline.club; C.mode = true; C.hubOpen();'); await wait(80); ok(m === 's-manage' && await on() === 's-club-ask', at + 'Back leaves it waiting, over a reload too');
    await wait(700); await go(`window.__tryline.setFocus(document.querySelector('#cq-opts [data-o="0"]'))`); await page.evaluate(() => window.__tryline.navMove(0, 1, 0)); const f1 = await page.evaluate(() => document.querySelector('.padfocus')?.dataset.o); await page.evaluate(() => window.__tryline.navMove(0, 0, -1)); const f2 = await page.evaluate(() => document.querySelector('.padfocus')?.id); await go(`window.__tryline.setFocus(document.querySelector('#cq-opts [data-o="1"]'))`); await page.evaluate(() => window.__tryline.navPress(0)); await wait(120); ok(f1 === '1' && f2 === 'cq-back' && await used() === 'dinner' && await on() === 's-club', at + `a controller: across, up to Back, pressed (${f1} ${f2})`);
    await page.evaluate(() => window.askUp('extra')); await wait(700); await page.locator('#cq-opts [data-o="0"]').focus(); await page.keyboard.press('Enter'); await wait(100); ok(await used() === 'extra', at + 'the keyboard'); await page.evaluate(() => window.askUp('photo')); await wait(700); await page.keyboard.press('Escape'); await wait(100); ok(await on() === 's-manage', at + 'Escape is its Back');
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Club dilemmas: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
