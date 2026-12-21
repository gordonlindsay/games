/* =========================================================
   Players: several on one phone (20 Dec 2026). The owner: "Separate branch needed for player setup with new game or new profile on
   existing saves. This allows selecting minis, gender, appearance, difficulty etc". He chose "Several players": a parent and a 9 year
   old, say, each with their own age group, difficulty, look, club, career and records on the same phone, a Who's Playing? at the start,
   and Add Player running the setup, whose steps he set as today's four with "Player name, Language and union" added (src/profile.js).

   How it is kept, and why:
   - tryline.v1 (STORE) stays the active player's save, in today's shape, so save(), the app's copy (native.js) and every tool keep
     working on it. A phone that never adds a player keeps its storage byte for byte: no index, no who, no badge, no picker.
   - The first Add Player writes tryline.v1.before-players, the exact text of the save at that moment, read back before anything else
     is written, and never overwritten: whatever goes wrong later, the one save a family had is still there. It goes only with the player
     it was made from, when a grown-up removes them (the index's b: 20 Dec 2026, the review found Remove left player 1's whole game, name
     and all, in the backup, where the Remove card and the privacy policy both say their game goes from the device).
   - From then on tryline.players is the index ({ v, on, n, list, gone, b }: the active player, the last id given, the players in the order
     made, any being removed, and the player the backup was made from), tryline.v1 carries who (the active player's id), and each other player's save is parked under
     tryline.p.<id>, the exact text it had. Names, ages and looks live in each save's own profile, never in the index, so they can never
     drift from the save they describe.
   - A player change happens in storage, one key a write, each read back, and then the page loads again: nothing is ever restored over a
     live game, so no value of the last player can be left behind. tryline.v1 names its own player and is always the newest copy, so a
     launch settles any sequence cut short from that one fact (playersBoot). Nothing is deleted but a parked copy tryline.v1 provably
     supersedes (its who is that player) or the save of a player marked gone (and the backup, where it was made from theirs); a tryline.p.* key the index does not list is never deleted.
   - Once tryline.v1 holds the next player, a save() before the reload would write the last player's game over it: playersLeaving stops
     every save from that point, and the page always reloads.
   - The phone's, carried on every change: Sound, Commentary, the camera, the two player rows and the last Skills Duel (PLAYERS_PHONE),
     the purchases (store.owned, the current list, never merged, so a refund is never brought back) and the grown-up check's rest.
     Everything else is the player's, the union (language, units and advice) included.
   ========================================================= */
const PLAYERS_KEY = 'tryline.players', PLAYERS_BAK = 'tryline.v1.before-players', PLAYERS_BAD = 'tryline.players.bad', PLAYERS_BROKEN = 'tryline.v1.broken';
const playersSaveKey = id => 'tryline.p.' + id;
const playersBrokenKey = id => PLAYERS_BROKEN + '.' + id;   // a player's tryline.v1 that could not be read, set aside (playersBoot)
const PLAYERS_ID = /^p[1-9]\d{0,2}$/, PLAYERS_PARKED = /^tryline\.p\.(p[1-9]\d{0,2})$/;
const PLAYERS_MAX = 6;                                       // six players a phone: two rows of the picker with Add Player, no scroll at 568x320
/* An index is read with more (20 Dec 2026, the review: a newer build's seven had one player dropped, and that player's tryline.v1 was then
   kept under another's id, so the next change overwrote a save). This build never adds past six, but never drops a player it finds. */
