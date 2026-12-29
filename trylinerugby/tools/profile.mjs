// The profile (README, Profile): the first launch's setup (Age Group, Difficulty, Club, Your Look, each with Skip and Back, none on the first,
// Done at the end) only with no save at all, and no gender asked in it: Your Look's Body row, Male | Female, sets the sex and the teams (3b); what each answer sets (the level, the category, My Team's club and country, Career's New
// Player); nothing locked after; My Team's Change opening My Profile, the old picker one press on; the save's profile field (bad values,
// old saves); your player in My Team's box, in New Career and on one man of your side (the fly-half) in Quick Match, Championship and a
// cup, never in a career's, AI v AI, the demo, Two Player or a tool's match; the body rule; the Skill Games each age group sees, by every
// route (5b); and no random draw and no fingerprint moved by any of it. Its last part needs Playwright and Chromium (as tools/home.mjs's does) and is skipped, saying so, where they are missing: the
// setup and My Profile at 844x390, 667x375, 844x340, 667x320 and 568x320 with no scroll, every target 44px, Title Case, no arrow glyph,
// the first launch for a person and never with a save, the keyboard and a controller, and the box on the home with your player in it.
// node tools/profile.mjs   Exits 1 on any failure.
import { langs } from './langs.mjs';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';
process.env.SEED ??= '71';
const { T, reseed, bot, rndCalls, MORE_ON } = await import('./harness.mjs');
const { readGameSource } = await import('./source.mjs');
const F = T.profile, D = T.debug, X = T.teams, H = T.home, C = T.career, K = T.cups, P = T.picker, $ = id => document.getElementById(id);
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } if (process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const json = JSON.stringify;
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = String(v); } };
const saved = () => JSON.parse(memory['tryline.v1']);
const MORE = ['s-setup', 's-profile', 's-career-new', 's-career-look', 's-career', 's-cup', 's-locker', 's-cabinet'];   // screens the stand-in DOM does not list: showScreen hides and shows them too
{ const qsa = document.querySelectorAll; document.querySelectorAll = sel => (sel === '.screen' ? qsa(sel).concat(MORE.map(id => $(id))) : qsa(sel)); for (const id of MORE) $(id).hidden = true; }
const shown = () => ['s-home', 's-teams', 's-hub', 's-help', 's-join', 's-build', ...MORE].find(id => !$(id).hidden);
for (const id of ['pf-team', 'b-my']) { const e = $(id), at = {}; e.setAttribute = (k, v) => { at[k] = String(v); }; e.getAttribute = k => (k in at ? at[k] : null); }
const st = D.settings();
// re-pinned 20 Dec 2026 (several players on one phone, the owner's "Player name" and "Language and union" steps): the setup opens on Your
// Union, then Your Name, before the Age Group the checks below begin at. F.open skips both here (the game's union kept, no name); the two
// steps themselves are checked in section 11
const openAt0 = F.open; F.open = d => { openAt0(d); if (F.run() && F.STEPS[F.run().step].id === 'union') { F.skip(); F.skip(); } };
const NONE = { age:null, gender:null, look:null };
const LOOK = { g:1, skin:5, hair:5, style:11, b:1.12 };   // a look nobody's squad deals: red hair in a Long Bob, the darkest skin, Big
const fresh = () => {                                   // a new game on its defaults: Normal, Men, no club (1.10; Farnham before) and England, no profile
  F.set({ ...NONE }); st.cat = 'men'; st.kids = false; st.diff = 1; st.kidsR = 0; st.myClub = null; st.myClubLegacy = false; st.myNat = null; st.played = 5; st.half = 0; st.pick = [null, null];
  X.setChamp(null); K.set(null); C.set(null); X.custom().length = 0; T.importer.setLeague(null); $('m-gate').hidden = true; D.goHome();
};
const club = id => X.ALL_TEAMS.find(t => t.id === id);

// 0. Nothing moves a match: AI v AI, a tool's match, the demo and a championship match made by newMatch, seeded, the same with a profile
//    as without; then the same seeded Quick Match through startMatch with your player in it and without, the same result, statistics,
//    steps and random draws, every man's look asked for on the way (lookOf draws nothing).
{
  const finger = () => {
    const out = [];
    reseed(31); out.push(json(T.simulate(2, 60, 1).map(r => [r.teams, r.score, r.tries, r.steps])));
    const play = o => { T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, headless:true, humans:[true, false], duels:'live', ...o }); let n = 0; while (!T.M.over && n < 200000) { bot(0); T.update(T.STEP); n++; } return json([T.M.score, T.M.tries, T.M.stats, n, T.M.you === undefined]); };
    reseed(110); out.push(play({})); reseed(112); out.push(play({ arcade:true, champ:true }));
    reseed(113); T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:1e9, diff:1, demo:true, auto:true }); for (let n = 0; n < 60*60; n++) T.update(T.STEP);
    out.push(json([T.M.score, T.M.tries, T.M.ball.x.toFixed(4), T.M.ball.y.toFixed(4), T.M.you === undefined]));
    return out.map(fnv).join(' ');
  };
  fresh(); const without = finger();
  F.set({ age:'adult', gender:'female', look:{ ...LOOK } }); const withIt = finger();
  ok(without === withIt, `AI v AI, a tool's match, a championship match made by newMatch and the demo play the same with a profile as without, and none has your player (${withIt})`);
  const a = (() => { fresh(); reseed(500); const n0 = rndCalls(); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); const you = T.M.you; let n = 0, drew = 0; const L = []; while (!T.M.over && n < 200000) { bot(0); T.update(T.STEP); n++; if (n % 900 === 1) { const r = rndCalls(); for (const p of T.M.players) L.push(json(T.behind.lookOf(p))); drew += rndCalls() - r; } } const out = { you, stats:json([T.M.score, T.M.tries, T.M.stats, n]), draws:rndCalls() - n0, drew, looks:T.M.players.map(p => T.behind.lookOf(p)) }; D.exitMatch(); return out; })();
  const b = (() => { fresh(); F.set({ age:'adult', gender:'male', look:{ ...LOOK, g:0 } }); reseed(500); const n0 = rndCalls(); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); const you = T.M.you; let n = 0, drew = 0; while (!T.M.over && n < 200000) { bot(0); T.update(T.STEP); n++; if (n % 900 === 1) { const r = rndCalls(); for (const p of T.M.players) T.behind.lookOf(p); drew += rndCalls() - r; } } const out = { you, stats:json([T.M.score, T.M.tries, T.M.stats, n]), draws:rndCalls() - n0, drew, looks:T.M.players.map(p => T.behind.lookOf(p)) }; D.exitMatch(); return out; })();
  ok(a.you === null && b.you && b.you.n === F.NUM && b.you.team === 0, `a Quick Match: no player of yours with no look, the fly-half (No. ${F.NUM}) of your side with one`);
  ok(a.stats === b.stats && a.draws === b.draws && a.draws > 0, `the same seeded Quick Match with your player in it and without: the same score, tries, statistics and steps, and the same ${a.draws} random draws`);
  ok(a.drew === 0 && b.drew === 0, 'asking every man\'s look all match long draws no random number, with your player or without');
  const diff = b.looks.map((l, i) => json(l) !== json(a.looks[i]));
  ok(diff.filter(Boolean).length === 1 && diff[F.NUM - 1] && b.looks[F.NUM - 1].skin === 5 && b.looks[F.NUM - 1].hair === 5 && b.looks[F.NUM - 1].style === 11 && b.looks[F.NUM - 1].b === 1.12 && b.looks[F.NUM - 1].h === a.looks[F.NUM - 1].h, 'only the fly-half looks different: your skin, hair colour and style and build, his height his shirt\'s as every man\'s is');
  F.set({ ...NONE });
}

// 1. The save's profile field: each answer one the game knows, the look checked, anything else dropped; saved only once something is set;
//    a save from before it loads with none, and every other field as it was.
{
  fresh();
  ok(json(F.clean({ age:'junior', gender:'female', look:{ g:0, skin:3, hair:4, style:9, b:1 } })) === json({ age:'junior', gender:'female', look:{ g:1, skin:3, hair:4, style:9, b:1 } }), 'a good profile reads back as it was, the body the gender\'s (Female: 1)');
  ok(json(F.clean({ age:'teen', gender:'boy', look:'x' })) === json(NONE) && json(F.clean(null)) === json(NONE) && json(F.clean([1, 2])) === json(NONE) && json(F.clean('mini')) === json(NONE) && json(F.clean({ look:[1] })) === json(NONE), 'unknown answers, a broken look, null, an array and a string read as no profile');
  ok(json(F.clean({ age:'mini', gender:'na', look:{ g:1, skin:99, hair:-3, style:40, b:7 } }).look) === json({ g:1, skin:5, hair:0, style:20, b:1.12 }), 'a look out of range is clamped (skin, hair, style: the twenty-one since 2026-12-19) and its build the nearest of the three; Not Say keeps its own body');
  ok(F.clean({ gender:'male', look:{ g:1 } }).look.g === 0 && F.clean({ gender:null, look:{ g:1 } }).look.g === 1 && F.clean({ look:{ g:7 } }).look.g === 0, 'the body: Male\'s 0 whatever was saved, its own with no gender, 0 for a bad one');
  // re-pinned 20 Dec 2026 (several players, the owner's "Player name" step): a first name or nickname is kept now, cleaned as Career's First Name; still no email, nothing in the look but the look
  ok(json(F.clean({ age:'adult', gender:'male', name:'Sam', email:'x@y', look:{ skin:1, hair:1, style:1, b:1, g:0, name:'Sam' } })) === json({ age:'adult', gender:'male', look:{ g:0, skin:1, hair:1, style:1, b:1 }, name:'Sam' }), 'nothing else is kept: the name (since 20 Dec 2026), no email, nothing but the three fields and it');
  ok(json(F.clean({ age:'adult', gender:'male', name:'  ' })) === json({ age:'adult', gender:'male', look:null }) && !('name' in F.clean({ age:'adult' })), 'a blank name is no name, and a profile without one reads as it did');
  X.save(); ok(!('profile' in saved()), 'a game with no profile saves none, so its save is as before');
  F.set({ age:'adult', gender:null, look:null }); X.save(); ok(json(saved().profile) === json({ age:'adult', gender:null, look:null }), 'saved once something is set');
  const raw = saved(); F.set({ ...NONE }); X.restore(raw); ok(json(F.get()) === json({ age:'adult', gender:null, look:null }), 'and read back');
  const old = { settings:{ diff:0, kids:true, cat:'women', myClub:'BTH', myNat:'WAL' } }; F.set({ ...NONE }); X.restore(old);
  ok(json(F.get()) === json(NONE) && st.kids && st.diff === 0 && st.cat === 'women' && st.myClub === 'BTH' && st.myNat === 'WAL', 'a save from before the profile loads with none, everything else as saved');
  X.restore({ profile:{ age:'old', gender:42, look:{ skin:'a' } } }); ok(json(F.get()) === json({ age:null, gender:null, look:{ g:0, skin:2, hair:1, style:0, b:1 } }), 'a broken profile in a save: what is bad dropped, a broken look the default one');
  X.restore({ profile:null }); ok(json(F.get()) === json(NONE), 'a profile of null is none');
  fresh();
}

