/* =========================================================
   A club's dilemmas (the owner, 24 Dec 2026: "Build all eight"; 26 Dec 2026: 24 of them, and promises; docs/head-coach/Club mode plan.md, "Club
   dilemmas"): before some league games a question comes up on its own screen (src/ui-club-ask.js), two or three answers, what each does shown first.

   The rules, all of them here (the numbers are in CLUBQ):
   - Six a season for adults and Juniors, three where nothing is booked (Kids and Minis): there no money, and both answers do good. The rounds
     and the order of the cards follow from the club's seed and the year (a hash, never rnd()), so a reload shows the same one. Never before
     the first game, never two rounds running, no card twice a season, and last season's come after the rest.
   - Up to CLUBQ.more (3) more a season that you brought on yourself (cards with `after`): a promise broken, the armband moved, a bid turned down, a
     player who Wants Out and tells the paper. Each waits in job.ask.wait for a round with none on either side of it (a broken promise can
     take a planned one), and is gone with the season.
   - A card comes up only when it makes sense: a broken bus before an away game, a bog before a home one, a rest for a star due one, a price
     only where the club has the money. With none that does, the round has no question. Cards about how things stand (`soon`) come up sooner.
   - What an answer moves: the squad's mood for the next game (CLUBQ.mood of the most a mood can be, inside the limit in hcMoodNow, src/coach.js);
     the seven's Stamina for it (CLUBQ.stam of a pip, hcBlend); a player's form by a step, their fitness, or a game off; how a player feels
     (src/club-mood.js: `feel`, and who takes it differently in `by`); twice the chance of a knock in it (clubCare, src/club-works.js); a
     youngster's growth over the year, or a player's last (clubYearEnd); the ticket price, a wage, a contract or the armband; the money.
   - A promise (`owe`): that player starts within so many of your games, counted as each is recorded (clubAskGame, from hcRecord). A knock, a game off
     or a call-up on the last of them gives them the next. Pick For Me keeps it on the last (clubAskOwed, hcPickForMe). Broken, they are Unhappy
     and it comes back as a question; a second one broken, they Want Out (Loyal players and Juniors stay Unhappy).
   - The rules never stop a game: one played unanswered (a check playing straight through) passes the question by and nothing
     happens. The hub shows it first, so you are always asked when you play a season game by game.
   - Skip Ahead's Automatic stops for each and carries on from the answer (src/ui-club.js; the owner, 25 Dec 2026). The longer runs the checks use
     (clubSkip to a season's end or years on) are never asked.

   The save, job.ask: { y the year, used:[card ids], was:[last season's], at the last round asked about, now:{ r, id, who, young } the question
   waiting, more how many you brought on, wait:[{ id, who }] those to come, owe:[{ id, by the round, n which time }] the promises, r the round the
   effects are for with mood, stam, bog and off (the player given it off), grow:{ y, ids }, last:{ y, id, on } a player's last season or one more }.
   None until the first question. job.arm: { id, n } your captain and for how many games running.
   ========================================================= */
const CLUBQ = { n:6, kids:3, more:3, owe:3, arm:3, left:2, late:31, raise:1.1, lose:3, home:22, mood:0.25, stam:0.05, bog:2, grow:1.25, rest:5, senior:27, young:21,
  cost:{ bus:0.18, bog:0.27, dinner:0.18, coach:0.18, family:0.18, free:0.27 }, photo:0.27, pair:0.36 };   // money in W, the level's own unit (clubUnit): about 100 and 150 Ovals at the bottom, more each level up
/* Each card: its question, two or three answers { name, fx, by }, and who it is about (who; two: a second player, `young`, whatever their age). fx: mood (1, -1, 0
   none said), stam, cost, gain, form and form2 (a step: who, the second), fit and fit2 (Tired), off (a game off), bog, grow (the second), feel and feel2
   (clubAskFeel), owe (a start), sign (years), raise, tix (Normal), arm (the armband back), last (1 one more year, 0 the last). by: what is different for
   a character (src/club-mood.js). free: says Free. kids: on Kids too, its answers there (kfx). soon, after: see the rules. */
