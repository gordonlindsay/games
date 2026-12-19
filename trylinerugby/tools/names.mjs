// Name Your Squad and the name check (1.11, src/names.js): the check against every entry and its disguises, real names and every side in
// the game let through; a made team's names cleaned, saved only once set, kept out of a championship's copy; the builder's card; the
// banners naming a named man, and nobody else; nothing drawn at random; nothing sent. Exits 1 on any failure.
// node tools/names.mjs            (SEED=31 unless set; VERBOSE=1 lists every check)
process.env.SEED ??= '31';
import fs from 'node:fs';
const { T, reseed } = await import('./harness.mjs');
const N = T.names, X = T.teams, S = T.store, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const words = k => N.LIST[k].split(' ').map(N.ROT);

// 1. the lists
{
  const all = ['stem', 'exact', 'code'].flatMap(words);
  ok(all.every(w => /^[a-z]+$/.test(w)), 'every entry is lower-case letters only');
  const long = [...words('stem'), ...words('exact')];
  ok(new Set(long).size === long.length && new Set(words('code')).size === words('code').length, 'no entry twice in a list');
  ok(words('code').every(w => w.length === 3), 'the short names\' list is three letters each');
  ok(words('stem').length + words('exact').length >= 60 && words('stem').length + words('exact').length <= 100, `a light list: ${words('stem').length + words('exact').length} words (60 to 100)`);
  ok([...N.ALLOW].every(w => !all.includes(w)), 'nothing allowed is also listed');
  // Encoded PCM is binary. Keep captions, keys and all executable text in the scan.
  const game = read('game.js').replace(/^const BOOTH_PCM = (.*);$/m, (_, json) => {
    const clips = JSON.parse(json);
    if (!Object.values(clips).every(v => /^[A-Za-z0-9+/]+={0,2}$/.test(v))) throw Error('Unexpected PCM data');
    return JSON.stringify(Object.keys(clips));
  }).replace(/LANG_WORDS\.\w+ = \{[^]*?\n\};/g, '').toLowerCase();   // the language tables are other languages' own words (French 'de retard' is behind): the list's entries are English
  const plain = [...words('stem'), ...words('exact')].filter(w => w.length > 3 && new RegExp('\\b' + w + '\\b').test(game));
  ok(!plain.length, `game.js holds no entry as a plain word${plain.length ? ': ' + plain.length + ' found' : ''}`);
}

// 2. every entry and its disguises are turned away
{
  const title = w => w[0].toUpperCase() + w.slice(1);
  const leet = w => w.replace(/o/g, '0').replace(/i/g, '1').replace(/e/g, '3').replace(/a/g, '4').replace(/s/g, '5');
  const forms = w => [w, title(w), w.toUpperCase(), leet(w), w[0] + w[1].repeat(3) + w.slice(2), [...w].join('.'), [...w].join(' '), [...w].join('-'), 'Big ' + title(w), title(w) + '!', w.replace(/a/g, '@').replace(/s/g, '$'), 'Ü' + w].filter((f, i) => i !== 11);
  const missed = [];
  for (const w of [...words('stem'), ...words('exact')]) for (const f of forms(w)) if (N.ok(f)) missed.push(w.length + ':' + f.length);
  ok(!missed.length, `every word is turned away as typed, in capitals, with digits and symbols for letters, a letter repeated, dotted, spaced and hyphenated, and inside a longer name (${missed.length} let through)`);
  const stemMiss = words('stem').flatMap(w => ['s', 'er', 'ing', 'head', 'face'].map(e => w + e)).filter(f => N.ok(f));
  ok(!stemMiss.length, `a stem with an ending is turned away (${stemMiss.length} let through)`);
  const exactMiss = words('exact').map(w => w + 's').filter(f => N.ok(f));
  ok(!exactMiss.length, `a word's plural is turned away (${exactMiss.length} let through)`);
  const codeMiss = words('code').filter(c => N.ok(c.toUpperCase(), 'code'));
  ok(!codeMiss.length, `every listed short name is turned away as a short name (${codeMiss.length} let through)`);
  ok(words('code').some(c => N.ok(c.toUpperCase())), 'and the short names\' list is for short names only, not every name');
  ok(!N.ok('Sh1t') && !N.ok('Dickhead') && !N.ok('s h i t'), 'the plan\'s own examples: Sh1t, Dickhead and s h i t are turned away');
  ok(N.ALLOW.size && [...N.ALLOW].every(w => { const r = [...words('stem')].some(s => new RegExp('^' + [...s].map(c => c + '+').join('') + '(?:s|es|er|ers|ed|ing|in|y|ey|ie|ies|head|heads|face|hole|holes|bag|wit|wad|stick)?$').test(w)); return r && N.ok(w); }), 'each allowed name would be caught without the allow list, and is let through with it');
}