const PLAYERS_READ = 99;
const PLAYER_NAME = 12;                                      // a first name or nickname, as Career's First Name (careerName): enough to tell a family apart. The boxes' maxlength is 12 too (#su-name, #pf-name: the review, 20 Dec 2026, found 24 cut Isabella-Rose to Isabella-Ros without a word)
const PLAYERS_PHONE = ['sound', 'commentary', 'cam', 'camPick', 'twoHints', 'twoDiff', 'sduel'];   // the settings that belong to the phone, not a player
const PLAYERS_COLOURS = ['#5fd38a', '#5fb8ff', '#ff9f43', '#ff7a9a', '#c39bff', '#f2d14a'], PLAYERS_INK = '#0b1a12';   // a badge's fill, one a player, with dark ink (tools/players.mjs: 4.5:1 at least)
/* What the saves may take, in characters, before Add Player says there is no room. An assumption, not a measurement: WebKit's quota is not
   measured here. tools/players.mjs checks a large save (ten seasons of cabinet, a long career, Head Coach) seven times over fits it. */
const PLAYERS_BUDGET = 2500000;
let players = null;                                          // the index, or null on a phone with one player (the usual)
let playersLeaving = false;                                  // a change is committed: tryline.v1 holds the next player, so nothing may be saved before the reload
let playersShown = false;                                    // Who's Playing? has been shown this launch
let playersReload = () => { try { location.reload(); } catch (e) { /* no page: the tools swap this */ } };
let playersSeen = '';                                        // the index as this page last read or wrote it (playersSig): another tab's change shows as a difference

/* ---------- storage, every call guarded ---------- */
function playersGet(k) { try { const v = localStorage.getItem(k); return typeof v === 'string' ? v : null; } catch (e) { return null; } }
/* A write read back: true only when storage now holds exactly v. */
function playersPut(k, v) { try { localStorage.setItem(k, v); } catch (e) { return false; } return playersGet(k) === v; }
/* A key removed here, and from the app's copy after the keys written before it (nativeForget). A promise, settled once both are done. */
function playersDrop(k) {
  try { if (typeof localStorage.removeItem === 'function') localStorage.removeItem(k); } catch (e) { /* kept: tried again at the next launch */ }
  return typeof nativeForget === 'function' ? nativeForget(k) : Promise.resolve();
}
/* Every key in storage, or null where storage cannot list them (some stand-ins). */
function playersStored() {
  try {
    if (typeof localStorage.key !== 'function' || typeof localStorage.length !== 'number') return null;
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (typeof k === 'string') out.push(k); }
    return out;
  } catch (e) { return null; }
}
function playersSaveOf(text) {                               // a save's object, or null where the text does not read as one
  if (typeof text !== 'string' || !text) return null;
  try { const s = JSON.parse(text); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch (e) { return null; }
}
function playersWho(text) { const s = playersSaveOf(text); return s && typeof s.who === 'string' && PLAYERS_ID.test(s.who) ? s.who : null; }
const playersNum = id => +String(id).slice(1);
function playersSession(k, v) {                              // sessionStorage, where there is one: v undefined reads, null removes
  try {
    if (typeof sessionStorage === 'undefined' || !sessionStorage) return null;
    if (v === undefined) return sessionStorage.getItem(k);
    if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v);
    return v;
  } catch (e) { return null; }
}

/* ---------- the index ---------- */
/* The index read back: null unless every part holds, so a save's JSON (the tools' stand-ins answer every key with one) or junk is never taken
   for it. gone: players being removed, finished at the next launch. */