// 2. Who gets the setup: only a launch with no save at all, only a person (a real page no automation drives), never a save that exists.
{
  for (const k in memory) delete memory[k];
  X.load(); ok(F.first() === true, 'no save in storage: a first launch');
  memory['tryline.v1'] = json({ settings:{} }); X.load(); ok(F.first() === false, 'any save at all: not one');
  memory['tryline.v1'] = '{broken'; X.load(); ok(F.first() === false, 'a save that cannot be read is not one either (it is a game that was played)');
  const keep = globalThis.localStorage; globalThis.localStorage = { getItem() { throw new Error('blocked'); }, setItem() {} }; X.load(); globalThis.localStorage = keep;
  ok(F.first() === false, 'storage that refuses is not a first launch: nothing could be kept, so it would come back every time');
  F.setFirst(true); ok(F.auto() === false, 'the tools\' stand-in page (no body) never runs it: the tools open on the home as ever');
  fresh(); F.setFirst(true); F.boot(); ok(F.run() === null && shown() === 's-home', 'so boot leaves the home in place');
  F.setFirst(false);
  const boot = readGameSource().match(/function start\(data\) \{[\s\S]*?\n\}/)[0];
  // re-pinned 20 Dec 2026 (several players on one phone): playersStart asks Who's Playing? first with two players or more, else profileBoot as before (src/ui-players.js)
  ok(/goHome\(\);\n  if \(window\.TRYLINE_PREVIEW\) \{if\(!settings\.camPick\)\{[^\n]+\}\}\n  else if \(!\(data && Object\.keys\(data\)\.length\)\) playersStart\(\);/.test(boot) && /function playersStart\(\) \{\n  const quiet = playersQuietTaken\(\);\n  if \(!quiet && playersAsk\(\)\) playersOpen\('start'\); else profileBoot\(\);/.test(readGameSource()), 'boot asks once the home is up, and never with the hot reload\'s data (a save): Who\'s Playing? first at a cold launch with two players or more, else the setup');
  const src = readGameSource();
  // re-pinned 20 Dec 2026 (several players): a setup under way loaded again in its union's language goes on (profileDraftTake), and an added player's first launch is one too (playersFresh)
  ok(/profileFirst = !raw;/.test(src) && /if \(!profileFirst && typeof playersFresh === 'function' && playersFresh\(\)\) profileFirst = true;/.test(src) && /function profileBoot\(\) \{\n  const d = profileDraftTake\(\);\n  if \(d && profileAuto\(\)\) \{ profileSetupOpen\(d\); return; \}[^\n]*\n  if \(profileFirst && profileAuto\(\)\) profileSetupOpen\(\);\n\}/.test(src) && /navigator\.webdriver/.test(src), 'load marks a first launch only when storage has no save (or an added player not yet set up); profileBoot asks for a person (no navigator.webdriver)');
  // re-pinned 20 Dec 2026 (several players): the players' keys are asked alongside the save and put back first, tryline.v1 still last before go()
  ok(/const more = nativePlayersSaved\(\);[\s\S]*?nativeSaved\(\)\.then\(saved => more\.then\(extra => \{[\s\S]*?finish\(saved, extra\)/.test(src) && /function finish|const finish = saved => \{[\s\S]*?localStorage\.setItem\(STORE, saved\)[\s\S]*?go\(\);/.test(src), 'the app puts its copy of a save into storage before the game starts, so a save restored that way is never a first launch');
  // a copy that comes back late (Preferences slower than the start): goHome, which puts it in, ends a setup under way with nothing set
  fresh(); F.open(); F.answer('mini'); D.goHome(); ok(F.run() === null && shown() === 's-home' && !st.kids && st.cat === 'men', 'goHome during the setup (the app\'s late copy put back) ends it with nothing set');
}

// First launch can go straight from age selection to an ordinary one-player match.
for (const [age, cat, kids, diff] of [['mini','minis',true,0], ['junior','men',false,0], ['adult','men',false,1], [null,'men',false,1]]) {
  fresh(); F.open();
  ok($('su-quick').hidden, 'Quick Match appears after the age question');
  if (age) F.answer(age); else F.skip();
  ok(!$('su-quick').hidden, 'Quick Match is available before a club or a player is picked');
  const played = st.played;
  $('su-quick').click(); $('su-quick').click();
  ok(!F.run() && !$('hud').hidden && !T.M.demo && !T.M.two && !T.M.champ && !T.M.cup
    && T.M.side[0].human && !T.M.side[1].human && st.played === played+1, 'a double tap starts one playable fixture');
  ok(st.cat === cat && st.kids === kids && st.diff === diff && new Set(T.M.nat.map(t => t.id)).size === 2
    && T.M.nat.every(t => !X.isNation(t) && !t.legend), 'the fixture uses free club sides and the age group’s level');
  const profile = saved().profile || NONE;
  ok(profile.age === age && profile.gender === null && profile.look === null && !st.myClub,
    'only the chosen age is saved. Club, gender and appearance can be set later');
  D.exitMatch(); X.load();
  ok(shown() === 's-home' && !F.first() && !F.run() && F.get().age === age, 'leaving and restoring the save returns the player to Home');
}
// Play a Quick Match stands on Difficulty, so it plays the level marked there; come back to from further on, the club and the player made are kept
{
  fresh(); F.open(); F.answer('adult'); F.answer('easy'); $('t-sback').click(); $('su-quick').click();
  ok(T.M.nat.length === 2 && st.diff === 0 && !st.kids && saved().profile.age === 'adult', `Easy picked, then Back and Play a Quick Match: Easy played (${st.diff})`); D.exitMatch();
  fresh(); F.open(); F.answer('adult'); F.answer('normal'); F.clubPick(club('BTH'), null); T.sidesOf.careerLookSet('g', 1);
  $('ck-pback').click(); $('t-sback').click(); $('su-quick').click();
  ok(T.M.nat[0].id === 'BTH' && T.M.nat.every(n => n.cat === 'women') && st.myClub === 'BTH' && F.get().gender === 'female' && F.get().look.g === 1 && saved().profile.look.g === 1,
    `back to Difficulty from a player begun: Play a Quick Match keeps Bath and her, and plays Women (${json(T.M.nat.map(n => [n.id, n.cat]))})`); D.exitMatch();
}

// 3. The steps: Your Union and Your Name (20 Dec 2026: section 11), then Age Group, Difficulty, Club (the team screen in its one-side mode),
//    Your Look; each with Skip and Back, none on the first (but Cancel for a player just added: section 11).
//    No gender is asked (the owner, 2026-12-17).
{
  fresh(); F.open();
  ok(shown() === 's-setup' && F.run().step === 2 && $('su-title').textContent === 'Age Group' && /aria-label="3 of 6"/.test($('su-step').innerHTML) && ($('su-step').innerHTML.match(/<i /g) || []).length === 6 && $('su-back').disabled === false && $('su-back').textContent === 'Back', 'Age Group, its place a bar a step (3 of 6, read out), with Back to Your Name (re-pinned 20 Dec 2026: Your Union and Your Name come first)');
  $('su-back').click(); ok(F.run() && F.run().step === 1 && $('su-title').textContent === 'Your Name', 'and Back there is Your Name'); F.skip();
  ok(/data-v="mini"[\s\S]*Mini[\s\S]*Up to 11[\s\S]*data-v="junior"[\s\S]*Junior[\s\S]*12 to 17[\s\S]*data-v="adult"[\s\S]*Adult[\s\S]*18 and Over/.test($('su-opts').innerHTML), 'Mini (Up to 11) | Junior (12 to 17) | Adult (18 and Over), in that order');
  ok(F.AGES[0].line === 'Up to ' + T.sidesOf.MIXED_THROUGH && F.AGES[1].line.startsWith(T.sidesOf.MIXED_THROUGH + 1 + ' '), 'the Mini band ends where the mixed game does (MIXED_THROUGH), and Junior starts after it');
  ok((($('su-opts').innerHTML.match(/<svg /g)) || []).length === 3 && (($('su-opts').innerHTML.match(/style="--k:#[0-9a-f]{6}"/g)) || []).length === 3 && new Set(F.AGES.map(a => a.k)).size === 3, 'each card a picture on its own colour');
  $('su-skip').click(); ok(F.run().step === 3 && F.run().age === null && $('su-title').textContent === 'Difficulty' && /aria-label="4 of 6"/.test($('su-step').innerHTML) && $('su-back').disabled === false, 'Skip: straight on to Difficulty, 4 of 6, no age group, Back there');
  ok(json(F.STEPS.map(x => x.id)) === json(['union', 'name', 'age', 'level', 'club', 'look']) && !F.STEPS.some(x => /gender/i.test(x.id + x.title)) && !/data-v="(?:male|female|na)"/.test($('su-opts').innerHTML), 'six steps (Your Union and Your Name first since 20 Dec 2026), none of them a gender');
  $('su-back').click(); ok(F.run().step === 2 && $('su-title').textContent === 'Age Group', 'Back: Age Group again');
  F.answer('junior'); ok(F.run().step === 3 && F.run().age === 'junior' && st.diff === 1 && !st.kids, 'an age group picked moves on, and sets nothing yet');
  $('su-back').click(); ok(/data-v="junior" aria-pressed="true"/.test($('su-opts').innerHTML), 'and is shown picked coming back');
  F.answer('adult');
  ok(shown() === 's-setup' && F.run().step === 3 && $('su-title').textContent === 'Difficulty' && /aria-label="4 of 6"/.test($('su-step').innerHTML), 'then Difficulty, 4 of 6 (1.10: tools/links.mjs has the rest)');
  F.answer('normal');
  ok(shown() === 's-teams' && D.pickMode() === 'setup' && F.run().step === 4 && /aria-label="5 of 6"/.test($('t-eyebrow').innerHTML) && $('t-title').textContent === 'Pick Your Club', 'Club: the team screen, 5 of 6, Pick Your Club');
  ok($('t-cat').hidden && !$('t-sback').hidden && !$('t-skip').hidden && $('t-back').hidden && P.one() && P.filterState().open && P.filterState().top && P.filterState().embed, 'its Back and Skip along the top in place of Men | Women | Minis, one side, its Filter at the top held in the step (1.10: no club offered; Pick Farnham before)');
  const lad = P.view(0).ladder;
  ok(lad.some(g => g.key === 'sur') && lad.some(g => g.key === 'fra') && lad.some(g => g.key === 'mine.made') && !lad.some(g => g.teams.some(t => !t.act && (X.isNation(t) || t.legend))), 'the whole ladder of clubs, My Clubs (Made Teams, My League) and no nation or Legend: the country comes with the club');
  ok(F.setupCat() === 'men' && !X.isNation(P.view(0).team), `the team screen on the game's own side with no player made yet (Men), clubs only (${X.listName(P.view(0).team)})`);
  $('t-sback').click(); ok(shown() === 's-setup' && F.run().step === 3 && $('su-title').textContent === 'Difficulty' && !P.filterState().open, 'Back: Difficulty, the Filter put away');
  $('su-back').click(); ok(F.run().step === 2 && /data-v="adult" aria-pressed="true"/.test($('su-opts').innerHTML), 'Back again: Age Group, Adult kept');
  F.answer('adult'); $('su-skip').click(); $('t-skip').click();
  ok(shown() === 's-career-look' && F.run().step === 5 && F.run().club === null && F.lookFor() === 'setup' && !$('ck-pback').hidden && !$('ck-skip').hidden && !$('ck-done').hidden && $('ck-back').hidden, 'Skip: Your Look, with Back and Skip along the top and Done, no club');
  ok(json(F.lookDraft()) === json({ g:0, skin:2, hair:1, style:0, b:1 }) && !$('ck-body-f').hidden, 'it starts on the default look, with a Body row: Male | Female');
  T.sidesOf.careerLookSet('g', 1); ok(json(F.lookDraft()) === json({ g:1, skin:2, hair:1, style:11, b:1 }), 'Female: her body, and a Long Bob, which reads from the front, while no hair style is picked');
  $('ck-pback').click(); ok(shown() === 's-teams' && D.pickMode() === 'setup' && F.setupCat() === 'women', 'Back: the Club again, on her side now (Women)');
  P.group(0, P.view(0).ladder.findIndex(g => g.key === 'eng') - P.view(0).gi); const bath = P.view(0).team; P.go();
  ok(X.listName(bath) === 'Bath' && F.run().club === bath && F.run().nat === 'ENG' && shown() === 's-career-look', 'Pick Bath: the club and its country, England, then Your Look');
  T.sidesOf.careerLookSet('skin', 4); T.sidesOf.careerLookSet('style', 10);
  $('ck-pback').click(); $('t-go').click(); ok(F.lookDraft().skin === 4 && F.lookDraft().style === 10, 'the picks kept through Back and on again');
  ok(st.cat === 'men' && st.diff === 1 && st.myClub === null && json(F.get()) === json(NONE), 'nothing is set before the end');
  $('ck-done').click();
  ok(shown() === 's-home' && F.run() === null && st.cat === 'women' && st.diff === 1 && !st.kids && st.myClub === 'BTH' && st.myNat === 'ENG' && json(F.get()) === json({ age:'adult', gender:'female', look:{ g:1, skin:4, hair:1, style:10, b:1 } }) && json(saved().profile) === json(F.get()), 'Done: Adult (Normal), Female (Women), Bath and England, the look, saved; the home');
  // Skip on Your Look: everything else set, no look; but only until a pick is made, after which Skip goes and a look begun is kept
  fresh(); F.open(); F.answer('junior'); $('su-skip').click(); $('t-skip').click();
  ok(!$('ck-skip').hidden && !$('ck-done').hidden, 'Your Look, nothing picked yet: Skip and Done');
  $('ck-skip').click();
  ok(shown() === 's-home' && json(F.get()) === json({ age:'junior', gender:null, look:null }) && st.diff === 0 && !st.kids && st.cat === 'men' && st.myClub === null, 'Skip on Your Look: Junior set, no gender and no look, Men, My Team as it was');
  fresh(); F.open(); F.answer('mini'); $('su-skip').click(); $('t-skip').click(); T.sidesOf.careerLookSet('hair', 4);
  ok($('ck-skip').hidden && !$('ck-done').hidden && !$('ck-pback').hidden, 'a pick made on Your Look: Skip goes, Back and Done stay');
  $('ck-pback').click(); $('t-skip').click(); ok($('ck-skip').hidden, 'and stays gone coming back to it');
  F.skip(); ok(shown() === 's-home' && F.get().look && F.get().look.hair === 4, 'a look begun is kept even by a skip that comes another way (the look a child built is never thrown away)');
  fresh(); for (const k in memory) delete memory[k]; F.open(); for (let i = 0; i < 2; i++) $('su-skip').click(); $('t-skip').click(); $('ck-skip').click();
  ok(shown() === 's-home' && F.run() === null && json(F.get()) === json(NONE) && st.diff === 1 && st.cat === 'men' && !st.kids && st.myClub === null && st.myNat === null && !!memory['tryline.v1'] && !('profile' in saved()), 'Skip on every step keeps the game\'s own defaults (Normal, Men, no club since 1.10, England) and saves, so the setup does not come back');
  // a made team as the club: My Team's country left as it was
  fresh(); st.myNat = 'WAL'; X.restore({ custom:[{ key:'my0', name:'My Town', id:'MYT', kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:3, stamina:3 }] });
  F.open(); F.answer('adult'); $('su-skip').click(); P.group(0, P.view(0).ladder.findIndex(g => g.key === 'mine.made') - P.view(0).gi); P.go(); $('ck-skip').click();
  ok(st.myClub === 'my0' && st.myNat === 'WAL', 'a team you made as the club: My Team\'s country as it was');
  X.restore({ custom:[] });
}

// 3b. The player made sets the sex, and the sex the teams (the owner, 2026-12-17: "depending on how the player sets their character, that then
//     sets the sex of the opposition teams"): in the setup and on My Profile, both sides in Quick Match, a championship, a cup and a career. With no
//     player made the game plays Men and the switch is there. Saves from when a gender was asked, Not Say among them, play as they did.
{
  const look = T.sidesOf.careerLookSet, cats = () => [...new Set(T.M.nat.map(X.catOf))].join(), made = (age, g) => { fresh(); F.open(); if (age) F.answer(age); else $('su-skip').click(); $('su-skip').click(); $('t-skip').click(); if (g != null) look('g', g); $('ck-done').click(); };
  const quick = () => { D.openTeams('quick'); P.set(0); P.set(1); const sw = !$('t-cat').hidden; P.kickOff(); const c = cats(); D.exitMatch(); return [c, sw]; };
  // every match a player can start, both sides of it
  const all = () => {
    const out = { quick:quick() };
    D.openTeams('champ', 'int'); P.go(); const c = X.champ(); out.champ = c ? [...new Set(c.teams.map(X.catOf))].join() : 'none'; X.setChamp(null);
    K.set(null); H.setTier(2); H.open('champ'); H.champPick('world'); if (!$('t-go').textContent) P.step(0, 1); $('t-go').click(); const k = K.get(); out.cup = k ? [...new Set(k.teams.map(X.catOf))].join() : 'none'; K.set(null); D.goHome();
    C.newOpen(); const d = C.draft(); C.start({ name:'', pos:'B', num:7, club:X.CLUBS[0], cat:d.cat, look:d.look }); C.play(); out.career = [d.cat, d.look.g, cats()].join(); D.exitMatch(); C.set(null); D.goHome();
    return json(out);
  };
  const want = (cat, g, sw) => json({ quick:[cat, sw], champ:cat, cup:cat, career:[cat, g, cat].join() });
  made('adult', 1); ok(F.get().gender === 'female' && F.get().look.g === 1 && st.cat === 'women', 'a female player made in the setup: Female, Women');
  { const got = all(); ok(got === want('women', 1, false), `and both sides are women's in Quick Match, a championship, the World Cup and a career (${got})`); }
  made('adult', 0); ok(F.get().gender === 'male' && F.get().look.g === 0 && st.cat === 'men', 'a male player: Male, Men');
  { const got = all(); ok(got === want('men', 0, false), `and both sides men's (${got})`); }
  made('junior', null); ok(F.get().gender === 'male' && st.cat === 'men', 'Done with the player as he stands, nothing touched: the one on the screen, Male');
  made(null, 1); ok(F.get().age === null && F.get().gender === 'female' && st.cat === 'women', 'the age group skipped: the player still sets the side, Women');
  made('mini', 1); ok(st.cat === 'minis' && st.kids && F.get().gender === 'female' && F.get().look.g === 1 && quick()[0] === 'minis', 'a Mini: her own player, and the teams mixed, on the Kids level');
  F.age('junior'); D.CONFIRM.at = 0; $('mn-go').click(); ok(st.cat === 'women', 'and leaving Minis she plays Women, with nothing asked again');
  // no player made: Men, and the switch still changes sides
  fresh(); F.open(); F.answer('adult'); $('su-skip').click(); $('t-skip').click(); $('ck-skip').click();
  ok(F.get().gender === null && F.decides() === null && json(quick()) === json(['men', true]), 'no player made: Men against men, with Men | Women | Minis on the team screen');
  st.pick = [null, null]; D.openTeams('quick'); X.catPick('women'); ok(json(quick()) === json(['women', true]) && F.get().gender === null, 'and Women picked on it is played, the profile untouched');
  C.newOpen(); ok(C.draft().cat === 'women', 'and New Career follows it: Women'); D.goHome();
  // My Profile: the first player starts on the side being played, and a pick that is not the body moves nobody
  $('b-my').click(); $('pf-look').click(); ok(F.lookDraft().g === 1 && !$('ck-body-f').hidden, 'Make Your Look while playing Women: it starts on Female');
  look('skin', 4); ok(F.get().gender === 'female' && st.cat === 'women' && saved().profile.gender === 'female', 'a first pick makes her: Female, still Women, saved');
  look('g', 0); ok(F.get().gender === 'male' && F.get().look.g === 0 && st.cat === 'men' && saved().settings.cat === 'men', 'Male on the Body row: Men at once, saved');
  T.kids.segSet(3); look('g', 1); ok(st.cat === 'women' && st.diff === 2, 'Female: Women, the level left alone');
  look('style', 3); look('g', 0); ok(F.lookDraft().style === 3, 'a hair style picked stays through a change of body'); $('ck-back').click(); $('pf-back').click();
  fresh(); F.set({ age:'adult', gender:'male', look:{ ...LOOK, g:0, style:0 } }); $('b-my').click(); $('pf-look').click(); look('g', 1);
  ok(F.get().look.style === 0 && F.get().gender === 'female', 'a player already made keeps the hair when the body changes'); D.goHome();
  // saves from when a gender was asked
  const load = pr => { fresh(); memory['tryline.v1'] = json({ settings:{ played:9, cat:pr.cat || 'men', diff:1 }, profile:pr.p }); X.load(); D.goHome(); };
  load({ p:{ age:'adult', gender:'female', look:null }, cat:'women' }); ok(F.get().gender === 'female' && F.decides() === 'women' && quick()[0] === 'women', 'an old save, Female with no look: still Female, still Women');
  $('b-my').click(); $('pf-look').click(); ok(F.lookDraft().g === 1 && F.lookDraft().style === 11, 'and the player made from it starts as hers'); D.goHome();
  load({ p:{ age:'junior', gender:'male', look:{ ...LOOK, g:0 } } }); ok(json(F.get()) === json({ age:'junior', gender:'male', look:{ ...LOOK, g:0 } }) && quick()[0] === 'men', 'an old save, Male with a look: as it was');
  load({ p:{ age:'adult', gender:'na', look:{ ...LOOK, g:1 } } }); ok(F.get().gender === 'na' && F.get().look.g === 1 && F.decides() === 'men' && quick()[0] === 'men', 'an old save, Not Say with a female body: kept as it was, playing Men');
  $('b-my').click(); $('pf-look').click(); look('hair', 2); ok(F.get().gender === 'na' && F.get().look.g === 1 && st.cat === 'men', 'a new hair colour leaves Not Say and the side alone');
  look('g', 1); ok(F.get().gender === 'female' && st.cat === 'women' && saved().profile.gender === 'female', 'Female pressed on the Body row, though it was her body already: Female now, and Women'); D.goHome();
  load({ p:{ age:'mini', gender:'na', look:null }, cat:'minis' }); ok(F.get().gender === 'na' && quick()[0] === 'minis', 'an old save, a Mini with Not Say: Minis');
  load({ p:{ age:'adult', gender:null, look:{ ...LOOK, g:0 } }, cat:'women' }); $('b-my').click(); $('pf-look').click(); look('hair', 3);
  ok(F.get().gender === null && st.cat === 'women', 'an old save with a look, no gender and Women picked: a new hair colour does not move it off Women'); D.goHome();
  // no way left to be asked: no Gender row or card anywhere
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), src = fs.readFileSync(new URL('../src/profile.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  ok(!/>Gender</.test(html) && !/Not Say/.test(html + src) && !/set-gender|pf-gender/.test(html + src), 'no Gender row on My Profile or in Settings, and Not Say offered nowhere');
  fresh();
}

// 4. What each answer sets: the level and the category for every age group and gender; a club's country from the ladder.
{
  const want = { mini:{ male:'minis', female:'minis', na:'minis', null:'minis' }, junior:{ male:'men', female:'women', na:'men', null:'men' }, adult:{ male:'men', female:'women', na:'men', null:'men' }, null:{ male:'men', female:'women', na:'men', null:'men' } };
  const lv = { mini:[0, true], junior:[0, false], adult:[1, false], null:[1, false] };
  const bad = [];
  for (const age of ['mini', 'junior', 'adult', null]) for (const g of ['male', 'female', 'na', null]) {
    fresh();
    if (g === 'na') F.apply(age, 'na');                    // an old save's, no longer offered: what it set
    else { F.open(); if (age) F.answer(age); else $('su-skip').click(); $('su-skip').click(); $('t-skip').click(); if (g) { T.sidesOf.careerLookSet('g', g === 'female' ? 1 : 0); $('ck-done').click(); } else $('ck-skip').click(); }
    const cat = st.cat, got = [st.diff, st.kids];
    if (cat !== want[age][g] || json(got) !== json(lv[age])) bad.push(`${age}/${g}: ${cat} ${json(got)}`);
  }
  ok(!bad.length, `Mini: the Kids level and Minis whoever plays; Junior: Easy; Adult: Normal; Men for Male and Not Say, Women for Female; with no age group the gender alone, Normal kept (${bad.join('; ') || '16 pairs'})`);
  ok(F.level('adult') === 2 && F.level('junior') === 1 && F.level('mini') === 0 && F.level(null) === null && F.cat(null, null, 'women') === null, 'the Difficulty row\'s buttons: Kids, Easy, Normal; nothing for nothing');
  // an answer left blank keeps the side as it is: a gender alone never moves a side off Minis, an age group alone never between Men and Women
  const keep = [['adult', null, 'women', 'women'], ['junior', null, 'women', 'women'], ['adult', null, 'men', 'men'], ['adult', null, 'minis', 'men'], ['junior', null, 'minis', 'men'],
    [null, 'na', 'minis', 'minis'], [null, 'male', 'minis', 'minis'], [null, 'female', 'minis', 'minis'], [null, 'male', 'women', 'men'], [null, 'female', 'men', 'women'], [null, 'na', 'men', 'men'],
    ['adult', 'female', 'minis', 'women'], ['junior', 'na', 'women', 'men'], ['mini', null, 'women', 'minis']];
  const wrong = keep.filter(([a, g, cur, want]) => F.cat(a, g, cur) !== want).map(([a, g, cur, want]) => `${a}/${g} on ${cur}: ${F.cat(a, g, cur)}, not ${want}`);
  ok(!wrong.length, `a blank answer keeps the side: Junior or Adult alone keep Men or Women (Minis to Men), a gender alone keeps Minis, both given the table (${wrong.join('; ') || keep.length + ' cases'})`);
  const nat = id => { const t = club(id); return F.natOf(t, null); };
  ok(nat('BTH') === 'ENG' && nat('TLS') === 'FRA' && nat('DUB') === 'IRE' && nat('EDI') === 'SCO' && nat('CDF') === 'WAL' && nat('TRE') === 'ITA' && nat('AYR') === 'SCO' && nat('FAR') === 'ENG' && nat('EAL') === 'ENG' && nat('CPT') === 'RSA' && nat('AKL') === 'NZL', 'a club\'s country from the ladder: Bath England, Toulouse France, the URC\'s by their own (Dublin Ireland, Edinburgh Scotland, Cardiff Wales, Treviso Italy), Ayr Scotland, Farnham and Ealing England, Cape Town South Africa, Auckland New Zealand');
  ok(F.natOf({ key:'my0', custom:true, name:'X' }, null) === null && F.natOf(X.NATIONS[0], null) === null, 'none for a team you made or a nation');
}

// 5. Nothing locks: the category, the level and My Team change as ever afterwards, and never rewrite the age group or the gender.
{
  fresh(); F.open(); F.answer('mini'); $('su-skip').click(); $('t-skip').click(); T.sidesOf.careerLookSet('g', 1); $('ck-done').click();
  ok(st.kids && st.diff === 0 && st.cat === 'minis', 'Mini, Female: the Kids level and Minis');
  ok(T.drills.barred('tackle') && T.drills.barred('scrum') && T.drills.barred('back') && !T.drills.barred('tag'), 'so Mini hides Contact Games (Tackling, Driving, Ball Back), as the App Store note and README now say');
  X.catPick('women'); ok(st.cat === 'women' && F.get().age === 'mini' && F.get().gender === 'female', 'Women picked on the team screen afterwards: the category moves, the profile does not');
  T.kids.segSet(2); X.save(); ok(st.diff === 1 && !st.kids && F.get().age === 'mini' && saved().profile.age === 'mini', 'the Difficulty row moved to Normal: the level moves, the age group stays');
  H.myPick(club('BTH')); ok(st.myClub === 'BTH' && F.get().age === 'mini', 'My Team changed: the profile as it was');
}

// 5b. Skill Games by age group (the owner, 2026-11-14: "Remove the contact mini games for mini players. Same for scrums until adult", the
//     scrums "Driving Game Only"): a Mini has no Contact Games at any level and on any side, a Junior Tackling and Ball Back with no Driving,
//     an Adult or no age group all three, and the Kids level and Minis bar all three as ever, whatever the age group. One rule
//     (practiceBarred) by every route in: the Skill Games screen, its cards, practiceStart, Next Game, Try Again, the career's Train and its
//     drills, a save put back. Mini plays the tag forms as the youngest do. The layout at every size is tools/home.mjs's (Skill Games for each
//     player).
{
  const PR = T.practice, DR = T.drills, OPEN = ['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend'], ALL = OPEN.concat(['tackle', 'scrum', 'back']), JUNIOR = OPEN.concat(['tackle', 'back']);
  const games = () => DR.DRILLS.filter(d => !DR.barred(d.id)).map(d => d.id);
  const screen = () => ({ group:!$('pr-contact').hidden, n2:$('pr-contact').classList.contains('n2'), cards:['tackle', 'scrum', 'back'].filter(id => !$('pr-' + id).hidden) });
  const LEVELS = [['Minis', 0], ['Juniors', 1], ['Adults', 2], ['Professional', 3], ['International', 4]], CATS = ['men', 'women', 'minis'];
  const seenWas = st.drillSeen.slice(), lockerWas = T.locker.state(), saveWas = memory['tryline.v1'];
  const as = (age, seg, cat) => { fresh(); F.set({ age, gender:null, look:null }); T.kids.segSet(seg); st.cat = cat; st.drillSeen = DR.DRILLS.map(d => d.id); PR.leave(); D.goHome(); H.open('drills'); };   // every Watch How seen, so a card opens on its ready card
  // each age group's list, at every level and on every side
  const want = (age, seg, cat) => (seg === 0 || cat === 'minis' || age === 'mini' ? OPEN : age === 'junior' || seg === 1 ? JUNIOR : ALL);
  const bad = [];
  for (const age of ['mini', 'junior', 'adult', null]) for (const [lv, seg] of LEVELS) for (const cat of CATS) {
    as(age, seg, cat); const w = want(age, seg, cat), s = screen();
    const shown = w === OPEN ? !s.group && !s.n2 && !s.cards.length : w === JUNIOR ? s.group && s.n2 && json(s.cards) === '["tackle","back"]' : s.group && !s.n2 && s.cards.length === 3;
    if (json(games()) !== json(w) || !shown) bad.push(`${age}/${lv}/${cat}: ${games().join(',')} ${json(s)}`);
  }
  ok(!bad.length, `Skill Games follow the stricter of the difficulty, profile age and team category: Minis seven, Juniors nine, Adults and above ten (${bad.slice(0, 4).join('; ') || '60 cases'})`);
  as(null, 2, 'men'); ok(json(games()) === json(ALL) && !DR.barred('scrum'), 'no age group counts as Adult: all ten, Driving with them');
  // the cause, pinned: a Mini who left the Kids level (past the grown-up check before 1.7, past Leave Minis? since), then played Men on
  // 2 Players' switch, used to see all three
  fresh(); F.age('mini'); T.kids.segSet(2);
  X.catPick('men'); D.goHome(); H.open('drills');
  ok(F.get().age === 'mini' && !st.kids && st.cat === 'men' && ['tackle', 'scrum', 'back'].every(id => DR.barred(id)) && !screen().group, `a Mini on Normal playing Men (the Kids level left, Men on 2 Players' switch): still no Contact Games (${json([st.diff, st.kids, st.cat, games()])})`);
  // every route in, for a Junior and a Mini, on Normal and Men, so only the age group bars them
  for (const [age, barred] of [['junior', ['scrum']], ['mini', ['tackle', 'scrum', 'back']]]) {
    as(age, 2, 'men');
    for (const id of barred) {
      PR.start(id); ok(!PR.state(), `${age}: practiceStart('${id}') opens nothing`);
      $('pr-' + id).click(); ok(!PR.state(), `${age}: ${id}'s card, pressed anyway, opens nothing`);
      PR.start(id, { onDone() {} }); ok(!PR.state(), `${age}: a caller's practiceStart('${id}') opens nothing`);
    }
    PR.start('tag'); const seen = []; for (let i = 0; i < 30; i++) { $('pr-next').click(); seen.push(PR.state().id); }
    const may = age === 'junior' ? JUNIOR : OPEN;
    ok(seen.every(id => !barred.includes(id)) && may.every(id => seen.includes(id)), `${age}: Next Game goes round every game it may play and never ${barred.join(', ')} (${[...new Set(seen)].join()})`);
    PR.leave();
  }
  as('junior', 2, 'men'); PR.start('tackle'); $('pr-next').click(); ok(PR.state() && PR.state().id === 'back', 'Junior: Next Game from Tackling is Ball Back, Driving passed over'); PR.leave();
  // Try Again on a drill the player may no longer play starts nothing (Driving played as an Adult, the profile then a Junior's)
  as('adult', 2, 'men'); PR.start('scrum'); $('pr-retry').click(); PR.finish(false, 'x', 0); const ran = PR.state();
  F.set({ age:'junior', gender:null, look:null }); $('pr-retry').click();
  ok(ran && ran.done && PR.state() === ran && !ran.ready, 'Try Again on Driving once the profile is a Junior\'s: no new run starts');
  $('pr-next').click(); ok(PR.state() && PR.state().id === 'back', 'and Next Game from it is Ball Back'); PR.leave();
  // the career: Train lists what the player may play, and nothing else opens
  for (const [age, list] of [['junior', JUNIOR], ['mini', OPEN], ['adult', ALL]]) {
    as(age, 2, 'men');
    const cr = C.create({ pos:'B', num:6, club:{ id:'TST', name:'Testers', kit:'#123456', trim:'#abcdef', pace:4, power:3, handling:4, kicking:3, stamina:3 } }); C.set(cr);
    C.renderTrain(); const ct = $('ct-list').innerHTML, g = ct.indexOf('Contact Games (U9 and Up)');
    const listed = ALL.filter(id => ct.includes(`data-drill="${id}"`)), hard = list.filter(id => !OPEN.includes(id));
    ok(json(C.drills(cr).map(d => d.id)) === json(list) && json(listed) === json(list) && (hard.length ? g > 0 && hard.every(id => ct.indexOf(`data-drill="${id}"`) > g) : g < 0 && !/pr-coach/.test(ct)), `${age}: the career's Train lists ${list.length} games${hard.length ? ', ' + hard.join(', ') + ' under Contact Games' : ', no Contact Games'} (${listed.join(',')})`);
    for (const id of ALL.filter(id => !list.includes(id))) { cr.trained = false; ok(C.train(id) === false && !PR.state(), `${age}: the career's Train never opens ${id}`); }
    if (age !== 'mini') { cr.trained = false; ok(C.train('tackle') === true && PR.state() && PR.state().id === 'tackle', `${age}: Tackling opens from the career`); PR.leave(); }
    C.set(null);
  }
  // the tag forms: a Mini plays Defend a Breakaway and Create a Gap as the youngest do, at any level; a Junior tackles
  as('mini', 3, 'men'); PR.start('defend');
  ok(PR.state().tagOnly && $('pr-objective').textContent === 'Get Across and Pull the Tag' && /Pull Tag/.test($('pr-feedback').textContent) && !/Tackle/.test($('pr-feedback').textContent) && $('pr-coach').hidden, 'Mini on Hard, playing Men: Defend a Breakaway asks for a tag, not a tackle, no coach line'); PR.leave();
  PR.start('pass'); ok(PR.state().tagOnly, 'and Create a Gap is tag'); PR.leave();
  as('junior', 2, 'men'); PR.start('defend'); ok(!PR.state().tagOnly && $('pr-objective').textContent === 'Get Across and Stop the Runner' && !$('pr-coach').hidden, 'Junior: Defend a Breakaway is a tackle, with the coach line, as for an Adult'); PR.leave();
  // the Locker's Star Pupil counts the games the player can see
  for (const [age, n] of [['adult', 10], [null, 10], ['junior', 9], ['mini', 7]]) { as(age, 2, 'men'); ok(T.locker.tiers('star')[2] === n, `Star Pupil's Gold for ${age || 'no age group'}: three stars in all ${n} (${T.locker.tiers('star')[2]})`); }
  // Settings' Age Group: the Skill Games screen follows at once, without leaving Settings
  as('adult', 2, 'men'); H.open('settings');
  F.age('junior'); const sj = screen(); F.age('adult'); const sa = screen(); F.age('mini'); const sm = screen();
  // a Mini leaving Mini is asked Leave Minis? (gate, 1.7): nothing moves while it is up, Keep Minis keeps the seven, and Change lands on
  // the Junior's list at once, still in Settings, with no grown-up check
  F.age('junior'); const asked = !!T.kids.minis.open() && !T.kids.gate(), sw = screen(), aw = F.get().age;
  T.kids.minis.close(false); const sq = screen(), aq = F.get().age;
  F.age('junior'); T.kids.minis.close(true); const sk = screen();
  ok(H.step() === 'settings' && json(sj) === json({ group:true, n2:true, cards:['tackle', 'back'] }) && json(sa) === json({ group:true, n2:false, cards:['tackle', 'scrum', 'back'] }) && !sm.group && !sm.cards.length && json(sk) === json(sj) && F.get().age === 'junior' && !T.kids.minis.open() && !T.kids.gate(),
    `Settings' Age Group redraws Skill Games as it is tapped: Junior two, Adult three, Mini none, Junior again (through Leave Minis?'s Change) two (${json([sj, sa, sm, sk])})`);
  ok(asked && aw === 'mini' && aq === 'mini' && json(sw) === json(sm) && json(sq) === json(sm), `a Mini tapping Junior in Settings is asked Leave Minis?, no grown-up check, and nothing moves while it is up or on Keep Minis: still none (${json([asked, aw, aq, sw, sq])})`);
  // a save put back: an Adult's Driving starred and its Watch How seen, loaded with a Junior's profile
  fresh(); memory['tryline.v1'] = json({ settings:{ diff:2, cat:'men', drillSeen:['scrum'] }, profile:{ age:'junior' }, locker:{ n:{}, drills:['scrum', 'tackle'] } }); X.load(); D.goHome(); H.open('drills');
  PR.start('scrum');
  ok(F.get().age === 'junior' && !PR.state() && $('pr-scrum').hidden && T.locker.tiers('star')[2] === 9, 'a save with Driving starred and seen, put back with a Junior\'s profile: no Driving card, it opens by no route, and Star Pupil counts nine');
  fresh(); st.drillSeen = seenWas; T.locker.set(lockerWas); memory['tryline.v1'] = saveWas;
  // said where a grown-up and the next builder look: README's Profile and Skill Games, in the owner's words, and For Grown-Ups
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8'), sec = h => readme.slice(readme.indexOf('\n## ' + h + '\n'), readme.indexOf('\n## ', readme.indexOf('\n## ' + h + '\n') + 4));
  const quote = /the owner, 2026-11-14: "Remove the contact mini games for mini players\. Same for scrums until adult"; asked which scrums: "Driving Game Only"/;
  ok(quote.test(sec('Profile')) && quote.test(sec('Skill Games')) && /practiceBarred/.test(sec('Skill Games')) && /\| Junior \| Tackling and Ball Back; no Driving \|/.test(sec('Profile')), 'README\'s Profile and Skill Games give the rule in the owner\'s words, with the date');
  ok(/Mini hides Contact Games at any level, and Driving waits for Adult\./.test(readGameSource()), 'For Grown-Ups says it: Mini hides Contact Games at any level, and Driving waits for Adult');
}

// 6. My Profile: Change in My Team's box opens it for every player; the age group changed there, the gender by Change Look (no grown-up check: a Mini
//    leaving Mini is asked Leave Minis? first, the owner, 2026-11-14); My Team's Change one press on, coming back here.
{
  fresh(); X.restore({ settings:{ myClub:'BTH', myNat:'WAL' } });
  H.render(); ok($('b-my').getAttribute('aria-label') === 'Change My Profile: Bath, Wales', `the home's Change is read out for where it goes, My Profile (${$('b-my').getAttribute('aria-label')})`);
  $('b-my').click();
  ok(shown() === 's-profile' && /Bath/.test($('pf-club').innerHTML) && /Wales/.test($('pf-club').innerHTML) && $('pf-team').getAttribute('aria-label') === 'Change My Team: Bath, Wales', 'Change in My Team\'s box: My Profile, with My Team on it, for a player who never saw the setup');
  ok($('pf-look').textContent === 'Make Your Look' && !$('pf-shirt').hidden, 'no look yet: the club\'s shirt, and Make Your Look');
  $('pf-team').click(); ok(shown() === 's-teams' && D.pickMode() === 'my' && $('t-title').textContent === 'Pick Your Club', 'My Team\'s Change: its picker, one press on (its old job)');
  ok($('t-back').textContent === 'Back to Profile', `its Back names where it goes: Back to Profile (${$('t-back').textContent})`);
  ok($('t-go').textContent === 'Done', 'on My Team\'s club its primary is Done');
  P.step(0, 1); const next = X.listName(P.view(0).team); P.go(); ok(shown() === 's-teams' && $('t-title').textContent === 'Pick Your Country' && st.myClub !== 'BTH', `Pick ${next}: the country next, as ever`);
  P.go(); ok(shown() === 's-profile', 'Done: back to My Profile');
  $('pf-team').click(); $('t-back').click(); ok(shown() === 's-profile', 'and Back to it too');
  D.openTeams('my'); ok($('t-back').textContent === 'Back to Menu', 'opened any other way, My Team\'s picker says Back to Menu'); $('t-back').click(); ok(shown() === 's-home', 'and goes home as before');
  $('b-my').click(); F.age('adult'); ok(F.get().age === 'adult' && st.diff === 1 && !st.kids && st.cat === 'men' && saved().profile.age === 'adult', 'Adult on My Profile: Normal and Men, saved');
  F.gender('female'); ok(F.get().gender === 'female' && st.cat === 'women' && st.diff === 1, 'Female: Women, the level left alone');
  F.age('mini'); ok(st.kids && st.diff === 0 && st.cat === 'minis', 'Mini: the Kids level and Minis');
  F.age('junior'); ok($('m-gate').hidden && !!T.kids.minis.open() && st.kids && F.get().age === 'mini', 'Junior from Mini: Leave Minis? first, never the grown-up check, nothing changed yet');
  $('mn-keep').click(); ok(!T.kids.minis.open() && st.kids && F.get().age === 'mini' && st.cat === 'minis' && shown() === 's-profile', 'Keep Minis: still the Kids level, still Mini, My Profile open');
  F.age('junior'); $('mn-go').click();
  ok($('m-gate').hidden && !T.kids.minis.open() && !st.kids && st.diff === 0 && F.get().age === 'junior' && st.cat === 'women', 'Change: Junior, Easy with the Kids level off, Women');
  { const sg = () => json([!$('pr-contact').hidden, ['tackle', 'scrum', 'back'].filter(id => !$('pr-' + id).hidden)]);   // Skill Games as the home now draws it
    ok(sg() === json([true, ['tackle', 'back']]) && T.drills.barred('scrum') && !T.drills.barred('tackle'), `and Skill Games is a Junior's at once, before anything else is opened: Tackling and Ball Back, no Driving (${sg()})`); }
  $('pf-look').click(); ok(shown() === 's-career-look' && F.lookFor() === 'profile' && $('ck-back').textContent === 'Back to Profile' && $('ck-pback').hidden && $('ck-done').hidden && !$('ck-body-f').hidden, 'Make Your Look: Your Look, its Body row with it, and Back to Profile');
  T.sidesOf.careerLookSet('hair', 5); ok(F.get().look && F.get().look.hair === 5 && F.get().look.g === 1 && saved().profile.look.hair === 5, 'a pick there is kept at once, on her body');
  $('ck-back').click(); ok(shown() === 's-profile' && $('pf-look').textContent === 'Change Look', 'Back to Profile; Change Look now');
  F.gender('male'); ok(F.get().look.g === 0 && st.cat === 'men', 'Male: the look\'s body follows, and Men');
  $('pf-look').click(); ok(F.lookDraft().g === 0, 'Change Look: the body as it was');
  T.sidesOf.careerLookSet('g', 1); ok(F.get().look.g === 1 && F.get().gender === 'female' && st.cat === 'women', 'Female picked there: her body, Female, and Women');
  $('ck-back').click(); $('pf-back').click(); ok(shown() === 's-home', 'Back to Settings');
  // a player who has picked a side, filling in one question with the other blank: the side is kept (the review's cases, 2026-11-11)
  const once = (set, tap) => { fresh(); Object.assign(st, set); X.save(); $('b-my').click(); tap(); return { cat:st.cat, diff:st.diff, kids:st.kids, gate:!$('m-gate').hidden, barred:T.drills.barred('tackle') }; };
  const w = once({ cat:'women', diff:1 }, () => F.age('adult'));
  ok(w.cat === 'women' && w.diff === 1 && !w.gate, `Women, then Adult with no gender: still Women, Normal (${json(w)})`);
  const wj = once({ cat:'women', diff:2 }, () => F.age('junior'));
  ok(wj.cat === 'women' && wj.diff === 0, `Women on Hard, then Junior with no gender: still Women, Easy (${json(wj)})`);
  const mn = once({ cat:'minis', kids:false, diff:1 }, () => F.gender('na')), mm = once({ cat:'minis', kids:false, diff:1 }, () => F.gender('male')), mf = once({ cat:'minis', kids:false, diff:1 }, () => F.gender('female'));
  ok(mn.cat === 'minis' && mm.cat === 'minis' && mf.cat === 'minis' && mn.barred && mm.barred && mf.barred, `Minis, then a gender with no age group: still Minis (Not Say mixed by default, Male and Female too), Contact Games still hidden (${json([mn, mm, mf])})`);
  const ma = once({ cat:'minis', kids:false, diff:1 }, () => F.age('adult'));
  ok(ma.cat === 'men' && !ma.barred, `Minis, then Adult: Men, the age group says so (${json(ma)})`);
  const mw = once({ cat:'men', diff:1 }, () => F.gender('female'));
  ok(mw.cat === 'women' && mw.diff === 1, 'Men, then Female with no age group: Women, the level left alone');
  // the row already chosen, pressed again: nothing set again
  fresh(); $('b-my').click(); F.age('adult'); F.gender('male'); T.kids.segSet(3); X.catPick('women'); F.age('adult'); F.gender('male');
  ok(st.diff === 2 && st.cat === 'women' && F.get().age === 'adult' && F.get().gender === 'male', `Adult and Male pressed again after Hard and Women were picked: Hard and Women kept (${st.diff}, ${st.cat})`);
  F.age('junior'); ok(st.diff === 0 && st.cat === 'men', 'a different age group is set as ever: Junior, Easy, and Men for Male');
  $('pf-back').click();
}

// 6b. Settings' Age Group, under Difficulty (its Gender, beside it until 2026-12-17, gone: Your Look sets it) (the owner, 2026-11-11: "once gender / age section chosen, have them in settings to
//     change"): the profile's answers, none pressed with none; a tap does what My Profile's does (profileAge: the same
//     function, wired to both rows by profileSeg): the level and the category, no grown-up check (a Mini leaving Mini is asked Leave
//     Minis?, and Keep Minis changes nothing), the Difficulty row moved at once, Difficulty moved later never rewriting the profile. Pressed in the browser part.
{
  fresh(); H.open('settings');
  ok(H.step() === 'settings' && /^<button data-v="mini">Mini<\/button><button data-v="junior">Junior<\/button><button data-v="adult">Adult<\/button>$/.test($('set-age').innerHTML), 'Settings: Age Group (Mini | Junior | Adult), the names alone, as its other rows');
  const src = fs.readFileSync(new URL('../src/profile.js', import.meta.url), 'utf8'), menus = fs.readFileSync(new URL('../src/ui-menus.js', import.meta.url), 'utf8');
  ok(/function profileSettings\(\) \{ profileSeg\('set-age', false\); \}/.test(src) && /profileSeg\('pf-age', true\);/.test(src)
    && /b\.addEventListener\('click', \(\) => profileAge\(b\.dataset\.v\)\)/.test(src) && /if \(typeof profileSettings === 'function'\) profileSettings\(\);/.test(menus),
    'one builder for both screens\' rows (profileSeg): a press is profileAge on My Profile and in Settings alike, and the home draws Settings\' each time it renders');
  // each tap, from a new game (Normal, Men): the age group's level, the category by the gender
  const want = { mini:[0, true], junior:[0, false], adult:[1, false] }, bad = [];
  for (const g of ['male', 'female', 'na']) for (const a of ['mini', 'junior', 'adult']) {
    fresh(); H.open('settings'); F.gender(g); F.age(a);
    const cat = a === 'mini' ? 'minis' : g === 'female' ? 'women' : 'men';
    if (st.cat !== cat || st.diff !== want[a][0] || st.kids !== want[a][1] || F.get().age !== a || F.get().gender !== g || H.step() !== 'settings' || shown() !== 's-home' || saved().profile.age !== a) bad.push(`${g}/${a}: ${st.cat} ${st.diff} ${st.kids}`);
  }
  ok(!bad.length, `A gender set, then Age Group in Settings: Mini the Kids level and Minis, Junior Easy, Adult Normal; Men for Male and Not Say, Women for Female; saved, Settings still open (${bad.join('; ') || '9 pairs'})`);
  fresh(); H.open('settings'); F.age('adult'); F.gender('female'); T.kids.segSet(3); F.gender('male');
  ok(st.diff === 2 && st.cat === 'men' && F.get().gender === 'male', 'a gender set moves the category only, never the level (Hard kept)');
  T.kids.segSet(0); H.render(); ok(F.get().age === 'adult' && st.kids, 'Difficulty moved afterwards (Kids) never rewrites the profile: still Adult');
  // no grown-up check on an age group (the owner, 2026-11-14); a Mini leaving Mini is asked Leave Minis?, from Settings as from My Profile
  const MN = T.kids.minis;
  fresh(); H.open('settings'); F.age('mini'); ok(st.kids && st.diff === 0 && st.cat === 'minis' && $('m-gate').hidden && !MN.open(), 'Mini from Normal: the Kids level and Minis, nothing asked');
  F.age('adult'); ok($('m-gate').hidden && !!MN.open() && st.kids && st.cat === 'minis' && F.get().age === 'mini', 'Adult from Mini: Leave Minis? first, never the grown-up check, nothing changed yet');
  $('mn-keep').click(); ok(!MN.open() && st.kids && st.diff === 0 && st.cat === 'minis' && F.get().age === 'mini' && H.step() === 'settings' && saved().profile.age === 'mini', 'Keep Minis: still Mini, still the Kids level and Minis, in the save too, Settings open');
  F.gender('female'); ok($('m-gate').hidden && !MN.open() && st.kids && st.cat === 'minis' && F.get().gender === 'female', 'a gender set by a Mini asks nothing and keeps Minis (mixed)');
  F.age('junior'); $('mn-go').click();
  ok($('m-gate').hidden && !MN.open() && !st.kids && st.diff === 0 && st.cat === 'women' && F.get().age === 'junior' && H.step() === 'settings', 'Change: Junior, Easy with the Kids level off, Women (Female)');
  F.age('junior'); ok(!T.kids.gate() && !MN.open() && F.get().age === 'junior', 'the age group already chosen, pressed again: nothing set again');
  F.age('adult'); ok(!T.kids.gate() && !MN.open() && F.get().age === 'adult' && st.diff === 1, 'Junior to Adult: at once, nothing asked');
  T.kids.segSet(0); F.age('junior'); ok(!T.kids.gate() && !MN.open() && !st.kids && st.diff === 0 && F.get().age === 'junior', 'an Adult on the Kids level picking Junior: off Kids at once, nothing asked (not a Mini)');
  // My Profile and Settings: one profile, so each shows what the other set (drawn and pressed: the browser part)
  $('b-my').click(); F.age('adult'); H.open('settings'); ok(F.get().age === 'adult' && st.cat === 'women' && H.step() === 'settings', 'Adult on My Profile, then Settings: the same profile (Adult, Female), Women');
}

// 6c. The team screen (the owner: "don't include on the team selection page the filter for age"): once the profile decides the category (a
//     Mini, or a Junior or an Adult with a gender) Men | Women | Minis is hidden and the teams follow the profile as the screen opens; with
//     an answer missing the switch stays, the category as it was. 2 Players keeps the switch (two people share the device); Career and the
//     setup hide it as ever. A side remembered in a category the profile no longer plays falls back as a category changed does. My Team with
//     no switch lists every country (Canada on Men, Argentina on Women); the tour's primary names the category, as the World Cup's does.
{
  const cases = [[null, null, null], ['adult', null, null], ['junior', null, null], [null, 'female', null], [null, 'na', null], ['mini', null, 'minis'], ['mini', 'female', 'minis'], ['junior', 'male', 'men'], ['junior', 'female', 'women'], ['adult', 'female', 'women'], ['adult', 'na', 'men']];
  const bad = [];
  for (const [age, gender, cat] of cases) for (const mode of ['quick', 'champ', 'my']) {
    fresh(); F.set({ age, gender, look:null }); st.cat = 'women'; st.pick = [null, null];
    if (mode === 'champ') D.openTeams('champ', 'int'); else D.openTeams(mode);
    const want = cat || 'women';
    if (F.decides() !== cat || $('t-cat').hidden !== !!cat || st.cat !== want) bad.push(`${age}/${gender} ${mode}: hidden ${$('t-cat').hidden}, ${st.cat}`);
  }
  ok(!bad.length, `Quick Match, Championship and My Team: Men | Women | Minis hidden once the profile decides (a Mini; a Junior or an Adult with a gender), the category the profile's as the screen opens; shown, the category kept, with an answer missing (${bad.join('; ') || cases.length*3 + ' cases'})`);
  fresh(); F.set({ age:'adult', gender:'female', look:null }); st.cat = 'men'; D.openTeams('champ', 'int');
  ok($('t-cat').hidden && /Women$/.test($('t-go').textContent) && P.view(0).team === X.natList('women').find(t => t.id === P.view(0).team.id), `Championship as an Adult and Female: no switch, the women's twelve (${$('t-go').textContent})`);
  fresh(); F.set({ age:'adult', gender:'male', look:null }); st.cat = 'women'; D.openTeams('quick'); P.set(0);
  ok($('t-cat').hidden && $('t-go').textContent === 'Kick off' && st.cat === 'men', `Quick Match as an Adult and Male: Men, named so (${$('t-go').textContent})`);
  fresh(); F.set({ age:'adult', gender:'male', look:null }); st.cat = 'women'; D.openJoin(); D.openTeams('two');
  ok(!$('t-cat').hidden && st.cat === 'women' && F.catFixed() === null, '2 Players keeps Men | Women | Minis and its own category (two people share the device): the profile decides nothing there');
  X.catPick('minis'); ok(st.cat === 'minis' && F.get().age === 'adult', 'and its switch still works, never rewriting the profile'); D.setTwo(false); D.goHome();
  fresh(); F.set({ age:'adult', gender:'female', look:null }); C.newOpen(); C.clubOpen();
  ok(D.pickMode() === 'career' && $('t-cat').hidden && C.draft().cat === 'women', 'Career\'s Change Club: no switch, as ever (New Player has its own Men | Women)');
  C.catPick('men'); C.clubOpen(); ok(C.draft().cat === 'men' && D.pickMode() === 'career' && $('t-cat').hidden, 'its own category, Men, kept against the profile\'s Women'); D.goHome();
  // a side remembered in another category: Bath (in every category) set again as Bath on Men; Canada (Women only) gone, no longer set
  fresh(); st.myClub = 'FAR'; F.set({ age:'adult', gender:'male', look:null }); st.pick = [{ id:'CDN', cat:'women', g:'nat.cdn' }, { id:'BTH', cat:'women', g:'eng' }];   // My Team's club Farnham, a fixture (1.10: none by default)
  D.openTeams('quick');
  ok(st.cat === 'men' && $('t-cat').hidden && X.listName(P.view(0).team) === 'Farnham' && !P.state().sides[0].set && X.listName(P.view(1).team) === 'Bath' && P.state().sides[1].set, `picks remembered on Women, the profile Men: Canada gone (Your Team back on My Team's club, not set), Bath set as Bath on Men (${X.listName(P.view(0).team)}, ${X.listName(P.view(1).team)})`);
  fresh(); F.set({ age:'adult', gender:'female', look:null }); st.pick = [{ id:'CDN', cat:'women', g:'nat.cdn' }, { id:'BTH', cat:'women', g:'eng' }];
  D.openTeams('quick'); ok(st.cat === 'women' && P.view(0).team.id === 'CDN' && P.state().sides[0].set && P.state().sides[1].set, 'the same picks with the profile Women: both set again, as before');
  fresh(); D.openTeams('quick'); ok(!$('t-cat').hidden && st.cat === 'men', 'no profile (a save from before it, or the setup skipped): the switch as ever');
  // My Team with no switch: every country, the two the category has not got among them (the review, 2026-11-11: with the switch gone a Male,
  // Not Say or Mini profile could no longer reach Canada or the USA, a Female one Argentina or Japan); with the switch, the category's own
  const nats = () => P.view(0).ladder.filter(g => g.key.startsWith('nat.')).map(g => g.teams[0].id);
  const myNats = (age, gender) => { fresh(); F.set({ age, gender, look:null }); D.openTeams('my'); return { hidden:$('t-cat').hidden, ids:nats() }; };
  const mm = myNats('adult', 'male'), mf = myNats('adult', 'female'), mn = myNats('mini', null), mna = myNats('junior', 'na'), m0 = myNats(null, null);
  ok([mm, mf, mn, mna].every(m => m.hidden && m.ids.length === (MORE_ON ? 16 : 14)) && ['CDN', 'USA'].every(id => mm.ids.includes(id) && mn.ids.includes(id) && mna.ids.includes(id)) && ['ARG', 'JPN'].every(id => mf.ids.includes(id)) && (!MORE_ON || ['TGA', 'SAM'].every(id => [mm, mf, mn, mna].every(m => m.ids.includes(id)))), `My Team with no switch: all ${MORE_ON ? 'sixteen countries (Tonga and Samoa for everyone)' : 'fourteen countries'}, Canada and the USA for a Male, a Not Say and a Mini, Argentina and Japan for a Female (${[mm, mf, mn, mna].map(m => m.ids.length).join(', ')})`);
  ok(!m0.hidden && m0.ids.length === (MORE_ON ? 14 : 12) && !m0.ids.includes('CDN') && m0.ids.slice(12).join() === (MORE_ON ? 'TGA,SAM' : ''), `with an answer missing, the switch and the category's twelve${MORE_ON ? ', then Tonga and Samoa' : ''}, as ever (${m0.ids.length})`);
  fresh(); F.set({ age:'adult', gender:'male', look:null }); D.openTeams('my'); D.pickTeam(X.NATIONS.find(n => n.id === 'CDN')); D.pickTeam(club('BTH'));
  ok(st.myNat === 'CDN' && T.home.myClub().id === 'BTH' && P.view(0).team.id === 'CDN' && $('t-go').textContent === 'Done' && $('t-title').textContent === 'Pick Your Country' && st.cat === 'men', `an Adult and Male picks Canada as My Team's country, then Bath: on to Canada, Done (${st.myNat}, ${P.view(0).team.name}, ${$('t-go').textContent})`);
  D.goHome(); D.openTeams('quick'); ok(st.cat === 'men' && !P.view(0).ladder.some(g => g.key === 'nat.cdn'), 'and Quick Match still plays Men, its ladder the men\'s twelve (Canada is a country, not a side, there)');
  // the Home Nations Tour names the category on its primary, as the World Cup's Play as does: no switch says it any more
  const tour = (age, gender) => { fresh(); F.set({ age, gender, look:null }); H.champPick('tour'); return $('t-go').textContent; };
  const tours = [tour('adult', 'male'), tour('adult', 'female'), tour('mini', null)];
  ok(json(tours) === json(['Tour New Zealand', 'Tour New Zealand Women', 'Tour New Zealand Minis']), `the tour's primary: Tour New Zealand, Tour New Zealand Women, Tour New Zealand Minis (${tours.join(' | ')})`);
  D.goHome();
}

// 7. Your player: in My Team's box (the art, where it is in: the browser part below), in Career's New Player, and on one man of your side in
//    each mode you play: Quick Match, Championship, a cup. Never a career's (its own player), AI v AI, the demo, Two Player or a tool's match.
{
  fresh(); F.set({ age:'adult', gender:'female', look:{ ...LOOK } });
  C.newOpen(); ok(C.draft().cat === 'women' && json(C.draft().look) === json(LOOK), 'New Career: Women for Female, on your look');
  F.set({ age:'adult', gender:'male', look:{ ...LOOK, g:0 } }); C.newOpen(); ok(C.draft().cat === 'men' && json(C.draft().look) === json({ ...LOOK, g:0 }), 'Men for Male');
  F.set({ age:'adult', gender:'na', look:{ ...LOOK } }); st.cat = 'women'; C.newOpen(); ok(C.draft().cat === 'women' && C.draft().look.g === 1, 'Not Say follows the category: Women');
  st.cat = 'minis'; C.newOpen(); ok(C.draft().cat === 'men' && C.draft().look.g === 0 && C.draft().look.style === 11, 'Minis (Career has none): Men, your look on a male body');
  F.set({ ...NONE }); C.newOpen(); ok(C.draft().cat === 'men' && json(C.draft().look) === json(C.LOOK), 'no profile: Men and the default look, as ever');
  const you = () => T.M.you, mine = () => T.behind.lookOf(T.M.players[F.NUM - 1]);
  F.set({ age:'adult', gender:'female', look:{ ...LOOK } }); st.cat = 'men';
  D.openTeams('quick'); P.set(0); P.set(1); P.kickOff(); ok(you() && you().n === F.NUM && mine().skin === 5 && mine().style === 11, 'Quick Match (Kick Off): your player is the fly-half');
  D.exitMatch();
  X.newChamp(X.CLUBS[0], X.CLUBS.slice(1, 6)); const c = X.champ(), f = c.fixtures[0].find(p => p.includes(c.user)), opp = f[0] === c.user ? f[1] : f[0];
  D.startMatch(c.teams[c.user], c.teams[opp], true); ok(T.M.champ && you() && you().n === F.NUM, 'a championship match: your player'); D.exitMatch(); X.setChamp(null);
  K.set(K.cupNew('euro', { user:club('BTH'), cat:'men' })); const fx = K.cupFixture(K.get()); D.startMatch(K.get().teams[K.get().user], K.get().teams[fx.opp], false, { cup:K.get().id, cupKO:fx.ko });
  ok(T.M.cup === 'euro' && you() && you().n === F.NUM, 'a cup match: your player'); D.exitMatch(); K.set(null);
  C.start({ name:'', pos:'B', num:7, club:X.CLUBS[0] }); C.play();
  ok(T.M.career && you() === null && mine().skin !== 5 && T.behind.lookOf(T.M.players[6]).skin === C.get().look.skin, 'a career match: no profile player, the career\'s own on his shirt (No. 7) as before'); D.exitMatch(); C.set(null);
  T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, auto:true, headless:true }); ok(T.M.you === undefined && mine().skin !== 5, 'AI v AI: none');
  T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:1e9, diff:1, demo:true, auto:true }); ok(T.M.you === undefined, 'the demo: none');
  T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, humans:[true, false], headless:true }); ok(T.M.you === undefined, 'a tool\'s match: none');
  D.startMatch(X.CLUBS[0], X.CLUBS[1], false, { two:true, levels:[1, 1] }); ok(T.M.two && you() === null, 'Two Player: none'); D.exitMatch();
  F.set({ ...NONE }); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); ok(you() === null, 'and nobody\'s, with no look'); D.exitMatch();
}

