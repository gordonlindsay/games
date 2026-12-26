/* =========================================================
   Watch's live text (the owner, 25 Dec 2026: "I expected to see commentary pop up at the bottom, a bit like the old Championship Manager used
   to do ... hinting at success that the team is having tactically, what's working, what isn't, players that are doing well, players that
   aren't, to give me a hint towards what I should be thinking about"). Under the pitch, in place of the bare ticker: a line for
   what happens, with the player's name, and between them a hint. src/ui-coach-watch.js shows them (hwLive); here are the words and what is
   true to say.
   - Every hint is read from the events shown so far (hcWatchView, the panel's own numbers) and the seven's stamina: never from an event to
     come, and never against the panel (a battle is won here when it says Winning there). It is taken down as soon as it is no longer so; one
     that would be before it could be read is not put up at all (hwLasts, src/ui-coach-watch.js).
   - Nothing here draws a random number or touches the match: the wording goes round by the fixture's seed and how often it has been needed.
   ========================================================= */
const HC_LIVE = {
  ko:[K_('{0} gets it under way.'), K_('{0} kicks off, high and deep.'), K_('Up it goes from {0}.')],
  carry:[K_('{0} takes it into contact.'), K_('{0} carries hard.'), K_('{0} has the ball and runs straight.'), K_('{0} tests the line.'), K_('{0} is brought down.'), K_('{0} runs at them and is held.')],   // the commonest: twice as many ways to say it
  tap:[K_('{0} taps and goes!'), K_('Quick tap from {0}!'), K_('{0} takes it quickly.')],
  good:[K_('{0} makes good ground.'), K_('{0} is pushing forward.'), K_('{0} drives on, and on.')],
  back:[K_('{0} is stopped dead.'), K_('{0} gets nowhere.'), K_('Big hit on {0}. Nothing gained.')],
  break:[K_('{0} breaks the line!'), K_('{0} is through a gap!'), K_('{0} is away!')],
  error:[K_('{0} knocks it on.'), K_('{0} drops it.'), K_('The ball spills from {0}.')],
  turnover:[K_('{0} steals the ball!'), K_('{0} wins it back!'), K_('Turnover! {0} has it.')],
  kick:[K_('{0} kicks for territory.'), K_('{0} puts boot to ball.'), K_('{0} sends it up the field.')],
  touch:[K_('{0} finds touch.'), K_('{0} kicks it into touch.'), K_('{0} puts it into touch.')],
  penalty:[K_('Penalty to {0}.'), K_('The whistle goes. Penalty, {0}.'), K_('A penalty, and it goes to {0}.')],
  try:[K_('{0} scores!'), K_('{0} is over the line!'), K_('{0} gets it down!')],
  over:[K_('{0} knocks it over.'), K_('{0} makes no mistake with the kick.'), K_('Straight between the posts from {0}.')],
  wide:[K_('{0} pulls it wide.'), K_('{0} misses the kick.'), K_('It drifts past the post from {0}.')],
};
/* How each hint reads: the battles (up: the panel says Winning; down: Losing), the plan ({0}, its name), the play's end of the field, and one
   of your seven ({0}): having a good game or a poor one by the panel's own rating, or tiring. */
