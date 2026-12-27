/* =========================================================
   Club mode: the news, the rival and the big games (the owner, 26 Dec 2026: "News about other clubs and major transfers and rivalries should be mentioned
   ongoing"; Skip Ahead, "Stop at big games"). The rules only, for a screen through clubNews, clubRivalOf and clubBigGame.

   - The rival (clubRivalOf): one club of your league, the same one for as long as you share it. The nearest first (clubNear: your county, then your part of the country), then of the same
     league to start with, then the closest to you in last season's table (the closest in strength, with none played); chosen again once the leagues part you, and said as a season comes.
   - Both games with them are derbies, and called it where they are near: with nobody near in the league it is only the closest to you, and the word is Rival (clubRivalWord), not Derby. CLUBN.derby more people want to come to yours (never more than the ground holds), and the squad's mood for the game
     after it is up by CLUBN.lift for a win, down by CLUBN.dip for a defeat (clubDerbyMood, inside the limit every mood shares). How it has gone between you is kept: vs.
   - A big game (clubBigGame): a derby; and from your last CLUBN.last games one whose result can settle something for you: going up, the title, going down, while you are in the race for it (clubInRace:
     inside the line, or within a win of it, or CLUBN.near points and two places). Read from the points alone, the round's other games going either way: "Win and you go up" is said, and the
     game called a decider, only where nobody else's result can stop it; one that only could settle it is the race's (Promotion Race, Relegation Battle).
   - The news (clubNews): after each of your games and as each window opens and shuts, the CLUBN.each (3) most worth reading, the season's last CLUBN.keep (30): big
     transfers and league records (each before what has gone from your shortlist, of which there is then one at most), runs, a new leader, upsets, who went up and down, bids for yours, who else
     wants a player on your shortlist, who your rival is this season and what they did, the derby to come and, once it is played, how it went. Nothing of it is saved but the transfers (src/club-moves.js), who went up and down and how far you have read: the rest is worked out
     from the results, which are the same after a reload. Minis and Kids have no transfers in it, and no talk of going down.
   The save, in job.others: rv the rival (once a season has been played), vs [won, drawn, lost, how many running: wins over 0, defeats under], last { top, up, down, rv (who your rival was) } of the league you
   were in, seen: how far the news has been read (the year times a hundred, and which of its times).
   ========================================================= */
