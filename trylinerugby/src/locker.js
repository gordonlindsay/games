/* =========================================================
   The Locker: medals for feats, the balls and boots they unlock, and the Legends.

   The rules, all of them here:
   - A feat (LOCKER_FEATS) counts once in a match you play, at most, at full time (lockerMatch, from finishMatch): any level,
     Kids included, Quick Match, Championship, Career and Two Player alike. Never AI v AI, the demo, a drill or a tool's
     headless match (only a match you play reaches finishMatch with M.arcade). Two Player counts Player 1's side (side 0).
   - Bronze, Silver and Gold are a feat done 1, 3 and 10 times (LOCKER_TIERS). Star Pupil counts the Skill Games, each
     once, at three stars: Bronze and Silver are any 1 and any 3 of them, and its Gold is every game the player can see
     (lockerPupilGames: all ten, the nine a Junior sees, or the seven the youngest see, since practiceBarred hides Driving from
     a Junior and the three contact games from the youngest). A Gold once won is kept (pupil), so going back to all ten never takes it away, and so is a Gold won before
     PR #14, on the live game's eight drills (LOCKER_PUPIL_MAIN). The events (lockerEvent)
     count once a call, and once a match for one medal: 'champ' (Champions; the Championship's own league win calls it here),
     'euro', 'world', 'tour' and 'triple' (Silverware), 'callup' (Call-Up). 'transfer' has no medal yet and counts nothing.
   - Every Bronze and every Silver unlocks one ball or one pair of boots (each feat's unlock). Every Gold unlocks the next
     Legends side of each list, in date order: the nth Gold, the nth men's side and the nth women's while there is one, so Golds
     1 to 5 bring one of each and Golds 6 to 10 a men's side only (ten men's, five women's). Nothing here is sold.
   - The match counts are plain counters on M.lk (drop goals and duel Big Hits by side, the half-time score), made only in a
     match you play; nothing here draws a random number, so AI v AI, the demo and every tool play exactly as before.
   - The chosen ball and boots are drawn only in a match you play (lockerBall, lockerBoots); AI v AI, the demo and the drills
     draw as they always have. The default ball and boots (Classic, Black) draw as today too.
   - The save is one field, locker (cleanLocker), written only once something is in it, so an old save loads with nothing
     earned and a save with nothing earned stays as it was. A drill's three stars wait for the drill to end before saving,
     so a drill never writes the save while its settings are the drill's own.
   - Super Fan trophies: a gold trophy for each club whose Super Fan unlock this device owns in the app (storeFanOwned, src/store.js),
     awarded once (lockerFanAward: after a purchase, Restore Purchases, the start's read-back, or an unlock bought before the
     trophies came) and kept as the club's key (fan). A refund takes it back with the unlock (lockerFanDrop). Never on the web, whatever
     its tier: the web owns no unlock. It shows in the Locker and the Trophy Cabinet, its own kind, and is never a medal, a league or a
     cup won.
   ========================================================= */
const LOCKER_TIERS = [1, 3, 10];                            // Bronze, Silver, Gold
const LOCKER_MEDALS = [K_('Bronze##medal'), K_('Silver##medal'), K_('Gold##medal')];
const LOCKER_MAX = 9999;                                     // a count stops here
/* Each feat: its name (a label, Title Case), its line (one plain sentence for a child), and the ball or boots its Bronze and its
   Silver unlock ('ball:pink', 'boots:red'). Match feats first, in the order of the Locker's grid. */
