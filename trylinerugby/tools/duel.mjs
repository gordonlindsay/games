// Skills Duel (src/duel.js): its two ways in (Play's third tile, and a Skill Games card's 1 Player | 2 Players), the draw (random, no repeats, the youngest's games only), the same seed for both players of a game and the
// same throws, runners, lanes and wind whatever either did, every game played twice the same way gives the same result, the scoring and
// its tiebreaks, the decider, the flow through the pass screen and the result card, Leave Duel, nothing written but the two names and the
// length, and free on every tier.
process.env.SEED ??= '29';
import fs from 'node:fs';
const H = await import('./harness.mjs');
const { T } = H;
const P = T.practice, X = T.drills, S = T.sduel, D = T.debug, $ = id => document.getElementById(id), inp = T.input;
let passed = 0, failed = 0;
function ok(test, message) { if (test) passed++; else { failed++; console.log('FAIL ' + message); } }
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const src = read('../src/duel.js'), html = read('../index.html'), practiceSrc = read('../src/practice.js'), training = read('../src/training.js');
const writes = []; localStorage.setItem = (k, v) => writes.push([k, String(v)]);
const set = D.settings();
const IDS = X.DRILLS.map(d => d.id), CONTACT = X.DRILLS.filter(d => d.contact).map(d => d.id);
const seeded = n => { let s = n >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; };

/* ---------- the players: no Math.random, so the same player plays a turn exactly the same way twice ---------- */
function stick(x, y) { const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } const t = T.behind.stickTurn(0); if (t) { const sx = y*t, sy = -x*t; x = sx; y = sy; } inp.jx = x; inp.jy = y; }
function hold(on) { if (on && !inp.aDown) inp.aPressed = true; inp.aDown = on; inp.src.a = on ? 1 : 0; }
function sprint(on) { if (on && !inp.cDown) inp.cPressed = true; inp.cDown = on; inp.src.c = on ? 1 : 0; }
function letGo() { stick(0, 0); hold(false); sprint(false); inp.keys.clear(); }
const idle = () => () => { stick(0, 0); hold(false); sprint(false); };
const busy = (k = 1) => { let n = 0; return () => { n++; const a = Math.floor(n/(30*k)) % 8*Math.PI/4; stick(Math.cos(a), Math.sin(a)); hold(n % 70 < 28); if (n % 90 === 45) inp.bPressed = true; sprint(n % 200 < 60); }; };
/* What a moment of each drill drew, read off the drill as it stands once the moment has begun: { moment: value } */
const OBS = {
  egg:st => (st.egg && st.egg.stage === 'fly' ? ['throw' + (st.egg.n - 1), st.egg.kind + ' ' + st.egg.spin] : null),
  circle:st => (st.circle && st.circle.plan ? ['round' + st.circle.round, st.circle.plan.slice(1).map(q => q.grade + ' ' + q.hold.toFixed(5)).join()] : null),
  tackle:st => (st.tackle && st.tackle.rep ? ['rep' + st.tackle.rep, st.tackle.lane.toFixed(5) + ' ' + st.tackle.drift] : null),
  kick:st => (st.kick && st.kick.i < X.KICKS.spots.length ? ['kick' + st.kick.i, T.M.wind.a.toFixed(5) + ' ' + T.M.wind.mph] : null),
  tag:st => (st.tag && st.tag.rep ? ['rep' + st.tag.rep, st.tag.wv + ' ' + st.tag.lv] : null),
  back:st => (st.back && st.back.rep ? ['rep' + st.back.rep, st.back.safe + ' ' + st.back.team] : null),
};
/* A duel's turn of game id on seed, played by bot to its end: the result the duel keeps, what each moment drew (seen), and the draws the
   game made by its own Math.random meanwhile (none: a turn draws only from its seed) */
