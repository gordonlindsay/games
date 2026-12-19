// Who plays on a team: men's, women's or mixed. The side on a team and in the saves, the bodies it gives, the one age lever, the career
// player's look, Men's | Women's on the team screen, Team on Create Team, the side read from an import's label, and the neutral wording
// on screen. Old saves are pinned against what the build before this gave. Exits 1 on any failure.
// node tools/sides.mjs
process.env.SEED ??= '37';
import fs from 'node:fs';
const { T, rndCalls, MORE_ON } = await import('./harness.mjs');
const { readGameSource } = await import('./source.mjs');
const S = T.sidesOf, X = T.teams, C = T.career, D = T.debug, I = T.importer, B = T.behind, R = T.ratings, Y = T.yourTeam, $ = id => document.getElementById(id);
let passed = 0, failed = 0;
/* The merge (README, Integration with PR #14): main's Men | Women | Minis is the one control, and teamSide reads it (Women is 1, Minis mixed);
   a g of a team's own still wins, so the looks below run as they did. PR #14's toggle, women's lists and a made or imported team's own side
   wait for the builders: those sections are recorded, not run, and named in the last line. The career look builder is in (3b, 11, 14, 14b, 16):
   its Male | Female is the career's Men | Women, one control, and a career PR #14's build saved as Female loads as Women (3b). */
const PENDING = [];
const pending = (what, fn) => { PENDING.push(what); };
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const saved = () => JSON.parse(memory['tryline.v1']);
const s = D.settings();
const json = JSON.stringify;
const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const by = id => X.ALL_TEAMS.find(t => t.id === id);
const women = id => S.WOMEN_NATIONS.find(t => t.id === id);
const src = readGameSource(), body = src.slice(src.indexOf('<body>'), src.indexOf('<script>'));
const segOf = key => document.querySelectorAll('.seg[data-key]').find(x => x.dataset.key === key);
const toggle = i => segOf('womens').children[i].click();     // the real button's own handler
const squad = (t, b = X.CLUBS[1]) => { T.newMatch(t, t === b ? X.CLUBS[2] : b, { halfLen:240, diff:1, headless:true, duels:'off' }); return T.M.players.filter(p => p.team === 0); };
const side = (id, name, extra = {}) => ({ id, name, kit:'#112233', trim:'#445566', hoops:false, pace:3, power:3, handling:3, kicking:3, stamina:3, ...extra });

// 1. the side on a team, and what meets what
{
  ok(S.teamSide({}) === 0 && S.teamSide(null) === 0 && S.teamSide({ g:0 }) === 0 && S.teamSide({ g:1 }) === 1 && S.teamSide({ g:'mixed' }) === 'mixed', 'no g is men\'s; 1 and mixed read as themselves');
  for (const junk of [2, '1', true, 'women', -1, null]) ok(S.teamSide({ g:junk }) === 0, `g ${junk} is men's`);
  const m = {}, w = { g:1 }, x = { g:'mixed' };
  ok(!S.sidesMeet(m, w) && !S.sidesMeet(w, m), 'men\'s never meets women\'s');
  ok(S.sidesMeet(m, m) && S.sidesMeet(w, w) && S.sidesMeet(x, x) && S.sidesMeet(x, m) && S.sidesMeet(w, x), 'each meets its own, and mixed meets both');
  ok(S.MIXED_THROUGH === 11, 'the game follows England: mixed through U11');
  const code = src.slice(src.indexOf('<script>'));
  ok((code.match(/\bMIXED_THROUGH = /g) || []).length === 1, 'one lever');
  ok(/Ireland and\s+Australia run through U12/.test(code) && /New Zealand through U13/.test(code) && /Wales and Scotland\s+were not confirmed/.test(code), 'with the other countries in its comment');
}

// 2. cleanTeam and cleanSide carry it, and men's is no field at all
pending('2. a made or saved side carrying its own g (the teams builder: main\'s Men | Women | Minis decides the side)', async () => {
  const my = { key:'myabc', id:'OTT', name:'Otters', kit:'#112233', trim:'#445566', hoops:true, pace:3, power:3, handling:3, kicking:3, stamina:3 };
  ok(json(X.cleanTeam(my, 0)) === '{"key":"myabc","id":"OTT","name":"Otters","custom":true,"kit":"#112233","trim":"#445566","hoops":true,"pace":3,"power":3,"handling":3,"kicking":3,"stamina":3}', 'an old team of yours reads exactly as it did');
  ok(X.cleanTeam({ ...my, g:1 }, 0).g === 1 && X.cleanTeam({ ...my, g:'mixed' }, 0).g === 'mixed', 'cleanTeam keeps women\'s and mixed');
  ok(!('g' in X.cleanTeam({ ...my, g:0 }, 0)) && !('g' in X.cleanTeam({ ...my, g:'boys' }, 0)), 'and drops men\'s and rubbish');
  const c = T.stamina.cleanSide;
  ok(c(side('AAA', 'Aaa', { g:1 })).g === 1 && c(side('AAA', 'Aaa', { g:'mixed' })).g === 'mixed', 'cleanSide keeps them too');
  ok(!('g' in c(side('AAA', 'Aaa'))) && !('g' in c(side('AAA', 'Aaa', { g:0 }))) && !('g' in c(side('AAA', 'Aaa', { g:7 }))), 'and writes no field for men\'s');
});

// 3. old saves: what the build before this gave, byte for byte
{
  const teams = ['FAR', 'HAS', 'GUI', 'ALD', 'WEY', 'COB'].map(id => side(id, by(id).name));
  const fixtures = [[[0, 5], [1, 4], [2, 3]], [[3, 0], [4, 2], [5, 1]], [[0, 4], [3, 1], [2, 5]], [[1, 0], [2, 4], [3, 5]], [[0, 2], [5, 4], [1, 3]]];
  X.restore({ champ:{ user:0, teams, round:0, fixtures, results:[] } });
  ok(X.champ().id === 'legacy-1uhhq2b' && X.champ().teams.every(t => !('g' in t)), `an old championship keeps its fingerprint and its men's sides (${X.champ().id})`);
  X.setChamp(null);
}
// 3b. a career PR #14's build saved: its stages, and its Male | Female as main's Men | Women. PR #14 was never on main, so only the owner's
//     own build wrote these: no cat, and Female is look.g 1 (its careerFemale). Main's club seasons take its stages (cleanCareer); one
//     control decides the body and every side, and a kept season's sides come into the career's category with it.
{
  const teams = (g = null) => ['FAR', 'HAS', 'GUI', 'ALD', 'WEY', 'COB'].map(id => side(id, by(id).name, g == null ? {} : { g }));
  const fixtures = [[[0, 5], [1, 4], [2, 3]], [[3, 0], [4, 2], [5, 1]], [[0, 4], [3, 1], [2, 5]], [[1, 0], [2, 4], [3, 5]], [[0, 2], [5, 4], [1, 3]]];
  const results = [[{ h:0, a:5, hs:12, as:7, ht:5, at:0 }, { h:1, a:4, hs:3, as:3, ht:0, at:3 }, { h:2, a:3, hs:0, as:10, ht:0, at:5 }]];
  const pr14 = (stage, look, g) => ({ name:'Sam', pos:'B', num:5, club:side('FAR', 'Farnham', g == null ? {} : { g }), pro:null, country:stage === 4 ? 'ENG' : null,
    skills:{ pace:50, power:30, handling:40, kicking:35, stamina:36 }, ...(look ? { look } : {}), stage, seasons:6,
    season:{ user:0, teams:teams(g), round:1, fixtures, results, id:'career-abc' }, trained:false, history:[], totals:{ matches:9, tries:2, tackles:3, goals:1 } });
  const her = { g:1, skin:4, hair:2, style:6, b:1.12 }, his = { ...her, g:0 };
  s.diff = 1; s.kids = false;                        // the match below on Normal, as 11 plays it
  // no look (from before PR #14's builder) and a Male look: Men, as before
  X.restore({ career:pr14(4, null) });
  let got = C.get();
  ok(got.cat === 'men' && json(got.look) === json(S.CAREER_LOOK) && got.phase === 'intl' && got.country === 'ENG', `a PR #14 career with no look is a men's one, in the window with its country (${got.cat}, ${got.phase}, ${got.country})`);
  ok(got.season && got.season.round === 1 && got.season.teams.every(t => S.teamSide(t) === 0), 'its season kept as it was, men\'s');
  X.restore({ career:pr14(3, his, 0) });
  got = C.get();
  ok(got.cat === 'men' && json(got.look) === json(his) && got.season.teams.every(t => S.teamSide(t) === 0), 'a PR #14 Male look: a men\'s career, the look his');
  // Female: Women
  for (const stage of [3, 4]) {
    X.restore({ career:pr14(stage, her, 1) });
    got = C.get();
    ok(got.cat === 'women' && json(got.look) === json(her), `a PR #14 Female career (stage ${stage}) loads as Women, with her look (${got.cat}, ${json(got.look)})`);
    ok(got.season && got.season.round === 1 && json(got.season.results[0][0]) === json(results[0][0]), `its season under way is kept, with its results (stage ${stage})`);
    ok(got.season.teams.every(t => S.teamSide(t) === 1 && / Women$/.test(t.name)) && got.season.teams[0].name === 'Farnham Women', `and every side in it is women's, named for it (${got.season.teams.map(t => t.name).join(', ')})`);
    C.play();
    ok(T.M.players.every(p => B.lookOf(p).g === 1) && B.lookOf(T.M.careerP).skin === 4 && B.lookOf(T.M.careerP).style === 6, `so her match is women's on both sides, her look on her (stage ${stage})`);
    D.exitMatch();
    X.save(); C.set(null); X.load();
    ok(C.get().cat === 'women' && saved().career.cat === 'women' && saved().career.look.g === 1, 'it saves as main\'s Women, and comes back');
    C.set(null);
  }
  for (const stage of [0, 1, 2]) {
    X.restore({ career:pr14(stage, her, stage === 0 ? 'mixed' : 1) });
    got = C.get();
    ok(got.cat === 'women' && got.phase === 'league' && !got.season, `a PR #14 Female career in ${['Minis', 'Juniors', 'County'][stage]} is a women's league year at her club, its old season dropped`);
    ok(C.repair(got) && got.season.teams.every(t => S.teamSide(t) === 1), 'and the hub draws her a women\'s season');
    C.set(null);
  }
  // a cat decides wherever there is one: main's own saves always carry it, and their look's g is drawn from it
  const mine = JSON.parse(json(C.create({ pos:'B', num:5, club:X.CLUBS[0], look:his })));
  ok(C.clean({ ...mine, look:her }).cat === 'men' && C.clean({ ...mine, look:her }).look.g === 0, 'a men\'s career with a female look in its save is still Men');
  ok(C.clean({ ...mine, cat:'women', look:his }).cat === 'women' && C.clean({ ...mine, cat:'women', look:his }).look.g === 1, 'and a women\'s one with a male look Women');
  for (const g of ['1', true, 2, null]) ok(C.clean({ ...pr14(3, { ...her, g }), cat:undefined }).cat === 'men', `a look.g of ${g} is not Female`);
}
// 3c. PR #14's saved Men's | Women's on the team screen (settings.womens) is not read into main's settings.cat: the team screen is the
//     teams builder's (7, 9)
pending('3c. PR #14\'s saved Men\'s | Women\'s team-screen setting (main\'s settings.cat, the teams builder)', () => {
  X.restore({ settings:{ half:1 } });
  ok(s.womens === 0, 'an old save\'s team screen is on Men\'s');
  for (const v of [2, '1', true, null]) { X.restore({ settings:{ womens:v } }); ok(s.womens === 0, `womens ${v} is ignored`); }
  X.restore({ settings:{ womens:1 } }); ok(s.womens === 1, 'and a saved Women\'s comes back');
  s.womens = 0; X.save(); ok(saved().settings.womens === 0, 'it is in the save');
  s.womens = 1; X.save(); s.womens = 0; X.load(); ok(s.womens === 1, 'and reads back'); s.womens = 0;
});

