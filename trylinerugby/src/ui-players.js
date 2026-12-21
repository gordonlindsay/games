/* =========================================================
   Who's Playing? and the players' controls (20 Dec 2026; the owner chose "Several players": each player with their own profile on the
   same phone, a Who's Playing? picker at the start, and Add Player running the setup). Storage and every change are src/players.js's;
   this is what a family sees and presses:
   - Who's Playing? (s-players): a card a player, in the order made, each with the player's look in their club's kit (a picture, for a
     child who cannot read yet), their badge (a colour and an initial), their name or Player 2, and their age group or New Player. The one
     playing now is marked Playing Now. An Add Player card while there are fewer than six. At a cold launch with two players or more it
     comes before the home; never after the game's own reloads (a change of player, of union, an update: playersQuiet), for the tools and
     the demo (profileAuto), or with a hot reload's data. Picking the one playing now goes on to the home (or a new player's setup); any
     other changes player.
   - Manage Players, behind the grown-up check (parentGate, kids.js): a Remove under every card but the one playing now, which cannot be
     removed (change player first, so the game under way is never the one taken), and never the last. Remove asks first (m-remove, built
     as Leave Minis? is: Keep, the safe answer, focused; Escape and a controller's Back are Keep).
   - On the home, with two players or more only, the player's badge beside the gear (Switch Player: Sam). On the Team tab, a first row
     with the badge and the name, and Add Player (one player) or Switch Player (two or more).
   ========================================================= */
let playersFrom = null, playersManaging = false;           // where Who's Playing? was opened from ('start', 'home', 'team'), and Manage Players on
const PLAYERS_NEW = K_('New Player##a player just added to the phone, not yet set up');   // its own words: Career's New Player is a new career in some languages
/* boot.js asks this as the game starts, where it asked profileBoot: Who's Playing? first at a cold launch with two players or more, else
   the setup as before (a first launch, or a new player's). The quiet flag is taken whatever is asked, so it is used once. */
function playersStart() {
  const quiet = playersQuietTaken();
  if (!quiet && playersAsk()) playersOpen('start'); else profileBoot();
}
const playersAsk = () => !!(players && players.list.length > 1 && !playersShown && profileAuto());
function playersOpen(from) {
  if (!players && from !== 'team') return;
  playersShown = true; playersFrom = from || 'home'; playersManaging = false;
  $('pl-note').hidden = true;
  playersRender();
  showScreen('s-players'); $('s-players').scrollTop = 0;
  playersFit();
  profileFocus($('s-players'), DEFAULT_FOCUS['s-players']());
}
const playersName = p => p.name || T_('Player {0}', p.num);   // by the id's number, which never changes (playersSaves)
const playersAgeWord = p => (p.fresh ? T_(PLAYERS_NEW) : p.age ? T_((PROFILE_AGES.find(a => a.id === p.age) || {}).name || '') : '');
function playersRender() {
  const list = playersSaves(), grid = $('pl-grid');
  const slot = p => {
    const name = playersName(p), age = playersAgeWord(p), label = [name, age, p.on ? T_('Playing Now') : ''].filter(Boolean).join(', ');
    const rm = playersManaging && !p.on && list.length > 1 ? `<button class="btn pl-rm" data-rm="${p.id}" aria-label="${esc(T_('Remove {0}', name))}">${esc(T_('Remove'))}</button>` : '';
    return `<div class="pl-slot"><button class="btn pl-card" data-id="${p.id}" aria-label="${esc(label)}"${p.on ? ' aria-current="true"' : ''} style="--pc:${PLAYERS_COLOURS[p.c] || PLAYERS_COLOURS[0]}">`
      + `<span class="pl-pic" data-pic="${p.id}" aria-hidden="true"></span>${playerBadge(p.c, p.name, p.num)}<span class="pl-name" translate="no" data-fit="whole">${esc(name)}</span>`
      + `<span class="pl-age">${esc(age)}</span>${p.on ? `<span class="pl-now">${esc(T_('Playing Now'))}</span>` : ''}</button>${rm}</div>`;
  };
  const add = list.length < PLAYERS_MAX && !playersManaging ? `<div class="pl-slot"><button class="btn pl-card pl-add" id="pl-add"><span class="pl-plus" aria-hidden="true">+</span><span class="pl-name" data-fit="whole">${esc(T_('Add Player'))}</span></button></div>` : '';
  grid.innerHTML = list.map(slot).join('') + add;
  if (grid.classList) grid.classList.toggle('pl-managing', playersManaging);
  $('pl-back').hidden = playersFrom === 'start';           // at a launch a card is the way in: nothing to go back to
  $('pl-manage').hidden = list.length < 2;
  $('pl-manage').textContent = playersManaging ? T_('Done') : T_('Manage Players');
  for (const p of list) playersPic(p);
  playersFit();
}
/* Who's Playing? drawn again while it is up (the app's late answer, nativeLate; a removal once it has finished): the keyboard's focus, or a controller's ring, put back on the
   same card or button, as the redraw replaced it (the review, 21 Dec 2026: focus fell to the page, where the arrow keys reach nothing). Focus
   outside the cards, on Back or Manage Players, is left where it is: they are not redrawn. */
