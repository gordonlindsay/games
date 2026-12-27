/* =========================================================
   Skip Ahead plays on a result at a time (s-coach-run; the owner, 26 Dec 2026: "Skipping ahead, I think you should still stop for results,
   moments to get, to be able to see what's going on with the season"; and, once each came up by itself for 2.6 seconds, "Skip ahead still feels very
   fast - I am expecting to have to at least look at each game or result"). Its Game by Game for a club, a nation and both jobs, over the skip's own steps
   (clubSkipRun, src/club.js; hcSkipRun, src/coach.js): each plays a game by Instant, hands over its card and waits. Next Game and Next Test
   are as they were.
   - Each result is in the save before it is seen, and nothing after it is, so the app can be closed on any of them: the game opens again on the
     hub, at the next game. With both jobs a Test week's club game, which plays itself, is played as its turn to be seen comes: closed or
     stopped on that week's Test, the hub plays it and has its result up first (clubWeekFirst, src/ui-club-call.js).
   - Nothing here draws on the game's chance or moves a job, so the season is Instant's, one by one with Pick For Me's seven, to the byte
     (tools/season-run.mjs). A seven of your own plays the first of them, as Skip Ahead has always had it.
   - A result stays until Continue. Nothing takes it away by itself, and a press just as it came up was meant for the one before it (careerTapEarly,
     src/career-life.js), so none is gone before it is seen.
   - Auto is for a coach who would rather watch: each result is then up for HX.auto seconds, and HX.more longer where it matters (hxMatter): into or
     out of the places that go up or down, top of the table, a trophy, a knockout, the transfer window opening, what you told the press come back;
     Continue is there all the same. A finger down on the bar holds the time (hxHeld), as its press is meant for the result it went down on. It is
     off as each run begins, is kept through a dilemma or a Squad Day, and goes off with Pause, the app hidden, the focus lost, the phone turned upright (pause, src/ui-menus.js) and a card come
     up over it: the result then waits, as any other does.
   - Stop Here leaves the page, for the hub, and so do Escape, a controller's B and Android's Back. Nothing is lost by it.
   - It stops where the skip stops (hxOver). A dilemma, the nation's Squad Day and a window's last screen come up themselves, and while the club
     has games left it carries on from the answer, Announce Squad or Continue (cbRun, src/ui-club.js). The halfway transfers and a target missed
     twice running have the summary page, which has the words for them, with a Carry On of its own at the transfers. The season's end, never
     past it, and the Full Game's card end it.
   - What it brings up has no press behind it, so every press on it is held for a moment, Escape too, and one begun before it for good (tapSelf,
     src/career-life.js): a finger tapping at the run answers no dilemma.
   - Its three buttons are the page's own and never drawn again: a tap, the focus and a controller's ring stay where they are as results change.
   What a result shows is gathered by hxView, with nothing drawn in it, and hxMiddle alone draws the middle of the page (the owner has a second
   layout to choose from: one big result, your place, and a strip of W and L, which is hxView's past).
   ========================================================= */
const HX = { auto:5, more:2, least:0.7, lift:300, past:3, rows:6, steps:4, hand:false };   // seconds a result is up with Auto on, and longer where it matters; the least it is once Stop Here is pressed; ms a lifted finger's click is waited for; how many past results and rows of the table; the line's jumps with reduced motion asked for; hand: a tool has the clock (hcRunFrame, hxAll)
let hxRun = null, hxAuto = false, hxAt = -Infinity, hxUp = -Infinity, hxDone = null;   // the run under way; Auto pressed; when its page last came up, and the result on it; what the last one played (the tools')
const hxShown = () => !!hxRun && hxRun.up && !$('s-coach-run').hidden;

/* ---------- the run ---------- */
/* Game by Game pressed, or a dilemma answered on the way. run: the skip, a game at a time. Its first result is up at once. */
function hcRunGo(run) {
  if (!cbRun) hxAuto = false;                          // cbRun: carried on from an answer, so as it was
  hxRun = { run, club:hcClubMode, up:false, stop:false, p:0, t:0, v:null, mid:!!clubJob && clubWindow(clubJob) === 'mid', at:{ club:hxPlace(true), nation:hxPlace(false) }, slots:null };   // stop: Stop Here pressed, the result only just up; p: the share of its time gone; t: the seconds it has been up; mid: the halfway window open already; at: where each side stood; slots: the rows last drawn
  try { return hxStep(); } catch (e) { return hxFail(e); }
}
/* A fault in a step ends the run on the hub, and the game goes on, Continue's as much as Auto's. The frame loop (src/boot.js) asks for its next frame last, so a fault let through to it stopped
   every one after, a match begun later among them (the review of 26 Dec 2026). It is reported all the same, by itself. */