const CLUB_ASKS = [
  { id:'rest', q:K_('{0} Wants a Rest'), who:'star', opts:[{ name:K_('Give a Rest'), fx:{ off:1 } }, { name:K_('Play On'), fx:{ mood:-1 } }] },
  { id:'photo', q:K_('Photo Day or Training?'), who:'any', kids:1, opts:[{ name:K_('Photo Day'), fx:{ gain:'photo' }, kfx:{ mood:1 } }, { name:K_('Training'), fx:{ mood:1 }, kfx:{ form:1 } }] },
  { id:'bus', q:K_('The Team Bus Breaks Down'), opts:[{ name:K_('Hire Another'), fx:{ cost:'bus', mood:0 } }, { name:K_('Share Cars'), fx:{ mood:-1 }, free:1 }] },
  { id:'school', q:K_('A School Asks for a Coach'), who:'any', kids:1, opts:[{ name:K_('Send {0}'), fx:{ mood:1, fit:1 }, kfx:{ mood:1 } }, { name:K_('Train Together'), fx:{ stam:1 }, kfx:{ stam:1 } }] },
  { id:'bog', q:K_('The Pitch Is a Bog'), opts:[{ name:K_('Repair It'), fx:{ cost:'bog' } }, { name:K_('Play On It'), fx:{ bog:1 } }] },
  { id:'dinner', q:K_('Team Dinner or Early Night?'), kids:1, opts:[{ name:K_('Team Dinner'), fx:{ cost:'dinner', mood:1 }, kfx:{ mood:1 } }, { name:K_('Early Night'), fx:{ stam:1 }, kfx:{ stam:1 } }] },
  { id:'mentor', q:K_('{0} Offers to Help {1}'), who:'senior', two:1, opts:[{ name:K_('Say Yes'), fx:{ grow:1, form:-1 } }, { name:K_('Say No'), fx:{ form:1 } }] },
  { id:'extra', q:K_('Extra Session or Rest?'), who:'form', opts:[{ name:K_('Extra Session'), fx:{ form:1 } }, { name:K_('Rest'), fx:{ stam:1 } }] },
  // about how a player feels (26 Dec 2026)
  { id:'start', q:K_('{0} Wants to Start'), who:'left', soon:1, opts:[{ name:K_('Promise a Start'), fx:{ feel:2, owe:1 } }, { name:K_('Be Honest'), fx:{ feel:-1 }, by:{ loy:{ feel:0 }, pro:{ feel:0 } } }, { name:K_('Earn It'), fx:{ form:1, feel:-2 }, by:{ loy:{ feel:-1 }, pro:{ feel:-1 } } }] },
  { id:'young', q:K_('{0} Is Pushing for a Place'), who:'kid', opts:[{ name:K_('Promise a Start'), fx:{ feel:2, owe:1 } }, { name:K_('Extra Coaching'), fx:{ cost:'coach', growWho:1 } }, { name:K_('Wait a Year'), fx:{ feel:-1 }, by:{ hot:{ feel:-2 }, loy:{ feel:0 } }, free:1 }] },
  { id:'deal', q:K_('{0} Wants a New Contract'), who:'ends', soon:1, opts:[{ name:K_('Sign It'), fx:{ sign:2, feel:2 } }, { name:K_('Wait for the Summer'), fx:{ feel:-1 }, by:{ amb:{ feel:-2 }, loy:{ feel:0 } }, free:1 }] },
  { id:'retire', q:K_('{0} Is Thinking of Retiring'), who:'old', two:1, soon:1, opts:[{ name:K_('One More Year'), fx:{ last:1, form:-1 } }, { name:K_('A Farewell Season'), fx:{ last:0, mood:1 } }, { name:K_('Teach {1}'), fx:{ last:0, grow:1 } }] },
  { id:'late', q:K_('{0} Is Late for Training'), who:'any', opts:[{ name:K_('Extra Laps'), fx:{ mood:1, fit:1 }, by:{ hot:{ feel:-1 } } }, { name:K_('A Quiet Word'), fx:{ mood:0, form:1 }, by:{ hot:{ form:0, feel:-1 } } }, { name:K_('Let It Go'), fx:{ mood:-1, feel:1 } }] },
  { id:'row', q:K_('{0} and {1} Fall Out'), who:'any', two:1, opts:[{ name:K_('Back {0}'), fx:{ feel:1, feel2:-2 } }, { name:K_('Back {1}'), fx:{ feel:-2, feel2:1 } }, { name:K_('Sit Them Down'), fx:{ mood:0, fit:1, fit2:1 } }] },
  { id:'home', q:K_('{0} Is Homesick'), who:'kid', opts:[{ name:K_('A Few Days at Home'), fx:{ form:-1, feel:2 } }, { name:K_('Invite the Family'), fx:{ cost:'family', feel:1 } }, { name:K_('Keep Busy'), fx:{ form:1, feel:-1 } }] },
  { id:'settle', q:K_('{0} Is Not Settling In'), who:'new', two:1, soon:1, opts:[{ name:K_('Ask {1} to Help'), fx:{ feel:2, form2:-1 } }, { name:K_('Extra Training'), fx:{ form:1, fit:1 } }, { name:K_('Give It Time'), fx:{ feel:-1 }, by:{ pro:{ feel:0 }, loy:{ feel:0 } }, free:1 }] },
  { id:'conf', q:K_('{0} Has Lost Confidence'), who:'off', soon:1, opts:[{ name:K_('Back Them'), fx:{ feel:2, owe:2 } }, { name:K_('Kicking Practice'), fx:{ form:1, fit:1 } }, { name:K_('A Week Off'), fx:{ form:1, off:1 } }] },
  { id:'losing', q:K_('On a Losing Run'), who:'form', soon:1, opts:[{ name:K_('Team Meeting'), fx:{ mood:1 } }, { name:K_('Train Harder'), fx:{ form:1, fit:1 } }, { name:K_('Games Night'), fx:{ stam:1 } }] },
  { id:'prices', q:K_('Fans Say Tickets Cost Too Much'), soon:1, opts:[{ name:K_('Back to Normal'), fx:{ tix:1, mood:1 } }, { name:K_('Children Go Free'), fx:{ cost:'free', mood:1 } }, { name:K_('Keep the Price'), fx:{ mood:-1 } }] },
  { id:'host', q:K_('A Sponsor Wants Two Players'), who:'any', two:1, opts:[{ name:K_('Send {0} and {1}'), fx:{ gain:'pair', fit:1, fit2:1 } }, { name:K_('Not Before a Game'), fx:{ mood:1 } }] },
  // what you brought on yourself
  { id:'broken', q:K_('You Promised {0} a Start'), who:'after', after:1, opts:[{ name:K_('Start Next Game'), fx:{ feel:1, owe:2 } }, { name:K_('Say Sorry'), fx:{ feel:0 }, by:{ amb:{ feel:-2 }, hot:{ feel:-2 } } }, { name:K_('No Excuses'), fx:{ mood:1, feel:-3 } }] },
  { id:'armband', q:K_('{0} Lost the Armband'), who:'after', after:1, opts:[{ name:K_('Give It Back'), fx:{ arm:1, feel:2, mood:-1 } }, { name:K_('Explain Why'), fx:{ mood:0, feel:-2 }, by:{ pro:{ feel:0 }, loy:{ feel:-1 } } }] },
  { id:'bid', q:K_('You Turned Down a Bid for {0}'), who:'after', after:1, opts:[{ name:K_('Raise the Wage'), fx:{ raise:1, feel:2 } }, { name:K_('We Need You Here'), fx:{ feel:0 }, by:{ amb:{ feel:-2 }, hot:{ feel:-1 }, loy:{ feel:1 } }, free:1 }] },
  { id:'paper', q:K_('{0} Moaned to the Paper'), who:'after', after:1, opts:[{ name:K_('Talk It Out'), fx:{ mood:-1, feel:1 } }, { name:K_('Ban for a Game'), fx:{ off:1, mood:1, feel:-1 } }] },
];
const clubAskOf = id => CLUB_ASKS.find(d => d.id === id) || null;
const clubAskKind = job => clubMoneyBand(job) === 'none' || !clubBooks(job) || hcKidsOn();   // Kids and Minis: no money, only good results
/* A price or a photo day's money, in Ovals: the level's, to a round figure. */
const clubAskMoney = (job, k) => { const v = (CLUBQ.cost[k] ?? CLUBQ[k])*clubUnit(job), step = v < 400 ? 10 : Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.max(step, Math.round(v/step)*step); };
/* A season's rounds with a question, of the club's own games (rs, their rounds: a round it sits out is no game): the season after its first game cut into
   even parts, one in each, never two games running. */