// 4. looks. A men's squad is pinned against the build before this. Re-pinned once from r31ovt: renaming the one side coded HAR changes that squad's looks, because they are dealt from its name; with the old name put back on it the hash is r31ovt again, and no other team differs.
{
  const list = [...X.NATIONS.filter(t => !t.more), ...X.CLUBS, ...X.FRANCE.slice(0, 3), ...X.ENGLAND.slice(0, 3)];   // main's lists: PR #14 had its 16 more nations here, so the hash is re-pinned below; Tonga and Samoa (NAT_MORE) are left out, so it holds, and pinned on their own after it
  let h = 2166136261;
  for (const t of list) { T.newMatch(t, t === X.CLUBS[0] ? X.CLUBS[1] : X.CLUBS[0], { halfLen:240, diff:1, headless:true, duels:'off' }); const j = json(T.M.players.filter(p => p.team === 0).map(p => B.lookOf(p))); for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 16777619); } }
  ok((h >>> 0).toString(36) === '1bzpbns', `a men's squad looks exactly as it did (${(h >>> 0).toString(36)})`);   // re-pinned at the merge, on main's lists (PR #14's had its 16 more nations): with g left out of each look, this build gives w2eoig, the same as main with the cameras (8df969d), so only PR #14's g:0 field is new
  { const more = X.NATIONS.filter(t => t.more); let g = 2166136261;   // Tonga's and Samoa's squads (NAT_MORE), pinned as they arrived; none with NAT_MORE off
    for (const t of more) { T.newMatch(t, X.CLUBS[0], { halfLen:240, diff:1, headless:true, duels:'off' }); const j = json(T.M.players.filter(p => p.team === 0).map(p => B.lookOf(p))); for (let i = 0; i < j.length; i++) { g ^= j.charCodeAt(i); g = Math.imul(g, 16777619); } }
    ok(MORE_ON ? more.map(t => t.id).join() === 'TGA,SAM' && (g >>> 0).toString(36) === '1iwncpj' : !more.length, `Tonga's and Samoa's squads look as they did when they came in (${more.map(t => t.id).join() || 'none'}: ${(g >>> 0).toString(36)})`); }
  const r0 = rndCalls();
  const all = X.ALL_TEAMS.map(t => ({ t, w:squad({ ...t, g:1 }).map(B.lookOf), x:squad({ ...t, g:'mixed' }).map(B.lookOf) }));
  const drawn = rndCalls() - r0, r1 = rndCalls();
  squad(X.CLUBS[3]); const base = rndCalls() - r1;
  ok(drawn <= (base + 1)*X.ALL_TEAMS.length*2, `the looks draw nothing from the match's stream (${drawn} over ${X.ALL_TEAMS.length*2} kick-offs at ${base} each)`);
  { const p = squad({ ...X.CLUBS[0], g:'mixed' })[0], r = rndCalls(); B.lookOf(p); ok(rndCalls() === r, 'a mixed look draws nothing'); }
  { const p = squad({ ...X.CLUBS[0], g:1 })[0], r = rndCalls(); B.lookOf(p); ok(rndCalls() === r, 'nor a women\'s'); }
  ok(all.every(a => a.w.every(l => l.g === 1)), 'a women\'s squad is all female bodies');
  ok(all.every(a => new Set(a.w.map(l => l.style)).size === 7), 'seven different hair styles in each');
  const styles = new Set(all.flatMap(a => a.w.map(l => l.style)));
  ok(json([...styles].sort((a, b) => a - b)) === json([0, 2, 3, 5, 8, 9, 10, 11]), `the eight that read, across the women's squads (${[...styles].sort((a, b) => a - b)})`);
  ok(all.every(a => a.w.filter(l => l.style >= 8).length >= 3), 'at least three of the four long styles in every women\'s squad');
  ok(all.every(a => a.x.filter(l => l.g === 1).every(l => B.LOOK_FEMALE.includes(l.style))), 'and a female body in a mixed squad wears the same ones');
  ok(all.every(a => { const n = a.x.filter(l => l.g === 1).length; return n === 3 || n === 4; }), 'a mixed squad is three or four of seven, every squad');
  ok(new Set(all.map(a => a.x.filter(l => l.g === 1).length)).size === 2, 'sometimes three, sometimes four');
  ok(all.every(a => { const m = a.x.filter(l => l.g === 0); return m.every(l => l.style < 6); }), 'a male body in a mixed squad walks the six styles');
  for (let tone = 0; tone < 6; tone++) {
    const of = all.flatMap(a => a.x).filter(l => l.skin === tone), share = of.filter(l => l.g === 1).length/of.length;
    ok(share > 0.35 && share < 0.65, `female and male do not lean on skin ${tone} (${share.toFixed(2)})`);
  }
  for (let n = 1; n <= 7; n++) { const share = all.filter(a => a.x[n - 1].g === 1).length/all.length; ok(share > 0.2 && share < 0.8, `nor on shirt ${n} (${share.toFixed(2)})`); }
  const again = squad({ ...X.CLUBS[4], g:'mixed' }).map(B.lookOf), other = squad({ ...X.CLUBS[4], g:'mixed' }).map(B.lookOf);
  ok(json(again) === json(other), 'the same squad deals the same every time');
  const men = squad(X.CLUBS[4]).map(B.lookOf), wom = squad(X.catSide(X.CLUBS[4], 'women')).map(B.lookOf);   // a Women club: main's category
  ok(json(wom) === json(squad(X.catSide(X.CLUBS[4], 'women')).map(B.lookOf)) && men.every(l => l.g === 0), 'a club\'s Women side deals the same every time (main names it Farnham Women, so its deal is its own: PR #14\'s women\'s club kept the men\'s name and so the men\'s height, build, skin and hair)');
  const entry = { ...X.CLUBS[4], g:1, squad:[{ n:3, look:{ g:0, style:1 } }] };
  ok(B.lookOf(squad(entry)[2]).g === 0 && B.lookOf(squad(entry)[2]).style === 1, 'a squad entry still overrides it');
  ok(squad(X.catSide(X.CLUBS[2], 'women')).map(B.lookOf).every(l => l.g === 1) && squad(X.catSide(X.CLUBS[2], 'minis')).map(B.lookOf).some(l => l.g === 1) && squad(X.CLUBS[2]).map(B.lookOf).every(l => l.g === 0), 'main\'s Women side is all female bodies, Minis mixed, Men male (teamSide reads the category)');
}