function playersRedraw() {
  if ($('s-players').hidden) return;
  const grid = $('pl-grid'), inGrid = el => !!(el && grid.contains && grid.contains(el));
  const act = typeof document !== 'undefined' ? document.activeElement : null;
  const was = inGrid(focusEl) ? focusEl : inGrid(act) ? act : null, d = was && was.dataset ? was.dataset : {};
  const key = !was ? null : d.rm ? `[data-rm="${d.rm}"]` : d.id ? `.pl-card[data-id="${d.id}"]` : was.id ? '#' + was.id : null;
  playersRender();
  if (was) profileFocus($('s-players'), (key && grid.querySelector && grid.querySelector(key)) || DEFAULT_FOCUS['s-players']());
}
/* A name made smaller until it fits whole, never cut and never on two lines (20 Dec 2026, the owner: "Shrink names to fit". Before it a
   name of 10 letters or more was cut with an ellipsis at 568x320, where the pictures give way). The game's own fitter steps it down
   (careerFit, ui-career.js: a name to 12px, the floor it keeps for names). A name still too wide at 12px (twelve wide letters such as
   WWWWWWWWWWWW, or twelve Japanese kana, four cards across 568 or 667) takes a column away, three across and then two, the cards on more
   rows (three at most, and two in Manage Players, where a Remove stands under each card), and is fitted again from its full size.
   The text itself is measured (fitOver, ui-career.js): scrollWidth's whole pixels let a name up to 0.75px too wide through, drawn with
   its ellipsis. Run as the grid is drawn and shown, and again when the room changes (a turn of the phone, the fonts arriving).
   tools/players.mjs measures it at 568x320 and 736x414 in every language, and at every width from 568 to 932. */
function playersFit() {
  const grid = $('pl-grid');
  if (!grid.getClientRects || !grid.getClientRects().length || !grid.querySelectorAll || !grid.style.setProperty) return;   // hidden, or the tools' stand-in page
  const n = grid.children.length, most = playersManaging ? 2 : 3, rows = c => Math.max(2, Math.ceil(n/c));
  for (let cols = 4; ; cols--) {
    grid.style.setProperty('--pl-cols', cols); grid.style.setProperty('--pl-rows', rows(cols));
    careerFit(grid);
    const whole = ![...grid.querySelectorAll('.pl-name')].some(fitOver);   // the text itself, to a hundredth of a pixel (fitOver, ui-career.js)
    if (whole || cols <= 2 || rows(cols - 1) > most) return;
  }
}
const playersRefit = () => { if (!$('s-players').hidden) playersFit(); };
window.addEventListener('resize', playersRefit);
if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(playersRefit, () => {});
/* and each face that comes later (the review, 20 Dec 2026): the typeface is split by alphabet (fonts.css), and a name's Ŵ or Ł sends for
   its Latin Extended part only once the name is drawn, after fonts.ready has said yes; fitted in the fallback face, ŴŴŴŴŴŴŴŴŴŴŴŴ at 844x390
   stayed at 19px with its ellipsis until the phone was turned */