function clubAskRounds(job, rs = clubYourGames(job).map(g => g.r)) {
  const n = rs.length, k = clubAskKind(job) ? CLUBQ.kids : CLUBQ.n, out = [];
  for (let i = 0; i < k; i++) {
    const a = 1 + Math.floor(i*(n - 1)/k), b = Math.max(a, Math.floor((i + 1)*(n - 1)/k)), r = Math.max(a + clubIdHash(`${job.seed}/${job.year}/ask/${i}`) % (b - a + 1), i ? out[i - 1] + 2 : 1);
    if (r < n) out.push(r);
  }
  return out.map(r => rs[r]);
}
function clubAskOrder(job) {
  const was = job.ask ? (job.ask.y === job.year ? job.ask.was : job.ask.y === job.year - 1 ? job.ask.used : null) || [] : [];
  return CLUB_ASKS.filter(d => !d.after).map(d => [clubIdHash(`${job.seed}/${job.year}/card/${d.id}`)/(d.soon ? 3 : 1) + (was.includes(d.id) ? 2**32 : 0), d]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
}
/* This season's page of the save, begun when it is first needed: last season's cards noted, a youngster's growth or a player's last year kept. */
function clubAskPage(job) {
  const a = job.ask; if (a && a.y === job.year) return a;
  return (job.ask = { y:job.year, used:[], at:-1, ...(a && a.y === job.year - 1 && a.used.length ? { was:a.used.slice() } : null), ...(a && a.grow ? { grow:a.grow } : null), ...(a && a.last ? { last:a.last } : null) });
}
/* Your games still to play, by round, the next one first; the round a promise made before it is due by: the third game from now, or the next. */
const clubAskAhead = (job, r) => clubYourGames(job).map(g => g.r).filter(x => x >= r);
const clubAskDue = (job, r, kind) => clubAskAhead(job, r)[kind === 1 ? CLUBQ.owe - 1 : 0];
const clubAskOwes = (job, id) => (job && job.ask && job.ask.y === job.year && job.ask.owe || []).find(o => o.id === id) || null;
/* Joined this season: signed over the summer, or at halfway (whose first season is put down as the next: clubSignNow). Nobody is in a club's first. */
const clubAskNew = (job, m) => (m.jn | 0) > job.year || (job.year > 1 && m.jn === job.year && !(m.yr < m.jn));
const clubAskGrown = (job, id) => !!(job.ask && job.ask.grow && job.ask.grow.y === job.year && job.ask.grow.ids.includes(id));   // helped already this season: no more to gain
/* Whether a card fits the next game, and who it is about: { who, young } (ids or null), or null when it does not. */
function clubAskFits(job, d, f, kids) {
  if (kids && !d.kids) return null;
  const s = hcSheet(job), men = s ? s.xi.map(id => hcMan(job, id)).filter(Boolean) : [], home = f.home === f.user, h = clubIdHash(`${job.seed}/${job.year}/${f.round}/${d.id}`);
  if (men.length < HC.xi) return null;
  const best = men.slice().sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id), pay = k => job.funds >= clubAskMoney(job, k), one = (list, by = h) => (list.length ? list[by % list.length] : null), is = (m, n) => (m && (!d.two || n) ? { who:m.id, young:n ? n.id : null } : null);
  const bench = job.pool.filter(m => !men.includes(m) && !m.knock && (job.squad || []).includes(m.id) && !clubAskOwes(job, m.id)), kid = job.pool.filter(m => m.age <= CLUBQ.young && m.pot > 0 && !men.includes(m) && !clubAskGrown(job, m.id)), fresh = men.filter(m => !(m.fit | 0)), ahead = clubAskAhead(job, f.round).length;
  if (d.id === 'rest') { const m = best.slice(0, 3).find(x => (x.rs | 0) >= CLUBQ.rest); return m && hcFreeCount(job) > HC.xi + 1 ? { who:m.id, young:null } : null; }
  if (d.id === 'bus' && (home || !pay('bus'))) return null;
  if (d.id === 'bog' && (!home || !pay('bog') || !clubYourGames(job).some(g => g.r > f.round))) return null;   // the season's last game brings no knocks
  if (d.id === 'dinner' && !kids && !pay('dinner')) return null;
  if (d.id === 'mentor') {
    const old = men.filter(m => m.age >= CLUBQ.senior && m.form === 0);
    return old.length && kid.length ? { who:old[h % old.length].id, young:kid[(h >>> 8) % kid.length].id } : null;
  }
  if (d.after || !['photo', 'bus', 'school', 'bog', 'dinner', 'mentor', 'extra'].includes(d.id)) {
    if (kids || !clubMoodOn(job)) return null;
    if (d.id === 'start') return ahead < CLUBQ.owe ? null : is(bench.filter(m => m.age > CLUBQ.young && (m.lo | 0) >= CLUBQ.left && clubMoodClaim(job, m, men[m.pos - 1])).sort((a, b) => (a.md | 0) - (b.md | 0) || (b.lo | 0) - (a.lo | 0) || a.id - b.id)[0]);
    if (d.id === 'young') return ahead < CLUBQ.owe || !pay('coach') ? null : is(bench.filter(m => kid.includes(m)).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id)[0]);
    if (d.id === 'deal') return is(best.slice(0, 4).find(m => m.c === 1 && !clubExtendWhy(job, m)));
    if (d.id === 'retire') return ahead*3 > clubYourGames(job).length*2 ? null : is(one(job.pool.filter(m => m.age >= CLUBQ.late && (m.st | 0) > 0 && m.form >= 0)), one(kid, h >>> 8));
    if (d.id === 'row') { const a = one(fresh), b = one(fresh.filter(m => m !== a), h >>> 8); return is(a, b); }
    if (d.id === 'home') return !pay('family') ? null : is(one(job.pool.filter(m => m.age <= CLUBQ.home && !m.knock && (job.squad || []).includes(m.id) && m.form === 0)));
    if (d.id === 'settle') return is(one(job.pool.filter(m => clubAskNew(job, m) && m.age > CLUBQ.young && m.form < 1 && !(m.fit | 0))), one(men.filter(m => m.age >= CLUBQ.senior && !clubAskNew(job, m) && m.form > -1), h >>> 8));
    if (d.id === 'conf') return hcFreeCount(job) <= HC.xi + 1 ? null : is(one(fresh.filter(m => m.form < 0 && !clubAskOwes(job, m.id))));
    if (d.id === 'losing') return (job.talk ? job.talk.run | 0 : 0) > -CLUBQ.lose ? null : is(one(fresh.filter(m => m.form < 1)));
    if (d.id === 'prices') return home && clubTix(job) === 2 && pay('free') ? { who:null, young:null } : null;
    if (d.id === 'host') { const a = one(fresh), b = one(fresh.filter(m => m !== a), h >>> 8); return CLUB_SLOTS.some(k => clubSponsorOf(job, k)) ? is(a, b) : null; }
    if (d.id === 'late') return is(one(fresh.filter(m => m.form < 1).sort((a, b) => (clubCharOf(job, b).id === 'hot') - (clubCharOf(job, a).id === 'hot') || a.id - b.id), h % 2 ? h : 0));
    return null;
  }
  if (d.who) { const ok = men.filter(m => (d.id === 'extra' || kids ? m.form === 0 : true) && !(m.fit | 0)); return ok.length ? { who:ok[h % ok.length].id, young:null } : null; }
  return { who:null, young:null };
}
/* Whether one you brought on yourself still makes sense before this game. */
function clubAskStill(job, d, who, f) {
  const m = hcMan(job, who); if (!m || !clubMoodOn(job) || !(job.squad || []).includes(who)) return false;
  if (d.id === 'broken') return !m.knock && !clubAskOwes(job, who);
  if (d.id === 'armband') { const s = hcSheet(job); return !!(job.pref && job.pref.c != null && job.pref.c !== who && s && s.c !== who); }
  if (d.id === 'bid') return clubHasMoney(job) && (clubMoneyBand(job) !== 'full' || clubBill(job) + clubAskRaise(m) - (m.w | 0) <= clubWageCap(job));
  return !m.knock && clubMoodLow(job, m) && hcFreeCount(job) > HC.xi + 1;
}
/* Whether the one waiting still stands. Back leaves a question, and the coach can settle it elsewhere: sign them in Contracts, bring the price down, give
   the armband back, or spend the room a raise needs. Then it goes as if answered, with no other in its place: "Sign It" for somebody signed did nothing. */