const LOCKER_FEATS = [
  { id:'hat',      name:K_('Hat-Trick'),     line:K_('Score 3 tries in a match.'),       unlock:['ball:white', 'boots:red'] },
  { id:'sharp',    name:K_('Sharpshooter'),  line:K_('Kick 3 goals in a match.'),        unlock:['boots:white', 'ball:sky'] },
  { id:'hit',      name:K_('Big Hitter'),    line:K_('Make 3 Big Hits in a match.'),     unlock:['ball:red', 'boots:blue'] },
  { id:'clean',    name:K_('Clean Sheet'),   line:K_('Win and let in no tries.'),        unlock:['boots:sky', 'ball:blue'] },
  { id:'golden',   name:K_('Golden Try'),    line:K_('Win in Golden Try.'),              unlock:['ball:orange', 'boots:yellow'] },
  { id:'comeback', name:K_('Comeback'),      line:K_('Win after losing at half time.'),  unlock:['boots:orange', 'ball:purple'] },
  { id:'drop',     name:K_('Drop Goal'),     line:K_('Score a drop goal.'),              unlock:['ball:pink', 'boots:pink'] },
  { id:'fire',     name:K_('On Fire Twice'), line:K_('Go On Fire twice in a match.'),    unlock:['boots:neon', 'ball:neon'] },
  { id:'champ',    name:K_('Champions'),     line:K_('Win a Championship.'),             unlock:['boots:silver', 'ball:gold'] },
  { id:'star',     name:K_('Star Pupil'),    line:K_('Get 3 stars in a Skill Game.'),     unlock:['boots:purple', 'ball:stripes'] },
  { id:'silver',   name:K_('Silverware'),    line:K_('Win a cup or a crown.'),           unlock:['ball:silver', 'boots:gold'] },
  { id:'callup',   name:K_('Call-Up'),       line:K_('Get called up.'),                  unlock:['boots:rainbow', 'ball:rainbow'] },
];
const LOCKER_EVENTS = { champ:'champ', euro:'silver', world:'silver', tour:'silver', triple:'silver', callup:'callup' };   // lockerEvent's ids and the medal each counts toward
/* The balls: the first is the ball as it always was. band: two stripes; rainbow: the colours along it; shine: a gold sheen. */
const LOCKER_BALLS = [
  { id:'classic', name:K_('Classic'),  fill:'#f6f3ea', line:'#3b2f22' },
  { id:'white',   name:K_('White'),    fill:'#ffffff', line:'#56626b' },
  { id:'pink',    name:K_('Pink'),     fill:'#ff7eb6', line:'#6e1a44' },
  { id:'neon',    name:K_('Neon'),     fill:'#dcff3d', line:'#465400' },
  { id:'sky',     name:K_('Sky Blue'), fill:'#6fc8f2', line:'#123c52' },
  { id:'orange',  name:K_('Orange'),   fill:'#ff8a2a', line:'#552700' },
  { id:'red',     name:K_('Red'),      fill:'#ec3440', line:'#470a10' },
  { id:'blue',    name:K_('Blue'),     fill:'#3a7bff', line:'#0d2260' },
  { id:'purple',  name:K_('Purple'),   fill:'#a274ff', line:'#2c1060' },
  { id:'silver',  name:K_('Silver'),   fill:'#cfd6db', line:'#3c464d', shine:true },
  { id:'stripes', name:K_('Stripes'),  fill:'#f6f3ea', line:'#1b2747', band:'#c8102e' },
  { id:'rainbow', name:K_('Rainbow'),  fill:'#f6f3ea', line:'#3b2f22', rainbow:true },
  { id:'gold',    name:K_('Gold'),     fill:'#ffcf3d', line:'#5e4100', shine:true },
];
/* The boots: the first, Black, is the default and draws as today (the top view shows no boots). */
const LOCKER_BOOTS = [
  { id:'black',   name:K_('Black'),      col:'#1c1c1c' },
  { id:'white',   name:K_('White'),      col:'#f6f3ea' },
  { id:'red',     name:K_('Red'),        col:'#ec3440' },
  { id:'blue',    name:K_('Blue'),       col:'#3a7bff' },
  { id:'neon',    name:K_('Neon Green'), col:'#7dff3d' },
  { id:'pink',    name:K_('Pink'),       col:'#ff6fb0' },
  { id:'orange',  name:K_('Orange'),     col:'#ff8a2a' },
  { id:'sky',     name:K_('Sky Blue'),   col:'#6fc8f2' },
  { id:'purple',  name:K_('Purple'),     col:'#a274ff' },
  { id:'yellow',  name:K_('Yellow'),     col:'#ffe03d' },
  { id:'silver',  name:K_('Silver'),     col:'#cfd6db' },
  { id:'rainbow', name:K_('Rainbow'),    col:'#ff4f4f', rainbow:true },
  { id:'gold',    name:K_('Gold'),       col:'#ffcf3d' },
];
const LOCKER_RAINBOW = ['#ff4f4f', '#ff9a2a', '#ffe03d', '#5fd35f', '#3a9bff', '#8a5cff'];
/* The Legends: the sides that won a World Cup, named by nation and year only (never a player's name, likeness or nickname), in
   date order, men's then women's. Ten men's, every winner; five women's, spread over the years and the nations (the owner, 2026-11-09:
   "just have a few female legends teams as they are less prominent. red roses WC winners and similar make sense over the years", then
   "Maybe some other women's legendary clubs not just England"): USA 1991, the first winners; New Zealand 1998, the first of their four
   in a row; England 2014; New Zealand 2017; England 2025. The two lists are not the same length, so nothing reads one by the other's
   index (lockerList). Ratings at the top of the scale: every ability 5 (overall 99) or one 4 (96); style is the side's
   strength, as the Locker shows it. Kit colours are the nation's. A women's side already says Women, with cat 'women', so the team
   screen's Men | Women | Minis (catSide) leaves its name alone. Codes are unique across every list: L and the year, W and the year.
   A code dropped (W94, W02, W06, W10, W21: women's sides of an earlier build) is no Legend now: a saved Championship keeps its side
   as saved (cleanSide), and a My Team or settings value naming one reads as any unknown code does (myClubFind, the myNat check). */
