import { readGameSource, unwrapped } from './source.mjs';
// Teams: kit clashes, local clubs, teams you make, and championships built from any six.
// Also the menu (Quick Match first, no Duels switch) and the save: what loads, what is dropped.
// Exits 1 on any failure.
// node tools/teams.mjs
import fs from 'fs';
import { T, RERATE, MORE_ON } from './harness.mjs';
const RR = RERATE;   // the owner's rerating (LOCAL, 14 Nov 2026: Regional 1 and every level under it a step down, src/ratings.js): the Local and Counties values below in that world, 1.6's without it

const X = T.teams, STEP = T.STEP;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const all = X.ALL_TEAMS;
const clubs = [...X.CLUBS, ...X.NATIONAL.flat()];   // every side that is not a nation: Local and the national leagues
// LOCAL (2026-11-14): every club of England's National League 1 and 2, Regional 1, Regional 2 and Counties 1, by county (src/clubs-local.js).
// Surrey's list is its twelve, Counties' sides and its new clubs; every other county a Local list of its own, A to Z after Counties.
// tools/local.mjs checks the county clubs themselves; here, that every rule of the lists still holds with them in.
const SUR = X.TEAM_LISTS.find(l => l.key === 'sur').teams, COUNTY_LISTS = X.TEAM_LISTS.filter(l => l.county && l.key !== 'sur'), NEW = T.local.LOCAL_NEW;
const WORLD = X.TEAM_LISTS.filter(l => l.world);   // the world's amateur leagues (WORLD, 21 Dec 2026), after the counties

// 1. the lists
{
  const ids = all.map(t => t.id);
  ok(new Set(ids).size === ids.length, `every team code is unique (${ids.join(' ')})`);
  ok(X.NATIONS.map(t => t.id).slice(0, 6).join() === 'ENG,FRA,IRE,ITA,SCO,WAL', 'the six nations keep their order, which saved championships index into');
  // re-pinned at the official tables: Canada (CDN: CAN is Canberra's) and the USA appended for the women's twelve
  ok(X.NATIONS.map(t => t.id).join() === 'ENG,FRA,IRE,ITA,SCO,WAL,NZL,RSA,AUS,ARG,FIJ,JPN,CDN,USA' + (MORE_ON ? ',TGA,SAM' : ''), 'then New Zealand, South Africa, Australia, Argentina, Fiji and Japan, then Canada and the USA: fourteen' + (MORE_ON ? '; then Tonga and Samoa, beyond the twelve (NAT_MORE): sixteen' : ''));
  ok(X.CLUBS[0].id === 'FAR', 'Farnham comes first in Local');
  ok(X.CLUBS.length >= 6, `Local has enough clubs for a championship (${X.CLUBS.length})`);
  ok(X.POOLS.length === 12 + COUNTY_LISTS.length + WORLD.length && COUNTY_LISTS.length === 27 && WORLD.length === 17 && X.POOLS.every((p, i) => p === X.TEAM_LISTS[i].teams), 'POOLS is every built-in list, in the team screen\'s order');   // re-pinned for PR #14's England 2 and Counties: 12 lists; for the county clubs (LOCAL): and 27 counties; for South Africa's clubs, universities and schools (WORLD, 21 Dec 2026): 17 world lists
  ok(X.POOLS.every(p => p.length >= 6), `every list has enough sides for a championship (${X.POOLS.map(p => p.length).join(' ')})`);
  ok(X.FRANCE.length === 14, `France is the Top 14 (${X.FRANCE.length})`);
  // re-pinned for PR #14's Counties: Guildfordians is Surrey's own object in Counties too, so ALL_TEAMS holds every list's sides once each
  // re-pinned for the county clubs (LOCAL): Surrey's list holds Counties' seven too, and Aldershot is in Hampshire's as well as Surrey's, each one team
  const twice = X.POOLS.flat().filter((t, i, a) => a.indexOf(t) !== i);
  ok(all.length === X.POOLS.reduce((a, p) => a + p.length, 0) - twice.length && X.POOLS.flat().every(t => all.includes(t)) && twice.map(t => t.id).join() === 'EFF,WAN,GDN,EGH,MER,MIT,FEL,ALD' && X.COUNTIES.includes(X.CLUBS[7]) && twice.every(t => SUR.includes(t)), `ALL_TEAMS is every list, each side once: Counties' sides, in Surrey and Counties, and Aldershot, in Surrey and Hampshire, one team each (${twice.map(t => t.id)})`);
  ok(X.NATIONS.filter(t => t.home).map(t => t.id).join() === 'ENG,IRE,SCO,WAL', 'the home nations are England, Ireland, Scotland and Wales');
  const R = ['pace', 'power', 'handling', 'kicking', 'stamina'];
  // re-pinned 16 Nov 2026 (1.9.3, the owner's "Spread by Table"): with the rerating, Counties 5's 42s and 41s carry a part point on Pace
  // (Wandsworth and Guildfordians 1.75, Egham and Merton 1.5: PART_SUM, src/ratings.js); every other rating is whole, as before
  const PART = RR ? { WAN:1.75, GDN:1.75, EGH:1.5, MER:1.5 } : {}, parted = all.filter(t => R.some(k => !Number.isInteger(t[k]))).map(t => t.id).sort().join();
  ok(all.every(t => R.every(k => t[k] >= 1 && t[k] <= 5 && (Number.isInteger(t[k]) || (k === 'pace' && PART[t.id] === t[k])))) && parted === Object.keys(PART).sort().join(), `every rating is 1 to 5, and whole but Counties 5's part points (${parted || 'none'})`);
  const top = Math.max(...clubs.map(t => R.reduce((a, k) => a + t[k], 0)));
  ok(top <= 5 + X.BUDGET, `no club is stronger than a team you can make (${top} v ${5 + X.BUDGET})`);   // a team with no level; PR #14's levels go to 90 (European Champions), and where they sit against main's club band is the teams builder's (README, integration list)
  ok(all.every(t => /^#[0-9a-f]{6}$/i.test(t.kit) && /^#[0-9a-f]{6}$/i.test(t.trim)), 'every kit colour is a hex');
  ok(X.overallOf({ pace:1, power:1, handling:1, kicking:1, stamina:1 }) === 40 && X.overallOf({ pace:5, power:5, handling:5, kicking:5, stamina:5 }) === 99, 'the overall rating runs 40 to 99');
  // re-pinned at the official men's table: France 87.43 points, 21 (87), was 23 (93)
  ok(X.overallOf(X.NATIONS[1]) === 87 && X.overallOf({ pace:5, power:5, handling:3, kicking:2, stamina:2 }) === 75, `France is 87 and a team you make tops out at 75 (${X.overallOf(X.NATIONS[1])})`);
  ok(all.every(t => { const o = X.overallOf(t); return Number.isInteger(o) && o >= 40 && o <= 99; }), 'every built-in team has a whole-number overall');
}

// 2. no two shirts on the pitch too alike, for every pairing of built-in teams
{
  const bad = [];
  for (const a of all) for (const b of all) {
    if (a === b) continue;
    const k = X.awayKit(a, b);
    if (X.colorDist(a.kit, k.fill) < 140) bad.push(`${a.id} v ${b.id}`);
  }
  ok(bad.length === 0, `every pairing has shirts far enough apart (${bad.length} clash: ${bad.slice(0, 8).join(', ')})`);
  const far = X.CLUBS.find(t => t.id === 'FAR'), wey = X.CLUBS.find(t => t.id === 'WEY');
  const k = X.awayKit(far, wey);
  ok(k.fill !== wey.kit, 'Weybridge change shirts against Farnham, both being black');
  const own = X.awayKit(X.NATIONS[0], far);
  ok(own.fill === far.kit && own.hoops === true, 'a hooped side keeps its hoops when it plays in its own colours (England v Farnham)');
  const swapped = X.awayKit(X.NATIONS[1], far);
  ok(swapped.fill === far.trim && swapped.hoops === true, 'and keeps them when it swaps its colours (France v Farnham)');
  // hoops at home show both their colours: an away side that has to change is clear of the hoops too wherever any kit it could change into is (played
  // through, 26 Dec 2026: Creighton's navy and red hoops met Kirkby Lonsdale changed into plain red). Whether it changes is as it was
  const cri = all.find(t => t.id === 'CRI'), klo = all.find(t => t.id === 'KLO'), kk = X.awayKit(cri, klo), near = (c, d) => X.colorDist(c, d) < 100, missed = [];
  ok(kk.fill === '#f2efe6' && kk.trim === klo.kit && !near(kk.fill, cri.trim), `Creighton's navy and red hoops v Kirkby Lonsdale's black: Kirkby in white, not red (${kk.fill} ${kk.trim})`);
  let hoops = 0, moved = 0;
  for (const l of X.TEAM_LISTS) for (const a of l.teams) for (const b of l.teams) {
    if (a === b || T.kits.designOf(a) !== 'hoops' || ['halves', 'quarters'].includes(T.kits.designOf(b))) continue; hoops++;   // a split shirt has its own rule (tools/kits.mjs)
    const k = X.awayKit(a, b), change = X.colorDist(a.kit, b.kit) < 140; if (!change) { if (k.fill !== b.kit) missed.push(`${a.id} v ${b.id} changed for nothing`); continue; } moved++;
    if (near(k.fill, a.trim) && [b.alt, b.trim, '#f2efe6', '#1c1c1c'].some(c => c && X.colorDist(a.kit, c) >= 140 && !near(c, a.trim))) missed.push(`${a.id} v ${b.id} ${k.fill}`);
  }
  ok(hoops > 4000 && moved > 900 && !missed.length, `${hoops} league pairings with hoops at home, ${moved} of them changed: never into the hoops' own colour where another kit is clear of both (${missed.slice(0, 5).join('; ') || 'none'})`);
}

// 2b. the scoreboard's two bars, and every mark in a side's colour, are never alike, in every league pairing (played through, 26 Dec 2026: 1,393 of 17,226 were)
{
  let n = 0, own = 0; const alike = [];
  for (const l of X.TEAM_LISTS) for (const a of l.teams) for (const b of l.teams) {
    if (a === b) continue; n++; T.newMatch(a, b, { halfLen:60, headless:true, humans:[true, false] });
    const c = [X.showCol(0), X.showCol(1)], k = T.M.kit; if (X.colorDist(...c) < 60) alike.push(`${a.id} v ${b.id} ${c}`); if (c.every((x, i) => x === k[i].fill || x === k[i].trim)) own++;
  }
  ok(n > 15000 && !alike.length && own > n*0.9, `${n} league pairings: two colours you can tell apart on the scoreboard, a side's own in ${own} (${alike.slice(0, 4).join('; ') || 'none alike'})`);
}

// 3. matches with clubs and a team you made
{
  const mine = X.cleanTeam({ name: 'Badgers', kit: '#f2b01e', trim: '#1c1c1c', hoops: true, pace: 5, power: 5, handling: 3, kicking: 1 }, 0);
  T.newMatch(mine, X.CLUBS[0], { halfLen: 60, diff: 1, auto: true, headless: true });
  const M = T.M;
  ok(M.nat[0].name === 'Badgers' && M.nat[1].id === 'FAR', 'newMatch takes team objects');
  ok(M.kit[0].hoops === true, 'your hoops reach the pitch');
  let steps = 0; while (!M.over && steps < 200000) { T.update(STEP); steps++; }
  ok(M.over, `a club match plays to the end (${M.score.join('-')})`);
  T.newMatch(0, 1, { halfLen: 60, diff: 1, auto: true, headless: true });
  ok(T.M.nat[0].id === 'ENG' && T.M.nat[1].id === 'FRA', 'newMatch still takes nation indexes, as the tools use');
}

// 4. a team you make is put right, never trusted
{
  const t = X.cleanTeam({ name: '  A   very long team name indeed ', kit: 'red', trim: '#zzzzzz', pace: 9, power: 9, handling: 9, kicking: 9, id: 'q1' }, 3);
  ok(t.name.length <= 16 && !/\s\s/.test(t.name) && t.name === t.name.trim(), `names are tidied and cut to 16 (${JSON.stringify(t.name)})`);
  ok(t.kit === '#2050b0' && t.trim === '#f2efe6', 'bad colours fall back');
  const sum = t.pace + t.power + t.handling + t.kicking + t.stamina;
  ok(sum === 5 + X.BUDGET && [t.pace, t.power, t.handling, t.kicking, t.stamina].every(v => v >= 1 && v <= 5), `abilities are held to the budget (${sum})`);
  // a team's level sets what it can spend; a team with no level, from an old save, keeps 12 and is cut as it always was
  { const R5 = T.ratings, K = ['pace', 'power', 'handling', 'kicking', 'stamina'], total = v => K.reduce((a, k) => a + v[k], 0), full = { name:'Otters', pace:5, power:5, handling:5, kicking:5, stamina:5 };
    ok(!('level' in t) && R5.teamBudget({}) === 12 && R5.teamBudget({ level:'nope' }) === 12 && R5.teamBudget(null) === 12, 'no level, or one the game does not know, is the old budget of 12');
    ok(!('level' in X.cleanTeam({ ...full, level:'nope' }, 0)) && total(X.cleanTeam({ ...full, level:'nope' }, 0)) === 17, 'and a level the game does not know is dropped');
    for (const l of R5.TEAM_LEVELS) {
      const c = X.cleanTeam({ ...full, level:l.id }, 0), back = X.cleanTeam(JSON.parse(JSON.stringify(c)), 0);
      ok(c.level === l.id && total(c) === 5 + l.budget && X.overallOf(c) === l.overall && JSON.stringify(back) === JSON.stringify(c), `${l.name}: held to ${l.budget} points, ${l.overall} overall, and reloading loses nothing (${K.map(k => c[k]).join('')})`);
    }
    const c3 = X.cleanTeam({ name:'Cubs', level:RR ? 'c3' : 'c5', pace:3, power:1, handling:1, kicking:1, stamina:1 }, 0);   // with the rerating Counties 5 is the floor (40, nothing to spend) and Counties 3 has its 1 point   // re-pinned at the real order: Counties 5 (43) has the 1 point Counties 3 had (it is 46, 2 points, now)
    ok(c3.pace === 2 && total(c3) === 6, 'the cut falls from the last in line, as it always has');
    const euro = X.cleanTeam({ ...full, level:'euro' }, 0), champ = R5.TEAM_LEVELS.find(l => l.id === 'champ');
    ok(!R5.TEAM_LEVELS.some(l => l.id === 'euro' || l.overall > 75) && R5.teamLevelOf({ level:'euro' }) === champ && euro.level === 'champ' && total(euro) === 5 + champ.budget && X.overallOf(euro) === 75, 'PR #14\'s European Champions (90) has gone with Bordeaux\'s 90: no level above National Champions (75), and a team saved at it reads and saves as National Champions');
    const under = X.cleanTeam({ name:'Tenners', level:'top', pace:2, power:2, handling:2, kicking:2, stamina:2 }, 0);
    ok(total(under) === 10 && X.overallOf(under) === 55 && under.level === 'top', 'a team under its level keeps what it has');
    const old13 = X.cleanTeam({ key:'my1', name:'Old13', pace:5, power:5, handling:3, kicking:1, stamina:1 }, 0), old17 = X.cleanTeam({ key:'my2', name:'Old17', pace:5, power:5, handling:3, kicking:3, stamina:1 }, 0);
    ok(K.map(k => old13[k]).join('') === '55311' && K.map(k => old17[k]).join('') === '55331' && !('level' in old13), 'old saves: teams at and under the old 12 points keep every ability, with no level');
    const c0 = X.cleanSide({ ...under, league:'x' });
    ok(!('level' in c0), 'a side in a saved championship or career holds no level: it keeps its abilities as they are');
  }
  ok(t.id === 'QAV', `the short name is letters only, topped up from the name (${t.id})`);
  ok(X.codeFor('', 'Old Ruts') === 'OLD' && X.codeFor('ab', 'x') === 'ABX', 'short names fill to three letters');
  ok(X.cleanTeam({ name: '' }, 0).name === 'My Team', 'an empty name becomes My Team');
  ok(X.cleanTeam({ name: 'x', pace: 0, power: -3 }, 0).pace === 1, 'abilities never drop below 1');
}

// 5. championships
function playOut() {
  for (let r = 0; r < 5; r++) {
    const c = X.champ();
    const pair = c.fixtures[c.round].find(p => p[0] === c.user || p[1] === c.user);
    const opp = pair[0] === c.user ? pair[1] : pair[0];
    T.newMatch(c.teams[c.user], c.teams[opp], { halfLen: 60, diff: 1, headless: true, champ: true, duels: 'off' });
    T.M.score = [24, 10]; T.M.tries = [4, 2];
    X.recordChampResult();
  }
  return X.champ();
}
{
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  let c = X.champ();
  ok(c.teams.length === 6 && c.user === 0 && c.teams[0].id === 'FAR', 'a Local championship is your club and five others');
  c = playOut();
  const rows = X.standings(c);
  ok(rows.length === 6 && rows.every(r => r.P === 5), 'every club plays five');
  const me = rows.find(r => r.i === c.user);
  ok(me.W === 5 && me.gs && rows[0].i === c.user, 'five wins tops the table with a Grand Slam');
  ok(X.chaseTitle(c, rows) === 'Grand Slam' && X.chaseLine(c, rows) === 'Farnham win the Grand Slam', `a local slam reads as one (${X.chaseLine(c, rows)})`);
  const hon = X.honours(c, rows).map(h => h[0]);
  ok(!hon.includes('Triple Crown') && hon.includes('Wooden Spoon') && hon.includes('Champions'), `no Triple Crown without the home nations (${hon.join(', ')})`);
}
{
  const mine = X.cleanTeam({ name: 'Badgers', pace: 5, power: 5 }, 0);
  const nations = X.NATIONS.filter(n => n.id !== 'SCO');
  X.newChamp(mine, nations);
  const c = playOut();
  // England beat the other home nations present, so only the four-nation rule can keep the Triple Crown away
  const id = i => c.teams[i].id;
  for (const r of c.results.flat()) {
    if (!c.teams[r.h].home || !c.teams[r.a].home) continue;
    const engHome = id(r.h) === 'ENG', engAway = id(r.a) === 'ENG';
    if (engHome || (!engAway && id(r.h) < id(r.a))) { r.hs = 20; r.as = 3; } else { r.hs = 3; r.as = 20; }
  }
  const rows = X.standings(c), hon = X.honours(c, rows).map(h => h[0]);
  ok(c.teams[0].name === 'Badgers' && c.teams.filter(t => t.home).length === 3, 'your team can take a nation\'s place');
  ok(!hon.includes('Triple Crown'), `no Triple Crown with a home nation missing, even when England beat the others (${hon.join(', ')})`);
  mine.name = 'Changed';
  ok(X.champ().teams[0].name === 'Badgers', 'editing a team later leaves a championship under way alone');
}
{
  X.newChamp(X.NATIONS[2], X.NATIONS.filter(n => n.id !== 'IRE'));
  const c = playOut(), hon = X.honours(c, X.standings(c)).map(h => h[0]);
  ok(c.teams[c.user].id === 'IRE' && hon.includes('Triple Crown'), `the Six Nations still has its Triple Crown (${hon.join(', ')})`);
  ok(X.chaseTitle(c, X.standings(c)) === 'Grand Slam' && X.chaseLine(c, X.standings(c)) === 'Ireland win the Grand Slam and the Triple Crown', `the Six Nations slam names both prizes (${X.chaseLine(c, X.standings(c))})`);
}

// 5b. fair draws, and the scoreboard always tells the sides apart
{
  const seen = {}, N = 6000;
  for (let i = 0; i < N; i++) for (const t of X.shuffle(X.CLUBS.slice(1)).slice(0, 5)) seen[t.id] = (seen[t.id] || 0) + 1;
  const rates = Object.values(seen).map(v => v / N), want = 5 / (X.CLUBS.length - 1);
  ok(rates.length === X.CLUBS.length - 1 && rates.every(r => Math.abs(r - want) < 0.03), `each club is drawn about as often (${rates.map(r => r.toFixed(2)).join(' ')}, want ${want.toFixed(2)})`);
  ok(X.autoCode('Farnham Minis') === 'FAN' && X.autoCode('My Team') === 'MYT' && X.autoCode('Kingston Colts') !== 'KIN', `the short name filled in for you skips codes in use (${X.autoCode('Farnham Minis')}, ${X.autoCode('Kingston Colts')})`);
  const minis = X.cleanTeam({ name: 'Farnham Minis', id: 'FAR' }, 0);
  T.newMatch(minis, X.CLUBS[0], { halfLen: 60, diff: 1, headless: true, duels: 'off' });
  ok(T.M.nat[0].id === 'FAR' && T.M.nat[1].id === 'FA2' && X.CLUBS[0].id === 'FAR', 'two sides with one code: the away side shows another for that match, and the club is unchanged');
  const gold = X.cleanTeam({ name: 'Bees', kit: '#f2b01e', trim: '#1c1c1c' }, 0);
  T.newMatch(gold, X.CLUBS[0], { halfLen: 60, diff: 1, headless: true, duels: 'off' });
  ok(T.M.kit[1].fill === '#1a1a1a' && X.showCol(1) === '#f2efe6', 'a black away shirt shows on the dark plates in its trim');
  const night = X.cleanTeam({ name: 'Night', kit: '#1c1c1c', trim: '#1c1c1c' }, 0);
  T.newMatch(X.NATIONS[0], night, { halfLen: 60, diff: 1, headless: true, duels: 'off' });
  ok(X.colorDist(X.showCol(1), X.showCol(0)) >= 70 && X.showCol(1) === '#71706c', `black on black v England's white: a grey, no longer chalk beside white (${X.showCol(0)} ${X.showCol(1)})`);   // re-pinned 26 Dec 2026: the two were alike
  T.newMatch(X.NATIONS[5], night, { halfLen: 60, diff: 1, headless: true, duels: 'off' });
  ok(T.M.kit[1].fill === night.kit && X.showCol(1) === '#f1eee4', `black on black falls back to chalk (v ${X.NATIONS[5].name}'s red)`);
}

// 6. a championship saved before clubs existed still loads
{
  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1));
  const fresh = X.champ();
  const old = { user: 2, round: 1, fixtures: fresh.fixtures, results: [fresh.fixtures[0].map(([h, a]) => ({ h, a, hs: 10, as: 5, ht: 2, at: 1 }))] };
  X.setChamp(null);
  X.restore({ settings: { half: 1 }, champ: old });
  const c = X.champ();
  ok(Array.isArray(c.teams) && c.teams.length === 6 && c.teams[2].name === 'Ireland' && c.user === 2, 'an old championship gets the six nations, in index order');
  const rows = X.standings(c);
  ok(rows.reduce((a, r) => a + r.P, 0) === 6, 'and its table still adds up');
  X.restore({ custom: [{ name: 'A' }, { name: 'B' }, null, { name: 'C' }, { name: 'D' }, { name: 'E' }, 'junk'] });
  ok(X.custom().length === 4 && X.custom().every(t => t.custom && t.key), 'saved teams are cleaned and capped at four');
  X.restore({ settings: { pool: 7 } });
  ok(T.debug.settings().pool === 'int', 'a bad list choice falls back to International');
}