// 8. The body rule: your face, skin and hair always; the body the side's. A men's side never draws a female body, a women's side never a
//    male one; the mixed Minis yours.
{
  const body = (look, cat) => { fresh(); F.set({ age:'adult', gender:'na', look }); D.startMatch(X.catTeam(X.CLUBS[0], cat), X.catTeam(X.CLUBS[1], cat), false); const l = T.behind.lookOf(T.M.players[F.NUM - 1]); D.exitMatch(); return l; };
  const fem = { ...LOOK, g:1 }, man = { ...LOOK, g:0 };
  const r = [body(fem, 'men'), body(man, 'women'), body(fem, 'minis'), body(man, 'minis'), body(man, 'men'), body(fem, 'women')];
  ok(r.map(l => l.g).join('') === '011001', `a female look on a men's side draws male, a male look on a women's side female, the Minis your own, each side its own otherwise (${r.map(l => l.g).join('')})`);
  ok(r.every(l => l.skin === 5 && l.hair === 5 && l.style === 11 && l.b === 1.12), 'and your skin, hair colour, hair style and build in every one');
  F.set({ ...NONE });
}

// 9. The markup and the words: Title Case labels, no arrow glyph, no em dash, nothing asked but the four, the age line under each age group.
{
  const html = readGameSource(), setup = html.slice(html.indexOf('<section class="screen" id="s-setup"'), html.indexOf('<section class="screen" id="s-career-new"'));
  const src = fs.readFileSync(new URL('../src/profile.js', import.meta.url), 'utf8');
  const small = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'on', 'to', 'in', 'for', 'as', 'at', 'by']);
  const titled = s => s.split(/[\s·]+/).filter(Boolean).every((w, i) => (i && small.has(w)) || !/^[a-z]/.test(w));
  const labels = [...setup.matchAll(/<button[^>]*>([^<]+)<\/button>/g), ...setup.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g), ...setup.matchAll(/<span class="lbl"[^>]*>([^<]+)<\/span>/g)].map(m => m[1].trim()).concat(F.AGES.map(a => a.name), F.BODIES, F.STEPS.map(s => s.title.split('##')[0]), ['Make Your Look', 'Change Look', 'Back to Profile']);   // a title's ##note is for the translators (src/lang.js)
  ok(labels.length >= 14 && labels.every(titled), `every label Title Case (${labels.filter(l => !titled(l)).join(', ') || labels.length + ' labels'})`);
  ok(!/[←-⇿⟵-⟿]/.test(setup + src) && !/—/.test(setup + src), 'no arrow glyph and no em dash on the setup or My Profile, or in the code');
  ok(!/step \d of \d/i.test(setup) && !/'Step ' \+/.test(src), 'no "Step 1 of 4" in words: the game\'s rule for what a child reads (a game, not a lesson: tools/training.mjs), so a bar a step');
  // re-pinned 20 Dec 2026 (the owner's "Player name" step): one box to type in, a first name or nickname, on the setup's Your Name and My Profile, kept on the device; still no email, no birthday
  const inputs = [...(setup + src).matchAll(/<input[^>]*>/g)].map(m => m[0]);
  const want = id => new RegExp(`<input (?:class="inp" )?id="${id}" (?:class="inp" )?type="text" maxlength="12" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="(?:next|done)" aria-(?:labelledby|describedby)`);
  // maxlength 12, PLAYER_NAME's twelve, as Career's First Name has (the review, 20 Dec 2026: at 24 a longer name was cut without a word)
  ok(inputs.length === 2 && want('su-name').test(inputs.find(t => /su-name/.test(t)) || '') && want('pf-name').test(inputs.find(t => /pf-name/.test(t)) || '') && !/email|birth|date|tel|address/i.test(inputs.join(' ')) && !/email|birth/i.test(setup.replace(/class="[^"]*"|id="[^"]*"/g, '')), `one box each to type in, a first name or nickname, no autofill and no spelling sent anywhere; no email, no birthday, nothing else personal (${inputs.length})`);
  ok(/The game asks an age group \(Mini, Junior or Adult\), which can be skipped, to set its level\. It asks no gender: making a male or female player sets the teams, Men or Women, and that can be skipped too\. Both stay on this device\. Mini turns on the Kids level and Minis\./.test(html) && !/asks only an age group/.test(html) && !/never asks for an age/.test(html), 'For Grown-Ups says what it asks (an age group, no gender), what making a player sets, that each can be skipped, what Mini turns on, and that it stays on the device');
  const md = fs.readFileSync(new URL('../PRIVACY.md', import.meta.url), 'utf8'), store = fs.readFileSync(new URL('../store-listing/APP_STORE.md', import.meta.url), 'utf8'), readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  ok(/age group/i.test(md) && /including whether the player is male or female, which sets whether you play Men's or Women's teams/.test(md) && /earlier versions asked for a gender/.test(md) && /age group/i.test(store) && /Setup asks no gender: the player you make on Your Look is male or female/.test(store) && /## Profile/.test(readme) && /node tools\/profile\.mjs/.test(readme), 'PRIVACY.md and the App Store notes say an age group and a look, male or female, are kept on the device, and that setup asks no gender; README has its section');
  const says = t => /hides? Contact Games/.test(t) && /no grown-up check/.test(t) && /Leave Minis\?/.test(t) &&
    /Change/.test(t) && /Keep Minis/.test(t) && /Skip on every step/.test(t) &&
    !/only the grown-up check leaves the Kids level|nothing is shut off|Not Now are on every step/i.test(t);
  ok(says(store) && says(readme), 'the App Review note and README say what Mini shuts off (Contact Games), that leaving it asks no grown-up check but a Mini is asked Leave Minis? first, and Skip, not Not Now, on every step (section 5 pins the behaviour: T.drills.barred)');
  const checks = fs.readFileSync(new URL('./check.mjs', import.meta.url), 'utf8'), howto = fs.readFileSync(new URL('./CHECKS.md', import.meta.url), 'utf8');
  ok(/'profile'/.test(checks) && /tools\/profile\.mjs/.test(howto), 'in the default gate and in CHECKS.md');
}

