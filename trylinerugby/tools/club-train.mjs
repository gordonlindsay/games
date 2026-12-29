// Training in Manage (the owner, 26 Dec 2026: "Incorporate training ie the training individual games for focused player or team improvement"; src/club-train.js, its page
// src/ui-club-train.js). tools/training.mjs is another thing: the Skill Games themselves. Headless, seeded, through the game's own calls:
//   1. the six, each for its skill, every skill once; the youngest never have Tackling, by the game's own rule (practiceBarred)
//   2. one session before each game, a club's, a nation's and with both jobs each its own; none with no game to come or one under way; open again after it
//   3. One Player: what the stars are worth, for every player and skill of many squads: whole points only, never past the potential or the most they can reach here, what is
//      gained taken off the potential, the part of a point kept till it makes one; given once
//   4. Whole Team and Rest Day: that skill alone, for that game alone, through a half-time talk too; measured against a talk that lands (never more); tired players a step fresher
//   5. Coach Takes It: one star or two, about as often, the same after a reload; nothing here draws from the game's own chance
//   6. Play, through practiceStart: spent as the game starts and not before; the save then already has it, so the app closed in the middle has a sound save and no second go; one
//      go, no Try Again; the stars given and saved as the result card comes up, before Continue; left half way it is no stars; the job and the settings as they were
//   7. Skip Ahead, and a Test week's club game: the coach, one star, for the player picked last, or while they cannot for somebody who can; nobody ever picked, the season to the byte as before there was training
//   8. the save: to the byte, small, one from before it, damaged ones, a player who has gone, a new club
//   9. the balance: a season of three-star sessions against the training centre, over careers played alike
//  10. with what came since: no session lifts anybody past what the training centre lets them reach, whatever its level; an interview's morale and the training both count, and
//      neither touches the other; a watched match has the training from its kick-off through every call made in it; Next Game and Automatic train as the skip does
// and in Chromium (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it):
//  11. at two sizes, by touch: from Team, by Squad and its page Training (src/ui-manage-nav.js), into each of the five and out again with the stars its own card showed; left at the ready card, and half way; reloaded in the middle
//  12. at five sizes, two with an iPhone's margins: every state of the page whole, nothing scrolling, 44px, 11px, one yellow button; the keyboard, a controller, Escape
// node tools/club-train.mjs       (VERBOSE=1 lists every check, SHOTS=dir keeps pictures; in the browser SIZES=568x320 those sizes alone, ONLY=play or ONLY=page one of its two parts; RULES=0 leaves 1 to 10 out)
import fs from 'node:fs';
import { mine } from './langs.mjs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const R = T.train, C = T.club, H = T.coach, D = T.debug, P = T.practice, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const KEY = 'tryline.v1', memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 26); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(), setAge = v => { T.profile.get().age = v; }; D.CONFIRM.gap = -1; settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false; setAge('adult'); C.Q.n = C.Q.kids = 0;
settings.drillSeen = T.drills.DRILLS.map(d => d.id);       // Watch How has been seen: it plays by itself the first time only
const AT = { union:'ENG', county:'SUR' }, SK = H.KEYS, at = k => SK.indexOf(k), sum = l => l.reduce((a, b) => a + b, 0), avg = l => sum(l)/Math.max(1, l.length);
const club = (seed = 5, games = 0) => { D.goHome(); H.set(null); C.job = null; const j = C.start({ ...AT, seed, id:C.offersAt(C.floorFor(AT), seed)[0] }); C.mode = true; for (let g = 0; g < games && j.stage === 'tests'; g++) H.sim(); return j; };
const nation = (seed = 6, games = 0) => { D.goHome(); H.set(null); C.job = null; C.mode = false; const j = H.start({ nat:'WAL', cat:'women', seed }); if (games >= 0) H.announce(); for (let g = 0; g < games && j.stage === 'tests'; g++) H.sim(); return j; };
const anyone = (j, k) => { const i = at(k), row = R.row(j), m = R.men(j).slice().sort((a, b) => H.cap(row, b.pos, i) - H.cap(row, a.pos, i) || a.id - b.id)[0]; m.sk[i] = Math.min(m.sk[i], Math.max(1, H.cap(row, m.pos, i) - 10)); m.pot = Math.max(m.pot, 40); return m; };   // somebody with ten points of it to gain
const seasonOn = j => { while (j.stage === 'tests') H.sim(); C.advance(); if (j.stage === 'sacked') C.take(j.offers[0]); if (j.stage === 'close') C.newSeason(); };
const card = () => $('m-practice'), shown = id => !$(id).hidden;
{ const all = document.querySelectorAll, ids = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/<section class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]); document.querySelectorAll = q => (q === '.screen' ? ids.map($) : all(q)); }   // every screen there is, so one coming up puts the last away here too (the harness knows but a few)