function hxFail(e) {
  const X = hxRun; hxRun = null; cbRun = null; setTimeout(() => { throw e; }, 0);
  if (X && X.club) hcClubMode = true;
  try { hcHome(); } catch (x) { goHome(); }
  return false;
}
/* Where a side stands in its league or its Championship; 0 with nothing played, or no such table. */
function hxPlace(club) {
  if (club) return clubJob && clubGames(clubJob) ? clubPlaceNow(clubJob) : 0;
  return headCoach && headCoach.season && headCoach.season.round ? careerPlace(headCoach.season) : 0;
}
/* On to the next result: played, saved, shown. */
function hxStep() {
  const X = hxRun; if (!X) return false;
  const r = X.run.next(true);
  if (r.done) { hxRun = null; return hxOver(r.value, X); }
  save();
  X.v = hxView(X, r.value); X.p = X.t = 0; X.said = false; X.calm = hwCalm();
  hxDraw();
  if (!X.up) { X.up = true; careerShow('s-coach-run'); hxAt = performance.now(); }
  hxUp = performance.now();
  hxFit();
  return true;
}
/* Its words sized, once it is up. Where a line of news under what matters is one more than the phone has room for (an iPhone X or mini, 375 tall with a bar at its
   foot), it gives way, as it does on every shorter one (styles.css). */
function hxFit() {
  const v = hxRun.v, s = $('s-coach-run'), m = $('hx-matter');
  if ($('hx-world')) $('hx-world').hidden = false;
  s.classList.remove('hx-tight'); careerFit(s);
  for (const n of s.querySelectorAll('.hx-news [data-fit="wrap"]')) if (fitOver(n)) n.style.whiteSpace = 'normal';   // on two lines by its words' own width: a box is measured in whole pixels, and half a pixel too many cut the last letter (GitHub's browser, 26 Dec 2026)
  for (const t of s.querySelectorAll('.hx-told')) t.parentNode.classList.toggle('long', careerLines(t) > 1);   // what you told the press on two lines: the place, or the news, under it gives way (styles.css)
  hxSay($('hx-where'), v.where); hxSay(m, v.matter); if (m) m.classList.toggle('bad', v.bad.includes(m.textContent));
  hxWords();
  const over = () => s.scrollHeight > s.clientHeight + 1, w = $('hx-world');
  if (w && over()) w.hidden = true;                    // the league's news: only where there is room for it
  if (over()) s.classList.add('hx-tight');
}
/* Something said the longest way that fits its place (ways: the longest first): a small phone has no room for the ground's size, or a long name and Home. */
function hxSay(e, ways) {
  if (e) for (const t of ways) { if (e.textContent !== t) e.textContent = t; careerFit(e.parentNode || e); if (!fitOver(e)) return; }
}
const hxNeed = X => HX.auto + (X.v.more ? HX.more : 0);
/* A finger down on the bar, or just lifted from it with its click still to come: what it presses is meant for the result it went down on, so the next one waits
   (the review of 26 Dec 2026: Stop Here, pressed as the line filled, played one more game and took it away in a tenth of a second). */
