/* =========================================================
   The Try Line app. What the game does differently inside the iOS and Android app (Capacitor, app/ at the repo root):
   - no service worker, and no Install Game, Updating or Offline Ready: the app carries its own files (offlineStart asks
     nativeOn first). Anything marked .web-only goes and .app-only comes in (nothing is since 2026-11-09: see nativeWebOnly).
   - landscape either way up, set in the native projects (Info.plist, and sensorLandscape on Android: app/scripts/
     native-config.mjs), never locked at run time, as a lock pins one side and a phone held the other way stays upside
     down. The status bar (and Android's navigation bar) is hidden through the plugins when present; a match skips the
     web's fullscreen and orientation request (lockLandscape asks nativeOn first).
   - safe areas: the env(safe-area-inset-*) the CSS already uses, under viewport-fit=cover. SystemBars in
     capacitor.config.json keeps Android's right.
   - buzz() through Haptics, a light, medium or heavy tap: WKWebView has no navigator.vibrate.
   - the save (tryline.v1) copied into Preferences after every save, and put back at start when localStorage has none:
     iOS can clear a web view's storage when the phone runs short of space, and Preferences lives in the app's own data.
     Nothing is copied until Preferences has answered, so a slow answer never has a fresh game written over the copy.
     With several players (20 Dec 2026, src/players.js) every key of theirs is copied too: the parked saves (tryline.p.*) and the backup
     first, then tryline.v1, then the index (tryline.players), then any removal, each waiting on the one before, so the copy in Preferences
     is at every moment one a launch can settle (tryline.v1 names its player and is the newest). A key is put back one at a time, only where
     localStorage lacks it or cannot read it, tryline.v1 last. A phone with one player copies its save with exactly the calls it made before;
     where the web view has lost tryline.v1, the start asks Preferences for tryline.players too (one more get), to know whether there were
     several players to put back (nativePlayersSaved). No Swift or
     Android change: PrivacyInfo's UserDefaults reason (CA92.1) and Android's allowBackup false hold as they were.
   - Android's Back drives the game's own: Pause and Resume in play, else the open card's or screen's Back, and on the home
     menu the app goes to the background with the game as it was.
   Every plugin is optional: one missing, or one that fails, leaves the web behaviour in its place. In a browser nativeOn()
   is false and none of this runs, so the web build behaves as before. tools/native.mjs checks it under a stubbed Capacitor.
   ========================================================= */
const nativeApp = { started:false, ready:false, restored:false, queued:false, mirrored:null, wait:2000, hold:true, late:null, lateMore:null, copied:{}, forget:[], chain:null, asking:null, failed:[], asked:[], stuck:false };   // wait: ms the start gives Preferences before going on without it; hold: no copy until it has answered; late: a copy it gave after that (lateMore: the players' keys with it); copied: each other key's text as Preferences holds it; forget: removals queued; chain: the copies under way, one after another; asking: the players whose parked saves the start is still asking Preferences for; failed: the keys whose read at the start failed; asked: every key the start asked for; stuck: it answered, but a read failed, so player actions wait for the next launch
/* True only inside the app: Capacitor's bridge says it is native. A browser has no window.Capacitor, and Capacitor's own
   web runtime answers false. Others ask it as typeof nativeOn === 'function' && nativeOn(). */
function nativeOn() {
  try { return !!(typeof window !== 'undefined' && window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()); }
  catch (e) { return false; }
}
/* A native plugin's methods, which the app's bridge puts on Capacitor.Plugins by name. null on the web, or when the app lacks it. */
function nativePlugin(name) {
  if (!nativeOn()) return null;
  const p = window.Capacitor.Plugins && window.Capacitor.Plugins[name];
  return p && typeof p === 'object' ? p : null;
}
/* A plugin call that never throws: its result, or null when the plugin or the method is missing or the call fails. */
function nativeCall(name, method, options) {
  const p = nativePlugin(name);
  if (!p || typeof p[method] !== 'function') return Promise.resolve(null);
  try { return Promise.resolve(p[method](options)).catch(() => null); } catch (e) { return Promise.resolve(null); }
}
/* A Preferences read at the start. One that fails (rejects or throws) is no answer, never an empty one: its key goes on nativeApp.failed,
   and nativeBoot treats the start as one Preferences has not answered yet, as if it were slow. null with no key there, or no Preferences. */
