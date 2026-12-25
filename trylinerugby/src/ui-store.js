/* =========================================================
   Store screens: the locks, the Unlock card and the Grown-Ups panel (one card, #m-store), the Super Fan badge in My Team's box,
   and the links that leave the game. The rules are in src/store.js.
   - A locked control (Championship and its competitions, Career, Create Team and Edit, Hard, Add Your Team on the home and the team screen, a Legends
     side the Locker has unlocked, a side outside the free tier's in Quick Match) keeps its place and its label, with a small
     lock (.locked), and opens the Unlock card instead. A championship or career under way keeps its note: it is saved, only locked.
   - Every purchase, Restore Purchases, Get the App, Privacy and Support goes through the grown-up check (parentGate, src/kids.js)
     first; Reset Kids Level and Move Up to Easy, switches of the game's own, do not (the owner, 2026-11-14). The card hides while the check is up, as the import card does, so the two never stack.
   - On the web while STORE_WEB_TIER is 'full' (storeLive false) none of it shows and no control changes.
   - A Super Fan of My Team's club gets My Team's box in the club's colours (storeThemeHome) with the Super Fan badge, its shield (or its
     crest where the club has agreed and given one with its written permission) and the trophy's rosette. Without it the box is plain.
   - The Supporters' Wall (storeWallAsk): for a club whose Super Fan unlock this device owns, from the Locker's Super Fan tile and the
     Grown-Ups panel. The grown-up check, then Are you 18 or over? and How Your Name Appears; Continue opens the grown-up's own mail app
     with the request written out (storeWallMail, src/store.js). The game sends nothing and keeps no name.
   ========================================================= */
const STORE_NAMES = { champ:K_('Championship'), career:K_('Career'), coach:K_('Head Coach'), create:K_('Create Team'), hard:K_('Professional and International'), import:K_('Add Your Team'), legends:K_('Legends'), teams:K_('All Teams') };
const STORE_LINE = { full:K_('Career · Championship · International · Create Team · Professional and International Levels · Legends · All Teams'), fan:K_('Full Game · Club Colours · Super Fan Badge') };   // the Full Game's in the store's own order (Career, Championship and International modes)
const storeLineFull = () => (T_(STORE_LINE.full) + (storeImportOn() ? ' · ' + T_(STORE_NAMES.import) : '')).split(' · ').map(x => (x.split(' ').length <= 2 ? x.split(' ').join('\u00a0') : x)).join(' · ');   // a short item kept on one line (All Teams, never All at a line's end)
const STORE_MSG = {
  pending:K_('Waiting for a grown-up to approve it.'),
  failed:K_('The purchase did not go through.'),
  store:K_('Could not reach the store. Try again later.'),
  restored:K_('Purchases restored.'),
  none:K_('No purchases to restore.'),
  same:K_('Purchases are up to date.'),
  kids:K_('Minis level is back to the start.'),
  easy:K_('Difficulty is now Juniors.'),
  season:K_('Your career is saved.'),           // the free first season over (careerOn, src/ui-career.js)
  coach:K_('Your job is saved.'),              // Head Coach's free first Championship over (hcOn, src/ui-coach.js)
  club:K_('Your club is saved.'),              // club mode's six free league games over (clubOpen, src/club.js)
};
let storeAsking = 0;                       // purchases and restores the store has yet to answer, the card still up or gone: a late copy of the save waits for them (nativeBusy, src/native.js)
let storeUi = { mode:'grown', feature:null, then:null, busy:false, msg:'', token:0, back:null };

/* ---------- locks ---------- */
function storeMark(el, f, free = false) {  // a lock on a control while its feature is locked; nothing at all while the store is not live. free: open for now on every tier (a career's first season)
  if (!el || !el.classList) return;
  const lock = storeLive() && !storeHas(f) && !free;
  if (el.classList.contains('locked') === lock) return;
  el.classList.toggle('locked', lock);
  if (lock) el.setAttribute('aria-describedby', 'st-locked');   // read out as Locked (#st-locked)
  else if (typeof el.removeAttribute === 'function') el.removeAttribute('aria-describedby');
}
/* A feature's way in: true goes ahead; locked, the Unlock card opens and then() runs once it is bought. */
function storeGate(f, then) {
  if (storeHas(f)) return true;
  storeOpen({ mode:'unlock', feature:f, then:typeof then === 'function' ? then : null });
  return false;
}
/* The home's part, from renderHome: the locks, the Grown-Ups button, the Super Fan badge, and a saved Hard played as Normal while Hard
   is locked (the save keeps no other trace of it; buying the Full Game and pressing Hard puts it back). */