const LEGEND_KIT = {
  'New Zealand':  { kit:'#1c1c1c', trim:'#f2efe6', alt:'#f2efe6', altTrim:'#1c1c1c' },
  'Australia':    { kit:'#f2b01e', trim:'#0f5a32', alt:'#0f5a32', altTrim:'#f2b01e' },
  'South Africa': { kit:'#0f5a32', trim:'#f2b01e', alt:'#f2efe6', altTrim:'#0f5a32' },
  'England':      { kit:'#f2efe6', trim:'#c8102e', alt:'#1b2747', altTrim:'#c8102e' },
  'USA':          { kit:'#1b2747', trim:'#c8102e', alt:'#f2efe6', altTrim:'#1b2747' },
};
function legend(cat, nation, year, style, low) {             // low: the one ability at 4, or null for all 5s
  const t = { id:(cat === 'women' ? 'W' : 'L') + String(year).slice(2), name:nation + ' ' + year + (cat === 'women' ? ' Women' : ''), nation, year, cat, style, legend:true, ...LEGEND_KIT[nation] };
  for (const [k] of ABILITIES) t[k] = k === low ? 4 : 5;
  return t;
}
const LEGENDS = [
  legend('men', 'New Zealand', 1987, 'pace', 'kicking'),
  legend('men', 'Australia', 1991, 'handling', 'power'),
  legend('men', 'South Africa', 1995, 'power', 'pace'),
  legend('men', 'Australia', 1999, 'stamina', 'handling'),
  legend('men', 'England', 2003, 'kicking', 'pace'),
  legend('men', 'South Africa', 2007, 'power', 'handling'),
  legend('men', 'New Zealand', 2011, 'handling', 'kicking'),
  legend('men', 'New Zealand', 2015, 'pace', null),
  legend('men', 'South Africa', 2019, 'power', 'pace'),
  legend('men', 'South Africa', 2023, 'stamina', null),
  legend('women', 'USA', 1991, 'pace', 'kicking'),
  legend('women', 'New Zealand', 1998, 'handling', 'kicking'),
  legend('women', 'England', 2014, 'kicking', 'pace'),
  legend('women', 'New Zealand', 2017, 'pace', 'power'),
  legend('women', 'England', 2025, 'power', null),
];
const legendName = t => (t.cat === 'women' ? T_('{0} Women##side', listName(t)) : t.cat === 'minis' ? T_('{0} Minis##side', listName(t)) : listName(t));   // a Legends side's name as shown: t.name, its nation in the language
const lockerList = cat => LEGENDS.filter(t => t.cat === cat);   // one list, 'men' or 'women', in date order: the nth Gold unlocks its nth side, if it has one