// 3. real names, and every name in the game, are let through
{
  const real = ['Smith', 'Jones', "O'Brien", 'Smith-Jones', 'Ng', 'Mo', 'Dick', 'Dickens', 'Dicky', 'Cockburn', 'Cockerill', 'Hancock', 'Hitchcock', 'Babcock', 'Butt', 'Cox', 'Cumming', 'Cummings', 'Cumberbatch', 'Sexton', 'Scunthorpe', 'Penistone', 'Bumstead', 'Yamashita', 'Twatt', 'Nazir', 'Pissarides', 'Wankel', 'Bobby', 'Pop', 'Fagan', 'Spicer', 'Assad', 'Titus', 'Shaggy', 'Cocky', 'Willy', 'Fanny', 'Smudge', 'Tank', 'Bulldozer', 'Johnno', 'Sanderson', 'Lascelles', 'Matsushita', 'Kuntz', 'Pakistan', 'Raper', 'Slutsky', 'Hooker', 'Prop', 'Mauler', 'Basher'];
  const turned = real.filter(n => !N.ok(n));
  ok(!turned.length, `real names and nicknames are let through (${turned.join(', ') || 'all ' + real.length})`);
  const sides = [...X.ALL_TEAMS, ...X.NATIONS, ...X.natList('women'), ...T.locker.LEGENDS];
  const badName = sides.filter(t => !N.ok(t.name)), badId = sides.filter(t => t.id && /^[A-Z]{3}$/.test(t.id) && !N.ok(t.id, 'code'));
  ok(!badName.length, `every side's name in the game is let through (${sides.length}${badName.length ? '; turned away: ' + badName.map(t => t.name).join(', ') : ''})`);
  ok(!badId.length, `every side's short name in the game is let through as a short name${badId.length ? ': ' + badId.map(t => t.id).join(', ') : ''}`);
  ok(T.sduel.SDUEL.names.every(n => N.ok(n)) && N.ok('My Team') && N.ok('') && N.ok(null), 'the duel\'s Player 1 and Player 2, My Team and an empty name are let through');
}

// 4. cleaning a squad
{
  ok(N.entry(null) === null && N.entry({}) === null && N.entry({ s:'  ' }) === null && N.entry('Smith') === null, 'nothing, or nothing typed, is no entry');
  ok(JSON.stringify(N.entry({ s:'  smith  ', k:'' })) === '{"s":"smith"}' && JSON.stringify(N.entry({ k:'Smudge' })) === '{"k":"Smudge"}', 'a surname alone, or a nickname alone');
  ok(N.entry({ s:'Abcdefghijklmnop' }).s.length === 12 && N.entry({ k:'Abcdefghijklmnop' }).k.length === 10, 'a surname is 12 letters at most, a nickname 10');
  ok(N.entry({ s:'Sm1th <b>' }).s === 'Smth b' && N.entry({ s:'José' }).s === 'José' && N.entry({ s:'D\'Arcy-Lee' }).s === "D'Arcy-Lee", 'letters in any script, an apostrophe, a hyphen and spaces; digits and markup dropped');
  ok(N.clean(null) === null && N.clean([]) === null && N.clean([null, {}]) === null && N.clean('x') === null, 'no names is no squad');
  const sq = N.clean([{ s:'Smith' }, null, { k:'Tank' }, 5, 'x', null, null, { s:'Eighth' }]);
  ok(sq.length === N.SIZE && sq[0].s === 'Smith' && sq[1] === null && sq[2].k === 'Tank' && sq[3] === null && sq[4] === null, 'seven slots, anything broken left empty, an eighth dropped');
  ok(N.count(sq) === 2 && N.count(null) === 0, 'and counted');
}

