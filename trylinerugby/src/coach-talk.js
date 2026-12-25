/* =========================================================
   Team talks as a scene (the owner, 25 Dec 2026: "I'd rather that be a question or a scenario more as a pop-out closer to a dilemma than just
   stuck at the end of the screen with a fairly plain reaction"; and on when, "When it matters"). The pop-up is src/ui-coach-talk.js; what a
   talk does, its odds, its draw and one a half are still src/coach.js's (hcHalfTalk, hcComment) and Watch's (hcWatchTalk). Here:
   - the scene: how the match stands at half time (five states, three scenes each), or why the full time is worth talking about;
   - why (hcTalkWhy): a game for the title or against the drop, a heavy win or loss, a comeback or a lead lost, an upset either way, a third
     win or loss running. None of them: no talk at all, and nothing lost by it. About one match in three (tools/coach-talks.mjs measures it);
   - how it landed: what the dressing room does, then one of the seven, each way each talk can go.
   Which words are drawn from the fixture's own seed, apart from every draw the talk or the match makes.
   ========================================================= */
/* big: points for a heavy result; back: behind (or ahead) by at half time and turned round; gap: how far apart on the cards for an upset; run: results
   running. A club's division is closer than the nations are, so less makes a game stand out there: each about one in three. */
const HC_WHY = { nation:{ big:31, back:8, gap:7 }, club:{ big:19, back:5, gap:4 }, run:3 };
const HC_HALF_SCENES = {
  up2:[K_('A big lead, and some of them think it is won.'), K_('Well clear, and the dressing room is loud.'), K_('Miles in front. The laughing has started early.')],
  up:[K_('In front, and breathing hard.'), K_('A lead to look after, and nobody will sit down.'), K_('Ahead at the break. Is it enough?')],
  level:[K_('All square. It could go either way.'), K_('Nothing in it, and the room has gone quiet.'), K_('Level at the break. They are all looking at you.')],
  down:[K_('Behind, but only just. Every face turns to you.'), K_('One score in it, and they know it.'), K_('A step behind. Somebody kicks a bottle.')],
  down2:[K_('Well behind, and the heads have dropped.'), K_('It is getting away from them. Nobody speaks.'), K_('A long way back from here, and they feel it.')],
};
const HC_FULL_SCENES = {
  title:[K_('The game for the title, and you won it.')], titleNot:[K_('The game for the title, and it got away.')],
  safe:[K_('A fight against the drop, and they stood up to it.')], safeNot:[K_('A fight against the drop, and it went wrong.')],
  bigWin:[K_('Everything came off today. The room is bouncing.'), K_('They ran away with it. The music is on already.')],
  bigLoss:[K_('A heavy defeat. Nobody looks up.'), K_('That hurt. Boots hit the floor one by one.')],
  back:[K_('Behind at the break, winners at the end.'), K_('They were beaten at half time. Look at them now.')],
  lost:[K_('Ahead at the break, and it slipped away.'), K_('They had it won, and they know it.')],
  upset:[K_('Nobody gave you a chance today. You won.'), K_('You beat a better side. They can hardly believe it.')],
  shock:[K_('Beaten by a side you should beat.'), K_('That was meant to be a win.')],
  run:[K_('Three wins running. They feel they cannot lose.'), K_('Another win. That makes three.')],
  slump:[K_('Three defeats running. The doubts are in the room.'), K_('Another defeat. That makes three.')],
};
/* What each choice sounds like, under its name. */
const HC_TALK_SAY = { keep:K_('“More of the same.”'), lift:K_('“Heads up. Go and get it.”'), demand:K_('“I expect more than that.”'),
  praise:K_('“I liked a lot of that.”'), push:K_('“We can be better than that.”'), word:K_('Take one player aside.') };
/* How it landed: [up, nothing, down] by choice, each more than one way (three at half time, which comes every match; two at full time), so a season's
   talks do not say the same thing over and over; a quiet word's own are HC_TALK_LINES' (src/coach.js). */