function turn(id, seed, bot, role = null) {
  let res = null; const seen = {}, tap = {};
  S.tap(tap);
  P.start(id, { onDone:r => { res = r; }, leaveLabel:'Leave Duel', sduel:{ seed, role, eyebrow:'Test · Game 1 of 3' } });
  const st0 = P.state();
  $('pr-retry').click();
  const before = H.rndCalls(); let n = 0;
  while (P.state() && !P.state().done && n < 20000) { bot(P.state()); T.update(T.STEP); n++; const o = OBS[id] && OBS[id](P.state()); if (o && !(o[0] in seen)) seen[o[0]] = o[1]; }
  const own = H.rndCalls() - before, done = !!(P.state() && P.state().done), elapsed = P.state() ? +P.state().elapsed.toFixed(4) : null, role2 = st0.role;
  letGo(); S.tap(null);
  if (P.state()) $('pr-select').click();                    // Continue: the result card hands the turn back
  return { res, seen, tap, own, done, elapsed, role:role2, rnd:S.rnd() === S.RND_BASE };
}
const same = (a, ...others) => { let n = 0; for (const b of others) for (const k of Object.keys(a).filter(x => x in b)) { if (a[k] !== b[k]) return false; n++; } return n > 0; };   // every moment two players both reached drew the same, and there was one