// 5. saved on the made team only, and only once set
{
  const base = { name:'Old Boys', key:'my1', kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:2, stamina:3 };
  const plain = X.cleanTeam(base, 0);
  ok(!('names' in plain), 'a team without names saves no names field');
  ok(JSON.stringify(X.cleanTeam({ ...base, names:[null, null] }, 0)) === JSON.stringify(plain), 'and one with only empty slots saves exactly as one without');
  const named = X.cleanTeam({ ...base, names:[{ s:'Smith', k:'Smudge' }, null, null, null, { s:'Jones' }] }, 0);
  ok(named.names && named.names[0].k === 'Smudge' && named.names[4].s === 'Jones' && named.names.length === 7, 'a named team keeps its seven slots');
  ok(JSON.stringify(X.cleanTeam(JSON.parse(JSON.stringify(named)), 0)) === JSON.stringify(named), 'and reads back as it saved');
  ok(X.cleanTeam({ ...base, names:[{ s:'Fuuuck' }] }, 0).names[0].s === 'Fuuuck', 'a save is never checked as it loads: what was saved reads as it was');
  ok(!('names' in N.champSide(named)) && N.champSide(named).name === 'Old Boys' && N.champSide(named).key === 'my1', 'a championship\'s copy of the team carries no names');
  ok(!('names' in T.stamina.cleanSide(named)), 'nor does a cup\'s or a career\'s (cleanSide)');
}

// 6. the builder: the team's name and short name, and the squad's card
{
  S.setTier(null);
  const before = X.custom().length;
  T.stamina.openBuilder(null); T.stamina.builderLevel('r1');
  $('bd-name').value = 'F.u.c.k Off'; $('bd-code').value = 'FOX';
  $('bd-save').click();
  ok(X.custom().length === before && !$('bd-name-note').hidden && $('bd-name-note').textContent === N.SAY && !$('s-build').hidden, `a team name turned away is not saved, and the note says so (${$('bd-name-note').textContent})`);
  $('bd-name').value = 'Fox Hill'; $('bd-code').value = 'FUK';
  $('bd-save').click();
  ok(X.custom().length === before && $('bd-name-note').textContent === N.SAY, 'nor is a short name turned away');
  ok(N.autoCode('Fukton') !== 'FUK' && N.ok(N.autoCode('Fukton'), 'code'), `the short name filled in for you skips one turned away (Fukton: ${N.autoCode('Fukton')})`);
  ok(N.autoCode('Farnborough Rovers') === T.names.autoCode('Farnborough Rovers') && /^[A-Z]{3}$/.test(N.autoCode('Farnborough Rovers')), 'and is three letters as ever');
  // the card
  $('bd-name').value = 'Fox Hill'; $('bd-code').value = 'FXH';
  ok($('bd-squad-n').textContent === 'No Names Yet' && $('m-squad').hidden, 'the Squad row says No Names Yet, the card shut');
  $('bd-squad').click();
  ok(!$('m-squad').hidden && N.at() === 0 && $('sq-role').textContent === 'No. 1 · Forward' && ($('sq-shirts').innerHTML.match(/data-n=/g) || []).length === 7, 'Name Your Squad opens the card on shirt 1, with seven shirts');
  const html = read('index.html');
  ok(/<div class="modal" id="m-squad"/.test(html) && /id="sq-done" data-back/.test(html) && html.indexOf('id="m-squad"') > html.indexOf('id="s-build"'), 'Back, Escape and B reach the card first (a card over the screen): its Done, never Create Team\'s Back');
  $('sq-s').value = 'Smith'; $('sq-k').value = 'Smudge'; $('sq-next').click();
  ok(N.at() === 1 && $('sq-role').textContent === 'No. 2 · Forward' && $('sq-s').value === '' && T.stamina.draft().names[0].k === 'Smudge', 'Next Shirt keeps shirt 1 and moves on');
  $('sq-s').value = 'Sh1t'; $('sq-next').click();
  ok(N.at() === 1 && !$('sq-note').hidden && $('sq-note').textContent === N.SAY && !T.stamina.draft().names[1], 'a name turned away stays on its shirt, unkept, and the note says so');
  $('sq-done').click();
  ok(!$('m-squad').hidden, 'and Done waits for it to change');
  $('sq-s').value = ''; $('sq-k').value = 'Tank'; $('sq-next').click();
  ok(T.stamina.draft().names[1].k === 'Tank' && $('sq-note').hidden, 'a nickname alone is kept');
  N.go(4);
  ok(N.at() === 4 && $('sq-role').textContent === 'No. 5 · Fly-Half', 'a shirt pressed goes to it');
  ok(($('sq-shirts').innerHTML.match(/sq-shirt named/g) || []).length === 2 && /aria-label="No\. 2, Forward, Tank"/.test($('sq-shirts').innerHTML), 'a named shirt is marked, and says its name');
  $('sq-s').value = 'Jones'; $('sq-done').click();
  ok($('m-squad').hidden && $('bd-squad-n').textContent === '3 of 7 Named', `Done keeps it and closes the card alone (${$('bd-squad-n').textContent})`);
  $('bd-save').click();
  const made = X.custom()[X.custom().length - 1];
  ok(X.custom().length === before + 1 && made.names && made.names[0].s === 'Smith' && made.names[1].k === 'Tank' && made.names[4].s === 'Jones', 'Save Team keeps the names on the team');
  // Edit, then Back: nothing changed
  T.stamina.openBuilder(made);
  $('bd-squad').click();
  ok(N.at() === 2, 'the card opens on the first shirt not yet named');
  N.go(0); $('sq-s').value = 'Changed'; $('sq-done').click();
  ok(T.stamina.draft().names[0].s === 'Changed' && made.names[0].s === 'Smith', 'an edit goes into the draft only');
  $('bd-back').click();
  ok(X.custom().find(t => t.key === made.key).names[0].s === 'Smith', 'Back to Teams leaves the saved names as they were');
  // clearing every name leaves no field
  T.stamina.openBuilder(made); $('bd-squad').click();
  for (const i of [0, 1, 4]) { N.go(i); $('sq-s').value = ''; $('sq-k').value = ''; }
  $('sq-done').click();
  ok(!('names' in T.stamina.draft()) && $('bd-squad-n').textContent === 'No Names Yet', 'clearing every name leaves the team with none');
  $('bd-back').click();
}