function clubAskStands(job, d, who) {
  if (d.id === 'deal') return !clubExtendWhy(job, hcMan(job, who));
  if (d.id === 'prices') return clubTix(job) === 2;
  if (d.id === 'armband') return !(job.pref && job.pref.c === who);
  return d.id !== 'bid' || clubAskStill(job, d, who);
}
const clubAskRaise = m => clubRound((m.w | 0)*CLUBQ.raise);
/* The question waiting before the next game, drawn once and kept in the save: { r, id, who, young }, or null. */
function clubAskNow(job) {
  if (practice || !job || job.stage !== 'tests' || job.live) return null;
  const f = clubAhead(job); if (!f) return null;
  const A = job.ask && job.ask.y === job.year ? job.ask : { used:[], at:-1 }, kids = clubAskKind(job), plan = clubAskRounds(job);
  let keep = false;                                    // an adults' card waiting while on Kids: another is shown in its place, and it stays for later
  if (A.now && A.now.r === f.round) { const d = clubAskOf(A.now.id); keep = !!d && kids && !d.kids; if (d && !keep && (A.now.who == null || hcMan(job, A.now.who)) && (A.now.young == null || hcMan(job, A.now.young)) && clubAskPays(job, d, kids)) { if (kids || clubAskStands(job, d, A.now.who)) return A.now; if (d.after) { A.wait = (A.wait || []).filter(w => !(w.id === d.id && w.who === A.now.who)); if (!A.wait.length) delete A.wait; } else A.used.push(d.id); A.at = f.round; delete A.now; return null; } }
  else if (A.at >= f.round) return null;
  if (!keep && !kids && (A.wait || []).length) {       // one you brought on yourself: on top of the six, with no question on either side of it; a broken promise can take a planned round
    const g = clubYourGames(job).map(x => x.r), i = g.indexOf(f.round), on = plan.includes(f.round);
    if (i > 0 && A.at !== g[i - 1] && (on || (!plan.includes(g[i + 1]) && (A.more | 0) < CLUBQ.more))) for (const w of A.wait) {
      const d = clubAskOf(w.id); if (!d || (on && d.id !== 'broken') || !clubAskStill(job, d, w.who, f)) continue;
      A.now = { r:f.round, id:d.id, who:w.who, young:null, ...(on ? null : { x:1 }) };
      return A.now;
    }
  }
  if (!plan.includes(f.round)) return null;
  for (const d of clubAskOrder(job)) {
    if (A.used.includes(d.id)) continue;
    const w = clubAskFits(job, d, f, kids); if (!w) continue;
    if (keep) return { r:f.round, id:d.id, ...w };
    const page = clubAskPage(job); page.now = { r:f.round, id:d.id, ...w };
    return page.now;
  }
  return null;
}
const clubAskPays = (job, d, kids) => kids || d.opts.every(o => !o.fx.cost || job.funds >= clubAskMoney(job, o.fx.cost));
/* What an answer does, for whoever the card is about: their character's own where it is different. */
function clubAskFx(job, o, who = null) {
  if (clubAskKind(job)) return o.kfx || o.fx;
  const m = o.by && who != null ? hcMan(job, who) : null, by = m && o.by[clubCharOf(job, m).id];
  return by ? { ...o.fx, ...by } : o.fx;
}
/* A player's mood after being told: 2 happy now, 1 better, -1 worse but never to Wants Out, -2 Unhappy at best, -3 as low as it goes. Loyal never Wants Out over an answer.
   Wants Out from an answer is lower than CLUBF.out, so the summer never undoes it (clubMoodClose). */