let hxPress = null;                                    // when the press that began on the bar went down (careerDownAt, src/career-life.js)
const hxHeld = () => hxPress === careerDownAt && careerOwn && (careerUpAt === Infinity || performance.now() - careerUpAt < HX.lift);
$('hx-foot').addEventListener('pointerdown', () => { hxPress = careerDownAt; });
/* Once a frame (boot.js frame, while the page shows): the time a result has had and, with Auto on, the share of what it gets. */
function hcRunFrame(dt) { try { hxFrame(dt); } catch (e) { hxFail(e); } }
function hxFrame(dt) {
  const X = hxRun; if (!hxShown()) return;
  if (!X.said) { X.said = true; $('hx-live').textContent = X.v.say; }   // once a result, and a frame after the page itself came up: a screen reader says what changes on a page that is already there
  X.t += dt;
  if (X.stop) { if (X.t >= HX.least) hxLeave(); return; }
  if (!hxAuto || hxHeld()) return;                     // it waits for Continue
  if ([...document.querySelectorAll('.modal')].some(m => m.hidden === false)) { hxSet(false); return; }   // a card over it: it waits
  X.p += dt/hxNeed(X);
  if (X.p >= 1) hxStep(); else hxLine();
}
/* All of it at once, to wherever it stops: the tools', by the page's own steps. What was played (clubSkip's summary, with what came before a dilemma). */
function hxAll() { for (let g = 0; g < 400 && hxRun; g++) hxStep(); return hxDone; }
/* It has stopped by itself: what for, on its own screen. */
function hxOver(out, X) {
  if (X.club) hcClubMode = true;                       // the job in use is the club's (hcJob), as Automatic began
  if (!out) { cbRun = null; hcHome(); return false; }
  const all = hxDone = X.club ? clubSkipAdd(cbRun, out) : out, at = out.stop ? out.stop.id : '';
  cbRun = ['ask', 'squad', 'world'].includes(at) ? all : null;   // these two carry it on once answered, and so does the big game's Let It Run (bgRun, src/ui-club-news.js)
  if (at === 'ask') { if (!clubAskOpen()) hcHome(); }
  else if (at === 'big') clubBigOpen(all);
  else if (cbRun) manageTeam();                        // Squad Day itself
  else if (!at || at === 'locked') hxHome(all);        // the season's end, a window's, the Full Game's card: whatever the hub shows first
  else { hkSkipped = all; hkSkipAt = performance.now(); hcSkippedShow(); }
  if (at !== 'ask' && all.trophies.length) hxCame(X, 'applause', 1); else hxCame(X, 'message');
  return true;
}
/* The hub, or what it has first: a nation's window's last screen, from which Continue carries Automatic on while the club has games left (hcOn, src/ui-coach.js). */
function hxHome(all, advanced) { hcHome(advanced); if (all && clubLinked() && clubJob.stage === 'tests' && !$('s-coach-end').hidden) cbRun = all; }
/* A screen the run has brought up, with its sound: every press on it, and on a card over it, held for a moment. With no result shown first, Automatic's own tap brought it. */
function hxCame(X, sound, take) { menuSound(sound, take); if (X.up) hxSelf(); }
const hxSelf = near => { for (const el of document.querySelectorAll('.screen, .modal')) if (!el.hidden) tapSelf(el, near); };

/* ---------- its three buttons ---------- */
/* Stop Here: the hub, at the next game. Nothing asks first, as nothing is lost. A result only just up was not the one it was pressed for, so it stays long enough to read. */
function hxStop() { const X = hxRun; if (X.t < HX.least) { X.stop = true; hxWords(); } else hxLeave(true); }
/* pressed: the hub comes up under the finger, where its Back arrow is, so a slow second tap there is held as well; a press anywhere else counts at once. */
function hxLeave(pressed) {
  const X = hxRun; hxRun = null; X.run.next(false); cbRun = null;
  if (X.club) hcClubMode = true;
  hcHome(); hxSelf(pressed);
}
/* Auto on or off, the result up having its whole time from here. */
function hxSet(on) { if (!hxShown() || hxAuto === on) return; hxAuto = on; hxRun.p = 0; hxWords(); hxLine(); }
/* The game's pause (src/ui-menus.js): the app hidden or left, the focus lost, the phone turned upright. True while this is the page, which then has nothing else to stop. */
function hcRunHold() { if (!hxShown()) return false; hxSet(false); return true; }
const hxTap = (id, f, at = () => hxAt) => $(id).addEventListener('click', e => { if (hxRun && !hxRun.stop && !careerTapEarly(e, at())) f(); });
hxTap('hx-stop', hxStop);
hxTap('hx-auto', () => { hxSet(!hxAuto); tapHold($('hx-auto')); });   // tapHold: it says something else now, so the second of a quick double tap does not take the first back
hxTap('hx-go', () => { try { hxStep(); } catch (e) { hxFail(e); } }, () => hxUp);                    // Continue, held as each result comes up: a quick double tap, or a finger a moment behind Auto, would take one away unseen
$('s-coach-run').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); });   // a key held down is one press, or it would run through a season
HC_BACK_SCREENS.push('s-coach-run');                   // Escape is its Stop Here (src/ui-club.js)
DEFAULT_FOCUS['s-coach-run'] = () => $('hx-go');
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (hxShown()) hxFit(); });