/* ---------- the record ---------- */
const lockerFresh = () => ({ n:{}, drills:[], ball:LOCKER_BALLS[0].id, boots:LOCKER_BOOTS[0].id, seen:{} });   // fan and fanSeen join it with the first Super Fan trophy
let locker = lockerFresh();
let lockerDirty = false;                                     // a drill's three stars, waiting to be saved once the drill is over
const lockerFeat = id => LOCKER_FEATS.find(f => f.id === id);
/* Star Pupil. Its games are the ones this player can see now: all ten, nine for a Junior, or seven for the youngest (practiceBarred,
   src/practice.js, the same rule the Skill Games, Next Game and the career's Train keep), never more than ten. Bronze and Silver
   are any 1 and any 3 games at three stars; Gold is three stars in every one of them, and is kept once won (locker.pupil), so a Gold won
   on the seven stays when the player moves up to all ten. Its count is the games starred, and on the way to Gold the games starred of
   the ones the player can see (5/7 at Kids). */
const lockerPupilGames = () => (typeof PRACTICE_DRILLS !== 'undefined' ? PRACTICE_DRILLS.filter(d => typeof practiceBarred !== 'function' || !practiceBarred(d.id)).map(d => d.id).slice(0, LOCKER_TIERS[2]) : []);
const lockerPupilSeen = () => lockerPupilGames().filter(id => locker.drills.includes(id)).length;   // the games this player can see, starred
const lockerPupilAll = () => { const n = lockerPupilGames().length; return n > 0 && lockerPupilSeen() === n; };
const lockerPupilGold = () => locker.pupil === true || lockerPupilAll();
function lockerPupilKeep() { if (locker.pupil !== true && lockerPupilAll()) locker.pupil = true; }   // a Gold won is kept: called as the save is written
/* The live game before PR #14 (main, f20adc4) had eight drills, and its Star Pupil Gold was three stars in every one of them. Its saves
   have no pupil key, so one with all eight starred is that Gold and keeps it (cleanLocker), on any level. A save written here with all
   eight starred and no Gold carries pupil:false (lockerSaved), so it is never read back as one. */
const LOCKER_PUPIL_MAIN = ['egg', 'circle', 'cones', 'tackle', 'kick', 'scrum', 'defend', 'pass'];
const lockerPupilMain = drills => LOCKER_PUPIL_MAIN.every(id => drills.includes(id));
const lockerStarMax = () => Math.max(LOCKER_TIERS[1], lockerPupilGames().length);
const lockerTiers = id => (id === 'star' ? [LOCKER_TIERS[0], LOCKER_TIERS[1], lockerStarMax()] : LOCKER_TIERS);
const lockerCount = id => (id !== 'star' ? locker.n[id] || 0 : !lockerPupilGold() && locker.drills.length >= LOCKER_TIERS[1] ? lockerPupilSeen() : locker.drills.length);
function lockerTier(id) {                                    // 0 none, 1 Bronze, 2 Silver, 3 Gold
  if (id === 'star') { const n = locker.drills.length; return lockerPupilGold() ? 3 : n >= LOCKER_TIERS[1] ? 2 : n >= LOCKER_TIERS[0] ? 1 : 0; }
  const n = lockerCount(id);
  return LOCKER_TIERS.filter(c => n >= c).length;
}
const lockerNext = id => { const t = lockerTier(id); return t < 3 ? lockerTiers(id)[t] : null; };          // the count the next medal needs
const lockerGolds = (tiers = id => lockerTier(id)) => LOCKER_FEATS.filter(f => tiers(f.id) === 3).length;
/* What unlocks an item: the feat and the tier (1 Bronze, 2 Silver), or null for the default. */
function lockerSource(kind, id) {
  for (const f of LOCKER_FEATS) { const i = f.unlock.indexOf(kind + ':' + id); if (i >= 0) return { feat:f, tier:i + 1 }; }
  return null;
}
const lockerHas = (kind, id) => { const s = lockerSource(kind, id); return s ? lockerTier(s.feat.id) >= s.tier : (kind === 'ball' ? LOCKER_BALLS : LOCKER_BOOTS).some(x => x.id === id); };
const lockerItem = (kind, id) => (kind === 'ball' ? LOCKER_BALLS : LOCKER_BOOTS).find(x => x.id === id) || null;
/* The unlocked Legends of one list: 'men' or 'women' (minis play the men's). The team screen's International list shows them. */
function lockerLegends(cat) {
  return lockerList(cat === 'women' ? 'women' : 'men').slice(0, lockerGolds());
}
function lockerAdd(id) { locker.n[id] = Math.min(LOCKER_MAX, (locker.n[id] || 0) + 1); }