if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', playersRefit);
/* A card's picture: the player's look in their club's kit (the art's standing player), else their club's shirt, else a plain one. */
function playersPic(p) {
  const el = $('pl-grid').querySelector ? $('pl-grid').querySelector(`[data-pic="${p.id}"]`) : null;
  if (!el) return;
  const kit = p.club || (typeof MY_PLAIN !== 'undefined' ? MY_PLAIN : null);
  if (p.look && typeof artReady === 'function' && artReady()) {
    el.innerHTML = '<canvas width="68" height="148"></canvas>';
    if (profileDraw(el.querySelector('canvas'), kit, p.look)) return;
  }
  el.innerHTML = kit ? jersey(kit) : '';
  if (p.look && typeof ART !== 'undefined' && ART.state === 'idle' && typeof artLoad === 'function') artLoad();   // the picture once the art is in (profileArtIn)
}
/* The art came in (profileArtIn): the cards drawn before it, a shirt where a look was waiting, drawn again with the look (the review, 21 Dec
   2026: at a cold launch Who's Playing? comes before the art, and every card kept its shirt until the picker was opened again). */
function playersArtIn() {
  if (!players || $('s-players').hidden) return;
  for (const p of playersSaves()) playersPic(p);
  playersFit();
}
function playersPick(id) {
  if (!players) return;
  if (id === players.on) { playersClose(); return; }
  playersSwitch(id);                                       // the page loads again into that player's game; a refusal says so (playersSay)
}
/* The player playing now picked, or Back: where Who's Playing? was opened from (the home, or the Team tab), and at a launch the home and
   a new player's setup where it is due (profileFirst: src/persistence.js). */
function playersClose() {
  const from = playersFrom;
  playersManaging = false; playersFrom = null;
  goHome(from === 'home' ? $('b-player') : from === 'team' ? $('b-players') : undefined);   // the Team tab's button: goHome opens Team and Settings on it (homeStepOf)
  if (from === 'start') profileBoot();
}
function playersManage(on) {
  playersManaging = !!on;
  playersRender();
  const at = on ? ($('pl-grid').querySelector && $('pl-grid').querySelector('.pl-rm')) || $('pl-manage') : $('pl-manage');
  profileFocus($('s-players'), at);
}
/* A change, or Add Player, that could not go ahead: said where it was asked, the storage as it was (src/players.js). */
playersSay = text => {
  for (const id of ['pl-note', 'ts-pl-note']) { const n = $(id); n.textContent = text; n.hidden = !text; }
};
/* The app's copy has settled (nativeLate, nativePutBack): Players are still loading taken away where it was said, nothing else. */
function playersSettled() {
  for (const id of ['pl-note', 'ts-pl-note']) { const n = $(id); if (n && n.textContent === playersWaitLine()) { n.textContent = ''; n.hidden = true; } }
}
DEFAULT_FOCUS['s-players'] = () => ($('pl-grid').querySelector && ($('pl-grid').querySelector('.pl-card[aria-current="true"]') || $('pl-grid').querySelector('.pl-card'))) || $('pl-manage');
$('pl-grid').addEventListener('click', e => {
  const t = e && e.target && e.target.closest ? e.target.closest('[data-id], [data-rm], #pl-add') : null;
  if (!t) return;
  ac();
  if (t.id === 'pl-add') playersAdd();
  else if (t.dataset.rm) playersRemoveAsk(t.dataset.rm);
  else playersPick(t.dataset.id);
});
$('pl-back').addEventListener('click', playersClose);
$('pl-manage').addEventListener('click', () => { if (playersManaging) playersManage(false); else parentGate(() => playersManage(true)); });
$('s-players').addEventListener('keydown', profileKeys);