function cleanPlayers(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.v !== 1 || !Array.isArray(o.list) || o.list.length < 1 || o.list.length > PLAYERS_READ) return null;
  const list = [], ids = new Set(), cs = new Set();
  for (const e of o.list) {
    if (!e || typeof e !== 'object' || !PLAYERS_ID.test(e.id) || ids.has(e.id) || !Number.isInteger(e.c) || e.c < 0 || e.c > 5 || (cs.has(e.c) && cs.size < 6)) return null;   // each colour once; past six they come round again
    ids.add(e.id); cs.add(e.c);
    const x = { id:e.id, c:e.c };
    if (e.fresh === 1 && PLAYERS_ID.test(e.prev) && e.prev !== e.id) { x.fresh = 1; x.prev = e.prev; }   // made by Add Player, its setup not yet ended
    list.push(x);
  }
  if (typeof o.on !== 'string' || !ids.has(o.on)) return null;
  const gone = Array.isArray(o.gone) ? [...new Set(o.gone.filter(id => typeof id === 'string' && PLAYERS_ID.test(id)))] : [];
  const top = Math.max(...list.map(e => playersNum(e.id)), ...gone.map(playersNum));
  if (!Number.isInteger(o.n) || o.n < top || o.n > 999) return null;
  const out = { v:1, on:o.on, n:o.n, list, gone };
  if (typeof o.b === 'string' && (ids.has(o.b) || gone.includes(o.b))) out.b = o.b;   // the backup's player, while they are a player
  return out;
}
const playersText = p => JSON.stringify({ v:1, on:p.on, n:p.n, list:p.list, gone:p.gone, ...(p.b ? { b:p.b } : {}) });
/* What a removed player leaves in storage, every key to go: their parked save, a tryline.v1 of theirs set aside, and the backup where it was
   made from their save. */
const playersOwn = (p, id) => [playersSaveKey(id), playersBrokenKey(id), ...(p.b === id ? [PLAYERS_BAK] : [])];
function playersParse(text) { try { return cleanPlayers(JSON.parse(text)); } catch (e) { return null; } }
function playersWrite() { const ok = !!players && playersPut(PLAYERS_KEY, playersText(players)); playersLook(); return ok; }
/* Two tabs, or the installed web app and a browser tab, on one phone (20 Dec 2026, the review: Switch Player in one, then any save in the
   other, wrote Ann's game over Ben's, and the next launch dropped Ben with nothing left of him). Each page keeps what the index said when it
   last read or wrote it: the active player and the players listed. Where storage now says otherwise, or tryline.v1 names a player this page
   is not, another page has changed player, added or removed one since, and a write from here would put one player's game over another's. So
   nothing more is written and the page loads again, into the game storage holds (saveWith, and every player action). A phone with one player
   and one tab reads one small key a save, which it lacks. The iPhone app has one web view, so there it never happens. */
const playersSig = p => (p ? p.on + ':' + p.list.map(e => e.id).join() : '');
function playersLook() { playersSeen = playersSig(playersParse(playersGet(PLAYERS_KEY) || '')); }
function playersStale() {
  if (playersSig(playersParse(playersGet(PLAYERS_KEY) || '')) !== playersSeen) return true;
  if (!players) return false;
  const who = playersWho(playersGet(STORE));
  return !!who && who !== players.on;
}
function playersGone() {                                     // a stale page: nothing more saved (playersLeaving), and loaded again
  if (playersLeaving) return;
  playersLeaving = true;
  playersReload();
}
const playersFine = () => { if (!playersStale()) return true; playersGone(); return false; };   // a player action's first check
const playersFree = list => [0, 1, 2, 3, 4, 5].find(c => !list.some(e => e.c === c)) ?? list.length % 6;   // all six taken (a newer build's index): round again
/* An index made again from what storage holds: every readable parked save, and tryline.v1 (its who, or a new id where it has none). null
   with nothing to make one from. Used for an index that cannot be read, and where parked saves are found with no index at all. */
function playersRebuild(v1) {
  const keys = playersStored() || [], ids = [];
  for (const k of keys) { const m = PLAYERS_PARKED.exec(k); if (m && playersSaveOf(playersGet(k)) && !ids.includes(m[1])) ids.push(m[1]); }
  const who = playersWho(v1);
  if (who && !ids.includes(who)) ids.push(who);
  ids.sort((a, b) => playersNum(a) - playersNum(b));
  let n = ids.length ? Math.max(...ids.map(playersNum)) : 0;
  let on = who;
  if (!on && playersSaveOf(v1)) { if (!ids.length) return null; on = 'p' + (++n); ids.push(on); }   // tryline.v1 with no who: a player of its own, never taken for a parked one
  if (!ids.length) return null;
  const kept = ids.length > PLAYERS_READ ? ids.filter(id => id === on).concat(ids.filter(id => id !== on).slice(0, PLAYERS_READ - 1)) : ids;   // every player found (tryline.v1's always), past six too
  const list = kept.map((id, i) => ({ id, c:i % 6 }));
  if (!on || !list.some(e => e.id === on)) on = list[0].id;
  if (!list.some(e => e.id === on)) return null;
  return { v:1, on, n:Math.max(n, ...list.map(e => playersNum(e.id))), list, gone:[] };
}
const playersOn = () => (players ? players.on : null);
const playersEntry = () => (players ? players.list.find(e => e.id === players.on) || null : null);
const playersFresh = () => !!(playersEntry() && playersEntry().fresh);
/* Player actions wait in the app until its copy has settled: Preferences has answered at the start (the players' saves asked for too:
   nativePlayersSaved), and no copy that came late is waiting. */