function storeRender() {
  storeStart();
  const live = storeLive();
  const g = $('b-grown'), set = $('hp-settings');
  g.hidden = !live; set.classList.toggle('grown', live);    // Settings: Sound | Match Help | Grown-Ups in thirds
  const ready = live && kidsReady();                        // a dot on Grown-Ups when Move Up to Easy is waiting there (and on the home's Settings gear: homeSetNote, src/ui-menus.js); touched only when it changes
  if (g.classList.contains('note') !== ready) { g.classList.toggle('note', ready); g.setAttribute('aria-label', ready ? T_('Grown-Ups, a suggestion waiting') : T_('Grown-Ups')); }
  storeMark($('b-champ'), 'champ'); storeMark($('b-career'), 'career', storeSeasonFree()); storeMark($('b-manage'), 'coach', storeCoachFree() || storeClubFree()); storeMark($('b-comps'), 'champ'); storeMark($('b-gcont'), 'champ');   // Manage: Coach a Nation and Coach a Club, open while either is free (a new job, a nation's first Championship, a club's first six league games: src/store.js)
  const seg = [...document.querySelectorAll('.seg[data-key]')].find(g => g.dataset.key === 'diff');
  if (seg) for (const b of [...seg.children].slice(3)) storeMark(b, 'hard');
  if (!storeHas('hard')) {
    if (settings.diff === 2) kidsSegSet(2);
    if (settings.twoDiff.includes(2)) settings.twoDiff = settings.twoDiff.map(v => Math.min(v, 1));
  }
  if (typeof lockerFanAward === 'function') lockerFanAward();   // an unlock owned before the trophies came earns its club's too (src/locker.js); in the app only
  const c = storeFanMine(), t = storeTeamOf(c), b = $('st-fan');   // a Super Fan of My Team's club: the badge over the name in My Team's box, and the box in the club's colours
  if (c && t) {
    const rosette = typeof lockerFanClubs === 'function' && lockerFanClubs().some(x => x.club === c);   // the Super Fan trophy, once it is held (src/locker.js)
    b.innerHTML = storeShield(t, c) + '<span>' + T_('Super Fan') + '</span>' + (rosette ? `<span class="my-ros"><span class="cup-trophy" data-kind="fan" data-metal="${typeof trophyMetal === 'function' ? trophyMetal('fan') : 'gold'}" role="img" aria-label="${T_('Super Fan Trophy')}"></span></span>` : '');   // the rosette in a span of its own: a filter on the trophy itself would be masked away with it
    b.hidden = false;
  } else if (!b.hidden) { b.hidden = true; b.innerHTML = ''; }
  storeThemeHome(c && t ? t : null, c);
}
/* The club whose Super Fan unlock this device owns and whose side is My Team's club (the latest bought, where there are two), or null. A Super Fan
   whose My Team is another club keeps the trophy (the Locker, the Trophy Cabinet's strip) and the box stays plain. */
function storeFanMine() {
  const my = typeof myClubTeam === 'function' ? myClubTeam() : null;
  if (!my || my.custom) return null;
  return storeFanOwned().slice().reverse().find(c => { const t = storeTeamOf(c); return t && t.id === my.id; }) || null;
}

/* ---------- the Super Fan's home: the club's colours ----------
   My Team's box takes the club's colours (styles.css, #s-home.fan): its ground the kit, darkened toward the night only where neither chalk
   nor the night's ink would read on it at 4.5:1, every word on it in whichever of the two reads better (gink), and its edge the trim where
   the trim shows on the dark, the accent where not. The Super Fan tab on the box's top edge is filled with the edge (darkened the same
   way where no ink would read on it), its words in the ink that reads (tink). The rating stars stay the floodlight's yellow where it shows
   on the ground at 3:1, and take gink where not (star); a result's chip whose fill is under 3:1 on the ground is ringed in gink (ringw,
   ringd, ringl), so every mark in the box reads on any kit (WCAG 1.4.11). The shirt sits on a tile of the plain box's panel (styles.css),
   so it reads as it does on the plain box. The accent, a line or a word on the dark, is whichever of the kit and the trim stands out more
   from the panel, lifted toward chalk until it reads at 4.5:1.
   The club's third colour (the owner, 2026-12-17: "black, white with a bit of yellow"): the side's own third (data.js, as kitThirdOf and
   kitEdgeOf read it), else the one FAN_CLUBS gives a club whose shirt carries none (Farnham's crest yellow, its hoops still black and
   white). Where there is one, other than the kit and the trim, it fills the Super Fan tab in the edge's place (darkened the same way where
   no ink would read on it), and writes Last Game over your last game's score where it reads on the ground at 4.5:1 (hi; gink where not).
   No third: the tab and the box exactly as before. The last game's outcome word (Won, Drew, Lost) keeps its colour where that reads on the
   ground at 4.5:1, and takes gink where not (ow, od, ol). */