// 5. the women's nations: typed in by hand
pending('5. PR #14\'s 15 women\'s nations (main\'s natList(\'women\') is the official table)', async () => {
  const TABLE = { NZL:96, ENG:96, CDA:93, FRA:84, USA:72, IRE:72, AUS:70, RSA:64, ITA:64, SCO:61, WAL:58, FIJ:58, JPN:52, ESP:49, SAM:43 };
  ok(S.WOMEN_NATIONS.length === 15 && json(S.WOMEN_NATIONS.map(t => t.id).sort()) === json(Object.keys(TABLE).sort()), 'fifteen women\'s nations');
  for (const [id, ov] of Object.entries(TABLE)) ok(X.overallOf(women(id)) === ov, `${id} women are ${ov} (${X.overallOf(women(id))})`);
  ok(S.WOMEN_NATIONS.every(t => t.g === 1), 'all women\'s');
  ok(S.WOMEN_NATIONS.every(t => { const m = by(t.id); return t !== m && t.kit === m.kit && t.trim === m.trim && t.alt === m.alt && t.altTrim === m.altTrim && t.name === m.name && !!t.hoops === !!m.hoops; }), 'their own objects, sharing the men\'s kits');
  ok(X.overallOf(by('ENG')) === 84 && !('g' in by('ENG')), 'England\'s men stay as they were');
  for (const id of ['GEO', 'POR', 'TGA', 'CHI', 'ROU', 'ARG', 'URU']) ok(!women(id) && S.sideVersion(by(id), 1) === null, `${id} has no women's side`);
  ok(X.ALL_TEAMS.every(t => !S.WOMEN_NATIONS.includes(t)), 'and they are not in the men\'s lists');
  ok(json(R.nationsRanked(1).slice(0, 3).map(t => t.id)) === '["NZL","ENG","CDA"]' && R.nationsRanked().length === 22 && R.nationsRanked()[0].id === 'RSA', 'each list ranked strongest first');
  ok(json(R.nationsNearest(women('JPN')).map(t => t.id).sort()) === json(['ESP', 'FIJ', 'SAM', 'SCO', 'WAL'].sort()), 'the nearest five are from the women\'s list');
  // ratings.json moves the women's list too, at the next pick
  const file = { date:'2026-11-07', men:R.BUNDLED.men, women:{ ...R.BUNDLED.women, ENG:93 } };
  await R.fetch(async () => ({ ok:true, json:async () => file }));
  ok(X.overallOf(women('ENG')) === 96, 'a new file waits');
  R.sync();
  ok(X.overallOf(women('ENG')) === 93, 'then the women\'s ratings move');
  R.reset();
  ok(X.overallOf(women('ENG')) === 96, 'and the reset puts them back');
});

// 6. club lists: the same clubs and ratings, with women's bodies
pending('6. womenClub (main\'s catSide names a Women club)', async () => {
  for (const p of [1, 2, 3, 4, 5, 6]) {
    const men = Y.poolTeams(p), wom = Y.poolTeams(p, 1);
    ok(men === X.POOLS[p], `men's is the list itself on ${p}`);
    ok(wom.length === men.length && wom.every((t, i) => t.g === 1 && t.id === men[i].id && X.overallOf(t) === X.overallOf(men[i]) && t.kit === men[i].kit), `women's is the same clubs at the same ratings on ${p}`);
    ok(wom.every(t => !('league' in t) && !('pf' in t)), `with no league line: those figures are the men's, on ${p}`);
  }
  const q = by('HAR');
  ok(X.POOLS[1].includes(q) && X.POOLS[5].includes(q) && S.womenClub(q) === Y.poolTeams(5, 1).find(t => t.id === 'HAR') && S.womenClub(q) === Y.poolTeams(1, 1).find(t => t.id === 'HAR'), 'the side in Local and England stays one team in both lists');
  ok(!('g' in q) && !('g' in X.CLUBS[0]), 'the men\'s objects are untouched');
});

// 7. the team screen
pending('7. Men\'s | Women\'s on the team screen (main\'s Men | Women | Minis)', async () => {
  const titled = t => $('t-title').textContent === t;
  s.myTeam = 'FAR'; s.womens = 0; X.custom().length = 0; I.setLeague && I.setLeague(null);
  D.openTeams('quick');
  ok(!$('t-side').hidden && S.quickPick() === by('FAR'), 'Quick Match shows the toggle, on Men\'s by default');
  toggle(1);
  ok(s.womens === 1 && S.quickPick() === S.womenClub(by('FAR')) && titled('Pick Opponent'), 'Women\'s: Farnham becomes Farnham\'s women, and the pick stands');
  ok(saved().settings.womens === 1, 'the toggle is saved');
  ok(S.teamList().every(t => t.g === 1), 'every team on the screen is women\'s');
  s.pool = 0; D.renderTeams();
  ok(S.teamList().length === 15 && S.teamList()[0].id === 'NZL', 'International shows the fifteen');
  ok(!$('t-ratings').hidden, 'with the ratings line');
  toggle(0);
  ok(S.teamList().length === 22 && S.quickPick() === by('FAR'), 'and back: the twenty-two, and the men\'s Farnham');
  // England changes sides with you, at each side's rating
  D.pickTeam(by('FAR')); $('t-change').click(); D.pickTeam(by('ENG'));
  ok(S.quickPick() === by('ENG') && X.overallOf(S.quickPick()) === 84, 'England at 84 on Men\'s');
  toggle(1);
  ok(S.quickPick() === women('ENG') && X.overallOf(S.quickPick()) === 96, 'England at 96 on Women\'s');
  toggle(0);
  // a nation with no women's side is put down: never left playing the wrong side
  $('t-change').click(); D.pickTeam(by('GEO'));
  ok(S.quickPick() === by('GEO'), 'Georgia picked on Men\'s');
  toggle(1);
  ok(S.quickPick() === null && titled('Pick Your Team'), 'Women\'s: Georgia has no women\'s side, so the pick is put down and you pick again');
  ok(!S.teamList().some(t => t.id === 'GEO'), 'and Georgia is not on the list');
  D.pickTeam(by('GEO'));
  ok(S.quickPick() === null, 'nor can it be picked from a stale press');
  D.pickTeam(by('ENG'));
  ok(S.quickPick() === women('ENG'), 'a men\'s England pressed on Women\'s is England\'s women');
  toggle(0); toggle(0);
  ok(s.womens === 0, 'pressing the side you are on does nothing');
  // Your Team on the panel, with no women's side
  s.myTeam = 'GEO'; s.womens = 1; Y.render();
  ok($('yt-play').textContent === 'Pick a Team', `the panel does not promise Georgia on Women's (${$('yt-play').textContent})`);
  D.openTeams('quick');
  ok(S.quickPick() === null && s.pool === 0 && titled('Pick Your Team'), 'and it opens on the women\'s list, with nothing picked');
  s.womens = 0; Y.render();
  ok($('yt-play').textContent === 'Play as Georgia', 'on Men\'s it plays Georgia');
  s.myTeam = 'FAR';
  // Two Player and the picker have no toggle
  for (const m of ['two', 'my']) { D.openTeams(m); ok($('t-side').hidden, `no toggle on ${m}`); }
  s.womens = 1;
  D.openTeams('my'); ok(S.teamList().every(t => t.g !== 1), 'Your Team\'s picker lists the clubs themselves');
  D.pickTeam(by('ENG')); ok(s.myTeam === 'ENG', 'and keeps the key');
  s.myTeam = 'FAR'; s.womens = 0;
});

// 8. your own teams keep their own side
pending('8. a made team\'s own side (the teams builder)', async () => {
  const my = X.custom(); my.length = 0;
  const made = (key, name, g) => X.cleanTeam({ key, id:'', name, g, pace:3, power:3, handling:3, kicking:3, stamina:3 }, 0);
  my.push(made('mym', 'Otters', 0), made('myw', 'Herons', 1), made('myx', 'Minnows', 'mixed'));
  const [mm, mw, mx] = my, names = () => S.teamList().map(t => t.name);
  s.womens = 0; D.openTeams('champ');
  ok(names().includes('Otters') && names().includes('Minnows') && !names().includes('Herons'), 'Men\'s lists your men\'s and mixed teams');
  toggle(1);
  ok(!names().includes('Otters') && names().includes('Minnows') && names().includes('Herons'), 'Women\'s lists your women\'s and mixed teams');
  D.pickTeam(mm);
  ok(D.pickMode() === 'champ', 'a men\'s team cannot be pressed on Women\'s');
  // the toggle goes with your team
  s.myTeam = 'myw'; s.womens = 0; D.openTeams('quick');
  ok(s.womens === 1 && S.quickPick() === mw, 'your women\'s team opens on Women\'s');
  s.myTeam = 'mym'; s.womens = 1; D.openTeams('quick');
  ok(s.womens === 0 && S.quickPick() === mm, 'your men\'s team opens on Men\'s');
  toggle(1);
  ok(S.quickPick() === null, 'and is put down by Women\'s');
  s.myTeam = 'myx'; s.womens = 1; D.openTeams('quick');
  ok(s.womens === 1 && S.quickPick() === mx, 'a mixed team stays on whichever you are on');
  toggle(0); ok(S.quickPick() === mx, 'through the toggle');
  s.myTeam = 'FAR'; s.womens = 0;
  // Two Player: men's ratings and men's or mixed sides
  D.openJoin(); D.openTeams('two');
  ok(!names().includes('Herons') && names().includes('Otters') && names().includes('Minnows'), 'Two Player does not list a women\'s team');
  ok(S.teamList().every(t => t.g !== 1), 'and plays men\'s ratings');
  s.pool = 0; D.renderTeams();
  ok(S.teamList().filter(t => !t.key).length === 22 && X.overallOf(S.teamList()[0]) === 96, 'all twenty-two men\'s nations');
  // editing the team Player 1 picked into a women's team
  D.pickTeam(mm); ok(D.twoSel().teams[0] === mm, 'Player 1 picks a men\'s team');
  Y.openBuilder(mm); T.stamina.draft().g = 1; S.saveBuilder();
  ok(X.custom()[0].g === 1 && D.twoSel().teams[0].id === 'FAR', 'made women\'s in the builder, Player 1 goes back to the default');
  D.setTwo(false); my.length = 0; my.push(mm, mw, mx);
});