function playersReady() {
  return typeof nativeOn !== 'function' || !nativeOn() || (nativeApp.ready && !nativeApp.hold && !nativeApp.late && !nativeApp.asking);
}

/* ---------- a launch: every half-finished sequence settled ---------- */
/* load() calls this first, before tryline.v1 is read. With no index it does nothing and writes nothing. */
function playersBoot() {
  const text = playersGet(PLAYERS_KEY);
  if (text == null) { players = null; playersSeen = ''; return; }
  let v1 = playersGet(STORE), p = playersParse(text);
  if (!p) {                                                  // an index that cannot be read: set aside once, and made again from the saves
    if (playersGet(PLAYERS_BAD) == null) playersPut(PLAYERS_BAD, text);
    p = playersRebuild(v1);
    if (!p) { players = null; playersLook(); return; }
  }
  /* tryline.v1 unreadable or missing: its text set aside as the active player's, the first time for each player (never over one already
     kept, which may hold more of their game), and their own parked copy put back where there is one. Never another player's (20 Dec 2026,
     the review: a half-written tryline.v1 opened the first readable parked save, so Ben's child played on in Ann's game and Ben dropped
     off the list). With none of their own the active player plays on from a fresh game, as a phone with one save did when it could not be
     read, still listed, and every other player stays parked where they were. */
  if (!playersSaveOf(v1)) {
    if (v1 != null && playersGet(playersBrokenKey(p.on)) == null) playersPut(playersBrokenKey(p.on), v1);
    const t = playersGet(playersSaveKey(p.on));
    if (playersSaveOf(t) && playersPut(STORE, t)) { v1 = t; playersDrop(playersSaveKey(p.on)); }
  }
  const who = playersWho(v1);
  if (who && who !== p.on) {                                 // tryline.v1 is the newest copy: its player is the active one
    if (!p.list.some(e => e.id === who)) p.list.push({ id:who, c:playersFree(p.list) });   // even past six: tryline.v1 is never kept under another player's id
    p.on = who; p.n = Math.max(p.n, playersNum(who));
  }
  if (who && who === p.on && playersGet(playersSaveKey(p.on)) != null) playersDrop(playersSaveKey(p.on));   // a parked copy tryline.v1 supersedes
  for (const id of p.gone.slice()) {                         // removals cut short: finished, never for the active player
    if (id === p.on || id === who) { p.gone = p.gone.filter(x => x !== id); continue; }
    const own = playersOwn(p, id);
    for (const k of own) if (k === own[0] || playersGet(k) != null) playersDrop(k);   // the parked save always (the app's copy too), the rest where they are
    if (own.every(k => playersGet(k) == null)) { p.gone = p.gone.filter(x => x !== id); p.list = p.list.filter(e => e.id !== id); if (p.b === id) delete p.b; }
  }
  const asked = typeof nativeApp !== 'undefined' && nativeApp.asking ? nativeApp.asking : [];   // the app still asking Preferences for their save: kept until it answers
  p.list = p.list.filter(e => e.id === p.on || playersGet(playersSaveKey(e.id)) != null || asked.includes(e.id));   // an Add Player cut short before its save was written
  players = p;
  if (playersText(p) !== text) playersWrite(); else playersLook();
}