/* ---------- Super Fan trophies ---------- */
const lockerFanKeys = () => (typeof FAN_CLUBS !== 'undefined' ? FAN_CLUBS.map(c => c.key) : []);
const lockerFanHeld = () => (Array.isArray(locker.fan) ? locker.fan : []);   // the clubs' keys, in the order awarded; none until the first
/* The clubs whose trophy is held, in the order awarded, each with its side for the kit colours. */
const lockerFanClubs = () => lockerFanHeld().map(k => FAN_CLUBS.find(c => c.key === k)).filter(c => c && storeTeamOf(c)).map(c => ({ club:c, team:storeTeamOf(c) }));
function lockerFanSet(keys) {                               // the trophies held, saved (once a drill is over: lockerFlush)
  if (keys.length) { locker.fan = keys; locker.fanSeen = Math.min(locker.fanSeen || 0, keys.length); }
  else { delete locker.fan; delete locker.fanSeen; }
  if (practice) lockerDirty = true; else save();
}
function lockerFanAward() {                                 // each Super Fan unlock owned, its club's trophy once; true when one was added
  const held = lockerFanHeld().slice();
  for (const c of typeof storeFanOwned === 'function' ? storeFanOwned() : []) if (!held.includes(c.key)) held.push(c.key);
  if (held.length === lockerFanHeld().length) return false;
  lockerFanSet(held);
  return true;
}
function lockerFanDrop() {                                  // a refunded unlock takes its trophy back; in the app only (the web owns nothing, and takes nothing)
  if (typeof storeNative !== 'function' || !storeNative()) return false;
  const own = storeFanOwned().map(c => c.key), keep = lockerFanHeld().filter(k => own.includes(k));
  if (keep.length === lockerFanHeld().length) return false;
  lockerFanSet(keep);
  return true;
}

/* ---------- counting ---------- */
const lockerSide = () => (M && M.side ? M.side.findIndex(s => s.human) : -1);   // your side: the human one, Player 1's in Two Player
const lockerCounts = () => !!(M && M.arcade && !M.demo && !M.auto && !practice && lockerSide() >= 0);
function lockerTally(key, team) {                            // engine hooks: a drop goal ('drops') or a duel's Big Hit ('hits') by side team
  if (!lockerCounts()) return;
  const k = M.lk || (M.lk = { drops:[0, 0], hits:[0, 0], ht:null });
  k[key][team]++;
}
function lockerHalf() {                                      // the second half starts: the half-time score, for Comeback
  if (!lockerCounts()) return;
  (M.lk || (M.lk = { drops:[0, 0], hits:[0, 0], ht:null })).ht = M.score.slice();
}
/* Full time in a match you play: each feat done counts once, then a Championship won. Called once a match (finishMatch). */
function lockerMatch() {
  if (!lockerCounts() || M.lockerDone) return [];
  M.lockerDone = true;
  lockerFrom();
  const me = lockerSide(), op = 1 - me, S = M.stats, k = M.lk || { drops:[0, 0], hits:[0, 0], ht:null };
  matchBests(me,k);
  const mine = M.skipped || { tries:M.tries[me], goals:S.conv.made[me] + S.pen.made[me], hits:S['dom' + me] || 0, fires:S['fire' + me] || 0 };   // skipped to full time: only what you had done yourself (src/skip-time.js)
  const won = !M.skipped && M.score[me] > M.score[op];     // and no feat that needs the result, which the computer finished
  const done = {
    hat: mine.tries >= 3,
    sharp: mine.goals + k.drops[me] >= 3,   // conversions, penalty goals and drop goals
    hit: mine.hits + k.hits[me] >= 3,                  // Big Hits in open play and in a Tackle duel
    clean: won && M.tries[op] === 0,
    golden: won && !!M.golden,
    comeback: won && !!k.ht && k.ht[me] < k.ht[op],
    drop: k.drops[me] >= 1,
    fire: mine.fires >= 2,
  };
  const ids = Object.keys(done).filter(id => done[id]);
  for (const id of ids) lockerAdd(id);
  if (M.champ && champ && champ.round >= 5 && standings(champ)[0].i === champ.user && lockerEvent('champ', lockerSafe(champ))) ids.push('champ');   // the Championship's own league win
  save();
  return ids;
}
/* Another part of the game says a moment happened: true when it counted. Callers outside this file use
   typeof lockerEvent === 'function' && lockerEvent(id). */