// 7. the menu, and a save that survives a reload
{
  const html = readGameSource();
  // re-pinned 20 Dec 2026, the owner's five-mode menu: the Quick Match bar (Quick Game until later that day), a mode of its own on the home, takes the focus (Quick Match was Play's first step)
  const quick = html.indexOf('id="b-quickgame"'), champBtn = html.indexOf('id="b-champ"');
  ok(quick > 0 && champBtn > quick, 'Quick Match comes before Championship');
  // re-pinned again (20 Dec 2026, the owner's words: Quick Match, Train Skills): the bar's word was Quick Game, now Quick Match, as the team screen it opens
  ok(/<button class="btn bx" id="b-quickgame" autofocus>[\s\S]*?<span class="bx-name">Quick Match<\/span>/.test(html) && !html.includes('id="b-continue"') && !html.includes('id="b-quick"') && /<button class="btn bx" id="b-match">[\s\S]*?<span class="bx-name">Play<\/span>/.test(html), 'Quick Match takes the focus; Play is its own mode');
  ok(!html.includes('data-key="duels"'), 'the Duels switch is gone');
  ok(html.includes("duels:'live'"), 'a match you play passes live duels');
  ok(/<p class="chase" id="hub-chase"><\/p><\/div><button class="btn cr-headback" id="hub-back" data-back>Back to Menu<\/button><\/div>\s*<div id="hub-next">/.test(html), 'the way out of a championship is beside its title, on the screen as it opens (26 Dec 2026: it was under the results, 500px off a phone held sideways)');
  ok(!/<dt[^>]*>Saving<\/dt>/.test(html) && /<button class="btn warn" id="hub-reset">Start Fresh<\/button>/.test(html), 'Start Fresh is the table\'s own button (re-pinned 2026-11-09: How to Play\'s Saving entry, which explained it, went with the prose)');

  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1));
  const c0 = X.champ();
  const pair = c0.fixtures[c0.round].find(p => p.includes(c0.user));
  const opp = pair[0] === c0.user ? pair[1] : pair[0];
  T.newMatch(c0.teams[c0.user], c0.teams[opp], { halfLen: 60, diff: 1, headless: true, champ: true, duels: 'off' });
  T.M.score = [19, 7]; T.M.tries = [3, 1];
  X.recordChampResult();
  const played = JSON.parse(JSON.stringify(X.champ()));
  X.setChamp(null);
  X.restore({
    settings: { half: 2, diff: 0, sound: false, duels: false, hints: false, twoHints: [false, true], tut: ['goal', 'bogus', 'past'], pool: 1, cat: 'women' },
    champ: played,
    custom: [{ name: 'Wasps', pace: 9, power: 9, handling: 9, kicking: 9 }],
  });
  const s = T.debug.settings();
  ok(s.duels === true && s.half === 2 && s.diff === 0 && s.sound === false && s.hints === false && s.twoHints[0] === false && s.twoHints[1] === true && s.tut.join() === 'past,goal' && s.pool === 'sur' && s.cat === 'women', 'settings load (Hints, each player\'s Hints, the tutorial moments seen in the game\'s order with an unknown one dropped), and an old duels-off save is turned on (an old Local is Surrey)');
  T.debug.settings().cat = 'men';
  const c = X.champ();
  ok(c && c.round === 1 && c.results.length === 1 && JSON.stringify(c.fixtures) === JSON.stringify(played.fixtures), 'fixtures, results and the round load back');
  ok(c.teams.find(t => t.id === 'ENG').alt === '#1b2747' && c.teams.filter(t => t.home).length === 4, 'change kits and home nations survive a reload');
  ok(X.standings(c).reduce((a, r) => a + r.P, 0) === 6, 'a reloaded table still adds up');
  ok(X.custom().length === 1 && X.custom()[0].name === 'Wasps' && X.custom()[0].pace + X.custom()[0].power + X.custom()[0].handling + X.custom()[0].kicking + X.custom()[0].stamina === 5 + X.BUDGET, 'a saved team is kept and held to the budget');

  X.restore({ settings: { half: 9, diff: 'hard', sound: 0, duels: false, pool: 7, hints: 'yes', twoHints: [true], tut: 'past', cat: 'girls' } });
  const s2 = T.debug.settings();
  ok(s2.half === 2 && s2.diff === 0 && s2.sound === false && s2.duels === true && s2.pool === 'int' && s2.cat === 'men' && s2.hints === false && s2.twoHints[1] === true && s2.tut.join() === 'past,goal', 'bad settings are ignored (a string for Hints, a short twoHints, a string for the tutorial, an unknown category) and duels stay on');
  X.restore({ champ: { user: 0, round: 3, teams: [], fixtures: null, results: {} } });
  ok(X.champ() == null && X.custom().length === 1 && T.debug.settings().half === 2, 'a broken championship is dropped and the rest of the save stays');

  const kept = globalThis.localStorage;
  const mem = { 'tryline.v1': '{' };
  globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  X.load();
  ok(X.champ() == null && T.debug.settings().half === 2 && T.debug.settings().duels === true, 'unreadable storage is left alone');
  mem['tryline.v1'] = JSON.stringify({ settings: { half: 0, duels: false }, champ: played, custom: [] });
  X.load();
  ok(T.debug.settings().half === 0 && T.debug.settings().duels === true && X.champ().round === 1 && X.custom().length === 0, 'load reads a save and turns duels on');
  T.debug.settings().duels = false;
  X.save();
  const written = JSON.parse(mem['tryline.v1']);
  ok(written.settings.duels === true && written.champ.round === 1 && written.champ.fixtures.length === 5, 'a save never stores duels as off');
  globalThis.localStorage = { getItem: () => null, setItem() { throw new Error('quota'); } };
  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1));
  ok(X.champ() && X.champ().teams.length === 6 && X.champ().round === 0, 'a blocked save still starts the championship');
  globalThis.localStorage = kept;
}

// 8. the chase between fixtures. The points rules are the ones the table already uses.
function scriptRounds(n, user, others) {
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  for (let r = 0; r < n; r++) {
    const c = X.champ();
    c.results.push(c.fixtures[c.round].map(([h, a]) => {
      if (h === c.user) return { h, a, hs: user[0], as: user[1], ht: user[2], at: user[3] };
      if (a === c.user) return { h, a, hs: user[1], as: user[0], ht: user[3], at: user[2] };
      return { h, a, hs: others[0], as: others[1], ht: others[2], at: others[3] };
    }));
    c.round++;
  }
  return X.champ();
}
function settle(pick) {
  const c = X.champ();
  c.results = c.fixtures.map(rd => rd.map(([h, a]) => ({ h, a, ...pick(h, a, c) })));
  c.round = 5;
  return c;
}
{
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  let c = X.champ(), rows = X.standings(c);
  ok(X.chaseLine(c, rows) === 'Five rounds. Top the table.' && X.fixtureStake(c, rows) === '' && X.champNote(c) === 'Farnham · Round 1 of 5', `a new championship has no table to read yet (${X.chaseLine(c, rows)})`);
  X.renderHub();
  const next = document.getElementById('hub-next').innerHTML;
  ok(document.getElementById('hub-title').textContent === 'Round 1 of 5' && document.getElementById('hub-chase').textContent === 'Five rounds. Top the table.' && !document.getElementById('hub-chase').classList.contains('payoff'), 'the hub opens on the round, not a prize');
  ok(next.includes('Play Match') && next.includes('Also This Round') && next.includes('Still to Come') && next.includes('Round 2 ·') && next.includes('Round 5 ·') && !next.includes('class="stake"'), 'the other two games and the four still to come are on the card, and this match has no stake yet');
  ok((document.getElementById('hub-table').innerHTML.match(/class="rk">–/g) || []).length === 6, 'an unplayed table is numbered with dashes, not a pretend lead');

  c = scriptRounds(1, [0, 20, 0, 3], [10, 10, 2, 2]);
  rows = X.standings(c);
  ok(/^\d.., \d+ points behind\. Still in it$/.test(X.chaseLine(c, rows)) && X.fixtureStake(c, rows) === '', `one loss, four to play: still in it, and this match does not have to be a win (${X.chaseLine(c, rows)})`);
  ok(X.champNote(c).startsWith('Farnham · ') && X.champNote(c).endsWith(' · Round 2 of 5'), `the home line carries the place (${X.champNote(c)})`);

  c = scriptRounds(4, [20, 0, 3, 0], [10, 10, 2, 2]);
  rows = X.standings(c);
  const me = rows.find(r => r.i === c.user);
  ok(me.Pts === 16 && me.W === 4 && X.chaseLine(c, rows) === 'Champions, with a round to play' && X.fixtureStake(c, rows) === 'For the Grand Slam', `four wins, and nobody can catch 16: the title is safe and the last game is the slam (${X.chaseLine(c, rows)} / ${X.fixtureStake(c, rows)})`);
  ok(X.champNote(c) === 'Farnham · Champions · Round 5 of 5', `the home line says the title is safe (${X.champNote(c)})`);
  X.renderHub();
  ok(document.getElementById('hub-chase').classList.contains('payoff') && document.getElementById('hub-next').innerHTML.includes('For the Grand Slam') && document.getElementById('hub-next').innerHTML.includes('Also This Round') && !document.getElementById('hub-next').innerHTML.includes('Still to Come'), 'the last round keeps the other games and the slam, and drops the run-in');
  ok(document.getElementById('hub-table').innerHTML.includes('class="rk">1'), 'a started table is numbered');

  // The leader is the side you play. Beating them denies them a win, and the slam that would come with it.
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  c = X.champ(); c.round = 4; c.fixtures[4] = [[0, 1], [2, 3], [4, 5]];
  rows = [
    { i:1, P:4, W:4, D:0, L:0, Pts:16, PD:30, TF:8 },
    { i:0, P:4, W:3, D:1, L:0, Pts:14, PD:20, TF:8 },
    { i:2, P:4, W:2, D:0, L:2, Pts:8, PD:0, TF:4 },
    { i:3, P:4, W:1, D:1, L:2, Pts:6, PD:-10, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-20, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-20, TF:1 },
  ];
  ok(X.fixtureStake(c, rows) === 'A win takes the title' && X.chaseLine(c, rows) === '2nd, 2 points behind', `level enough that beating the leader takes it, and the line leaves that to the match (${X.chaseLine(c, rows)} / ${X.fixtureStake(c, rows)})`);

  // Same numbers, but the unbeaten side is someone else: they can still take the slam, so a win does not take the title.
  c.fixtures[4] = [[0, 2], [1, 3], [4, 5]];
  ok(X.fixtureStake(c, rows) === '', `a win is not the title while another side can still slam (${X.fixtureStake(c, rows) || 'no stake'})`);

  rows = [
    { i:0, P:4, W:3, D:1, L:0, Pts:16, PD:20, TF:8 },
    { i:1, P:4, W:3, D:0, L:1, Pts:15, PD:10, TF:6 },
    { i:2, P:4, W:2, D:0, L:2, Pts:8, PD:0, TF:4 },
    { i:3, P:4, W:1, D:0, L:3, Pts:4, PD:-10, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-12, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-8, TF:1 },
  ];
  c.fixtures[4] = [[0, 2], [1, 3], [4, 5]];
  ok(X.fixtureStake(c, rows) === 'A try-bonus win takes the title', `four more points leave them alive, five finishes it (${X.fixtureStake(c, rows)})`);

  rows = [
    { i:0, P:4, W:3, D:1, L:0, Pts:18, PD:40, TF:10 },
    { i:1, P:4, W:3, D:0, L:1, Pts:14, PD:8, TF:6 },
    { i:2, P:4, W:2, D:0, L:2, Pts:8, PD:0, TF:4 },
    { i:3, P:4, W:1, D:0, L:3, Pts:4, PD:-10, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-12, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-26, TF:1 },
  ];
  ok(X.fixtureStake(c, rows) === 'A draw is enough' && X.chaseLine(c, rows) === '1st, 4 points clear', `a draw, even with their try bonus, is clear of their best (${X.chaseLine(c, rows)})`);

  rows = [
    { i:1, P:4, W:4, D:0, L:0, Pts:16, PD:40, TF:10 },
    { i:0, P:4, W:3, D:0, L:1, Pts:12, PD:4, TF:6 },
    { i:2, P:4, W:2, D:0, L:2, Pts:8, PD:0, TF:4 },
    { i:3, P:4, W:1, D:0, L:3, Pts:4, PD:-10, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-14, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-20, TF:1 },
  ];
  c.fixtures[4] = [[0, 2], [1, 3], [4, 5]];
  ok(X.fixtureStake(c, rows) === 'Must win to stay in it' && X.chaseLine(c, rows) === '2nd, 4 points behind', `a draw leaves 15, short of 16 already on the board (${X.chaseLine(c, rows)} / ${X.fixtureStake(c, rows)})`);

  rows = [
    { i:1, P:4, W:4, D:0, L:0, Pts:16, PD:40, TF:10 },
    { i:0, P:4, W:2, D:0, L:2, Pts:8, PD:-20, TF:4 },
    { i:2, P:4, W:2, D:0, L:2, Pts:8, PD:-4, TF:4 },
    { i:3, P:4, W:1, D:0, L:3, Pts:4, PD:-10, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-12, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-8, TF:1 },
  ];
  ok(X.fixtureStake(c, rows) === '' && X.chaseLine(c, rows) === '2nd, 8 points behind, and out of the title', `13 is the best left, and the leader already has 16 (${X.chaseLine(c, rows)})`);

  // A save from before clubs can have the user at any index. The chase follows c.user.
  c.user = 2; c.fixtures[4] = [[2, 0], [1, 3], [4, 5]];
  rows = [
    { i:0, P:4, W:4, D:0, L:0, Pts:16, PD:20, TF:8 },
    { i:2, P:4, W:3, D:0, L:1, Pts:12, PD:0, TF:6 },
    { i:1, P:4, W:2, D:0, L:2, Pts:8, PD:0, TF:4 },
    { i:3, P:4, W:1, D:0, L:3, Pts:4, PD:-8, TF:3 },
    { i:4, P:4, W:1, D:0, L:3, Pts:4, PD:-10, TF:2 },
    { i:5, P:4, W:0, D:0, L:4, Pts:0, PD:-2, TF:1 },
  ];
  ok(X.chaseLine(c, rows) === '2nd, 4 points behind' && X.fixtureStake(c, rows) === 'Must win to stay in it', `the chase follows whichever index you are (${X.chaseLine(c, rows)})`);

  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  c = settle((h, a) => {
    if (h === 1 || a === 1) return h === 1 ? { hs:20, as:0, ht:2, at:0 } : { hs:0, as:20, ht:0, at:2 };
    if (h === 0 || a === 0) return h === 0 ? { hs:15, as:5, ht:2, at:1 } : { hs:5, as:15, ht:1, at:2 };
    return { hs:10, as:10, ht:2, at:2 };
  });
  rows = X.standings(c);
  ok(rows[0].i === 1 && rows.findIndex(r => r.i === 0) === 1, 'Haslemere won the lot, Farnham the rest');
  ok(X.chaseTitle(c, rows) === 'Runners-Up' && X.chaseLine(c, rows) === 'Farnham finish 2nd, 7 points short of ' + c.teams[1].name, `second reads as the gap to the champion (${X.chaseLine(c, rows)})`);
  X.renderHub();
  X.renderHome();
  ok(document.getElementById('hub-title').textContent === 'Runners-Up' && !document.getElementById('hub-title').classList.contains('gold') && !document.getElementById('hub-chase').classList.contains('payoff') && document.getElementById('hub-next').innerHTML.includes('New Competition') && !document.getElementById('hub-next').innerHTML.includes('Play Match'), 'a finished season headlines the place, and offers a new one');
  ok(document.getElementById('b-champ').textContent === 'Final Table' && document.getElementById('champ-note').innerHTML === '<span class="rn-name">Farnham · </span>Runners-Up' && document.getElementById('champ-note').hidden === false, 'home keeps the finished season as Final Table (the team\'s name a span a phone held sideways leaves out)');

  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  c = settle((h, a) => {
    if ((h === 0 && a === 1) || (h === 1 && a === 0)) return { hs:10, as:10, ht:2, at:2 };
    if (h === 0 || a === 0) return h === 0 ? { hs:30, as:0, ht:2, at:0 } : { hs:0, as:30, ht:0, at:2 };
    if (h === 1 || a === 1) return h === 1 ? { hs:10, as:0, ht:2, at:0 } : { hs:0, as:10, ht:0, at:2 };
    return { hs:10, as:10, ht:2, at:2 };
  });
  rows = X.standings(c);
  ok(rows[0].i === c.user && rows[0].Pts === rows[1].Pts && X.chaseTitle(c, rows) === 'Champions' && X.chaseLine(c, rows) === 'Farnham win the championship, ahead on points difference', `level on points, first on points difference (${X.chaseLine(c, rows)})`);
  X.renderHub();
  ok(document.getElementById('hub-title').classList.contains('gold') && document.getElementById('hub-title').textContent === 'Champions', 'winning the championship turns the title gold');

  X.newChamp(X.NATIONS[2], X.NATIONS.filter(n => n.id !== 'IRE'));
  c = X.champ();
  const nid = i => c.teams[i].id;
  c.results = c.fixtures.map(rd => rd.map(([h, a]) => {
    const H = nid(h), A = nid(a), ire = H === 'IRE' ? h : A === 'IRE' ? a : -1;
    if (ire < 0) return { h, a, hs:10, as:10, ht:2, at:2 };
    const other = h === ire ? A : H, win = other === 'ENG' || other === 'SCO' || other === 'WAL';
    if (h === ire) return { h, a, hs: win ? 20 : 0, as: win ? 0 : 20, ht: win ? 3 : 0, at: win ? 0 : 3 };
    return { h, a, hs: win ? 0 : 20, as: win ? 20 : 0, ht: win ? 0 : 3, at: win ? 3 : 0 };
  }));
  c.round = 5;
  rows = X.standings(c);
  const hon = X.honours(c, rows).filter(h => h[1] === c.user).map(h => h[0]);
  ok(hon.includes('Triple Crown') && !hon.includes('Champions') && X.chaseTitle(c, rows) === 'Triple Crown' && X.chaseLine(c, rows).startsWith('Ireland take the Triple Crown, and finish '), `the crown without the title (${X.chaseLine(c, rows)}; ${hon.join(', ')})`);

  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  c = scriptRounds(5, [0, 20, 0, 3], [10, 10, 2, 2]);
  rows = X.standings(c);
  ok(X.chaseTitle(c, rows) === 'Wooden Spoon' && X.chaseLine(c, rows) === 'Farnham take the Wooden Spoon', `five losses is the spoon (${X.chaseLine(c, rows)})`);

  c = scriptRounds(4, [0, 20, 0, 3], [10, 10, 2, 2]);
  rows = X.standings(c);
  ok(X.chaseLine(c, rows) === '6th, 10 points behind, and out of the title' && X.fixtureStake(c, rows) === '', `four losses on the real table, and five more points cannot catch ten (${X.chaseLine(c, rows)})`);

  // Full time stays the score, the result and the table points. The chase is the hub, not this card.
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1));
  c = X.champ();
  const pair = c.fixtures[c.round].find(p => p.includes(c.user));
  const opp = pair[0] === c.user ? pair[1] : pair[0];
  T.newMatch(c.teams[c.user], c.teams[opp], { halfLen: 60, diff: 1, headless: true, champ: true, duels: 'off' });
  T.M.score = [19, 7]; T.M.tries = [3, 1];
  X.recordChampResult();
  T.debug.showBreak('full');
  ok(document.getElementById('br-pts').hidden === false && document.getElementById('br-pts').textContent === '+4 Table Points · Win' && document.getElementById('br-tries').textContent === 'Farnham Win · Tries 3 – 1', `full time is still the result and the table points (${document.getElementById('br-pts').textContent})`);
}