const HC_TALK_ROOM = {
  keep:[
    [K_('They nod, drink up and go back out calm.'), K_('No fuss. Bottles down, and straight back to it.'), K_('Quiet smiles. They know what to do.')],
    [K_('They nod. Hard to say if it went in.'), K_('They were doing that anyway.'), K_('Half of them are still getting their breath back.')],
    [K_('It falls flat. The edge has gone.'), K_('They relax, and a little too much.'), K_('They wanted more from you than that.')]],
  lift:[
    [K_('Fists on the door. They cannot wait to get out.'), K_('The noise goes up. Everybody is on their feet.'), K_('They go out at a run.')],
    [K_('A few claps, then quiet.'), K_('Some of them lift. Some of them do not.'), K_('They listen, but the legs are tired.')],
    [K_('Too much noise. They go back out tense.'), K_('They go out wound up, and rushing.'), K_('All shouting, no plan. They look lost.')]],
  demand:[
    [K_('That stings. They are up before you finish.'), K_('Jaws set. They mean to show you.'), K_('Silence, then studs on the floor. They are off.')],
    [K_('Blank faces. They have heard it before.'), K_('They take it, and say nothing.'), K_('A long silence, and nothing after it.')],
    [K_('Heads drop. Nobody looks at you.'), K_('They think that was unfair.'), K_('The room shuts down. You have lost a few.')]],
  praise:[
    [K_('Big smiles. They liked hearing that.'), K_('They sit up a little straighter.')],
    [K_('A few nods. They are packing their bags.'), K_('Kind words, soon forgotten.')],
    [K_('They look at each other. Nobody believes it.'), K_('It sounds hollow, and they can tell.')]],
  push:[
    [K_('They know what is needed next time.'), K_('They agree. Nobody is making excuses.')],
    [K_('They hear it. Nothing much changes.'), K_('Some agree. Some only want to go home.')],
    [K_('That went down badly. The room goes cold.'), K_('They wanted a thank you, not a list.')]],
};
const HC_TALK_ONE = [
  [K_('{0} is up first, clapping.'), K_('{0} gets the others going.'), K_('{0} slaps the ball and grins.')],
  [K_('{0} shrugs and ties a boot.'), K_('{0} looks at the clock.'), K_('{0} says nothing.')],
  [K_('{0} turns away.'), K_('{0} mutters to the next seat.'), K_('{0} will not meet your eye.')],
];
const hcTalkState = margin => (margin >= 15 ? 'up2' : margin > 0 ? 'up' : !margin ? 'level' : margin >= -7 ? 'down' : 'down2');
/* One of a list, by the fixture's seed and a salt: its own stream, so no draw of the talk's or the match's moves. */
const hcTalkPick = (list, seed, salt) => list[Math.floor(hcRng(((seed >>> 0) ^ salt) >>> 0)()*list.length)];
/* The same, going round by the job's matches (nth: its games so far, the same after a reload), so two talks running never read alike; with no count,
   by the seed. every: how many go by before it moves on. */
const hcTalkRound = (list, nth, seed, salt, every = 1) => (Number.isInteger(nth) ? list[(nth + Math.floor(nth/every)*(every > 1)) % list.length] : hcTalkPick(list, seed, salt));
/* The scene: half, the margin at half time; else why the full time is worth it. */
const hcTalkScene = (half, margin, why, seed, nth) => hcTalkRound(half ? HC_HALF_SCENES[hcTalkState(margin)] : HC_FULL_SCENES[why] || HC_FULL_SCENES.run, nth, seed, half ? 0x4f1bbcdc : 0x1ce4e5b9);
/* The two lines after a pick (pressLine, shown with pressSay): the dressing room, then one of the seven (men: their names), and a repeat's
   note or the squad feeling a quiet word gone wrong. said: hcHalfTalk's, hcWatchTalk's or hcComment's. */
function hcTalkLines(said, half, seed = 0, men = null, nth) {
  if (!said) return [];
  if (said.kind === 'word' && !half) {
    const L = HC_TALK_LINES, name = hcName(hcMan(hcJob(), said.id));
    return [pressLine(said.out > 0 ? L.wordUp : said.out < 0 ? L.wordDown : L.wordNone, name), ...(said.spill ? [pressLine(L.spill)] : []), ...(said.twice ? [pressLine(L.wordTwice)] : [])];
  }
  const at = said.out > 0 ? 0 : said.out < 0 ? 2 : 1, room = HC_TALK_ROOM[half ? said.id : said.kind]; if (!room) return [];
  const who = men && men.length ? hcTalkPick(men, seed, 0x6c62272e) : '';
  return [pressLine(hcTalkRound(room[at], nth, seed, 0x3b9ac9ff)), ...(who ? [pressLine(hcTalkRound(HC_TALK_ONE[at], nth, seed, 0x2f0b4c47, 3), who)] : []), ...(said.twice ? [pressLine(HC_TALK_LINES.twice)] : [])];
}