function nativeAsk(key) {
  const p = nativePlugin('Preferences');
  if (!p || typeof p.get !== 'function') return Promise.resolve(null);
  nativeApp.asked.push(key);
  const no = () => { nativeApp.failed.push(key); return null; };
  try { return Promise.resolve(p.get({ key })).catch(no); } catch (e) { return Promise.resolve(no()); }
}
/* tryline.v1 and the index, where a start asked Preferences for them and went on without its answer (too slow, or a read that failed): kept
   in localStorage (NATIVE_UNREAD) until a start hears the answer, so the next launch asks again rather than trusting the web view's tryline.v1,
   which is then a fresh game made without the answer, or its index, which may lack players only Preferences holds (the review, 21 Dec 2026:
   a web view wiped and every read failing had the next launch copy the fresh game over the player's save). Never written on a phone whose
   start is answered, so its storage is as it was. */
const NATIVE_UNREAD = 'tryline.native.unread';
function nativeUnread() {
  try { const t = localStorage.getItem(NATIVE_UNREAD); const a = t ? JSON.parse(t) : []; return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function nativeUnreadSet(keys) {
  const k = [...new Set(keys.filter(x => x === STORE || (typeof PLAYERS_KEY === 'string' && x === PLAYERS_KEY)))];
  try {
    if (k.length) localStorage.setItem(NATIVE_UNREAD, JSON.stringify(k));
    else if (localStorage.getItem(NATIVE_UNREAD) != null) localStorage.removeItem(NATIVE_UNREAD);
  } catch (e) { /* storage refused: the next launch trusts the web view, as before */ }
}
/* The keys whose failed read holds the start unanswered: every one but the backup, which only Remove reads and which is never copied over
   while the web view lacks it, so a failed read of it never holds a player back (the review, 21 Dec 2026). */
const nativeFailed = () => nativeApp.failed.filter(k => typeof PLAYERS_BAK !== 'string' || k !== PLAYERS_BAK);
/* The players whose parked save Preferences could not read: kept in the index (playersBoot), and their place in it kept (nativePutMore). */
function nativeAskingFailed() {
  const ids = nativeApp.failed.map(k => (typeof PLAYERS_PARKED !== 'undefined' ? PLAYERS_PARKED.exec(k) : null)).filter(Boolean).map(m => m[1]);
  if (!ids.length) return;
  nativeApp.asking = [...new Set([...(nativeApp.asking || []), ...ids])];
}

/* ---------- start ---------- */
/* boot.js starts the game through this. In a browser go() runs at once, exactly as before. In the app the plugins are set
   up first, then the save is put back if the web view lost it, then the game starts, and its save is copied once.
   Preferences that never answers costs nativeApp.wait at most: the game starts fresh, and nothing is copied over Preferences
   until it answers (nativeLate). A read that fails counts as no answer, the same: a player whose save it could not read stays listed,
   and the next launch asks again (for tryline.v1 and the index too: NATIVE_UNREAD). What it did read is put back, on time or late. */
function nativeBoot(go) {
  if (!nativeOn()) { go(); return; }
  nativeStart();
  nativeApp.hold = true;
  let done = false;
  nativeApp.failed = []; nativeApp.asked = []; nativeApp.stuck = false;
  const finish = (saved, extra) => {
    if (done) return;
    done = true;
    if (extra) nativePutMore(extra);                         // several players: their parked saves, the backup and the index first, tryline.v1 last
    if (typeof saved === 'string') {
      try { localStorage.setItem(STORE, saved); nativeApp.restored = true; nativeApp.mirrored = saved; }   // mirrored: the copy is that text already
      catch (e) { nativeApp.late = saved; nativeApp.hold = true; nativeUnreadSet(nativeUnread().concat(STORE)); }   // no room for it here: the game takes it as it opens (goHome), as it takes a late one
      nativeSetupOver();
    }
    nativeApp.ready = true;
    go();
    nativeMirror();
  };
  setTimeout(() => { if (!done) nativeUnreadSet(nativeApp.asked.concat(nativeUnread())); finish(null); }, nativeApp.wait);   // gone on without the answer: asked again at the next launch
  const more = nativePlayersSaved();                         // asked alongside, and never rejects (null; a failed read noted on nativeApp.failed)
  nativeSaved().then(saved => more.then(extra => {
    const fail = nativeFailed();                             // keys Preferences could not read: for those it has not answered (nativeAsk)
    const late = done && typeof saved === 'string' && !fail.includes(STORE);   // a copy that has yet to go back, which may be a match away: until it has, the next launch asks for it again (nativePutBack). An app closed in that match took the fresh game for the save, copied it over Preferences, and the save was gone (the review, 25 Dec 2026)
    nativeUnreadSet(late ? fail.concat(STORE) : fail);       // tryline.v1 or the index unread: the next launch asks again; else nothing left to ask
    nativeApp.stuck = fail.length > 0;                      // nothing asks again this launch: Players are still loading would never come true (playersWaitLine)
    if (!fail.length) nativeApp.asking = null;               // answered: a player still without a save is dropped now (playersBoot), not before
    else nativeAskingFailed();                               // a player whose save could not be read stays listed, in the web view and the copy
    if (done) { if (!fail.includes(STORE)) nativeLate(saved, extra); else nativeLateMore(extra); return; }   // late: what it did read goes back (tryline.v1 and every save it could read); a player it could not stays listed
    if (!fail.includes(STORE)) nativeApp.hold = false;       // tryline.v1's own copy unread: nothing copied over it, as when Preferences is slow
    finish(saved, extra);
  }), () => { nativeApp.hold = false; finish(null); });
}
/* The save is back, so this is no first launch: no setup to open, and none to go on with from the draft it leaves for the page's next load in a union
   picked on it (src/profile.js). Carried on there, it went over the save's own look and age group (the review, 25 Dec 2026). */
function nativeSetupOver() { profileFirst = false; if (typeof playersSession === 'function' && typeof PROFILE_DRAFT === 'string') playersSession(PROFILE_DRAFT, null); }
/* What a late copy waits for, as the page it goes back to may have to load again: a drill; a Skills Duel, which comes home between its two turns; and
   a purchase or a restore being answered, whose answer comes to this page alone. */
const nativeBusy = () => !!practice || (typeof sduel !== 'undefined' && !!sduel) || (typeof storeAsking !== 'undefined' && storeAsking > 0);
/* Preferences answered after the game had started without it. No copy there: copying starts now. A copy: the game started fresh only
   because the phone was slow to answer, so the copy goes back, at once unless a match or anything above is under way, else at the next
   goHome (nativePutBack), and until then nothing is copied over it. */
function nativeLate(saved, extra) {
  if (typeof saved !== 'string') {                          // Preferences holds no tryline.v1 the web view lacks, so the game's save is copied whatever was copied before
    nativeLateMore(extra);
    nativeApp.hold = false; nativeApp.mirrored = null; nativeMirror();
    if (typeof playersSettled === 'function') playersSettled();   // player actions open again: no Players are still loading left up
    return;
  }
  nativeApp.late = saved; nativeApp.lateMore = extra || null;
  nativeLateBack();
}
function nativeLateBack() {
  if (!nativeApp.late || playing()) return;
  if (!nativeBusy()) goHome();
  else if (typeof storeAsking !== 'undefined' && storeAsking > 0) setTimeout(nativeLateBack, 500);   // no goHome follows a purchase: looked at again until it has its answer
}
/* Parked saves, the backup and the index the web view lacked, read late: back at once, as nothing plays them, and on Who's Playing? with
   their names. Also where tryline.v1's own read failed (Codex's review, 21 Dec 2026: those were thrown away, so the other players stayed
   missing for the launch); its copy stays held then, nothing copied over it, and the next launch asks for it again (NATIVE_UNREAD). */
function nativeLateMore(extra) {
  if (!extra) return;
  nativePutMore(extra);
  try { if (typeof playersBoot === 'function') playersBoot(); if (typeof playersRedraw === 'function') playersRedraw(); } catch (e) { /* settled at the next launch */ }
}
/* goHome calls this first: the late copy into storage and into the game. A purchase made meanwhile is kept with it. */
const NATIVE_AGAIN = 'tryline.late';                        // sessionStorage: the page has been loaded again for a late copy
function nativePutBack() {
  const text = nativeApp.late;
  if (!text || nativeBusy()) return false;
  nativeApp.late = null;
  const extra = nativeApp.lateMore; nativeApp.lateMore = null;
  const bought = storeBought.slice();
  nativeSetupOver();
  if (extra) nativePutMore(extra);                           // several players: their keys the web view lacks, then tryline.v1
  let kept = false;                                         // the copy read back from storage: a page loaded again would have it
  try { localStorage.setItem(STORE, text); kept = localStorage.getItem(STORE) === text; } catch (e) { /* storage refused: the game still takes the copy */ }
  nativeApp.restored = true; nativeApp.mirrored = text;
  nativeApp.hold = !kept;                                    // no room for it: what storage holds is the fresh game still, which must not go over the copy, and the next launch asks for that again
  if (kept) nativeUnreadSet(nativeUnread().filter(k => k !== STORE)); else nativeApp.stuck = true;   // stuck: a change of player says to close the game and open it again (playersWaitLine)
  storeBought = [];                                          // a copy with nothing bought has no word of it, and restore leaves what it has no word of: what was bought meanwhile is counted, and saved, below
  restore(JSON.parse(text));                                 // over a fresh game, so nothing of another player's is left
  try { if (typeof playersBoot === 'function') playersBoot(); if (typeof playersSettled === 'function') playersSettled(); } catch (e) { /* settled at the next launch */ }
  /* (25 Dec 2026) The game opened without the copy in the phone's own union, and went on in it until the next launch. In another language the page
     loads again in the copy's, as after a choice on the Union card (langChoose), and what is left here is that start's to do, in its language; in
     the same one the union's own wind and advice are all there is to put back. Once a launch: on a phone whose storage loses what it has taken, each
     load would find no save, and a slow answer load it again. */
  const again = kept && unionOf(settings.union || unionDevice()).lang !== union().lang && typeof playersSession === 'function' && playersSession(NATIVE_AGAIN) !== '1' && playersSession(NATIVE_AGAIN, '1') === '1';
  const more = bought.filter(id => !storeBought.includes(id));
  if (more.length) storeBought.push(...more);
  if (more.length || again) save();                          // again: saved as its next save would have it, with what this short game has and the copy says nothing of (an age group, a job), or the load would lose it
  if (again) {
    if (typeof playersShown !== 'undefined' && playersShown && typeof playersQuiet === 'function') playersQuiet();   // Who's Playing? asked already this launch: not again
    nativeFlush(1500).then(() => langReload());
    return true;
  }
  unionSet(settings.union);
  if (typeof hcLiveLoad === 'function') hcLiveLoad(); if (typeof clubLiveLoad === 'function') clubLiveLoad();        // a Head Coach Test the copy left under way is finished without you now, as at boot (start, src/boot.js): never left open to play again (the review, 21 Dec 2026)
  if (typeof players !== 'undefined' && players && players.list.length > 1 && typeof playersShown !== 'undefined' && !playersShown && typeof playersOpen === 'function') setTimeout(() => { if (!playersShown && !$('s-home').hidden && !playing()) playersOpen('start'); }, 0);   // the picker this launch never showed, now there are players to pick from
  return true;
}
function nativeStart() {
  if (nativeApp.started || !nativeOn()) return;
  nativeApp.started = true;
  nativeWebOnly();
  nativeBars();
  // Coming back from the background, or a keyboard closing after a team name or a link, can bring the bars back.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) nativeBars(); });
  document.addEventListener('focusout', e => { if (e && e.target && e.target.tagName === 'INPUT') setTimeout(nativeBars, 300); });
  const app = nativePlugin('App');
  if (app && typeof app.addListener === 'function') { try { app.addListener('backButton', nativeBack); } catch (e) { /* Back keeps the platform's own */ } }
}
/* A browser's own entries (.web-only) mean nothing in the app: they go, and the app's own (.app-only, hidden in index.html, so a
   browser never shows them) come in. How to Play's Install & Offline and Saving entries were the ones; they went with its prose on
   2026-11-09, when it became a picture of the controls, the same in a browser and the app. The swap stays for the next. */
function nativeWebOnly() {
  for (const el of document.querySelectorAll('.web-only')) el.hidden = true;
  for (const el of document.querySelectorAll('.app-only')) el.hidden = false;
}
function nativeBars() {
  nativeCall('StatusBar', 'hide');
  nativeCall('SystemBars', 'hide');                        // Capacitor's own (8 and later): every bar, Android's navigation bar included; on iOS the home indicator fades
}

/* ---------- the save ---------- */
/* Text that reads as a save: JSON for an object. */
function nativeIsSave(text) {
  if (typeof text !== 'string' || !text) return false;
  try { const s = JSON.parse(text); return !!s && typeof s === 'object' && !Array.isArray(s); } catch (e) { return false; }
}
/* The copy in Preferences, when the web view has lost the save: its text if it reads as a save, else null. A save still in
   localStorage is never replaced; one that does not read as a save (cut short) counts as lost. */
function nativeSaved() {
  let have = null;
  try { have = localStorage.getItem(STORE); } catch (e) { have = null; }
  const again = nativeUnread().includes(STORE);              // the last start went on without Preferences' answer: the web view's save is the fresh game it made
  if (nativeIsSave(have) && !again) { nativeApp.hold = false; return Promise.resolve(null); }   // the web view's own save is the latest: the copy may follow it
  return nativeAsk(STORE).then(r => {
    const text = r && typeof r.value === 'string' ? r.value : '';
    if (!nativeIsSave(text)) return null;                    // none in Preferences: the web view's save stands
    return nativeIsSave(have) ? nativeBoughtKept(text, have) : text;   // the copy goes back over the fresh game, as a late copy does (nativePutBack), a purchase made meanwhile kept
  });
}
/* A save's text with the purchases of another kept: those it lacks added, in the order bought. */
function nativeBoughtKept(text, have) {
  try {
    const s = JSON.parse(text), h = JSON.parse(have);
    const own = s.store && Array.isArray(s.store.owned) ? s.store.owned : [], more = h.store && Array.isArray(h.store.owned) ? h.store.owned.filter(id => !own.includes(id)) : [];
    if (!more.length) return text;
    s.store = Object.assign({}, s.store, { owned:own.concat(more) });
    return JSON.stringify(s);
  } catch (e) { return text; }
}
/* save() calls this: once the save is written, its exact text goes to Preferences. Saves in one turn of the event loop make
   one copy, an unchanged save none, and nothing is copied before Preferences has answered at the start, or that is not a save.
   With several players one pass copies, each set waiting on the one before: every changed parked save and the backup, then tryline.v1,
   then the index, then the removals queued (nativeForget). A copy that fails stops the pass; the next save tries again. */
function nativeMirror() {
  if (!nativeApp.ready || nativeApp.hold || nativeApp.queued) return;
  const prefs = nativePlugin('Preferences');
  if (!prefs || typeof prefs.set !== 'function') return;
  nativeApp.queued = true;
  Promise.resolve().then(() => {
    nativeApp.queued = false;
    let text = null;
    try { text = localStorage.getItem(STORE); } catch (e) { text = null; }
    if (nativeMany()) { nativeChain(prefs, text); return; }
    if (!nativeIsSave(text) || text === nativeApp.mirrored) return;
    try { Promise.resolve(prefs.set({ key:STORE, value:text })).then(() => { nativeApp.mirrored = text; }, () => {}); } catch (e) { /* tried again at the next save */ }
  });
}
/* Several players' keys to copy, or removals queued: the chained pass. A phone with one player never has either. */
const nativeMany = () => !!((typeof players !== 'undefined' && players) || nativeApp.forget.length || Object.keys(nativeApp.copied).length);
function nativeChain(prefs, text) {
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, steps = [];
  const idx = typeof players !== 'undefined' && players ? players : null;
  for (const k of (idx ? idx.list.filter(e => e.id !== idx.on).map(e => playersSaveKey(e.id)) : []).concat(typeof PLAYERS_BAK === 'string' ? [PLAYERS_BAK] : [])) {
    const v = get(k); if (nativeIsSave(v) && v !== nativeApp.copied[k]) steps.push([k, v]);
  }
  if (nativeIsSave(text) && text !== nativeApp.mirrored) steps.push([STORE, text]);
  const list = typeof PLAYERS_KEY === 'string' ? get(PLAYERS_KEY) : null;
  if (list && list !== nativeApp.copied[PLAYERS_KEY] && !nativeApp.failed.includes(PLAYERS_KEY) && typeof playersParse === 'function' && playersParse(list)) steps.push([PLAYERS_KEY, list]);   // the copy's index unread: never written over, as it may list players the web view's lacks
  const gone = nativeApp.forget.splice(0);
  if (!steps.length && !gone.length) return;
  let chain = nativeApp.chain || Promise.resolve();
  for (const [k, v] of steps) chain = chain.then(() => Promise.resolve(prefs.set({ key:k, value:v })).then(() => { if (k === STORE) nativeApp.mirrored = v; else nativeApp.copied[k] = v; }));
  for (const g of gone) chain = chain.then(() => Promise.resolve(typeof prefs.remove === 'function' ? prefs.remove({ key:g.key }) : null).then(() => { delete nativeApp.copied[g.key]; g.done = true; g.res(); }));
  nativeApp.chain = chain.catch(() => { for (const g of gone) if (!g.done) nativeApp.forget.push(g); });   // stopped: what is left goes with the next pass
}
/* A key gone from localStorage, gone from Preferences too, after the keys copied before it. A promise, settled once Preferences has let go
   (at once on the web, or with no Preferences). */
function nativeForget(key) {
  const prefs = nativePlugin('Preferences');
  if (!prefs || typeof prefs.set !== 'function') return Promise.resolve();
  return new Promise(res => { nativeApp.forget.push({ key, res, done:false }); nativeMirror(); });
}
/* Every copy under way finished, or ms gone by: a change of player waits on this before the page loads again. */
function nativeFlush(ms) {
  if (!nativeOn()) return Promise.resolve();
  nativeMirror();
  return new Promise(res => {
    const t = setTimeout(res, ms);
    const end = () => { clearTimeout(t); res(); };
    Promise.resolve().then(() => Promise.resolve()).then(() => nativeApp.chain).then(end, end);   // after the pass nativeMirror queued has made its chain
  });
}
/* Several players' keys in Preferences, asked for only where the web view lacks tryline.v1, or a parked save its index lists: the index,
   then every save it lists and the backup, at once. null where there is nothing of theirs, or anything fails (a failed read noted on
   nativeApp.failed, so the start counts as unanswered, never as an empty answer: 21 Dec 2026). Until it answers, the players
   whose saves it is asking for stay in the index (nativeApp.asking, playersBoot) and player actions wait (playersReady): a start that goes on
   without it (nativeApp.wait) never drops them, so neither the web view's index nor the copy of it loses them, and a launch after the app
   closed asks again (the review, 21 Dec 2026). The game's own saves are copied meanwhile, as ever: nothing waits on an answer that never comes. */
function nativePlayersSaved() {
  try {
    if (typeof PLAYERS_KEY !== 'string' || typeof playersParse !== 'function') return Promise.resolve(null);
    const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const local = playersParse(get(PLAYERS_KEY) || ''), missing = local ? local.list.filter(e => e.id !== local.on && !nativeIsSave(get(playersSaveKey(e.id)))) : [];
    const again = nativeUnread();                             // the last start went on without the answer for tryline.v1 or the index: asked again
    if (nativeIsSave(get(STORE)) && !missing.length && !again.length) return Promise.resolve(null);
    nativeApp.asking = missing.map(e => e.id);
    return nativeAsk(PLAYERS_KEY).then(r => {
      const text = r && typeof r.value === 'string' ? r.value : '', remote = text ? playersParse(text) : null;
      if (!remote && !local) return null;
      const ids = [...new Set([...(remote ? remote.list : []), ...(local ? local.list : [])].map(e => e.id))];
      const keys = ids.map(playersSaveKey).concat(PLAYERS_BAK);
      return Promise.all(keys.map(k => nativeAsk(k).then(x => [k, x && typeof x.value === 'string' ? x.value : null]))).then(pairs => {
        const out = { players:remote ? text : null, keys:{} };
        for (const [k, v] of pairs) if (nativeIsSave(v)) out.keys[k] = v;
        return out;
      });
    }).catch(() => { nativeApp.failed.push(PLAYERS_KEY); return null; });
  } catch (e) { nativeApp.failed.push(PLAYERS_KEY); return Promise.resolve(null); }
}
/* Those keys into the web view: only where it lacks one or cannot read it, never over a key it can read. The parked saves, the backup, the
   index (merged with the web view's own, its players and its active one kept), in that order; tryline.v1 after, by the caller. */
function nativePutMore(extra) {
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { if (nativeIsSave(get(k))) return; try { localStorage.setItem(k, v); } catch (e) { /* storage refused */ } };
  const keys = extra && extra.keys ? extra.keys : {};
  for (const [k, v] of Object.entries(keys)) { nativeApp.copied[k] = v; if (k !== PLAYERS_BAK) put(k, v); }
  if (keys[PLAYERS_BAK]) put(PLAYERS_BAK, keys[PLAYERS_BAK]);
  if (!extra || !extra.players) return;
  nativeApp.copied[PLAYERS_KEY] = extra.players;
  const local = playersParse(get(PLAYERS_KEY) || ''), remote = playersParse(extra.players);
  if (!remote) return;
  if (!local) { try { localStorage.setItem(PLAYERS_KEY, extra.players); } catch (e) { /* storage refused */ } return; }
  let changed = false;                                       // the web view's index, with any player Preferences holds whose save is now here
  for (const e of remote.list) {
    if (local.list.some(x => x.id === e.id) || local.list.length >= PLAYERS_MAX || (!nativeIsSave(get(playersSaveKey(e.id))) && !nativeApp.failed.includes(playersSaveKey(e.id)))) continue;   // a player whose save could not be read keeps his place, asked for again
    local.list.push({ id:e.id, c:local.list.some(x => x.c === e.c) ? playersFree(local.list) : e.c }); local.n = Math.max(local.n, remote.n); changed = true;
  }
  if (changed) { try { localStorage.setItem(PLAYERS_KEY, playersText(local)); } catch (e) { /* storage refused */ } }
}

/* ---------- haptics ---------- */
/* buzz() asks this first. True when the app's haptics took it: a light tap for the duel window and a step (15ms and less),
   a medium one for a catch or a tackle (to 30ms), a heavy one for a Big Hit, the posts or a try. False leaves buzz() to
   navigator.vibrate, as on the web. The phone's own haptics setting still applies. */
function nativeBuzz(ms) {
  const h = nativePlugin('Haptics');
  if (!h || typeof h.impact !== 'function') return false;
  try { Promise.resolve(h.impact({ style:ms <= 15 ? 'LIGHT' : ms <= 30 ? 'MEDIUM' : 'HEAVY' })).catch(() => {}); } catch (e) { /* no tap */ }
  return true;
}

/* ---------- Android's Back ---------- */
/* The App plugin's backButton (iOS has none). In play it is Escape: Pause, then Resume from the pause card. Otherwise it is the
   Back of the top card or screen (navBack: the grown-up check's Cancel, Leave Minis?'s Keep Minis, Back to Menu, a drill card's choice). On the home
   menu the app goes to the background, as the home button would, rather than closing. */
function nativeBack() {
  const gate = $('m-gate'), pz = $('m-pause');
  if (!(gate && !gate.hidden) && playing() && !(practice && (practice.done || practice.ready))) {
    if (!M.paused) { pause(); if (M.paused) return; }
    else if (pz && !pz.hidden) { resume(); return; }
  }
  if (navBack(0)) return;
  const home = $('s-home');
  if (home && !home.hidden && navLayer() === home) nativeCall('App', 'minimizeApp');
}