/* A Championship won already: still yours had its last match been lost by fifty with four tries against. */
function lockerSafe(c) {
  const me = c.user, last = c.results[c.results.length - 1] || [], k = last.findIndex(r => r.h === me || r.a === me);
  if (k < 0) return false;
  const home = last[k].h === me, lost = { ...last[k], hs:home ? 0 : 50, as:home ? 50 : 0, ht:home ? 0 : 8, at:home ? 8 : 0 };
  return standings({ ...c, results:[...c.results.slice(0, -1), last.map((r, i) => (i === k ? lost : r))] })[0].i === me;
}
const lockerHeard = [];                                  // the last events heard, newest last (tools/cups.mjs reads it); never saved
function lockerEvent(id, safe = false) {                 // safe: not won by the match just played, whatever that came to
  const f = LOCKER_EVENTS[id];
  if (f) { lockerHeard.push(id); if (lockerHeard.length > 20) lockerHeard.shift(); }
  if (!f || practice) return false;
  if (M && M.skipped && !M.skipped.ahead && !M.hc && !safe) return false;   // skipped to full time without the lead: the computer won it (src/skip-time.js). A coach's title is the coach's however a game was played, as with Instant
  if (M && M.arcade && !M.demo && !M.auto) { lockerFrom(); const ev = M.lockerEv || (M.lockerEv = []); if (ev.includes(f)) return false; ev.push(f); }   // once a match for one medal
  lockerAdd(f);
  save();
  return true;
}
/* A game finished with its stars (practiceFinish): three stars in a game not yet counted counts toward Star Pupil, and the Gold is
   kept if that makes every game the player can see. Saved once the game is over (lockerFlush, from practiceRestore), never while the
   game's own settings are in place. */
function lockerDrill(id, stars) {
  if (stars < 3 || locker.drills.includes(id) || !PRACTICE_DRILLS.some(d => d.id === id)) return false;
  locker.drills = PRACTICE_DRILLS.map(d => d.id).filter(d => d === id || locker.drills.includes(d));
  lockerPupilKeep();
  lockerDirty = true;
  return true;
}
function lockerFlush() { if (lockerDirty && !practice) { lockerDirty = false; save(); } }

/* ---------- what is new ---------- */
const lockerSeen = id => Math.min(locker.seen[id] || 0, lockerTier(id));
const lockerNew = () => LOCKER_FEATS.some(f => lockerTier(f.id) > lockerSeen(f.id)) || lockerFanHeld().length > (locker.fanSeen || 0);   // a medal, or a Super Fan trophy, not yet seen
/* The tiers as a match you play began, kept on M (M.lkFrom) before its first count: at full time (lockerMatch) or at an event inside
   it, whichever comes first. Every count in a match goes through those two, so this is the Locker as the match found it, and the
   full-time card shows only what the match itself won. */
function lockerFrom() {
  if (!M.lkFrom) M.lkFrom = Object.fromEntries(LOCKER_FEATS.map(f => [f.id, lockerTier(f.id)]));
  return M.lkFrom;
}
/* Each medal won since `from` (a feat's tier then; the last one shown by default): { feat, tier, item } (item null for a Gold), and
   the Legends the new Golds bring: for each new Gold, its men's side and its women's side, the women's only while there is one. */
