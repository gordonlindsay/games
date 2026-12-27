/* =========================================================
   The news, the derby's mark and the big game's card on a club's pages (the owner, 26 Dec 2026: "News about other clubs and major transfers and rivalries should be mentioned
   ongoing"; Skip Ahead, "Stop at big games"; built as the pictures he approved, 5 and 6). What the news is, who the rival is and which games are big: src/club-news.js.
   - The line on the Club page (#cb-news, clubNewsLine): the latest piece and how many are not read yet; never that the derby is next, which
     the word beside the next game says already, unless it says how the last ones went. With none it is not there, and the tiles have its room.
   - Tapped, the News card: the season's last thirty, the latest first, in a list that scrolls inside the card. It is the Key's own card (hcKeyCard, src/ui-coach.js), so Close, Escape, a
     controller's B and the focus are as they are there. Opened, all of it is read.
   - Derby, or Rival where the club is not near (.derby), the word on red, beside the round: the next game on the Club page and the team page, and a result, on its own page and in Skip Ahead.
   - The big game's card (#m-big): Skip Ahead's Game by Game has stopped before one (hxOver, src/ui-coach-run.js). Over the Club page, which is what is left once it has gone: which game, who,
     how the two stand and what it settles, with Pick Team, to play, watch or leave to Instant as any game is, and Let It Run, which plays it and goes on. It comes up by itself, so every
     press on it is held as on whatever does (tapSelf, src/career-life.js). Escape, a controller's B and Android's Back put it away and nothing more. One card at a time: an interview comes
     over a result, and this only over the Club page, so never both.
   ========================================================= */
/* ---------- the news ---------- */
const NEWS_HOT = ['derby', 'rival'];                   // the kinds in red: what is between you and them. The word says it as well
const clubNewsWhen = x => (x.round ? T_('Round {0}', x.round) : T_('Summer##when a piece of news came'));
/* The line on the Club page. Its words are sized with the page's (hzFitAll). */
function clubNewsLine(job) {
  const N = clubNews(job), b = $('cb-news'), x = N.list.find(y => ![CLUB_SAID.next, CLUB_SAID.nextOf].includes(y.line)), n = N.fresh ? T_('{0} New##pieces of news not read yet', N.fresh) : '';
  b.hidden = !x; if (!x) return;
  $('cb-say').textContent = x.text; $('cb-new').textContent = n;
  b.setAttribute('aria-label', [T_('News'), x.text, n].filter(Boolean).join('. '));
}
function clubNewsOpen() {
  const N = clubNews(clubJob); if (!N.list.length) return false;
  const rows = N.list.map(x => `<li${NEWS_HOT.includes(x.kind) ? ' class="hot"' : ''}><i>${T_(CLUB_NEWS_KIND[x.kind])}</i><span>${esc(x.text)}</span><em>${esc(clubNewsWhen(x))}</em></li>`).join('');
  clubNewsRead(); clubNewsLine(clubJob);               // read now: the line says so under the card
  return hcKeyCard(T_('News'), rows, $('cb-news'), 'nw');
}
clubTap('cb-news', () => cbAt, clubNewsOpen);

/* ---------- a derby ---------- */
/* Is a game of the club's one: a fixture (f), or a result in the book (its card, hcLast's shape, c). */
const clubDerbyNext = (job, f) => !!(job && f && f.kind === 'club' && clubIsDerby(job, f));
const clubDerbyWas = c => !!(c && c.kind === 'club' && clubJob && c.sides && c.sides[1] && c.sides[1].id === clubRival(clubJob));
/* The word shown or not: Derby, or Rival where they are near nobody's idea of one (clubRivalWord, src/club-news.js). */
const clubDerbyMark = (id, on) => { $(id).hidden = !on; if (on) $(id).textContent = clubRivalWord(clubJob); };

/* ---------- the big game's card ---------- */
let bgAt = -Infinity, bgRun = null;                                      // what Skip Ahead has played since it was pressed, while the card is up: Let It Run carries it on
const clubBigUp = () => !$('m-big').hidden;
/* Skip Ahead has stopped before a big game: the Club page, and the card over it. all: what it has played so far. False where the game is not there any more, or the hub has something else first. */
function clubBigOpen(all) {
  hcHome();
  const B = clubBigGame(clubJob); if (!B || $('s-club').hidden) return false;
  const job = clubJob, played = clubGames(job) > 0, f = clubAhead(job);
  const side = (t, p) => `<li><span class="bg-shirt">${jersey(t)}</span><b data-fit="wrap">${esc(sideName(t))}</b>${played ? `<span class="bg-at">${ordinal(p.place)} · ${esc(TN_(p.pts, '{0} Point', '{0} Points'))}</span>` : ''}</li>`;
  $('bg-eyebrow').textContent = [f.label, B.home ? T_('Home##match') : T_('Away##match')].join(' · ');
  $('bg-title').textContent = B.name; clubDerbyMark('bg-derby', B.derby && B.why !== 'derby');
  $('bg-sides').innerHTML = side(clubSide(job), B.you) + side(B.side, B.them);
  $('bg-stakes').textContent = B.stakes; $('bg-stakes').hidden = !B.stakes;
  bgRun = all; $('m-big').hidden = false; $('s-club').inert = true;
  careerFit($('m-big')); bgAt = performance.now();
  const go = $('bg-go'); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(go); else if (go.focus) go.focus({ preventScroll:true });
  return true;
}
/* Put away: by a choice on it, by Escape and the like, or by any page coming up in its place (showScreen, src/ui-match.js). What had been played, or null. */
function clubBigShut() {
  if (!bgRun) return null;
  const all = bgRun; bgRun = null; if (clubJob && clubBigCalls(clubJob)) { clubBigTold(clubJob); save(); } $('m-big').hidden = true; $('s-club').inert = false; setFocus(null);
  return all;
}
/* The keyboard's Enter, pressed twice on the result's Continue: a browser's own click with no finger in it, which the screens' hold lets by (as an interview's, ivEarly). */
const bgEarly = e => !!e.isTrusted && !e.detail && performance.now() - bgAt < CAREER_PICK_HOLD;
$('bg-go').addEventListener('click', e => { if (!bgEarly(e) && clubBigShut()) clubNextGo(); });
$('bg-run').addEventListener('click', e => { const all = bgEarly(e) ? null : clubBigShut(); if (!all) return; cbRun = all; clubSkipGo('auto'); });
/* Escape, a controller's B and Android's Back (navBack, src/input-devices.js): put away, and the Club page as it is. Held as every press on it is. */
function clubBigBack(late = performance.now() - bgAt >= TAP_SELF) {
  if (!late || !clubBigShut()) return false;
  const b = $('cb-go'); if (typeof lastDev !== 'undefined' && lastDev === 'pad') setFocus(b); else if (b.focus) b.focus({ preventScroll:true });
  return true;
}
$('m-big').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.preventDefault) e.preventDefault(); });   // a key held down is one press
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !bgRun || (typeof navLayer === 'function' && navLayer() !== $('m-big'))) return;
  if (e.preventDefault) e.preventDefault();
  clubBigBack();
});
if (window.addEventListener) window.addEventListener('resize', () => { if (bgRun) careerFit($('m-big')); });
$('m-big').hidden = true;                              // closed until asked for (the tools' stand-in elements start open)
DEFAULT_FOCUS['m-big'] = () => $('bg-go');