const CLUBN = { stop:true, derby:1.15, lift:0.12, dip:0.15, last:5, win:5, near:8, each:3, keep:30, runs:[4, 6, 8, 10, 12, 15, 20], from:4, big:25 };   // stop: Skip Ahead stops before a big game (the tools of its other stops switch it off); win, near: how far off a line, in points, is still in the race for it, at any place (a win and its bonus) and at two places off; from: the rounds played before a table says anything; big: a heavy defeat, in points
const CLUB_NEWS_KIND = { derby:K_('Derby##a kind of news'), transfer:K_('Transfer##a kind of news'), result:K_('Result##a kind of news'), bid:K_('Bid##a kind of news'), rival:K_('Rival##a kind of news'), table:K_('Table##a kind of news'), list:K_('Shortlist##a kind of news') };
const CLUB_SAID = {
  sign:K_('{0} sign {1} from {2} for {3}##a transfer: a club, a player, a club or country, a fee'), record:K_('{0} sign {1} from {2} for {3}, a league record##a transfer'), nofee:K_('{0} sign {1} from {2} for no fee##a transfer'),
  bid:K_('{0} bid {1} for {2}##a club, an amount, a player of yours'), want:K_('{0} want {1}, on your shortlist##a club, a player'),
  lead:K_('{0} go top##a club, of the table'), win:K_('{0} {1}, {2} {3}. {4} wins in a row for {0}##a result, then a run'), lose:K_('{0} {1}, {2} {3}. {4} defeats in a row for {2}##a result, then a run'),
  upset:K_('{0} beat {1}, top of the table, {2}–{3}##a result'), over:K_('{0} go above you##a club, in the table'), under:K_('You go above {0}##a club, in the table'),
  heavy:K_('{0} lose {1}–{2} to {3}##a result'), beat:K_('{0} win {1}–{2} against {3}##a result'),
  next:K_('{0} next: the derby##a club, the next game'), nextOf:K_('{0} next: your rivals##a club, the next game'), theirs:K_('{0} next. They have won the last {1} against you##a club, the derby to come'), yours:K_('{0} next. You have won the last {1} against them##a club, the derby to come'),
  won:K_('You beat {0} {1}–{2} in the derby##a club, a result'), lost:K_('{0} beat you {1}–{2} in the derby##a club, a result'), drew:K_('You drew {1}–{2} with {0} in the derby##a club, a result'),
  wonOf:K_('You beat your rivals {0} {1}–{2}##a club, a result'), lostOf:K_('Your rivals {0} beat you {1}–{2}##a club, a result'), drewOf:K_('You drew {1}–{2} with your rivals {0}##a club, a result'),
  rival:K_('Your rival: {0}, Round {1}##a club, and when you first play them'), rivalNew:K_('Your new rival: {0}, Round {1}##a club, and when you first play them'),
  champ:K_('{0} are champions##a club, last season'), ups:K_('{0} and {1} go up##two clubs'), downs:K_('{0} and {1} go down##two clubs'), up:K_('{0} go up##a club'), down:K_('{0} go down##a club'),
};
/* What a big game settles, by what for: with a win for certain, with a defeat for certain, what a win could do, what a defeat could. */
const CLUB_STAKES = {
  title:[K_('Win and you are champions'), K_('Lose and the title is gone'), K_('A win could bring the title'), K_('A defeat could end your title hopes')],
  up:[K_('Win and you go up'), K_('Lose and you cannot go up'), K_('A win could send you up'), K_('A defeat could cost you promotion')],
  down:[K_('Win and you stay up'), K_('Lose and you go down'), K_('A win could keep you up'), K_('A defeat could send you down')],
};
/* A big game's name: where the result settles it for certain, and where it only could. */
const CLUB_BIG = { title:[K_('Title Decider##a big game'), K_('Title Race##a big game')], up:[K_('Promotion Decider##a big game'), K_('Promotion Race##a big game')], down:[K_('Relegation Decider##a big game'), K_('Relegation Battle##a big game')] };

/* ---------- the rival ---------- */
/* How near a club of your league is: 0 of your county, 1 of your part of the country (CLUB_PARTS, src/competitions.js), 2 of the part beside it, 3 none of these. Under 3 the two games are
   derbies in name; the rival who is only the closest to you is called a rival. */