// 11. Your Union and Your Name (20 Dec 2026, the owner's choice for several players on one phone: "Player name" and "Language and union"
//     steps). Your Union first: the unions as Settings' card has them (their own shirts and names, never a crest or a flag), the game's
//     marked; the same union or one in the same language goes on at once, one in another language loads the page again in it, on at Your
//     Name, with a draft of the setup in this tab's sessionStorage only. Your Name: one box, Skip or Next, the name cleaned as Career's First
//     Name. Left for the home, nothing is kept: the save's own union and language put back. My Profile's Name, and Career's First Name from it.
{
  const L = T.lang, R = () => F.run();
  const person = f => { const was = document.body; document.body = { children:[] }; try { f(); } finally { document.body = was; } };   // a person's page (profileAuto): the stand-in has no body
  let reloads = 0; L.setReload(() => { reloads++; });
  const dev = L.unionDevice(), devU = L.UNIONS.find(u => u.id === dev), same = L.UNIONS.find(u => u.id !== dev && u.lang === devU.lang), other = L.UNIONS.find(u => u.lang !== devU.lang);
  fresh(); sessionStorage.clear(); openAt0();
  const opts = $('su-opts').innerHTML, unions = opts.match(/class="btn su-opt su-union"/g) || [];
  ok(R().step === 0 && $('su-title').textContent === 'Your Union' && /aria-label="1 of 6"/.test($('su-step').innerHTML) && $('su-back').disabled === true && $('su-skip').textContent === 'Skip', 'the setup opens on Your Union, 1 of 6, no Back before it, Skip');
  ok(unions.length === L.UNIONS.length && L.UNIONS.every(u => new RegExp(`data-v="${u.id}" lang="${u.lang}" translate="no" aria-pressed="${u.id === L.union()}"><span class="jw[^"]*"><span class="jersey[^"]*" style="--kit:#[0-9a-f]{6};--trim:#[0-9a-f]{6}"></span></span><span>${u.name}</span>`).test(opts)) && !/<img|flag|crest/i.test(opts), `every union, its shirt and its own name in its own language, the game's marked, no crest or flag (${unions.length})`);
  ok(!$('su-why').hidden && $('su-why').textContent === 'Sets the game\'s language, the wind in miles or kilometres, and the advice in For Grown-Ups.', 'and what it sets, in Settings\' Union card\'s words');
  F.answer(L.union());
  ok(R().step === 1 && R().union === L.union() && reloads === 0 && $('su-title').textContent === 'Your Name' && /aria-label="2 of 6"/.test($('su-step').innerHTML) && $('su-back').disabled === false, 'the game\'s union: on to Your Name at once, 2 of 6, Back there');
  ok(/<input id="su-name" class="inp" type="text" maxlength="12"[^>]*placeholder="First Name or Nickname">/.test($('su-opts').innerHTML) && $('su-why').textContent === 'Kept on This Device' && $('su-skip').textContent === 'Skip', 'Your Name: one box, First Name or Nickname, Kept on This Device (the web), Skip');
  // Say Kept on This Phone (20 Dec 2026, the owner: the save goes into the phone's own backup, so never "Only"): in the iPhone app the phone,
  // on the web, where it may be a computer, the device. The app is Capacitor's bridge saying it is native (nativeOn), stubbed here a moment
  globalThis.Capacitor = { isNativePlatform:() => true, Plugins:{} };
  try { F.step(1); ok($('su-why').textContent === 'Kept on This Phone' && !/Only/.test($('su-why').textContent), 'in the app: Kept on This Phone under Your Name\'s box'); }
  finally { delete globalThis.Capacitor; }
  F.step(1); ok($('su-why').textContent === 'Kept on This Device', 'and on the web again: Kept on This Device');
  // the name check, as Career's First Name has (the review, 20 Dec 2026): a name it refuses stays on the step, saying so, and is not kept
  $('su-name').value = 'Arse'; F.skip();
  ok(R().step === 1 && R().name === null && $('su-why').textContent === 'Let\'s try a different name.', 'a name the check refuses and Next: still on Your Name, Let\'s try a different name. in place of Kept on This Device, nothing kept');
  $('su-name').value = '  Zo\u00eb-Ann 2 <b>  '; F.skip();
  ok(R().step === 2 && R().name === 'Zo\u00eb-Ann b' && $('su-title').textContent === 'Age Group', `a name typed and Next: cleaned as Career's First Name (letters, spaces, hyphens; no digits or markup) (${R().name})`);
  F.back(); ok(R().step === 1 && $('su-name').value === 'Zo\u00eb-Ann b' && $('su-skip').textContent === 'Next' && $('su-why').textContent === 'Kept on This Device', 'Back: the name kept in its box, and Next');
  F.back(); ok(R().step === 0 && /aria-pressed="true"/.test($('su-opts').innerHTML), 'Back again: Your Union, the union kept');
  F.skip(); F.skip(); F.answer('adult'); F.skip(); $('t-skip').click(); $('ck-skip').click();
  ok(shown() === 's-home' && F.get().name === 'Zo\u00eb-Ann b' && saved().profile.name === 'Zo\u00eb-Ann b' && !('union' in st) && reloads === 0, 'the end: the name kept in the save, the device\'s own union kept as no choice, nothing to load again');
  // a union in the same language: at once, put back if the setup is left
  if (same) {
    fresh(); delete F.get().name; openAt0(); F.answer(same.id);
    ok(R().step === 1 && L.union() === same.id && reloads === 0, `${same.id}, in the same language: on at once, the game in it (its wind and its advice), nothing to load`);
    D.goHome(); ok(F.run() === null && L.union() === dev && !('union' in st) && reloads === 0, 'left for the home: nothing kept, the device\'s union put back');
    openAt0(); F.answer(same.id); F.skip(); F.skip(); F.skip(); $('t-skip').click(); $('ck-skip').click();
    ok(st.union === same.id && L.union() === same.id && reloads === 0, 'kept at the end, as Settings\' card keeps it');
    delete st.union; L.setUnion(undefined);
  }
  // a union in another language: a draft in sessionStorage, the page loaded again in it, on at Your Name
  fresh(); sessionStorage.clear(); openAt0(); F.answer(other.id);
  const draft = JSON.parse(sessionStorage.getItem('tryline.setup') || 'null');
  ok(reloads === 1 && F.run() === null && json(draft) === json({ who:null, step:'name', union:other.id }) && sessionStorage.getItem('tryline.quiet') === '1' && !('union' in st), `${other.id}, another language: a draft of the setup in this tab only (whose, where, the union), the page loads again quietly, nothing in the save (${json(draft)})`);
  ok(F.draftUnion() === other.id, 'the next start reads its union first, so the page is in that language from the start (boot.js)');
  L.setUnion(F.draftUnion()); person(F.boot);
  ok(R() && R().step === 1 && R().union === other.id && R().unionLive && sessionStorage.getItem('tryline.setup') === null && L.union() === other.id, 'and goes on at Your Name, the draft taken once');
  D.goHome(); ok(reloads === 2 && F.run() === null && !('union' in st) && sessionStorage.getItem('tryline.quiet') === '1', 'left for the home: nothing kept, the page loaded again (quietly) in the save\'s own language');
  sessionStorage.clear(); L.setUnion(undefined);
  sessionStorage.setItem('tryline.setup', json({ who:null, step:'name', union:other.id })); L.setUnion(F.draftUnion()); person(F.boot); F.skip(); F.skip(); F.skip(); $('t-skip').click(); $('ck-skip').click();
  ok(st.union === other.id && reloads === 2 && shown() === 's-home', 'or ended: the union kept, the page already in its language, nothing more to load');
  delete st.union; L.setUnion(undefined);
  sessionStorage.setItem('tryline.setup', json({ who:'p2', step:'name', union:other.id }));
  ok(F.draftUnion() === null, 'another player\'s draft (a change of player since) is no draft');
  // no sessionStorage: the union kept to the end, and the page loads again in it then
  fresh(); sessionStorage.clear(); const ss = sessionStorage.setItem; sessionStorage.setItem = () => { throw new Error('no'); };
  openAt0(); F.answer(other.id); ok(R() && R().step === 1 && R().union === other.id && reloads === 2, 'with no sessionStorage: on to Your Name, the union kept to the end');
  F.skip(); F.skip(); F.skip(); $('t-skip').click(); $('ck-skip').click();
  ok(st.union === other.id && reloads === 3, 'and the page loads again in it at the end');
  sessionStorage.setItem = ss; delete st.union; L.setUnion(undefined); sessionStorage.clear();
  // My Profile's Name, and Career's First Name from it
  fresh(); F.set({ ...NONE, age:'adult' }); $('b-my').click();
  ok(shown() === 's-profile' && $('pf-name').value === '', 'My Profile: the Name box, empty with no name');
  F.nameSet('  sam  o\'neil 99 '); ok(F.get().name === 'sam o\'neil' && saved().profile.name === 'sam o\'neil' && $('pf-name').value === 'sam o\'neil', 'a name given there: cleaned and kept at once');
  F.nameSet(''); ok(!('name' in F.get()) && !('name' in saved().profile), 'taken away: no name kept at all');
  F.nameSet('Alfie'); D.goHome(); C.newOpen(); ok($('cn-name').value === 'Alfie', 'Career\'s New Player: the First Name the player\'s own, there to change');
  $('b-my').click(); F.nameSet('Arse');
  ok(F.get().name === 'Alfie' && saved().profile.name === 'Alfie' && $('pf-name').value === 'Alfie' && $('pf-name-why').textContent === 'Let\'s try a different name.', 'a name the check refuses on My Profile: the name as it was, and the note');
  F.nameSet('Alf'); ok(F.get().name === 'Alf' && $('pf-name-why').textContent === 'Kept on This Device', 'a good one after it: kept, and the note gone (Kept on This Device, the web)');
  globalThis.Capacitor = { isNativePlatform:() => true, Plugins:{} };   // the app a moment: My Profile's Name row says the phone (the owner's "Say Kept on This Phone")
  try { F.nameSet('Alf'); const app = $('pf-name-why').textContent; D.goHome(); $('b-my').click(); ok(app === 'Kept on This Phone' && $('pf-name-why').textContent === 'Kept on This Phone', `in the app, My Profile's Name: Kept on This Phone, set and drawn (${app})`); }
  finally { delete globalThis.Capacitor; }
  D.goHome(); $('b-my').click(); ok($('pf-name-why').textContent === 'Kept on This Device', 'and on the web again: Kept on This Device');
  F.get().name = 'Arse'; D.goHome(); C.newOpen(); ok($('cn-name').value === '', 'a refused name from elsewhere (an older save) is never put in Career\'s First Name, where Start Career would refuse it');
  L.setReload(() => {}); fresh();
}