// 9. the gentler start, and a championship that runs from the weakest opponent to the strongest
{
  const E = X.EARLY, C = T.contact, D = T.debug, s = D.settings();
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const speed = (pace, mul) => (7.6 + pace * 0.25) * mul;
  ok(E.games === 2 && E.gap === 3 && E.nudge.cpuSpeed === -0.03 && E.nudge.myTackle === 0.14, 'two Normal matches and a gap of three');
  const far = X.CLUBS[0], has = X.CLUBS[1], fra = X.NATIONS[1], eng = X.NATIONS[0];
  const ita = X.ENGLAND_TWO[0];   // re-pinned when the nations were rated on the XV hierarchy: England (18 in the four, was 16) is now a Stronger Side than Farnham (14); Italy (15) was the nation that is not. Re-pinned at the real order: Farnham is 10 in the four (61), so every nation is a Stronger Side, and Ealing, England 2's best (64, 11), is the side above him that is not
  ok(!X.outmatched(far, has) && !X.outmatched(far, ita) && X.outmatched(far, fra) && X.outmatched(far, eng) && X.overallOf(ita) > X.overallOf(far), 'France and England are stronger sides than Farnham; Ealing and Haslemere are not');
  ok(X.rateOf(fra) === 21 && X.rateOf(far) === (RR ? 11 : 12) && X.rateOf(has) === (RR ? 6 : 7), `rating totals France ${X.rateOf(fra)} Farnham ${X.rateOf(far)} Haslemere ${X.rateOf(has)}`);   // re-pinned at the official men's table: France 23 to 21. Re-pinned at PR #14's club table: Haslemere, 9th in Counties 3, is 64 (13), was 14. Re-pinned at the real order: Farnham 61 (12), was 75 (17); Haslemere 46 (7)
  // Stronger Side leaves Stamina out, so it marks the pairs it did before Stamina: within a pool, as the hub shows them
  const by = id => X.ALL_TEAMS.find(t => t.id === id), marks = (u, t) => X.outmatched(by(u), by(t));
  // re-pinned when the leagues were rated on their XV tables: Adelaide is now two points off Sydney and Canberra, so Taranaki v Hamilton and Llanelli v Dublin stand in
  // re-pinned at the official men's table: England (17 in the four) is two off Wales (15), so Ireland (18) stands in
  // re-pinned at PR #14's club table: Ironsides (72, Regional 2) is now two off Quins in the four, so Kingston (64, Counties 3) stands in
  // re-pinned at the real order: Ironsides (55) is three off Quins (61) in the four, so Wimbledon (58, two off) is the pair that is not marked
  // with the rerating: Wimbledon (55) is three off Quins (58) in the four, so Guildfordians and Old Ruts (two off) are the pair that is not marked
  ok(marks('HAS', 'FAR') && marks('KIN', 'QUI') && (RR ? !marks('GDN', 'ORU') && marks('WIM', 'QUI') : !marks('WIM', 'QUI')) && marks('TAR', 'HMN') && marks('LLA', 'DUB') && marks('KIM', 'PRE') && marks('MBO', 'CPT') && marks('WAL', 'IRE') && marks('PGN', 'TLS'),
    'a side three points stronger in Pace, Power, Handling and Kicking is marked, whatever the Stamina');
  ok(!marks('HAS', 'WIM') && X.rateOf(by('WIM')) - X.rateOf(by('HAS')) >= 3 && !marks('MTB', 'CLE'), 'two points apart in the four and Stamina on top is not a Stronger Side');   // re-pinned at the real order: Guildfordians (43) is three off Wimbledon (58) in the four, so Haslemere (46, two off, four in all) stands in
  ok(X.outmatched(X.cleanTeam({ name: 'Cubs', pace: 1, power: 1, handling: 2, kicking: 2 }, 0), far) && X.outmatched({ ...X.NATIONS[5], stamina: undefined }, { ...X.NATIONS[2], stamina: undefined }), 'an old weak team and a championship side saved before Stamina are marked as before');   // re-pinned with the line above: Wales v Ireland, not England   // re-pinned at the real order: Farnham is 10 in the four, so the Cubs are 6 (they were 8 against his 14)

  T.newMatch(far, has, { halfLen: 30, diff: 1, headless: true, duels: 'off' });
  ok(!T.M.early && near(C.maxSpeed(T.M.players.find(p => p.team === 1)), speed(has.pace, 1)), 'a headless match is not eased, and Normal pace is unchanged');
  T.newMatch(0, 1, { halfLen: 30, diff: 1, auto: true, headless: true, early: true, duels: 'off' });
  ok(!T.M.early && T.M.auto, 'AI v AI ignores an early request');
  T.newMatch(0, 1, { halfLen: 30, diff: 1, demo: true, auto: true, early: true, headless: true });
  ok(!T.M.early && T.M.demo, 'the demo ignores an early request');
  T.newMatch(far, has, { halfLen: 30, diff: 0, headless: true, early: true, duels: 'off' });
  ok(!T.M.early, 'Easy is not eased further');
  T.newMatch(far, has, { halfLen: 30, diff: 2, headless: true, early: true, duels: 'off' });
  ok(!T.M.early && near(C.maxSpeed(T.M.players.find(p => p.team === 1)), speed(has.pace, 1.04)), 'Hard keeps its pace');
  T.newMatch(far, fra, { halfLen: 30, diff: 1, headless: true, humans: [true, true], early: true, duels: 'off' });
  ok(!T.M.early && T.M.two, 'two player is not eased');

  T.newMatch(far, fra, { halfLen: 30, diff: 1, headless: true, early: true, duels: 'off' });
  ok(T.M.early && document.getElementById('banner').innerHTML === '', 'an eased headless kick-off stays quiet, stronger side included');
  ok(near(C.maxSpeed(T.M.players.find(p => p.team === 1)), speed(fra.pace, 1 + E.nudge.cpuSpeed)) && near(C.maxSpeed(T.M.players.find(p => p.team === 0)), speed(far.pace, 1)), 'eased CPU pace, and yours is not');
  T.newMatch({ ...far, pace: 3, power: 3 }, { ...has, pace: 3, power: 3 }, { halfLen: 30, diff: 1, headless: true, early: true, duels: 'off' });   // level in Power, so the tackle chances are the plain lever's
  const q = T.M.players[0], opp = T.M.players[7], mate = T.M.players[8];
  q.x = opp.x = mate.x = 40; q.y = opp.y = mate.y = 35; opp.side = q.side = -1;
  ok(near(C.tackleChance(q, opp, 'ai', false), 0.48 + E.nudge.myTackle), `teammates tackle more surely (${C.tackleChance(q, opp, 'ai', false)})`);
  ok(near(C.tackleChance(mate, q, 'ai', false), 0.64), `the CPU's tackle is not eased (${C.tackleChance(mate, q, 'ai', false)})`);

  const five = ['QUI', 'HAS', 'GUI', 'ALD', 'WEY'].map(id => X.CLUBS.find(t => t.id === id));
  X.newChamp(far, five);
  const ch = X.champ();
  const opps = ch.fixtures.map(rd => { const p = rd.find(x => x[0] === ch.user || x[1] === ch.user); return p[0] === ch.user ? p[1] : p[0]; });
  ok(opps.map(i => X.rateOf(ch.teams[i])).join() === (RR ? '6,6,8,8,11' : '7,7,9,9,12') && opps.map(i => ch.teams[i].id).join() === 'HAS,ALD,GUI,WEY,QUI', `weakest first (${opps.map(i => ch.teams[i].id + ' ' + X.rateOf(ch.teams[i])).join(', ')})`);   // re-pinned at PR #14's club table: Haslemere and Aldershot (Counties 3) 13, Guildford and Weybridge 15, Quins (no figures) 17; was 14,16,16,16,17. Re-pinned at the real order: 7 (46), 9 (52) and Quins level with Farnham, 12 (61)
  ok(ch.teams.map(t => t.id).join() === 'FAR,QUI,HAS,GUI,ALD,WEY', 'the draw stays in the order it was given');

  const weak = X.cleanTeam({ name: 'Cubs', pace: 1, power: 1, handling: 1, kicking: 1 }, 0);
  X.newChamp(weak, ['QUI', 'WIM', 'IRO', 'GUI', 'WEY'].map(id => X.CLUBS.find(t => t.id === id)));   // re-pinned at the real order: Haslemere and Aldershot (46) are within two of the Cubs in the four, so Local's top five stand in
  D.renderHub();
  ok(document.getElementById('hub-next').innerHTML.includes('Stronger Side'), 'the hub names a stronger first opponent');
  X.newChamp(far, five);
  D.renderHub();
  ok(!document.getElementById('hub-next').innerHTML.includes('Stronger Side'), 'Farnham\'s weakest club opponent is not marked');

  // re-pinned for the side-by-side team screen (2026-11-11): Farnham set as Your Team, each Opponent group walked side by side
  s.pick = [null, null]; D.openTeams('quick'); D.pickTeam(far);   // Farnham picked by Player 1: the opponents
  const P9 = T.picker, strong = key => { P9.group(1, P9.view(1).ladder.findIndex(g => g.key === key) - P9.view(1).gi); const out = []; for (const t of P9.view(1).group.teams) { if (document.getElementById('t-side1').innerHTML.includes('Stronger Side')) out.push(P9.view(1).team.name); P9.step(1, 1); } return out; };
  const natMarked = X.natList('men').filter(n => strong('nat.' + n.id.toLowerCase()).includes(n.name));
  ok(natMarked.length === 12, 'Quick Match marks a side three points stronger: every nation, against Farnham');   // re-pinned at the XV ratings: England is now one, Italy and Japan were not. Re-pinned at the real order: Farnham is 10 in the four (61), every nation 15 or more
  { const eng = strong('eng');
    ok(eng.includes('Northampton') && eng.includes('Bath') && !eng.includes('Newcastle') && !eng.includes('Sale'), 'and on England the strongest are, its foot (67, one in the four) not'); }
  ok(strong('en2').length === 0, 'no England 2 side is (64 at most, within one in the four)');
  ok(strong('sur').length === 0 && strong('cty').length === 0, 'no local side is marked stronger than Farnham');

  s.played = 0; s.tut = []; X.setChamp(null);
  X.restore({ settings: { tut: ['past'] } });
  ok(s.played === E.games && s.tut.join() === 'past', 'a save with a tutorial moment and no played count is past the gentler start');
  s.tut = []; X.setChamp(null);
  X.restore({ settings: { played: 0, tut: ['past'] } });
  ok(s.played === 0 && s.tut.join() === 'past', 'an explicit 0 is kept');
  s.played = 1; X.setChamp(null); s.tut = [];
  X.restore({ settings: { played: 100 } });
  ok(s.played === 1, 'a count above 99 is ignored');
  X.restore({ settings: { played: 1 } });
  ok(s.played === 1, 'a stored count loads');

  s.played = 0; s.diff = 1;
  D.startMatch(far, has, false);
  ok(T.M.early && s.played === 1 && !T.M.headless, 'the first Normal match is eased and counted');
  D.exitMatch();
  D.startMatch(far, has, false);
  ok(T.M.early && s.played === 2, 'the second is eased too');
  D.exitMatch();
  D.startMatch(far, has, false);
  ok(!T.M.early && s.played === 3, 'the third is full Normal');
  D.exitMatch();
  s.played = 0; s.diff = 0;
  D.startMatch(far, has, false);
  ok(!T.M.early && s.played === 1, 'an Easy match is counted and not eased');
  D.exitMatch();
  s.diff = 1; s.played = 0;
}