if (process.env.RULES !== '0') {
/* ---------- 1. the six ---------- */
{
  ok(R.GAMES.map(g => g.id + ':' + g.k).join() === 'kick:kicking,pass:handling,cones:pace,tackle:power,defend:stamina,rest:null', 'the six, each for its skill'); ok(new Set(R.GAMES.map(g => g.k).filter(Boolean)).size === SK.length, 'every skill has one');
  ok(R.GAMES.every(g => !g.k || T.drills.DRILLS.some(d => d.id === g.id)), 'each a Skill Game there is');
  const list = () => R.list().map(g => g.id).join();
  ok(list() === 'kick,pass,cones,tackle,defend,rest', 'an adult has all six'); setAge('junior'); ok(list().includes('tackle'), 'a Junior too'); setAge('mini'); const mini = list(); setAge('adult'); settings.diff = 0; settings.kids = true; const kids = list();
  const j = club(5); ok(!R.can(j, 'tackle', 'team') && R.can(j, 'defend', 'team'), 'and refused, not only unlisted'); settings.kids = false; settings.diff = 1;
  ok(mini === 'kick,pass,cones,defend,rest' && kids === mini, 'a Mini and the Kids level have no Tackling');
}

/* ---------- 2. one before each game ---------- */
{
  const j = club(5); ok(R.why(j) === null && R.key(j) === '1:club:0', 'before round 1 there is one'); ok(!!R.take(j, 'pass', 'team') && R.why(j) === 'done' && !R.take(j, 'kick', 'team') && !R.take(j, 'rest'), 'had, there is not another');
  H.sim(); ok(R.why(j) === null && R.now(j) === null, 'after the game there is one for the next'); let n = 1; while (j.stage === 'tests') { if (R.take(j, 'rest')) n++; H.sim(); }
  ok(n === C.games(j) && R.why(j) === 'none', `one for each of the ${n} of a season and none at its end`); C.advance(); ok(R.why(j) === 'none', 'nor in the summer');
  const live = club(6); H.playGo(); D.exitMatch(); live.live = { kind:'club', round:live.round, us:0, them:0, ut:0, tt:0, t:0, s:null }; ok(R.why(live) === 'busy' && !R.take(live, 'rest'), 'none with the game under way'); live.live = null;
  const w = nation(6, -1); ok(R.why(w) === 'none', 'a nation: none on Squad Day'); H.announce(); ok(R.why(w) === null && R.key(w) === '1:champ:0' && R.men(w).length === 12, 'then one before each Test, for the 12'); H.sim(); ok(R.why(w) === null && !!R.take(w, 'rest') && R.why(w) === 'done', 'and the next');
}

/* ---------- 3. one player ---------- */
{
  ok(R.R.one.map(R.shown).join() === '0,0.3,0.6,1', 'the stars: 0.3, 0.6 and 1 of what a player reads'); let gained = 0, tries = 0, off = [];
  for (let seed = 1; seed <= 12; seed++) for (const j of [club(seed), nation(seed)]) for (let g = 0; g < 14 && j.stage === 'tests'; g++) {
    for (const m of R.men(j)) for (const [i, k] of SK.entries()) for (const s of [1, 2, 3]) {
      const c = copy(m), room = R.room(j, c, i), cap = H.cap(R.row(j), c.pos, i), up = R.gain(j, c, i, s); tries++;
      const added = c.sk[i] - m.sk[i], parts = ((c.tp || [])[i] | 0) - ((m.tp || [])[i] | 0);
      if (!c.sk.every(Number.isInteger) || c.pot !== m.pot - added || c.pot < 0 || added < 0 || (added && c.sk[i] > cap) || added > room || (up && added*100 + parts !== up && R.room(j, c, i) > 0) || (!room && up) || up > R.R.one[s] || c.sk.some((v, q) => q !== i && v !== m.sk[q])) off.push(`${m.s} ${k} ${s}: ${JSON.stringify([m.sk, m.pot, room, c.sk, c.pot, up, c.tp])}`);
      if (up) gained++;
    }
    const k = SK[g % 5], m = R.men(j).find(x => R.room(j, x, at(k)) > 3); if (m) { R.spend(j, R.GAMES.find(q => q.k === k).id, 'one', m.id); R.give(j, 3); } H.sim();
  }
  ok(!off.length && gained > 1000, `${tries} tried (${gained} with something to gain): whole points, one skill, off the potential, never past it or the most they can reach here${off.length ? ': ' + off[0] : ''}`);
  const j = club(5), m = anyone(j, 'power'), i = at('power'), sk = m.sk[i], pot = m.pot; m.pot = 40;
  R.spend(j, 'tackle', 'one', m.id); ok(m.sk[i] === sk, 'spent, nothing yet'); const t = R.give(j, 1); ok(t.up === 50 && m.sk[i] === sk && m.tp[i] === 50, 'one star: half a point, waiting'); ok(R.give(j, 3) === null && m.tp[i] === 50, 'given once');
  H.sim(); R.spend(j, 'tackle', 'one', m.id); R.give(j, 1); ok(m.sk[i] === sk + 1 && !m.tp && m.pot === 39, 'the next makes it whole, off the potential, and nothing is left waiting');
  m.pot = 1; H.sim(); m.knock = false; ok(R.worth(j, m, i, 3) === 100, 'one point left to gain: three stars bring no more, and the page says so'); R.spend(j, 'tackle', 'one', m.id); R.give(j, 3); ok(m.pot === 0 && m.sk[i] === sk + 2 && !m.tp, 'to the end of the potential');
  H.sim(); m.knock = false; ok(!R.can(j, 'tackle', 'one', m.id) && !R.take(j, 'tackle', 'one', m.id) && R.can(j, 'tackle', 'team'), 'and then not at all, though the whole team can'); m.pot = pot;
  const n = anyone(j, 'pace'); ok(R.can(j, 'cones', 'one', n.id), 'somebody who can'); n.knock = true; ok(!R.can(j, 'cones', 'one', n.id), 'nobody trains with a knock'); n.knock = false; ok(!R.can(j, 'cones', 'one', 99999) && !R.can(j, 'nonsense', 'team') && !R.can(j, 'cones', 'both'), 'nor somebody or something there is not');
  const f = club(9), first = R.first(f, 'kick'), can = R.men(f).filter(x => R.room(f, x, at('kicking')) > 0); ok(!can.length || (can.includes(first) && can.every(x => H.W.kicking[x.pos - 1] <= H.W.kicking[first.pos - 1] + 0.1)), 'the one offered can gain, at a shirt that needs it');
}

/* ---------- 4. the whole team, and a rest ---------- */
{
  const j = club(5, 2), base = H.blend(j, H.sheet(j)), diff = () => { const b = H.blend(j, H.sheet(j)); return SK.map(k => Math.round((b[k] - base[k])*1000)/1000).join(); };
  for (const [g, w, s, want] of [['pass', 'team', 3, '0,0,0.08,0,0'], ['kick', 'team', 2, '0,0,0,0.05,0'], ['cones', 'team', 1, '0.03,0,0,0,0'], ['tackle', 'team', 0, '0,0,0,0,0'], ['defend', 'team', 3, '0,0,0,0,0.08'], ['rest', 'rest', 0, '0,0,0,0,0.05']]) {
    const was = j.trn; delete j.trn; const fit = j.pool.map(m => m.fit); R.spend(j, g, w); R.give(j, s); j.pool.forEach((m, q) => { m.fit = fit[q]; }); ok(diff() === want, `${g}, ${s} stars: ${want}`); if (was) j.trn = was;
  }
  delete j.trn; R.spend(j, 'pass', 'team'); R.give(j, 3); const keep = copy(j.trn); H.sim(); ok(R.up(j, 'handling') === 0, 'for that game alone'); ok(j.trn.at === keep.at, '(the record is only out of date)');
  // a half-time talk blends the side again: what it was given by the training, and by a dilemma's rest, stays
  { const q = club(5, 1); R.spend(q, 'cones', 'team'); R.give(q, 3); H.playGo(); const M0 = T.M; const row = SK.map(k => M0.nat[0][k]); M0.half = 1; M0.phase = 'break'; M0.score[0] = 0; M0.score[1] = 30; let moved = null; for (const id of ['demand', 'lift', 'keep']) { M0.hc.talk = null; const r = H.halfTalk(id); if (r && r.d) { moved = SK.map((k, i) => M0.nat[0][k] - row[i] - r.d*H.HC.mood); break; } }
    ok(moved && moved.every(v => Math.abs(v) < 0.011), `through a half-time talk that moved the mood (${moved ? moved.map(v => v.toFixed(3)) : 'none did'})`); D.exitMatch(); }
  { const q = club(7, 1), men = q.pool; men[0].fit = 2; men[1].fit = 1; men[2].fit = 2; men[2].knock = true; R.take(q, 'rest'); ok(men[0].fit === 1 && men[1].fit === 0 && men[2].fit === 2, 'Rest Day: Spent is Tired, Tired is Fresh, and a knock is not for resting off'); }
  // against a talk that lands, on every ability: the same two sides, the same games, home as often as away; ten times the size, so the count is of games and not of luck
  const N = 5000, side = { pace:2.6, power:2.6, handling:2.6, kicking:2.6, stamina:2.6 }, wins = row => { let w = 0; for (let s = 1; s <= N; s++) { const m = H.model({ row, home:s % 2 === 0 }, { row:side, home:s % 2 === 1 }, { seed:Math.imul(s, 2654435761) >>> 0 }); w += m.score[0] > m.score[1] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0; } return w/N*100; };
  const level = wins(side), talk = H.TALK.step*H.HC.mood, by = (up, x = 10) => (wins(Object.fromEntries(SK.map(k => [k, side[k] + (up[k] || 0)*x]))) - level)/x, T3 = by(Object.fromEntries(SK.map(k => [k, talk]))), each = SK.map(k => by({ [k]:R.R.team[3] }, 7)), se = 100*Math.sqrt(0.5/N)/7;
  ok(avg(each) < T3 && each.every(v => v < T3 + se && v > T3*0.5), `three stars for the team are worth ${avg(each).toFixed(2)} more wins in 100 (${each.map(v => v.toFixed(2))}), a talk that lands ${T3.toFixed(2)}`);
  ok(R.R.team.every((v, i, a) => !i || v > a[i - 1]) && R.R.rest <= R.R.team[2], 'more for more stars, and a rest under what the best of them bring');
}

/* ---------- 5. Coach Takes It ---------- */
{
  let one = 0, two = 0, same = true; for (let seed = 1; seed <= 12; seed++) { const j = club(seed); while (j.stage === 'tests') { const s = R.coach(j); if (s === 1) one++; else if (s === 2) two++; const again = C.cleanJob(copy(j)), t = R.take(j, 'pass', 'team'); same &&= t.s === s && R.coach(again) === s; H.sim(); } }
  ok(one + two > 150 && Math.abs(one/(one + two) - 0.5) < 0.12, `one star ${one} times, two ${two}, never more`); ok(same, 'the same after a reload');
  const j = club(5, 1), m = anyone(j, 'power'), draw = Math.random; let drawn = 0; Math.random = () => { drawn++; return draw(); }; R.first(j, 'kick'); R.take(j, 'tackle', 'one', m.id); H.blend(j, H.sheet(j)); Math.random = draw; ok(!drawn, 'nothing drawn from the game\'s chance');
}

/* ---------- 6. Play ---------- */
{
  const saved = () => JSON.parse(memory[KEY] || '{}');
  for (const who of ['club', 'nation']) {
    const j = who === 'club' ? club(5, 1) : nation(6, 1), field = who === 'club' ? 'club' : 'coach', mode0 = C.mode, m = anyone(j, 'power'), before = canon(j), set = canon({ ...settings });
    R.open(); ok(shown('s-club-train'), who + ': the page'); let back = []; ok(R.play(j, 'tackle', 'one', m.id, s => back.push(s)) && P.state() && P.state().id === 'tackle' && P.state().ready, 'Play is the Skill Game\'s own ready card'); ok(/Back to Training/.test($('pr-select').textContent), 'and its way back says where');
    ok(canon(j) === before, 'nothing spent yet'); $('pr-select').click(); ok(back.join() === 'false' && !P.state() && canon(j) === before && R.why(j) === null, 'left there: as if it had never been opened');
    C.mode = mode0; back = []; R.play(j, 'tackle', 'one', m.id, s => back.push(s)); $('pr-retry').click(); const S = saved()[field]; ok(P.state() && !P.state().ready && R.why(j) === 'done' && S && S.trn && S.trn.s === 0 && S.trn.at === R.key(j), 'started: spent, and the save has it at once');
    ok(canon(saved().settings) === set, 'with the settings as they were, not the game\'s own');
    const load = (who === 'club' ? C.cleanJob : H.clean)(copy(S)); ok(!!load && R.why(load) === 'done' && canon(load.pool) === canon(JSON.parse(before).pool) && R.give(load, 3) === null, 'the app closed there: a sound save, the session had, and no stars to come');
    const sk = m.sk.slice(), pot = m.pot; P.finish(true, 'Good.', 3); ok(shown('m-practice') && $('pr-retry').hidden && $('pr-next').hidden && $('pr-select').textContent === 'Continue', 'done: one go, so no Try Again, and Continue');
    { const S2 = saved()[field], shut = (who === 'club' ? C.cleanJob : H.clean)(copy(S2)), M = H.man(shut, m.id); ok(shut.trn.s === 3 && shut.trn.up === 166 && M.sk[1]*100 + ((M.tp || [])[1] | 0) === sk[1]*100 + 166 && canon(saved().settings) === set, 'the app closed on the result card, before Continue: its three stars and what they brought are in the save'); } $('pr-select').click();
    C.mode = mode0; ok(back.join() === 'true' && !P.state() && j.trn.s === 3 && j.trn.up === 166 && m.sk[1]*100 + ((m.tp || [])[1] | 0) === sk[1]*100 + 166 && m.pot === pot - (m.sk[1] - sk[1]), 'its three stars, once'); ok(canon(saved()[field].trn) === canon(j.trn), 'and saved'); ok(canon({ ...settings }) === set, 'the settings as they were');
    H.sim(); C.mode = mode0; const was = m.sk.slice(); m.knock = false; if (R.room(j, m, 1)) { back = []; R.play(j, 'tackle', 'one', m.id, s => back.push(s)); $('pr-retry').click(); P.leave(); ok(back.join() === 'true' && j.trn.s === 0 && canon(m.sk) === canon(was) && R.why(j) === 'done', 'left half way: had, with no stars'); }
  }
  // the page's own way in and out
  const j = club(5, 1); R.open(); R.pick('pass', true); R.go(); ok(P.state() && P.state().id === 'pass', 'Play on the page'); $('pr-retry').click(); P.finish(true, 'Good.', 2); $('pr-select').click(); ok(shown('s-club-train') && C.mode && j.trn.g === 'pass' && j.trn.s === 2 && /tn-on/.test($('tn-side').innerHTML) && /2 Stars/.test($('tn-side').innerHTML), 'and back on it, with its stars');
  R.back(); ok(shown('s-club') && !shown('s-coach-sheet'), 'Back: the club\'s page'); ok(C.menuGo('squad', 'train') && shown('s-club-train') && /tn-on/.test($('tn-side').innerHTML) && /2 Stars/.test($('tn-side').innerHTML) && !/tn-go/.test($('tn-side').innerHTML), 'and Training again: that session, with its stars, and no other'); H.sim(); H.sheetOpen(); const up = C.menuState().at.join(); ok(up === 'team,players' && C.menuGo('squad', 'train') && C.menuState().at.join() === 'squad,train' && C.menuState().pages.includes('train') && /tn-go/.test($('tn-side').innerHTML) && !/tn-on/.test($('tn-side').innerHTML), 'until the next game');
  const own = T.drills.start; own('kick'); ok(!P.state().opts && /Back to Skill Games/.test($('pr-select').textContent), 'a Skill Game of its own is as it was'); P.state().ready = false; P.finish(true, '', 3); ok(!$('pr-retry').hidden && $('pr-retry').textContent === 'Try Again', 'Try Again and all'); P.leave();
}

/* ---------- 7. nobody there to train ---------- */
{
  const run = (seed, f) => { const j = club(seed); if (f) f(j); C.skip('season'); return j; };
  const a = run(11), b = run(11); ok(canon(a) === canon(b) && !a.trn && a.pool.every(m => !m.tp), 'nobody ever picked: no training');
  let id = null, sk = 0; const c = run(11, j => { const m = anyone(j, 'power'); id = m.id; m.pot = 60; sk = m.sk[1]*100; R.spend(j, 'tackle', 'one', id); R.give(j, 1); sk = m.sk[1]*100 + ((m.tp || [])[1] | 0); });
  const m = H.man(c, id), n = c.trn && c.trn.last; ok(!!n && n[0] === id && c.trn.w === 'one' && c.trn.s === 1, 'picked once: the coach takes every one after, one star'); ok(!!m && m.sk[1]*100 + ((m.tp || [])[1] | 0) > sk + 150, `and it adds up (${m ? (m.sk[1]*100 + ((m.tp || [])[1] | 0) - sk)/100 : 'gone'} points of Power)`);
  const d = run(11, j => { const m = anyone(j, 'power'); m.pot = 60; R.spend(j, 'tackle', 'one', m.id); R.give(j, 1); }); ok(canon(c) === canon(d), 'the same again');
  // the one picked at their limit, hurt or gone, over two seasons of Skip Ahead: somebody trains before every game all the same, and yours again whenever they can
  { const n = { games:0, none:0, yours:0, other:0, wrong:0, moved:0 }, off = Object.fromEntries(Object.keys(C.STOPS).map(k => [k, false])); let gone = 0;
    for (let seed = 1; seed <= 12; seed++) { let j = club(seed); const g = ['kick', 'cones', 'tackle'][seed % 3], i = SK.indexOf(R.GAMES.find(x => x.id === g).k), m = R.first(j, g); if (!R.take(j, g, 'one', m.id)) continue; m.pot = Math.min(m.pot, 6); H.sim();
      for (let y = 0; y < 2; y++) { while (j.stage === 'tests') { const at = R.key(j), p = H.man(j, m.id), can = !!p && H.squadMen(j).includes(p) && !p.knock && R.room(j, p, i) > 0; if (y && !gone && p) { j.pool = j.pool.filter(x => x !== p); j.sheet = null; gone++; j = C.job = C.cleanJob(copy(j)); C.mode = true; continue; } C.skip('game', off); n.games++; if (!j.trn || j.trn.at !== at) n.none++; else { j.trn.id === m.id ? n.yours++ : n.other++; n.wrong += (can && (j.trn.id !== m.id || j.trn.g !== g)) || (!can && j.trn.id === m.id && j.trn.g === g); } n.moved += !j.trn || canon(j.trn.last) !== canon([m.id, g]); } j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); C.newSeason(); } }
    ok(n.games > 150 && !n.none && !n.wrong && !n.moved && n.other > 50 && gone, `at their limit, hurt or gone: ${n.games} games skipped, somebody trained before all of them but ${n.none}, yours ${n.yours} times and somebody else ${n.other}; who you picked stays so`); }
  // who is offered first has all of three stars to gain, wherever anybody has
  { let looks = 0, full = 0, bad = 0; for (let seed = 1; seed <= 8; seed++) { const j = club(seed, 3); for (const g of R.GAMES.filter(x => x.k)) { const i = SK.indexOf(g.k), can = R.men(j).filter(m => R.worth(j, m, i, 3) >= R.R.one[3]), m = R.first(j, g.id); looks++; if (can.length) { full++; if (!can.includes(m)) bad++; } } } ok(looks === 40 && full > 20 && !bad, `offered first: somebody with all of three stars to gain, in the ${full} of ${looks} where there is one (${bad} not)`); }
  const e = club(11, 1), q = anyone(e, 'power'); R.spend(e, 'tackle', 'one', q.id); R.give(e, 3); H.sim(); H.sim(); ok(R.now(e) === null && e.trn.s === 3, 'Instant from the team page is not a skip: the button was there to press');
}