const chrome = (() => { const require = createRequire(import.meta.url); for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) { try { return from().chromium; } catch (e) { /* not here */ } } return null; })();
await browserChecks();
console.log(`Profile: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

// 10. In Chromium (where Playwright is installed): a person's first launch (navigator.webdriver false, no save) opens the setup over the home;
//     a save, or automation, never does. Every step and My Profile at 844x390, 667x375, 844x340, 667x320 and 568x320, a finger and a computer:
//     no scroll, nothing off the screen or cut short, every target 44px. The keyboard (the arrows, Enter, Escape) and a controller's ring
//     reach every button. My Team's box with your player in it holds everything at every size. Your Look's Body and Build rows whole in
//     en, fr, es, it and ja at those sizes and 956x440, from the setup and from My Profile.
async function browserChecks() {
  if (process.env.GAME || process.env.NO_BROWSER) { console.log('skip the browser checks (GAME or NO_BROWSER set)'); return; }
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed (npm i -g playwright && npx playwright install chromium)'); return; }
  let browser;
  try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json', '.webp':'image/webp', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;   // the week's results.json: 404 unless RESULTS_FILE (tools/results-serve.mjs)
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const PERSON = () => { Object.defineProperty(Navigator.prototype, 'webdriver', { get:() => false }); };
  // what a screen shows, measured: the page never scrolls, nothing off the screen, no button under 44px, no name cut short, the title on one line
  const MEASURE = `window.__measure = () => {
    const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden), vis = el => !!el && !el.hidden && !el.closest('[hidden]') && el.getBoundingClientRect().width > 0;
    const btns = [...s.querySelectorAll('button')].filter(vis), r = el => el.getBoundingClientRect();
    return { id:s.id, scroll:s.scrollHeight - s.clientHeight, wide:document.documentElement.scrollWidth - innerWidth, n:btns.length,
      small:btns.filter(b => r(b).height < 43.5 || r(b).width < 43.5).map(b => b.id || b.textContent.trim()),
      off:btns.filter(b => r(b).top < -0.5 || r(b).bottom > innerHeight + 0.5 || r(b).left < -0.5 || r(b).right > innerWidth + 0.5).map(b => b.id || b.textContent.trim()),
      cut:[...s.querySelectorAll('.su-word, .su-line, h2.title, .pf-names b, .btn')].filter(vis).filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent.trim()) };
  };`;
  try {
    const SIZES = [[844, 390], [667, 375], [844, 340], [667, 320], [568, 320]];
    for (const [w, h] of SIZES) for (const touch of [true, false]) {
      const kind = `${w}x${h} ${touch ? 'touch' : 'desk'}`;
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
      const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(PERSON); await page.addInitScript(MEASURE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      // the first launch, step by step, measured at each; then Done, and the home with your player in My Team's box
      const flow = await page.evaluate(async () => {
        const T = window.__tryline, $ = id => document.getElementById(id), out = [];
        const backIs = () => [$('su-back').textContent.trim(), getComputedStyle($('su-back')).visibility];
        out.push(['boot', window.__measure(), T.profile.run() && T.profile.run().step, backIs()]);   // Your Union (20 Dec 2026)
        $('su-skip').click(); out.push(['name', window.__measure(), backIs(), T.profile.STEPS[T.profile.run().step].id]);   // Your Name
        $('su-skip').click();
        $('su-skip').click(); out.push(['skipped', window.__measure(), backIs()]);
        $('su-back').click(); document.querySelector('#su-opts [data-v="adult"]').click();
        out.push(['level', window.__measure(), T.profile.STEPS[T.profile.run().step].id]);   // no Gender (2026-12-17): Difficulty, then the Club at the Filter's top
        document.querySelector('#su-opts [data-v="normal"]').click(); out.push(['club', window.__measure(), T.debug.pickMode()]);
        document.querySelector('#fl-cols [data-col="3"][data-i="0"]').click(); await (T.behind.ART.promise || Promise.resolve()); T.profile.lookOpen('setup'); out.push(['look', window.__measure(), !$('ck-body-f').hidden && document.querySelector('#s-career-look .eyebrow [aria-label]').getAttribute('aria-label')]);
        $('ck-body').children[1].click(); $('ck-style').querySelector('[data-i="11"]').click(); $('ck-tab-hair').click(); $('ck-hair').querySelector('[data-i="5"]').click();   // a Long Bob and Red, by their values: the grids are not in look.style's order (2026-12-19)
        $('ck-done').click(); await new Promise(r => setTimeout(r, 50)); for (let i = 0; i < 400 && !T.sidesOf.personReady(); i++) await new Promise(r => setTimeout(r, 40));   // the player in 3D comes a moment after a first launch this quick (29 Dec 2026)
        await new Promise(r => setTimeout(r, 50));
        const sh = $('my-shirt'), cv = sh.querySelector('canvas'), box = $('my-box');
        out.push(['home', window.__measure(), { me:sh.classList.contains('me'), drawn:!!cv && (() => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) return true; return false; })(), inner:box.scrollHeight - box.clientHeight, fit:box.dataset.fit || '0', profile:T.profile.get(), cat:T.debug.settings().cat }]);
        $('b-my').click(); out.push(['profile', window.__measure(), !$('pf-cv').hidden]);
        $('pf-look').click(); out.push(['profile look', window.__measure()]);
        return out;
      });
      const bad = flow.filter(([, m]) => m.scroll > 0 || m.wide > 0 || m.small.length || m.off.length || m.cut.length);
      // re-pinned 20 Dec 2026 (several players): Your Union first, then Your Name, each measured
      ok(flow[0][1].id === 's-setup' && flow[0][2] === 0 && flow[1][3] === 'name', `${kind}: a person's first launch opens the setup on Your Union, then Your Name`);
      ok(flow[0][3][1] === 'hidden' && json(flow[1][2]) === json(['Back', 'visible']), `${kind}: no Back on the first step (its slot kept), Back on the second (${json([flow[0][3], flow[1][2]])})`);
      ok(!bad.length && flow.length === 9, `${kind}: Your Union, Your Name, Age Group, Difficulty (Skip from Age Group, and a card), Club (its Filter at the top), Your Look, the home after and My Profile each fit with no scroll, nothing off the screen or cut short, every target 44px (${bad.map(([k, m]) => k + ' ' + json(m)).join('; ') || flow.length + ' screens'})`);
      ok(flow[3][2] === 'level' && flow[4][2] === 'setup' && flow[5][2] === '6 of 6', `${kind}: Difficulty, Club the team screen's setup mode, and Your Look, 6 of 6, with its Body row (${flow[5][2]})`);
      const home = flow[6][2];
      ok(home.me && home.drawn && home.inner <= 0 && json(home.profile) === json({ age:'adult', gender:'female', look:{ g:1, skin:2, hair:5, style:11, b:1 } }) && home.cat === 'women', `${kind}: Done: Female on the Body row made her Female, and Women; your player drawn in My Team's box in the shirt's place, the box holding everything (step ${home.fit}), the profile kept (${json(home)})`);
      ok(flow[7][2] === true, `${kind}: My Profile draws your player too`);
      // a save, and automation: never the setup
      const p2 = await ctx.newPage(); await p2.addInitScript(PERSON); await p2.addInitScript(() => localStorage.setItem('tryline.v1', '{"settings":{"played":3}}'));
      await p2.goto(base + 'index.html', { waitUntil:'load' }); const withSave = await p2.evaluate(() => [...document.querySelectorAll('.screen')].find(x => !x.hidden).id); await p2.close();
      const ctx2 = await browser.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' }); const p3 = await ctx2.newPage();
      await p3.goto(base + 'index.html', { waitUntil:'load' }); const bot = await p3.evaluate(() => [[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, navigator.webdriver]); await ctx2.close();
      ok(withSave === 's-home' && bot[0] === 's-home' && bot[1] === true, `${kind}: with a save, or under automation (the tools), the home as ever (${withSave}, ${json(bot)})`);
      ok(!errors.length, `${kind}: no page errors (${errors.slice(0, 2).join(' | ')})`);
      // The Age Group pressed for real (sections 6b and 6c): the profile's answers drawn, none pressed with none; each tap's level on the
      // Difficulty row at once; Leave Minis? (no grown-up check) and its Keep Minis; Settings and My Profile reading the one profile; the step
      // whole at this size on the web and in the app (Grown-Ups), reduced motion or not; the team screen without Men | Women | Minis once the
      // profile decides it. Re-pinned for build 11: its Settings (the matchday menus' styles) hides the Age Group row, so the taps are on My
      // Profile's, where it is changed today (README, Profile), and Settings is measured as it now stands: three rows, no Age Group; build 11's
      // Difficulty row names its levels Minis | Juniors | Adults | Professional | International (Kids, Easy, Normal, Hard and the new top level)
      {
        const ctx5 = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
        const p5 = await ctx5.newPage(); const err5 = []; p5.on('pageerror', e => err5.push(e.message));
        await p5.addInitScript(() => localStorage.setItem('tryline.v1', '{"settings":{"played":3}}'));
        await p5.goto(base + 'index.html', { waitUntil:'load' }); await p5.evaluate(() => document.fonts.ready);
        const SET = `window.__set = () => {
          const T = window.__tryline, $ = id => document.getElementById(id), r = el => el.getBoundingClientRect(), vis = el => !!el && !el.hidden && !el.closest('[hidden]') && r(el).width > 0;
          const on = sel => [...document.querySelectorAll(sel + ' button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v || b.textContent.trim()).join() || 'none';
          const p = $('hp-settings'), home = $('s-home'), btns = [...p.querySelectorAll('button')].filter(vis), pf = $('s-profile'), pfb = [...pf.querySelectorAll('button')].filter(vis);
          return { age:on(vis(pf) ? '#pf-age' : '#set-age'), gender:T.profile.get().gender || 'none', diff:on('#hp-settings [data-key="diff"]'), cat:T.debug.settings().cat, gate:!$('m-gate').hidden, minis:!$('m-minis').hidden, step:T.home.step(),
            screen:[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, ageRow:vis($('set-age')) || vis(p.querySelector('.set-age')),
            page:vis(pf) ? pf.scrollHeight - pf.clientHeight : home.scrollHeight - home.clientHeight, wide:document.documentElement.scrollWidth - innerWidth, inner:vis(pf) ? 0 : p.scrollHeight - p.clientHeight, n:btns.length,
            rows:vis(pf) ? [] : [...p.querySelectorAll('.set')].filter(vis).filter(x => r(x).top < r(p).top - 0.5 || r(x).bottom > r(p).bottom + 0.5 || r(x).bottom > innerHeight + 0.5).map(x => x.className),
            small:(vis(pf) ? pfb : btns).filter(b => r(b).height < 43.5 || r(b).width < 43.5).map(b => b.textContent.trim()),
            cut:[...(vis(pf) ? pf : p).querySelectorAll('.lbl, .ver, button')].filter(vis).filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim()), grown:vis($('b-grown')) };
        };`;
        await p5.evaluate(SET);
        const fitBad = m => m.page > 0 || m.wide > 0 || m.inner > 0 || m.rows.length || m.small.length || m.cut.length;
        const run = await p5.evaluate(() => {
          const T = window.__tryline, S = T.store, $ = id => document.getElementById(id), out = {}, tap = (id, v) => $(id).querySelector(`[data-v="${v}"]`).click();
          T.profile.set({ age:null, gender:null, look:null }); T.debug.goHome(); T.home.open('settings', null, 'game'); out.none = window.__set();
          for (const app of [false, true]) { S.setNative(app); S.setStarted(app); S.setBought([]); T.debug.goHome(); T.home.open('settings', null, 'game'); out[app ? 'app' : 'web'] = window.__set(); }
          S.setNative(false); S.setStarted(false); T.debug.goHome(); T.home.open('settings', null, 'team'); $('b-my').click();   // My Profile, from the Team tab's Change
          tap('pf-age', 'mini'); out.mini = window.__set();
          tap('pf-age', 'junior'); out.ask = window.__set();
          { const r = el => el.getBoundingClientRect(), g = r($('mn-go')), k = r($('mn-keep')), c = r($('m-minis').querySelector('.card'));
            out.card = { halves:Math.abs(g.width - k.width) < 1 && Math.abs(g.top - k.top) < 1 && g.left < k.left, h:Math.min(g.height, k.height), inside:c.top >= 0 && c.left >= 0 && c.bottom <= innerHeight && c.right <= innerWidth }; }
          $('mn-go').click(); out.soon = window.__set();   // the tap that opened it, read twice (CONFIRM.gap): nothing
          $('mn-keep').click(); out.cancel = window.__set();
          tap('pf-age', 'junior'); T.debug.CONFIRM.at = 0; $('mn-go').click(); out.junior = window.__set();
          T.profile.gender('female'); out.female = window.__set();
          tap('pf-age', 'adult'); out.adult = window.__set();
          T.profile.set({ ...T.profile.get(), gender:'na' }); T.profile.apply('adult', 'na', { level:false }); out.na = window.__set();
          $('pf-back').click(); T.home.open('settings', null, 'game'); out.set = window.__set();   // Settings' Difficulty row reads what My Profile set
          T.home.open('settings', null, 'team'); $('b-my').click();
          const mine = sel => [...document.querySelectorAll(sel + ' button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v).join() || 'none';
          out.profile = [mine('#pf-age'), T.profile.get().gender];
          T.profile.gender('female'); $('pf-back').click(); T.home.open('settings', null, 'game'); out.back = window.__set();
          // the team screen: no switch once the profile decides (Adult, Female now), the switch while it does not, 2 Players keeping it
          const top = () => { const bar = document.querySelector('.pk-top').getBoundingClientRect(), fe = $('t-find'), f = fe.getBoundingClientRect(), n = document.querySelector('.pk-name').getBoundingClientRect(), sc = $('s-teams');
            return { cat:$('t-cat').hidden ? 'none' : [...$('t-cat').children].find(b => b.getAttribute('aria-pressed') === 'true').dataset.cat, played:T.debug.settings().cat, find:!fe.hidden && !fe.closest('[hidden]') && f.width > 0, right:Math.round(bar.right - f.right), clear:n.right <= f.left, scroll:sc.scrollHeight - sc.clientHeight, wide:document.documentElement.scrollWidth - innerWidth }; };
          T.debug.settings().pick = [null, null]; T.debug.openTeams('quick'); out.quick = top();
          T.debug.openTeams('champ', 'int'); out.champ = top();
          T.debug.openJoin(); T.debug.openTeams('two'); out.two = top(); T.debug.setTwo(false);
          T.profile.set({ age:'adult', gender:null, look:null }); T.debug.settings().cat = 'minis'; T.debug.openTeams('quick'); out.open = top();
          T.profile.set({ age:null, gender:null, look:null }); T.debug.goHome();
          return out;
        });
        const st5 = k => [run[k].age, run[k].gender, run[k].diff, run[k].cat].join(' ');
        ok(st5('none') === 'none none Adults men' && run.none.n === (touch ? 15 : 16) && !run.none.grown && !run.none.ageRow, `${kind}: Settings with no profile: no age group or gender, Adults (Normal) on the Difficulty row, 15 buttons (main's Commentary On | Off with them, 6d20a8b), and Controller's Set Up on a computer (28 Dec 2026), no Age Group row (build 11) (${st5('none')}, ${run.none.n})`);
        const fits = ['none', 'web', 'app', 'set', 'back', 'mini', 'ask', 'cancel', 'junior', 'adult', 'na'].filter(k => fitBad(run[k]));
        ok(!fits.length && run.app.grown && run.app.n === (touch ? 16 : 17) && ['mini', 'ask', 'cancel', 'junior', 'adult', 'na'].every(k => run[k].screen === 's-profile'), `${kind}: Settings whole with its three rows, the web and the app (Grown-Ups after Match Help), and My Profile through every answer: no page scroll, nothing scrolled inside the step, every row inside its panel and the screen, every target 44px, nothing cut (${fits.map(k => k + ' ' + json(run[k])).join('; ') || 'every state'})`);
        ok(st5('mini') === 'mini none Minis minis' && !run.mini.gate, `${kind}: Mini: the Difficulty row on Minis (the Kids level) at once, Minis (${st5('mini')})`);
        ok(run.ask.minis && !run.ask.gate && st5('ask') === 'mini none Minis minis' && run.soon.minis && st5('soon') === 'mini none Minis minis' && !run.cancel.minis && !run.cancel.gate && st5('cancel') === 'mini none Minis minis' && run.cancel.screen === 's-profile', `${kind}: Junior from Mini: Leave Minis?, never the grown-up check, nothing moved, a double tap not reaching Change; Keep Minis: still Mini and Minis (the Kids level), My Profile open (${st5('ask')}, ${st5('soon')}, ${st5('cancel')})`);
        ok(run.card.halves && run.card.h >= 44 && run.card.inside, `${kind}: Leave Minis?: Change then Keep Minis in equal halves, 44px or more, the card on the screen (${json(run.card)})`);
        ok(st5('junior') === 'junior none Juniors men' && st5('female') === 'junior female Juniors women' && st5('adult') === 'adult female Adults women' && st5('na') === 'adult na Adults men', `${kind}: answered, Junior and Juniors (Easy); Female, Women, the level kept; Adult, Adults (Normal); Not Say, Men (${['junior', 'female', 'adult', 'na'].map(st5).join('; ')})`);
        ok(json(run.profile) === json(['adult', 'na']) && run.set.diff === 'Adults' && run.set.cat === 'men' && run.back.gender === 'female' && run.back.cat === 'women', `${kind}: Settings and My Profile read the one profile: Settings' Difficulty row on what My Profile's Adult set, My Profile drawn again with Adult and Not Say, then Female, Women (${json(run.profile)}, ${run.set.diff}, ${run.back.gender})`);
        // build 11's Quick Match has no search icon (each card's Change opens its Filter): there no switch and no icon; Championship keeps the icon
        ok(run.quick.cat === 'none' && run.quick.played === 'women' && !run.quick.find && run.champ.cat === 'none' && run.champ.played === 'women' && run.champ.find && run.champ.right === 0 && run.champ.clear && !run.quick.scroll && !run.quick.wide && !run.champ.scroll && !run.champ.wide, `${kind}: the team screen as an Adult and Female: no Men | Women | Minis in Quick Match or Championship, Women played; Championship's search icon at the top bar's right end, clear of the title (Quick Match has none since build 11); no scroll (${json([run.quick, run.champ])})`);
        ok(run.two.cat === 'women' && run.open.cat === 'minis' && run.open.played === 'minis', `${kind}: 2 Players keeps the switch; with no gender the switch is back and the side as it was (Minis) (${json([run.two, run.open])})`);
        await p5.emulateMedia({ reducedMotion:'reduce' });
        const calm = await p5.evaluate(() => { const T = window.__tryline; T.profile.set({ age:'junior', gender:'male', look:null }); T.debug.goHome(); T.home.open('settings', null, 'game'); const a = window.__set(); T.home.open('settings', null, 'team'); document.getElementById('b-my').click(); const b = window.__set(); document.getElementById('pf-back').click(); return [a, b]; });
        ok(!fitBad(calm[0]) && !fitBad(calm[1]) && calm[1].screen === 's-profile' && calm[1].age === 'junior' && calm[1].gender === 'male', `${kind}: reduced motion: Settings as ever, whole, and My Profile with its answer pressed (${json([calm[1].age, calm[1].gender, calm[0].inner])})`);
        if (!touch) {
          // the keyboard: Tab in order (Difficulty, then the rest: build 11's Settings has no Age Group row, and no Gender since 2026-12-17); the
          // arrows a row at a time (the merge with main, 6d20a8b: Difficulty, Half Length | Union, then Sound | Commentary | Match Help), Up
          // from the first row to the Game tab. Tab stops at Union: Half Length's place in the page (after it) is the owner's call
          await p5.evaluate(() => { const T = window.__tryline; T.debug.goHome(); T.home.open('settings', null, 'game'); document.querySelector('#hp-settings [data-key="diff"] button').focus(); });
          const name = () => p5.evaluate(() => { const a = document.activeElement, s = a && a.closest('.seg'); return !a ? 'none' : s ? (s.dataset.key || s.id) + ':' + (a.dataset.v || a.textContent.trim()) : a.id; });
          const tabs = [await name()]; for (let i = 0; i < 11; i++) { await p5.keyboard.press('Tab'); tabs.push(await name()); }
          const arrows = []; await p5.evaluate(() => document.querySelector('#hp-settings [data-key="diff"] button').focus());
          for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp']) { await p5.keyboard.press(k); arrows.push(await name()); }
          ok(json(tabs) === json(['diff:Minis', 'diff:Juniors', 'diff:Adults', 'diff:Professional', 'diff:International', 'sound:On', 'sound:Off', 'commentary:On', 'commentary:Off', 'hints:On', 'hints:Off', 'b-lang']), `${kind}: Tab goes Difficulty, then the rest, Sound, Commentary, Match Help, Union (${tabs.join(' ')})`);
          ok(json(arrows) === json(['half:2 Min', 'sound:On', 'sound:On', 'half:2 Min', 'diff:Minis', 'ts-tabs:Game', 'ts-tabs:Game']), `${kind}: Down from Minis to Half Length's 2 Min, to Sound's On (the nearest under 2 Min, Sound a third since the merge with main), nothing under it, and Up back the same way to the Game tab over it (1.10, where Back was), nothing over that (${arrows.join(' ')})`);
          // a controller: the ring from its first press reaches every button of Settings, and Down from Minis goes a row at a time (build 11's three)
          const pad = await p5.evaluate(() => {
            const T = window.__tryline, $ = id => document.getElementById(id), p = $('hp-settings'); T.debug.goHome(); T.home.open('settings', null, 'game'); T.home.ring(null);
            const all = [...p.querySelectorAll('button')].filter(b => !b.hidden && !b.closest('[hidden]') && b.getBoundingClientRect().width > 0), seen = new Set(), todo = [T.navMove(0, 0, 0)];
            while (todo.length) { const el = todo.pop(); if (!el || seen.has(el)) continue; seen.add(el); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); todo.push(T.navMove(0, dx, dy)); } }
            const nm = el => !el ? 'none' : el.closest('.seg') ? (el.closest('.seg').dataset.key || el.closest('.seg').id) + ':' + (el.dataset.v || el.textContent.trim()) : el.id;
            T.home.ring(p.querySelector('[data-key="diff"] button')); const path = []; for (let i = 0; i < 4; i++) path.push(nm(T.navMove(0, 0, 1)));
            T.home.ring(null);
            return { missing:all.filter(b => !seen.has(b)).map(nm), path };
          });
          ok(!pad.missing.length && json(pad.path) === json(['half:2 Min', 'sound:On', 'none', 'none']), `${kind}: a controller's ring reaches every button of Settings, and Down goes a row at a time, Half Length, Sound, nothing under it (${json(pad)})`);
          // Left and Right stay in their row, on the web and in the app (Grown-Ups on Sound's row), nothing past either end (the review, 2026-11-11:
          // Grown-Ups' Right went to Gender's Not Say, Match Help's On and Off to the Camera row, Kids' Left to Back)
          const lr = await p5.evaluate(() => {
            const T = window.__tryline, S = T.store, $ = id => document.getElementById(id), p = $('hp-settings'), r = el => el.getBoundingClientRect(), out = {};
            const nm = el => !el ? 'none' : el.closest('.seg') ? (el.closest('.seg').dataset.key || el.closest('.seg').id) + ':' + (el.dataset.v || el.textContent.trim()) : el.id;
            for (const app of [false, true]) {
              S.setNative(app); S.setStarted(app); S.setBought([]); T.debug.goHome(); T.home.open('settings', null, 'game');
              const all = [...p.querySelectorAll('button')].filter(b => !b.hidden && !b.closest('[hidden]') && r(b).width > 0), odd = [], ends = {};
              for (const el of all) for (const dx of [1, -1]) { T.home.ring(el); const to = T.navMove(0, dx, 0); if (to && Math.abs(r(to).bottom - r(el).bottom) > 8) odd.push(nm(el) + (dx > 0 ? ' R ' : ' L ') + nm(to)); }
              for (const [k, sel, dx] of [['kidsL', '[data-key="diff"] button', -1], ['intlR', '[data-key="diff"] button:last-child', 1], ['offR', '[data-key="sound"] button:last-child', 1], ['hintsOnL', '[data-key="hints"] button', -1], ['hintsOffR', '[data-key="hints"] button:last-child', 1], ['comOnL', '[data-key="commentary"] button', -1], ['comOffR', '[data-key="commentary"] button:last-child', 1], ['langL', '#b-lang', -1], ['langR', '#b-lang', 1], ['grownR', '#b-grown', 1], ['grownL', '#b-grown', -1]]) {
                const el = p.querySelector(sel); if (!el || el.closest('[hidden]')) continue; T.home.ring(el); ends[k] = nm(T.navMove(0, dx, 0));
              }
              out[app ? 'app' : 'web'] = { odd, ends };
            }
            S.setNative(false); S.setStarted(false); T.home.ring(null); T.debug.goHome(); T.home.open('settings', null, 'game');
            return out;
          });
          ok(!lr.web.odd.length && !lr.app.odd.length && json(lr.web.ends) === json({ kidsL:'none', intlR:'none', offR:'commentary:On', hintsOnL:'commentary:Off', hintsOffR:'none', comOnL:'sound:Off', comOffR:'hints:On', langL:'half:6 Min', langR:touch ? 'none' : 'b-padset' }) && json(lr.app.ends) === json({ kidsL:'none', intlR:'none', offR:'commentary:On', hintsOnL:'commentary:Off', hintsOffR:'b-grown', comOnL:'sound:Off', comOffR:'hints:On', langL:'half:6 Min', langR:touch ? 'none' : 'b-padset', grownR:'none', grownL:'hints:Off' }),
            `${kind}: a controller's Left and Right stay in their row (Sound | Commentary | Match Help, then Grown-Ups in the app; Half Length | Union, and Controller on a computer), nothing past either end (${json(lr)})`);
          await p5.evaluate(() => document.querySelector('#hp-settings [data-key="hints"] button:last-child').focus()); await p5.keyboard.press('ArrowRight'); const kr = [await name()];
          await p5.keyboard.press('ArrowLeft'); kr.push(await name());
          // re-pinned for the merge with main (6d20a8b): Commentary joins Sound's row, so Union sits at the end of Half Length's row
          await p5.evaluate(() => document.querySelector('#hp-settings [data-key="half"] button:last-child').focus()); await p5.keyboard.press('ArrowRight'); kr.push(await name());
          await p5.keyboard.press('ArrowLeft'); kr.push(await name()); await p5.evaluate(() => document.querySelector('#hp-settings [data-key="diff"] button').focus()); await p5.keyboard.press('ArrowLeft'); kr.push(await name());
          ok(json(kr) === json(['hints:Off', 'hints:On', 'b-lang', 'half:6 Min', 'diff:Minis']), `${kind}: the arrow keys the same: Right from Match Help's Off stays (its row's end), Left goes to On; Right from Half Length's 6 Min goes to Union, Left comes back; Left from Minis stays (${kr.join(' ')})`);
          // a controller's ring is the one outline in Settings (a Mini on the Kids level, as a child with a pad has it); Leave Minis? from Age
          // Group (My Profile's since build 11) starts the ring on Keep Minis and puts it back on the button that asked, kept or changed
          const one = await p5.evaluate(() => {
            const T = window.__tryline, $ = id => document.getElementById(id), out = {};
            const nm = el => !el ? 'none' : el.closest('.seg') ? (el.closest('.seg').dataset.key || el.closest('.seg').id) + ':' + (el.dataset.v || el.textContent.trim()) : el.id;
            const line = el => { const c = getComputedStyle(el); return c.outlineStyle === 'none' || parseFloat(c.outlineWidth) === 0 ? 'none' : c.outlineStyle; };
            T.profile.set({ age:'mini', gender:'male', look:null }); T.kids.segSet(0); T.debug.goHome(); T.debug.setDev('pad'); T.home.ring(null);
            T.navMove(0, 0, 0); T.home.ring($('b-set')); T.navPress(0); T.navMove(0, 0, 1); T.navMove(0, 0, 1);
            const a = document.activeElement, f = T.debug.focus();
            out.rings = { active:nm(a), activeLine:a === f ? 'same' : line(a), ring:nm(f), ringLine:line(f) };
            const look = () => T.careerLife.settle();   // (21 Dec 2026) each screen and card up a while before the next press, as for a person: just up, it takes none (tapUp, src/career-life.js)
            look(); T.home.open('settings', null, 'team'); T.home.ring($('b-my')); T.navPress(0); out.screen = [...document.querySelectorAll('.screen')].find(x => !x.hidden).id;   // build 11: the Age Group is My Profile's (Settings hides its row)
            look(); T.home.ring($('pf-age').querySelector('[data-v="junior"]')); T.navPress(0); out.ask = [!$('m-minis').hidden, nm(T.debug.focus()), !$('m-gate').hidden];
            look(); T.navBack(0); out.cancel = [!$('m-minis').hidden, nm(T.debug.focus()), T.profile.get().age];
            look(); T.navPress(0); out.again = !$('m-minis').hidden; T.navMove(0, -1, 0); out.left = nm(T.debug.focus()); T.debug.CONFIRM.at = 0; look(); T.navPress(0);
            if (!$('m-minis').hidden) $('mn-keep').click(); out.pass = [!$('m-minis').hidden, nm(T.debug.focus()), T.profile.get().age, line(T.debug.focus())];
            T.debug.setDev('kb'); T.home.ring(null); T.profile.set({ age:null, gender:null, look:null }); T.kids.segSet(2); T.debug.goHome();
            return out;
          });
          ok(/^sound:(On|Off)$/.test(one.rings.ring) && one.rings.ringLine === 'solid' && (one.rings.activeLine === 'none' || one.rings.activeLine === 'same'), `${kind}: a controller on the Kids level: the ring the one outline, none on the button the DOM focus was left on (${json(one.rings)})`);
          // Tab after a controller: the keyboard takes over, the ring goes, and the focus is drawn again (Settings hides a second outline only while a ring shows)
          await p5.evaluate(() => { const T = window.__tryline; T.debug.goHome(); T.home.open('settings', null, 'game'); T.debug.setDev('pad'); T.home.ring(null); T.navMove(0, 0, 0); T.navMove(0, 0, 1); });
          await p5.keyboard.press('Tab');
          const tabbed = await p5.evaluate(() => { const T = window.__tryline, a = document.activeElement, c = getComputedStyle(a); const r = { ring:T.debug.focus() ? 'on' : 'none', dev:T.debug.lastDev(), at:a.textContent.trim(), line:c.outlineStyle }; T.debug.setDev('kb'); return r; });
          ok(json(tabbed) === json({ ring:'none', dev:'kb', at:'Juniors', line:'solid' }), `${kind}: Tab after a controller in Settings: the ring gone, the keyboard's focus on Juniors (Easy, build 11's name) drawn (${json(tabbed)})`);
          ok(one.screen === 's-profile' && json(one.ask) === json([true, 'mn-keep', false]) && json(one.cancel) === json([false, 'pf-age:junior', 'mini']) && one.again && one.left === 'mn-go' && json(one.pass) === json([false, 'pf-age:junior', 'junior', 'solid']), `${kind}: My Profile (A on the Team tab's Change): A on Junior asks Leave Minis?, the ring on Keep Minis, no grown-up check; B is Keep Minis, the ring back on Junior, still Mini; Left to Change and A: the ring on Junior and Junior set (${json([one.screen, one.ask, one.cancel, one.left, one.pass])})`);
        }
        ok(!err5.length, `${kind}: no page errors in Settings or on the team screen (${err5.slice(0, 2).join(' | ')})`);
        await ctx5.close();
      }
      // the keyboard and a controller (once a size, on the computer)
      if (!touch) {
        const ctx4 = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, serviceWorkers:'block' });   // its own storage: a first launch again
        const p4 = await ctx4.newPage(); await p4.addInitScript(PERSON);
        await p4.goto(base + 'index.html', { waitUntil:'load' });
        // re-pinned 20 Dec 2026 (several players): Your Union first, the game's union focused and Enter keeping it; Your Name's box focused, a
        // name typed and Enter on to Age Group, its first card focused
        await p4.keyboard.press('ArrowRight'); const k0 = await p4.evaluate(() => [document.activeElement && document.activeElement.dataset.v, (document.querySelector('#su-opts [aria-pressed="true"]') || {}).dataset?.v]);
        await p4.keyboard.press('Enter'); const ka = await p4.evaluate(() => document.activeElement && document.activeElement.id);
        await p4.keyboard.type('sam'); await p4.keyboard.press('Enter');
        const k1 = await p4.evaluate(() => [document.activeElement && document.activeElement.dataset.v, window.__tryline.profile.run().name]);
        await p4.keyboard.press('ArrowRight'); const k2 = await p4.evaluate(() => document.activeElement && document.activeElement.dataset.v);
        await p4.keyboard.press('Enter'); const k3 = await p4.evaluate(() => [window.__tryline.profile.run().age, window.__tryline.profile.run().step]);
        await p4.keyboard.press('Escape'); const k4 = await p4.evaluate(() => window.__tryline.profile.run().step);
        await p4.keyboard.press('ArrowUp'); const k5 = await p4.evaluate(() => document.activeElement && document.activeElement.id);
        ok(k0[0] && k0[0] === k0[1] && ka === 'su-name' && json(k1) === json(['mini', 'sam']) && k2 === 'junior' && json(k3) === json(['junior', 3]) && k4 === 2 && k5 === 'su-back', `${kind}: the arrow keys from the start (the game's union, Enter keeps it; the name's box, a name and Enter; Mini, then Junior), Enter picks it and moves on, Escape is Back, Up from Mini reaches Back above it (Age Group is the third step now, so Back is there: re-pinned exactly, the review, 20 Dec 2026) (${json([k0, ka, k1, k2, k3, k4, k5])})`);
        // Difficulty and the Club from the keyboard (1.10): the Junior's Easy focused; the Club's Filter at the top with the focus in its Search,
        // Down into the clubs, Enter picks; Escape on the Filter is the step's Back (to Difficulty); Escape on Your Look back to the Club, the
        // card on the club picked
        const at = () => p4.evaluate(() => { const T = window.__tryline, a = document.activeElement, r = T.profile.run(); return { screen:[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, step:r && r.step, act:a && a.dataset ? a.dataset.act || a.dataset.v || (a.dataset.col != null ? 'col' + a.dataset.col : a.id) : null, sug:r && T.profile.suggest(r.age), filter:!document.getElementById('m-filter').hidden, club:T.picker.view(0) && T.picker.view(0).team && T.picker.view(0).team.name }; });
        await p4.keyboard.press('ArrowDown'); await p4.keyboard.press('Enter'); const c0 = await at();
        await p4.keyboard.press('Enter'); const c1 = await at();
        await p4.keyboard.press('ArrowDown'); const c2 = await at();
        await p4.keyboard.press('Escape'); const c3 = await at();
        await p4.keyboard.press('Enter'); const c4 = await at(); await p4.keyboard.press('ArrowDown'); await p4.keyboard.press('Enter'); const c5 = await at();
        await p4.keyboard.press('Escape'); const c6 = await at();
        ok(c0.screen === 's-setup' && c0.step === 3 && c0.act === c0.sug && c1.screen === 's-teams' && c1.step === 4 && c1.filter && c1.act === 'fl-q' && c2.act === 'col3' && c3.screen === 's-setup' && c3.step === 3 && !c3.filter && c4.step === 4 && c4.act === 'fl-q' && c5.screen === 's-career-look' && c5.step === 5 && c6.screen === 's-teams' && c6.step === 4 && c6.act === 'pick' && !c6.filter,
          `${kind}: Difficulty and the Club from the keyboard: the age group's level focused, Enter on to the Club's Filter at the top (the focus in its Search), Down into the clubs, Escape back to Difficulty, Enter, Down and Enter picks; Escape on Your Look back to the Club on its card (${json([c0, c1, c2, c3, c4, c5, c6])})`);
        const reach = await p4.evaluate(() => {
          const T = window.__tryline, $ = id => document.getElementById(id), res = {};
          const walk = () => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden), all = [...s.querySelectorAll('button')].filter(b => !b.disabled && !b.closest('[hidden]') && b.getBoundingClientRect().width > 0), seen = new Set(), todo = [T.navMove(0, 0, 0)];
            while (todo.length) { const el = todo.pop(); if (!el || seen.has(el)) continue; seen.add(el); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); todo.push(T.navMove(0, dx, dy)); } }
            T.home.ring(null); return all.filter(b => !seen.has(b)).map(b => b.id || b.textContent.trim()); };
          // re-pinned 20 Dec 2026 (several players): the steps by name, Your Union and Your Name walked too
          T.profile.step(T.profile.at('union')); res.union = walk(); T.profile.step(T.profile.at('name')); res.name = walk();
          T.profile.step(T.profile.at('age')); res.age = walk();
          T.profile.answer('adult'); res.level = walk(); T.profile.step(T.profile.at('look')); res.look = walk();
          T.profile.run().club = null; T.profile.step(T.profile.at('club')); T.home.ring(null); T.navMove(0, 0, 0); const top = []; for (const d of [[0, -1], [-1, 0], [1, 0], [0, -1]]) { const el = T.navMove(0, d[0], d[1]); top.push(el && el.id); } res.club = top; T.home.ring(null);   // no club picked: the Club's Filter held in the step at the top, its rows, and Back and Skip above it
          T.profile.end(false); $('b-my').click(); res.profile = walk(); T.navBack(0); res.back = [...document.querySelectorAll('.screen')].find(x => !x.hidden).id;
          return res;
        });
        ok(!reach.union.length && !reach.name.length && !reach.age.length && !reach.level.length && !reach.look.length && !reach.profile.length && reach.back === 's-home', `${kind}: a controller's ring reaches every button on Your Union, Your Name, Age Group, Difficulty, Your Look (its Body row among them) and My Profile, and B is Back (${json(reach)})`);
        ok(reach.club.includes('t-skip') && reach.club.includes('t-sback'), `${kind}: on the Club, from the Filter's rows the ring reaches Back and Skip along the top (${json(reach.club)})`);
        await ctx4.close();
        // Tab and Enter only (20 Dec 2026, the review): neither is a game key, so neither ever set the keyboard's hints (lastDev), and the setup
        // read only those: each step's focus went to the screen, not its first choice, and the Club's Filter opened for a finger. As on main,
        // and more often with a union in another language, whose page loads again. The setup reads the last press now, as the team screen's
        // Filter does (profileDev). A union in French by Tab and Enter, Tab to Your Name's box, a name and Enter: Age Group's first card
        // focused, Enter; Difficulty's focused, Enter; the Club's Filter at the top, the focus in its Search
        const ctx7 = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, serviceWorkers:'block' });
        const p7 = await ctx7.newPage(); await p7.addInitScript(PERSON); await p7.goto(base + 'index.html', { waitUntil:'load' });
        const at7 = () => p7.evaluate(() => { const T = window.__tryline, a = document.activeElement, r = T.profile.run(); return { screen:[...document.querySelectorAll('.screen')].find(x => !x.hidden).id, step:r && T.profile.STEPS[r.step].id, act:a && (a.dataset && a.dataset.v || a.id), filter:!document.getElementById('m-filter').hidden, lang:document.documentElement.lang }; });
        const fra = await p7.evaluate(() => window.__tryline.lang.UNIONS.find(u => u.lang === 'fr').id);
        for (let i = 0; i < 60 && !(await p7.evaluate(u => !!document.activeElement && document.activeElement.dataset.v === u, fra)); i++) await p7.keyboard.press('Tab');
        await Promise.all([p7.waitForEvent('load'), p7.keyboard.press('Enter')]); const e0 = await at7();
        for (let i = 0; i < 20 && !(await p7.evaluate(() => !!document.activeElement && document.activeElement.id === 'su-name')); i++) await p7.keyboard.press('Tab');
        await p7.keyboard.type('sam'); await p7.keyboard.press('Enter'); const e1 = await at7();
        await p7.keyboard.press('Enter'); const e2 = await at7();
        await p7.keyboard.press('Enter'); const e3 = await at7();
        ok(e0.lang === 'fr' && e0.step === 'name' && e1.step === 'age' && e1.act === 'mini' && e2.step === 'level' && !!e2.act && e2.act !== 's-setup' && e3.screen === 's-teams' && e3.step === 'club' && e3.filter && e3.act === 'fl-q',
          `${kind}: Tab and Enter only, a union in French (the page loads again): Age Group's first card focused, Enter; Difficulty's level focused, Enter; the Club's Filter with the focus in its Search (${json([e0, e1, e2, e3])})`);
        await ctx7.close();
      }
      await ctx.close();
    }
    // Settings at every landscape height from 320 to 400, not only the five sizes: at 568, 667, 812, 844 and 874 wide, on the web and in the app
    // (Grown-Ups), no page scroll, nothing scrolled inside the panel, every row inside it and every target 44px. The review (2026-11-11) found
    // 341 to 360 tall overflowing (Safari on the 852x393 and 874x402 phones, about 852x343 and 874x352) and 320 to 333 above 700 wide (an
    // 812x375 phone, about 812x325): neither is a named size.
    {
      const ctx6 = await browser.newContext({ viewport:{ width:844, height:390 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const p6 = await ctx6.newPage(); await p6.addInitScript(() => localStorage.setItem('tryline.v1', '{"settings":{"played":3},"profile":{"age":"adult","gender":"female","look":null}}'));
      await p6.goto(base + 'index.html', { waitUntil:'load' }); await p6.evaluate(() => document.fonts.ready);
      const bad = [];
      for (const app of [false, true]) for (const w of [568, 667, 812, 844, 874]) {
        await p6.evaluate(app => { const T = window.__tryline, S = T.store; S.setNative(app); S.setStarted(app); S.setBought([]); T.debug.goHome(); T.home.open('settings', null, 'game'); }, app);
        for (let h = 320; h <= 400; h++) {
          await p6.setViewportSize({ width:w, height:h });
          const m = await p6.evaluate(() => new Promise(done => requestAnimationFrame(() => {
            const $ = id => document.getElementById(id), p = $('hp-settings'), home = $('s-home'), r = el => el.getBoundingClientRect(), pr = r(p), cs = getComputedStyle(p), vis = el => !!el && !el.hidden && !el.closest('[hidden]') && r(el).width > 0;
            const sets = [...p.querySelectorAll('.set')].filter(vis), top = Math.min(...sets.map(x => r(x).top)), bottom = Math.max(...sets.map(x => r(x).bottom));
            done({ page:home.scrollHeight - home.clientHeight, inner:p.scrollHeight - p.clientHeight, top:+(top - pr.top - parseFloat(cs.borderTopWidth)).toFixed(1), bottom:+(pr.bottom - parseFloat(cs.borderBottomWidth) - bottom).toFixed(1), off:+(innerHeight - pr.bottom).toFixed(1),
              small:[...p.querySelectorAll('button')].filter(vis).filter(b => r(b).height < 43.5 || r(b).width < 43.5).length, grown:vis($('b-grown')) });
          })));
          if (m.page > 0 || m.inner > 0 || m.top < 0 || m.bottom < 0 || m.off < 0 || m.small || m.grown !== app) bad.push(`${app ? 'app' : 'web'} ${w}x${h} ${json(m)}`);
        }
      }
      ok(!bad.length, `Settings whole at every height from 320 to 400, 568 to 874 wide, the web and the app: no scroll, every row inside its panel, every target 44px (${bad.slice(0, 4).join('; ') || '810 sizes'})`);
      await ctx6.close();
    }
    // Your Look's Body and Build rows whole in every language (build 17's playtest, 21 Dec 2026: Spanish "Femenino" cut by 5px and "Grande" by
    // 13px at 844x340, 667x320 and 568x320, clipped by the row, not by their own button, so the cut test above never saw it; French "Petite"
    // squeezed under 44px there too). From the setup and from My Profile, in en, fr, es, it and ja at the six landscape sizes: each word
    // inside its button and inside the row, each button 44px, and no scroll.
    {
      const UNION = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }, LOOK = [[956, 440], [844, 390], [667, 375], [844, 340], [667, 320], [568, 320]], bad = [];
      let rows = 0;
      for (const lang of Object.keys(langs(UNION))) {
        const ctx8 = await browser.newContext({ viewport:{ width:956, height:440 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
        const p8 = await ctx8.newPage(); const errs = []; p8.on('pageerror', e => errs.push(e.message));
        await p8.addInitScript(PERSON);
        await p8.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('tryline.v1', s); } }, json({ settings:{ myClubLegacy:false, myClub:'FAR', lang, union:UNION[lang], tut:[], tips:[] }, profile:{ age:'junior', gender:null, look:null } }));
        await p8.goto(base + 'index.html', { waitUntil:'load' }); await p8.evaluate(() => document.fonts.ready);
        for (const [w, h] of LOOK) for (const how of ['setup', 'profile']) {
          await p8.setViewportSize({ width:w, height:h });
          const m = await p8.evaluate(async how => {
            const T = window.__tryline, $ = id => document.getElementById(id), r = el => el.getBoundingClientRect();
            T.debug.goHome();
            if (how === 'setup') { const R = T.profile; R.open(); R.step(R.at('look')); } else { T.profile.profileOpen(); $('pf-look').click(); }
            await new Promise(done => setTimeout(done, 120));
            const s = $('s-career-look'), out = { lang:T.lang.get(), shown:!s.hidden, scroll:s.scrollHeight - s.clientHeight, wide:document.documentElement.scrollWidth - innerWidth, cut:[], small:[], n:0 };
            for (const id of ['ck-body', 'ck-build']) {
              const seg = $(id), sk = getComputedStyle(seg), sr = r(seg), inL = sr.left + parseFloat(sk.borderLeftWidth), inR = sr.right - parseFloat(sk.borderRightWidth);
              for (const b of seg.children) {
                const br = r(b); if (!br.width) continue;
                out.n++;
                const rg = document.createRange(); rg.selectNodeContents(b); const tr = rg.getBoundingClientRect();
                const past = Math.max(inL - tr.left, tr.right - inR, br.left - tr.left, tr.right - br.right);   // the word past the row's edge, or past its own button
                if (past > 0.5) out.cut.push(`${b.textContent.trim()} ${past.toFixed(1)}px`);
                if (br.width < 43.5 || br.height < 43.5) out.small.push(`${b.textContent.trim()} ${br.width.toFixed(1)}x${br.height.toFixed(1)}`);
              }
            }
            return out;
          }, how);
          rows++;
          if (m.lang !== lang || !m.shown || m.n < 5 || m.cut.length || m.small.length || m.scroll > 0 || m.wide > 0) bad.push(`${lang} ${w}x${h} ${how} ${json(m)}`);
        }
        if (errs.length) bad.push(`${lang}: ${errs[0]}`);
        await ctx8.close();
      }
      const spoken = Object.keys(langs(UNION)); ok(!bad.length && rows === spoken.length*LOOK.length*2, `Your Look's Body and Build whole in ${spoken.join(', ')} at 956x440 to 568x320, from the setup and My Profile: every word inside its button and its row, every button 44px, no scroll (${bad.length ? bad.length + ' faulty, the first in each language: ' + bad.filter((b, i) => bad.findIndex(x => x.slice(0, 3) === b.slice(0, 3)) === i).join('; ') : rows + ' screens'})`);
    }
  } finally { await browser.close(); server.close(); }
}