/* ---------- Remove {0}?: Keep, the safe answer, focused ---------- */
let playersRmCard = null;                                  // the open card: { id, back, ring, inert }
function playersRemoveAsk(id) {
  const p = playersSaves().find(x => x.id === id);
  if (!p || p.on || !playersManaging) return;
  if (!playersReady()) { playersWait(); return; }            // the card only where Remove could go ahead (playersRemove)
  if (playersRmCard) playersRemoveClose(false);
  const name = playersName(p), pad = lastDev === 'pad', act = document.activeElement || null, ring = pad && focusEl ? focusEl : null;
  const q = T_('Remove {0}?', name), at = langCode === 'ja' ? q.indexOf(name) : -1;
  $('rm-q').innerHTML = at < 0 ? esc(q) : esc(q.slice(0, at + name.length)) + '<wbr>' + esc(q.slice(at + name.length));   // Japanese keeps 削除 whole (styles.css): a long name may go on a line of its own, never a word broken
  $('rm-line').textContent = T_('{0}’s career, Head Coach, championships, cups, Locker and records go from this device. This can’t be undone.', name);
  $('rm-go').textContent = T_('Remove {0}', name);
  $('rm-keep').textContent = T_('Keep {0}', name);
  playersRmCard = { id, back:ring || act, ring:!!ring, inert:[] };
  const m = $('m-remove'), body = document.body;
  if (pad && act && act.blur) act.blur();
  if (body && body.children) for (const el of body.children) if (el !== m && el.id !== 'rotate' && !el.inert) { el.inert = true; playersRmCard.inert.push(el); }
  m.hidden = false;
  confirmArm();                                            // the tap that opened it, read twice, removes nobody
  if (pad) setFocus($('rm-keep'));
  else { setFocus(null); const k = $('rm-keep'); if (k && k.focus) k.focus(); }
}
function playersRemoveClose(go) {
  const g = playersRmCard; if (!g) return;
  playersRmCard = null;
  $('m-remove').hidden = true; setFocus(null);
  for (const el of g.inert) el.inert = false;
  if (go) {
    const done = playersRemove(g.id);
    playersRender();
    if (done && done.then) done.then(playersRedraw, playersRedraw);   // the removal finished: drawn again, the focus kept on the Remove it was given
    profileFocus($('s-players'), ($('pl-grid').querySelector && $('pl-grid').querySelector('.pl-rm')) || $('pl-manage'));
    return;
  }
  const shown = !!g.back && !(g.back.closest && g.back.closest('[hidden]'));
  if (g.ring && shown) setFocus(g.back);
  else if (shown && g.back.focus) g.back.focus();
}
$('rm-go').addEventListener('click', () => { if (playersRmCard && !confirmSoon()) playersRemoveClose(true); });
$('rm-keep').addEventListener('click', () => playersRemoveClose(false));
$('m-remove').hidden = true;                               // closed until asked for (the test harness's stand-in elements start open)
DEFAULT_FOCUS['m-remove'] = () => $('rm-keep');
window.addEventListener('keydown', e => {                  // while the card is open no key reaches the game: Escape is Keep, the arrows go between the two
  if (!playersRmCard) return;
  if (e.stopPropagation) e.stopPropagation();
  const to = { ArrowLeft:'rm-go', ArrowUp:'rm-go', ArrowRight:'rm-keep', ArrowDown:'rm-keep' }[e.key];
  if (e.key === 'Escape') playersRemoveClose(false);
  else if (to) { const b = $(to); if (b && b.focus) b.focus(); if (focusEl) setFocus(b); }
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);

/* Another tab or window of the game changed player, added or removed one (20 Dec 2026, the review): this one loads again at once into the
   game storage holds, and is asked Who's Playing? there, rather than play on as a player who is no longer the one in tryline.v1. Mid-match
   or mid-drill it waits: the first save after is refused and loads the page again (saveWith, src/persistence.js). The browser tells only
   the other pages, never the one that wrote. */
function playersStorage(e) {
  if (!e || (e.key != null && e.key !== PLAYERS_KEY && e.key !== STORE)) return;
  if (playersLeaving || (typeof playing === 'function' && playing()) || (typeof practice !== 'undefined' && practice)) return;
  if (playersStale()) playersGone();
}
window.addEventListener('storage', playersStorage);

/* ---------- the home and the Team tab ---------- */
/* renderHome calls this: the badge beside the gear with two players or more, and the Team tab's row. */
function playersHome() {
  const many = !!(players && players.list.length > 1), e = playersEntry(), num = e ? playersNum(e.id) : 1;   // Player 3 stays Player 3 whoever is removed
  const name = profile.name || null, label = name || T_('Player {0}', num), b = $('b-player');
  b.hidden = !many;
  if (many) { b.innerHTML = playerBadge(e.c, name, num); b.setAttribute('aria-label', T_('Switch Player: {0}', label)); }
  $('ts-pl-badge').innerHTML = playerBadge(e ? e.c : 0, name, num);
  $('ts-pl-name').textContent = label;
  $('b-players').textContent = many ? T_('Switch Player') : T_('Add Player');
}
$('b-player').addEventListener('click', () => { ac(); playersOpen('home'); });
$('b-players').addEventListener('click', () => {           // one player: Add Player straight into the new player's setup; two or more: Who's Playing?
  ac();
  if (players && players.list.length > 1) playersOpen('team'); else playersAdd();
});