/* ---------- 8. the save ---------- */
{
  for (const [who, make, clean] of [['a club', () => club(5, 3), C.cleanJob], ['a nation', () => nation(6, 2), H.clean]]) {
    const j = make(), bare = canon(clean(copy(j))); ok(bare === canon(clean(JSON.parse(bare))) && !/"trn"|"tp"/.test(bare), who + ': none of it until there is some'); const m = anyone(j, 'stamina'); R.spend(j, 'defend', 'one', m.id); R.give(j, 1);
    const s = canon(copy(j)), k = clean(copy(j)); ok(canon(clean(copy(k))) === canon(k) && canon(k.trn) === canon(j.trn) && canon(H.man(k, m.id).tp) === canon(m.tp), who + ': the session and the part of a point read back'); ok(JSON.stringify(j.trn).length < 100, `${JSON.stringify(j.trn).length} letters of save`);
    const bad = [null, 7, 'x', [], {}, { at:'1:club:3' }, { at:j.trn.at, g:'egg', w:'one', id:m.id }, { at:j.trn.at, g:'kick', w:'one', id:99999 }, { at:j.trn.at, g:'rest', w:'team' }, { at:'<b>', g:'kick', w:'team', last:[m.id, 'rest'] }]; ok(bad.every(t => { const q = clean({ ...copy(j), trn:t }); return q && !q.trn && R.why(q) === null; }), who + ': a damaged one is none');
    const f = clean({ ...copy(j), trn:{ ...j.trn, s:44, up:9e9 } }); ok(f.trn.s <= 3 && f.trn.up <= 166, who + ': its stars and its gain held'); ok([[1], 'x', [100, 0, 0, 0, 0], [0.5, 0, 0, 0, 0], [0, 0, 0, 0, 0], [-1, 0, 0, 0, 0]].every(tp => { const q = clean({ ...copy(j), pool:copy(j).pool.map(x => (x.id === m.id ? { ...x, tp } : x)) }); return !H.man(q, m.id).tp; }), who + ': nor a damaged part of a point'); void s;
  }
  const j = club(5, 1), m = anyone(j, 'power'); R.spend(j, 'tackle', 'one', m.id); R.give(j, 1); j.pool = j.pool.filter(x => x.id !== m.id); const q = C.cleanJob(copy(j)); ok(q && canon(q.trn) === canon({ at:null, g:null, w:'one', s:0, up:0, last:[m.id, 'tackle'] }), 'a player who has gone: no session of theirs, and the game they were picked for is kept'); H.sim(); ok(R.first(j, 'tackle') !== m, 'and somebody else offered');
  const z = club(5, 1); R.spend(z, 'tackle', 'one', anyone(z, 'power').id); R.give(z, 1); z.stage = 'sacked'; z.offers = C.offersAt(C.floorFor(AT), 5).filter(id => id !== z.id).slice(0, 1); C.take(z.offers[0]); ok(!z.trn, 'a new club starts with none');
}