/* ---------- what a result shows ---------- */
/* c: its card (hcLast's shape), the game in the book. Everything the page says of it, in plain parts: { res (w, d, l), word, eyebrow, title, where, sides:[{ side, pts, lo }],
   told (what you told the press, come back with it: src/coach-interview.js), fell (that it went wrong), matter, bad (those of matter that are bad news), news, past (your results
   before it, the latest first: { res, lbl, side, us, them }), T (the panel beside it: hxLeague, hxWindow), moved, next, say, more }. where, matter and next are each the ways to say it, the longest first (hxSay); matter: none where nothing does. */
function hxView(X, c) {
  const club = c.kind === 'club', hc = club ? clubJob : headCoach, key = club ? 'club' : 'nation', won = c.us > c.them, lost = c.us < c.them;
  const T = club ? hxLeague(hc, c) : hxWindow(hc, c), was = X.at[key], moved = was && T.place ? was - T.place : 0, word = hcResultSay(c);
  const day = c.day && clubMoneyBand(hc) === 'full' ? c.day : null, tickets = day && T_('Tickets') + ' ' + clubMoneySigned(day.gate), crowd = day && T_('Home Crowd {0}', langNum(day.crowd)), turned = day && day.turned ? clubTurnedSay(day.turned) : '', at = c.home ? T_('Home##match') : T_('Away##match');
  const place = club ? hxMatter(hc, T, was) : hxNatMatter(hc, T, was), mid = club && clubWindow(hc) === 'mid', opens = mid && clubMidCalls(hc), red = mid && !X.mid && !opens && clubMarketWhy(hc) === 'red';   // red: it opens, and there is nothing to be done in it, so Automatic goes on, and says why
  const window1 = opens ? [T_('The transfer window is open')] : red ? [T_('The transfer window is open, but the club is in the red'), T_('The club is in the red: no transfers')] : [];
  const matter = [...(place ? [[place.say, ...window1.slice(-1)].join(' · ')] : []), ...window1], bad = matter.filter((t, i) => (i || !place ? red : place.bad));   // with room for one, the window: the table shows the other
  const news = [...(c.news || []), c.pom].filter(Boolean).map(l => pressSay(l))[0] || '', [me, opp] = c.sides, told = c.said ? c.said.text : '';
  const next = hxNext(X, opens), side = (t, pts, lo) => ({ side:t, pts, lo }), upDown = moved > 0 ? T_('Up {0}', moved) : moved < 0 ? T_('Down {0}', -moved) : '';
  X.at[key] = T.place; if (club) X.mid = mid;
  return { res:c.res > 0 ? 'w' : c.res < 0 ? 'l' : 'd', word, eyebrow:club ? clubLeague(hc) + ' · ' + T_('Season {0}', hc.year) : hcEyebrow(hc), title:c.label,
    where:!day ? [at] : [[at, T_('Crowd {0} of {1}##who came, and what the ground holds', langNum(day.crowd), langNum(day.holds)), turned, tickets].filter(Boolean).join(' · '), ...(turned ? [crowd + ' · ' + turned, turned] : []), crowd + ' · ' + tickets, crowd, at],   // turned: who a full ground had no room for, as the result's own card says (clubDaySay)
    sides:[side(me, c.us, lost), side(opp, c.them, won)], told, fell:!!told && !c.said.good, matter, bad, news, world:club ? clubNewsTop(hc) : null, derby:clubDerbyWas(c), past:T.past, T, moved, next, more:!!told || !!matter.length || !!T.ko,
    say:[c.label, word, `${sideName(me)} ${c.us}, ${sideName(opp)} ${c.them}`, T.head || (T.place ? ordinal(T.place) + (upDown ? ', ' + upDown : '') : ''), told.replace(/\.$/, ''), matter[0]].filter(Boolean).join('. ') + '.' };
}
/* The rows of a table to show: HX.rows of them round yours, two over it where there are. */
const hxRows = all => { const at = clamp(all.findIndex(r => r.me) - 2, 0, Math.max(0, all.length - HX.rows)); return all.map((r, k) => ({ ...r, n:k + 1 })).slice(at, at + HX.rows); };
const hxPast = (lbl, side, us, them, res = us - them) => ({ lbl, side, us, them, res:res > 0 ? 'w' : res < 0 ? 'l' : 'd' });
/* A club's league as of its game (c), the last in the book: { key, place, size, rows:[{ id, n, side, pts, me }], up, down (how many places would move you at either end:
   clubMoves, src/club.js), past }. */