function lockerNews(from = lockerSeen) {
  const medals = [];
  for (const f of LOCKER_FEATS) for (let t = from(f.id) + 1; t <= lockerTier(f.id); t++) {
    const u = t < 3 ? f.unlock[t - 1].split(':') : null;
    medals.push({ feat:f, tier:t, item:u ? { kind:u[0], ...lockerItem(u[0], u[1]) } : null });
  }
  const legends = [];
  for (let i = lockerGolds(from); i < lockerGolds(); i++) for (const cat of ['men', 'women']) { const t = lockerList(cat)[i]; if (t) legends.push(t); }
  return { medals, legends };
}
function lockerMarkSeen(ids) {                               // the medals shown: every feat and trophy (the Locker), or only the medals listed (the full-time card)
  let changed = false;
  for (const f of LOCKER_FEATS) { if (ids && !ids.includes(f.id)) continue; const t = lockerTier(f.id); if ((locker.seen[f.id] || 0) !== t) { locker.seen[f.id] = t; changed = true; } }
  if (!ids && lockerFanHeld().length && locker.fanSeen !== lockerFanHeld().length) { locker.fanSeen = lockerFanHeld().length; changed = true; }
  if (changed) save();
}

/* ---------- picking ---------- */
function lockerPick(kind, id) {                              // the Locker's swatches: only an unlocked one
  if (!lockerItem(kind, id) || !lockerHas(kind, id)) return false;
  locker[kind] = id; save();
  return true;
}

/* ---------- the save ---------- */
/* What the save keeps: undefined until something is earned or picked, so a save with nothing in the Locker is as it was. */
function lockerSaved() {
  lockerPupilKeep();                                         // a Star Pupil Gold showing now (every game this player can see) is kept from here on
  const n = {};
  for (const f of LOCKER_FEATS) if (f.id !== 'star' && locker.n[f.id] > 0) n[f.id] = locker.n[f.id];
  const seen = {};
  for (const f of LOCKER_FEATS) if (locker.seen[f.id] > 0) seen[f.id] = locker.seen[f.id];
  const empty = !Object.keys(n).length && !locker.drills.length && locker.ball === LOCKER_BALLS[0].id && locker.boots === LOCKER_BOOTS[0].id && !Object.keys(seen).length && !lockerFanHeld().length;
  if (empty) return undefined;
  const out = { n, drills:locker.drills.slice(), ball:locker.ball, boots:locker.boots, seen };
  if (locker.pupil === true) out.pupil = true;              // once Star Pupil's Gold is won, and false only with main's eight and no Gold,
  else if (lockerPupilMain(locker.drills)) out.pupil = false;   // so it is never read back as main's Gold; every other save is as it was
  if (lockerFanHeld().length) { out.fan = lockerFanHeld().slice(); out.fanSeen = locker.fanSeen || 0; }   // only with a Super Fan trophy, so every other save is as it was
  return out;
}
/* A saved Locker, read back: anything unknown or broken is dropped, counts are whole and bounded, and a ball or boots not unlocked
   by those counts goes back to the default. Never throws; anything unreadable is a Locker with nothing in it. */