/* ---------- 9. the balance ---------- */
/* Careers hands off, alike but for this: none of it, a session of three stars before every game given where it helps the best seven most, and the training centre at the top. What
   each brings is the best seven's Overall as a season starts, against the same career with neither. The long run, and the numbers it was settled on, are in tools/CHECKS.md. */
{
  const over = j => avg(H.firstSeven(j.pool).filter(Boolean).map(H.overall)), S = 5, seeds = Array.from({ length:process.env.QUICK ? 6 : 14 }, (_, i) => i + 1);
  const run = (seed, stars, lv) => { const j = club(seed), out = [], add = {}; for (let s = 0; s < S; s++) { j.board.strikes = 0; while (j.stage === 'tests') { j.ground.train = lv;
      if (stars) { const xi = H.sheet(j).xi, row = R.row(j); let best = null; for (const m of R.men(j)) SK.forEach((k, i) => { const w = R.worth(j, m, i, stars, row)*H.W[k][m.pos - 1]*(xi.includes(m.id) ? 1 : 0.4); if (w > 0 && (!best || w > best.w)) best = { w, m, k }; }); const g = best && R.GAMES.find(q => q.k === best.k).id; if (best) { R.spend(j, g, 'one', best.m.id); add[s] = (add[s] || 0) + R.give(j, stars).up/100; } }
      H.sim(); } j.board.strikes = 0; C.advance(); if (j.stage !== 'close') break; C.newSeason(); out.push(over(j)); } return { out, add:sum(Object.values(add))/S }; };
  const none = seeds.map(s => run(s, 0, 1)), three = seeds.map(s => run(s, 3, 1)), top = seeds.map(s => run(s, 0, C.TOP || 5)), gap = L => avg(L.map((r, i) => avg(r.out.map((v, q) => v - none[i].out[q]).filter(Number.isFinite))));
  const g3 = gap(three), gT = gap(top);
  console.log(`     three stars before every game: ${g3.toFixed(2)} on the best seven, ${avg(three.map(r => r.add)).toFixed(1)} skill points a season; the training centre at the top: ${gT.toFixed(2)}`);
  ok(g3 > 0 && g3 < 1 && (gT < 1 || g3 < gT), `it helps, and is a small thing: ${g3.toFixed(2)} of a rating point, never one, nor what a training centre worth the name brings`);
}
/* ---------- 10. with what came since (1.27, 1.28): the training centre's ceilings, interviews, a match watched with its calls, Automatic ---------- */
{
  const lift = (j, k) => H.blend(j, H.sheet(j))[k], most = [];
  for (let lv = 1; lv <= (C.TOP || 5); lv++) { const j = club(5); j.ground.train = lv; const row = R.row(j), m = R.men(j)[0], i = at('power'), cap = H.cap(row, m.pos, i); m.pot = 9999; m.sk[i] = 1; let n = 0; while (R.gain(j, m, i, 3) && n < 999) n++; ok(m.sk[i] === cap && !m.tp, `training centre at level ${lv}: ${n} sessions of three stars stop at the ${cap} it lets them reach`); most.push(cap); }
  ok(most.every((v, i, a) => !i || v >= a[i - 1]) && most[4] > most[0], `which only the centre raises (${most})`);
  { const j = club(5, 2), bare = lift(j, 'handling'); j.iv = { n:1, log:[], mood:1 }; const said = lift(j, 'handling'); R.spend(j, 'pass', 'team'); R.give(j, 3); const both = lift(j, 'handling'); ok(said > bare && Math.abs(both - said - R.R.team[3]) < 1e-9, `what you told the press and the training both count (${(said - bare).toFixed(3)} and ${(both - said).toFixed(3)})`); H.sim(); ok(!j.iv.mood && R.up(j, 'handling') === 0, 'and both for that game alone'); }
  { // a question still up over the result: the next session is there all the same, and neither touches the other
    const j = club(5, 1); H.last(); const asked = T.interview.ask(), m = anyone(j, 'power'), iv = canon(j.iv); ok(asked && !!T.interview.now(j) && R.why(j) === null && !!R.take(j, 'tackle', 'one', m.id) && canon(j.iv) === iv, 'a session with a question still up'); const trn = canon(j.trn), sk = canon(m.sk); T.interview.pick(0); ok(canon(j.trn) === trn && canon(m.sk) === sk, 'and its answer leaves the session as it was'); }
  { // watched, asked about everything: the training is in the match from its kick-off, through every call, a page loaded again, and to its result
    const calls = settings.calls; settings.calls = 2; let n = 0, same = true, up = true, fin = true;
    for (const who of ['club', 'nation']) for (let seed = 5; seed < 9; seed++) { const j = who === 'club' ? club(seed, 1) : nation(seed, 1), f = H.ahead(j), row0 = H.modelUs(j, f, H.sheet(j)).row.handling; R.take(j, 'pass', 'team'); const s = j.trn.s; up &&= Math.abs(H.modelUs(j, f, H.sheet(j)).row.handling - row0 - R.R.team[s]) < 1e-9;
      H.watchStart(); ok(R.why(j) === 'busy' && !R.auto(j), who + ': watching, no session'); let m = H.watchMatch(); for (let e = 1; e <= m.events.length; e++) { const a = H.watchAsk(m, e); if (!a) continue; const o = a.opts[a.opts.length - 1].id; if (H.watchCall(o, e)) { n++; m = H.watchMatch(); } }
      const again = (who === 'club' ? C.cleanJob : H.clean)(copy(j)); same &&= canon(H.watchMatch(again).events) === canon(m.events) && canon(again.trn) === canon(j.trn); const c = H.watchFinish(); fin &&= !!c && c.us === m.score[0] && c.them === m.score[1] && R.why(j) === (j.stage === 'tests' ? null : 'none'); }
    settings.calls = calls; ok(up, 'a watched match kicks off with the team\'s training'); ok(n > 10 && same, `the same match with it when the page is loaded again, ${n} calls made`); ok(fin, 'and it is the result, with a session for the next'); }
  { // Next Game and Automatic: the coach's one star before each game nobody was there for, never a second where you had yours
    const ready = () => { const j = club(11); if (C.askNow(j)) C.askPick(0); const m = anyone(j, 'power'); m.pot = 60; R.spend(j, 'tackle', 'one', m.id); R.give(j, 3); return [j, m, () => m.sk[1]*100 + ((m.tp || [])[1] | 0)]; };
    { const [j, , v] = ready(), a = v(); C.skip('game'); ok(v() === a && j.trn.s === 3, 'Next Game after your own session: yours stands, and there is no other'); const m = H.man(j, j.trn.last[0]), free = !m.knock; if (C.askNow(j)) C.askPick(0); C.skip('game'); ok(v() - a === (free ? 50 : 0) && (!free || j.trn.s === 1), 'the next, nobody there: one star'); }
    { const [j, , v] = ready(), a = v(); for (let n = 0; n < 6 && j.stage === 'tests'; n++) { C.skip('auto'); if (C.askNow(j)) C.askPick(0); } ok(v() > a, `Automatic too (${(v() - a)/100} points by where it stopped)`); } }
}
}