function clubNear(job, v) {
  const mine = CLUB_COUNTY[job.id] || (job.made && job.made.id === job.id ? job.county : null), its = CLUB_COUNTY[v]; if (mine && its === mine) return 0;
  const part = (id, cty) => CLUB_PART[id] || CLUB_PART[cty + '+'] || '', a = part(job.id, mine), b = part(v, its);
  return !a || !b ? 3 : a === b ? 1 : a.split(':')[0] === b.split(':')[0] ? 2 : 3;
}
function clubRivalPick(job, table = null) {
  const i = clubYour(job); if (i < 0) return null;
  const W = clubWorld(), id = job.id, of = W.of.get(id), place = v => (table ? table.indexOf(v) : -1), me = place(id), r = rateOf(job.made && job.made.id === id ? job.made.row : clubRowOf(job, id));
  const score = v => [clubNear(job, v), of && W.of.get(v) === of ? 0 : 1, me >= 0 && place(v) >= 0 ? Math.abs(place(v) - me) : 99, Math.abs(rateOf(clubRowOf(job, v)) - r)];
  return job.chain[i].ids.filter(v => v !== id).map(v => [v, score(v)]).sort((a, b) => { for (let q = 0; q < 4; q++) if (Math.abs(a[1][q] - b[1][q]) > 1e-9) return a[1][q] - b[1][q]; return a[0] < b[0] ? -1 : 1; })[0]?.[0] || null;
}
/* Your rival's code this season, or null. */
let clubRivalKept = { key:'', id:null };
function clubRival(job) {
  if (!job || job.stage === 'sacked') return null; const O = job.others, i = clubYour(job); if (i < 0) return null;
  if (O && O.rv && O.rv !== job.id && job.chain[i].ids.includes(O.rv)) return O.rv;
  const key = [job.seed >>> 0, job.id, job.year, job.chain[i].ids.join('')].join('/'); if (clubRivalKept.key !== key) clubRivalKept = { key, id:clubRivalPick(job) };
  return clubRivalKept.id;
}
/* What a game with them is called: a derby where they are near, else a game with your rival. */
const clubRivalNear = job => { const id = clubRival(job); return !!id && clubNear(job, id) < 3; };
const clubRivalWord = job => (clubRivalNear(job) ? T_('Derby##a big game') : T_('Rival##a big game'));
/* For a screen: { id, side, won, drawn, lost, run (wins over them running; under 0, defeats), next (the derby's round to come, 1 the first, or 0) }, or null. */
function clubRivalOf(job) {
  const id = clubRival(job); if (!id) return null;
  const [won, drawn, lost, run] = (job.others && job.others.vs) || [0, 0, 0, 0], g = job.stage === 'tests' ? clubYourGames(job).find(x => x.r >= (job.round | 0) && !(job.mine && job.mine[x.r]) && x.p.includes(id)) : null;
  return { id, side:clubTeam(job, id), won, drawn, lost, run, next:g ? g.r + 1 : 0 };
}
const clubIsDerby = (job, f) => { const id = clubRival(job); return !!f && !!id && f.teams[f.opp].id === id; };
/* The derby's part in the next home crowd (clubSeats, clubTickets), and in the one being booked (clubMoneyGame). */
const clubDerbyCrowd = job => { const g = clubHomes(job)[clubNextHome(job)]; return g && g.p[1] === clubRival(job) ? CLUBN.derby : 1; };
/* What the last derby does to the mood of the game after it (hcMoodNow, src/coach.js). */
function clubDerbyMood(job) {
  const ks = Object.keys(job.mine || {}); if (job.stage !== 'tests' || !ks.length || !clubMoodOn(job)) return 0;
  const r = Math.max(...ks.map(Number)), p = (clubFixtures(job, clubYour(job))[r] || []).find(q => q.includes(job.id)); if (!p || !p.includes(clubRival(job))) return 0;
  const v = (p[0] === job.id ? 1 : -1)*(job.mine[r].hs - job.mine[r].as); return v > 0 ? CLUBN.lift : v < 0 ? -CLUBN.dip : 0;
}
/* A derby in the book (clubRecordGame): how it has gone between you. */
function clubDerbyDone(job, f, res) {
  if (!clubIsDerby(job, f)) return;
  const v = Math.sign((f.home === 0 ? 1 : -1)*(res.hs - res.as)), O = clubOthers(job), s = (O.vs || [0, 0, 0, 0]).slice(); s[v > 0 ? 0 : v < 0 ? 2 : 1] = Math.min(999, s[v > 0 ? 0 : v < 0 ? 2 : 1] + 1);
  s[3] = v > 0 ? Math.max(0, s[3]) + 1 : v < 0 ? Math.min(0, s[3]) - 1 : 0; O.rv = clubRival(job); O.vs = s;
}
/* The season's tables final and the year moved on (clubOthersYear). */
function clubNewsYear(job, end) {
  const O = clubOthers(job), i = end.you.i, T = end.tables[i] ? end.tables[i].map(r => r.id) : [], was = O.rv || null, now = clubYour(job);
  if (T.length) O.last = { top:T[0], up:end.up[i].slice(0, 2), down:(i ? end.down[i] : end.out).slice(0, 2), ...(was ? { rv:was } : null) };
  const still = was && now >= 0 && job.chain[now].ids.includes(was) ? was : clubRivalPick(job, T);
  if (still !== was) delete O.vs;
  if (still) O.rv = still; else delete O.rv;
}

/* ---------- the big games ---------- */
const clubQuiet = job => clubKindBoard(job) || !clubHasMoney(job);   // Kids and Minis: nothing said of going down
/* Are you in the race for the first k places (safe from going down, where the k are those who stay up: drop): T the table, at your place in it from 0. On the side of the line the race is for
   there is nothing to ask; from the other, near enough to it: a win off it at any place, or CLUBN.near points and two places. */