function hxLeague(job, c) {
  const i = clubYour(job), fx = clubFixtures(job, i), mine = r => fx[r].findIndex(p => p.includes(job.id)), all = clubTable(job, i, clubLastRound(job)), past = [];   // the table the hub has
  for (let r = c.round - 1; r >= 0; r--) {
    const f = mine(r), g = f < 0 || !job.mine[r] ? null : clubResult(job, i, r, f, fx); if (!g) continue;
    const home = g.h === job.id; past.push(hxPast(T_('Round {0}', r + 1), clubTeam(job, home ? g.a : g.h), home ? g.hs : g.as, home ? g.as : g.hs));
  }
  return { key:'club' + job.year, place:all.findIndex(r => r.id === job.id) + 1, size:all.length, ...clubMoves(job, i), past,
    rows:hxRows(all.map(r => ({ id:r.id, pts:r.Pts, me:r.id === job.id }))).map(r => ({ ...r, side:clubTeam(job, r.id) })) };
}
/* A nation's window as of its Test (c): the Championship's table; the Summer Tests as they stand (ties) under the target; or what the World Cup match meant (head, good), over the pool's
   table or, in the knockouts (ko), that round's results. */
function hxWindow(hc, c) {
  const W = hc.season || hc.tests || hc.cup, T = W.teams, at = c.round, mine = (rd, u) => rd.find(m => m.h === u || m.a === u);
  const tie = (m, u, lbl) => { const home = m.h === u; return hxPast(lbl, T[home ? m.a : m.h], home ? m.hs : m.as, home ? m.as : m.hs, m.w == null ? undefined : m.w === u ? 1 : -1); };
  if (hc.season) {
    const all = standings(W).map(r => ({ id:T[r.i].id, side:T[r.i], pts:r.Pts, me:r.i === W.user })), past = W.results.slice(0, at).map((rd, k) => tie(mine(rd, W.user), W.user, T_('Round {0}', k + 1))).reverse();
    return { key:'nation' + hc.year, place:all.findIndex(r => r.me) + 1, size:all.length, up:0, down:0, past, rows:hxRows(all) };
  }
  if (hc.tests) return { key:'summer' + hc.year, place:0, past:[], rows:[], head:hc.target ? T_('Target') + ': ' + hcTargetText(hc.target) : '',
    ties:W.fixtures.map(([h, a], k) => { const r = W.results[k], lbl = homeStage('Test ' + (k + 1) + ' of ' + W.fixtures.length); return { ...(r ? tie(r, 0, lbl) : { lbl, side:T[h ? h : a] }), now:k === at }; }) };
  const u = careerCupUser(W), v = cupVerdict(W, at), o = at > 2 && !v.good ? hcOutcome(hc) : null, past = W.results.slice(0, at).map((rd, k) => (mine(rd, u) ? tie(mine(rd, u), u, cupSay(cupStage(W, k))) : null)).filter(Boolean).reverse(), base = { key:'world' + hc.year, place:0, past, head:v.text + (o && o.finish ? ' · ' + T_(o.finish) : ''), good:v.good };   // out in a knockout: how far that was (Quarter-Finalists)
  if (at < 3) return { ...base, ko:W.results.length > 2, rows:cupPoolRows(W, W.pools.findIndex(p => p.includes(u))).map((r, k) => ({ id:T[r.i].id, n:k + 1, side:T[r.i], pts:r.Pts, me:r.i === u })) };
  return { ...base, ko:true, rows:[], ties:W.results[at].map(m => ({ two:[T[m.h], T[m.a]], us:m.hs, them:m.as, now:m.h === u || m.a === u })) };
}
/* What a club's result has changed, where it matters: { say, bad (bad news) }, or null. was: the place before it (0: none). With a board that only cheers (Kids), only
   what is good. In the lowest league the last two places go nowhere (clubMoves), but the board minds them, so they are said by where they are. */