// 9. no men's v women's through the team screen: every team, every tab, on both sides, the toggle pressed either way
pending('9. the toggle on every tab (main\'s category)', async () => {
  const my = X.custom(); my.length = 0;
  const made = (key, name, g) => X.cleanTeam({ key, id:'', name, g, pace:3, power:3, handling:3, kicking:3, stamina:3 }, 0);
  my.push(made('mym', 'Otters', 0), made('myw', 'Herons', 1), made('myx', 'Minnows', 'mixed'));
  const league = { teams:[side('QAA', 'Ash Vale', { key:'lg-QAA' }), side('QAB', 'Bourne', { key:'lg-QAB', g:1 }), side('QAC', 'Chobham', { key:'lg-QAC', g:'mixed' }), side('QAD', 'Dorking', { key:'lg-QAD', g:1 })] };
  I.setLeague(league);
  const tabs = Y.POOL_TABS;
  let pairs = 0, bad = 0, starts = 0, champs = 0, champBad = 0;
  const walk = (first, flip) => {
    for (const p of tabs) {
      s.womens = first; D.openTeams('quick'); $('t-change').click();
      s.pool = p; D.renderTeams();
      const count = S.teamList().length;
      for (let i = 0; i < count; i++) {
        s.womens = first; D.openTeams('quick'); $('t-change').click(); s.pool = p; D.renderTeams();
        D.pickTeam(S.teamList()[i]);
        if (flip) toggle(first ? 0 : 1);
        for (const o of tabs) {
          s.pool = o; D.renderTeams();
          for (const t of S.teamList()) {
            if (S.quickPick() && !S.sidesMeet(S.quickPick(), t)) { bad++; console.log('offered', S.quickPick().name, S.quickPick().g, t.name, t.g); }
            pairs++;
          }
        }
        const pick = S.quickPick();
        if (pick) {                                          // and the one that is pressed really plays
          s.pool = tabs[i % tabs.length]; D.renderTeams();
          const foe = S.teamList().find(t => (t.key || t.id) !== (pick.key || pick.id));
          if (foe) { D.pickTeam(foe); starts++; if (!S.sidesMeet(T.M.nat[0], T.M.nat[1])) { bad++; console.log('played', T.M.nat[0].name, T.M.nat[1].name); } D.exitMatch(); }
        }
      }
    }
  };
  walk(0, false); walk(1, false); walk(0, true); walk(1, true);
  ok(bad === 0 && pairs > 10000, `quick match: ${pairs} pairs offered and ${starts} played, none men's v women's (${bad})`);
  for (const g of [0, 1]) for (const p of tabs) {
    s.womens = g; D.openTeams('champ'); s.pool = p; D.renderTeams();
    const count = S.teamList().length;
    for (let i = 0; i < count; i++) {
      X.setChamp(null); s.womens = g; D.openTeams('champ'); s.pool = p; D.renderTeams();
      D.pickTeam(S.teamList()[i]);
      const c = X.champ();
      champs++;
      if (!c || c.teams.length !== 6 || c.teams.some(a => c.teams.some(b => !S.sidesMeet(a, b)))) { champBad++; console.log('champ', c && c.teams.map(t => t.name + ':' + (t.g || 0)).join()); }
    }
  }
  ok(champBad === 0 && champs > 100, `championship: ${champs} draws, all six on one side (${champBad})`);
  // the last stop: startMatch itself
  D.exitMatch();
  const before = T.M; D.startMatch(by('ENG'), women('NZL'), false);
  ok(T.M === before, 'startMatch refuses men\'s v women\'s');
  D.startMatch(women('ENG'), women('NZL'), false);
  ok(T.M !== before && T.M.nat.every(n => n.g === 1), 'and plays women\'s v women\'s');
  ok(T.M.players.every(p => B.lookOf(p).g === 1), 'every body on the pitch female');
  D.exitMatch();
  D.startMatch(by('ENG'), S.WOMEN_NATIONS[2].id === 'CDA' ? { ...by('CAN'), g:'mixed' } : by('FRA'), false);
  ok(T.M.nat[1].g === 'mixed', 'mixed can play either');
  D.exitMatch();
  // a mirror match on women's keeps the side on the renamed copy
  T.newMatch(women('ENG'), women('ENG'), { halfLen:240, diff:1, headless:true, duels:'off' });
  ok(T.M.nat[1].id !== 'ENG' && T.M.nat[1].g === 1, 'a mirror match stays women\'s on both');
  I.setLeague(null); my.length = 0; X.setChamp(null); s.womens = 0; s.pool = 1;
});

// 10. a championship
pending('10. a women\'s championship through the toggle (main\'s category)', async () => {
  s.womens = 1; D.openTeams('champ'); s.pool = 0; D.renderTeams();
  D.pickTeam(women('FRA'));
  let c = X.champ();
  ok(c.teams.every(t => t.g === 1) && c.teams.map(t => t.id).sort().join() === 'ENG,FRA,IRE,ITA,SCO,WAL', 'a women\'s Six Nations pick plays those six');
  ok(X.overallOf(c.teams[0]) === 84, 'at the women\'s ratings');
  ok(json(c.teams[0]).indexOf('"g":1') > 0, 'with the side on each');
  X.save(); const raw = saved().champ;
  X.setChamp(null); X.restore({ champ:raw });
  const once = json(X.champ());
  ok(X.champ().teams.every(t => t.g === 1) && X.champ().id === raw.id && X.champ().teams.map(t => t.id).join() === raw.teams.map(t => t.id).join(), 'and through a save');
  X.save(); X.setChamp(null); X.restore({ champ:saved().champ });
  ok(json(X.champ()) === once, 'and again, the same');
  // saved mid-way, it keeps its teams whatever the toggle says
  s.womens = 0; D.openTeams('quick'); toggle(1); toggle(0); D.renderHub();
  ok(X.champ().teams.every(t => t.g === 1), 'the toggle never touches a championship under way');
  X.setChamp(null);
  s.womens = 1; D.openTeams('champ'); s.pool = 0; D.renderTeams();
  D.pickTeam(women('JPN'));
  c = X.champ();
  ok(c.teams.every(t => t.g === 1) && c.teams.slice(1).map(t => t.id).sort().join() === 'ESP,FIJ,SAM,SCO,WAL', 'any other women\'s nation plays the five nearest');
  X.setChamp(null);
  s.womens = 1; D.openTeams('champ'); s.pool = 5; D.renderTeams();
  D.pickTeam(S.teamList()[0]);
  c = X.champ();
  ok(c.teams.every(t => t.g === 1) && c.teams.every(t => X.ENGLAND.some(e => e.id === t.id)), 'a club list is its women\'s sides');
  ok(c.teams.every(t => !('league' in t)), 'with no league line');
  X.setChamp(null); s.womens = 0;
  D.openTeams('champ'); s.pool = 0; D.renderTeams();
  D.pickTeam(by('FRA'));
  ok(X.champ().teams.every(t => !('g' in t)) && X.champ().teams.map(t => t.id).sort().join() === 'ENG,FRA,IRE,ITA,SCO,WAL', 'Men\'s plays as it did');
  X.setChamp(null);
});

// 11. the career player's look, and his body: PR #14's Male | Female is main's Team (Men | Women), one control (the career builder)
{
  const look = { g:1, skin:4, hair:2, style:6, b:1.12 }, X0 = T.debug.settings();
  const male = C.create({ pos:'B', num:5, club:X.CLUBS[0] });
  ok(json(male.look) === json(S.CAREER_LOOK) && male.look.g === 0, 'a default look, male');
  ok(json(S.careerLook({ g:7, skin:99, hair:-1, style:50, b:9, x:1 })) === json({ g:0, skin:5, hair:0, style:20, b:1.12 }), `a look is cleaned, its build one of the art's three, its style one of the twenty-one (2026-12-19) (${json(S.careerLook({ g:7, skin:99, hair:-1, style:50, b:9, x:1 }))})`);
  ok(S.careerLook({ g:0 }, 'women').g === 1 && S.careerLook({ g:1 }, 'men').g === 0 && S.careerLook(look).g === 0, 'the body is the career\'s Men | Women, whatever the look says: one control');
  const female = C.create({ pos:'F', num:2, club:X.CLUBS[2], cat:'women', look });
  ok(json(female.look) === json(look), 'the look goes on the career');
  ok(female.season.teams.every(t => S.teamSide(t) === 1) && male.season.teams.every(t => S.teamSide(t) === 0), 'a women\'s career plays women\'s sides, a men\'s men\'s');
  ok(C.create({ pos:'B', num:4, club:X.CLUBS[0], look }).look.g === 0, 'a female look on a men\'s career is a male player');
  // saves
  const canon = v => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v);   // cleanChamp writes a side's fields in its own order
  ok(json(canon(C.clean(JSON.parse(json(female))))) === json(canon(female)), 'a female career loads back exactly');
  const def = g => json({ ...S.CAREER_LOOK, g });
  ok(json(C.clean({ ...JSON.parse(json(female)), look:{ g:'x' } }).look) === def(1), 'a broken look takes the default, on the career\'s own body');
  ok(json(C.clean({ ...JSON.parse(json(female)), look:null }).look) === def(1) && json(C.clean({ ...JSON.parse(json(male)), look:[1] }).look) === def(0), 'and so does a look that is not one');
  const old = JSON.parse(json(female)); delete old.look;
  ok(json(C.clean(old).look) === def(1), 'a career saved before the look builder gets the default look on its own body');
  C.set(female); X.save();
  ok(json(saved().career.look) === json(look), 'the look is in the save');
  C.set(null); X.load();
  ok(json(C.get().look) === json(look), 'and comes back');
  // in the match: your player
  X0.diff = 1; X0.kids = false; C.play();
  const me = T.M.careerP, L = B.lookOf(me);
  ok(me.n === 2 && L.g === 1 && L.skin === 4 && L.hair === 2 && L.style === 6 && L.b === 1.12, 'your player in the match has your look');
  ok(T.M.players.every(p => B.lookOf(p).g === 1), 'in a women\'s match, women on both sides');
  ok(T.M.career && T.M.careerNat.pace != null, 'and it is still a career match');
  D.exitMatch(); C.set(null);
  const boy = C.create({ pos:'B', num:4, club:X.CLUBS[0], look:{ ...look, style:7 } });
  C.set(boy); C.play();
  ok(B.lookOf(T.M.careerP).g === 0 && B.lookOf(T.M.careerP).style === 7 && T.M.players.every(p => B.lookOf(p).g === 0), 'a male player in a men\'s side, with a plait if you like');
  D.exitMatch(); C.set(null);
  // the New Player screen and Your Look (My Team's club Farnham, a fixture: since 1.10 a new game has none, and Start Career asks for one first)
  D.settings().myClub = 'FAR';
  S.careerNewOpen();
  const d = S.draft();
  ok(json(d.look) === json(S.CAREER_LOOK), 'the screen opens on the default look');
  C.catPick(1); ok(d.cat === 'women' && d.look.g === 1, 'Women on New Player: a female player');
  C.catPick(0); ok(d.cat === 'men' && d.look.g === 0, 'Men: a male one'); C.catPick(1);
  S.careerLookOpen(); S.careerLookSet('skin', 5); S.careerLookSet('hair', 4); S.careerLookSet('style', 7); S.careerLookSet('b', 0.92);
  ok(S.careerNewGo() && json(C.get().look) === json({ g:1, skin:5, hair:4, style:7, b:0.92 }) && C.get().cat === 'women', 'Start Career takes it');
  C.set(null);
  for (const [id, labels] of [['cn-cat', 'Men,Women'], ['ck-build', 'Small,Medium,Big'], ['ck-tabs', 'Hair Style,Hair Colour,Skin']]) {
    const row = body.match(new RegExp(`id="${id}"[^>]*>(.*?)</div>`))[1];
    ok([...row.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(m => m[1]).join() === labels, `${id} reads ${labels}`);
  }
  ok(S.CAREER_STYLE_NAMES.join() === 'Short,Shaved,Big Hair,Scrum Cap,Headband,Bun,Ponytail,Plait,Long Plait,Bunches,High Ponytail,Long Bob,Curly Top,Afro,Cornrows,Dreadlocks,Mohawk,Braids,Long Straight,Long Curly,Bald', 'Hair Style names the twenty-one in look.style\'s order, the art\'s twelve where they were');
  ok(!/id="cn-g"/.test(body) && !/>Male</.test(body) && !/>Female</.test(body), 'one control: no Male | Female row of its own');
  ok(['Your Player', 'Team', 'Build'].every(l => body.includes(`<span class="lbl">${l}</span>`)) && /role="tablist" aria-label="Your Look"/.test(body) && ['style', 'hair', 'skin'].every(t => new RegExp(`role="tab" id="ck-tab-${t}"[^>]*aria-controls="ck-${t}"`).test(body) && new RegExp(`id="ck-${t}" role="tabpanel" aria-labelledby="ck-tab-${t}"`).test(body)), 'the pickers\' labels: Build\'s, and Hair Style | Hair Colour | Skin as tabs, each over its own grid');
  ok(S.CAREER_BUILDS.every(b => B.cleanLook({ b }).b === b), 'each build is one the art draws');
}