function clubInRace(T, at, k, drop) {
  const over = at < k; if (over !== !!drop) return true;
  const gap = drop ? T[at].Pts - T[k].Pts : T[k - 1].Pts - T[at].Pts, off = drop ? k - 1 - at : at - k;
  return gap <= CLUBN.win || (gap <= CLUBN.near && off < 2);
}
/* The next game, where it is a big one, or null: { round (1 the first), opp (its club's code), side, home, derby (it is with your rival, near or not), why ('title', 'up', 'down' or 'derby': the first
   of whys), whys, sure (its result settles that for certain), stakes (a line: what it settles, or how the derby has gone; '' for a first derby), name (Title Decider, Title Race, Derby, Rival), you, them (each { place, pts }, of n), left (your games after it) }. */
function clubBigGame(job, f = clubAhead(job)) {
  if (!f || f.kind !== 'club' || job.stage !== 'tests') return null;
  const derby = clubIsDerby(job, f), games = clubYourGames(job), left = games.filter(g => g.r > f.round).length, opp = f.teams[f.opp].id; if (!derby && left >= CLUBN.last) return null;
  const i = clubYour(job), T = clubTable(job, i, clubLastRound(job)), n = T.length, big = [], at = id => { const q = T.findIndex(x => x.id === id); return { place:q + 1, pts:T[q].Pts, n }; }, you = at(job.id), them = at(opp);
  if (left < CLUBN.last) {
    const fx = clubFixtures(job, i), more = new Map(T.map(x => [x.id, 0])), on = new Set((fx[f.round] || []).flat()); for (let r = f.round + 1; r < fx.length; r++) for (const id of fx[r].flat()) more.set(id, more.get(id) + 1);
    const go = clubMoves(job, i), others = T.filter(x => x.id !== job.id), P = you.pts, A = left, F = 5, of = new Map(others.map(x => [x.id, x])), count = t => others.filter(t).length;   // F: the most a game brings
    const most = x => x.Pts + F*more.get(x.id), rest = (fx[f.round] || []).filter(p => !p.includes(job.id)).map(p => p.map(id => of.get(id)));
    /* How many of the others pass a test once this round is played, at the least (Math.min) or the most: each other game won by either side or drawn, with (F, 2) all
       the bonus points there could be or (4, 0) none; theirs is what your opponent takes. */
    const after = (test, how, hi, theirs) => count(x => !on.has(x.id) && test(x, 0)) + (test(of.get(opp), theirs) ? 1 : 0)
      + rest.reduce((a, [x, y]) => a + how(...(hi ? [[F, 2], [2, F], [3, 3]] : [[4, 0], [0, 4], [2, 2]]).map(([p, q]) => (test(x, p) ? 1 : 0) + (test(y, q) ? 1 : 0))), 0);
    const settle = (why, k) => {                       // the first k places: what a win or a defeat here settles for them
      if (k < 1 || k >= n || !clubInRace(T, you.place - 1, k, why === 'down') || count(x => most(x) + (on.has(x.id) ? F : 0) >= P) < k || count(x => x.Pts > P + F*(A + 1)) >= k) return;   // settled already
      const reach = v => (x, got) => most(x) + got >= P + v, past = v => (x, got) => x.Pts + got > P + v + F*A;
      const q = after(reach(4), Math.max, true, 2) < k ? 0 : after(past(2), Math.min, false, 4) >= k ? 1 : after(reach(F), Math.min, false, 0) < k ? 2 : after(past(0), Math.max, true, F) >= k ? 3 : -1;
      if (q >= 0) big.push({ why, sure:q < 2, line:T_(CLUB_STAKES[why][q]) });
    };
    settle('title', 1); if (go.up) settle('up', go.up); if (go.down && !clubQuiet(job)) settle('down', n - go.down);
    if (big[0] && big[0].why === 'title' && you.place > 1) big.push(big.shift());   // not top: going up is the nearer
    big.sort((a, b) => b.sure - a.sure);               // and what it settles before what it could
  }
  if (derby) big.push({ why:'derby', sure:false, line:'' });
  if (!big.length) return null;
  const run = derby ? clubRivalOf(job).run : 0, B = big[0], stakes = B.line || (run <= -2 ? T_('They have won the last {0} against you', -run) : run === -1 ? T_('They won the last one') : run === 1 ? T_('You won the last one') : run >= 2 ? T_('You have won the last {0} against them', run) : '');
  return { round:f.round + 1, opp, side:f.teams[f.opp], home:f.home === f.user, derby, why:B.why, whys:big.map(x => x.why), sure:B.sure, stakes, name:B.why === 'derby' ? clubRivalWord(job) : T_(CLUB_BIG[B.why][B.sure ? 0 : 1]), you, them, left };
}
/* Which of the season's games Skip Ahead has said is a big one (job.skip.big): said once, so it goes on from there. Said is its card answered or put away (clubBigShut, src/ui-club-news.js): the
   app closed with the card up, and it stops there again. */