function clubAskFeel(job, m, n) {
  const v = m.md | 0, to = n === 2 ? Math.max(v, CLUBF.happy) : n === 1 ? Math.max(v + 3, Math.min(0, CLUBF.low + 1)) : n === -1 ? Math.max(v - 3, Math.min(v, CLUBF.out + 1)) : n === -2 ? Math.min(v - 3 - (v - 3 === CLUBF.out), CLUBF.low) : n === -3 ? CLUBF.lo : v;
  return clamp(n < 0 && clubCharOf(job, m).id === 'loy' ? Math.max(to, Math.min(v, CLUBF.out + 1)) : to, clubMoodFloor(job), CLUBF.hi);
}
const clubAskTold = (job, m, n) => { if (n && m && clubMoodOn(job)) clubMoodSet(m, clubAskFeel(job, m, n), m.lo | 0); };
/* The answer picked, 0, 1 or 2: what it does, at once. True when it was taken. */
function clubAskPick(i) {
  const job = clubJob, q = clubAskNow(job), d = q && clubAskOf(q.id), o = d && d.opts[i];
  if (!o) return false;
  const fx = clubAskFx(job, o, q.who), who = q.who == null ? null : hcMan(job, q.who), other = d.two && q.young != null ? hcMan(job, q.young) : null, A = job.ask;
  if (fx.sign && who && !clubExtend(who.id, Math.min(fx.sign, clubExtendYears(who)))) return false;
  if (d.after) { A.wait = (A.wait || []).filter(w => !(w.id === d.id && w.who === q.who)); if (!A.wait.length) delete A.wait; if (q.x) A.more = (A.more | 0) + 1; } else A.used.push(d.id);
  A.at = q.r; A.r = q.r; for (const k of ['now', 'mood', 'stam', 'bog', 'off']) delete A[k];
  if (fx.mood) A.mood = fx.mood;
  if (fx.stam) A.stam = 1;
  if (fx.bog) A.bog = 1;
  if (fx.cost) clubBook(job, 'extras', clubAskMoney(job, fx.cost));
  if (fx.gain) clubBook(job, 'photo', clubAskMoney(job, fx.gain));
  if (fx.form && who) who.form = clamp((who.form | 0) + fx.form, -1, 1);
  if (fx.form2 && other) other.form = clamp((other.form | 0) + fx.form2, -1, 1);
  if (fx.fit && who) who.fit = Math.max(who.fit | 0, 1);
  if (fx.fit2 && other) other.fit = Math.max(other.fit | 0, 1);
  const helped = fx.grow ? q.young : fx.growWho && who ? who.id : null; if (helped != null) A.grow = { y:job.year, ids:[...new Set([...(A.grow && A.grow.y === job.year ? A.grow.ids : []), helped])] };
  clubAskTold(job, who, fx.feel); clubAskTold(job, other, fx.feel2);
  if (fx.owe && who) A.owe = [...(A.owe || []).filter(x => x.id !== who.id), { id:who.id, by:clubAskDue(job, q.r, fx.owe), n:d.id === 'broken' ? 2 : 1 }];
  if (fx.raise && who) who.w = clubAskRaise(who);
  if (fx.tix) delete job.tix;                          // back to Normal (clubTixSet)
  if (fx.last != null && who) A.last = { y:job.year, id:who.id, on:fx.last };
  if (fx.arm && who) { job.pref = { c:null, k:null, ...(job.pref || {}), c:who.id }; if (job.sheet && job.sheet.xi.includes(who.id)) job.sheet.c = who.id; job.arm = { id:who.id, n:CLUBQ.arm }; }
  if (fx.off && who) { who.knock = true; A.off = who.id; hcCarry(job); }   // out of the seven for the one game, as after a knock, his shirt kept for him (hcCarry)
  save();
  return true;
}
/* ---------- promises, and what you bring on yourself ---------- */
/* One more to come up when it can: { id, who }, each once a season. */
function clubAskLater(job, id, who) {
  if (!clubMoodOn(job) || job.stage === 'sacked') return;
  const A = clubAskPage(job), had = A.had || [], key = id + ':' + who; if (had.includes(key)) return;
  A.had = [...had, key]; A.wait = [...(A.wait || []), { id, who }].slice(-CLUBQ.more);
}
/* A game recorded (hcRecord, after clubMoodGame): the promises it keeps or breaks, and the armband. xi: the ids by shirt; c the captain's; out: who went
   to Wants Out in it. The news it makes: [line, player]. broke: those whose promise was broken in it are added, by id (hcIvGame, src/coach-interview.js). */