const HC_HINTS = {
  front:{ up:[K_('We are on top up front.'), K_('Our forwards are winning the collisions.'), K_('Their forwards cannot live with ours.')], down:[K_('We are losing it up front.'), K_('Their forwards are bossing ours.'), K_('Up front we are second best.')] },
  halves:{ up:[K_('Our halves are running the game.'), K_('Our halves have time on the ball.'), K_('We are winning it at half-back.')], down:[K_('Their halves are running the game.'), K_('Our halves are under pressure.'), K_('We are losing it at half-back.')] },
  wide:{ up:[K_('There is space out wide, and we are finding it.'), K_('We have the beating of them out wide.'), K_('Our backs look dangerous.')], down:[K_('They are getting round us out wide.'), K_('We are being beaten out wide.'), K_('Their backs look dangerous.')] },
  plan:{ up:[K_('{0} is paying off.##a plan'), K_('{0} is working. Stick with it.##a plan'), K_('{0} suits us today.##a plan')], down:[K_('{0} is not working yet.##a plan'), K_('{0} is getting us nowhere.##a plan'), K_('{0} does not suit us today.##a plan')] },
  field:{ up:[K_('We are camped in their half.'), K_('All the play is at their end.'), K_('We have them pinned back.')], down:[K_('We cannot get out of our half.'), K_('All the play is at our end.'), K_('They have us pinned back.')] },
  man:{ up:[K_('{0} is having a fine game.'), K_('{0} is everywhere today.'), K_('Get the ball to {0}.')], down:[K_('{0} is having a hard day.'), K_('It is not going well for {0}.'), K_('{0} cannot get into it.')] },
  tired:{ down:[K_('{0} is blowing hard.'), K_('{0} is starting to tire.'), K_('{0} looks heavy-legged.')] },
};
/* The tactics in a hint, by where they push: the {0} of "{0} is paying off". */
const HC_TAC_NAME = { left:K_('Pushing left##tactics: ... is paying off'), right:K_('Pushing right##tactics: ... is paying off'), flanks:K_('Going wide##tactics: ... is paying off') };
/* good, back: a carry's metres; the hints: events before the first, and since a plan came in; the plan's mean momentum; the share of the play at one
   end, how much play first, and how many of the last phases must bear it out; a good rating and a poor one (hcWatchRating, 4 to 9.5); how much faster than the seven's mean a man tires, and
   how far into a half before it tells; whether tactics are working (hcTacWorking): the fewest carries to go by, and the line breaks over or under the usual. */
const HC_LIVE_AT = { good:8, back:0, first:8, plan:10, planMom:0.15, field:64, spots:12, near:8, fine:7.5, poor:5, tire:1.12, late:0.55, some:6, up:0.8, down:0.8 };
/* The kind of line an event has (HC_LIVE's), or null for one that says nothing by itself (a set piece: the whistle before it has said it). */
function hcLiveKind(e) {
  if (!e) return null;
  if (e.k === 'tackle') return (e.m || 0) >= HC_LIVE_AT.good ? 'good' : (e.m || 0) <= HC_LIVE_AT.back ? 'back' : 'carry';
  if (e.k === 'out') return 'touch';                     // ahead at the hooter: kicked out, never "kicks for territory"
  if (e.k === 'conv' || e.k === 'goal') return 'over';
  if (e.k === 'miss') return 'wide';
  return HC_LIVE[e.k] ? e.k : null;
}
/* How fast each of the seven tires against the seven's mean, by shirt, from what the match model tires them by (hcmFit, src/coach-model.js):
   stamina, Engine and starts in a row. men: the seven; kids: nobody's starts count. */
function hcLiveTire(men, kids) {
  if (!men || men.length < HC.xi || men.some(m => !m)) return null;
  const S = hcmSide({ men, row:Object.fromEntries(HC_KEYS.map(k => [k, 3])), kids });
  const t = men.map((m, i) => clamp(1 + (3 - hcManAbility(m, i + 1, 'stamina'))*HCM.tire.stam, 0.3, 2)*(S.engine[i] ? HCM.tire.engine : 1)*S.load[i]), mean = t.reduce((a, v) => a + v, 0)/t.length;
  return t.map(v => v/mean);
}
/* Which end the last few phases were at: above 0 theirs, below it ours. */
function hcLiveEnd(events, at) {
  let n = 0, sum = 0;
  for (let i = at - 1; i >= 0 && n < HC_LIVE_AT.near; i--) if (HC_LIVE[events[i].k] && !['ko', 'try', 'over', 'wide', 'tap', 'touch'].includes(events[i].k) || events[i].k === 'tackle') { n++; sum += Math.sign(events[i].x - 50); }
  return sum;
}
/* The hints that are true now, each { key, id, to, n? }: key its own (a battle and which way), id and to its words in HC_HINTS, n the shirt it
   names. v: hcWatchView's, up to the at-th event; o: { from (the event the plan came in at; null: no plan to speak of, Kids), tire }. */