const clubBigKey = (job, f) => job.year*100 + f.round;
function clubBigCalls(job) { const f = CLUBN.stop ? clubAhead(job) : null; return f && !(job.skip && job.skip.big === clubBigKey(job, f)) ? clubBigGame(job, f) : null; }
function clubBigTold(job) { const f = clubAhead(job); if (f) job.skip = { ...clubSkipClean(job.skip), big:clubBigKey(job, f) }; }

/* ---------- the news ---------- */
/* The times news comes at, one after another: the season over (0), its close season (1), the season started (2) and after each of your games (3 on). */
const clubNewsAt = job => (job.stage === 'close' ? 1 : 2 + clubGames(job));
/* What the results say after each of your games: a list for each, { p (how much it is worth), kind, line, args, club }. */
let clubNewsKept = { key:'', by:[] };
function clubNewsResults(job) {
  const i = clubYour(job), last = clubLastRound(job), ks = Object.entries(job.mine || {}), key = [job.seed >>> 0, job.id, job.year, job.stage === 'close', last, clubRival(job), ks.map(([r, v]) => r + ':' + v.hs + ',' + v.as + ',' + v.ht + ',' + v.at).join(), JSON.stringify(job.drift)].join('/');
  if (clubNewsKept.key === key) return clubNewsKept.by;
  const by = [], fx = clubFixtures(job, i), rows = new Map(job.chain[i].ids.map(id => [id, { id, Pts:0, d:0, t:0, run:0 }])), rival = clubRival(job), side = id => pressSide(clubTeam(job, id).name), said = (g, p, kind, line, args, club, round) => { (by[g] = by[g] || []).push({ p, kind, line, args, club, round }); };
  let g = 0, lead = null, over = null;
  const order = () => [...rows.values()].sort((a, b) => b.Pts - a.Pts || b.d - a.d || b.t - a.t || (a.id < b.id ? -1 : 1)).map(x => x.id);
  for (let r = 0; r < last; r++) {
    const mine = !!(job.mine && job.mine[r]); if (mine) g++; const at = Math.max(1, g), was = order(), top = was[0];
    fx[r].forEach((p, f) => {
      const m = clubResult(job, i, r, f, fx), H = rows.get(m.h), A = rows.get(m.a), w = m.hs > m.as ? 1 : m.hs < m.as ? -1 : 0; H.d += m.hs - m.as; A.d += m.as - m.hs; H.t += m.ht; A.t += m.at;
      H.Pts += (w > 0 ? 4 : w ? 0 : 2) + (m.ht >= 4 ? 1 : 0) + (w < 0 && m.as - m.hs <= 7 ? 1 : 0); A.Pts += (w < 0 ? 4 : w ? 0 : 2) + (m.at >= 4 ? 1 : 0) + (w > 0 && m.hs - m.as <= 7 ? 1 : 0);
      for (const [x, v] of [[H, w], [A, -w]]) x.run = v > 0 ? Math.max(0, x.run) + 1 : v < 0 ? Math.min(0, x.run) - 1 : 0;
      if (!w || p.includes(job.id)) return;            // yours: you were there
      const [W, L, a, b] = w > 0 ? [m.h, m.a, m.hs, m.as] : [m.a, m.h, m.as, m.hs], x = rows.get(W), y = rows.get(L), riv = v => (v === rival ? 'rival' : 'result');
      if (CLUBN.runs.includes(x.run)) said(at, (W === rival ? 58 : 42) + x.run, riv(W), CLUB_SAID.win, [side(W), a, side(L), b, x.run], W, r + 1);
      else if (CLUBN.runs.includes(-y.run)) said(at, (L === rival ? 56 : 38) - y.run, riv(L), CLUB_SAID.lose, [side(W), a, side(L), b, -y.run], L, r + 1);
      else if (r >= CLUBN.from && L === top && was.indexOf(W) >= was.length - 3) said(at, 55, riv(W), CLUB_SAID.upset, [side(W), side(L), a, b], W, r + 1);
      else if (L === rival && a - b >= CLUBN.big) said(at, 50, 'rival', CLUB_SAID.heavy, [side(L), b, a, side(W)], L, r + 1);
      else if (W === rival && a - b >= CLUBN.big) said(at, 46, 'rival', CLUB_SAID.beat, [side(W), a, b, side(L)], W, r + 1);
    });
    const now = order(); if (r + 1 < CLUBN.from) { lead = now[0]; continue; }
    if (lead && now[0] !== lead && now[0] !== job.id) said(at, now[0] === rival ? 60 : 52, now[0] === rival ? 'rival' : 'table', CLUB_SAID.lead, [side(now[0])], now[0], r + 1);
    lead = now[0]; const up = rival && now.indexOf(rival) < now.indexOf(job.id); if (over != null && up !== over) said(at, 48, 'rival', up ? CLUB_SAID.over : CLUB_SAID.under, [side(rival)], rival, r + 1); over = up;
  }
  clubNewsKept = { key, by };
  return by;
}
/* The news: { list, fresh }: list the season's, the latest first, each { round (the round it came after, the derby's its own; 0 for the summer), kind (a key of CLUB_NEWS_KIND), line (its
   English phrase), args, club (its code, or null), at, of ('next' the derby to come, 'yours' your own result in one), fresh (not read yet), text } text is it in the game's language; fresh: how many are not read. */