/* ---------- is full time worth talking about? ---------- */
/* Before the result goes in: what rides on the game. 'title': a World Cup final, or the last round with first place still yours to win or to
   lose; 'safe': a club's last round with the drop still open for you either way. Else null. */
function hcTalkStake(hc, f) {
  if (!hc || !f || f.kind === 'summer') return null;
  if (f.kind === 'world') { const K = careerCups(), x = K && hc.cup ? K.cupFixture(hc.cup) : null; return x && x.ko && x.label === 'Final' ? 'title' : null; }
  const MOST = 5, open = (t, i) => (i === 0 ? t[1] && t[1].Pts + MOST >= t[0].Pts : t[i].Pts + MOST >= t[0].Pts);   // a win and a bonus point
  if (f.kind === 'champ') {
    if (f.round < 4) return null;
    const t = standings(hc.season), i = t.findIndex(r => r.i === hc.season.user); return i >= 0 && open(t, i) ? 'title' : null;
  }
  const d = clubYour(hc), n = clubFixtures(hc, d).length; if (d < 0 || f.round < n - 1) return null;
  const t = clubTable(hc, d, n - 1), i = t.findIndex(r => r.id === hc.id), line = t.length - CLUB.down; if (i < 0) return null;   // the last place that stays up is line - 1
  if (open(t, i)) return 'title';
  if (d < 1 || line < 1) return null;                    // the bottom division: nowhere to drop to
  return (i >= line ? t[i].Pts + MOST >= t[line - 1].Pts : t[line].Pts + MOST >= t[i].Pts) ? 'safe' : null;
}
/* After it: what rode on it, if the last table bears it out, else null. A leader who won as well keeps the title from a side that won its last game,
   and a side that lost can still be champions or stay up: "The game for the title, and you won it" was then not so. */
function hcTalkRode(hc, f, stake, res) {
  if (!stake || !res || f.kind === 'world') return stake;
  if (f.kind === 'champ') { const t = standings(hc.season); return (t[0].i === hc.season.user) === res > 0 ? stake : null; }
  const d = clubYour(hc), t = clubTable(hc, d, f.round + 1), i = t.findIndex(r => r.id === hc.id); if (i < 0) return null;
  return (stake === 'title' ? i === 0 : i < t.length - CLUB.down) === res > 0 ? stake : null;
}
/* After it: why this full time is worth a talk (HC_FULL_SCENES' kinds), or null. ht: the score at half time, yours first (null: not known);
   run: results running, the one just played counted (3: a third win; -3: a third loss). */
function hcTalkWhy(f, r, res, ht, stake, run) {
  const W = f.kind === 'club' ? HC_WHY.club : HC_WHY.nation, m = r.us - r.them, was = ht ? ht[0] - ht[1] : 0, gap = overallOf(f.teams[f.user]) - overallOf(f.teams[f.opp]);
  if (stake && res) return stake + (res > 0 ? '' : 'Not');
  if (m >= W.big) return 'bigWin';
  if (m <= -W.big) return 'bigLoss';
  if (res > 0 && was <= -W.back) return 'back';
  if (res < 0 && was >= W.back) return 'lost';
  if (res > 0 && gap <= -W.gap) return 'upset';
  if (res < 0 && gap >= W.gap) return 'shock';
  return run === HC_WHY.run ? 'run' : run === -HC_WHY.run ? 'slump' : null;
}
/* The score at half time in a match the model played, yours first. */
function hcTalkHalfOf(model) {
  const i = model && model.events ? model.events.findIndex(e => e.k === 'half') : -1;
  return i >= 0 ? hcWatchView(model.events, i + 1).score : null;
}