function cleanLocker(v) {
  const out = lockerFresh();
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  if (v.n && typeof v.n === 'object' && !Array.isArray(v.n)) for (const f of LOCKER_FEATS) {
    const c = v.n[f.id];
    if (f.id !== 'star' && Number.isInteger(c) && c > 0) out.n[f.id] = Math.min(LOCKER_MAX, c);
  }
  const ids = typeof PRACTICE_DRILLS !== 'undefined' ? PRACTICE_DRILLS.map(d => d.id) : [];
  if (Array.isArray(v.drills)) out.drills = ids.filter(id => v.drills.includes(id));
  const fewest = typeof PRACTICE_DRILLS !== 'undefined' ? PRACTICE_DRILLS.filter(d => !d.contact).map(d => d.id) : [];   // the fewest games anyone sees: a kept Gold has every one of them
  if (v.pupil === true && fewest.length && fewest.every(id => out.drills.includes(id))) out.pupil = true;
  else if ((v.pupil === true || !('pupil' in v)) && lockerPupilMain(out.drills)) out.pupil = true;   // main's Gold (its eight), kept, then kept again
  const keep = locker; locker = out;                       // read the tiers from the cleaned counts
  try {
    if (typeof v.ball === 'string' && lockerHas('ball', v.ball)) out.ball = v.ball;
    if (typeof v.boots === 'string' && lockerHas('boots', v.boots)) out.boots = v.boots;
    if (v.seen && typeof v.seen === 'object' && !Array.isArray(v.seen)) for (const f of LOCKER_FEATS) {
      const s = v.seen[f.id];
      if (Number.isInteger(s) && s > 0 && lockerTier(f.id) > 0) out.seen[f.id] = Math.min(s, lockerTier(f.id));
    }
  } finally { locker = keep; }
  const fan = [];                                           // a club's trophy once, a club the game still has
  if (Array.isArray(v.fan)) for (const k of v.fan.slice(0, 32)) if (typeof k === 'string' && lockerFanKeys().includes(k) && !fan.includes(k)) fan.push(k);
  if (fan.length) { out.fan = fan; out.fanSeen = Number.isInteger(v.fanSeen) && v.fanSeen > 0 ? Math.min(v.fanSeen, fan.length) : 0; }
  return out;
}

/* ---------- drawing: two hooks for the renderer ----------
   lockerBall(): the ball's look in a match you play ({ fill, line, band?, rainbow?, shine? }), or null to draw the classic ball.
   lockerBoots(team, p): the colour of man p's boots, or null for no boots in the top view and black ones in a close-up (the default
   Black, the other side, a career teammate, AI v AI, the demo and the drills). p null is a close-up's figure: the side's colour
   (Rainbow's first), but none in a career match, where only his are coloured. Both read nothing but the Locker and M; lockerBallFill
   and lockerFeet are the current renderer's own use of them (src/render-pitch.js, src/render-setpieces.js, src/render-goals.js). */
const lockerDraws = () => !!(M && M.arcade && !M.demo && !M.auto && !practice);
function lockerBall() {
  if (!lockerDraws() || locker.ball === LOCKER_BALLS[0].id) return null;
  return lockerItem('ball', locker.ball);
}
function lockerBoots(team, p) {
  if (!lockerDraws() || locker.boots === LOCKER_BOOTS[0].id || team !== Math.max(0, lockerSide())) return null;
  if (M.career && p !== M.careerP) return null;              // a career match: his boots only
  const b = lockerItem('boots', locker.boots);
  return b ? (b.rainbow ? LOCKER_RAINBOW[((p && p.n) || 0) % LOCKER_RAINBOW.length] : b.col) : null;
}
/* The ball's fill along its length, in the ball's own frame (x from -rx to rx): a colour, or a gradient for the patterns. */
function lockerBallFill(look, rx) {
  if (!look.band && !look.rainbow && !look.shine) return look.fill;
  const g = ctx.createLinearGradient(-rx, 0, rx, 0);
  if (look.rainbow) LOCKER_RAINBOW.forEach((c, i) => g.addColorStop(i/(LOCKER_RAINBOW.length - 1), c));
  else if (look.band) [0, 0.26, 0.38, 0.62, 0.74, 1].forEach((at, i, a) => { if (i) { const c = i % 2 ? look.fill : look.band; g.addColorStop(a[i - 1], c); g.addColorStop(at, c); } });   // two bands, a third of the way in from each end
  else { g.addColorStop(0, look.fill); g.addColorStop(0.42, '#ffffff'); g.addColorStop(0.58, look.fill); g.addColorStop(1, look.line); }
  return g;
}
/* Two boots under man p, in his own turned frame (x along his facing), drawn before his body so only the toes show as he runs. */
function lockerFeet(col, r, p) {
  const sp = hyp(p.vx, p.vy), a = Math.min(1, sp/6)*0.55*Math.sin((M.rt || 0)*(4 + sp*1.3) + p.n*1.7);
  ctx.fillStyle = col;                                       // the outline and its width are the body's, already set
  for (const [s, y] of [[1, -0.32], [-1, 0.32]]) { ellipse(r*(0.32 + s*a), r*y, r*0.3, r*0.18); ctx.fill(); ctx.stroke(); }
}