function hxMatter(job, T, was) {
  const now = T.place, last = T.size - CLUB.down, good = say => ({ say, bad:false }), bad = say => (clubKindBoard(job) ? null : { say, bad:true });   // last: the last place clear of them
  if (job.stage === 'done') { const o = clubOutcome(job); return o.champion ? good(T_('Champions')) : o.up ? good(T_('Promoted')) : o.down ? bad(T_('Relegated')) : null; }
  if (!was || now === was) return null;
  if (now === 1) return good(T_('Top of the table'));
  if (now <= T.up && was > T.up) return good(T_('Into the promotion places'));
  if (now <= last && was > last) return good(T.down ? T_('Out of the relegation places') : T_('Out of the bottom two'));
  if (now > last && was <= last) return bad(T.down ? T_('Into the relegation places') : T_('Into the bottom two'));
  return now > T.up && was <= T.up ? bad(T_('Out of the promotion places')) : null;
}
/* A nation's: the trophy its window has won, or the top of the Championship's table (a World Cup's says it over the pool: head). */
function hxNatMatter(hc, T, was) {
  const good = say => (say ? { say, bad:false } : null);
  if (hc.stage === 'done' && !hc.cup) { const o = hcOutcome(hc); return good(o.won ? hcResultWord(hc, o) : o.triple ? T_('Triple Crown') : ''); }
  return good(hc.season && was && was !== 1 && T.place === 1 ? T_('Top of the table') : '');
}
/* What comes next, as the hub says it (clubNextUp, clubOffSay, src/ui-club.js), each way there is room for, the longest first: with the round an odd league leaves you
   out of before it, or Round 7 was followed by Round 9 without a word, and with where it is played. The last way is the bare words. */
function hxNext(X, opens) {
  const job = clubJob, hc = headCoach, both = X.club && clubNationDue(), end = () => T_('End of the {0}##a nation’s window', T_(HC_WINDOWS[hc.win] || HC_WINDOWS.champ)), next = t => T_('Next: {0}', t);
  const N = X.club ? clubNextUp(job) : hc.stage === 'squad' ? { say:T_('Squad Day') } : hcAhead(hc) ? { say:hcFix(hc), f:hcAhead(hc) } : null, off = X.club && !both ? clubOffSay(job) : '';
  const say = opens ? T_('Transfers') : (both || !X.club) && hc.stage === 'done' ? end() : N ? N.say : T_('Season’s End##what Automatic stops for'), at = !opens && N && N.f ? hkGround(N.f) : '';
  const all = [...(at ? [next(say + ' · ' + at)] : []), next(say)], round = off && at ? next(T_('Round {0}', N.f.round + 1)) : '';   // round: the smallest phone has no room for the other side's name as well
  return [...(off ? [...all, ...(round ? [round] : [])].map(t => off + ' · ' + t) : []), ...all, say];
}

/* ---------- drawn ---------- */
function hxDraw() {
  const X = hxRun, v = X.v;
  $('hx-eyebrow').textContent = v.eyebrow; $('hx-title').textContent = v.title; clubDerbyMark('hx-derby', v.derby);
  $('hx-main').innerHTML = hxMiddle(v, X.slots && X.slots.key === v.T.key ? X.slots.at : null);
  X.slots = { key:v.T.key, at:new Map(v.T.rows.map((r, k) => [r.id, k])) };
  hxLine();
}
/* The words on the bar. The buttons themselves are never drawn again. */
function hxWords() {
  const X = hxRun, put = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
  put('hx-auto', hxAuto ? T_('Pause') : T_('Auto##results that go on by themselves'));
  $('hx-foot').classList.toggle('auto', hxAuto);       // the line, only while it fills
  hxSay($('hx-next'), X.stop ? [T_('Stopping')] : X.v.next);
}
function hxLine() { const X = hxRun; $('hx-fill').style.transform = `scaleX(${(X.calm ? Math.floor(X.p*HX.steps)/HX.steps : X.p).toFixed(4)})`; }
/* The middle of the page, all of it, from hxView's parts: the result with your last few under it, and beside them the table round your place. was: the slot each row had on the last
   result, which it slides from (null: a new table). */