/* ---------- the first Add Player: today's one save becomes player 1 ---------- */
/* Idempotent. The backup first, read back; then the index; then a save, which stamps who. On any failure nothing more is written. */
function playersEnsure() {
  if (players) return true;
  const v1 = playersGet(STORE), backup = playersGet(PLAYERS_BAK) == null && !!playersSaveOf(v1);
  if (backup && !playersPut(PLAYERS_BAK, v1)) return false;
  const p = playersRebuild(v1) || { v:1, on:'p1', n:1, list:[{ id:'p1', c:0 }], gone:[] };   // parked saves already here (an index lost) are kept as players
  if (backup || (playersGet(PLAYERS_BAK) === v1 && playersSaveOf(v1) && !playersWho(v1))) p.b = p.on;   // the backup is this save: it goes if they are removed. One already here from another save is never theirs
  if (!playersPut(PLAYERS_KEY, playersText(p))) return false;
  players = p; playersLook();
  save();
  return true;
}

/* ---------- a change of player ---------- */
/* The next player's save as it goes into tryline.v1: the phone's settings and purchases carried over from this one, and its who. */
function playersCarry(text, id) {
  const s = JSON.parse(text);
  if (!s.settings || typeof s.settings !== 'object' || Array.isArray(s.settings)) s.settings = {};
  for (const k of PLAYERS_PHONE) { if (settings[k] !== undefined) s.settings[k] = JSON.parse(JSON.stringify(settings[k])); else delete s.settings[k]; }
  if (storeBought.length) s.store = { owned:storeBought.slice() }; else delete s.store;   // the current list, never merged: a refund is never brought back
  s.who = id;
  return JSON.stringify(s);
}
let playersSay = () => {};                                   // a short line on Who's Playing? (src/ui-players.js)
function playersFail() { playersSay(T_('Couldn’t change player. Nothing was lost.')); return false; }
/* Refused only because the app's copy has not settled (playersReady): said, so a tap on a card, Add Player or Remove never does nothing
   unexplained (the review, 21 Dec 2026), and taken away once it has (playersSettled, src/ui-players.js). */
/* (21 Dec 2026, the review) Preferences answered but could not read a save: nothing asks again until the next launch, so "in a moment"
   would never come true. The line says so, and how. */
const playersWaitLine = () => (typeof nativeApp !== 'undefined' && nativeApp.stuck ? T_('Some players couldn’t be loaded. Close the game and open it again to change player.') : T_('Players are still loading. Try again in a moment.'));
function playersWait() { playersSay(playersWaitLine()); return false; }
/* To player id, by storage then a reload. opts.drop: the player left is removed (Cancel on a new player's first step). Refused while a
   match or a drill is under way, or while the app's copy has not settled. */