// 7. the career's first name and the duel's names
{
  T.career.set(null); T.sidesOf.careerNewOpen();
  T.sidesOf.draft().club = X.CLUBS[0];
  $('cn-name').value = 'Tw4t';
  ok(N.careerGo() === false && !$('cn-note').hidden && $('cn-note').textContent === N.SAY && !T.career.get(), 'Start Career with a first name turned away starts nothing, and says why');
  T.sduel.open();
  $('du-n0').value = 'C.u.n.t'; $('du-go').click();
  ok($('du-note').textContent === N.SAY && !T.sduel.state(), 'Start Duel with a name turned away starts nothing, and says why');
  $('du-n0').value = ''; T.sduel.view('set');
  D.goHome();
}

// 8. in a match: who is named, and where
{
  const made = X.cleanTeam({ name:'Named XV', key:'mytest', kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:3, stamina:3, names:[{ s:'Smith', k:'Smudge' }, { s:'Brown' }] }, 0);
  const plain = X.cleanTeam({ name:'Plain XV', key:'myplain', kit:'#654321', trim:'#fedcba', pace:3, power:3, handling:3, kicking:3, stamina:3 }, 1);
  X.custom().push(made, plain);
  const match = (o) => T.newMatch(made, X.CLUBS[0], { halfLen:120, diff:1, duels:'off', humans:[true, false], arcade:true, ...o });
  match({});
  const one = T.kits.M().players.find(p => p.team === 0 && p.n === 1), two = T.kits.M().players.find(p => p.team === 0 && p.n === 2), three = T.kits.M().players.find(p => p.team === 0 && p.n === 3), them = T.kits.M().players.find(p => p.team === 1 && p.n === 1);
  ok(N.name(one) === 'Smudge' && N.name(two) === 'Brown' && N.name(three) === '' && N.name(them) === '', 'the nickname wins, else the surname; an unnamed shirt and a built-in side are nobody');
  // the banner, as the stand-in page lets a check read it (as tools/edge.mjs): the word said, and the spans made with it
  let said = [], parts = [];
  const tn = document.createTextNode, ce = document.createElement;
  document.createTextNode = s => { said.push(String(s)); return tn(s); };
  document.createElement = k => { const e = ce(k); parts.push(e); return e; };
  const banner = fn => { said = []; parts = []; fn(); return { word:said[said.length - 1], who:parts.find(e => e.className === 'who'), sr:parts.find(e => e.className === 'sr') }; };
  let b = banner(() => T.arcade.scoreTry(one));
  ok(/try/i.test(b.word || '') && b.who && b.who.textContent === 'Smudge' && b.sr && b.sr.textContent === ': ', `a try names him: the word, then SMUDGE, read as "Try: Smudge" (${b.word}, ${b.who && b.who.textContent})`);
  b = banner(() => T.arcade.scoreTry(three));
  ok(/try/i.test(b.word || '') && !b.who && !b.sr, 'an unnamed man\'s try is the word alone, as ever');
  b = banner(() => { N.setKick(two); T.arcade.dropGoal(0); });
  ok(b.who && b.who.textContent === 'Brown', `a drop goal names its kicker (${b.word})`);
  b = banner(() => { N.setKick(them); T.arcade.dropGoal(0); });
  ok(b.word && !b.who, 'but never a kicker from the other side');
  document.createTextNode = tn; document.createElement = ce;
  S.setTier('free');
  ok(N.name(one) === '', 'on the free tier names are kept but not shown');
  S.setTier(null);
  const M = T.kits.M(); M.career = true; M.careerP = one;
  ok(N.name(one) === '' && N.name(two) === 'Brown', 'the career\'s own player is never named; his teammates are');
  M.career = false; M.careerP = null;
  match({ humans:[false, false] });
  ok(N.name(T.kits.M().players.find(p => p.team === 0 && p.n === 1)) === '', 'AI v AI names nobody');
  match({ demo:true });
  ok(N.name(T.kits.M().players.find(p => p.team === 0 && p.n === 1)) === '', 'nor does the demo');
  // nothing drawn at random: the same match with and without names
  const run = names => {
    X.custom().find(t => t.key === 'mytest').names = names;
    reseed(1234); match({}); for (let i = 0; i < 1800; i++) T.update(T.STEP);
    const m = T.kits.M(); return JSON.stringify([m.score, m.tries, m.stats, m.stepN, m.players.map(p => [Math.round(p.x*1000), Math.round(p.y*1000)])]);
  };
  const withN = run(made.names), without = run(undefined);
  ok(withN === without, 'a match plays draw for draw the same with names as without');
  X.custom().splice(X.custom().findIndex(t => t.key === 'mytest'), 2);
}

