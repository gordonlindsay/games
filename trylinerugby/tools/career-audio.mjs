// node tools/career-audio.mjs
// Exercise the real UI handlers in the game bundle. The spy sees cue requests, including their take,
// before audio hardware is needed. The mixer and files are checked separately by sound.mjs.
import assert from 'node:assert/strict';
process.env.SEED ??= '11';
const { T } = await import('./harness.mjs');
const C = T.career, H = T.coach, D = T.debug, $ = id => document.getElementById(id);
Object.assign(D.settings(), { kids:false, diff:1, played:99, sound:true, commentary:false });
const heard = [];
globalThis.__sfxSpy = (key, time, take) => heard.push(take == null ? key : key + '-' + take);
let checks = 0;
function expect(label, ...keys) {
  assert.deepEqual(heard.splice(0), keys, label);
  checks++;
}

// A new dilemma arrives with a new player. Returning to the screen does not deliver it twice.
C.newOpen(); C.draft().club = T.teams.CLUBS[0]; $('cn-name').value = 'Sam';
assert(C.newGo());
const cr = C.get();
assert(T.careerLife.dilemma(cr));
expect('first dilemma', 'message');
C.render(); C.open(); $('seven-back').click();
expect('redrawing and reopening a waiting decision');

// An archive can hold a separate copy of the same cutting after a save is loaded.
const article = (type, id) => ({ type, id, byline:'Year 1', score:'7-0', title:'Report', copy:'Story', tag:'Debut' });
cr.path.press = [article('paper', '1.0')];
T.seven.open(3);
expect('opening a newspaper', 'press');
cr.path.book = [{ ...cr.path.press[0] }];
T.seven.open(3); cr.path.book = []; T.seven.open(3);
expect('same report in Kept and recent coverage');
cr.path.press = [article('county', '2.0')];
T.seven.open(3); T.seven.open(3);
expect('a different local paper once', 'press');
for (const type of ['tv', 'social']) { cr.path.press = [article(type, '3.0')]; T.seven.open(3); }
expect('television and social posts');
cr.path.press = [];

// Enter the international window directly, then use the game's own scoring, cap and exit logic.
cr.country = 'IRE'; cr.phase = 'intl'; C.newSeason(cr);
assert(T.careerLife.choose(0));
assert(C.play()); D.exitMatch();
assert.equal(cr.path.caps, 0);
expect('quitting before a first cap');
assert(C.play());
Object.assign(T.M, { half:2, score:[14, 7], tries:[2, 1] });
T.arcade.endHalf();
assert.equal(cr.path.caps, 1);
expect('the whistle comes before the return to Career', 'fulltime');
D.exitMatch();
expect('first cap on returning from play', 'applause-0');
C.open(); C.render(); assert(C.play()); D.exitMatch();
expect('reopening and quitting the next game do not re-award a cap');
for (const flag of ['auto', 'headless']) {
  const simulated = C.start({ name:'Sam', club:T.teams.CLUBS[0], pos:'B', num:5 });
  simulated.country = 'IRE'; simulated.phase = 'intl'; C.newSeason(simulated);
  assert(C.play()); T.M[flag] = true; assert(C.record()); D.exitMatch();
  assert.equal(simulated.path.caps, 1);
  expect('no first-cap cue for ' + flag + ' play');
}

// Squad selection and confirmation are separate actions.
H.newOpen(); assert(H.newGo());
expect('first union target', 'message');
H.hub(); H.squadOpen('pick');
const id = [...H.sel()][0];
expect('revisiting the target and opening the squad');
H.squadTap(id); $('hq-go').click();
assert.equal(H.get().stage, 'squad');
expect('an incomplete squad cannot be announced', 'magnet');
H.squadTap(id); $('hq-go').click();
assert.equal(H.get().stage, 'tests');
expect('replacing the player and announcing the squad', 'magnet', 'teamsheet');

// Head Coach v2 (the owner, 21 Dec 2026): the C on every card became the captain's armband, and Make Captain sits in a shirt's
// picker. The harness has no HTML parser, so the real Make Captain button is a fresh element each time the picker is drawn,
// given the id the picker wrote into it.
const hc = H.get(), original = H.sheet(hc).c, realGet = document.getElementById;
let capBtn = null;
document.getElementById = id => id === 'hz-cap' ? (capBtn = document.createElement('button')) : realGet(id);
const capOf = () => { const m = /id="hz-cap" data-cap="(\d+)"/.exec($('hz-panel').innerHTML); if (m && capBtn) capBtn.dataset.cap = m[1]; return m ? +m[1] : null; };
H.sheetOpen(H.sheet(hc).xi.indexOf(original) + 1);         // the captain's own shirt: no Make Captain, so nothing to hear
assert.equal(capOf(), null);
expect('same captain');
const other = H.sheet(hc).xi.findIndex(id => id !== original);
H.sheetOpen(other + 1);
assert.equal(capOf(), H.sheet(hc).xi[other]);
capBtn.click();
assert.notEqual(H.sheet(hc).c, original);
document.getElementById = realGet;
expect('new captain', 'magnet');

assert(H.simGo());
const result = H.last().res;
expect('one crowd reaction to the simulated Test', ...(result ? [result > 0 ? 'cheer' : 'groan'] : []));
$('hr-go').click();
// Force a debut in the played Test, even if the opening seven all earned their caps in the simulation.
for (const player of hc.pool) player.caps = 0;
assert(H.playGo()); assert(H.record()); D.exitMatch();
expect('one round of applause for the named debutants', 'applause-0');
H.afterMatch(); $('hr-go').click();
expect('viewing a result again');

// Finish the remaining windows without UI sounds from the underlying simulation.
for (const window of H.calendar(hc.year)) {
  assert.equal(hc.win, window);
  if (hc.stage === 'squad') assert(H.announce());
  for (let i = 0; i < 10 && hc.stage === 'tests'; i++) assert(H.sim());
  assert.equal(hc.stage, 'done');
  expect('background simulations');
  for (const player of hc.pool) player.age = 35;   // guaranteed retirements when the year ends (nobody plays past 35, Stage 6a)
  assert(H.on());
  expect('new window or farewell', hc.stage === 'close' ? 'applause-1' : 'message');
}
assert.equal(hc.stage, 'close'); assert(hc.report.retired.length);
H.hub();
expect('reopening the retirement list');
console.log('Career and Head Coach audio: ' + checks + ' checks passed.');