function hcLiveHints(events, at, v, o = {}) {
  const A = HC_LIVE_AT, out = [], add = (id, to, n) => out.push({ key:id + ' ' + to + (n ? ' ' + n : ''), id, to, ...(n ? { n } : null) });
  if (at < A.first) return out;
  HC_WATCH_UNITS.forEach((u, i) => { const s = v.battles[i].state; if (s !== 'even') add(u.id, s); });
  if (o.tacs && o.tacs.tac.push !== 'centre') { const w = hcTacWorking(events, at, o.tacs); if (w && w.id !== 'even') add('plan', w.id === 'good' ? 'up' : 'down'); }   // the push, as the panel reads it; on Centre none is favoured, so there is nothing to name
  if (v.spots >= A.spots && Math.max(...v.territory) >= A.field) {   // the panel's Territory, and the play of the last minutes still at that end: these say where it is now
    const us = v.territory[0] > v.territory[1], here = hcLiveEnd(events, at); if (us ? here > 0 : here < 0) add('field', us ? 'up' : 'down');
  }
  const rate = Array.from({ length:HC.xi }, (_, i) => hcWatchRating(v.deeds['0-' + (i + 1)]));
  const best = rate.indexOf(Math.max(...rate)), worst = rate.indexOf(Math.min(...rate));
  if (rate[best] >= A.fine) add('man', 'up', best + 1);
  if (rate[worst] <= A.poor) add('man', 'down', worst + 1);
  const last = at ? events[at - 1] : null, into = last ? (hcWatchClock(last).mins % 40)/40 : 0;
  if (o.tire && last && last.h <= 2 && into >= A.late) { const w = o.tire.indexOf(Math.max(...o.tire)); if (o.tire[w] >= A.tire) add('tired', 'down', w + 1); }
  return out;
}
/* Whether the tactics are working (the owner, 26 Dec 2026), for the live text and the panel: a reading of the events shown and nothing else, over your side's
   carries down the side you push (channel: Flanks both; Centre favours none, so every carry), since that push came in: a change of shape or
   style starts no new count (the review, 26 Dec 2026: tapping Run put "2 line breaks down the left" back to none). tacs: hcWatchTacs', what
   was in force when. breaks is the line breaks they made. 'good' is HC_LIVE_AT.up or more over what as many carries bring a side against its
   equal, each on the shape and style it was made on (the model's own odds, hcmTac), 'poor' HC_LIVE_AT.down or more under it, else 'even'; null
   before HC_LIVE_AT.some of them: too little to say. */
function hcTacWorking(events, at, tacs) {
  const push = tacs.tac.push, ours = push === 'centre' ? null : hcPushed(push), odds = tacs.spells.map(s => { const P = hcmTac(s.tac); return HCM_SIG(HCM.lb.base + P.lb + HCM.tac.open*P.open*P.own); });
  let runs = 0, breaks = 0, due = 0, k = 0;
  for (let i = tacs.from; i < at; i++) {
    const e = events[i]; while (k + 1 < odds.length && tacs.spells[k + 1].e <= i) k++;
    if (e.s !== 0 || !['tackle', 'break', 'error'].includes(e.k) || (ours && !ours.includes(e.n))) continue;
    runs++; due += odds[k]; if (e.k === 'break') breaks++;
  }
  if (runs < HC_LIVE_AT.some) return null;
  return { id:breaks - due >= HC_LIVE_AT.up ? 'good' : breaks - due <= -HC_LIVE_AT.down ? 'poor' : 'even', breaks, channel:push };
}