/* ---------- 11 and 12. in the browser ---------- */
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.jpg':'image/jpeg' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const phone = async (w, h, margins, coach = false) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    if (margins) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:{ left:47, right:47, bottom:21 } }); }
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach, played:9 }, profile:{ age:'adult' } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); };
    await load(); const go = (s, a) => page.evaluate(([x, a]) => new Function('a', x)(a), [s, a]);
    const on = () => page.evaluate(() => { const m = [...document.querySelectorAll('.modal')].find(x => !x.hidden), s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return m ? m.id : s ? s.id : 'play'; });
    const tap = async sel => { await wait(520); const b = await page.locator(sel).first().boundingBox({ timeout:4000 }); if (!b) throw Error('no ' + sel); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await wait(200); return on(); };
    return { ctx, page, errors, load, go, on, tap, job:() => page.evaluate(() => { const j = window.__tryline.coach.get() && !window.__tryline.club.mode ? window.__tryline.coach.get() : window.__tryline.club.job; return { trn:j.trn || null, sk:j.pool.map(m => [m.id, m.sk, m.tp || null]) }; }) };
  };
  const CLUB = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = a && a.age || 'adult'; C.Q.n = C.Q.kids = 0; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; const n = a && a.games != null ? a.games : 3; for (let g = 0; g < n; g++) H.sim(); T.teams.save();`;
  const NATION = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'WAL', cat:'women', seed:6 }); H.announce(); T.teams.save();`;
  const into = async p => (await p.tap('#hz-squad') === 'm-pages' ? p.tap('#mn-list [data-page="train"]') : p.on());   // from the team page: Squad, and Training in its list
  const sized = L => (process.env.SIZES ? L.filter(([w, h]) => process.env.SIZES.split(',').includes(w + 'x' + h)) : L), only = process.env.ONLY || '';
  const shoot = async (p, n) => { if (process.env.SHOTS) await p.page.screenshot({ path:`${process.env.SHOTS}/train-${n}.png` }); };

  // 11. into each of them and out again
  if (only !== 'page') for (const [w, h, margins] of mine(sized([[844, 390, true], [568, 320, false]]))) {
    const p = await phone(w, h, margins), at = `${w}x${h}: `;
    await p.go(CLUB); await p.go('window.__tryline.coach.sheetOpen()'); await wait(300);
    const sizeUp = k => p.go(`const T = window.__tryline, R = T.train, j = T.club.job, i = T.coach.KEYS.indexOf(a), row = R.row(j), m = R.men(j).slice().sort((x, y) => T.coach.cap(row, y.pos, i) - T.coach.cap(row, x.pos, i))[0]; m.sk[i] = Math.min(m.sk[i], Math.max(1, T.coach.cap(row, m.pos, i) - 10)); m.pot = Math.max(m.pot, 40);`, k);   // somebody with room for it
    for (const [g, who] of [['kick', 'team'], ['pass', 'one'], ['cones', 'team'], ['tackle', 'one'], ['defend', 'team']]) {
      if (who === 'one') await sizeUp({ pass:'handling', tackle:'power' }[g]);
      if (await into(p) !== 's-club-train') { ok(false, at + g + ': no Training by the team page\'s Squad, but ' + await p.on()); break; }
      await p.tap(`[data-g="${g}"]`); await p.tap(`[data-w="${who}"]`); const was = await p.job(); const up = await p.tap('#tn-go');
      await p.page.waitForFunction(() => !document.getElementById('demo-skip').hidden || !document.getElementById('m-practice').hidden, null, { timeout:4000 });
      if (await p.page.evaluate(() => !document.getElementById('demo-skip').hidden)) await p.tap('#demo-skip');   // Watch How, the first time
      const ready = await p.page.evaluate(() => { const P = window.__tryline.practice.state(); return P ? [P.id, P.ready, document.getElementById('pr-eyebrow').textContent, document.getElementById('pr-select').textContent].join() : ''; });
      ok(ready === `${g},true,Training,Back to Training`, at + `${g}: Play brings up its own ready card (${ready || up})`);
      const fit = await p.page.evaluate(() => { const c = document.querySelector('#m-practice > *'), r = c.getBoundingClientRect(); return r.top >= -0.5 && r.bottom <= innerHeight + 0.5; }); ok(fit, at + g + ': the card is whole');
      const well = g === 'cones' || g === 'pass';          // these two are played well below: the frames wait from the start, or a busy machine has the first runner caught before the thumb is on the stick
      if (well) await p.page.evaluate(() => { const raf = window.requestAnimationFrame, q = []; window.requestAnimationFrame = f => q.push(f); window.__framesOn = () => { window.requestAnimationFrame = raf; q.forEach(f => raf(f)); }; });
      ok(await p.tap('#pr-retry') === 'play', at + g + ': playing'); const left = await p.page.evaluate(() => JSON.parse(localStorage.getItem('tryline.v1')).club.trn); ok(left && left.g === g && left.s === 0, at + g + ': had, in the save, from its start');
      // played: real touches on the stick and the button while it runs, then on to its end at the engine's own steps
      const spot = async sel => { const b = await p.page.locator(sel).boundingBox(); return b && [b.x + b.width/2, b.y + b.height/2]; }, A = await spot('#a-a').catch(() => null); if (A && !well) for (let i = 0; i < 3; i++) { await p.page.touchscreen.tap(...A); await wait(120); }
      const over = await p.page.evaluate(() => { const T = window.__tryline, K = T.input; const X = T.drills, stick = (x, y) => { const m = Math.max(1, Math.hypot(x, y)), t = T.behind.stickTurn(0); x /= m; y /= m; K.jx = t ? y*t : x; K.jy = t ? -x*t : y; }, sprint = on => { if (on && !K.cDown) K.cPressed = true; K.cDown = on; K.src.c = on ? 1 : 0; };
        // Cones and Create a Gap as somebody who knows how (tools/training.mjs plays them so), for stars that must come back; the others with a thumb anywhere
        const Q = X.CONES, way = [...Q.gates.slice(0, Q.out).map(([x, y]) => [x + 0.5, y]), [Q.turn[0] + 2, Q.turn[1] - 3], [Q.turn[0] + 2, Q.turn[1] + 2], ...Q.gates.slice(Q.out).map(([x, y]) => [x - 0.5, y]), [Q.line - 3, 46]]; let at = 0, who = null;
        const cones = st => { const me = st.cones.me, [x, y] = way[at], dx = x - me.x, dy = y - me.y; if (Math.hypot(dx, dy) < 1.2 && at < way.length - 1) at++; stick(dx, dy); sprint(at > Q.out + 1); };
        const pass = st => { const G = st.gap, me = T.sides.ctrlOf(0), b = T.M.ball; if (G.R.stage !== 'play' || !me) { who = null; stick(0, 0); sprint(false); return; } const def = X.gapMark(me); if (!def) { const q = T.M.players.find(p => p.team === 1 && !G.drawn.has(p) && p.down <= 0 && Math.hypot(me.x - p.x, me.y - p.y) < 6 && p.x >= me.x - 1); stick(1, q ? (me.y >= q.y ? 0.7 : -0.7) : 0); sprint(true); return; } stick(1, 0); sprint(false); if (b.state === 'held' && b.carrier === me && who !== me && Math.hypot(me.x - def.x, me.y - def.y) <= 5) { K.aPressed = true; who = me; } };
        const any = () => { K.jx = 1; K.jy = Math.sin(n/40)*0.4; if (n % 45 === 0) K.aPressed = true; }, bot = { cones, pass }[T.practice.state().id] || any;
        let n = 0; while (T.practice.state() && !T.practice.state().done && n < 20000) { bot(T.practice.state()); T.update(T.STEP); n++; } K.jx = K.jy = 0; sprint(false); if (window.__framesOn) { window.__framesOn(); delete window.__framesOn; } const P = T.practice.state(); return P && P.done ? { stars:P.stars, again:!document.getElementById('pr-retry').hidden, say:document.getElementById('pr-select').textContent, lit:document.querySelectorAll('#pr-stars .on').length } : null; });
      ok(over && !over.again && over.say === 'Continue' && over.lit === over.stars, at + `${g}: played to its end (${over ? over.stars + ' stars' : 'never ended'}), one go, Continue`); if (!over) break;
      if (well) ok(over.stars > 0, at + `${g}: played well, it has stars to bring back (${over.stars})`);
      if (g === 'pass') await shoot(p, `${w}-card`);
      const end = await p.tap('#pr-select'), now = await p.job(), text = await p.page.evaluate(() => document.getElementById('tn-side').innerText.replace(/\s+/g, ' ')), lit = await p.page.evaluate(() => document.querySelectorAll('#tn-side .tn-stars .on').length);
      ok(end === 's-club-train' && now.trn.g === g && now.trn.w === who && now.trn.s === over.stars && lit === over.stars, at + `${g}: back on Training with them (${text})`);
      const changed = now.sk.filter(([id, sk, tp], i) => JSON.stringify([sk, tp]) !== JSON.stringify(was.sk[i].slice(1))).map(x => x[0]); ok(who === 'team' || !over.stars ? !changed.length : changed.length === 1 && changed[0] === now.trn.id, at + g + ': and ' + (who === 'one' && over.stars ? 'the player better for it, nobody else' : 'nobody changed for good'));
      ok(await p.tap('#tn-on') === 's-coach-sheet', at + g + ': Continue is the team page'); ok(await into(p) === 's-club-train' && await p.page.evaluate(n => !!document.getElementById('tn-on') && !document.getElementById('tn-go') && document.querySelectorAll('#tn-side .tn-stars .on').length === n, over.stars), at + g + ': and Training again shows it had');
      await p.go('window.__tryline.coach.sim(); window.__tryline.teams.save(); window.__tryline.coach.sheetOpen();');
    }
    // left at the ready card, then half way, then the page loaded again in the middle
    await into(p); await p.tap('[data-g="cones"]'); await p.tap('[data-w="team"]'); await p.tap('#tn-go'); ok(await p.tap('#pr-select') === 's-club-train' && !(await p.job()).trn.at.endsWith(':' + await p.page.evaluate(() => window.__tryline.club.job.round)), at + 'left at the ready card: Training again, nothing had'); ok(await p.page.evaluate(() => !!document.getElementById('tn-go') && document.querySelector('.tn-game[aria-pressed="true"]').dataset.g === 'cones'), at + 'as it was');
    await p.tap('#tn-go'); await p.tap('#pr-retry'); await wait(300); await p.tap('#b-pause'); await p.tap('#pz-quit'); ok(await p.on() === 'm-pause', at + 'leaving half way asks first'); ok(await p.tap('#pz-quit') === 's-club-train' && (await p.job()).trn.s === 0 && await p.page.evaluate(() => !!document.getElementById('tn-on') && !document.getElementById('tn-go')), at + 'and is a session had, with no stars'); await shoot(p, `${w}-left`);
    await p.go('window.__tryline.coach.sim(); window.__tryline.teams.save(); window.__tryline.coach.sheetOpen();'); await into(p); await p.tap('[data-g="pass"]'); await p.tap('[data-w="team"]'); await p.tap('#tn-go'); await p.tap('#pr-retry'); await wait(500); const mid = await p.job(); await p.load();
    const back = await p.page.evaluate(() => { const T = window.__tryline, j = T.club.job; T.club.mode = true; return { trn:j.trn, sk:j.pool.map(m => [m.id, m.sk, m.tp || null]), why:T.train.why(j), set:T.debug.settings().tut.length }; }); ok(back.why === 'done' && back.trn.s === 0 && JSON.stringify(back.sk) === JSON.stringify(mid.sk) && back.set === 8, at + 'closed in the middle: the club as it was, the session had, the settings your own');
    ok(!p.errors.length, at + 'no page errors' + (p.errors.length ? ': ' + p.errors[0] : '')); await p.ctx.close();
  }

  // 12. the page
  if (only !== 'play') for (const [w, h, margins] of mine(sized([[844, 390, true], [844, 340, true], [667, 375, false], [667, 320, false], [568, 320, false]]))) {
    const p = await phone(w, h, margins, true), at = `${w}x${h}: `, bad = [];
    const look = async n => { await wait(60); const q = await p.page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden), out = [], L = document.getElementById('tn-list'); if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) out.push('the page scrolls'); const side = document.getElementById('tn-side'); if (s.id === 's-club-train' && side.scrollHeight > side.clientHeight + 1) out.push('the panel is over by ' + (side.scrollHeight - side.clientHeight));
        for (const b of s.querySelectorAll(s.id === 's-club-train' ? 'button' : '.mbar button')) { const r = b.getBoundingClientRect(); if (!r.width || (L.contains(b) && r.bottom > L.getBoundingClientRect().bottom)) continue; const n = b.id || b.innerText.replace(/\s+/g, ' ').slice(0, 14); if (r.height < 43.5 || r.width < 43.5) out.push(`${n} ${Math.round(r.width)}x${Math.round(r.height)}`); if (r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5 || r.left < -0.5 || r.top < -0.5) out.push(n + ' off the screen'); }
        { const L = [...s.querySelectorAll('.mbar button')].filter(b => b.getBoundingClientRect().width).map(b => [b, b.getBoundingClientRect()]).sort((p, q) => p[1].left - q[1].left); L.forEach(([b, r], i) => { const n = b.innerText.replace(/\s+/g, ' '); if (i && L[i - 1][1].right > r.left + 0.5) out.push(`${n} under what is beside it by ${Math.round(L[i - 1][1].right - r.left)}px`); for (const x of [...(b.matches('.mb-tab') ? [] : [b]), ...b.querySelectorAll('b, small, span:not(.mb-w1)')]) { if (!x.getClientRects().length) continue; const w = document.createRange(); w.selectNodeContents(x); const q = w.getBoundingClientRect(); if (q.left < r.left - 0.5 || q.right > r.right + 0.5) out.push('over its edge: ' + n);   // its words (the dot hangs beside the name, and is no part of it)
          if ((x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline') || parseFloat(getComputedStyle(x).fontSize) < 10.9) out.push('cut or small: ' + n); } }); }   // the bar
        for (const [sec, want] of [['squad', 'train'], ['team', 'scout']]) { const tab = s.querySelector(`.mb-tab[data-sec="${sec}"]`), M = document.getElementById('m-pages'); if (sec === 'team' && !tab.hasAttribute('aria-haspopup')) continue; tab.click(); if (M.hidden) { out.push('no list of ' + sec); continue; }   // each list under it, Training and the team page's three views in them (Kids have the one view)
          const B = [...document.querySelectorAll('#mn-list button')], bar = s.querySelector('.mbar').getBoundingClientRect(); if (!B.some(b => b.dataset.page === want)) out.push(`no ${want} in the list of ${sec}`); let foot = bar.bottom;
          for (const b of B) { const r = b.getBoundingClientRect(), n = b.innerText.replace(/\s+/g, ' '); if (r.height < 43.5 || r.width < 43.5) out.push(`${n} ${Math.round(r.width)}x${Math.round(r.height)}`); if (r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5 || r.left < -0.5) out.push(n + ' off the screen'); if (r.top < foot - 0.5) out.push(n + ' under what is over it'); foot = r.bottom; for (const x of [b, ...b.querySelectorAll('span')]) if ((x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline') || parseFloat(getComputedStyle(x).fontSize) < 10.9) out.push('cut or small: ' + n); }
          document.getElementById('mn-listx').click(); if (!M.hidden) out.push('the list stays'); }
        if (s.id === 's-club-train') { for (const t of s.querySelectorAll('.tn-wrap *')) { if (t.children.length || !t.textContent.trim() || !t.getClientRects().length || t.closest('.sq-face, .jersey, .hz-sr')) continue; const c = getComputedStyle(t); if (parseFloat(c.fontSize) < 10.9) out.push(`${t.textContent.trim().slice(0, 14)} ${c.fontSize}`); if (t.scrollWidth > t.clientWidth + 1 && c.display !== 'inline') out.push('cut: ' + t.textContent.trim().slice(0, 20)); } if (s.querySelectorAll('.btn.primary').length > 1) out.push('two yellow buttons'); }
        return out; }); for (const x of q) bad.push(n + ': ' + x); await shoot(p, `${w}x${h}-${n.replace(/\W+/g, '-')}`); };
    for (const [who, code, a] of [['club', CLUB], ['nation', NATION], ['Minis', CLUB, { age:'mini' }]]) {
      await p.go(code, a || null); await p.go('window.__tryline.coach.sheetOpen()'); await wait(80); await look(who + ' team'); await p.go(`window.__tryline.coach.squadOpen('view')`); await look(who + ' squad'); await p.go(`window.__tryline.train.open()`);
      for (const g of await p.page.evaluate(() => window.__tryline.train.list().map(x => x.id))) { await p.go('window.__tryline.train.pick(a, true); window.__tryline.train.draw();', g); await look(`${who} ${g}`); if (g === 'rest') continue; await p.go(`document.querySelector('[data-w="team"]').click()`); await look(`${who} ${g} team`); await p.go(`document.querySelector('[data-w="one"]').click(); document.getElementById('tn-change').click()`); await look(`${who} ${g} squad`); await p.go(`document.getElementById('tn-change').click()`); }
      await p.go(`const j = window.__tryline.train; j.pick('kick', true); j.draw(); document.querySelector('[data-w="one"]').click(); const J = window.__tryline.club.mode ? window.__tryline.club.job : window.__tryline.coach.get(), keep = J.pool.map(m => m.pot); J.pool.forEach(m => { m.pot = 0; }); j.draw(); window.keepPot = keep;`); await look(who + ' at the limit'); ok(await p.page.evaluate(() => !!document.querySelector('#tn-side .ph-off') && /At Their Limit/.test(document.querySelector('#tn-side .ph-off').textContent)), at + who + ': nobody with more to gain: Play says why not');
      await p.go(`const J = window.__tryline.club.mode ? window.__tryline.club.job : window.__tryline.coach.get(); J.pool.forEach((m, i) => { m.pot = window.keepPot[i]; }); const m = J.pool[0]; m.pot = 60; m.sk[4] = 1; window.__tryline.train.take(J, 'defend', 'one', window.__tryline.train.men(J).find(x => window.__tryline.train.room(J, x, 4) > 0).id); window.__tryline.train.draw();`); await look(who + ' done'); await p.go(`window.__tryline.coach.squadOpen('view')`); await look(who + ' squad, done');
    }
    ok(!bad.length, at + `every state whole${bad.length ? `: ${bad.length}, ${[...new Set(bad)].slice(0, 6).join(' | ')}` : ''}`);
    if (w === 667 && h === 375) {                       // the keyboard, a controller, a double tap
      await p.go(CLUB); await p.go('window.__tryline.coach.squadOpen("view")'); await wait(700); await p.tap('#hq-squad'); await wait(520); const b = await p.page.locator('#mn-list [data-page="train"]').boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await p.page.touchscreen.tap(x, y); await wait(120); await p.page.touchscreen.tap(x, y); await wait(200); ok(await p.on() === 's-club-train' && (await p.job()).trn === null, at + 'a double tap on Training only opens it');
      await wait(600); await p.page.focus('#tn-change'); await p.page.keyboard.press('Enter'); await wait(150); let f = await p.page.evaluate(() => document.activeElement.className); ok(/tn-pl/.test(f), at + 'Change with the keyboard: on the squad'); await wait(700); await p.page.keyboard.press('Escape'); await wait(150); ok(await p.on() === 's-club-train' && await p.page.evaluate(() => document.getElementById('tn-list').hidden && document.activeElement.id === 'tn-change'), at + 'Escape puts the squad away, and is on Change'); await wait(600); await p.page.keyboard.press('Escape'); await wait(150); ok(await p.on() === 's-club', at + 'and again is Back, to the club\'s page');
      await p.go(`window.__tryline.train.open(); window.__tryline.setFocus(document.querySelector('.tn-game[aria-pressed="true"]'))`); const ring = () => p.page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.id || x.dataset.g || x.dataset.w || '' : ''; }), move = (dx, dy) => p.page.evaluate(([dx, dy]) => { window.__tryline.navMove(0, dx, dy); }, [dx, dy]); const path = [await ring()]; for (const d of [[1, 0], [1, 0], [-1, 0], [0, 1]]) { await move(...d); path.push(await ring()); } ok(path[2] === 'tn-go' && path[3] === path[0] && path[4] !== path[3], at + `a controller: across to Play, back to the one picked, and down (${path})`);
    }
    ok(!p.errors.length, at + 'no page errors' + (p.errors.length ? ': ' + p.errors[0] : '')); await p.ctx.close();
  }
  await browser.close(); server.close();
})();
console.log(`Club training: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