// 9. nothing leaves the device
{
  const src = read('src/names.js');
  ok(!/\bfetch\b|XMLHttpRequest|mailto:|navigator\.|localStorage|sendBeacon/.test(src), 'src/names.js sends nothing and stores nothing itself');
  ok(/body:href/.test(read('src/import.js')), 'the import still sends only the link');
  ok(!/\bnames\b/.test(read('src/import.js').match(/function importRequest[\s\S]*?\n}/)?.[0] || ''), 'and its request names no names');
}

// 10. the copy
{
  const listing = read('store-listing/LISTING.md');
  ok((listing.match(/Create Team: up to four teams of your own, with your kit, short name, abilities and your players' names/g) || []).length === 3, 'every App Store and Google Play description names the players\' names under Create Team');
  ok((listing.match(/Your player profile, teams, players' names and career stay on your device/g) || []).length === 3, 'and says they stay on the device');
  ok(/the teams you make \(and any names you give their players\)/.test(read('PRIVACY.md')) && /any names you give their players/.test(read('privacy.html')), 'the privacy policy says so');
  ok(/User-Generated Content \| No \| Team names, the names given to a made team's players/.test(read('store-listing/APP_STORE.md')), 'and the App Store\'s User-Generated Content answer, still No, says why');
  ok(/Name Your Squad/.test(read('store/README.md')) && /Name Your Squad/.test(read('README.md')), 'the purchases page and the README name it');
}

console.log(`Names: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