// ---- 1. the contract: the way in, the screen, the code's own rules
ok(/<div class="hs-panel hp-match" id="hp-match" data-step="match" hidden>[\s\S]*?id="b-comps"[\s\S]*?<button class="btn bx" id="b-duel">[\s\S]*?<span class="bx-name">Skills Duel<\/span><\/span><\/button>\s*<\/div>/.test(html) && !/hs-duel/.test(html), 'Skills Duel is Play\'s tile after Competitions, and no longer in Skill Games\' top bar (re-pinned 20 Dec 2026, the owner\'s five-mode menu: Quick Match before it went to the home as Quick Game, the Quick Match bar since later that day)');
ok(/<span class="bx-name">Play<\/span>/.test(html) && /<h2 class="hs-title" id="hs-title">Play<\/h2>/.test(html), 'the home\'s Game is Play (the owner, 2026-12-09)');
ok(/<div class="modal" id="m-players" hidden>[\s\S]*?<h3 id="mp-q">[\s\S]*?<button class="btn primary" id="mp-one">1 Player<\/button><button class="btn" id="mp-two">2 Players<\/button><\/div>\s*<button class="btn" id="mp-back" data-back>Back to Skill Games<\/button>/.test(html), 'a Skill Games card\'s question: 1 Player | 2 Players, and Back to Skill Games');
ok(['du-back', 'du-n0', 'du-n1', 'du-l3', 'du-l5', 'du-go', 'du-start', 'du-again', 'du-done'].every(id => html.includes(`id="${id}"`)) && /<section class="screen" id="s-duel" hidden>/.test(html), 'its screen has the setup, the pass screen and the result card');
ok(/id="du-l3" aria-pressed="true">Best of 3<\/button><button id="du-l5" aria-pressed="false">Best of 5</.test(html) && /placeholder="Player 1"/.test(html) && /placeholder="Player 2"/.test(html) && /id="du-go">Start Duel</.test(html) && /id="du-again">Rematch</.test(html) && /id="du-done" data-back>Back to Play</.test(html), 'the setup: Player 1 and Player 2, Best of 3 | Best of 5, Start Duel; the result card: Rematch and Back to Play');
const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
ok(!/\bstore(Gate|Has|Mark|Live)\b/.test(code), 'free: src/duel.js asks the store nothing');
ok(!/\b(save|saveWith|lockerDrill|lockerFlush|careerTrain)\(/.test(src.replace(/settings\.sduel = \{ names, len:sduelLen \}; save\(\);/, '')), 'the one save in src/duel.js is Start Duel\'s, of the names and the length');
ok(/if \(practice\.sduel\) practice\.sduelRes = sduelResult\(feedback, stars\);[^\n]*\n\s*else lockerDrill\(/.test(practiceSrc) && /if \(!practice\.sduel\) demoMark\(\);/.test(practiceSrc), 'a duel\'s turn gives the Locker nothing and marks no Watch How seen (practice.js)');
ok((training.match(/sduelDeal\('/g) || []).length === 9, 'every moment a drill draws at has its deal in training.js (nine: a throw, a round of the Circle, a rep of Tackling, Tag Chase and Ball Back, a kick, a scrum, a round of Defend and of Create a Gap)');
ok(!/\.\.\/src\/duel\.js|openJoin|startTwo/.test(src), 'the old 2 Players (openJoin, startTwo) is left as it was');
ok(S.rnd() === S.RND_BASE, 'outside a duel every draw is the game\'s own, as before');

// ---- 2. the draw: random, never a game twice, the games Skill Games shows
set.kids = false; set.diff = 1; set.cat = 'men'; T.profile.get().age = null;
ok(JSON.stringify(S.pool()) === JSON.stringify(IDS), 'on Normal, Men, with no age group: all ten games in the draw');
{
  const counts = {}; let repeats = 0, contactSeen = false;
  for (let k = 0; k < 400; k++) { const used = []; for (let i = 0; i < 6; i++) { const g = S.draw(used); if (used.includes(g.id)) repeats++; used.push(g.id); counts[g.id] = (counts[g.id] || 0) + 1; } }
  ok(!repeats, 'six games drawn in a duel: never one twice');
  ok(IDS.every(id => counts[id] > 150), 'over many duels every one of the ten comes up (' + IDS.map(id => id + ' ' + (counts[id] || 0)).join(', ') + ')');
  const firsts = new Set(Array.from({ length:40 }, () => S.draw([]).id)), seeds = new Set(Array.from({ length:40 }, () => S.draw([]).seed));
  ok(firsts.size >= 6 && seeds.size === 40, 'the first game and every seed are drawn afresh each duel');
  const roles = Array.from({ length:200 }, () => S.draw(IDS.filter(id => id !== 'circle'))).map(g => g.role);
  ok(roles.every(r => r === 'runner' || r === 'passer') && roles.includes('runner') && roles.includes('passer'), 'Pass Around the Circle comes with its role drawn, Runner or Passer');
  ok(S.draw(IDS) === null, 'with every game played there is nothing left to draw');
  for (const [name, setUp] of [['the Kids level', () => { set.kids = true; set.diff = 0; }], ['Minis', () => { set.cat = 'minis'; }], ['a Mini\'s age group', () => { T.profile.get().age = 'mini'; }]]) {
    setUp();
    const pool = S.pool(), drawn = new Set(); for (let k = 0; k < 300; k++) { const used = []; for (let i = 0; i < 6; i++) { const g = S.draw(used); used.push(g.id); drawn.add(g.id); } }
    ok(pool.length === 7 && !pool.some(id => CONTACT.includes(id)) && ![...drawn].some(id => CONTACT.includes(id)) && drawn.size === 7, name + ': the seven tag and handling games only, as Skill Games shows (' + pool.join(', ') + ')');
    set.kids = false; set.diff = 1; set.cat = 'men'; T.profile.get().age = null;
  }
  T.profile.get().age = 'junior';
  ok(JSON.stringify(S.pool()) === JSON.stringify(IDS.filter(id => id !== 'scrum')), 'a Junior: the nine, no Driving, as Skill Games shows');
  T.profile.get().age = null;
  contactSeen = S.pool().some(id => CONTACT.includes(id));
  ok(contactSeen, 'an adult on Normal: the Contact Games are in the draw');
}

// ---- 3. the same seed for both players: the same moments, whatever either did
{
  const roleOf = id => (id === 'circle' ? 'runner' : null);
  for (const id of IDS) {
    const seed = 1000 + IDS.indexOf(id)*7919;
    const a = turn(id, seed, busy(1), roleOf(id)), b = turn(id, seed, busy(1), roleOf(id)), c = turn(id, seed, idle(), roleOf(id)), d = turn(id, seed, busy(1.7), roleOf(id));
    ok(a.done && b.done && a.res && a.res.sduel && b.res.sduel, id + ': a duel\'s turn plays to its result card and hands back its result');
    ok(a.own === 0 && c.own === 0, id + ': a turn draws nothing from the game\'s own Math.random: every draw comes from the game\'s seed');
    ok(a.rnd && b.rnd, id + ': and the game\'s own draws are back once the turn is over');
    ok(JSON.stringify(a.res.sduel) === JSON.stringify(b.res.sduel) && a.elapsed === b.elapsed, id + ': the same seed played the same way twice: the same result, to the step (' + JSON.stringify(a.res.sduel) + ' / ' + JSON.stringify(b.res.sduel) + ')');
    const keys = Object.keys(a.tap).filter(k => k in c.tap && k in d.tap);
    ok(keys.length > 0 && keys.every(k => [c, d].every(o => o.tap[k].slice(0, 2).join() === a.tap[k].slice(0, 2).join())), id + ': each moment\'s draws begin the same for every player, however they played (' + keys.join(', ') + ')');
    if (OBS[id]) ok(same(a.seen, c.seen, d.seen), id + ': and what they drew is the same for every player at every moment both reached (' + Object.keys(a.seen).filter(k => k in c.seen).join(', ') + ')');
    if (process.env.DUEL_SHOW) console.log(id, 'busy', a.elapsed + 's', JSON.stringify(a.res.sduel), Object.keys(a.seen).join(' '), '| idle', c.elapsed + 's', JSON.stringify(c.res.sduel), Object.keys(c.seen).join(' '), '| other', d.elapsed + 's', JSON.stringify(d.res.sduel), Object.keys(d.seen).join(' '));
    if (id === 'circle') ok(a.role === 'runner', 'circle: the role drawn is the role played, with no Runner | Passer to pick');
  }
  const kinds = s => Object.values(turn('egg', s, busy(1)).seen).join();
  ok(new Set([11, 12, 13, 14, 15].map(kinds)).size > 1, 'egg: another seed throws another set of throws');
  const p = turn('circle', 77, busy(1), 'passer');
  ok(p.role === 'passer' && p.done, 'circle: a duel that drew Passer plays the Passer');
}

// ---- 4. the scoring: stars first, then the game's own measure, a true tie shared
{
  const r = (stars, v) => ({ stars, v, line:'' });
  ok(S.beat(r(2, 1), r(1, 9)) === 0 && S.beat(r(0, 9), r(1, 0)) === 1, 'stars first: more stars wins whatever the measure');
  ok(S.beat(r(2, 7), r(2, 6)) === 0 && S.beat(r(1, -124), r(1, -118)) === 1, 'level on stars: the measure decides (more catches, rounds, kicks; for Cones the quicker time)');
  ok(S.beat(r(3, 5), r(3, 5)) === -1 && S.beat(r(0, -1e9), r(0, -1e9)) === -1, 'the same stars and the same measure: a true tie (two Out of Time at Cones too)');
  const D0 = { len:3, games:[{ win:0 }, { win:-1 }] };
  ok(JSON.stringify(S.points(D0)) === '[1.5,0.5]' && S.half(1.5) === '1½' && S.half(0.5) === '½' && S.half(2) === '2', 'a game won is a point, a tie half each, shown as 1½ and ½');
  ok(S.state2({ len:3, games:[{ win:0 }, { win:0 }] }) === 'over', 'Best of 3 at 2–0: over, the third cannot change it');
  ok(S.state2({ len:3, games:[{ win:0 }, { win:-1 }] }) === 'next', 'Best of 3 at 1½–½: the third is played');
  ok(S.state2({ len:3, games:[{ win:0 }, { win:1 }, { win:-1 }] }) === 'decider', 'level after all three: a decider');
  ok(S.state2({ len:3, games:[{ win:0 }, { win:1 }, { win:-1 }, { win:1 }] }) === 'over' && S.winner({ games:[{ win:0 }, { win:1 }, { win:-1 }, { win:1 }] }) === 1, 'the decider decides');
  ok(S.state2({ len:3, games:[{ win:0 }, { win:1 }, { win:-1 }, { win:-1 }] }) === 'over' && S.winner({ games:[{ win:0 }, { win:1 }, { win:-1 }, { win:-1 }] }) === -1, 'a decider that is a true tie too: the duel is shared');
  ok(S.state2({ len:5, games:[{ win:0 }, { win:0 }, { win:0 }] }) === 'over' && S.state2({ len:5, games:[{ win:0 }, { win:0 }, { win:1 }] }) === 'next', 'Best of 5: over at 3–0, on at 2–1');
  ok(S.name('  Sam  O\'Neil-Jones!! ') === 'Sam O\'Neil-J' && S.name('Player 3') === 'Player 3' && S.name('<b>') === 'b' && S.name('   ') === '', 'a name keeps letters, digits, an apostrophe, a hyphen and single spaces, twelve at most');
}

// ---- 5. the flow, by the buttons: setup, the pass screen, each turn, the result card, Rematch, Leave Duel
const lockerBefore = JSON.stringify(T.locker.state()), careerBefore = JSON.stringify(T.career.get()), champBefore = JSON.stringify(T.teams.champ());
set.drillSeen = []; set.sduel = null;
const settingsBefore = JSON.stringify(set);
let lastUp = null;                                          // whose turn was played last, a rematch's too: he is holding the phone
function play(plan) {                                       // every turn until the result card; plan(gameIndex, who) gives the stars
  const log = []; let guard = 0;
  while (S.state() && S.state().view === 'pass' && guard++ < 30) {
    const Dd = S.state(), g = Dd.games[Dd.g], who = S.who(Dd, g, Dd.turn), name = Dd.names[who]; if (!Dd.g && !Dd.turn && !Dd.last) lastUp = null;
    ok($('du-start').textContent === name + ': Tap to Start' && $('du-who').textContent === (lastUp === name ? name + ' Keeps the Phone' : 'Pass the Phone to ' + name), 'the pass screen names whose turn it is, and passes the phone only when it changes hands (' + $('du-start').textContent + ')');
    $('du-start').click();
    const st = P.state();
    ok(st && st.ready && !st.demo && st.sduel && st.sduel.seed === g.seed && st.id === g.id, 'Tap to Start opens the drawn game on its ready card, on the game\'s seed, with no Watch How by itself');
    ok($('pr-eyebrow').textContent === name + ' · ' + (Dd.one ? '2 Players' : Dd.g < Dd.len ? 'Game ' + (Dd.g + 1) + ' of ' + Dd.len : 'Decider') && $('pr-select').textContent === 'Leave Duel', 'its card says whose turn and which game, and its way out is Leave Duel');
    $('pr-retry').click();
    const stars = plan(Dd.g, who); P.finish(stars > 0, 'Line ' + stars, stars);
    ok($('pr-retry').hidden && $('pr-next').hidden && $('pr-select').textContent === 'Continue' && $('pr-select').classList.contains('primary'), 'the result card: no Try Again, no Next Game, one way on, Continue');
    ok($('pr-result').textContent === (stars > 0 ? 'Well Played' : 'Good Effort'), 'no Have Another Go in a duel, where there is none (' + $('pr-result').textContent + ')');
    log.push([g.id, who, stars]); lastUp = name;
    $('pr-select').click();
  }
  return log;
}
D.goHome(); T.home.open('match');
ok(T.home.step() === 'match' && $('hs-title').textContent === 'Play' && $('hs-back').textContent === 'Back to Menu', 'Play\'s step, titled Play');
$('b-duel').click();
ok(!$('du-set').hidden && $('du-pass').hidden && $('du-end').hidden && $('du-back').textContent === 'Back to Play' && $('du-eyebrow').textContent === 'Play' && $('du-title').textContent === 'Skills Duel' && !$('du-len').hidden && $('du-go').textContent === 'Start Duel' && $('du-n0').value === '' && S.len() === 3, 'Skills Duel opens its setup: Player 1, Player 2, Best of 3');
{ // the Difficulty row's own five names, International among them (it read undefined until 2026-12-26)
  const set = D.settings(), was = [set.diff, set.kids, set.international], K = T.kids, got = [];
  for (let i = 0; i < 5; i++) { K.segSet(i); D.goHome(); T.home.open('match'); $('b-duel').click(); got.push($('du-note').textContent.match(/^Difficulty: (.*)$/)?.[1]); }
  ok(got.join() === 'Minis,Juniors,Adults,Professional,International', 'the setup says the Difficulty both play at, by the names Settings gives (' + got.join() + ')');
  [set.diff, set.kids, set.international] = was; D.goHome(); T.home.open('match'); $('b-duel').click();
}
$('du-n0').value = 'Sam'; $('du-n1').value = '  Alex ';
$('du-go').click();
const Dd = S.state();
ok(Dd && Dd.view === 'pass' && JSON.stringify(Dd.names) === '["Sam","Alex"]' && Dd.len === 3 && Dd.games.length === 1, 'Start Duel: the names as typed, Best of 3, the first game drawn');
ok(writes.length === 1 && JSON.parse(writes[0][1]).settings.sduel && JSON.stringify(JSON.parse(writes[0][1]).settings.sduel) === '{"names":["Sam","Alex"],"len":3}', 'and the one save: the two names and the length');
// Game 1: Sam 2 Alex 1; game 2: Sam 0 Alex 3; game 3: 2 each with the same measure (a tie); then a decider, Sam 3 Alex 0
const log = play((gi, who) => [[2, 1], [0, 3], [2, 2], [3, 0]][gi][who]);
ok(log.length === 8 && log.every(([id], i) => id === log[i - (i % 2)][0]) && new Set(log.map(l => l[0])).size === 4, 'four games, each played by both, none twice (' + log.map(l => l.join(':')).join(' ') + ')');
ok(log[0][1] === 0 && log[1][1] === 1 && log[2][1] === 1 && log[3][1] === 0 && log[6][1] === 1, 'Sam goes first in the first game, Alex in the second, and so on, turn about');
ok(S.state().view === 'end' && S.state().games.length === 4 && S.state().games.map(g => g.win).join() === '0,1,-1,0', 'level at 1½ each after three: a decider, which Sam wins');
ok($('du-title').textContent === 'Sam Wins' && $('du-eyebrow').textContent === 'Skills Duel · Sam 2½ – ' + '1½ Alex', 'the result card: Sam Wins, 2½–1½ (' + $('du-eyebrow').textContent + ')');
{ const t = $('du-table').innerHTML;
  ok((t.match(/class="du-c win"/g) || []).length === 3 && (t.match(/class="du-c tie"/g) || []).length === 2 && /<b>Decider<\/b>/.test(t) && (t.match(/class="du-w"/g) || []).length === 4 && /class="du-w">Shared</.test(t), 'each game\'s two scores and its winner, the tie shared, the decider marked'); }
ok(JSON.stringify(T.locker.state()) === lockerBefore, 'three-star turns gave the Locker nothing');
ok(JSON.stringify(T.career.get()) === careerBefore && JSON.stringify(T.teams.champ()) === champBefore, 'no career, no championship touched');
ok(JSON.stringify({ ...JSON.parse(settingsBefore), sduel:{ names:['Sam', 'Alex'], len:3 } }) === JSON.stringify(set) && !set.drillSeen.length, 'the settings as they were but the duel\'s names and length: no Watch How marked seen, nothing else');
ok(writes.length === 1, 'and nothing written after Start Duel (' + writes.length + ' writes)');
$('du-again').click();
ok(S.state() && S.state().view === 'pass' && S.state().games.length === 1 && S.state().names.join() === 'Sam,Alex' && S.state().len === 3 && S.state().g === 0, 'Rematch: the same names and length, a new duel on the pass screen');
ok($('du-who').textContent === 'Sam Keeps the Phone' && $('du-start').textContent === 'Sam: Tap to Start', `and after four games Sam, who played the last turn, keeps the phone (${$('du-who').textContent})`);
// a Best of 3 won 2–0 stops there
play((gi, who) => (who === 1 ? 3 : 0));
ok(S.state().view === 'end' && S.state().games.length === 2 && $('du-title').textContent === 'Alex Wins', 'Alex 2–0: the third game is not played');
// Leave Duel: on the pass screen and the ready card it asks twice; the pause card's Leave asks itself
$('du-again').click();
$('du-back').click(); ok(S.state() && /Again to Leave$/.test($('du-back').textContent), 'Leave Duel on the pass screen asks again');
$('du-back').click(); ok(!S.state() && T.home.step() === 'match', 'and the second press goes back to Play, the duel gone');
// Escape is Back: the setup's Back to Play, Leave Duel on the pass screen (twice), the result card's Back to Play, none under a card
// (the harness's showScreen leaves s-duel alone, so each step shows it by hand; leaving shows the home)
const esc = () => H.fireDoc('keydown', { key:'Escape', preventDefault(){} });
const duelUp = () => { $('s-duel').hidden = false; $('s-home').hidden = true; };
$('b-duel').click(); duelUp(); esc(); ok($('s-home').hidden === false && !S.state(), 'Escape on the setup is Back to Play');
$('b-duel').click(); $('du-go').click(); duelUp();
esc(); ok(S.state() && $('s-home').hidden && /Again to Leave$/.test($('du-back').textContent), 'Escape on the pass screen asks Leave Duel again');
esc(); ok(!S.state() && $('s-home').hidden === false, 'and a second Escape leaves the duel');
$('b-duel').click(); duelUp(); $('m-pause').hidden = false; esc(); ok($('s-home').hidden, 'a card over it keeps Escape for itself'); $('m-pause').hidden = true;
$('s-duel').hidden = true; D.goHome(); T.home.open('match');
D.goHome(); T.home.open('match'); $('b-duel').click();
ok($('du-n0').value === 'Sam' && $('du-n1').value === 'Alex', 'the setup opens on the last duel\'s names');
$('du-n0').value = ''; $('du-n1').value = ''; $('du-l5').click(); $('du-go').click();
ok(S.state().names.join() === 'Player 1,Player 2' && S.state().len === 5, 'no names typed: Player 1 and Player 2; Best of 5 as picked');
$('du-start').click();
$('pr-select').click(); ok(P.state() && /Again to Leave$/.test($('pr-select').textContent), 'Leave Duel on the ready card asks again');
T.navBack(0); ok(!P.state() && !S.state() && T.home.step() === 'match', 'and Back a second time leaves the duel for Play');
$('b-duel').click(); $('du-go').click(); $('du-start').click(); $('pr-retry').click(); T.update(T.STEP);
D.pause && D.pause(); if (!$('m-pause').hidden || P.state().ready === false) { $('pz-quit').click(); $('pz-quit').click(); }
ok(!P.state() && !S.state(), 'Pause, then the pause card\'s Leave Duel (pressed twice there), leaves the duel too');
ok(S.rnd() === S.RND_BASE, 'and the game draws its own again');

// ---- 5b. Skill Games: a card asks 1 Player | 2 Players; 2 Players is a duel of that one game, one turn each (the owner, 2026-12-09)
{
  D.goHome(); T.home.open('drills'); const w0 = writes.length, lenWas = set.sduel ? set.sduel.len : 3;
  $('pr-tag').click();
  ok($('m-players').hidden === false && $('mp-q').textContent === 'Tag Chase' && !P.state() && !S.state(), 'Tag Chase\'s card asks first: Tag Chase, 1 Player | 2 Players, nothing started');
  $('mp-back').click(); ok($('m-players').hidden && !P.state() && T.home.step() === 'drills', 'Back to Skill Games shuts it, nothing started');
  $('pr-tag').click(); H.fireDoc('keydown', { key:'Escape', preventDefault(){} }); ok($('m-players').hidden === false, '(the card\'s own Escape is on the window, not the duel\'s)');
  $('mp-back').click();
  $('pr-tag').click(); $('mp-one').click();
  ok($('m-players').hidden && P.state() && P.state().id === 'tag' && !P.state().sduel && !S.state(), '1 Player: Tag Chase as ever, no duel');
  P.choose(); ok(!P.state() && T.home.step() === 'drills', 'and its Back to Skill Games as ever');
  D.CONFIRM.gap = 500; $('pr-kick').click(); $('mp-one').click(); ok($('m-players').hidden === false && !P.state(), 'a double tap on a card opens the card, never the game too'); D.CONFIRM.gap = 0; $('mp-back').click();
  $('pr-kick').click(); $('mp-two').click();
  ok($('m-players').hidden && !S.state() && !$('du-set').hidden && $('du-len').hidden && $('du-eyebrow').textContent === '2 Players' && $('du-title').textContent === 'Kicking' && $('du-go').textContent === 'Start' && $('du-back').textContent === 'Back to Skill Games' && $('du-note').textContent === 'Difficulty: Adults' && /Passed between you, a go each\./.test(H.helpSays('duel')) && /The Game One go each, at the same version of it\./.test(H.helpSays('duel')) && $('hk-keyq').textContent === 'Kicking' && !/Drawn at random/.test(H.helpSays('duel')), '2 Players: the setup for Kicking alone, no Best of, Start, Back to Skill Games');
  $('du-n0').value = 'Sam'; $('du-n1').value = 'Alex'; $('du-go').click();
  const O = S.state();
  ok(O && O.one === 'kick' && O.games.length === 1 && O.games[0].id === 'kick' && $('du-eyebrow').textContent === '2 Players' && $('du-title').textContent === 'Kicking' && $('du-score').hidden && $('du-start').textContent === 'Sam: Tap to Start', 'Start: Kicking on its seed, Sam first, no score line');
  ok(writes.length === w0 + 1 && JSON.stringify(JSON.parse(writes[writes.length - 1][1]).settings.sduel) === JSON.stringify({ names:['Sam', 'Alex'], len:lenWas }), 'it saves the names and keeps the last Best of (' + lenWas + ')');
  const log = play((gi, who) => (who === 0 ? 1 : 2));
  ok(log.length === 2 && log.every(l => l[0] === 'kick') && S.state().view === 'end' && $('du-title').textContent === 'Alex Wins' && $('du-eyebrow').textContent === '2 Players · Kicking' && $('du-done').textContent === 'Back to Skill Games', 'one turn each, then the result card: Alex Wins, 2 Players · Kicking, Back to Skill Games');
  const seed1 = S.state().games[0].seed;
  $('du-again').click(); ok(S.state().one === 'kick' && S.state().games.length === 1 && S.state().games[0].id === 'kick' && S.state().games[0].seed !== seed1 && S.state().view === 'pass', 'Rematch: Kicking again, on a new seed');
  play(() => 2); ok($('du-title').textContent === 'A Tie' && S.state().games.length === 1, 'the same stars and the same measure: A Tie, and no decider');
  $('du-done').click(); ok(!S.state() && T.home.step() === 'drills' && $('s-home').hidden === false, 'Back to Skill Games: the duel gone, Skill Games again');
  $('pr-circle').click(); $('mp-two').click(); $('du-go').click(); ok(S.state().games[0].id === 'circle' && ['runner', 'passer'].includes(S.state().games[0].role), 'Pass Around the Circle\'s 2 Players: a role drawn, the same for both');
  $('du-back').click(); $('du-back').click(); ok(!S.state() && T.home.step() === 'drills', 'Leave Duel there goes back to Skill Games');
  // the youngest: a barred card asks nothing, as it started nothing before
  const kidsWas = set.kids, diffWas = set.diff; set.kids = true; set.diff = 0;
  $('pr-tackle').click(); ok($('m-players').hidden !== false && !P.state(), 'a game Skill Games bars this player asks nothing and starts nothing');
  set.kids = kidsWas; set.diff = diffWas;
  T.home.open('match'); $('b-duel').click(); ok(!$('du-len').hidden && $('du-title').textContent === 'Skills Duel' && $('du-back').textContent === 'Back to Play', 'Play\'s Skills Duel after it: Best of shown again, Back to Play');
  $('du-back').click();
}

// ---- 6. free on every tier
for (const [name, setUp] of [['the free tier', () => T.store.setTier('free')], ['the Full Game', () => T.store.setTier('full')]]) {
  setUp(); D.goHome(); T.home.open('match');
  ok(!$('b-duel').classList.contains('locked') && !$('b-duel').hidden, name + ': Skills Duel shows with no lock');
  $('b-duel').click(); $('du-go').click();
  play(() => 1);
  ok(S.state() && S.state().view === 'end', name + ': a whole duel plays to its result card');
  $('m-pause').hidden = true; duelUp(); esc(); ok(!S.state() && $('s-home').hidden === false, name + ': Escape on the result card is Back to Play'); $('s-duel').hidden = true;
}
T.store.setTier(null);

console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