function playersSwitch(id, opts) {
  if (!players || playersLeaving || id === players.on || !players.list.some(e => e.id === id)) return false;
  if ((typeof playing === 'function' && playing()) || (typeof practice !== 'undefined' && practice)) return false;
  if (!playersReady()) return playersWait();
  if (!playersFine()) return false;                          // another tab has changed player since: this page loads again first
  save();
  const old = players.on, cur = playersGet(STORE);
  if (!playersSaveOf(cur) || playersWho(cur) !== old) return playersFail();
  const next = playersGet(playersSaveKey(id));
  if (!playersSaveOf(next)) return playersFail();
  if (!playersPut(playersSaveKey(old), cur)) { playersBoot(); return playersFail(); }
  playersLeaving = true;
  let carried = null;
  try { carried = playersCarry(next, id); } catch (e) { carried = null; }
  if (!carried || !playersPut(STORE, carried)) {
    if (playersGet(STORE) !== cur) playersPut(STORE, cur);
    playersLeaving = false; playersBoot();
    return playersFail();
  }
  // Committed: tryline.v1 is the next player's. Each write below in its own try, and the page always loads again.
  try { playersDrop(playersSaveKey(id)); } catch (e) { /* settled at the next launch */ }
  try { players.on = id; if (opts && opts.drop && !players.gone.includes(old)) players.gone.push(old); playersWrite(); } catch (e) { /* settled at the next launch */ }
  playersQuiet();
  const go = () => playersReload();
  try { (typeof nativeFlush === 'function' ? nativeFlush(1500) : Promise.resolve()).then(go, go); } catch (e) { go(); }
  return true;
}
/* Room for one more: what the saves hold, with the largest once more (a change keeps two copies of a save for a moment), under the budget. */
function playersRoom() {
  const keys = playersStored() || [STORE, PLAYERS_KEY, PLAYERS_BAK, ...(players ? players.list.map(e => playersSaveKey(e.id)) : [])];
  let used = 0, big = 0;
  for (const k of keys) { const v = playersGet(k); if (v == null) continue; used += k.length + v.length; if (/^tryline\.(v1|p\.)/.test(k)) big = Math.max(big, v.length); }
  return used + big + 4096 <= PLAYERS_BUDGET;
}
/* Add Player: a fresh, empty player made, then the change to it, so the first launch's setup runs in that player's own game. */
function playersAdd() {
  if (playersLeaving || (typeof playing === 'function' && playing()) || (typeof practice !== 'undefined' && practice)) return false;
  if (!playersReady()) return playersWait();
  if (!playersFine()) return false;
  if (players && players.list.length >= PLAYERS_MAX) return false;
  if (!playersRoom()) { playersSay(T_('Not Enough Space on This Device')); return false; }
  if (!playersEnsure() || playersWho(playersGet(STORE)) !== players.on) return playersFail();
  let n = players.n + 1;
  while (playersGet(playersSaveKey('p' + n)) != null && n < 999) n++;   // never over a parked save the index does not list
  const id = 'p' + n, was = { n:players.n, list:players.list.slice() };
  players.n = n; players.list.push({ id, c:playersFree(players.list), fresh:1, prev:players.on });
  if (!playersWrite()) { players.n = was.n; players.list = was.list; playersBoot(); return playersFail(); }   // the index first: a crash after leaves an entry with no save, which the next launch drops
  const seed = { settings:{ myClubLegacy:false } };          // a settings object with no myClubLegacy reads as a save from before 1.10 (Farnham)
  if (typeof settings.union === 'string' && unionOf(settings.union)) seed.settings.union = settings.union;   // a family's language: Skip on Your Union keeps it
  seed.who = id;
  if (!playersPut(playersSaveKey(id), JSON.stringify(seed))) { playersBoot(); return playersFail(); }
  return playersSwitch(id);
}
/* Back on a new player's first step: to the player who added them, the new one removed. No grown-up check: nothing has been played. */
function playersCancel() {
  const e = playersEntry();
  if (!e || !e.fresh) return false;
  const to = players.list.some(x => x.id === e.prev) ? e.prev : (players.list.find(x => x.id !== e.id) || {}).id;
  return !!to && playersSwitch(to, { drop:true });
}
/* The setup ended (Done, Skip, Play a Quick Match, or the home): the new player is a player like any other. */
function playersSetupDone() {
  const e = playersEntry();
  if (!e || !e.fresh || !playersFine()) return;
  delete e.fresh; delete e.prev;
  playersWrite();
}
/* A player removed, never the active one nor the last; asked for behind the grown-up check and the card (src/ui-players.js). The index
   first (gone), then the save, then the index again once the app's copy has let go of it. A crash at any point is finished at the launch.
   Refused, as a change is, until the app's copy has settled (playersReady): while the start still asks Preferences for a parked save the web
   view lost, that player is listed with no save here, and a removal then would delete the only copy, Preferences' (the review, 21 Dec 2026). */