// 10. International | National | Local: the lists, the hierarchy and old saves
{
  const D = T.debug, s = D.settings(), $ = id => document.getElementById(id), L = X.TEAM_LISTS;
  const R = ['pace', 'power', 'handling', 'kicking', 'stamina'], total = t => R.reduce((a, k) => a + t[k], 0);
  ok(X.TEAM_TIERS.join() === 'International,National,Local', 'three tiers: International, National, Local');
  // re-pinned for PR #14's lists: England 2 under National, after England; Counties under Local, after Surrey
  ok(L.slice(0, 12).map(l => l.key + ':' + l.tier).join() === 'int:0,eng:1,en2:1,fra:1,cel:1,sco:1,rsa:1,aus:1,nzl:1,jpn:1,sur:2,cty:2', 'International is one list; National is England, England 2, France, the United Rugby Championship (key cel), Scotland, South Africa, Australia, New Zealand and Japan; Local is Surrey and Counties');
  const CTY = L.slice(12, L.length - WORLD.length);
  ok(CTY.every((l, i, a) => l.tier === 2 && l.county && l.key === X.TEAM_LISTS.find(x => x === l).key && (i === 0 || a[i - 1].county.localeCompare(l.county, 'en') < 0)) && CTY.length === 27, `then (LOCAL) every other county, Local, A to Z (${CTY.map(l => l.key).join(' ')})`);
  ok(L.slice(L.length - WORLD.length).map(l => `${l.key}:${l.tier}:${l.name}:${l.home}`).join() === 'fr2:1:France 2:FRA,fr3:1:France 3:FRA,fr4:1:France 4:FRA,es1:1:Spain:ESP,es3:1:Spain 3:ESP,it2:1:Italy 2:ITA,it3:1:Italy 3:ITA,jp2:1:Japan 2:JPN,jp3:1:Japan 3:JPN,jp4:1:Japan 4:JPN,ar1:1:Buenos Aires:ARG,ar2:1:Argentina Interior:ARG,za1:1:Western Cape:RSA,za2:1:South Africa 3:RSA,za3:1:Universities:RSA,za4:1:Universities 2:RSA,za5:1:Schools:RSA' && WORLD.every(l => !X.NATIONAL.includes(l.teams)), `then (WORLD) the world's amateur leagues, National, each named by its country and level as England 2 is, and none a Career offer's (NATIONAL): ${WORLD.map(l => l.key + ' ' + l.name).join(', ')}`);
  // re-pinned for the owner's 9 Nov exception: Celtic and Italy is the United Rugby Championship, its real name, its key still 'cel'
  ok(L.slice(0, 12).map(l => l.name).join() === 'International,England,England 2,France,United Rugby Championship,Scotland,South Africa,Australia,New Zealand,Japan,Surrey,Counties' && CTY.every(l => l.name === T.local.LOCAL_DATA.counties.find(c => c.key === l.key).label) && L.find(l => l.key === 'cel').name === 'United Rugby Championship' && L.find(l => l.key === 'cel').teams === X.CELTIC, 'each list is named by its country or county, never a competition, bar the United Rugby Championship (the owner\'s exception, 9 Nov), still keyed cel');
  ok(L.every(l => l.teams.length >= 6), `every list offers at least six sides (${L.map(l => l.key + ' ' + l.teams.length).join(', ')})`);
  // re-pinned at the official tables: NATIONS is fourteen (Canada and the USA appended); each category's International is twelve
  ok([X.NATIONS, X.ENGLAND, X.ENGLAND_TWO, X.FRANCE, X.CELTIC, X.SCOTLAND, X.SOUTH_AFRICA, X.AUSTRALIA, X.NEW_ZEALAND, X.JAPAN, X.CLUBS, X.COUNTIES].map(l => l.length).join() === (MORE_ON ? '16' : '14') + ',10,13,14,12,10,7,6,6,7,12,7' && ['men', 'women', 'minis'].every(c => X.natList(c).length === 12), 'International 12 a category (' + (MORE_ON ? '16 nations in all, Tonga and Samoa beyond the twelve' : '14 nations in all') + '), England 10, England 2 13, France 14, the United Rugby Championship 12, Scotland 10, South Africa 7, Australia 6, New Zealand 6, Japan 7, Surrey 12, Counties 7');
  ok(X.ENGLAND.map(t => t.name).join() === 'Bath,Bristol,Exeter,Gloucester,Leicester,Newcastle,Northampton,Sale,London North,London West', 'England by city');
  ok(X.CELTIC.map(t => t.name).join() === 'Dublin,Limerick,Belfast,Galway,Edinburgh,Glasgow,Cardiff,Swansea,Llanelli,Newport,Treviso,Parma', 'Ireland, Scotland, Wales and Italy by city');
  ok(X.NEW_ZEALAND.map(t => t.name).join() === 'Auckland,Hamilton,Wellington,Christchurch,Dunedin,Taranaki', 'New Zealand by city, and Taranaki');
  ok(X.SCOTLAND.map(t => t.name).join() === 'Ayr,Currie,Goldenacre,Myreside,Kelso,Giffnock,Hawick,Melrose,Anniesland,Selkirk', 'Scotland: the Premiership\'s ten by town, and by district or ground in Edinburgh and Glasgow');
  ok(X.SCOTLAND.map(t => t.id).join() === 'AYR,CUR,GOL,MYR,KEL,GIF,HAW,MLR,ANN,SEL' && !X.SCOTLAND.some(t => ['GAL', 'GLA', 'GLO', 'MEL', 'EDI'].includes(t.id)), 'Scotland\'s codes, none of them Galway\'s, Glasgow\'s, Gloucester\'s, Melbourne\'s or Edinburgh\'s');
  ok(X.ENGLAND_TWO.map(t => t.name).join() === 'Ealing,Bedford,Coventry,Worcester,Chinnor,Hartpury,Cornwall,Doncaster,Nottingham,Ampthill,Caldy,Richmond,Cambridge', 'England 2, PR #14\'s second tier, by town, in its table\'s order (the side from London left out)');
  ok(X.COUNTIES.map(t => t.name).join() === 'Effingham,Wandsworth,Guildfordians,Egham,Merton,Mitcham,Feltham' && X.COUNTIES[2] === X.CLUBS[7], 'Counties, PR #14\'s foot of the game: Counties 3\'s Effingham, then Counties 5 Surrey in its table\'s order, Guildfordians the Local list\'s own object');
  const lower = all.map(t => t.name.toLowerCase());
  ok(new Set(lower).size === lower.length && X.CELTIC.some(t => t.id === 'EDI') && X.CELTIC.some(t => t.id === 'GLA') && !X.SCOTLAND.some(t => /edinburgh|glasgow/i.test(t.name)), 'no side is in two lists: Edinburgh and Glasgow stay with the professional sides');
  const avg = l => l.reduce((a, t) => a + total(t), 0) / l.length, others = X.NATIONAL.filter(l => l !== X.SCOTLAND).flat();
  // the XV hierarchy: each category's International is its World Rugby table's top twelve, in order (men's 3 November 2026, women's
  // 2 November 2026; README, Teams), five-ability sums by the points, every nation above every club. Re-pinned from the unofficial
  // men's table of 2 November (24 down to 19) when the official tables came in; the women's list is new.
  const MEN = { RSA:93.09, NZL:92.27, IRE:88.08, FRA:87.43, ENG:85.68, SCO:84.78, AUS:84.43, ARG:82.24, FIJ:77.85, WAL:76.38, ITA:76.30, JPN:76.23 };
  const WOMEN = { ENG:94.20, NZL:93.18, CDN:91.68, FRA:85.00, IRE:78.29, USA:77.50, AUS:77.18, ITA:71.99, SCO:71.25, RSA:70.76, WAL:70.12, FIJ:66.65 };
  const SUMS = { men:'23,23,21,21,20,20,20,19,18,18,18,18', women:'23,23,22,21,20,20,20,19,19,18,18,18' };
  const base = id => X.NATIONS.find(t => t.id === id);
  for (const [cat, table, sums] of [['men', MEN, SUMS.men], ['women', WOMEN, SUMS.women], ['minis', MEN, SUMS.men]]) {
    const l = X.natList(cat), pts = l.map(t => table[t.id]);
    ok(l.map(t => t.id).join() === Object.keys(table).join() && pts.every((p, i) => i === 0 || p < pts[i - 1]), `${cat}: the twelve in its table's order (${l.map(t => t.id).join(' ')})`);
    ok(l.map(total).join() === sums && l.every((t, i) => i === 0 || X.overallOf(t) <= X.overallOf(l[i - 1])), `${cat}: sums by the points (${l.map(t => t.id + ' ' + total(t) + ' ' + X.overallOf(t)).join(', ')})`);
    ok(Math.min(...l.map(total)) > Math.max(...clubs.map(total)), `${cat}: every nation above every club (${Math.min(...l.map(total))} v ${Math.max(...clubs.map(total))})`);
    ok(cat === 'men' ? l.every(t => t === base(t.id)) : l.every(t => t.cat === cat && t.name === base(t.id).name + (cat === 'women' ? ' Women' : ' Minis') && t.id === base(t.id).id && t.kit === base(t.id).kit && t.home === base(t.id).home), `${cat}: named by catSide, code, kit and home nation the nation's own${cat === 'men' ? ' (the NATIONS objects themselves)' : ''}`);
    ok(X.natList(cat) === l && X.natList(cat)[0] === l[0], `${cat}: the same list and the same sides every time`);
    if (cat !== 'women') ok(l.every(t => R.every(k => t[k] === base(t.id)[k])), `${cat}: the men's ratings`);
  }
  ok(X.natList('men').every(t => Math.abs(X.overallOf(t) - MEN[t.id]) < 2), `the men's overall sits within two of the points (${X.natList('men').map(t => t.id + ' ' + X.overallOf(t) + ' v ' + MEN[t.id]).join(', ')})`);
  const abil = l => l.map(t => R.map(k => t[k]).join('')).join(' ');
  ok(abil(X.natList('women')) === '45455 54545 45445 55434 43553 55334 54443 44434 54433 45333 44343 53523' && R.some(k => X.natList('women')[0][k] !== base('ENG')[k]), `the women's twelve have their own ratings, England's not the men's (${abil(X.natList('women'))})`);
  ok(abil(X.natList('men')) === '45455 54545 44553 55434 45353 54533 54443 45433 53523 44343 44433 53433', `the men's twelve (${abil(X.natList('men'))})`);
  ok(X.natList('xyz') === X.natList('men'), 'an unknown category is the men\'s');
  ok(['CDN', 'USA'].every(id => X.natList('women').some(t => t.id === id) && !X.natList('men').some(t => t.id === id) && !X.natList('minis').some(t => t.id === id)) && ['ARG', 'JPN'].every(id => !X.natList('women').some(t => t.id === id)), 'Canada and the USA only under Women; Argentina and Japan only under Men and Minis');
  ok(X.catTeam(base('CDN'), 'men') === null && X.catTeam(base('CDN'), 'women') === X.natList('women')[2] && X.catTeam(base('ENG'), 'women') === X.natList('women')[0] && X.catTeam(base('ENG'), 'men') === base('ENG') && X.catTeam(X.CLUBS[0], 'women').name === 'Farnham Women', 'catTeam: a nation is its category\'s own, or none; a club is catSide\'s');
  for (const cat of ['men', 'women']) {
    const nat = id => X.natList(cat).find(t => t.id === id), fij = nat('FIJ'), rsa = nat('RSA'), ire = nat('IRE');
    ok(fij.pace === 5 && R.every(k => fij[k] <= fij.pace) && rsa.power === 5 && ire.handling === 5 && ire.kicking === 5 && R.every(k => fij.kicking <= fij[k]), `${cat}: each keeps its style: Fiji's pace, South Africa's power, Ireland's handling and kicking`);
  }
  ok(Math.min(...X.NATIONS.map(total)) > Math.max(...clubs.map(total)), `every nation above every club (${Math.min(...X.NATIONS.map(total))} v ${Math.max(...clubs.map(total))})`);
  /* Re-pinned at PR #14's club table (src/ratings.js, CLUB_RATED): each list rates its sides in the order of last season's table, from its
     sides' own league lines, the play-off champion first where it was not first in the table (Dublin, 2nd in the URC). Main had the
     Premiership's 5th and 6th the other way round (Bristol, London North) and ordered each list by place alone, champions or not. */
  const TABLES = {   // strongest first: the last completed league table each list follows (README, Teams)
    eng: 'NTH,BTH,EXE,LEI,LNO,BRS,SAL,GLO,LWE,NCL',            // Premiership 2025-26, Northampton the champion
    en2: 'EAL,BED,COV,WOR,CHN,HPY,CWL,DON,NOT,AMP,CAL,RIC,CAM', // Championship 2025-26 (PR #14's): a winning record first
    fra: 'TLS,MPL,PAR,PAU,NAN,LRO,CLE,BOR,TLN,CAS,LYO,BAY,PGN,MTB',   // Top 14 2025-26, Toulouse the champion
    cel: 'DUB,GLA,LIM,CDF,GAL,BEL,SWA,EDI,TRE,LLA,NPT,PRM',    // URC 2025-26: Dublin the champion, then the table from Glasgow (1st)
    sco: 'AYR,CUR,GOL,MYR,KEL,GIF,HAW,MLR,ANN,SEL',            // Scottish Premiership 2025-26 (main's: no figures)
    rsa: 'CPT,PRE,JHB,DUR,KIM,BLM,MBO',                        // URC 2025-26, then the Currie Cup 2026
    aus: 'BRI,CAN,PTH,SYD,MEL,ADL',                            // Super Rugby Pacific 2026; Melbourne (gone after 2024) and the invented Adelaide last
    nzl: 'WLG,HMN,CHC,AKL,DUN,TAR',                            // Super Rugby Pacific 2026 (main's order: no figures); Dunedin (9th) under Sydney (8th); Taranaki (provincial) last
    jpn: 'KOB,SAI,FNB,TOK,AIC,SHZ,YOK',                        // League One 2025-26 (main's: no figures)
    sur: 'FAR,WIM,IRO,GUI,COB,WEY,ORU,KIN,ALD,HAS,GDN',        // Regional 1, Regional 2, Counties 1, Counties 3, Counties 5, each in its own table's order; Quins has no figures
    cty: 'EFF,WAN,GDN,EGH,MER,MIT,FEL',                        // Counties 3's Effingham, then Counties 5 Surrey
  };
  for (const [k, order] of Object.entries(TABLES)) {
    const l = L.find(x => x.key === k), ids = order.split(','), side = id => l.teams.find(t => t.id === id), rest = l.teams.filter(t => !ids.includes(t.id));
    ok(ids.every(side) && (rest.length === 0 || (k === 'sur' && rest.some(t => t.id === 'QUI') && rest.every(t => t.id === 'QUI' || X.COUNTIES.includes(t) || NEW.has(t)))) && ids.every((id, i) => i === 0 || total(side(id)) <= total(side(ids[i - 1]))) && total(side(ids[0])) > total(side(ids[ids.length - 1])), `${l.name} rates its sides in table order (${ids.map(id => id + ' ' + total(side(id))).join(', ')})`);
  }
  // the order is the figures': within one league, a side that finished higher is never rated lower, bar a champion above the table
  { const champs = ['NTH', 'TLS', 'DUB'], wrong = [];
    for (const a of all) for (const b of all) if (a.league && a.league === b.league && a.place < b.place && total(a) < total(b) && !champs.includes(b.id)) wrong.push(a.id + '<' + b.id);
    ok(!wrong.length, `no side rated under one it finished above in its league, but the champions (${wrong.join() || 'none'})`); }
  const tops = X.NATIONAL.filter(l => l !== X.SCOTLAND && l !== X.ENGLAND_TWO).flat();
  // re-pinned at the real order (the owner, 2026-11-09: "Pro leagues on top, then England 2, then Counties and Local clubs by their tables
  // (Farnham about 61 to 64)"): the top flights still in 14 to 17 (67 to 75), 17 only for a national champion; England 2 under every one
  // of them (was level with their foot), Scotland under England 2, and Local and Counties under England 2 (they were above it)
  const local = [...X.CLUBS, ...X.COUNTIES], e2 = X.ENGLAND_TWO.map(total), lo = l => Math.min(...l.map(total)), hi = l => Math.max(...l.map(total));
  ok(tops.every(t => total(t) >= 14 && total(t) <= 17) && X.SCOTLAND.every(t => total(t) >= 11 && total(t) < lo(tops)), `the top flights in 14 to 17 (67 to 75), Scotland's amateur clubs below every one of them (${lo(X.SCOTLAND)} to ${hi(X.SCOTLAND)})`);
  ok(X.ENGLAND_TWO.every(t => total(t) === (t.w > t.l ? 13 : 12)) && Math.max(...e2) < lo(tops) && Math.min(...e2) >= hi(X.SCOTLAND), `England 2: 64 with a winning record, 61 without (PR #14's own), under every top-flight side and none under Scotland's best`);
  ok(tops.filter(t => total(t) === 17).map(t => t.id).join() === 'NTH,TLS,DUB,HMN,WLG,SAI,KOB', 'only a national champion reaches 75 where there are figures (Northampton, Toulouse, Dublin); New Zealand and Japan, with none, keep main\'s');
  // Local from its table, PR #14's ladder a step up: Farnham 61 (the owner's 61 to 64), Quins (no figures) level with him, as main had them
  // re-pinned 16 Nov 2026 (1.9.3): Guildfordians (eighth) 5.75, 42, Counties 5 spread by its table (was 5, 40); only its abilities moved (tools/ratings.mjs, section 2b)
  ok(X.CLUBS.map(total).join() === (RR ? '11,6,8,6,8,11,8,5.75,9,6,7,10' : '12,7,9,7,9,12,9,6,10,7,8,11') && X.overallOf(X.CLUBS[0]) === (RR ? 58 : 61) && total(X.CLUBS[0]) === hi(X.CLUBS) && total(X.CLUBS[5]) === total(X.CLUBS[0]), `Local from its table: Farnham 61, the top of Local, Quins level with him (${X.CLUBS.map(t => t.id + ' ' + total(t)).join(', ')})`);
  ok(hi(local) <= Math.min(...e2) && hi(local) < lo(tops) && local.filter(t => total(t) === hi(local)).map(t => t.id).join() === 'FAR,QUI' && hi(local) === Math.min(...e2) - (RR ? 1 : 0), `no Local or Counties side above any England 2 side: Farnham and Quins ${RR ? 'a step under' : 'level with'} England 2's foot (61), every other one under them (${hi(local)} v ${Math.min(...e2)})`);
  // re-pinned 16 Nov 2026 (1.9.3, the owner's "Spread by Table"): with the rerating Counties 5 is 42, 41 and 40 by place (sums 5.75, 5.5 and 5:
  // PART_SUM), was 40 for all six; only their abilities moved (tools/ratings.mjs, section 2b)
  ok((RR ? X.COUNTIES.map(total).join() === '6,5.75,5.75,5.5,5.5,5,5' : X.COUNTIES.every(t => total(t) === (/Counties 3/.test(t.league) ? 7 : 6))) && Math.min(...all.map(total)) === (RR ? 5 : 6), `Counties: Counties 3 at ${RR ? 43 : 46}, Counties 5 at ${RR ? '42 to 40 by its table' : 43}, the foot of the ladder, and nothing under it (${X.COUNTIES.map(t => t.id + ' ' + total(t)).join(', ')})`);
  ok(avg(X.SCOTLAND) < avg(others) && X.SCOTLAND.every(t => total(t) <= 5 + X.BUDGET) && X.SCOTLAND.every((t, i) => i === 0 || total(t) <= total(X.SCOTLAND[i - 1])) && total(X.SCOTLAND[0]) > total(X.SCOTLAND[9]), `Scotland's amateur sides rate a little below the professional leagues (${avg(X.SCOTLAND).toFixed(1)} v ${avg(others).toFixed(1)}), the table's leaders highest`);
  ok(X.AUSTRALIA.map(t => t.id).join() === 'SYD,BRI,CAN,PTH,MEL,ADL' && X.SOUTH_AFRICA.length === 7 && X.FRANCE.length === 14, 'Australia, South Africa and France as they were (append only: saved careers name their sides)');
  // the owner's trademark rule: a city or a region, never a club's registered name or nickname (Quins in Local is the one exception)
  const MARKS = /\b(leinster|munster|ulster|connacht|saracens|harlequins|tigers|saints|sharks|bears|chiefs|blues|crusaders|hurricanes|highlanders|steelers|wild knights|spears|sungoliath|verblitz|bluerevs|blue revs|eagles|warriors|ospreys|scarlets|dragons|benetton|zebre|falcons|red bulls|brumbies|waratahs|reds|force|rebels|stormers|bulls|lions|cheetahs|pumas|stade|racing|rugby|rfc|club|toyota|kubota|panasonic|suntory|kobelco|canon|yamaha|chieftains|hawks|watsonians?|heriots?|hutchesons|aloysians|gha|marr|accies|academicals?)\b/i;
  const pro = X.NATIONAL.flat();
  ok(pro.every(t => !MARKS.test(t.name)), `no professional side carries a club's name or nickname (${pro.filter(t => MARKS.test(t.name)).map(t => t.name).join(', ') || 'none'})`);
  const codes = X.ALL_TEAMS.map(t => t.id);   // the career's invented counties went with its stages (club seasons, 2026-11-08): every side it plays is on a list
  ok(new Set(codes).size === codes.length && codes.every(c => /^[A-Z]{3}$/.test(c)), 'every code is three letters and unique across every list and every nation');
  ok(['NZL', 'RSA', 'AUS', 'ARG', 'FIJ', 'JPN', 'CDN', 'USA'].every(id => !clubs.some(t => t.id === id)) && !X.NATIONS.slice(6).some(t => t.home) && X.AUSTRALIA.some(t => t.id === 'CAN' && t.name === 'Canberra'), 'the new nations\' codes clash with no club (Canada is CDN: CAN stays Canberra\'s), and none is a home nation');
  ok(pro.every(t => total(t) <= 5 + X.BUDGET) && X.NATIONS.every(t => R.every(k => t[k] >= 1 && t[k] <= 5)), `no league side is stronger than a team you can make (top ${Math.max(...pro.map(total))})`);
  ok(X.NATIONS.slice(6).every(t => /^#[0-9a-f]{6}$/i.test(t.alt) && /^#[0-9a-f]{6}$/i.test(t.altTrim)), 'each new nation has a change kit, as the six do');

  // the hierarchy on screen: the side-by-side team screen's ladder (re-pinned 2026-11-11, the owner: "a side-by-side picker in the style
  // of EA FC's kick-off screen"; Up and Down one ladder of groups, Northern Hemisphere | Southern Hemisphere | My Clubs; tools/picker.mjs checks it whole)
  const PK = T.picker, pv = n => PK.view(n), at = (n, key) => { PK.group(n, pv(n).ladder.findIndex(g => g.key === key) - pv(n).gi); return pv(n); };
  const grp = (n, key) => pv(n).ladder.find(g => g.key === key), ids = l => l.map(t => t.id).join();
  X.setChamp(null); s.pick = [null, null]; D.openTeams('quick');
  ok(X.teamPool() === 'sur' && pv(0).group.key === 'sur' && pv(0).team.id === 'FAR' && PK.where(pv(0).group) === 'Northern Hemisphere · England' && grp(0, 'mine.league').teams.every(t => t.act), 'Quick Match opens Your Team on Local · Surrey (Northern Hemisphere · England: LOCAL leaves the county to the group\'s button); no My League side without an import');
  { const g = grp(0, 'sur').teams, lv = T.local.pickLevel;   // LOCAL: every Surrey club bar Aldershot (shown under Hampshire), in its pyramid's order, My Team's Farnham first
    ok(g.length === SUR.length - 1 && SUR.filter(t => t.id !== 'ALD').every(t => g.includes(t)) && g[0].id === 'FAR' && g.slice(1).every((t, i) => i === 0 || lv(t) > lv(g[i]) || (lv(t) === lv(g[i]) && (t.place || 0) >= (g[i].place || 0))), `Surrey lists every Surrey club, in their pyramid's order, Farnham first as My Team (${ids(g.slice(0, 8))}...)`); }
  PK.group(0, -1); PK.group(0, -1);
  ok(pv(0).group.key === 'eng' && pv(0).group.name === 'Premiership' && ids(pv(0).group.teams) === ids(X.ENGLAND) && !pv(0).group.teams.some(t => t.id === 'FAR'), 'up from Surrey: England\'s Championship, then its Premiership, its own sides');
  at(0, 'jpn');
  ok(pv(0).group.name === 'Clubs' && ids(pv(0).group.teams) === ids(X.JAPAN) && PK.where(pv(0).group) === 'Northern Hemisphere · Japan', 'a list shows its own sides (Japan\'s clubs, in the Northern Hemisphere)');
  at(0, 'sco');
  ok(pv(0).group.name === 'Premiership' && ids(pv(0).group.teams) === ids(X.SCOTLAND) && ids(grp(0, 'cel.sco').teams) === 'EDI,GLA' && grp(0, 'cel.sco').name === 'URC', 'Scotland\'s Premiership shows its clubs; the pro sides stay in the URC, Scotland\'s two (Edinburgh, Glasgow)');
  const nats = cat => pv(0).ladder.filter(g => g.key.startsWith('nat.')).map(g => g.teams[0]), byTable = (l, cat) => { const o = X.natPlays(cat).map(t => t.id);   // the twelve, then Tonga and Samoa (NAT_MORE)
    return l.every((t, i) => i === 0 || o.indexOf(t.id) > o.indexOf(l[i - 1].id) || PK.HEMI[t.id] !== PK.HEMI[l[i - 1].id]); };
  at(0, 'nat.eng');
  ok(nats('men').length === (MORE_ON ? 14 : 12) && X.natList('men').every(t => nats('men').includes(t)) && byTable(nats('men'), 'men') && !nats('men').some(t => ['CDN', 'USA'].includes(t.id)) && nats('men').slice(12).map(t => t.id).join() === (MORE_ON ? 'TGA,SAM' : '') && /My Team/.test($('t-side0').innerHTML), 'International: the men\'s twelve, each its own National group, in table order, the Northern Hemisphere then the Southern (Your Team\'s England marked My Team)' + (MORE_ON ? '; Tonga and Samoa last in the Southern (NAT_MORE)' : ''));
  at(0, 'nat.rsa');
  ok(X.poolTeams('int') === X.natList('men') && /aria-label="Overall 93">93</.test($('t-side0').innerHTML), 'Men: the nations are natList(\'men\'), South Africa at 93');
  X.catPick('women');
  ok(nats('women').length === 12 && X.natList('women').every(t => nats('women').includes(t)) && byTable(nats('women'), 'women') && !pv(0).ladder.some(g => g.key === 'nat.arg' || g.key === 'nat.jpn') && at(0, 'nat.cdn') && />Canada</.test($('t-side0').innerHTML) && !/ Women</.test($('t-side0').innerHTML), 'Women: the women\'s twelve in table order, Canada and the USA in, each by the nation\'s name as the clubs are');
  X.catPick('minis');
  ok(nats('minis').length === (MORE_ON ? 14 : 12) && nats('minis').every((t, i) => t.id === nats('men')[i] ? true : X.natList('minis').includes(t) || X.natMore('minis').includes(t)) && nats('minis').map(t => t.id).join() === nats('men').map(t => t.id).join() && !pv(0).ladder.some(g => g.key === 'nat.cdn'), 'Minis: the men\'s twelve' + (MORE_ON ? ', then Tonga and Samoa' : ''));
  X.catPick('men');
  at(0, 'jpn'); PK.step(0, 2); const still = pv(0).team; D.renderTeams();
  ok(pv(0).team === still && pv(0).group.key === 'jpn', 'a side keeps its group and its team when the screen is drawn again');
  at(0, 'nat.arg'); PK.step(0, 1);
  ok(pv(0).group.key === 'nat.arg' && pv(0).i === 0 && /data-act="prev" disabled><svg class="pk-ico l" [^>]*><path [^>]*\/><\/svg>Previous</.test($('t-side0').innerHTML) && /data-act="next" disabled>Next<svg class="pk-ico r" /.test($('t-side0').innerHTML) && /<span class="pk-chev prev off" data-act="cprev" aria-hidden="true">/.test($('t-side0').innerHTML) && /<span class="pk-chev next off" data-act="cnext" aria-hidden="true">/.test($('t-side0').innerHTML), 'and Left and Right stay put on a group of one (Argentina), Previous and Next off, with their chevrons, and the card\'s chevrons not shown (1.8.1)');
  { const lk = pv(0).ladder.filter(g => g.local).map(g => g.key);
    ok(lk.join() === ['sur', ...COUNTY_LISTS.map(l => l.key)].join() && !grp(0, 'cty') && X.COUNTIES.every(t => grp(0, 'sur').teams.includes(t)), `Local is Surrey, then every other county A to Z; Counties is off the ladder, its sides Surrey's (${lk.slice(0, 6).join()}...)`); }
  D.openTeams('champ', 'nope'); ok(X.poolKey('nope') === 'int' && X.teamPool() === 'sur' && pv(0).group.name === 'Surrey', 'a list that does not exist is International to a save, and the team screen\'s Championship opens on Surrey');
  // a championship from every list: your side and five from it
  for (const l of L) {
    D.openTeams('champ', l.key);
    D.pickTeam(l.teams[1]);
    const c = X.champ();
    const from = l.key === 'cty' ? SUR : l.teams;   // a Counties championship (a saved key) is Surrey's (LOCAL)
    ok(c.teams.length === 6 && c.teams[0].id === l.teams[1].id && c.teams.slice(1).every(t => from.some(o => o.id === t.id) && t.id !== l.teams[1].id), `a championship from ${l.name} is your side and five from ${l.key === 'cty' ? 'Surrey' : l.name}`);
    X.setChamp(null);
  }
  // International through the team screen: a nation plays the rest of its six in its category's twelve, by who is in it, as Career's
  // International stage does, so the Six Nations (and its Triple Crown) is what England, France, Ireland, Italy, Scotland and Wales get
  // every time. Re-pinned at the official tables: natList for each category, not NATIONS in sixes.
  const sixOf = l => l.map(t => t.id).sort().join(), SIX = 'ENG,FRA,IRE,ITA,SCO,WAL', REST = { men:'ARG,AUS,FIJ,JPN,NZL,RSA', women:'AUS,CDN,FIJ,NZL,RSA,USA', minis:'ARG,AUS,FIJ,JPN,NZL,RSA' };
  ok(sixOf(X.NATIONS.filter(t => t.home || ['FRA', 'ITA'].includes(t.id))) === SIX && ['men', 'women'].every(c => X.SIX_NATIONS.every(id => X.natList(c).some(t => t.id === id))), 'the Six Nations are in both categories\' twelve');
  for (const cat of ['men', 'women', 'minis']) {
    const l = X.natList(cat);
    for (const n of l) {
      X.catPick(cat); D.openTeams('champ', 'int'); D.pickTeam(n);
      const c = X.champ(), got = sixOf(c.teams), want = X.SIX_NATIONS.includes(n.id) ? SIX : REST[cat];
      const rated = c.teams.every(t => { const o = l.find(x => x.id === t.id); return o && R.every(k => t[k] === o[k]) && t.name === o.name && (cat === 'men' ? !('cat' in t) : t.cat === cat); });
      ok(c.teams[c.user].id === n.id && got === want && rated && sixOf(X.natGroup(n.id, cat)) === want, `${cat}: a championship as ${n.name} from International is its own six, at its list's ratings (${got})`);
      X.setChamp(null);
    }
  }
  ok(X.natGroup('NZL', 'women').map(t => t.id).join() === 'NZL,CDN,USA,AUS,RSA,FIJ' && X.natGroup('ENG', 'men').map(t => t.id).join() === 'IRE,FRA,ENG,SCO,WAL,ITA', 'a group keeps its table\'s order');
  // Tonga and Samoa (NAT_MORE): each plays its own Pacific six, New Zealand, Australia, Fiji, Japan and the other, in table order; neither is in any
  // nation of the twelve's six (each as above); none on Women; Samoa taken out alone, Tonga's six makes up its fifth from the other six (Argentina)
  if (MORE_ON) {
    for (const cat of ['men', 'minis']) for (const id of ['TGA', 'SAM']) {
      const n = X.natPlays(cat).find(t => t.id === id);
      X.catPick(cat); D.openTeams('champ', 'int'); D.pickTeam(n);
      const c = X.champ(), got = sixOf(c.teams), want = 'AUS,FIJ,JPN,NZL,SAM,TGA';
      ok(n && c.teams[c.user].id === id && got === want && X.natGroup(id, cat).map(t => t.id).join() === 'NZL,AUS,FIJ,JPN,TGA,SAM' && c.teams.every(t => t.name === (X.natPlays(cat).find(o => o.id === t.id) || {}).name), `${cat}: a championship as ${n && n.name} from International is its Pacific six (${got})`);
      X.setChamp(null);
    }
    ok(['men', 'women', 'minis'].every(cat => X.natList(cat).every(n => !X.natGroup(n.id, cat).some(t => t.more))), 'no nation of the twelve has Tonga or Samoa in its six');
    ok(!X.natMore('women').length && !X.natGroup('TGA', 'women').length && X.catTeam(base('TGA'), 'women') === null && X.catTeam(base('TGA'), 'men') === base('TGA') && X.catTeam(base('SAM'), 'minis').name === 'Samoa Minis', 'Tonga and Samoa: men\'s and Minis only, Tonga itself on Men, Samoa Minis on Minis');
    const { spawnSync } = await import('node:child_process');
    const code = `const { T } = await import(${JSON.stringify(new URL('./harness.mjs', import.meta.url).href)}); const X = T.teams; console.log(X.NATIONS.map(t => t.id).join() + ' ' + X.natGroup('TGA', 'men').map(t => t.id).join() + ' ' + T.lang.UNIONS.map(u => u.id).filter(u => u === 'TGA' || u === 'SAM').join());`;
    const one = (spawnSync(process.execPath, ['--input-type=module', '-e', code], { env:{ ...process.env, NAT_MORE:'{"drop":["SAM"]}' }, encoding:'utf8' }).stdout || '').trim().split('\n').pop();
    ok(one === 'ENG,FRA,IRE,ITA,SCO,WAL,NZL,RSA,AUS,ARG,FIJ,JPN,CDN,USA,TGA NZL,AUS,ARG,FIJ,JPN,TGA TGA', `NAT_MORE drop Samoa: Tonga alone, its six made up with Argentina, Samoa's union gone too (${one})`);
  }
  for (const cat of ['men', 'women']) {
    X.catPick(cat); D.openTeams('champ', 'int'); D.pickTeam(X.natList(cat).find(t => t.id === 'ENG'));
    const c = playOut(), hon = X.honours(c, X.standings(c)).filter(h => h[1] === c.user).map(h => h[0]);
    ok(c.teams.filter(t => t.home).length === 4 && hon.includes('Triple Crown'), `${cat}: England picked on the team screen can win the Triple Crown (${hon.join(', ')})`);
    X.setChamp(null);
    const mine = X.cleanTeam({ name: 'Badgers', pace: 5, power: 5 }, 0);
    X.catPick(cat); D.openTeams('champ', 'int'); D.pickTeam(mine);
    const m = X.champ(), l = X.natList(cat);
    ok(m.teams[m.user].name === (cat === 'men' ? 'Badgers' : 'Badgers Women') && m.teams.length === 6 && m.teams.filter((t, i) => i !== m.user).every(t => l.some(n => n.id === t.id && n.name === t.name && R.every(k => n[k] === t[k]))), `${cat}: a team you made, on International, plays five of the category's twelve`);
    X.setChamp(null);
  }
  X.catPick('men'); D.openTeams('champ', 'int'); D.pickTeam(X.NATIONS[12]);
  ok(X.champ() == null, 'Canada handed to the team screen on Men starts nothing: the men\'s list has no Canada');
  // a pick follows the category: Quick Match and Two Player (re-pinned for the side-by-side screen: a side set to a nation follows it to
  // the category's own side, still set; one the category has not got is no longer set, and is the side to pick again)
  // re-pinned for build 11's Quick Match (Choose teams, its one title, and Kick off on the primary): the side to pick next is the state's
  // on, where the title used to say Pick Opponent or Pick Your Team
  s.pick = [null, null]; D.openTeams('quick'); X.catPick('women'); at(0, 'nat.cdn'); PK.set(0);
  ok(pv(0).team === X.natList('women')[2] && PK.state().sides[0].set && PK.state().on === 1 && $('t-title').textContent === 'Choose teams', 'Quick Match on Women: Canada Women is Your Team, the Opponent next');
  X.catPick('minis');
  ok(!PK.state().sides[0].set && pv(0).team.id !== 'CDN' && PK.state().on === 0 && $('t-title').textContent === 'Choose teams', 'Minis has no Canada: the pick is undone, and Your Team is the side to pick again');
  at(0, 'nat.eng'); PK.set(0); X.catPick('women');
  ok(pv(0).team === X.natList('women')[0] && PK.state().sides[0].set && PK.primary() !== 'Pick England', 'England Minis picked, then Women: England Women, still set');
  at(1, 'nat.nzl'); PK.set(1); PK.go();
  ok(T.M.nat[0] === X.natList('women')[0] && T.M.nat[1] === X.natList('women')[1] && T.M.nat[0].pace === 4 && T.M.nat[0].stamina === 5, 'England Women v New Zealand Women: the women\'s sides, at the women\'s ratings');
  D.exitMatch();
  s.pick = [null, null]; D.openJoin(); D.openTeams('two'); X.catPick('women'); at(0, 'nat.usa'); PK.set(0);
  ok(PK.state().sides[0].set && pv(0).team === X.natList('women')[5] && PK.who(0) === 'Player 1' && PK.state().on === 1, 'Two Player on Women: Player 1 is the USA, and Player 2 is next');
  X.catPick('men');
  ok(!PK.state().sides[0].set && PK.state().on === 0 && pv(0).team.id !== 'USA', 'Men has no USA: Player 1 picks again');
  at(0, 'nat.eng'); X.catPick('women'); PK.set(0); X.catPick('men');
  ok(pv(0).team === X.NATIONS[0] && PK.state().sides[0].set && /<span class="tname">England<\/span>/.test($('t-side0').innerHTML), 'England Women, then Men: England');
  D.setTwo(false); X.catPick('men'); D.goHome();
  // old saves: each index the team screen used to save goes to where it was
  const want = ['int', 'sur', 'fra', 'aus', 'rsa', 'my'];
  ok(X.POOL_OLD.join() === want.join() && !X.POOL_OLD.includes('sco'), 'the old lists were International, Local, France, Australia, South Africa, My League: nothing old lands on Scotland');
  for (let i = 0; i < want.length; i++) { X.restore({ settings: { pool: i } }); ok(s.pool === want[i], `an old saved pool ${i} is ${want[i]}`); }
  for (const k of [...L.map(l => l.key), 'my']) { X.restore({ settings: { pool: k } }); ok(s.pool === (k === 'cty' ? 'sur' : k), k === 'cty' ? 'a saved cty loads as Surrey (LOCAL: Counties\' sides are Surrey\'s)' : `a saved ${k} loads as it is`); }
  for (const bad of [-1, 6, 1.5, 'x', null, {}, true]) { X.restore({ settings: { pool: bad } }); ok(s.pool === 'int', `a bad pool (${JSON.stringify(bad)}) is International, as before`); }
  X.restore({ settings: { pool: 5 } });
  ok(X.teamPool() === 'sur', 'an old My League with no league saved shows Surrey');
  ok(X.poolKey(2) === 'fra' && X.poolKey('cel') === 'cel', 'poolKey maps an old index and keeps a key');
  {   // a championship saved before the official tables keeps its sides as they were saved: England Women at the old men's 22, Argentina Women
    const was = { ENG:[4, 5, 4, 5, 4], FRA:[5, 5, 4, 4, 5], ARG:[4, 5, 4, 3, 4], JPN:[5, 3, 4, 3, 4], WAL:[4, 4, 3, 4, 4], ITA:[4, 4, 4, 3, 4] };
    X.newChamp(...(() => { const six = Object.entries(was).map(([id, r]) => { const t = { ...X.catSide(base(id), 'women') }; R.forEach((k, i) => { t[k] = r[i]; }); return t; }); return [six[0], six.slice(1)]; })());
    const saved = JSON.parse(JSON.stringify(X.champ()));
    X.setChamp(null); X.restore({ settings: { cat: 'women', pool: 'int' }, champ: saved });
    const c = X.champ();
    const same = (a, b) => a.id === b.id && a.name === b.name && a.cat === b.cat && a.kit === b.kit && R.every(k => a[k] === b[k]);
    ok(c && c.teams.length === 6 && c.teams.every((t, i) => same(t, saved.teams[i])) && c.teams[0].name === 'England Women' && total(c.teams[0]) === 22 && c.teams.some(t => t.name === 'Argentina Women'), 'a saved championship keeps its teams: no re-rating, Argentina Women still in it');
    X.setChamp(null); X.restore({ settings: { pool: 'int', cat: 'men' } });
  }
  const kept = globalThis.localStorage, mem = {};
  globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  D.openTeams('champ', 'nzl'); X.catPick('women');
  const w = JSON.parse(mem['tryline.v1']).settings;
  ok(w.pool === 'nzl' && w.cat === 'women', 'the save keeps the list\'s key and the category');
  globalThis.localStorage = kept;
  X.catPick('men');
}

// 11. Men | Women | Minis: the name and the cat, nothing else
{
  const D = T.debug, s = D.settings(), $ = id => document.getElementById(id);
  const R = ['pace', 'power', 'handling', 'kicking', 'stamina'], far = X.CLUBS[0], has = X.CLUBS[1];
  ok(X.TEAM_CATS.map(c => c.name).join() === 'Men,Women,Minis' && s.cat === 'men', 'Men | Women | Minis, on Men');
  ok(X.catSide(far, 'men') === far && X.catOf(far) === 'men', 'Men is the team as it was, and a team with no category is men\'s');
  const fw = X.catSide(far, 'women'), em = X.catSide(X.NATIONS[0], 'minis');
  ok(fw.name === 'Farnham Women' && fw.cat === 'women' && fw.id === 'FAR' && fw.kit === far.kit && R.every(k => fw[k] === far[k]) && far.name === 'Farnham' && !('cat' in far), 'Women: the name and the cat; the code, kit and ratings unchanged, the list\'s own side untouched');
  ok(em.name === 'England Minis' && em.cat === 'minis' && em.home === true && em.alt === X.NATIONS[0].alt, 'Minis: England Minis, still a home nation in its change kit');
  ok(X.catSide({ name: 'Farnham Minis', id: 'FAN' }, 'minis').name === 'Farnham Minis' && X.catSide({ name: 'Farnham Minis', id: 'FAN' }, 'women').name === 'Farnham Minis Women', 'a name already ending in its word is not doubled');
  // Quick Match
  const P11 = T.picker;   // the side-by-side team screen (2026-11-11): the primary names the side as it plays, the cards keep the club's name
  s.pick = [null, null]; D.openTeams('quick'); D.pickTeam(far); X.catPick('women');
  // re-pinned for the county clubs (LOCAL): the Opponent opens on Farnham's league's first rival in Surrey's order, Old Alleynians (4th), not Wimbledon (9th)
  // re-pinned for build 11's Quick Match: its primary is Kick off once both sides are teams (offered or set), and the side as it will play is
  // what the primary would name (pickPrimary), as 2 Players' still does on the screen (below)
  ok(s.cat === 'women' && P11.state().sides[0].set && P11.view(0).team === far && $('t-go').textContent === 'Kick off' && P11.primary() === 'Pick Old Alleynians Women', `the primary names the side for the category (${$('t-go').textContent}; ${P11.primary()})`);
  ok($('t-side1').innerHTML.includes('>Old Alleynians<') && !$('t-side1').innerHTML.includes('Old Alleynians Women') && $('t-side0').innerHTML.includes('>Farnham<'), 'the cards keep the club\'s name');
  D.pickTeam(has); P11.go();
  ok(T.M.nat[0].name === 'Farnham Women' && T.M.nat[1].name === 'Haslemere Women' && T.M.nat.every(n => n.cat === 'women') && T.M.nat[0].id === 'FAR' && T.M.nat[1].id === 'HAS', 'a women\'s Quick Match: both sides named for it and carrying cat, the scoreboard codes unchanged');
  ok(R.every(k => T.M.nat[0][k] === far[k] && T.M.nat[1][k] === has[k]) && T.M.kit[0].fill === far.kit, 'ratings and kits as the men\'s');
  D.exitMatch();
  s.pick = [null, null]; D.openJoin(); D.openTeams('two'); D.pickTeam(far); X.catPick('women');   // 2 Players' primary still names the side to pick, as Quick Match's did before build 11
  ok($('t-go').textContent === 'Pick ' + P11.view(1).team.name + ' Women' && !$('t-side1').innerHTML.includes(P11.view(1).team.name + ' Women') && $('t-side0').innerHTML.includes('>Farnham<'), `2 Players: the primary names the side for the category, the cards the club (${$('t-go').textContent})`);
  D.setTwo(false); X.catPick('women'); D.goHome();
  // a championship keeps the category it was started with
  X.catPick('minis'); D.openTeams('champ', 'int');
  D.pickTeam(X.NATIONS[2]);
  let c = X.champ();
  ok(c.teams.every(t => t.cat === 'minis' && / Minis$/.test(t.name)) && c.teams[0].name === 'Ireland Minis', `a minis championship names all six (${c.teams.map(t => t.name).join(', ')})`);
  D.renderHub();
  ok($('hub-eyebrow').textContent === 'Championship · Ireland Minis' && $('hub-table').innerHTML.includes('Ireland Minis'), 'the hub shows the names');
  X.catPick('men');
  const saved = JSON.parse(JSON.stringify(X.champ()));
  X.setChamp(null); X.restore({ champ: saved });
  c = X.champ();
  ok(c.teams.every(t => t.cat === 'minis' && / Minis$/.test(t.name)), 'a reload keeps them, whatever the team screen says now');
  const pair = c.fixtures[0].find(p => p.includes(c.user)), opp = pair[0] === c.user ? pair[1] : pair[0];
  D.startMatch(c.teams[c.user], c.teams[opp], true);
  ok(T.M.nat[0].cat === 'minis' && T.M.nat[0].name === 'Ireland Minis' && T.M.nat[0].id === 'IRE', 'and its matches are minis matches');
  D.exitMatch();
  X.restore({ champ: { ...saved, teams: saved.teams.map(t => ({ ...t, cat: 'bogus' })) } });
  ok(X.champ().teams.every(t => !('cat' in t)), 'an unknown category in a saved side is dropped: men\'s');
  X.setChamp(null);
  // Play as Farnham names the side it starts
  D.openTeams('champ'); X.catPick('women');
  ok(!$('t-go').hidden && $('t-go').textContent === 'Play as Farnham Women', `Play as names the category (${$('t-go').textContent})`);
  $('t-go').click();
  ok(X.champ() && X.champ().teams[X.champ().user].name === 'Farnham Women', 'and starts the side it names');
  X.setChamp(null); X.catPick('men'); D.openTeams('champ');
  ok($('t-go').textContent === 'Play as Farnham', 'on Men it is Farnham, as before');
  // Two Player
  s.pick = [null, null]; D.openJoin(); D.openTeams('two'); X.catPick('women');
  D.pickTeam(X.NATIONS[0]); D.pickTeam(X.NATIONS[1]); P11.go();
  ok(T.M.two && T.M.nat[0].name === 'England Women' && T.M.nat[1].name === 'France Women' && T.M.nat.every(n => n.cat === 'women'), 'Two Player plays the category too');
  D.setTwo(false); D.exitMatch(); X.catPick('men');
  s.pick = [null, null]; D.openJoin(); D.openTeams('two'); D.pickTeam(X.NATIONS[0]); D.pickTeam(X.NATIONS[1]); P11.go();
  ok(T.M.nat[0] === X.NATIONS[0] && T.M.nat[1] === X.NATIONS[1], 'on Men a match is given the very teams it always was');
  D.setTwo(false); D.exitMatch();
  const demoIds = new Set();   // the home screen's demo (exitMatch starts it): a men's match, so never Canada or the USA
  for (let i = 0; i < 400; i++) { D.exitMatch(); demoIds.add(T.M.nat[0].id); demoIds.add(T.M.nat[1].id); }
  ok(T.M.demo && !demoIds.has('CDN') && !demoIds.has('USA') && X.natList('men').some(t => demoIds.has(t.id)) && X.CLUBS.some(t => demoIds.has(t.id)), `the demo is a men's match: nations and clubs, never Canada or the USA (${demoIds.size} sides in 400 demos)`);
  // a profile that decides the category (an age group and a player made, src/profile.js) plays it with no switch on the screen: the names and
  // the cat as the switch would give them; 2 Players keeps its switch, and its category
  const F11 = T.profile;
  F11.set({ age:'adult', gender:'female', look:null }); s.cat = 'men'; X.setChamp(null); D.openTeams('champ');
  ok($('t-cat').hidden && s.cat === 'women' && $('t-go').textContent === 'Play as Farnham Women', `a profile of Adult and Female: Championship with no Men | Women | Minis, Play as Farnham Women (${$('t-go').textContent})`);
  $('t-go').click(); ok(X.champ() && X.champ().teams[X.champ().user].name === 'Farnham Women' && X.champ().teams.every(t => t.cat === 'women'), 'and the women\'s championship it names'); X.setChamp(null);
  F11.set({ age:'mini', gender:'male', look:null }); s.pick = [null, null]; D.openTeams('quick'); D.pickTeam(far); D.pickTeam(has); P11.go();
  ok(T.M.nat[0].name === 'Farnham Minis' && T.M.nat.every(n => n.cat === 'minis'), 'a Mini: a minis Quick Match, whatever the switch said before'); D.exitMatch();
  s.pick = [null, null]; D.openJoin(); D.openTeams('two'); X.catPick('women');
  ok(!$('t-cat').hidden && s.cat === 'women', '2 Players with the same profile: the switch there, and Women picked on it');
  D.pickTeam(X.NATIONS[0]); D.pickTeam(X.NATIONS[1]); P11.go();
  ok(T.M.two && T.M.nat.every(n => n.cat === 'women'), 'and played'); D.setTwo(false); D.exitMatch();
  F11.set({ age:null, gender:null, look:null }); X.catPick('men'); D.goHome();
  // the screen: labels, controls and no arrows
  const html = readGameSource(), menus = fs.readFileSync(new URL('../src/ui-menus.js', import.meta.url), 'utf8');
  // re-pinned for the side-by-side screen (2026-11-11): Men | Women | Minis beside the title, the two sides with the V between, the one primary
  // and Back; the ladder in its own sheet, behind each side's group button
  // and, since the profile (2026-11-11), the first launch's Back and Skip either side, hidden in every mode but its Club step (src/profile.js);
  // and since the Filter (2026-11-11), its search icon before Men | Women | Minis, and the Filter in the sheet's place, a labelled dialog;
  // and since build 11, Quick Match's Compare Stats between Back and the primary, a toggle (aria-pressed), hidden in every other mode
  ok(html.includes('<div class="pk-top"><button class="btn pk-sback" id="t-sback" data-back hidden>Back</button><div class="pk-name"><p class="eyebrow" id="t-eyebrow">Quick Match</p><h2 class="title" id="t-title">Pick Your Team</h2></div>\n      <button class="btn pk-find" id="t-find" aria-label="Filter Teams" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Filter</span></button><div class="seg cat" id="t-cat" aria-label="Men, Women or Minis"></div><button class="btn pk-skip" id="t-skip" hidden>Skip</button></div>') && html.includes('<div class="pk-side" id="t-side0" data-side="0" role="group"></div>\n      <div class="pk-v" id="t-v" aria-hidden="true">V</div>\n      <div class="pk-side" id="t-side1" data-side="1" role="group"></div>') && html.includes('<div class="pk-foot"><button class="btn" id="t-back" data-back>Back to Menu</button><button class="btn" id="compare" aria-pressed="false">Compare Stats</button><button class="btn primary" id="t-go"></button></div>') && html.includes('<div class="modal" id="m-filter" hidden role="dialog" aria-modal="true" aria-label="Your Team">') && !html.includes('m-ladder'), 'Men | Women | Minis beside the title, the search icon before it with its word, Filter (1.8.1), Your Team V the Opponent, one primary, Compare Stats and Back; the ladder in the Filter, a dialog');
  ok(!html.includes('data-key="pool"'), 'the old five-list control has gone');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  // re-pinned for the side-by-side screen: each side's Previous and Next in equal halves (the count between); taller, the primary on its own
  // row over Back; on a phone held sideways Back | the primary in equal halves, Back first in the order there too (pickFit), for Tab;
  // re-pinned for build 11's Quick Match (.simple): its foot is one row at every size, Back, Compare Stats and Kick off, as the page has them
  ok(X.TEAM_LISTS.filter(l => l.tier === 1 && !l.world).length === 9 && css.includes('.pk-step{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px}') && css.includes('.pk-foot{display:flex;flex-direction:column;gap:8px}') && /@media \(max-height:440px\)\{\s*\.pk-foot\{flex-direction:row\}\s*\.pk-foot \.btn\{flex:1 1 0;/.test(css) && menus.includes("if (pickMode!=='quick' && foot && foot.insertBefore && (back.nextElementSibling === go) !== short) foot.insertBefore(short ? back : go, short ? go : back);") && css.includes('#s-teams.simple .pk-foot{display:grid;grid-template-columns:1fr 1fr 1.45fr}'), 'Previous and Next in equal halves, the count between; the primary over Back, or on a phone held sideways Back | the primary in equal halves, in that order for Tab; Quick Match (build 11) Back, Compare Stats and Kick off on one row, in that order');
  const small = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'on', 'to', 'in', 'for', 'as', 'at', 'by']);
  // WORLD (21 Dec 2026): a world league's own name keeps its language's small words (División de Honor), and only a world league's
  const worldLeague = new Set(WORLD.flatMap(l => l.teams.map(t => t.league)).flatMap(n => [n, T.local.WORLD_DATA.shorts[n]]).filter(Boolean));
  const titled = t => t.split(' ').every((w, i) => (i && (small.has(w) || w === '&' || (worldLeague.has(t) && (w === 'de' || w === 'del')))) || /^[A-Z0-9]/.test(w));   // a number stands as it is (England 2); & joins as and does (Dorset & Wilts)
  const labels = [...X.TEAM_TIERS, ...X.TEAM_LISTS.map(l => l.name), ...X.TEAM_CATS.map(c => c.name), 'My League', ...new Set(T.picker.ladder('men', { nations:true, legends:true, clubs:true, mine:'all' }).map(g => g.name)), ...Object.values(T.picker.PICK_HEMI), ...Object.values(T.picker.PICK_HEMI_SHORT), 'Previous', 'Next', 'Favourite', 'Edit', 'Kick Off', 'Create Team', 'Add Your Team', 'Your Team', 'Opponent', 'Your Club', 'My Club', 'My Country', 'Your Nation', 'Host', 'Done', 'Back'];
  ok(labels.every(titled), `every label is Title Case (${labels.filter(l => !titled(l)).join(', ') || labels.length + ' labels'})`);
  ok(!/[←-↙⇐-⇙—]/.test(labels.join(' ') + menus.slice(menus.indexOf('/* ---------- The team screen: Your Team v Opponent'), menus.indexOf('function myPick'))), 'no arrow or em dash');
}

// 12. PR #14's data in main's tiers (2026-11-09, the owner: "main's tiers + PR #14's data"): its last-season club tables rate and order
//     the clubs, in the real order of the tiers (the owner, the same day: "Pro leagues on top, then England 2, then Counties and Local
//     clubs by their tables"), its England 2 and Counties are lists under National and Local, and its star display stands beside every
//     overall badge. A change to a rating has to change TABLE too.
{
  const R5 = T.ratings, D = T.debug, s = D.settings(), $ = id => document.getElementById(id), by = id => all.find(t => t.id === id);
  const K = ['pace', 'power', 'handling', 'kicking', 'stamina'], total = t => K.reduce((a, k) => a + t[k], 0), ab = t => K.map(k => t[k]).join('');
  const TABLE = {
    NTH:75, BTH:72, EXE:72, LEI:72, LNO:70, BRS:70, SAL:67, GLO:67, LWE:67, NCL:67,
    TLS:75, MPL:72, PAR:72, PAU:72, NAN:72, LRO:70, CLE:70, BOR:70, TLN:70, CAS:70, LYO:67, BAY:67, PGN:67, MTB:67,
    DUB:75, GLA:72, LIM:72, CDF:70, GAL:70, BEL:70, SWA:70, EDI:67, TRE:67, LLA:67, NPT:67, PRM:67,
    CPT:72, PRE:72, JHB:70, DUR:70, KIM:67, BLM:67, MBO:67,
    BRI:70, CAN:70, PTH:70, SYD:67, MEL:67, ADL:67, DUN:67,
    EAL:64, BED:64, COV:64, WOR:64, CHN:64, HPY:64, CWL:64, DON:64, NOT:61, AMP:61, CAL:61, RIC:61, CAM:61,
    AYR:61, CUR:61, GOL:61, MYR:61, KEL:61, GIF:58, HAW:58, MLR:58, ANN:58, SEL:58,
    FAR:61, QUI:61, WIM:58, IRO:55, GUI:52, COB:52, WEY:52, ORU:49, KIN:46, HAS:46, ALD:46, GDN:43,
    EFF:46, WAN:43, EGH:43, MER:43, MIT:43, FEL:43,
  };
  // the owner's rerating: the game's Local and Counties sides a step down (src/ratings.js, LOCAL_STEPPED)
  // re-pinned 16 Nov 2026 (1.9.3, the owner's "Spread by Table"): Counties 5 by last season's place, Wandsworth and Guildfordians 42, Egham and
  // Merton 41, Mitcham and Feltham 40, by part sums (PART_SUM, src/ratings.js); only their abilities moved (tools/ratings.mjs, section 2b)
  if (RR) Object.assign(TABLE, { FAR:58, QUI:58, WIM:55, IRO:52, GUI:49, COB:49, WEY:49, ORU:46, KIN:43, HAS:43, ALD:43, GDN:42, EFF:43, WAN:42, EGH:41, MER:41, MIT:40, FEL:40 });
  const sorted = o => JSON.stringify(Object.entries(o).sort());
  ok(sorted(R5.CLUB_RATED) === sorted(TABLE), 'the clubs\' table is the one pinned here');
  const wrong = Object.entries(TABLE).filter(([id, ov]) => !by(id) || X.overallOf(by(id)) !== ov).map(([id, ov]) => `${id} ${by(id) && X.overallOf(by(id))} not ${ov}`);
  ok(!wrong.length, `every side on it is at its overall (${wrong.join(', ') || Object.keys(TABLE).length + ' sides'})`);
  const WNEW = T.local.WORLD_NEW, own = all.filter(t => !NEW.has(t) && !WNEW.has(t));   // the county clubs (LOCAL) are rated by localRated, not this table: tools/local.mjs; the world's amateur leagues' (WORLD) too
  ok(own.filter(t => t.league).every(t => t.id in TABLE) && own.filter(t => t.league).length === Object.keys(TABLE).length - 14 && [...NEW, ...WNEW].every(t => !(t.id in TABLE) && t.league && T.local.LOCAL_RATED[t.id] === T.local.localRated(t) && T.local.localRated(t) != null), 'every side with a league line is rated from it (and with none: Melbourne, Adelaide and Dunedin by their place, Scotland\'s ten by their table\'s order, Quins level with Farnham); the county clubs and the world\'s amateur leagues\' by their own rule');
  const unrated = own.filter(t => !(t.id in TABLE)).map(t => t.id);
  ok(unrated.join() === [...X.NATIONS, ...X.NEW_ZEALAND, ...X.JAPAN].filter(t => t.id !== 'DUN').map(t => t.id).sort((a, b) => unrated.indexOf(a) - unrated.indexOf(b)).join() && unrated.length === (MORE_ON ? 16 : 14) + 5 + 7, `and only the nations, New Zealand and Japan keep the ratings written in their lists (${unrated.length})`);   // re-pinned at the real order: Scotland and Quins are on the table now
  ok(X.overallOf(by('BOR')) === 70 && Math.max(...all.filter(t => !X.isNation(t)).map(X.overallOf)) === 75 && Math.min(...X.NATIONS.map(X.overallOf)) === 78 && Math.min(...all.map(X.overallOf)) === (RR ? 40 : 43), 'the ladder: clubs ' + (RR ? 40 : 43) + ' to 75, every nation above (78 and up), and no Bordeaux at 90 (70, by its table)');
  { const tier = l => l.map(t => X.overallOf(t)), lists = { tops:X.NATIONAL.filter(l => l !== X.SCOTLAND && l !== X.ENGLAND_TWO).flat(), e2:X.ENGLAND_TWO, sco:X.SCOTLAND, local:[...X.CLUBS, ...X.COUNTIES] }, r = {};
    for (const [k, l] of Object.entries(lists)) r[k] = [Math.min(...tier(l)), Math.max(...tier(l))];
    ok(JSON.stringify(r) === (RR ? '{"tops":[67,75],"e2":[61,64],"sco":[58,61],"local":[40,58]}' : '{"tops":[67,75],"e2":[61,64],"sco":[58,61],"local":[43,61]}') && Math.min(...X.NATIONS.map(X.overallOf)) > r.tops[1] && r.tops[0] > r.e2[1] && r.e2[0] >= r.local[1] && r.e2[0] >= r.sco[1], `the real order, each tier's range: nations 78 and up, top flights 67 to 75, England 2 61 to 64, Scotland 58 to 61, Local and Counties 43 to 61 (${JSON.stringify(r)})`); }
  // the proof behind every data-driven re-pin: CLUB_RATED=off rates no club from its table, so every list is main's as written
  { const { spawnSync } = await import('node:child_process');
    const code = `const { T } = await import(${JSON.stringify(new URL('./harness.mjs', import.meta.url).href)}); console.log(JSON.stringify(Object.fromEntries(T.teams.ALL_TEAMS.map(t => [t.id, ${JSON.stringify(K)}.map(k => t[k]).join('')]))));`;
    const out = spawnSync(process.execPath, ['--input-type=module', '-e', code], { env:{ ...process.env, CLUB_RATED:'off' }, encoding:'utf8' });
    const off = JSON.parse(out.stdout.trim().split('\n').pop() || '{}'), sum = v => [...v].reduce((a, c) => a + +c, 0);
    ok(X.CLUBS.map(t => sum(off[t.id])).join() === '17,14,16,16,16,17,15,13,15,15,14,17' && X.ENGLAND.map(t => sum(off[t.id])).join() === '17,15,16,14,16,14,17,15,15,14' && X.SCOTLAND.map(t => sum(off[t.id])).join() === '13,13,13,13,13,12,12,12,12,12', `CLUB_RATED=off gives main's ratings exactly, Local's, England's and Scotland's as main pinned them (${X.CLUBS.map(t => sum(off[t.id]))})`);
    // and CLUB_RATED=band gives the teams builder's table exactly (main's band, 61 to 75): the proof behind every re-pin the real order moved
    const outB = spawnSync(process.execPath, ['--input-type=module', '-e', code], { env:{ ...process.env, CLUB_RATED:'band' }, encoding:'utf8' });
    const band = JSON.parse(outB.stdout.trim().split('\n').pop() || '{}'), ovB = id => X.overallOf(Object.fromEntries(K.map((k, i) => [k, +band[id][i]])));
    ok(X.CLUBS.map(t => sum(band[t.id])).join() === '17,13,15,13,15,17,15,12,16,13,14,16' && X.ENGLAND_TWO.map(t => ovB(t.id)).join() === '67,67,67,67,67,67,67,67,64,64,64,64,64' && X.SCOTLAND.map(t => sum(band[t.id])).join() === '13,13,13,13,13,12,12,12,12,12' && X.COUNTIES.map(t => ovB(t.id)).join() === '64,61,61,61,61,61,61' && X.ENGLAND.every(t => band[t.id] === ab(t)), `CLUB_RATED=band gives the band's table exactly: Farnham 75, England 2 67 and 64, Scotland and Quins as written, the top flights as now (${X.CLUBS.map(t => sum(band[t.id]))})`);
    const fromFlavour = all.filter(t => t.id in TABLE).filter(t => ab(R5.abilitiesFor(Object.fromEntries(K.map((k, i) => [k, +off[t.id][i]])), R5.sumOfRated(TABLE[t.id]))) !== ab(t)).map(t => t.id);   // its table's sum: the whole one, or Counties 5's part sum for 41 and 42 (1.9.3)
    const fromLocal = [...NEW, ...WNEW].filter(t => ab(R5.abilitiesFor(Object.fromEntries(K.map((k, i) => [k, +off[t.id][i]])), R5.sumOfOverall(T.local.LOCAL_RATED[t.id]))) !== ab(t)).map(t => t.id);   // CLUB_RATED=off clears the county clubs' ratings too
    ok(!fromFlavour.length && !fromLocal.length && own.filter(t => !(t.id in TABLE)).every(t => off[t.id] === ab(t)), `each rated side is abilitiesFor its list's own abilities (how it plays) at its table's sum, every other side exactly as written (${[...fromFlavour, ...fromLocal].join() || 'all'})`);
  }
  // the league lines: real figures, PR #14's, read from the list and never saved
  const line = t => [t.league, t.place, t.w, t.d, t.l, t.pf, t.pa].join();
  ok(line(by('FAR')) === 'Regional 1 South Central,7,10,0,12,640,646' && line(by('NTH')) === 'English Premiership,1,14,1,3,693,536' && line(by('TLS')) === 'Top 14,1,18,0,8,981,617' && line(by('DUB')) === 'United Rugby Championship,2,12,0,6,515,370', `Farnham, Northampton, Toulouse and Dublin (${line(by('FAR'))})`);
  ok(line(by('BTH')) === 'English Premiership,2,13,0,5,646,424' && line(by('LNO')) === 'English Premiership,5,10,0,8,628,449' && line(by('LWE')) === 'English Premiership,9,6,0,12,448,589' && line(by('NCL')) === 'English Premiership,10,2,0,16,325,860' && line(by('PRM')) === 'United Rugby Championship,16,2,0,16,312,587', 'main\'s codes carry PR #14\'s figures: Bath (its BAT), London North (LON), London West (HAR), Newcastle (NEW), Parma (PMA)');
  ok(line(by('EAL')) === 'English Championship,1,26,0,0,1125,435' && line(by('CAM')) === 'English Championship,14,0,1,25,447,1190' && line(by('GDN')) === 'Counties 5 Surrey,4,7,0,7,422,313' && line(by('KIM')) === 'Currie Cup,1,6,0,1,271,143' && line(by('BRI')) === 'Super Rugby Pacific,5,8,0,6,364,386', 'Ealing, Cambridge, Guildfordians, Kimberley and Brisbane');
  ok([...X.NATIONS, ...X.SCOTLAND, ...X.NEW_ZEALAND, ...X.JAPAN, by('QUI'), by('MEL'), by('ADL')].every(t => !('league' in t)), 'none on the nations, Scotland, New Zealand, Japan, Quins, Melbourne or Adelaide: no figures, and none invented');
  ok(all.filter(t => t.league).every(t => Number.isInteger(t.place) && t.place >= 1 && (['w', 'd', 'l', 'pf', 'pa'].every(k => Number.isInteger(t[k]) && t[k] >= 0) || ((NEW.has(t) || X.TEAM_LISTS.find(l => l.key === 'za5').teams.includes(t)) && ['w', 'd', 'l', 'pf', 'pa'].every(k => !(k in t))))), 'every line is whole numbers (a county club in a league with no published table, or a South African school by its ranking, has its place only, nothing invented)');
  X.newChamp(by('FAR'), X.CLUBS.slice(1, 6));
  ok(X.cleanChamp(JSON.parse(JSON.stringify(X.champ()))).teams.every(t => !('league' in t) && !('pf' in t)) && !('league' in X.cleanSide(by('NTH'))) && !('league' in X.cleanTeam({ ...by('FAR'), key:'my1' }, 0)), 'a saved championship, side or team keeps no league line');
  X.setChamp(null);
  // the new lists' kits, as PR #14 pinned them: no two sides on a list wear the same shirt, trim and pattern at a glance, nor share a table chip
  { const close = (a, b) => (!!a.hoops === !!b.hoops) && X.colorDist(a.kit, b.kit) < 40 && X.colorDist(a.trim, b.trim) < 60, same = list => list.flatMap((a, i) => list.slice(i + 1).filter(b => close(a, b)).map(b => a.name + '/' + b.name)).join();
    for (const [name, list] of [['England 2', X.ENGLAND_TWO], ['Counties', X.COUNTIES]]) ok(!same(list), `no two sides on ${name} wear the same shirt, trim and pattern at a glance (${same(list)})`);
    const blocks = l => l.flatMap((a, i) => l.slice(i + 1).filter(b => a.kit === b.kit && a.trim === b.trim).map(b => a.name + '/' + b.name)).join();
    ok(!blocks(X.ENGLAND_TWO) && !blocks(X.COUNTIES), `and no two share a table chip, shirt over trim (${blocks(X.ENGLAND_TWO)})`);
    const src = fs.readFileSync(new URL('../src/data.js', import.meta.url), 'utf8');
    ok(['Chinnor', 'Hartpury', 'Cornwall', 'Doncaster', 'Nottingham', 'Ampthill', 'Caldy', 'Egham', 'Mitcham'].every(n => new RegExp(n + "'[^\\n]*free choice").test(src)), 'the sides whose colours could not be sourced say so where they are written, as PR #14 flagged them'); }
  // on screen (re-pinned for the side-by-side screen, 2026-11-11): England 2 is England's Championship after its Premiership, Counties under
  // Local after Surrey, each a group of the ladder with its sides
  const P12 = T.picker, v12 = n => P12.view(n), to12 = (n, key) => { P12.group(n, v12(n).ladder.findIndex(g => g.key === key) - v12(n).gi); return v12(n); };
  X.setChamp(null); s.pick = [null, null]; D.openTeams('quick');
  const engGroups = v12(0).ladder.filter(g => g.home === 'ENG').map(g => g.key + ':' + g.name).join();
  ok(engGroups === ['nat.eng:National,eng:Premiership,en2:Championship,sur:Surrey', ...COUNTY_LISTS.map(l => l.key + ':' + l.name)].join() && ['fra', 'cel.ire', 'sco', 'rsa.urc', 'aus', 'nzl', 'jpn'].every(k => v12(0).ladder.some(g => g.key === k)), `the national leagues each a group of their country's, England's Championship after its Premiership, Local's Surrey then Counties (${engGroups})`);
  to12(0, 'en2');
  ok(v12(0).group.name === 'Championship' && v12(0).group.teams.map(t => t.id).join() === X.ENGLAND_TWO.map(t => t.id).join() && !v12(0).group.teams.some(t => t.id === 'BTH'), 'England 2 shows its thirteen, as England\'s Championship');
  // re-pinned for the county clubs (LOCAL): Counties is off the ladder, its seven in Surrey's group, Northern Hemisphere · England (the group's button names the county)
  to12(0, 'sur');
  ok(!v12(0).ladder.some(g => g.key === 'cty') && X.COUNTIES.every(t => v12(0).group.teams.includes(t)) && v12(0).group.local && P12.where(v12(0).group) === 'Northern Hemisphere · England' && X.poolTier('cty') === 2, 'Counties\' seven show in Surrey, under Local');
  ok(X.poolKey('en2') === 'en2' && X.poolKey('cty') === 'sur', 'the save keeps England 2\'s key, and a saved Counties is Surrey');
  // the stars beside every overall badge: each side's name with its stars under it, its words for a screen reader
  const stars = t => R5.starsHtml(R5.starsOf(t));
  const html = v => String(v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);   // as the card writes a name (Sutton & Epsom)
  const badged = t => $('t-side0').innerHTML.includes(`aria-label="Overall ${X.overallOf(t)}">${X.overallOf(t)}</span></span><span class="tid"><span class="tname">${html(X.listName(t))}</span><span class="pk-rate">${stars(t)}`);
  for (const k of ['int', 'eng', 'en2', 'sur', 'ham']) {   // LOCAL: Surrey without Aldershot, shown under Hampshire, which has it
    const list = X.poolTeams(k).filter(t => k !== 'sur' || t.id !== 'ALD'), got = [];
    if (k === 'int') for (const n of list) { to12(0, 'nat.' + n.id.toLowerCase()); got.push(badged(n)); }
    else { to12(0, k); for (const t of v12(0).group.teams) { got.push(badged(v12(0).team) && list.includes(v12(0).team)); P12.step(0, 1); } }
    ok(got.length === list.length && got.every(Boolean), `${k}: every side's stars beside its overall's badge, under its name`);
  }
  ok(R5.starsOf(by('FAR')) === (RR ? 3 : 3.5) && R5.starsOf(by('HAS')) === 2 && R5.starsOf(by('BTH')) === 4 && R5.starsOf(by('RSA')) === 5 && stars(by('FAR')).includes(RR ? 'aria-label="3 Stars"' : 'aria-label="3.5 Stars"'), 'on the one scale: Farnham ' + (RR ? 3 : 3.5) + ' stars, Haslemere 2, Bath 4, South Africa 5, each with its words');   // re-pinned at the real order: Farnham 61 (was 75, 4.5), Haslemere 46 (was 64, 3.5)
  s.pick = [null, null]; D.openTeams('quick'); D.pickTeam(X.CLUBS[0]);
  ok(P12.state().sides[0].set && $('t-side0').innerHTML.includes('<span class="tname">Farnham</span><span class="pk-rate">' + stars(X.CLUBS[0])), 'Quick Match\'s picked side shows its stars');
  X.catPick('women'); P12.step(0, 1); P12.step(0, -1);
  // re-pinned for build 11's Quick Match: Kick off on the screen, the side as it will play what the primary would name (2 Players shows it: section 11)
  ok($('t-go').textContent === 'Kick off' && P12.primary() === 'Pick Farnham Women' && $('t-side0').innerHTML.includes('<span class="tname">Farnham</span><span class="pk-rate">' + stars(X.CLUBS[0])), 'named for the category on the primary, at the same rating');
  X.catPick('men'); D.openTeams('my');
  const myClubStars = $('t-side0').innerHTML.includes('<span class="tname">Farnham</span><span class="pk-rate">' + stars(X.CLUBS[0]));
  to12(0, 'nat.eng');
  ok(myClubStars && $('t-side0').innerHTML.includes('<span class="tname">England</span><span class="pk-rate">' + stars(X.NATIONS[0])), 'My Team\'s screen: the club and the country, each with its stars');
  // a My League side saved under a code PR #14's lists took since: recoded, and My Team goes with it
  { const was = s.myClub, side = { key:'lg-EAL', id:'EAL', name:'Ealing Town', kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3, stamina:3 };
    X.restore({ settings:{ myClub:'lg-EAL' }, importLeague:{ teams:[side, { ...side, key:'lg-XAN', id:'XAN', name:'Xanadu' }] } });
    const got = T.importer.league().teams[0];
    ok(got.id !== 'EAL' && got.key === 'lg-' + got.id && s.myClub === got.key && T.home.myClub() === got, `a saved league side coded EAL is recoded (${got.id}), and is still My Team`);
    X.restore({ settings:{ myClub:'lg-XAN' }, importLeague:{ teams:[side, { ...side, key:'lg-XAN', id:'XAN', name:'Xanadu' }] } });
    ok(s.myClub === 'lg-XAN' && T.home.myClub().name === 'Xanadu', 'and My Team on another side stays where it was');
    s.myClub = was; X.restore({ importLeague:null }); }
  // an old save (from before England 2 and Counties) with My League's sides on codes those lists took since: My Team at Merton, a career
  // there on My League and a championship. The career stays on My League (it went to Counties, Merton being MER there, and a Bedford Athletic
  // one to England 2), and its club and season follow the recode with My Team in the one pass, as does the championship (review, 2026-11-09)
  { const C = T.career, I = T.importer, was = s.myClub, pool = s.pool;
    const mk = (id, name) => ({ key:'lg-' + id, id, name, kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3, stamina:3 });
    const old = [['MER', 'Merton'], ['MIT', 'Mitcham'], ['FEL', 'Feltham'], ['EGH', 'Egham'], ['WAN', 'Wandsworthians'], ['EFF', 'Effingham'], ['BED', 'Bedford Athletic']].map(([id, n]) => mk(id, n));
    ok(old.every(t => all.some(o => o.id === t.id)), 'each of the old league\'s codes is a built-in side\'s now');
    const oldSave = club => {                              // the save as the build before PR #14's lists wrote it: the league as it was, never recoded
      I.setLeague({ teams:old.map(t => ({ ...t })) });
      const cr = C.create({ name:'Sam', pos:'B', num:10, club:old.find(t => t.name === club), league:'my' });
      s.pool = 'my'; X.newChamp(old[0], old.slice(1, 6));
      return JSON.parse(JSON.stringify({ settings:{ myClub:'lg-MER' }, career:cr, champ:X.champ(), importLeague:{ teams:old } }));
    };
    const saved = oldSave('Merton');
    ok(saved.career.league === 'my' && saved.career.club.id === 'MER' && saved.career.club.key === 'lg-MER', 'the old career: Merton on My League, coded MER');
    X.restore(saved);
    const lg = I.league().teams, mer = lg.find(t => t.name === 'Merton'), cr = C.get(), keys = new Set(lg.map(t => t.key));
    ok(mer.id !== 'MER' && s.myClub === mer.key && T.home.myClub() === mer, `My Team follows Merton to its new code (${mer.id})`);
    ok(cr.league === 'my' && C.league(cr) === 'my' && C.leagueKey(cr.league, cr.club) === 'my', `the career stays on My League (${cr.league}, ${C.league(cr)})`);
    ok(cr.club.id === mer.id && cr.club.key === mer.key && cr.season.teams[cr.season.user].key === mer.key, 'its club and the user\'s side of its season are the league\'s Merton, new code and key');
    ok(cr.season.teams.every(t => keys.has(t.key) && !all.some(o => o.id === t.id)), `its season is all My League, no side on a built-in club's code (${cr.season.teams.map(t => t.id)})`);
    ok(C.opponents(cr, 'league').every(t => keys.has(t.key)), `and next season draws from My League, never the built-in Counties (${C.opponents(cr, 'league').map(t => t.name)})`);
    ok(X.champ().teams.every(t => keys.has(t.key) && !all.some(o => o.id === t.id)) && X.champ().teams[X.champ().user].key === mer.key, `the championship's sides follow too (${X.champ().teams.map(t => t.id)})`);
    X.restore(oldSave('Bedford Athletic'));
    const bed = I.league().teams.find(t => t.name === 'Bedford Athletic'), cb = C.get();
    ok(cb.league === 'my' && C.league(cb) === 'my' && cb.club.id === bed.id && bed.id !== 'BED', `a Bedford Athletic career stays on My League, not England 2 (${cb.league}, ${cb.club.id})`);
    ok(C.leagueKey('my', { ...mk('BED', 'Bedford Athletic') }) === 'my' && C.leagueKey('my', X.ENGLAND_TWO[1]) === 'en2', 'a My League side is never taken for the built-in club with its code; Bedford itself is England 2\'s');
    C.set(null); X.setChamp(null); s.myClub = was; s.pool = pool; X.restore({ importLeague:null }); }
  // Guildfordians is on Surrey and on Counties: a career at it plays in the list it was picked from. On Counties, its own league (Counties 5
  // Surrey) and the reason that list is there, it went to Surrey (review, 2026-11-09)
  // Re-pinned for the county clubs (LOCAL): Counties is off the ladder and its sides are Surrey's, so a career saved on Counties plays Surrey
  { const C = T.career, gdn = X.CLUBS[7], P = T.picker, pick = k => { C.set(null); C.newOpen(); C.clubOpen(); P.group(0, P.view(0).ladder.findIndex(g => g.key === k) - P.view(0).gi); while (P.view(0).team !== gdn) P.step(0, 1); P.go(); return C.draft(); };   // Change Club on the team screen: the group, then Guildfordians in it
    ok(X.CLUBS.includes(gdn) && X.COUNTIES.includes(gdn) && gdn.id === 'GDN', 'Guildfordians, one side on both lists');
    C.set(null); C.newOpen(); C.clubOpen();
    ok(!P.view(0).ladder.some(g => g.key === 'cty'), 'Change Club has no Counties group: its sides are Surrey\'s');
    const cr = C.create({ name:'Sam', pos:'B', num:10, club:gdn, league:'cty' });
    ok(cr.league === 'sur' && C.league(cr) === 'sur' && cr.season.teams.slice(1).every(t => SUR.some(o => o.id === t.id)), `a career on Counties, as an old save has it, plays Surrey (${cr.season.teams.slice(1).map(t => t.name)})`);
    ok(C.clean({ ...JSON.parse(JSON.stringify(cr)), league:'cty' }).league === 'sur', 'and a saved Counties career reloads on Surrey');
    const d2 = pick('sur'), cr2 = C.create({ name:'Sam', pos:'B', num:10, club:d2.club, league:d2.league });
    ok(cr2.league === 'sur' && cr2.season.teams.slice(1).every(t => SUR.some(o => o.id === t.id)) && C.clean(JSON.parse(JSON.stringify(cr2))).league === 'sur', 'picked on Surrey, Surrey, and a reload keeps it there');
    ok(C.leagueKey('eng', gdn) === 'sur' && C.leagueKey('cty', X.CLUBS[0]) === 'sur' && C.leagueKey(null, gdn) === 'sur' && C.leagueKey('en2', X.ENGLAND[0]) === 'eng', 'a list the club is not on gives its own first list: Farnham is never Counties, Northampton never England 2');
    C.set(null); T.debug.goHome(); }
}

// 13. The side-by-side team screen (the owner, 2026-11-11: "Rebuild the team select screen ... as a side-by-side picker in the style of EA FC's
//     kick-off screen"), re-pinned from Fold to One Line, behaviour by behaviour: each side's head (who it is, where on the ladder, its group's
//     button and the ladder sheet), the Opponent following Your Team until moved, Pick Opponent, 2 Players, My Team, Championship and the
//     cups, My League, the focus and the ring, the United Rugby Championship's key, old saves, the labels and the motion. tools/picker.mjs
//     checks the ladder whole and the real layout, the keyboard, a controller, a finger and the motion in a browser.
{
  const D = T.debug, s = D.settings(), $ = id => document.getElementById(id), H = T.home, K = T.cups, P = T.picker;
  const v = n => P.view(n), to = (n, key) => { P.group(n, v(n).ladder.findIndex(g => g.key === key) - v(n).gi); return v(n); };
  const head = n => $('t-side' + n).innerHTML.slice(0, $('t-side' + n).innerHTML.indexOf('<div class="pk-card'));
  X.setChamp(null); K.set(null); s.cat = 'men'; s.myClub = 'FAR'; s.myClubLegacy = false; s.myNat = null; s.pick = [null, null]; s.fav = []; s.recent = [[], []];   // My Team's club Farnham, a fixture (1.10: none by default; tools/links.mjs)
  D.openTeams('quick');
  // re-pinned for the county clubs (LOCAL): the Opponent opens on Old Alleynians, Farnham's league's first in Surrey's pyramid order (4th of 12;
  // Wimbledon 9th); the head's line drops Local (the group's button names the county, and may take two lines)
  ok(v(0).group.key === 'sur' && v(0).team.id === 'FAR' && !P.state().sides[0].set && v(1).team.id === 'OAE' && !P.state().sides[1].set && $('t-title').textContent === 'Choose teams' && P.state().on === 0 && $('t-go').textContent === 'Kick off', 'Quick Match arrives: Your Team on Farnham (offered, not set), the Opponent on Old Alleynians, Choose teams, Your Team the side to pick, Kick off (build 11)');
  ok(/<span class="pk-who">Your Team<\/span><span class="pk-ctx"><span><span class="pk-area">Northern Hemi<span class="hx">sphere<\/span><\/span> <span>England<\/span><\/span><\/span>/.test(head(0)) && /<span class="pk-who">Opponent<\/span>/.test(head(1)) && /<button class="btn pk-group two" data-act="sheet" aria-haspopup="dialog"><span class="pk-gn">Surrey<\/span><svg class="pk-ico d" viewBox="0 0 14 11" aria-hidden="true" focusable="false"><path d="M2 3l5 5 5-5"\/><\/svg><\/button>/.test(head(0)), 'each side\'s head: who it is, where on the ladder, and its group as a button, its name then a down chevron, never read out (1.8.1)');
  { const F = () => P.filterState(), groupsIn = () => { const out = [], L = v(0).ladder, walk = n => { if (!n.kids) out.push(n.gi); else n.kids.forEach(walk); }; walk(P.filterRoot(L)); return out; };
    const fm = $('m-filter'), fa = {}; fm.setAttribute = (k, val) => { fa[k] = String(val); }; fm.getAttribute = k => (k in fa ? fa[k] : null);   // the stub keeps what the game sets, so the dialog's name is read as it runs
    P.filter(1, '', { dev:'touch' }); const opp = fm.getAttribute('aria-label'); P.filterShut();
    P.filter(0, '', { dev:'touch' });
    ok(F().open && !$('m-filter').hidden && F().s === 0 && fm.getAttribute('aria-label') === 'Your Team' && opp === 'Opponent' && F().cols.map(c => c.kind === 'team' ? c.head : c.rows[c.sel].name).join(' > ') === 'Northern Hemisphere > England > Surrey > Surrey', `the group's button opens the Filter for the side, named for it (${fm.getAttribute('aria-label')}; ${opp} for the Opponent's), on its path: Northern Hemisphere, England, Surrey`);
    ok(JSON.stringify(groupsIn()) === JSON.stringify(v(0).ladder.map((g, gi) => gi)) && ['Northern Hemisphere', 'Southern Hemisphere', 'My Clubs'].every(h => F().cols[0].rows.some(n => n.name === h)) && F().cols[2].rows.map(n => n.name).join() === ['National,Premiership,Championship,Surrey', ...COUNTY_LISTS.map(l => l.name)].join(), 'every group of the ladder is in it once, under its area and its country (England\'s Local among its leagues: Surrey, then every other county)');
    const fra = F().cols[1].rows.findIndex(n => n.name === 'France'); P.filterSel(1, fra); P.filterSel(2, 1); P.filterTap(3, 0);
    ok($('m-filter').hidden && v(0).group.key === 'fra' && v(0).i === 0 && P.state().sides[0].set, 'a team picked there (France\'s Top 14, its first): the side on it and set, the Filter shut');
    P.step(0, 0); P.state().sides[0].set = false; D.renderTeams(); P.filter(0, '', { dev:'touch' }); P.filterSel(0, 1); P.filterClose();
    ok($('m-filter').hidden && v(0).group.key === 'fra' && !P.state().sides[0].set, 'Close shuts it with nothing changed');
  }
  to(0, 'sur');
  ok(v(1).group.key === 'sur' && v(1).team.id === 'OAE', 'the Opponent, not yet moved, follows Your Team: Old Alleynians again for Farnham');
  to(0, 'en2');
  ok(v(1).group.key === 'en2' && v(1).team.id !== v(0).team.id, 'and on to England\'s Championship with it, never on the same side');
  P.step(1, 2); const moved = v(1).team; to(0, 'jpn');
  ok(v(1).team === moved, 'once moved, the Opponent stays where it was put');
  X.catPick('women');
  ok(v(0).group.key === 'jpn' && v(1).team === moved && s.cat === 'women', 'Men | Women | Minis keeps each side where it was');
  to(0, 'cel.ire');
  ok(v(0).group.teams.length === 4 && /<span class="tname">Dublin<\/span>/.test($('t-side0').innerHTML) && !/Dublin Women/.test($('t-side0').innerHTML), 'on Women: Ireland\'s URC, its four, each card by the club\'s name');
  ok(/<span class="pk-league">United Rugby Championship<\/span>/.test($('t-side0').innerHTML), 'the card\'s league line: United Rugby Championship, in full');
  ok(P.panel(0).includes('<button class="btn pk-group" data-act="sheet" aria-haspopup="dialog"><span class="pk-gn">URC</span><svg class="pk-ico d" ') && fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8').includes('.btn.pk-group{flex:0 1 auto;min-width:0;max-width:48%;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}') && fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8').includes('.pk-group .pk-gn{min-width:0;overflow:hidden;text-overflow:ellipsis}'), 'the group\'s button on one line, its name whole (URC), the name its own span beside the chevron (1.8.1)');
  X.catPick('men');
  // Your Team set, the Opponent next. Re-pinned for build 11's Quick Match: one title (Choose teams) and Kick off on the primary while both
  // sides are teams, so the side to pick next is the state's on and the name the primary would give is pickPrimary's (P.primary)
  s.pick = [null, null]; D.openTeams('quick'); D.pickTeam(X.CLUBS[0]);
  ok(P.state().sides[0].set && /aria-pressed="true"/.test($('t-side0').innerHTML) && P.state().on === 1 && $('t-title').textContent === 'Choose teams' && $('t-go').textContent === 'Kick off' && P.primary() === 'Pick Old Alleynians', 'a side picked moves on to the Opponent: Your Team set and pressed, Old Alleynians next, Kick off');
  X.catPick('women');
  ok(P.primary() === 'Pick Old Alleynians Women' && $('t-go').textContent === 'Kick off' && /<span class="tname">Farnham<\/span>/.test($('t-side0').innerHTML) && P.state().sides[0].set, 'on Women the side to pick is Old Alleynians Women, Your Team still Farnham, still set');
  X.catPick('men'); to(1, 'aus');
  ok(P.where(v(1).group) === 'Southern Hemisphere · Australia' && v(1).group.name === 'Clubs' && v(1).team.name === 'Sydney' && P.primary() === 'Pick Sydney' && P.state().sides[0].set, `the owner's example: the Opponent on Australia's clubs, Your Team still Farnham (${P.where(v(1).group)}, ${P.primary()})`);
  P.step(0, 1);
  ok(!P.state().sides[0].set && P.state().on === 0 && $('t-title').textContent === 'Choose teams' && P.primary() === 'Pick ' + v(0).team.name, 'moving Your Team frees it: Your Team the side to pick again');
  { const a = v(0).team, b = v(1).team; P.go();             // build 11: Kick off with neither side set sets both as offered and plays them
    ok(T.M && T.M.nat[0].id === a.id && T.M.nat[1].id === b.id, `Kick off with both sides only offered plays them (${a.name} v ${b.name})`); D.exitMatch(); }
  { const had = X.custom().length;                          // a team made on Create Team is his side as a card would be: the Opponent next
    s.pick = [null, null]; D.openTeams('quick'); to(0, 'mine.made');
    const make = $('t-go').textContent; P.go(); $('bd-name').value = 'Zed Town'; $('bd-save').click();
    ok(make === 'Create Team' && P.state().sides[0].set && v(0).team.name === 'Zed Town' && P.state().on === 1 && $('t-title').textContent === 'Choose teams' && !v(1).ladder.some(g => g.teams.some(t => t.name === 'Zed Town')), `a team made from Your Team's side (the primary Create Team on its entry): set, the Opponent next, never shown it (${v(1).team.name})`);
    ok(!v(1).team.act && v(1).group.key === 'sur' && $('t-go').textContent === 'Kick off' && P.primary() === 'Pick ' + v(1).team.name, `and the Opponent on a real side, not Create Team (Made Teams holds nothing else for it): My Team's group, Surrey, ${P.primary()} (${v(1).group.key}, ${$('t-go').textContent})`);
    X.restore({ custom:X.custom().slice(0, had) }); D.goHome(); }
  // 2 Players: Player 1 and Player 2, each his own side
  s.pick = [null, null]; D.openJoin(); D.openTeams('two');
  ok($('t-eyebrow').textContent === '2 Players' && $('t-title').textContent === 'Pick Teams' && P.who(0) === 'Player 1' && P.who(1) === 'Player 2' && $('t-side0').classList.contains('p1') && $('t-side1').classList.contains('p2'), '2 Players: Pick Teams, Player 1 and Player 2 side by side, each in his colour');
  T.navPress(0);
  ok(P.state().sides[0].set && $('t-title').textContent === 'Pick Teams' && !$('t-eyebrow').classList.contains('p1') && !$('t-eyebrow').classList.contains('p2'), 'Player 1\'s A sets his side: the title stays Pick Teams (the sides say whose is whose), whoever moved last');
  T.navPress(0);
  ok(P.state().sides[0].set && !P.state().sides[1].set && !(T.M && T.M.two && !T.M.demo), 'his press again waits for Player 2: no match yet');
  T.navBack(0);
  ok(!P.state().sides[0].set && $('t-title').textContent === 'Pick Teams', 'and his B frees his side: still Pick Teams');
  D.setTwo(false); D.goHome();
  // My Team: the club, then the country
  D.openTeams('my');
  ok($('t-eyebrow').textContent === 'My Team' && $('t-title').textContent === 'Pick Your Club' && $('t-go').textContent === 'Done' && P.who(0) === 'My Club', 'My Team arrives on the club: Pick Your Club, Done while it is My Team\'s');
  to(0, 'nat.eng');
  ok($('t-title').textContent === 'Pick Your Country' && P.who(0) === 'My Country' && $('t-go').textContent === 'Done', 'and on a nation: Pick Your Country');
  D.goHome();
  // Championship: one side, the competition's name on its group
  H.setTier(1); H.champPick('cel');
  ok(P.one() && $('t-eyebrow').textContent === 'Championship' && v(0).group.name === 'United Rugby Championship' && P.where(v(0).group) === 'National' && v(0).group.teams.length === 12, 'a league from the home: one side, Championship over the title, the competition its group (United Rugby Championship, all twelve)');
  X.catPick('women');
  ok($('t-go').textContent === 'Play as ' + v(0).team.name + ' Women', 'Men | Women | Minis there too: Play as names the category');
  P.filter(0, '', { dev:'touch' });
  ok(P.filterState().cols.length === 2 && P.filterState().cols[0].rows.map(n => n.name).join() === 'United Rugby Championship,Made Teams' && /<p class="fl-h" id="fl-h1">United Rugby Championship<\/p>/.test($('fl-cols').innerHTML), 'its Filter: a League column, the competition and Made Teams, and the competition\'s Teams');
  P.filterClose(); X.catPick('men'); D.goHome(); H.champPick('int');
  ok(v(0).group.name === 'International' && $('t-go').textContent === 'Play as England', 'the nation\'s championship: International, Play as England');
  D.goHome(); H.champPick('world');
  ok($('t-eyebrow').textContent === 'World Cup' && v(0).group.fixed && v(0).group.name === 'World Cup', 'the World Cup: its own list, fixed');
  D.goHome(); H.champPick('tour');
  ok(/<span>Your Side<\/span> <span>Home Nations<\/span>/.test(head(0)) && P.where(v(0).group) === 'Your Side · Home Nations' && P.who(0) === 'Host', 'the tour: the host, your side the Home Nations');
  K.set(null); X.setChamp(null); D.goHome();
  // My League, once a league is saved
  { const side = (id, name) => ({ key:'lg-' + id, id, name, kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3, stamina:3 });
    X.restore({ importLeague:{ teams:[side('XAA', 'Ash'), side('XBB', 'Birch'), side('XCC', 'Cedar'), side('XDD', 'Dene'), side('XEE', 'Elm'), side('XFF', 'Fir')] } });
    s.pick = [null, null]; D.openTeams('quick'); to(0, 'mine.league');
    ok(v(0).team.name === 'Ash' && v(0).group.teams.filter(t => !t.act).length === 6 && P.where(v(0).group) === 'My Clubs', `My League in My Clubs, its six: Ash first (${P.where(v(0).group)})`);
    ok(/<span class="pk-league dup">My League<\/span>/.test($('t-side0').innerHTML), 'a My League side\'s line says My League (marked as its group\'s name again, the line pickFit drops last of all)');
    X.restore({ importLeague:null }); D.goHome(); }
  // focus: a press on a side's card moves the keyboard's focus and a controller's ring on (Your Team, the Opponent, Kick Off); a side drawn
  // again keeps them on the same control. Re-pinned for build 11's Quick Match, where a tap or Enter on a card opens its side's Filter (Change)
  // and only a controller's A sets it: the keyboard's Enter is checked on 2 Players, whose cards still set their side, and Quick Match's own
  // Enter on a card is the Filter. The stub cards take setAttribute, as a real button does (Quick Match names each card Change Farnham)
  { const mk = (side, act) => { const el = { dataset:{ act }, got:0, focus() { this.got++; document.activeElement = this; }, setAttribute() {}, classList:{ add() {}, remove() {} }, scrollIntoView() {} }; el.closest = sel => (sel === '.pk-side' ? { dataset:{ side:String(side) } } : sel === '[data-act]' ? el : null); return el; };
    const els = { 0:{ pick:mk(0, 'pick'), next:mk(0, 'next') }, 1:{ pick:mk(1, 'pick'), next:mk(1, 'next') } }, go = $('t-go');
    const was = [$('t-side0').querySelector, $('t-side1').querySelector, document.activeElement, go.focus];
    for (const n of [0, 1]) $('t-side' + n).querySelector = sel => { const m = /data-act="(\w+)"/.exec(sel); return m ? els[n][m[1]] || null : null; };
    let goFocus = 0; go.focus = () => { goFocus++; document.activeElement = go; };
    s.pick = [null, null]; D.openJoin(); D.openTeams('two');
    document.activeElement = els[0].pick; P.click({ target:els[0].pick });
    ok(P.state().sides[0].set && els[1].pick.got === 1, 'the keyboard: Enter on Player 1\'s card sets it and moves the focus to Player 2\'s');
    P.click({ target:els[1].pick });
    ok(P.ready() && goFocus === 1, 'and on Player 2\'s: Kick Off takes it');
    D.setTwo(false); s.pick = [null, null]; D.openTeams('quick');
    for (const n of [0, 1]) { const had = [els[1 - n].pick.got, goFocus]; document.activeElement = els[n].pick; P.click({ target:els[n].pick }); const F = P.filterState(); ok(F.open && F.s === n && !P.state().sides[n].set && els[1 - n].pick.got === had[0] && goFocus === had[1], `Quick Match (build 11): Enter on ${n ? 'the Opponent' : 'Your Team'}'s card opens its Filter, sets nothing and moves no focus on`); P.filterClose(); }
    document.activeElement = null; T.home.ring(els[0].pick); P.step(0, 1);
    ok(D.focus() === els[0].pick, 'a controller\'s ring stays on the card it drives as the side is drawn again');
    P.step(1, 1); T.home.ring(els[0].pick); P.click({ target:els[0].pick });
    ok(D.focus() === els[1].pick, 'and A on a card moves it on: the Opponent\'s card, while it is still to pick');
    T.home.ring(els[0].next); P.step(0, 1);
    ok(D.focus() === els[0].next, 'Next keeps the ring on Next');
    T.home.ring(null); document.activeElement = null; const before = [els[0].pick.got, els[1].pick.got, goFocus]; P.step(0, 1); P.set(0);
    ok(D.focus() === null && els[0].pick.got === before[0] && els[1].pick.got === before[1] && goFocus === before[2], 'a tap, with no ring and no keyboard focus on the screen, moves neither');
    T.home.ring(null); D.openTeams('quick'); const first = P.first();
    ok(first === els[0].pick, 'a controller\'s first press lands on the active side\'s card (its reach from there, every button on the screen: tools/picker.mjs, in a browser)');
    [$('t-side0').querySelector, $('t-side1').querySelector, document.activeElement, go.focus] = was; T.home.ring(null); D.goHome(); }
  // the United Rugby Championship keeps the key cel: the European Cup's lists, a save's pool, a career's league
  ok(X.TEAM_LISTS.find(l => l.name === 'United Rugby Championship').key === 'cel' && K.CUPS.euro.lists.includes('cel') && T.home.comps(1).some(([k, n]) => k === 'cel' && n === 'United Rugby Championship'), 'the United Rugby Championship is still cel: the European Cup draws from it, the home lists it by its name');
  for (const [val, want] of [['cel', 'cel'], [0, 'int'], [1, 'sur'], [2, 'fra'], [3, 'aus'], [4, 'rsa'], ['my', 'my'], ['nope', 'int']]) {
    X.restore({ settings:{ pool:val } });
    const kept = s.pool; D.openTeams('champ', X.teamPool());
    const name = X.teamPool() === 'int' ? 'International' : X.TEAM_LISTS.find(l => l.key === X.teamPool()).name;
    ok(kept === want && v(0).group.name === name, `an old saved pool ${JSON.stringify(val)} loads as ${want}, its Championship on ${name}`);
  }
  { const C = T.career, cr = C.create({ name:'Sam', pos:'B', num:10, club:X.CELTIC[0], league:'cel' });
    ok(cr.league === 'cel' && C.clean(JSON.parse(JSON.stringify(cr))).league === 'cel', 'a career at Dublin plays the cel list and keeps it through a reload'); C.set(null); }
  X.restore({ settings:{ pool:'int', cat:'men' } }); D.goHome();
  // labels: Title Case, no arrow glyphs or disclosure triangles, minimal prose; 44px; the motion
  const menus = unwrapped(fs.readFileSync(new URL('../src/ui-menus.js', import.meta.url), 'utf8')), body = readGameSource(), css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  ok(/<div class="modal" id="m-filter" hidden role="dialog" aria-modal="true" aria-label="Your Team">/.test(body) && menus.includes('data-act="sheet" aria-haspopup="dialog"') && /id="t-find" aria-label="Filter Teams" aria-haspopup="dialog"/.test(body) && menus.includes("$('t-find').setAttribute('aria-label', pickFindWord() === 'Clubs' ? 'Filter Clubs' : 'Filter Teams');") && menus.includes("$('m-filter').setAttribute('aria-label', pickWho(FL.s));"), 'the group\'s button and the search icon say what they open (aria-haspopup), and the Filter is a dialog named for its side');
  const screen = menus.slice(menus.indexOf('/* ---------- The team screen: Your Team v Opponent'), menus.indexOf('function myPick'));
  ok(!/[←-↙⇐-⇙▲-◿—]/.test(screen + body.slice(body.indexOf('id="s-teams"'), body.indexOf('id="s-build"'))) && !/summary|details/.test(body.slice(body.indexOf('id="s-teams"'), body.indexOf('id="s-build"'))), 'no arrow, triangle or em dash, and no disclosure summary');
  ok(/const motionOn = \(\) => \{ try \{ return !matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches;/.test(menus) && /if \(!how \|\| !motionOn\(\)\) return;/.test(menus) && /el\.animate\(\[\{ opacity:0, transform:from \}, \{ opacity:1, transform:'none' \}\], \{ duration:PICK\.ms,/.test(menus) && /PICK = \{ ms:200,/.test(menus), 'the motion is opacity and transform only, 200ms, and none with reduced motion');
  ok(/\.btn\.pk-group,\.btn\.pk-fav,\.btn\.pk-edit\{width:auto;flex:none;min-height:44px/.test(css) && /\.pk-step \.btn\{min-height:44px[;}]/.test(css) && /\.btn\.pk-fav\{[^}]*min-width:44px/.test(css), 'every target 44px: the group\'s button, Favourite, Edit, Previous and Next');
  s.pick = [null, null]; D.openTeams('quick');
  ok(/<button class="btn pk-fav" data-act="fav" aria-pressed="false" aria-label="Favourite"><i aria-hidden="true"><\/i><span>Favourite<\/span><\/button>/.test(P.panel(0)), 'Favourite: a toggle (aria-pressed), named Favourite');
  ok(new RegExp(`<button class="btn" data-act="prev"><svg class="pk-ico l" viewBox="0 0 11 16" aria-hidden="true" focusable="false"><path d="M8 2 3 8l5 6"/></svg>Previous</button><span class="pk-n">1 of ${SUR.length - 1}</span><button class="btn" data-act="next">Next<svg class="pk-ico r" viewBox="0 0 11 16" aria-hidden="true" focusable="false"><path d="M3 2l5 6-5 6"/></svg></button>`).test(P.panel(0)), `Previous and Next, each with its chevron pointing the way it goes (1.8.1), the count between them: 1 of ${SUR.length - 1} (Surrey, LOCAL)`);
  to(0, 'nat.arg');
  ok(/data-act="prev" disabled><svg class="pk-ico l" [^>]*><path [^>]*\/><\/svg>Previous<\/button><span class="pk-n">1 of 1<\/span><button class="btn" data-act="next" disabled>Next<svg class="pk-ico r" /.test(P.panel(0)) && /class="pk-chev prev off"[^]*class="pk-chev next off"/.test(P.panel(0)), 'a group of one: both off, 1 of 1, and the card\'s chevrons off too');
  D.goHome();
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