function clubAskGame(job, f, xi, c, out = [], broke = []) {
  const news = [], A = job.ask && job.ask.y === job.year ? job.ask : null, next = clubAskAhead(job, f.round + 1);
  if (A && A.wait) { A.wait = A.wait.filter(w => !(w.id === 'broken' && xi.includes(w.who))); if (!A.wait.length) delete A.wait; }   // started since: put right, so never asked about
  if (!clubMoodOn(job)) {                              // Kids switched on for a while: a start there keeps a promise, and one due there waits for the next game
    if (A && A.owe) { A.owe = A.owe.filter(o => !xi.includes(o.id) && (f.round < o.by || (next.length > 0 && !!(o.by = next[0])))); if (!A.owe.length) delete A.owe; }
    return [];
  }
  if (A && A.owe) {
    A.owe = A.owe.filter(o => {
      const m = hcMan(job, o.id); if (!m || xi.includes(o.id)) return false;
      if (f.round < o.by) return true;
      if ((m.knock || !(job.squad || []).includes(m.id)) && next.length) { o.by = next[0]; return true; }   // could not play: the next one
      if (m.knock || !(job.squad || []).includes(m.id)) return false;
      broke.push(m.id);
      const low = clubMoodLow(job, m), v = m.md | 0; clubAskTold(job, m, o.n > 1 ? -3 : -2);
      if (o.n < 2) clubMoodSet(m, Math.max(m.md | 0, Math.min(v, CLUBF.out + 1)), m.lo | 0);   // the first one broken is the warning
      if (!low || o.n > 1) news.push([clubMoodOut(job, m) ? CLUB_NEWS.out : CLUB_NEWS.owed, m]);
      if (o.n < 2) clubAskLater(job, 'broken', m.id); else if (clubMoodOut(job, m) && !out.includes(m)) out.push(m);
      return false;
    });
    if (!A.owe.length) delete A.owe;
  }
  const loud = out.find(m => !['pro', 'loy'].includes(clubCharOf(job, m).id)); if (loud && !((A && A.had) || []).some(k => k.startsWith('paper:'))) clubAskLater(job, 'paper', loud.id);   // one a season
  const was = job.arm;                                 // moved by you, while whoever had it was in the seven
  if (was && was.id !== c && was.n >= CLUBQ.arm && xi.includes(was.id) && job.pref && job.pref.c === c) clubAskLater(job, 'armband', was.id);
  if (was && was.id === c) was.n = Math.min(99, was.n + 1); else if (!was || xi.includes(was.id) || !hcMan(job, was.id)) job.arm = { id:c, n:1 };
  return news;
}
/* Who Pick For Me must start in the next game: a promise due in it, the player free. */
/* Told they retire this summer: they sign nothing more (clubExtendWhy). */
const clubAskGoing = (job, id) => !!(job.ask && job.ask.last && job.ask.last.y === job.year && job.ask.last.id === id && !job.ask.last.on);
const clubAskOwed = job => { const f = clubAhead(job), A = job.ask; return f && A && A.y === job.year && A.owe && clubMoodOn(job) ? A.owe.filter(o => o.by <= f.round).map(o => hcMan(job, o.id)).filter(m => m && !m.knock) : []; };
/* How Pick For Me reads a club's players with a promise due in this game: whoever is owed it first of all in their own shirt, so the other six are the
   best round them and nobody is moved out of position for a side that is not the one that plays. of: which of them to count. */