function playersRemove(id) {
  if (!players || playersLeaving || !playersReady() || id === players.on || players.list.length < 2 || !players.list.some(e => e.id === id) || !playersFine()) return null;
  const was = { list:players.list.slice(), gone:players.gone.slice() };
  players.list = players.list.filter(e => e.id !== id);
  if (!players.gone.includes(id)) players.gone.push(id);
  if (!playersWrite()) { players.list = was.list; players.gone = was.gone; return null; }
  const own = playersOwn(players, id);                       // their parked save, and the backup where it is theirs
  const done = () => {
    if (!players || !own.every(k => playersGet(k) == null)) return;
    players.gone = players.gone.filter(x => x !== id); if (players.b === id) delete players.b;
    playersWrite();
  };
  return Promise.all(own.filter(k => k === own[0] || playersGet(k) != null).map(playersDrop)).then(done, done);
}
/* The next launch opens on the home, not Who's Playing?: set before the game's own reloads (a change, a union, an update). */
function playersQuiet() { playersSession('tryline.quiet', '1'); }
function playersQuietTaken() { const q = playersSession('tryline.quiet') === '1'; if (q) playersSession('tryline.quiet', null); return q; }

/* ---------- what the picker shows ---------- */
/* Each player in the index's order: the active one from the game as it is, the rest from their parked saves. Nothing is cached. num: the
   number a player with no name goes by (Player 3, and their badge's 3), from their id, never their place in the list (20 Dec 2026, the
   review: by place, removing Player 2 made Player 3 into Player 2, and a grown-up tapping Remove Player 2 again removed the other child). */
function playersSaves() {
  if (!players) return [];
  return players.list.map(e => {
    const out = { id:e.id, c:e.c, num:playersNum(e.id), name:null, age:null, look:null, club:null, fresh:!!e.fresh, on:e.id === players.on };
    try {
      if (out.on) { out.name = profile.name || null; out.age = profile.age; out.look = profile.look; out.club = typeof myClubTeam === 'function' ? myClubTeam() : null; }
      else {
        const s = playersSaveOf(playersGet(playersSaveKey(e.id))) || {}, pf = typeof cleanProfile === 'function' ? cleanProfile(s.profile) : {}, g = s.settings && typeof s.settings === 'object' ? s.settings : {};
        out.name = pf.name || null; out.age = pf.age || null; out.look = pf.look || null;
        const key = typeof g.myClub === 'string' ? g.myClub : null;
        // as myClubTeam reads it: the club by its key (a team that player made is in their save, not this game's, so it falls back), the
        // Super Fan's club (the phone's), Farnham for a save from before 1.10 (cleanSettings: no myClubLegacy reads as true), else none
        out.club = (key && typeof myClubFind === 'function' ? myClubFind(key) : null) || (typeof storeHomeTeam === 'function' ? storeHomeTeam() : null) || (g.myClubLegacy !== false && typeof DEFAULT_TEAM !== 'undefined' ? DEFAULT_TEAM : null);
      }
    } catch (err) { /* shown as Player N */ }
    return out;
  });
}
/* The first letter of a name, in capitals (a whole grapheme, so an accent or a Japanese character stays whole), or the player's number. */
function playerInitial(name, num) {
  const n = String(name || '').trim();
  if (!n) return String(num);
  let first = '';
  try { if (typeof Intl !== 'undefined' && Intl.Segmenter) { const s = new Intl.Segmenter(undefined, { granularity:'grapheme' }).segment(n)[Symbol.iterator]().next(); first = s.value ? s.value.segment : ''; } } catch (e) { first = ''; }
  if (!first) first = Array.from(n)[0] || '';
  try { return first.toLocaleUpperCase(typeof langCode === 'string' && langCode !== 'xx' ? langCode : undefined); } catch (e) { return first.toUpperCase(); }
}
function playerBadge(c, name, num) {
  return `<span class="pl-badge" aria-hidden="true" style="--pc:${PLAYERS_COLOURS[c] || PLAYERS_COLOURS[0]}">${esc(playerInitial(name, num))}</span>`;
}