function clubNews(job) {
  if (!job || job.stage === 'sacked' || clubYour(job) < 0) return { list:[], fresh:0 };
  const O = job.others || {}, by = new Map(), at = clubNewsAt(job), money = clubHasMoney(job), rival = clubRival(job), games = clubYourGames(job), side = id => pressSide(clubTeam(job, id).name), rnd1 = g => (g > 0 && games[g - 1] ? games[g - 1].r + 1 : 0);
  const say = (t, p, kind, line, args, club, round, o) => { if (t <= at) by.set(t, [...(by.get(t) || []), { p, kind, line, args, club, round, ...o }]); };
  const name = code => { const P = clubManOf(job, code); return P.ini + '.\u00a0' + P.s; }, from = v => { const k = v[5] || clubManOf(job, v[1]).home; return k[3] ? clubLandName(k.slice(0, 3).toUpperCase()) : side(k); };
  const near = clubRivalNear(job), derby = near ? 'derby' : 'rival';
  if (O.last) { const L = O.last, two = (ids, a, b, p) => { ids = ids.filter(id => id !== job.id); if (ids.length) say(0, p, ids.includes(L.rv) ? 'rival' : 'table', ids.length > 1 ? CLUB_SAID[a] : CLUB_SAID[b], ids.map(side), ids[0], 0); }; two(L.up, 'ups', 'up', 30); if (!clubQuiet(job)) two(L.down, 'downs', 'down', 28); if (L.top !== job.id) say(0, 32, L.top === L.rv ? 'rival' : 'table', CLUB_SAID.champ, [side(L.top)], L.top, 0); }
  { const g = games.find(x => x.p.includes(rival)); if (g) { const other = O.last && O.last.rv && O.last.rv !== rival; say(1, other ? 98 : 91, 'rival', other ? CLUB_SAID.rivalNew : CLUB_SAID.rival, [side(rival), g.r + 1], rival, 0); } }   // as a season comes: who your rival is, and when you meet
  if (money) {
    const best = new Map(), league = v => v[0] + '/' + clubLvlOf(job, v[2]); for (const v of O.mv || []) if (v[4] & 2) best.set(league(v), Math.max(best.get(league(v)) || 0, v[3]));   // two records at once in a league: the second is the record
    for (const v of O.mv || []) { const rv = v[2] === rival || (v[5] || clubManOf(job, v[1]).home) === rival, rec = v[4] & 2 && v[3] === best.get(league(v)); say(2 + v[0], (rec ? 96 + (clubLvlOf(job, v[2]) === clubLevel(job) ? 1 : 0) : v[4] & 4 ? 95 : (v[4] & 3 ? 70 : 34) + (rv ? 6 : 0)) + v[3]/1e9, v[4] & 4 ? 'list' : rv ? 'rival' : 'transfer', v[3] ? (rec ? CLUB_SAID.record : CLUB_SAID.sign) : CLUB_SAID.nofee, [side(v[2]), name(v[1]), from(v), ...(v[3] ? [{ ovals:v[3] }] : [])], v[2], rnd1(v[0]), rec || (v[4] & 3 && !(v[4] & 4)) ? { big:true } : null); }
    const open = clubWindow(job), g = open === 'mid' ? clubMidAt(job)[0] : 0, t0 = open === 'mid' ? 2 + g : 1;
    for (const w of O.want || []) say(open === 'summer' ? 1 : 2 + w[2], 97, 'list', CLUB_SAID.want, [side(w[1]), name(w[0])], w[1], open === 'summer' ? 0 : rnd1(w[2]));
    if (open) for (const b of clubBids(job)) say(b.back ? at : t0, 92 + b.amount/1e9, 'bid', CLUB_SAID.bid, [side(b.club), { ovals:b.amount }, hcName(b.m)], b.club, b.back ? rnd1(clubGames(job)) : rnd1(g));
  }
  if (job.stage !== 'close') {
    clubNewsResults(job).forEach((L, g) => { for (const x of L) say(2 + g, x.p, x.kind, x.line, x.args, x.club, x.round); });
    /* The derby to come, and once it is played how it went, the game after. Who has read that it is next has read it: once it is played that line goes, and nothing comes up into its place. */
    const f = clubAhead(job), done = clubGames(job); games.forEach((x, g) => {
      if (!x.p.includes(rival) || g > done) return;
      const m = (job.mine || {})[x.r]; if (g < done && m) { const [us, them] = x.p[0] === job.id ? [m.hs, m.as] : [m.as, m.hs], how = us > them ? 'won' : us < them ? 'lost' : 'drew'; say(3 + g, 94, derby, CLUB_SAID[near ? how : how + 'Of'], [side(rival), Math.max(us, them), Math.min(us, them)], rival, x.r + 1, { of:'yours' }); }
      const next = g === done && !!f && f.round === x.r, run = next ? clubRivalOf(job).run : 0; if (next || g < done) say(2 + g, 94, derby, run <= -2 ? CLUB_SAID.theirs : run >= 2 ? CLUB_SAID.yours : near ? CLUB_SAID.next : CLUB_SAID.nextOf, [side(rival), ...(Math.abs(run) >= 2 ? [Math.abs(run)] : [])], rival, x.r + 1, next ? { of:'next' } : { past:true });
    });
  }
  /* The best of a time's: with a record or a big transfer among them, one more off your shortlist at most (the Shortlist page has them all). */
  const pick = L => { const S = L.map((x, q) => [x, q]).sort((a, b) => b[0].p - a[0].p || a[1] - b[1]), big = S.some(([x]) => x.big), own = S.find(([x]) => x.kind === 'list'); return S.filter(s => !big || s[0].kind !== 'list' || s[0].big || s === own).slice(0, CLUBN.each).filter(([x]) => !x.past); };
  const seen = O.seen | 0, list = [...by.entries()].sort((a, b) => b[0] - a[0]).flatMap(([t, L]) => pick(L).map(([{ p, big, ...x }]) => ({ ...x, at:t, fresh:job.year*100 + t > seen, text:clubNewsText(x) }))).slice(0, CLUBN.keep);
  return { list, fresh:list.filter(x => x.fresh).length };
}
/* A piece of news in words: money as the club's is shown. */
const clubNewsText = x => pressSay({ k:x.line, v:x.args.map(v => (v && v.ovals ? clubMoneyNum(v.ovals) : v)) });
/* Read: none of it is new now. */
function clubNewsRead() {
  const job = clubJob; if (practice || !job || job.stage === 'sacked') return false;
  const n = job.year*100 + clubNewsAt(job); if (((job.others || {}).seen | 0) >= n) return false;
  clubOthers(job).seen = n; save();
  return true;
}
/* The one line for Skip Ahead's result page: the best of what came with your last game but that game's own result, which the page is, or null. */
const clubNewsTop = job => { const t = job ? clubNewsAt(job) : 0; return clubNews(job).list.find(x => x.at === t && x.of !== 'yours') || null; };
