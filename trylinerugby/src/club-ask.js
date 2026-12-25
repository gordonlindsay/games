/* =========================================================
   A club's dilemmas (the owner, 24 Dec 2026: "Build all eight"; docs/head-coach/Club mode plan.md, "Club dilemmas"): before some league games a
   question comes up on its own screen (src/ui-club-ask.js), two answers each, what each does shown before you pick.

   The rules, all of them here (the numbers are in CLUBQ):
   - Six a season for adults and Juniors, three where nothing is booked (Kids and Minis): there no money, and both answers do good. The rounds
     and the order of the cards follow from the club's seed and the year (a hash, never rnd()), so a reload shows the same one. Never before
     the first game, never two rounds running, no card twice a season.
   - A card comes up only when it makes sense: a broken bus before an away game, a bog before a home one, a rest for a star due one, a price
     only where the club has the money. With none that does, the round has no question.
   - What an answer moves: the squad's mood for the next game (CLUBQ.mood of the most a mood can be, inside the limit in hcMoodNow, src/coach.js);
     the seven's Stamina for it (CLUBQ.stam of a pip, hcBlend); a player's form by a step, his fitness, or a game off; twice the chance of a
     knock in it (clubCare, src/club-works.js); a youngster's growth over the year (clubYearEnd); the money (the ledger's Photo Day and Extras).
   - The rules never stop a game: one played unanswered (a check playing straight through) passes the question by and nothing
     happens. The hub shows it first, so you are always asked when you play a season game by game.
   - Skip Ahead's Automatic stops for each and carries on from the answer (src/ui-club.js; the owner, 25 Dec 2026). The longer runs the checks use
     (clubSkip to a season's end or years on) are never asked.

   The save, job.ask: { y the year, used:[card ids], at the last round asked about, now:{ r, id, who, young } the question waiting, r the round
   the effects are for with mood, stam, bog and off (the player given it off), grow:{ y, id } }. None until the first question.
   ========================================================= */
const CLUBQ = { n:6, kids:3, mood:0.25, stam:0.05, bog:2, grow:1.25, rest:5, senior:27, young:21,
  cost:{ bus:0.18, bog:0.27, dinner:0.18 }, photo:0.27 };   // money in W, the level's own unit (clubUnit): about 100 and 150 Ovals at the bottom, more each level up
/* Each card: its question, two answers { name, fx }, when it can come up (can: { job, f the next game, kids, men the seven, who }) and who it is
   about (who). fx: mood (1, -1, 0 none said), stam, cost, gain, form:[who, step], fit (that player tired), off (a game off), bog, grow. kids: on Kids too, its
   answers there (kfx). */