function hxMiddle(v, was) {
  const W = { w:[T_('W##won'), T_('Won')], d:[T_('D##drawn'), T_('Drawn')], l:[T_('L##lost'), T_('Lost')] }, T = v.T, tile = r => `<i class="hx-k ${r}" role="img" aria-label="${W[r][1]}">${W[r][0]}</i>`;
  const name = t => esc(listName(t)), chip = t => `<span class="hx-chip" style="--k:${HEX.test(t.kit) ? t.kit : '#888888'}"></span>`, score = (a, b) => `<b class="sc">${a} – ${b}</b>`;
  const card = `<div class="hx-card ${v.res}"><p class="hx-won"><b>${v.word}</b><span id="hx-where" data-fit>${esc(v.where[0])}</span></p>${v.sides.map(s => `<div class="hx-side${s.lo ? ' lo' : ''}">${jersey(s.side)}<span class="nm" data-fit="whole">${name(s.side)}</span><b>${s.pts}</b></div>`).join('')}
    <div class="hx-news">${v.told ? `<p class="hx-matter hx-told${v.fell ? ' bad' : ''}" data-fit="wrap">${esc(v.told)}</p>` : ''}${v.matter.length ? `<p class="hx-matter${v.bad.includes(v.matter[0]) ? ' bad' : ''}" id="hx-matter" data-fit>${esc(v.matter[0])}</p>` : ''}${v.news && !(v.told && v.matter.length) ? `<p data-fit="wrap">${esc(v.news)}</p>` : ''}${v.world ? `<p class="hx-world" id="hx-world" data-fit="wrap"><i class="nw-k${NEWS_HOT.includes(v.world.kind) ? ' hot' : ''}">${T_(CLUB_NEWS_KIND[v.world.kind])}</i> ${esc(v.world.text)}</p>` : ''}</div></div>`;
  const past = v.past.slice(0, HX.past).map(r => `<li>${tile(r.res)}<span class="lb">${esc(r.lbl)}</span><span class="nm" data-fit="whole">${name(r.side)}</span>${score(r.us, r.them)}</li>`).join('');
  const row = (r, k) => { const from = was ? was.get(r.id) : k; return `<li class="${r.me ? 'me' : ''}${from == null ? ' new' : ''}" style="--d:${from == null ? 0 : from - k}"><b class="rk">${r.n}</b>${chip(r.side)}<span class="nm"><span data-fit="whole">${name(r.side)}</span>${r.me ? hkDelta(v.moved) : ''}</span><b class="pts">${r.pts}</b></li>`; };
  const tie = r => `<li class="${r.now ? 'me' : ''}">${r.two ? `<span class="nm h" data-fit="whole">${name(r.two[0])}</span>${score(r.us, r.them)}<span class="nm" data-fit="whole">${name(r.two[1])}</span>` : `${r.res ? tile(r.res) : '<i class="hx-k"></i>'}<span class="lb">${esc(r.lbl)}</span><span class="nm" data-fit="whole">${name(r.side)}</span>${r.res ? score(r.us, r.them) : '<b class="sc">–</b>'}`}</li>`;
  const from = T.rows.length ? T.rows[0].n - 1 : 0, line = (n, cls) => (n > from && n < from + T.rows.length ? `<i class="hx-cut ${cls}" style="--at:${(n - from)/T.rows.length}"></i>` : '');   // where the places that go up end, and those that go down begin: none in the lowest league, which nobody of yours leaves by the bottom
  const panel = `${T.head ? `<p class="hx-head${T.good === true ? ' good' : T.good === false ? ' bad' : ''}" data-fit>${esc(T.head)}</p>` : ''}${T.ties ? `<ol class="hx-ties${T.ties[0].two ? ' two' : ''}" style="--n:${T.ties.length}">${T.ties.map(tie).join('')}</ol>` : `<div class="hx-tbl"><ol style="--n:${T.rows.length}">${T.rows.map(row).join('')}</ol>${T.up ? line(T.up, 'up') : ''}${T.down ? line(T.size - T.down, 'down') : ''}</div>`}`;
  return `<div class="hx-left">${card}${past ? `<ol class="hx-past">${past}</ol>` : ''}</div><div class="hx-side2${T.head ? ' headed' : ''}">${panel}</div>`;
}