const STORE_TONE = { chalk:'#f1eee4', night:'#0b130e', panel:'#17271d', flood:'#ffcf3d', silver:'#c3ccd3', alert:'#ff8466' };   // styles.css's --chalk, --night, --panel-hi, --flood, --silver and --alert
const STORE_THEME_KEYS = ['kit', 'trim', 'acc', 'ink', 'edge', 'ground', 'gink', 'tab', 'tink', 'star', 'ringw', 'ringd', 'ringl', 'hi', 'ow', 'od', 'ol'];   // each set on the home as --fan-<key>
const storeLum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255).map(c => (c <= 0.03928 ? c/12.92 : ((c + 0.055)/1.055) ** 2.4)); return 0.2126*v[0] + 0.7152*v[1] + 0.0722*v[2]; };
const storeContrast = (a, b) => { const x = storeLum(a), y = storeLum(b); return (Math.max(x, y) + 0.05)/(Math.min(x, y) + 0.05); };
const storeMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16)*(1 - t) + parseInt(b.slice(i, i + 2), 16)*t).toString(16).padStart(2, '0')).join('');
/* The club's third colour, lower case, or null: the side's own, else its Super Fan club's (FAN_CLUBS), never one that is the kit or the trim */
function storeThird(t, c) {
  const kit = String(t.kit).toLowerCase(), trim = String(t.trim).toLowerCase();
  for (const v of [t.third, c && c.third]) if (typeof v === 'string' && HEX.test(v) && v.toLowerCase() !== kit && v.toLowerCase() !== trim) return v.toLowerCase();
  return null;
}
function storeTheme(t, c) {
  const kit = (HEX.test(t.kit) ? t.kit : '#888888').toLowerCase(), trim = (HEX.test(t.trim) ? t.trim : '#f2efe6').toLowerCase(), third = storeThird(t, c);
  const base = storeContrast(kit, STORE_TONE.panel) >= storeContrast(trim, STORE_TONE.panel) ? kit : trim;
  let acc = base;
  for (let i = 1; i <= 10 && storeContrast(acc, STORE_TONE.panel) < 4.5; i++) acc = storeMix(base, STORE_TONE.chalk, i/10);
  const chalk = storeContrast(kit, STORE_TONE.chalk), ink = chalk >= 4.5 || chalk >= storeContrast(kit, STORE_TONE.night) ? STORE_TONE.chalk : STORE_TONE.night;
  const best = g => Math.max(storeContrast(g, STORE_TONE.chalk), storeContrast(g, STORE_TONE.night));
  let ground = kit;
  for (let i = 1; i <= 10 && best(ground) < 4.5; i++) ground = storeMix(kit, STORE_TONE.night, i/10);
  const inkOn = g => (storeContrast(g, STORE_TONE.chalk) >= storeContrast(g, STORE_TONE.night) ? STORE_TONE.chalk : STORE_TONE.night);
  const gink = inkOn(ground), edge = storeContrast(trim, STORE_TONE.night) >= 3 ? trim : acc;
  let tab = third || edge;
  for (let i = 1; i <= 10 && best(tab) < 4.5; i++) tab = storeMix(third || edge, STORE_TONE.night, i/10);
  const ring = fill => (storeContrast(fill, ground) >= 3 ? 'transparent' : gink), word = x => (storeContrast(x, ground) >= 4.5 ? x : gink);
  return { kit, trim, acc, ink, edge, ground, gink, tab, tink:inkOn(tab), star:storeContrast(STORE_TONE.flood, ground) >= 3 ? STORE_TONE.flood : gink,
    ringw:ring(STORE_TONE.flood), ringd:ring(STORE_TONE.silver), ringl:ring(STORE_TONE.alert), hi:third ? word(third) : gink,
    ow:word(STORE_TONE.flood), od:word(STORE_TONE.silver), ol:word(STORE_TONE.alert) };
}
let storeThemeOn = '';                     // the colours the home has now ('' for none), so it is touched only when they change
function storeThemeHome(t, c) {
  const s = $('s-home'), th = t ? storeTheme(t, c) : null, key = th ? Object.values(th).join() : '';
  if (key === storeThemeOn) return;
  storeThemeOn = key;
  s.classList.toggle('fan', !!th);
  for (const k of STORE_THEME_KEYS) {
    if (th) s.style.setProperty('--fan-' + k, th[k]);
    else if (typeof s.style.removeProperty === 'function') s.style.removeProperty('--fan-' + k);
  }
}
/* The Super Fan's shield: plain, in the kit colours, or the club's crest where FAN_CLUBS has one and the club has agreed (a file of the game's own). */
function storeShield(t, c) {
  const crest = c && c.agreed === true ? storeCrest(c) : null;   // a crest only where the club has agreed and supplied it
  if (crest) return `<img class="fan-shield fan-crest" src="${esc(crest)}" alt="" draggable="false">`;
  const k = HEX.test(t.kit) ? t.kit : '#888888', tr = HEX.test(t.trim) ? t.trim : '#f2efe6';
  return `<svg class="fan-shield" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1.6l9.8 3.5v7.5c0 6.7-4.1 11.3-9.8 13.6C6.3 23.9 2.2 19.3 2.2 12.6V5.1z" fill="${k}" stroke="${tr}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
}
/* The team screen's part, from renderTeams: Create Team, Edit, Add Your Team and a Legends side, each on its card and on the primary while
   it is the side on show (Create Team, Add Your Team, Pick England 2003). */
function storeTeamsRender() {
  const scr = $('s-teams');
  for (const b of scr.querySelectorAll('[data-make="create"], [data-act="edit"]')) storeMark(b, 'create');
  for (const b of scr.querySelectorAll('[data-make="import"]')) storeMark(b, 'import');
  for (const b of scr.querySelectorAll('[data-legend]')) storeMark(b, 'legends');   // unlocked by Gold medals on any tier, played with the Full Game
  for (const b of scr.querySelectorAll('[data-teams]')) storeMark(b, 'teams');   // a side outside the free tier's in Quick Match (storeTeamFree, src/store.js)
  const v = pickView[pick.on], ready = typeof pickReady === 'function' && pickReady(), both = ready ? [pickView[0].team, pickView[1].team] : [];
  const t = ready ? both.find(x => x.legend) || both.find(x => pickPaid(x)) : v && v.team;   // Kick Off: locked while either side is a Legend, or outside the free tier's, and the Full Game is not had
  const f = !t ? null : t.act === 'create' ? 'create' : t.act === 'import' ? 'import' : t.legend ? 'legends' : pickPaid(t) ? 'teams' : null, go = $('t-go');
  if (f) storeMark(go, f);
  else if (go.classList.contains('locked')) { go.classList.remove('locked'); if (typeof go.removeAttribute === 'function') go.removeAttribute('aria-describedby'); }
}
function storeJoinRender() {               // Two Player's Hard, from renderJoin (a saved Hard was played as Normal by storeRender)
  for (const s of [0, 1]) { const b = $('j-diff' + s).children[2]; if (b) storeMark(b, 'hard'); }
}
/* After a purchase or a restore, whatever is showing catches up. granted: something was just added. If it came by itself (an Ask to
   Buy approved while the card is up, not this card's own Buy or Restore, which are busy and finish themselves), the card's
   message is stale: an Unlock card that now has its feature closes and carries on into it, and any other card drops the message. */
function storeRefresh(granted) {
  if (!$('s-home').hidden) renderHome();
  if (!$('s-teams').hidden) renderTeams();
  if (!$('s-join').hidden) renderJoin();
  if (!$('s-career-end').hidden) storeMark($('ce-go'), 'career');   // Continue after the free first season: its lock goes as the unlock arrives
  if ($('m-store').hidden) return;
  if (storeUi.unpriced && storePrices[storeUi.unpriced]) { storeUi.unpriced = null; storeUi.msg = ''; }   // the store answered after all: its out-of-reach message goes
  if (granted && !storeUi.busy) {
    storeUi.msg = '';
    if (storeUi.mode === 'unlock' && storeHas(storeUi.feature)) { storeDone(); return; }
  }
  storeCardRender();
}

/* ---------- the card: Unlock (from a locked control) or Grown-Ups (from the home) ---------- */
function storeOpen(o) {
  const act = typeof document !== 'undefined' ? document.activeElement : null;
  storeUi = { mode:o.mode, feature:o.feature || null, then:o.then || null, busy:false, msg:o.msg || '', backTo:o.backTo || null, token:storeUi.token + 1, back:act || null };
  if (storeNative() && storeOffers(null).some(x => !storePrices[x.id])) storePricesLoad();   // a price the store has not given yet (offline at start)
  $('m-store').hidden = false;
  storeCardRender();
  setFocus(null);
  storeCardFocus();
}
/* The card's Back (and Escape, and a controller's B): the card closes onto the screen it opened from, or, opened from a club (backTo 'Club',
   "Back to Manage"), onto Manage's choice, as it says: a club's lock comes on screens whose only way on is the locked one (the sixth game's
   result has only Next, Skip Ahead's summary only Continue), so closing onto them left a free player nowhere to go (the review of Club 2). */
function storeBack() {
  const club = storeUi.backTo === 'Club';
  storeClose();
  if (club && typeof manageOpen === 'function') manageOpen('club');
}
function storeClose() {
  const back = storeUi.back;
  storeUi = { ...storeUi, then:null, busy:false, token:storeUi.token + 1, back:null };
  $('m-store').hidden = true; setFocus(null);
  if (back && back.focus && !(back.closest && back.closest('[hidden]'))) back.focus();
}
const storeFocusEl = () => { const q = $('st-offers'); return (q.querySelector && q.querySelector('.btn:not([disabled])')) || $('st-back'); };
DEFAULT_FOCUS['m-store'] = storeFocusEl;
function storeCardFocus() {
  if ($('m-store').hidden || lastDev === 'pad') return;    // a controller starts on DEFAULT_FOCUS with its first press
  const el = storeFocusEl(); if (el && el.focus) el.focus();
}
/* The Super Fan's line wraps only between its items on a narrow phone, never inside one (no lone Badge). */
function storeOfferHtml(o, busy) {
  const price = storePrices[o.id] ? ' · ' + esc(storePrices[o.id]) : '', dis = busy ? ' disabled' : '';
  if (o.kind === 'full') return `<button class="btn primary st-buy" data-buy="${o.id}"${dis}>${T_('Full Game')}${price}<small class="hsub">${storeLineFull()}</small></button>`;
  const c = o.club, t = storeTeamOf(c);
  return `<div class="st-fanbuy"><button class="btn st-buy" data-buy="${o.id}"${dis}>${jersey(t)}<span class="st-nm">${T_('Super Fan')} · ${esc(c.name)}${price}<small class="hsub">${T_(STORE_LINE.fan).split(' · ').map(x => x.split(' ').join('\u00a0')).join(' · ')}</small></span></button><p class="st-share">${esc(storeShareLine(c))}</p></div>`;
}
function storeCardRender() {
  const u = storeUi, app = storeNative(), grown = u.mode === 'grown';
  $('st-eyebrow').textContent = grown ? T_('Grown-Ups') : T_('Unlock');
  $('st-title').textContent = grown ? (app ? T_('Purchases') : T_('Full Game')) : T_(STORE_NAMES[u.feature]) || T_('Full Game');
  const have = [];
  if (app && grown) {                      // the panel says what this device has
    const c = storeFanClub();
    if (c) have.push(`<p class="st-own st-fanown">${jersey(storeTeamOf(c))}<span class="st-ownname">${T_('Super Fan')} · ${esc(c.name)}</span><button class="btn st-wall" data-wall="${esc(c.key)}">${T_("Join the Supporters' Wall")}</button></p>`);   // beside the club's name, as on the Locker's tile: a row of its own pushed the panel off a phone with the Kids buttons and a message up
    else if (storeBought.includes(STORE_FULL)) have.push('<p class="st-own"><span>' + T_('Full Game Unlocked') + '</span></p>');
  }
  $('st-have').innerHTML = have.join(''); $('st-have').hidden = !have.length;
  for (const b of $('st-have').querySelectorAll('[data-wall]')) { b.disabled = u.busy; b.addEventListener('click', () => storeWallAsk(b.dataset.wall)); }
  const link = storeAppLink();
  $('st-offers').innerHTML = app ? storeOffers(grown ? null : u.feature).map(o => storeOfferHtml(o, u.busy)).join('')
    : link ? `<button class="btn primary" id="st-app">${T_('Get the App')}<small class="hsub">${storeLineFull()}</small></button>` : '';
  for (const b of $('st-offers').querySelectorAll('[data-buy]')) b.addEventListener('click', () => storeBuyAsk(b.dataset.buy));
  const ga = $('st-offers').querySelector ? $('st-offers').querySelector('#st-app') : null;
  if (ga) ga.addEventListener('click', () => storeLeave(link));
  $('st-msg').textContent = T_(u.msg); $('st-msg').hidden = !u.msg;
  $('st-links').hidden = !grown;
  const kidsReset = grown && settings.kidsR > 0;            // Reset Kids Level: only once the Kids rating has moved (src/kids.js), for a sibling or a fresh start
  const kidsEasy = grown && kidsReady();                    // Move Up to Easy: once the child has outgrown Kids (KIDS_EASY, src/kids.js)
  $('st-reset').hidden = !kidsReset; $('st-links').classList.toggle('three', kidsReset);
  $('st-easy').hidden = !kidsEasy; $('st-links').classList.toggle('four', kidsReset && kidsEasy);   // the two Kids buttons share their row in halves   // Privacy | Support, then Reset Kids Level across the row
  $('st-restore').hidden = !app; $('st-restore').disabled = u.busy;
  $('st-row').classList.toggle('one', !app);
  $('st-back').textContent = u.backTo === 'Career' ? T_('Back to Career') : u.backTo === 'Head Coach' ? T_('Back to {0}', T_('Head Coach')) : u.backTo === 'Club' ? T_('Back to {0}', T_('Manage')) : !$('s-teams').hidden ? T_('Back to Teams') : !$('s-join').hidden ? T_('Back to Players') : typeof profileRun !== 'undefined' && profileRun && !$('s-setup').hidden ? T_('Back to {0}', $('su-title').textContent || T_('Setup'))
    : !$('s-home').hidden && typeof homeStep !== 'undefined' && homeStep === 'settings' && homeTab === 'team' ? T_('Back to Team') : T_('Back to Menu');   // the card closes onto the screen it opened from: the setup's step (Back to Difficulty), Team and Settings' Team tab
  const card = $('m-store').querySelector ? $('m-store').querySelector('.card') : null;
  if (card) { card.classList.toggle('solo', !$('st-offers').innerHTML); if (!$('m-store').hidden) careerFit(card); }   // nothing on offer: one column; a long title steps down to fit (careerFit, ui-career.js)
}

/* ---------- buying, restoring, leaving ---------- */
function storeAsk(go) {                    // the grown-up check over the card: the card hides, and comes back either way
  $('m-store').hidden = true;
  const token = storeUi.token;
  parentGate(() => { if (token !== storeUi.token) return; $('m-store').hidden = false; go(); },
    () => { if (token !== storeUi.token) return; $('m-store').hidden = false; storeCardFocus(); });
}
function storeBuyAsk(id) {
  if (storeUi.busy || !storeIds().includes(id)) return;
  if (storeUnpriced(id)) { storeUi.unpriced = id; storeUi.msg = STORE_MSG.store; storeCardRender(); storeCardFocus(); storePricesLoad(); return; }   // the store never priced it: said now, not after the grown-up check, and asked again
  storeAsk(() => storeBuy(id));
}
async function storeBuy(id) {
  const u = storeUi, token = u.token;
  u.busy = true; u.msg = ''; storeCardRender();
  let r; storeAsking++; try { r = await storeApi().buy(id); } catch (e) { r = null; } finally { storeAsking--; }
  if (r && r.ok) storeGrant([id, ...(Array.isArray(r.ids) ? r.ids : [])].filter(x => x === id || storeIds().includes(x)));   // kept even if the card has gone
  if (token !== storeUi.token) return;     // closed while the store's sheet was up: the purchase stands, nothing more on screen
  u.busy = false;
  if (r && r.ok) { storeDone(); return; }
  u.msg = r && r.why === 'cancelled' ? '' : STORE_MSG[r && r.why] || STORE_MSG.failed;
  storeCardRender(); storeCardFocus();
}
function storeRestoreAsk() { if (!storeUi.busy && storeNative()) storeAsk(storeRestore); }
async function storeRestore() {
  const u = storeUi, token = u.token;
  u.busy = true; u.msg = ''; storeCardRender();
  let r; storeAsking++; try { r = await storeApi().restore(); } catch (e) { r = null; } finally { storeAsking--; }
  const added = !!(r && r.ok) && storeGrant(r.ids);
  if (token !== storeUi.token) return;
  u.busy = false;
  if (added && u.mode === 'unlock' && storeHas(u.feature)) { storeDone(); return; }
  u.msg = r && r.ok ? (added ? STORE_MSG.restored : storeBought.length ? STORE_MSG.same : STORE_MSG.none) : r && r.why === 'cancelled' ? '' : STORE_MSG.store;
  storeCardRender(); storeCardFocus();
}
/* Bought: an Unlock card closes and carries on into what was asked for; the panel stays, showing what is owned. */
function storeDone() {
  const u = storeUi;
  if (u.mode === 'unlock' && storeHas(u.feature)) { const then = u.then; storeClose(); if (then) then(); return; }
  storeCardRender(); storeCardFocus();
}
function storeAppLink() {                  // Get the App: Google Play on Android, the App Store on everything else
  const url = storeAndroid() ? STORE_LINKS.android : STORE_LINKS.ios;   // (an Android browser is on 'full' until Play's is set: storeTier)
  return storeUrlOk(url) ? url : null;
}
function storeLeave(url) { if (typeof url === 'string' && /^https:\/\//.test(url)) storeAsk(() => { storeOpenUrl(url); storeCardFocus(); }); }
/* Outside the game: in the app, Capacitor hands a new window to the system browser (Safari on iOS, an intent on Android) and the
   game stays where it is; on the web, a new tab with no way back into this page. */
function storeOpenUrl(url) {
  try { if (storeNative()) window.open(url, '_blank'); else window.open(url, '_blank', 'noopener,noreferrer'); } catch (e) { /* blocked */ }
}

/* ---------- the Supporters' Wall ----------
   Join the Supporters' Wall, from the Locker's Super Fan tile or the Grown-Ups panel, for a club this device owns the unlock of. The
   grown-up check first (the Grown-Ups card hides under it, as for a purchase), then the card: Are you 18 or over? with Yes, I'm 18 or
   Over | Cancel, then How Your Name Appears with Continue | Cancel. Continue hands the email (storeWallMail) to the grown-up's own mail
   app by the way every link leaves the game (storeOpenUrl), and closes the card. However the card closes, the field is emptied: the
   name is in the email the grown-up sends, and nowhere in the game. */
let storeWallUi = null;                    // while the card is up: { club, step, back, store } (store: the Grown-Ups card it hid)
function storeWallAsk(key) {
  const c = storeFanOwned().find(x => x.key === key);
  if (!c || kidsGate || storeWallUi || storeUi.busy && !$('m-store').hidden) return false;
  const back = typeof document !== 'undefined' ? document.activeElement : null, store = !$('m-store').hidden;
  if (store) $('m-store').hidden = true;
  parentGate(() => storeWallOpen(c, back, store), () => storeWallBack(back, store));
  return true;
}
function storeWallOpen(c, back, store) {
  storeWallUi = { club:c, step:'age', back:back || null, store };
  $('wl-title').textContent = c.name;
  $('wl-input').value = '';
  $('m-wall').hidden = false;              // shown first, so the focus can land in it
  storeWallStep('age');
}
function storeWallStep(step) {
  const u = storeWallUi; if (!u) return;
  u.step = step;
  $('wl-age').hidden = step !== 'age'; $('wl-name').hidden = step !== 'name';
  storeWallCheck();
  setFocus(null);
  if (lastDev === 'pad') return;            // a controller starts on DEFAULT_FOCUS with its first press
  const el = step === 'age' ? $('wl-yes') : fieldMayFocus() ? $('wl-input') : null;   // on a phone or a tablet no keyboard springs up over the card until the field is tapped (src/input-devices.js)
  if (el && el.focus) el.focus();
}
function storeWallCheck() { $('wl-go').disabled = !storeWallMail(storeWallUi && storeWallUi.club, $('wl-input').value); }   // Continue once a name is there
DEFAULT_FOCUS['m-wall'] = () => (storeWallUi && storeWallUi.step === 'name' ? ($('wl-go').disabled ? $('wl-cancel') : $('wl-go')) : $('wl-yes'));
function storeWallGo() {
  const u = storeWallUi; if (!u || u.step !== 'name') return;
  const url = storeWallMail(u.club, $('wl-input').value);
  if (!url) { storeWallCheck(); return; }
  storeWallClose();
  storeOpenUrl(url);
}
function storeWallClose() {
  const u = storeWallUi; if (!u) return;
  storeWallUi = null;
  $('wl-input').value = '';
  $('m-wall').hidden = true;
  storeWallBack(u.back, u.store);
}
function storeWallBack(back, store) {      // the card or the check closed: back to the Grown-Ups card it came from, or the Locker
  setFocus(null);
  if (store) { $('m-store').hidden = false; storeCardRender(); }
  if (back && back.focus && back.isConnected !== false && !(back.closest && back.closest('[hidden]'))) back.focus();
  else if (store) storeCardFocus();
}

$('m-store').hidden = true;                // closed until asked for (the test harness's stand-in elements start open)
$('b-grown').addEventListener('click', () => storeOpen({ mode:'grown' }));
$('st-back').addEventListener('click', storeBack);
$('st-restore').addEventListener('click', storeRestoreAsk);
$('st-privacy').addEventListener('click', () => storeLeave(STORE_LINKS.privacy));
/* Reset Kids Level: the hidden Kids rating back to 0, saved, and said, at once. A switch of the game's own, so no grown-up check (the
   owner, 2026-11-14: kids.js); the check here stands in front of money and the links out alone. */
function storeKidsReset() { if (!(settings.kidsR > 0) || storeUi.busy) return; settings.kidsR = 0; settings.kidsTop = 0; save(); storeUi.msg = STORE_MSG.kids; storeCardRender(); storeRender(); storeCardFocus(); }
$('st-reset').addEventListener('click', storeKidsReset);
/* Move Up to Easy: the Difficulty row moves from Kids to Easy at once, as the row itself does (no grown-up check: the owner, 2026-11-14,
   kids.js); the Kids rating is kept for a sibling. A Mini is asked Leave Minis? first, over the card as the check was (the card hides,
   and comes back either way); Keep Minis moves nothing. */
function storeKidsEasy() {
  if (!kidsReady() || storeUi.busy) return;
  const go = () => { kidsSegSet(1); settings.kidsTop = 0; save(); storeUi.msg = STORE_MSG.easy; storeCardRender(); renderHome(); storeCardFocus(); };
  if (!minisOn()) { go(); return; }
  $('m-store').hidden = true;
  const token = storeUi.token;
  minisAsk(() => { if (token !== storeUi.token) return; $('m-store').hidden = false; go(); },
    () => { if (token !== storeUi.token) return; $('m-store').hidden = false; storeCardFocus(); });
}
$('st-easy').addEventListener('click', storeKidsEasy);
$('st-support').addEventListener('click', () => storeLeave(STORE_LINKS.support));
window.addEventListener('keydown', e => {  // Escape closes the card (the grown-up check, over it, takes Escape first and stops it here)
  if (e.key !== 'Escape' || e.defaultPrevented || kidsGate || $('m-store').hidden) return;
  storeBack(); if (e.preventDefault) e.preventDefault();
});
$('m-wall').hidden = true;                 // closed until asked for (the test harness's stand-in elements start open)
$('wl-yes').addEventListener('click', () => storeWallStep('name'));
$('wl-no').addEventListener('click', storeWallClose);
$('wl-cancel').addEventListener('click', storeWallClose);
$('wl-go').addEventListener('click', storeWallGo);
$('wl-input').addEventListener('input', storeWallCheck);
$('wl-input').addEventListener('keydown', e => { if (e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); storeWallGo(); } });
window.addEventListener('keydown', e => {  // Escape closes the Supporters' Wall card too, the field emptied
  if (e.key !== 'Escape' || e.defaultPrevented || kidsGate || $('m-wall').hidden) return;
  storeWallClose(); if (e.preventDefault) e.preventDefault();
});