const CLUB_ASKS = [
  { id:'rest', q:K_('{0} Wants a Rest'), who:'star', opts:[{ name:K_('Give a Rest'), fx:{ off:1 } }, { name:K_('Play On'), fx:{ mood:-1 } }] },
  { id:'photo', q:K_('Photo Day or Training?'), who:'any', kids:1, opts:[{ name:K_('Photo Day'), fx:{ gain:'photo' }, kfx:{ mood:1 } }, { name:K_('Training'), fx:{ mood:1 }, kfx:{ form:['who', 1] } }] },
  { id:'bus', q:K_('The Team Bus Breaks Down'), opts:[{ name:K_('Hire Another'), fx:{ cost:'bus', mood:0 } }, { name:K_('Share Cars'), fx:{ mood:-1 } }] },
  { id:'school', q:K_('A School Asks for a Coach'), who:'any', kids:1, opts:[{ name:K_('Send {0}'), fx:{ mood:1, fit:1 }, kfx:{ mood:1 } }, { name:K_('Train Together'), fx:{ stam:1 }, kfx:{ stam:1 } }] },
  { id:'bog', q:K_('The Pitch Is a Bog'), opts:[{ name:K_('Repair It'), fx:{ cost:'bog' } }, { name:K_('Play On It'), fx:{ bog:1 } }] },
  { id:'dinner', q:K_('Team Dinner or Early Night?'), kids:1, opts:[{ name:K_('Team Dinner'), fx:{ cost:'dinner', mood:1 }, kfx:{ mood:1 } }, { name:K_('Early Night'), fx:{ stam:1 }, kfx:{ stam:1 } }] },
  { id:'mentor', q:K_('{0} Offers to Help {1}'), who:'senior', opts:[{ name:K_('Say Yes'), fx:{ grow:1, form:['who', -1] } }, { name:K_('Say No'), fx:{ form:['who', 1] } }] },
  { id:'extra', q:K_('Extra Session or Rest?'), who:'form', opts:[{ name:K_('Extra Session'), fx:{ form:['who', 1] } }, { name:K_('Rest'), fx:{ stam:1 } }] },
];
const clubAskOf = id => CLUB_ASKS.find(d => d.id === id) || null;
const clubAskKind = job => clubMoneyBand(job) === 'none' || !clubBooks(job) || hcKidsOn();   // Kids and Minis: no money, only good results
/* A price or a photo day's money, in Ovals: the level's, to a round figure. */
const clubAskMoney = (job, k) => { const v = (k === 'photo' ? CLUBQ.photo : CLUBQ.cost[k])*clubUnit(job), step = v < 400 ? 10 : Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.max(step, Math.round(v/step)*step); };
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
const clubAskOrder = job => CLUB_ASKS.map(d => [clubIdHash(`${job.seed}/${job.year}/card/${d.id}`), d]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
/* Whether a card fits the next game, and who it is about: { who, young } (ids or null), or null when it does not. */
function clubAskFits(job, d, f, kids) {
  if (kids && !d.kids) return null;
  const s = hcSheet(job), men = s ? s.xi.map(id => hcMan(job, id)).filter(Boolean) : [], home = f.home === f.user, h = clubIdHash(`${job.seed}/${job.year}/${f.round}/${d.id}`);
  if (men.length < HC.xi) return null;
  const best = men.slice().sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id), pay = k => job.funds >= clubAskMoney(job, k);
  if (d.id === 'rest') { const m = best.slice(0, 3).find(x => (x.rs | 0) >= CLUBQ.rest); return m && hcFreeCount(job) > HC.xi + 1 ? { who:m.id, young:null } : null; }
  if (d.id === 'bus' && (home || !pay('bus'))) return null;
  if (d.id === 'bog' && (!home || !pay('bog') || !clubYourGames(job).some(g => g.r > f.round))) return null;   // the season's last game brings no knocks
  if (d.id === 'dinner' && !kids && !pay('dinner')) return null;
  if (d.id === 'mentor') {
    const old = men.filter(m => m.age >= CLUBQ.senior && m.form === 0), kid = job.pool.filter(m => m.age <= CLUBQ.young && m.pot > 0 && !men.includes(m));
    return old.length && kid.length ? { who:old[h % old.length].id, young:kid[(h >>> 8) % kid.length].id } : null;
  }
  if (d.who) { const ok = men.filter(m => (d.id === 'extra' || kids ? m.form === 0 : true) && !(m.fit | 0)); return ok.length ? { who:ok[h % ok.length].id, young:null } : null; }
  return { who:null, young:null };
}
/* The question waiting before the next game, drawn once and kept in the save: { r, id, who, young }, or null. */
function clubAskNow(job) {
  if (practice || !job || job.stage !== 'tests' || job.live) return null;
  const f = clubAhead(job); if (!f) return null;
  const A = job.ask && job.ask.y === job.year ? job.ask : { used:[], at:-1 }, kids = clubAskKind(job);
  let keep = false;                                    // an adults' card waiting while on Kids: another is shown in its place, and it stays for later
  if (A.now && A.now.r === f.round) { const d = clubAskOf(A.now.id); keep = !!d && kids && !d.kids; if (d && !keep && (A.now.who == null || hcMan(job, A.now.who)) && (A.now.young == null || hcMan(job, A.now.young)) && clubAskPays(job, d, kids)) return A.now; }
  else if (A.at >= f.round || !clubAskRounds(job).includes(f.round)) return null;
  for (const d of clubAskOrder(job)) {
    if (A.used.includes(d.id)) continue;
    const w = clubAskFits(job, d, f, kids); if (!w) continue;
    if (keep) return { r:f.round, id:d.id, ...w };
    job.ask = { ...(job.ask && job.ask.grow ? { grow:job.ask.grow } : null), y:job.year, used:A.used.slice(), at:A.at, now:{ r:f.round, id:d.id, ...w } };
    return job.ask.now;
  }
  return null;
}
const clubAskPays = (job, d, kids) => kids || d.opts.every(o => !o.fx.cost || job.funds >= clubAskMoney(job, o.fx.cost));
const clubAskFx = (job, o) => (clubAskKind(job) ? o.kfx || o.fx : o.fx);
/* The answer picked, 0 or 1: what it does, at once. True when it was taken. */
function clubAskPick(i) {
  const job = clubJob, q = clubAskNow(job), d = q && clubAskOf(q.id), o = d && d.opts[i];
  if (!o) return false;
  const fx = clubAskFx(job, o), who = q.who == null ? null : hcMan(job, q.who), A = job.ask;
  A.used.push(d.id); A.at = q.r; A.r = q.r; for (const k of ['now', 'mood', 'stam', 'bog', 'off']) delete A[k];
  if (fx.mood) A.mood = fx.mood;
  if (fx.stam) A.stam = 1;
  if (fx.bog) A.bog = 1;
  if (fx.cost) clubBook(job, 'extras', clubAskMoney(job, fx.cost));
  if (fx.gain) clubBook(job, 'photo', clubAskMoney(job, fx.gain));
  if (fx.form && who) who.form = clamp((who.form | 0) + fx.form[1], -1, 1);
  if (fx.fit && who) who.fit = Math.max(who.fit | 0, 1);
  if (fx.grow && q.young != null) A.grow = { y:job.year, id:q.young };
  if (fx.off && who) { who.knock = true; A.off = who.id; hcCarry(job); }   // out of the seven for the one game, as after a knock, his shirt kept for him (hcCarry)
  save();
  return true;
}
/* ---------- what the rest of the game reads ---------- */
/* An effect for the game coming up, 0 for none (by the game's own round: a round the club sits out comes between). */
function clubAskOn(job, k) { const a = job && job.ask, f = a && a[k] && a.y === job.year ? clubAhead(job) : null; return f && f.round === a.r ? a[k] : 0; }
const clubAskMood = job => CLUBQ.mood*clubAskOn(job, 'mood');   // into the mood it kicks off with (hcMoodNow)
const clubAskStam = job => CLUBQ.stam*clubAskOn(job, 'stam');   // onto the seven's Stamina (hcBlend)
const clubAskBog = (job, r) => (job && job.ask && job.ask.y === job.year && job.ask.r === r && job.ask.bog ? CLUBQ.bog : 1);   // the chance of a knock in that round's game (clubCare)
const clubAskOff = (job, id) => !!id && clubAskOn(job, 'off') === id;   // given the game off: Rested, never a knock
const clubAskGrow = (job, m) => (job.ask && job.ask.grow && job.ask.grow.y === job.year - 1 && job.ask.grow.id === m.id ? CLUBQ.grow : 1);   // the year he was helped (clubYearEnd, the year already moved on)
/* The save's, put right: anything broken is dropped, so at worst a question is asked again. */
function clubAskClean(job, c) {
  const a = c && c.ask, int = (v, lo, hi) => hcIntOf(v, lo, hi) ?? null; if (!a || typeof a !== 'object' || Array.isArray(a) || int(a.y, 1, 9999) == null) return;
  const id = v => (Number.isInteger(v) && job.pool.some(m => m.id === v) ? v : null), out = { y:a.y, used:[...new Set((Array.isArray(a.used) ? a.used : []).filter(k => typeof k === 'string' && clubAskOf(k)))], at:int(a.at, -1, 99) ?? -1 };
  const n = a.now; if (n && typeof n === 'object' && int(n.r, 0, 99) != null && typeof n.id === 'string' && clubAskOf(n.id) && !out.used.includes(n.id)) out.now = { r:n.r, id:n.id, who:id(n.who), young:id(n.young) };
  if (out.now && (clubAskOf(out.now.id).who && out.now.who == null || (out.now.id === 'mentor' && out.now.young == null))) delete out.now;
  if (int(a.r, 0, 99) != null) { out.r = a.r; if (a.mood === 1 || a.mood === -1) out.mood = a.mood; if (a.stam === 1) out.stam = 1; if (a.bog === 1) out.bog = 1; if (id(a.off) != null) out.off = a.off; }
  if (a.grow && typeof a.grow === 'object' && int(a.grow.y, 1, 9999) != null && id(a.grow.id) != null) out.grow = { y:a.grow.y, id:a.grow.id };
  job.ask = out;
}
