/* =========================================================
   How a page works, behind its ? (the owner, 26 Dec 2026, on "You can put this back until the next game. Can change again in 5 games.": "Remove the subtext here. It can pop
   up as a hint if needed for the overall page otherwise it's clutter. Remove similar elsewhere and have a ? that a user can press if needed. For a first time user it can pop
   up as a hint").

   A page says what is: numbers, names, news, what a choice does, and on a button that cannot be pressed yet why not, in two or three words (phOff). It never says how it
   works. That is here, a page at a time (PAGE_HELP), by the id on the ? in the page's head (data-help):
   - rows: what the ? brings up, on the Key's own card (m-hkey, src/ui-coach.js): a word or two, and a line about it. Three to five of them, and nothing scrolls.
     on: a row (its third part) or a whole page only where it is true: Juniors' money never runs out, a board that only cheers.
   - hint: the one thing to know on a first look, a line or two. It comes up under the ? by itself, once a page on this device (settings.helped), a moment after the page
     does. It asks for nothing: the next press anywhere puts it away and still does what it was for (a press on the hint itself only puts it away), and so do a key, the page
     going and PH.up seconds. Never with Hints off in Settings (settings.coach, which goes with it), in a skill game, or with a card over the page; it waits for the next visit.
   Words about something in particular belong on it: the reason on the button, the sum in its row. Nothing here is needed to use a page.
   ========================================================= */
const PH = { after:650, up:9, wide:284 };              // ms the page has first; seconds a hint is up; px across, at most
const PAGE_HELP = {
  works:{ name:K_('Staff & Ground'), hint:K_('Staff are paid by the season. Facilities are paid for once, then built while you play.'), rows:[
    [K_('Staff##of a club'), K_('Paid every season. After a change they settle in for {0} games. Until your next game you can still change your mind.'), null, () => [CLUBW.settle]],
    [K_('Facilities'), K_('Paid for once, then built while you play. Every step adds to the upkeep.')],
    [K_('Tickets'), K_('Dearer tickets bring in more from fewer people, and the squad likes them less.'), () => clubMoneyBand(clubJob) === 'full'],
    [K_('Reputation'), K_('Build, and win leagues. The better your name, the less new players ask for.')]] },
};

/* ---------- the card ---------- */
const phRows = id => PAGE_HELP[id].rows.filter(r => !r[2] || r[2]()).map(([k, line, , vals]) => `<li><b data-fit="wrap">${T_(k)}</b><span>${T_(line, ...(vals ? vals() : []))}</span></li>`).join('');
/* The ? pressed: from is the button, which has the focus back at Close. */
function phOpen(id, from) {
  phShut(); if (!PAGE_HELP[id]) return false;
  return hcKeyCard(T_(PAGE_HELP[id].name), phRows(id), from, 'ph-rows');
}
document.addEventListener('click', e => { const b = e.target && e.target.closest ? e.target.closest('[data-help]') : null; if (b) phOpen(b.dataset.help, b); });   // the one hold for a page just up is the document's (src/career-life.js), so nothing more is asked of the tap here

/* ---------- the first time ---------- */
let phWait = 0, phTimer = 0;                           // a page just up, its hint still to come; the one that is up
/* A page is up (showScreen, src/ui-match.js), or another view of it. */
function phUp(id) { phShut(); clearTimeout(phWait); phWait = setTimeout(() => phFirst(id), PH.after); }
function phFirst(id) {
  const s = $(id), b = s && !s.hidden && s.querySelector ? s.querySelector('[data-help]') : null, p = b && b.dataset ? b.dataset.help : '', H = PAGE_HELP[p];
  if (!H || !H.hint || (H.on && !H.on()) || !b.getClientRects().length || !settings.coach || practice || settings.helped.includes(p) || [...document.querySelectorAll('.modal')].some(m => !m.hidden)) return;
  settings.helped.push(p); save();
  const h = $('ph-hint'), r = b.getBoundingClientRect(), side = Math.max(8, innerWidth - r.right - 6), wide = Math.min(PH.wide, innerWidth - side - 8);
  h.textContent = T_(H.hint); h.style.width = wide + 'px'; h.style.right = side + 'px'; h.style.top = (r.bottom + 11) + 'px';
  h.style.setProperty('--at', Math.round(innerWidth - side - r.left - r.width/2 - 7) + 'px');   // its point, under the middle of the ?
  h.hidden = false; clearTimeout(phTimer); phTimer = setTimeout(phShut, PH.up*1000);
}
function phShut() { const h = $('ph-hint'); if (!h || h.hidden) return; clearTimeout(phTimer); h.hidden = true; }
document.addEventListener('pointerdown', e => { if (!(e.target && e.target.id === 'ph-hint')) phShut(); }, true);   // before the press does what it is for
$('ph-hint').addEventListener('click', phShut);
document.addEventListener('keydown', phShut, true);
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', phShut);

/* A button that cannot be pressed yet: there all the same, dashed, with what it would do and in a few words why not or when (the owner: a line beside it was clutter). */
const phOff = (name, why) => `<button class="btn ph-off" disabled><span class="mk-go" data-hfit>${name}</span><span class="hsub" data-hfit="10">${why}</span></button>`;