const clubReadOwed = (job, of = () => true) => { const ids = new Set(clubAskOwed(job).filter(of).map(m => m.id)); return ids.size ? (m, n) => clubPickVal(m, n) + (n === m.pos && ids.has(m.id) ? 1000 : 0) : clubPickVal; };
/* A game that plays itself (Skip Ahead, a club game in a Test week) from a seven you picked: a promise due in it kept there too, for the one
   game: whose shirt it was goes in job.away, so hcCarry gives it back, as after a knock,
   with the armband (1) if they had it. */
function clubAskSeat(job) {
  const s = job && job.sheet; if (!s || hcKidsOn() || !hcSheetOk(job, s)) return;
  const owed = clubAskOwed(job).filter(m => !s.xi.includes(m.id) && (job.squad || []).includes(m.id)), held = new Set(clubAskOwed(job).map(m => m.id));
  for (const m of owed) { const i = clubAskShirt(s.xi.map(id => hcMan(job, id)), m, held); if (i < 0) continue; const off = s.xi[i], was = (job.away || []).find(p => p[1] === off); s.xi[i] = m.id; held.add(m.id); if (was) was[1] = m.id; else job.away = [...(job.away || []), s.c === off ? [off, m.id, 1] : [off, m.id]]; if (s.c === off) s.c = (hcPickCaptain(s.xi.map(id => hcMan(job, id))) || {}).id; if (s.k === off) s.k = (hcPickKicker(s.xi.map(id => hcMan(job, id))) || {}).id; }
}
/* The shirt for a player owed a start: their own, or where they are best if another player owed one has it. xi: players by shirt; held: ids not to move. */
function clubAskShirt(xi, m, held) {
  const free = xi.map((x, i) => i).filter(i => !xi[i] || !held.has(xi[i].id));
  return free.includes(m.pos - 1) ? m.pos - 1 : free.length ? free.sort((a, b) => hcRating(m, b + 1) - hcRating(m, a + 1) || a - b)[0] : -1;
}
/* A player asked about their last year (clubYearEnd, the year already moved on): 1 plays on, 0 retires, null not asked. */
const clubAskLast = (job, m) => (job.ask && job.ask.last && job.ask.last.y === job.year - 1 && job.ask.last.id === m.id ? job.ask.last.on : null);
/* ---------- what the rest of the game reads ---------- */
/* An effect for the game coming up, 0 for none (by the game's own round: a round the club sits out comes between). */
function clubAskOn(job, k) { const a = job && job.ask, f = a && a[k] && a.y === job.year ? clubAhead(job) : null; return f && f.round === a.r ? a[k] : 0; }
const clubAskMood = job => CLUBQ.mood*clubAskOn(job, 'mood');   // into the mood it kicks off with (hcMoodNow)
const clubAskStam = job => CLUBQ.stam*clubAskOn(job, 'stam');   // onto the seven's Stamina (hcBlend)
const clubAskBog = (job, r) => (job && job.ask && job.ask.y === job.year && job.ask.r === r && job.ask.bog ? CLUBQ.bog : 1);   // the chance of a knock in that round's game (clubCare)
const clubAskOff = (job, id) => !!id && clubAskOn(job, 'off') === id;   // given the game off: Rested, never a knock
const clubAskGrow = (job, m) => (job.ask && job.ask.grow && job.ask.grow.y === job.year - 1 && job.ask.grow.ids.includes(m.id) ? CLUBQ.grow : 1);   // the year he was helped (clubYearEnd, the year already moved on)
/* One leaving the club, however they go (clubHistLeft, src/club-history.js): nothing kept that names them, as a reload has it. */
function clubAskLeft(job, id) {
  if (job.arm && job.arm.id === id) delete job.arm;
  const A = job.ask; if (!A) return;
  const keep = (k, f) => { if (!A[k]) return; A[k] = A[k].filter(f); if (!A[k].length) delete A[k]; };
  keep('wait', w => w.who !== id); keep('owe', o => o.id !== id);
  if (A.grow) { A.grow.ids = A.grow.ids.filter(x => x !== id); if (!A.grow.ids.length) delete A.grow; }
  if (A.last && A.last.id === id) delete A.last;
  if (A.now && (A.now.who === id || A.now.young === id)) delete A.now;
  if (A.off === id) delete A.off;
}
/* The save's, put right: anything broken is dropped, so at worst a question is asked again. */
function clubAskClean(job, c) {
  const a = c && c.ask, int = (v, lo, hi) => hcIntOf(v, lo, hi) ?? null; if (!a || typeof a !== 'object' || Array.isArray(a) || int(a.y, 1, 9999) == null) return;
  const id = v => (Number.isInteger(v) && job.pool.some(m => m.id === v) ? v : null), out = { y:a.y, used:[...new Set((Array.isArray(a.used) ? a.used : []).filter(k => typeof k === 'string' && clubAskOf(k)))], at:int(a.at, -1, 99) ?? -1 };
  const n = a.now; if (n && typeof n === 'object' && int(n.r, 0, 99) != null && typeof n.id === 'string' && clubAskOf(n.id) && !out.used.includes(n.id)) out.now = { r:n.r, id:n.id, who:id(n.who), young:id(n.young) };
  if (out.now && (clubAskOf(out.now.id).who && out.now.who == null || (clubAskOf(out.now.id).two && out.now.young == null))) delete out.now;
  if (out.now && n.x === 1 && clubAskOf(n.id).after) out.now.x = 1;
  const ids = v => [...new Set((Array.isArray(v) ? v : []).filter(k => typeof k === 'string' && clubAskOf(k)))], was = ids(a.was); if (was.length) out.was = was;
  if (int(a.more, 1, 99) != null) out.more = a.more;
  const wait = (Array.isArray(a.wait) ? a.wait : []).filter(w => w && typeof w === 'object' && typeof w.id === 'string' && clubAskOf(w.id) && clubAskOf(w.id).after && id(w.who) != null).slice(-CLUBQ.more).map(w => ({ id:w.id, who:w.who })); if (wait.length) out.wait = wait;
  const had = (Array.isArray(a.had) ? a.had : []).filter(k => typeof k === 'string' && /^[a-z]+:\d+$/.test(k)).slice(-40); if (had.length) out.had = had;
  const owe = (Array.isArray(a.owe) ? a.owe : []).filter(o => o && typeof o === 'object' && id(o.id) != null && int(o.by, 0, 99) != null).slice(-HC.max).map(o => ({ id:o.id, by:o.by, n:o.n === 2 ? 2 : 1 })); if (owe.length) out.owe = owe;
  if (a.last && typeof a.last === 'object' && int(a.last.y, 1, 9999) != null && id(a.last.id) != null) out.last = { y:a.last.y, id:a.last.id, on:a.last.on === 1 ? 1 : 0 };
  if (int(a.r, 0, 99) != null) { out.r = a.r; if (a.mood === 1 || a.mood === -1) out.mood = a.mood; if (a.stam === 1) out.stam = 1; if (a.bog === 1) out.bog = 1; if (id(a.off) != null) out.off = a.off; }
  if (a.grow && typeof a.grow === 'object' && int(a.grow.y, 1, 9999) != null) { const g = [...new Set((Array.isArray(a.grow.ids) ? a.grow.ids : [a.grow.id]).filter(v => id(v) != null))].slice(0, 9); if (g.length) out.grow = { y:a.grow.y, ids:g }; }   // one id in a save from before 26 Dec 2026
  job.ask = out;
}
function clubArmClean(job, c) { const a = c && c.arm; if (a && typeof a === 'object' && job.pool.some(m => m.id === a.id) && hcIntOf(a.n, 1, 99) != null) job.arm = { id:a.id, n:a.n }; }