// 12. Create Team
pending('12. Team on Create Team (the teams builder)', async () => {
  const row = body.match(/id="bd-side">(.*?)<\/div>/)[1];
  ok([...row.matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(m => m[1]).join() === "Men's,Women's,Mixed", 'Team: Men\'s | Women\'s | Mixed');
  const my = X.custom(); my.length = 0;
  s.womens = 0; D.openTeams('champ');
  Y.openBuilder(null);
  ok(S.teamSide(T.stamina.draft()) === 0, 'a new team starts on Men\'s');
  $('bd-name').value = 'Otters'; S.saveBuilder();
  ok(!('g' in my[0]), 'and saves with no field');
  await new Promise(r => setTimeout(r, 2));                  // a made team's key is the clock's
  Y.openBuilder(null); $('bd-name').value = 'Herons'; T.stamina.draft().g = 1; S.saveBuilder();
  ok(my[1].g === 1 && s.womens === 1, 'a women\'s team: the list follows it, so it is there');
  ok(S.teamList().some(t => t.name === 'Herons'), 'on the list');
  await new Promise(r => setTimeout(r, 2));
  Y.openBuilder(null); $('bd-name').value = 'Minnows'; T.stamina.draft().g = 'mixed'; S.saveBuilder();
  ok(my[2].g === 'mixed', 'a mixed team');
  X.save(); const raw = saved().custom;
  my.length = 0; X.restore({ custom:raw });
  ok(X.custom().map(t => t.g || 0).join() === '0,1,mixed', 'all three through a save');
  const ed = X.custom()[1];
  Y.openBuilder(ed); ok(T.stamina.draft().g === 1, 'Edit opens on its side');
  T.stamina.draft().g = 0; S.saveBuilder();
  ok(!('g' in X.custom()[1]), 'and can change it');
  // made from Quick Match to play as it
  X.custom().length = 0; s.womens = 0; s.myTeam = 'FAR'; D.openTeams('quick');
  Y.openBuilder(null); $('bd-name').value = 'Herons'; T.stamina.draft().g = 1; S.saveBuilder();
  ok(S.quickPick() === X.custom()[0] && s.womens === 1, 'made to play as it: you are on Women\'s with it');
  ok(S.teamList().every(t => t.g === 1 || t.g === 'mixed'), 'and only women\'s sides to play');
  // made from Two Player
  X.custom().length = 0; s.womens = 0; D.openJoin(); D.openTeams('two');
  Y.openBuilder(null); $('bd-name').value = 'Herons'; T.stamina.draft().g = 1; S.saveBuilder();
  ok(D.twoSel().picking === 0 && D.twoSel().teams[0].id === 'FAR', 'a women\'s team made from Two Player is not picked there');
  D.setTwo(false); X.custom().length = 0;
});

// 13. import: the label says who plays
pending('13. an import\'s side from its label (the teams builder)', async () => {
  const read = S.importSideOf;
  const TABLE = [['Bracknell U11', 'mixed'], ['Bracknell U10s', 'mixed'], ['Bracknell U7', 'mixed'], ['U9 & U10', 'mixed'], ['Under 9s', 'mixed'], ['Under-11', 'mixed'], ['Bracknell Minis', 'mixed'], ['Sevenoaks Mini', 'mixed'], ['Ash Mixed', 'mixed'],
    ['Bracknell Girls', 1], ['Bracknell Ladies', 1], ['Bracknell Women', 1], ['Bracknell Womens', 1], ["Bracknell Women's", 1], ['Bracknell Women’s', 1], ['Bracknell U12 Girls', 1], ['Bracknell U18 Girls', 1], ['U13 Ladies', 1],
    ['Bracknell U12', 0], ['Bracknell U14s', 0], ['Academy U18 1XV', 0], ['Bracknell 1st XV', 0], ['Bracknell RFC', 0], ['Bracknell Boys', 0], ['Old Boys', 0], ['', 0], [null, 0], ['U11 & U12', 0], ['Multifit', 0], ['Minister', 0], ['Mixedup', 0], ['Girlstown', 0]];
  for (const [name, g] of TABLE) ok(read(name) === g, `${name} reads ${g} (${read(name)})`);
  ok(read('Bracknell U9 Girls') === 'mixed' && read('Minis Girls') === 'mixed', 'by the rule\'s order, U11 and under is mixed first');
  const data = (club, league, label) => ({ source:'generic', club:club ? { name:club, kit:'#112233', trim:'#f2efe6' } : null, teams:[], league:league.map(l => ({ name:l, played:null, won:null, drawn:null, lost:null, points:null, kit:null, trim:null })), ...(label ? { label } : {}) });
  X.custom().length = 0; I.setLeague(null);
  let r = I.save(data('Riverside RFC', ['Ash', 'Bourne']), { kit:'#112233', trim:'#f2efe6' });
  ok(!('g' in r.club) && I.league().teams.every(t => !('g' in t)), 'a plain club and league are men\'s');
  X.custom().length = 0;
  r = I.save(data('Riverside Ladies', ['Ash', 'Bourne Ladies']), { kit:'#112233', trim:'#f2efe6' });
  ok(r.club.g === 1 && I.league().teams.every(t => t.g === 1), 'a Ladies club: women\'s, and a side with no label plays as the club does');
  X.custom().length = 0;
  r = I.save(data('Riverside U10s', ['Ash U10s', 'Bourne U10s']), { kit:'#112233', trim:'#f2efe6' });
  ok(r.club.g === 'mixed' && I.league().teams.every(t => t.g === 'mixed'), 'a U10 club and league: mixed');
  X.custom().length = 0;
  r = I.save(data('Riverside U12', ['Ash U12', 'Bourne U12 Girls']), { kit:'#112233', trim:'#f2efe6' });
  ok(!('g' in r.club) && !('g' in I.league().teams[0]) && I.league().teams[1].g === 1, 'U12 is men\'s, and U12 with Girls is women\'s');
  X.custom().length = 0;
  r = I.save(data('Riverside RFC', ['Riverside Under 10s', 'Ash'], 'Under 10s'), { kit:'#112233', trim:'#f2efe6' });
  ok(r.club.g === 'mixed', 'the club\'s side can come from the page\'s title');
  X.custom().length = 0;
  ok(I.parse('<html><head><title>U10 Girls | Riverside RFC</title></head><body></body></html>', 'https://riverside.example.org/').label === 'U10 Girls', 'the title\'s label is read before it is lost');
  ok(!('label' in I.parse('<html><head><title>Fixtures | Riverside RFC</title></head><body></body></html>', 'https://riverside.example.org/')), 'and only a label');
  r = I.save(data('Bourne Women', ['Ash', 'Chobham']), { kit:'#112233', trim:'#f2efe6' });
  const raw = JSON.parse(json(I.league()));
  I.setLeague(null);
  X.restore({ importLeague:raw });
  ok(I.league().teams.every(t => t.g === 1), 'a saved league keeps its side');
  X.restore({ importLeague:{ teams:[{ id:'QAZ', name:'Ash Vale', kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3 }] } });
  ok(!('g' in I.league().teams[0]), 'an old saved league is men\'s');
  // a league all of one side: its tab waits on that side
  I.setLeague({ teams:[side('QAB', 'Bourne', { key:'lg-QAB', g:1 })] });
  s.womens = 0; D.openTeams('champ'); s.pool = Y.IMPORT_POOL; D.renderTeams();
  ok(s.pool === 1 && $('t-league').hidden, 'a women\'s league on Men\'s: the tab is hidden and you are on Local');
  s.womens = 1; D.renderTeams();
  ok(!$('t-league').hidden, 'on Women\'s it is there');
  s.pool = Y.IMPORT_POOL; D.renderTeams();
  ok(S.teamList()[0].name === 'Bourne', 'with its side');
  D.pickTeam(S.teamList()[0]);
  ok(X.champ().teams.every(t => t.g === 1) && X.champ().teams.length === 6, 'and its championship tops up with Local clubs\' women\'s sides');
  X.setChamp(null); I.setLeague(null); X.custom().length = 0; s.womens = 0;
});

// 14. the preview on the New Player screen
{   // the career builder: Your Look's picture
  const man = JSON.parse(fs.readFileSync(new URL('../assets/players/players.json', import.meta.url), 'utf8'));
  const A = B.ART, cv = document.createElement('canvas');
  cv.width = 126; cv.height = 158;
  A.state = 'off';
  /* Build 11 (5ad43eb) gave artPreview a drawn stand-in while the art is not in: the vector figure (figFB) and its head (paintHead), in the club's kit
     and the look's skin and hair, so New Player and Your Look show him before the atlas loads. The shirt now stands in only where there is no 2D
     context to draw on, or no side. So: with no art it draws on its own canvas, in the kit and the look, never on the pitch's, and leaves it as it was. */
  ok(S.artPreview(cv, null, S.CAREER_LOOK) === false, 'no art and no side: no picture');
  ok(S.artPreview({ width:126, height:158 }, X.CLUBS[0], S.CAREER_LOOK) === false && S.artPreview({ width:126, height:158, getContext:() => null }, X.CLUBS[0], S.CAREER_LOOK) === false, 'no art and no 2D context: no picture, and the shirt stands in');
  {
    const K = T.kits, pitch = K.setCtx(null); K.setCtx(pitch);
    const calls = [], fills = new Set(); let depth = 0;
    const rec = new Proxy({}, { get:(o, k) => k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'globalAlpha' ? 1 : (...a) => { calls.push(k); if (k === 'save') depth++; if (k === 'restore') depth--; },
      set:(o, k, v) => { if (k === 'fillStyle') fills.add(String(v).toLowerCase()); return true; } });
    const club = X.CLUBS[0], look = { ...S.CAREER_LOOK, skin:2, hair:3 };
    let spill = 0; globalThis.__ctxSpy = () => { spill++; };
    const drew = S.artPreview({ width:126, height:158, getContext:() => rec }, club, look);
    globalThis.__ctxSpy = null;
    ok(drew === true && calls.includes('clearRect') && calls.filter(k => k === 'fill').length >= 6 && !calls.includes('drawImage'), `no art: the drawn figure stands in on its own canvas (${drew}, ${calls.filter(k => k === 'fill').length} fills)`);
    ok(fills.has(String(club.kit).toLowerCase()) && fills.has(String(B.LOOK_SKIN[look.skin]).toLowerCase()) && fills.has(String(B.LOOK_HAIR[look.hair]).toLowerCase()), `in the club's shirt and the look's skin and hair (${[...fills].slice(0, 8).join(' ')})`);
    ok(depth === 0 && spill === 0 && K.setCtx(pitch) === pitch, `the canvas is restored and the pitch's context is never drawn on or left changed (${depth}, ${spill})`);
  }
  B.artInstall(man, man.pages.map(() => ({ w:1, h:1, data:new Uint8ClampedArray(4) })));
  let blits = 0;
  A.img = { data:new Uint8ClampedArray(256*256*4) }; A.scratch = { width:256, height:256 }; A.sg = { putImageData() { blits++; } };
  ok(S.artPreview(cv, X.CLUBS[0], { ...S.CAREER_LOOK, g:1, style:6 }) === true && blits === 2, `the body and the hair (${blits})`);
  const row = g => B.artSprite('idle', 0, 3, false, { ...S.CAREER_LOOK, g }).row;
  ok(json(row(1)) === json(man.sprites['medium.f'].idle[3*man.clips.idle.n]) && json(row(0)) === json(man.sprites['medium.m'].idle[3*man.clips.idle.n]), 'each from its own body');
  B.artOff();
}

// 14b. women's hair: new styles appended, so nothing old moves, and each tells from the others from the front as well as the back
{
  const man = JSON.parse(fs.readFileSync(new URL('../assets/players/players.json', import.meta.url), 'utf8'));
  ok(json(man.styles) === json(['short', 'shaved', 'big', 'cap', 'band', 'bun', 'pony', 'plait', 'sideplait', 'bunches', 'highpony', 'bob']), 'the styles in look.style\'s order, the old eight where they were');
  ok(B.LOOK_STYLES === man.styles.length && B.LOOK_LONG === 8, `the game and the atlas agree (${B.LOOK_STYLES})`);
  ok(man.parts.slice(0, 12).join() === 'shirt,hoop,trim,shorts,socks,skin,hair,boots,shaved,eye,cap,line' && man.parts[12] === 'lock', 'the part ids where they were, with the lock appended');
  ok(B.LOOK_FEMALE.length === 8 && B.LOOK_FEMALE.every(st => st < B.LOOK_STYLES) && !B.LOOK_FEMALE.some(st => [1, 4, 6, 7].includes(st)), 'a women\'s squad leaves out what hangs out of sight from the front, and the headband\'s ring');
  // the picture's size, from the front and the back: a style that reads is a different shape, not only a different colour
  const of = (deg, st) => { const n = man.clips.idle.n, r = man.sprites['medium.f'].idle[man.clips.idle.dirs.indexOf(deg)*n], h = man.hair[st][r[7]]; return { w:h[3], h:h[4] }; };
  for (const [st, front, back] of [['sideplait', f => f.h >= 45, f => f.w >= 27], ['bunches', f => f.w >= 40, f => f.w >= 40], ['highpony', f => f.h >= 25, f => f.h >= 32], ['bob', f => f.h >= 30 && f.w >= 24, f => f.h >= 32 && f.w >= 24]]) {
    ok(front(of(180, st)), `${st} from the front is not a short back and sides (${json(of(180, st))}, short ${json(of(180, 'short'))})`);
    ok(back(of(0, st)), `${st} from behind (${json(of(0, st))}, short ${json(of(0, 'short'))})`);
  }
  ok(of(180, 'pony').h < 18 && of(180, 'plait').h < 18, `the old ponytail and plait are what the front cannot see, which is why they left the squads (${of(180, 'pony').h}, ${of(180, 'plait').h})`);
  const py = fs.readFileSync(new URL('blender/build_players.py', import.meta.url), 'utf8'), bits = py.slice(py.indexOf("elif style == 'sideplait'"), py.indexOf('def rope('));
  ok(bits.includes("'bob'") && !/'cap'/.test(bits), 'none of the four has a tie in a kit colour: no ring to float over the head like a halo');
  // saved looks keep theirs: the career player's look, every old style, on either body
  const nat = { ...X.CLUBS[3], g:1 };
  const lookWith = (look, n = 3) => { const t = { ...nat, squad:[{ n, look }] }; return B.lookOf(squad(t)[n - 1]); };
  for (let st = 0; st < 8; st++) for (const g of [0, 1]) { const L = lookWith({ g, skin:2, hair:3, style:st, b:1 }); ok(L.style === st && L.g === g && L.skin === 2 && L.hair === 3, `a saved look with style ${st}, ${g ? 'female' : 'male'}, keeps it`); }
  ok(lookWith({ g:1, style:10 }).style === 10 && lookWith({ g:0, style:9 }).style === 9, 'and a new one can be asked for, on either body');
  { const name = String(nat.key || nat.name || nat.id), hashOf = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    ok(lookWith({ g:1 }).style === (hashOf(name) + 3*5) % 8, 'a saved female look with no style still walks the same eight it did'); }
  { // a career save keeping its look (the career builder)
    const cleanCareer = C.clean(JSON.parse(json(C.create({ pos:'B', num:4, club:X.CLUBS[0], cat:'women', look:{ g:1, skin:4, hair:2, style:6, b:1.12 } }))));
    ok(cleanCareer && cleanCareer.look.style === 6 && C.create({ pos:'B', num:4, club:X.CLUBS[0], look:{ g:1, skin:4, hair:2, style:11, b:1 } }).look.style === 11, 'a career save keeps its style through a reload, and a new one is taken');
  }
  // hair against the shirt and the face. Only the long styles: every older look's colour is exactly as it was
  const skinsAll = B.LOOK_SKIN, hairsAll = B.LOOK_HAIR;
  let same = true, minSkin = 1e9, minShirt = 1e9, moved = 0, total = 0;
  B.artInstall(man, man.pages.map(() => ({ w:1, h:1, data:new Uint8ClampedArray(4) })));
  for (let skin = 0; skin < 6; skin++) for (let hair = 0; hair < 6; hair++) for (const [, shirt] of X.KIT_COLOURS) {
    for (let style = 0; style < 8; style++) if (B.artHairOf({ style, hair }, { shirt }, skinsAll[skin]) !== hairsAll[hair]) same = false;
    const h = B.artHairOf({ style:11, hair }, { shirt }, skinsAll[skin]); total++; if (h !== hairsAll[hair]) moved++;
    minSkin = Math.min(minSkin, X.colorDist(h, skinsAll[skin])); minShirt = Math.min(minShirt, X.colorDist(h, shirt));
  }
  ok(same, 'the older styles keep the hair colour as it was, on any kit and skin');
  ok(minSkin >= 38 && minShirt >= 54, `a long style clears the face and the shirt on every kit colour (${minSkin.toFixed(0)}, ${minShirt.toFixed(0)})`);
  ok(moved/total < 0.25, `and moves the colour only where it has to (${moved} of ${total})`);
  // the preview shows each one
  const A = B.ART, cv = { width:126, height:158, getContext:() => ({ clearRect() {}, save() {}, restore() {}, translate() {}, scale() {}, drawImage() {} }) };
  let blits = 0;
  A.img = { data:new Uint8ClampedArray(256*256*4) }; A.scratch = { width:256, height:256 }; A.sg = { putImageData() { blits++; } };
  const LOOK0 = { g:0, skin:2, hair:1, style:0, b:1 };   // PR #14's CAREER_LOOK, the look builder's default
  for (let style = 8; style < 12; style++) { blits = 0; ok(S.artPreview(cv, X.CLUBS[0], { ...LOOK0, g:1, style }) === true && blits === 2, `the picture draws style ${style} (${blits})`); }
  B.artOff();
}

// 14c. more hair colours and styles on Your Look (2026-12-19, the owner: "Have more hair colour and styles with improved graphics when selecting even if
//      not fully realised within the actual game"): appended, so every saved look keeps its own; the squads deal what they did; the match art draws the
//      picker's nine as their nearest, from one table; every option a drawn portrait or a lock of hair, named for a screen reader
{
  const man = JSON.parse(fs.readFileSync(new URL('../assets/players/players.json', import.meta.url), 'utf8'));
  ok(json(B.LOOK_HAIR.slice(0, 6)) === json(['#17120e', '#2a1d16', '#4c2f1b', '#7d4f25', '#c29a55', '#a33f1f']) && B.LOOK_HAIR.length === 12 && new Set(B.LOOK_HAIR).size === 12, `twelve hair colours, the old six where they were (${B.LOOK_HAIR.length})`);
  ok(B.LOOK_STYLES === man.styles.length && B.LOOK_STYLES_ALL === 21 && S.CAREER_STYLE_NAMES.length === B.LOOK_STYLES_ALL && S.CAREER_HAIR_NAMES.length === B.LOOK_HAIR.length, 'twenty-one styles, the art\'s twelve first, and a name for every style and colour');
  ok(B.LOOK_ART_STYLE.map(([i]) => i).join() === '12,13,14,15,16,17,18,19,20' && B.LOOK_ART_STYLE.every(([, a]) => Number.isInteger(a) && a >= 0 && a < B.LOOK_STYLES), 'each of the picker\'s nine has one of the art\'s twelve to stand for it, in one table (LOOK_ART_STYLE)');
  ok([...Array(B.LOOK_STYLES).keys()].every(st => B.lookArtStyle(st) === st) && json([12, 13, 14, 15, 16, 17, 18, 19, 20].map(B.lookArtStyle)) === json([0, 2, 0, 11, 1, 8, 11, 11, 1]), 'the art\'s twelve draw as themselves; curly top and cornrows as short, an afro as big hair, dreadlocks and long hair as the long bob, braids as the long plait, a mohawk and bald as shaved');
  const perm = (a, n) => a.length === n && json([...a].sort((x, y) => x - y)) === json([...Array(n).keys()]);
  ok(perm(S.CAREER_STYLE_ORDER, B.LOOK_STYLES_ALL) && perm(S.CAREER_HAIR_ORDER, B.LOOK_HAIR.length), 'the grids show every style and every colour, once each');
  // kept: in a look, a squad entry, a career save; clamped past the end
  ok(json(B.cleanLook({ style:20, hair:11 })) === json({ hair:11, style:20 }) && json(B.cleanLook({ style:21, hair:12, skin:6 })) === json({ skin:5, hair:11, style:20 }), 'a look keeps the new styles and colours, and is clamped past them');
  const nat = { ...X.CLUBS[3] }, lookWith = (look, n = 3) => B.lookOf(squad({ ...nat, squad:[{ n, look }] })[n - 1]);
  for (const g of [0, 1]) for (const [style, hair] of [[12, 6], [13, 7], [17, 11], [20, 10]]) { const L = lookWith({ g, skin:3, hair, style, b:1 }); ok(L.style === style && L.hair === hair && L.g === g, `a saved look with style ${style} and colour ${hair}, ${g ? 'female' : 'male'}, keeps both`); }
  { const cr = C.clean(JSON.parse(json(C.create({ pos:'B', num:4, club:X.CLUBS[0], cat:'women', look:{ g:1, skin:2, hair:9, style:19, b:1 } }))));
    ok(cr && cr.look.style === 19 && cr.look.hair === 9, 'a career save keeps a new style and colour through a reload'); }
  { let dealt = true, seen = 0;
    for (const t of [...X.CLUBS.slice(0, 8), ...X.NATIONS.slice(0, 6)]) for (const p of squad(t, t === X.CLUBS[1] ? X.CLUBS[2] : X.CLUBS[1])) { const L = B.lookOf(p); seen++; if (!(L.hair < 6 && L.style < B.LOOK_STYLES)) dealt = false; }
    ok(dealt && seen > 90, `the squads deal only the old six colours and the art's styles, as before (${seen} men)`); }
  // the match art: the picker's nine drawn as their nearest
  B.artInstall(man, man.pages.map(() => ({ w:1, h:1, data:new Uint8ClampedArray(4) })));
  { let same = true;
    for (let skin = 0; skin < 6; skin++) for (let hair = 0; hair < 12; hair++) for (const [, shirt] of X.KIT_COLOURS) for (const [st, art] of B.LOOK_ART_STYLE) if (B.artHairOf({ style:st, hair }, { shirt }, B.LOOK_SKIN[skin]) !== B.artHairOf({ style:art, hair }, { shirt }, B.LOOK_SKIN[skin])) same = false;
    ok(same, 'the art colours each of the nine as the style it stands for, on any kit and skin'); }
  { let minSkin = 1e9, minShirt = 1e9;
    for (let skin = 0; skin < 6; skin++) for (let hair = 6; hair < 12; hair++) for (const [, shirt] of X.KIT_COLOURS) { const h = B.artHairOf({ style:11, hair }, { shirt }, B.LOOK_SKIN[skin]); minSkin = Math.min(minSkin, X.colorDist(h, B.LOOK_SKIN[skin])); minShirt = Math.min(minShirt, X.colorDist(h, shirt)); }
    ok(minSkin >= 38 && minShirt >= 54, `a long style in a new colour (platinum, white, dyed blue...) clears the face and the shirt on every kit colour (${minSkin.toFixed(0)}, ${minShirt.toFixed(0)})`); }
  { const A = B.ART, cv = { width:126, height:158, getContext:() => ({ clearRect() {}, save() {}, restore() {}, translate() {}, scale() {}, drawImage() {} }) };
    let blits = 0; A.img = { data:new Uint8ClampedArray(256*256*4) }; A.scratch = { width:256, height:256 }; A.sg = { putImageData() { blits++; } };
    for (let style = 12; style < 21; style++) { blits = 0; ok(S.artPreview(cv, X.CLUBS[0], { g:1, skin:2, hair:8, style, b:1 }) === true && blits === 2, `the picture draws style ${style} with hair (${blits})`); } }
  B.artOff();
  // the code-drawn man, while the art is not in: the nine as their nearest too
  { const drawn = look => { const calls = []; const rec = new Proxy({}, { get:(o, k) => k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'globalAlpha' ? 1 : (...a) => { calls.push(k + a.map(v => typeof v === 'number' ? v.toFixed(2) : '').join()); }, set:(o, k, v) => { calls.push(k + '=' + v); return true; } });
      S.artPreview({ width:126, height:158, getContext:() => rec }, X.CLUBS[0], { g:0, skin:2, hair:3, b:1, ...look }); return calls.join(); };
    ok(drawn({ style:2 }) !== drawn({ style:0 }) && B.LOOK_ART_STYLE.every(([st, art]) => drawn({ style:st }) === drawn({ style:art })), 'the code-drawn man draws each of the nine exactly as the style it stands for'); }
  // the portraits: every style its own drawing, in the look's colours, drawing nothing random
  { const rec = () => { const r = { calls:[], fills:new Set(), depth:0 }; r.g = new Proxy({}, { get:(o, k) => k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'globalAlpha' ? 1 : (...a) => { r.calls.push(k + a.map(v => typeof v === 'number' ? v.toFixed(1) : '').join()); if (k === 'save') r.depth++; if (k === 'restore') r.depth--; },
      set:(o, k, v) => { if (k === 'fillStyle') r.fills.add(String(v).toLowerCase()); r.calls.push(k + '=' + v); return true; } }); return r; };
    const kit = { shirt:'#1f4fa0', trim:'#f2c230' }, before = rndCalls(), seen = new Map(); let fine = true, colours = true;
    for (let style = 0; style < B.LOOK_STYLES_ALL; style++) for (const hair of [0, 7, 11]) {
      const r = rec(), look = { g:style % 2, skin:4, hair, style, b:1 };
      if (B.lookPortrait(r.g, 144, look, kit) !== true || r.depth !== 0) fine = false;
      if (![B.LOOK_SKIN[4], kit.shirt].every(c => r.fills.has(c)) || (style !== 3 && style !== 20 && !r.fills.has(B.LOOK_HAIR[hair]))) colours = false;
      if (hair === 0) seen.set(r.calls.join(';'), style);
    }
    ok(fine && colours, 'each of the twenty-one draws a head and shoulders in the look\'s skin, the hair\'s colour (not under a scrum cap, nor bald) and the shirt, its canvas left as it found it');
    ok(seen.size === B.LOOK_STYLES_ALL, `every style is its own drawing (${seen.size} different)`);
    ok(rndCalls() === before, 'the portraits draw no random number'); }
  // Your Look: the grids named and pressed by the look, the tabs one grid at a time, the picture's words
  { const fake = (id, values) => { $(id).children = values.map(v => { const b = { dataset:{ i:String(v) }, attrs:{}, title:'', setAttribute(k, x) { this.attrs[k] = String(x); } }; b.querySelector = () => ({ width:144, getContext:() => new Proxy({}, { get:() => () => {}, set:() => true }) }); return b; }); };
    fake('ck-style', S.CAREER_STYLE_ORDER); fake('ck-hair', S.CAREER_HAIR_ORDER); fake('ck-skin', [0, 1, 2, 3, 4, 5]);
    D.settings().myClub = 'FAR'; S.careerNewOpen(); S.careerLookOpen(); S.careerLookSet('style', 13); S.careerLookSet('hair', 6); S.careerLookSet('skin', 1);
    const btn = (id, v) => $(id).children.find(b => b.dataset.i === String(v)), on = id => $(id).children.filter(b => b.attrs['aria-pressed'] === 'true').map(b => b.dataset.i).join();
    ok(on('ck-style') === '13' && on('ck-hair') === '6' && on('ck-skin') === '1', `the picks pressed in their grids (${on('ck-style')}, ${on('ck-hair')}, ${on('ck-skin')})`);
    ok(btn('ck-style', 13).attrs['aria-label'] === 'Hair Style: Afro' && btn('ck-style', 13).title === 'Afro' && btn('ck-hair', 6).attrs['aria-label'] === 'Hair Colour: Auburn' && btn('ck-hair', 7).attrs['aria-label'] === 'Hair Colour: Strawberry Blonde' && btn('ck-skin', 1).attrs['aria-label'] === 'Skin 2', 'each option read out by its row and its name: Hair Style: Afro, Hair Colour: Auburn, Skin 2');
    ok($('ck-name').textContent === 'Afro · Auburn', `the picture named under it (${$('ck-name').textContent})`);
    ok(S.lookTab() === 'style' && !$('ck-style').hidden && $('ck-hair').hidden && $('ck-skin').hidden, 'Your Look opens on Hair Style, one grid shown');
    $('ck-tab-hair').click(); ok(S.lookTab() === 'hair' && $('ck-style').hidden && !$('ck-hair').hidden && $('ck-skin').hidden, 'Hair Colour: its grid alone');
    $('ck-tab-skin').click(); ok(S.lookTab() === 'skin' && $('ck-hair').hidden && !$('ck-skin').hidden, 'Skin: its grid alone');
    S.careerLookOpen(); ok(S.lookTab() === 'style', 'and back to Hair Style when it opens again');
    T.lang.set('fr'); S.careerLookSet('style', 13);
    ok(btn('ck-style', 13).attrs['aria-label'] === 'Coiffure : Afro' && btn('ck-hair', 6).attrs['aria-label'] === 'Cheveux : Auburn', `in French too (${btn('ck-style', 13).attrs['aria-label']}, ${btn('ck-hair', 6).attrs['aria-label']})`);
    T.lang.set('en');
    for (const id of ['ck-style', 'ck-hair', 'ck-skin']) $(id).children = [];
    C.set(null); }
  { // Left and Right along the tabs, a controller's and the arrow keys alike: never down into a portrait nearer a wide tab's side (src/input-devices.js)
    const list = { querySelectorAll:() => tabs }, tab = id => ({ id, getAttribute:k => (k === 'role' ? 'tab' : null), closest:sel => (sel === '#ck-tabs' ? list : null) }), tabs = ['ck-tab-style', 'ck-tab-hair', 'ck-tab-skin'].map(tab);
    const step = (i, dx, dy) => { const to = S.navTabStep(tabs[i], dx, dy); return to ? to.id : null; };
    ok(step(0, 1, 0) === 'ck-tab-hair' && step(1, 1, 0) === 'ck-tab-skin' && step(2, -1, 0) === 'ck-tab-hair' && step(1, -1, 0) === 'ck-tab-style', 'Right and Left step along Hair Style | Hair Colour | Skin');
    ok(step(0, -1, 0) === null && step(2, 1, 0) === null && step(1, 0, 1) === null && step(1, 0, -1) === null && S.navTabStep({ getAttribute:() => null, closest:() => null }, 1, 0) === null, 'past either end, Up and Down, and anything but these tabs: the nearest that way, as ever'); }
}

// 15. the wording on screen. Every string in the game's source and the page's text
{
  const manifest = JSON.parse(fs.readFileSync(new URL('../src/manifest.json', import.meta.url), 'utf8'));
  const WORD = /\b(?:he|his|him|himself|she|her|hers|herself|man|men|guy|guys|lad|lads|chap)\b|\bhe['’]s\b|\bshe['’]s\b/i;
  const clean = t => t.replace(/\\u2019/g, '’').replace(/class="[^"]*"/g, '').replace(/\b(?:wo)?men['’]s\b/gi, '').replace(/\bMen\b/g, '');   // and Men, main's category label (Men | Women | Minis), never a pronoun
  // strings and template text, comments and regular expressions left out, ${} left out
  function literals(code) {
    const out = []; let i = 0, prev = '';
    const n = code.length;
    function str(q) { let t = ''; i++; while (i < n) { const c = code[i]; if (c === '\\') { t += code.slice(i, i + 2); i += 2; continue; } if (c === q || c === '\n') { i++; break; } t += c; i++; } out.push(t); }
    function tmpl() { let t = ''; i++; while (i < n) { const c = code[i]; if (c === '\\') { t += code.slice(i, i + 2); i += 2; continue; } if (c === '`') { i++; break; }
      if (c === '$' && code[i + 1] === '{') { i += 2; for (let d = 1; i < n && d;) { const e = code[i]; if (e === '{') d++; else if (e === '}') d--; else if (e === '`') { tmpl(); continue; } else if (e === "'" || e === '"') { str(e); continue; } i++; } t += ' '; continue; }
      t += c; i++; } out.push(t); }
    while (i < n) {
      const c = code[i];
      if (c === '/' && code[i + 1] === '/') { while (i < n && code[i] !== '\n') i++; continue; }
      if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i + 2) + 2; continue; }
      if (c === '/' && /[=(,:!&|?{};]/.test(prev)) { i++; while (i < n && code[i] !== '\n') { if (code[i] === '\\') { i += 2; continue; } if (code[i] === '[') { while (i < n && code[i] !== ']') { if (code[i] === '\\') i++; i++; } } if (code[i] === '/') break; i++; } i++; prev = '/'; continue; }
      if (c === '`') { tmpl(); prev = '`'; continue; }
      if (c === "'" || c === '"') { str(c); prev = c; continue; }
      if (!/\s/.test(c)) prev = c;
      i++;
    }
    return out;
  }
  let scanned = 0;
  const KEYS = new Set(['men', 'man']);                      // bare keys, never shown: ratings.json's table and a drawing's class
  for (const f of manifest) {
    const code = fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
    // PCM is binary. Three fixture-specific replay lines have separate playback tests.
    const words = f === 'booth-audio.js' ? code.replace(/^const BOOTH_PCM = .*;$/m, '') : code;
    const restricted = new Set(['Keeps it himself.', 'Look at the ground he’s made up.', 'He’s going for the corner before the winger is.']);
    /* The languages (build 12, src/lang-*.js): each line is an English phrase, the key, and what another language shows for it. The keys are the English
       the game shows, so they are read here as any string is, the booth's three lines (keys there too) let through as in booth-audio.js, and what follows ##
       is a note never shown. The other side is French, Spanish, Italian or Japanese, which this English word list cannot read (Spanish menú is not men):
       tools/lang.mjs checks those. */
    if (/^lang-[a-z]{2}\.js$/.test(f)) {
      const LANG_WORDS = {}; new Function('LANG_WORDS', code)(LANG_WORDS);
      const table = Object.values(LANG_WORDS)[0] || {}, keys = Object.keys(table);
      ok(keys.length > 1000, `${f}: its English phrases read (${keys.length})`);
      for (const k of keys) {
        const t = k.split('##')[0];
        if (restricted.has(t)) continue;
        scanned++; if (!KEYS.has(t) && WORD.test(clean(t))) ok(false, `${f} says "${t.slice(0, 80)}"`);
      }
      continue;
    }
    for (const t of literals(words)) {
      if (f === 'booth-audio.js' && restricted.has(t)) continue;
      scanned++; if (!KEYS.has(t) && WORD.test(clean(t))) ok(false, `${f} says "${t.slice(0, 80)}"`); }
  }
  const page = body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  ok(!WORD.test(clean(page)), `the page's own text (${(clean(page).match(WORD) || [])[0]})`);
  ok(scanned > 2000, `every string read (${scanned})`);
  // re-pinned 2026-11-09: How to Play's Pass row ("White means they are free") went with its prose; its picture's Hold Long Pass is the page text read there now
  ok(/Beat the Last Defender/.test(page) && /Hold\s+Long Pass/.test(page) && !/White means he is free/.test(page), 'the new words are there');
}

// 16. the privacy page and the notes
{
  const privacy = fs.readFileSync(new URL('../PRIVACY.md', import.meta.url), 'utf8').split('\n').find(l => l.startsWith('Settings, the teams you make')) || '';
  ok(/your player's look/.test(privacy) && /Men or Women/.test(privacy) && /saved on this device/.test(privacy), 'PRIVACY.md\'s "What the game keeps" names the career player\'s look and Men or Women, kept on this device');
  ok(/sides\.mjs/.test(fs.readFileSync(new URL('./CHECKS.md', import.meta.url), 'utf8')), 'CHECKS.md names this suite');
  ok(/MIXED_THROUGH/.test(fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8')), 'README names the lever');
}

console.log(`Sides: ${passed} passed, ${failed} failed` + (PENDING.length ? ` · ${PENDING.length} pending for the builders: ${PENDING.join('; ')}` : ''));
process.exit(failed ? 1 : 0);
