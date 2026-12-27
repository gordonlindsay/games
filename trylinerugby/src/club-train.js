/* =========================================================
   Training in Manage, the rules (the owner, 26 Dec 2026: "Incorporate training ie the training individual games for focused player or team improvement";
   shown a picture, he said yes). A club's and a nation's alike (hcJob); the page is src/ui-club-train.js.

   - One session before each of your games (trnKey: the year, the kind of match and its round), offered on the Team and Squad pages and nowhere by force.
     Six to pick from (TRN_GAMES): five Skill Games, each for the skill it is about, and Rest Day. The youngest get only the games they may play anywhere
     (practiceBarred, src/practice.js).
   - One Player: the stars are worth TRN.one of that skill, never past the potential left or the most the player can reach here (hcCap, as a year's
     growth is held), and what is gained is taken off the potential, as growth's is. So training brings on sooner, and in the skill you pick, what a player
     had in them. It is never a way past it.
     Skills are whole numbers everywhere, so the part of a point waits with the player (m.tp, in hundredths a skill) until it makes a whole one.
   - Whole Team: a lift in the one skill for the next game only (TRN.team, by the stars), onto the seven's blend as a dilemma's rest is (trnLift, from
     hcBlend, src/coach.js). Three stars are worth about what a full-time talk that lands is, and never more (tools/club-train.mjs measures them).
   - Rest Day: a little Stamina for the next game (TRN.rest), and anyone Tired or Spent is a step fresher for it.
   - Played, it is the Skill Game itself, and the session is spent as the game starts, not as it ends: leaving half way, or the app closed in the middle,
     has had its session, with no stars (trnSpend writes the save then). Finished, its stars are given and saved as its result card comes up, before Continue. Coach Takes It is one star or two, from the job's own seed for that game, so a
     reload gives the same.
   - A game played with nobody there to train for it (Skip Ahead, and with both jobs a Test week's club game) has the coach take it for the player you
     last picked, at one star (trnAuto): playing is better, and a skipper is not shut out. While they cannot (at their limit, hurt, gone), it is the same game for
     whoever has the best use of it (trnFor), with nobody left who can gain from that the next of the five, and yours again once they can. Nobody ever picked, nobody trained.
   Nothing here is drawn from the game's own chance (rnd). Kept in the save: trn { at, g, w, id, s, up, last } on the job, cleaned by trnClean, and tp.
   ========================================================= */
const TRN = {
  one:[0, 50, 100, 166],                                 // by the stars, in hundredths of a skill point: 0.3, 0.6 and 1 on the 40 to 99 a player reads (hcShown)
  team:[0, 0.03, 0.05, 0.08],                            // by the stars, in pips, for one game: a talk that lands is 0.02 on all five (HC_TALK.step of HC.mood), so 0.1, and this is never more, whichever the skill
  rest:0.05,                                             // Rest Day's Stamina, in pips, for one game
  salt:0x51ED27B9,                                       // the coach's stars, from the game's seed
};
const TRN_GAMES = [
  { id:'kick', name:K_('Kicking'), k:'kicking' },
  { id:'pass', name:K_('Create a Gap'), k:'handling' },
  { id:'cones', name:K_('Cones'), k:'pace' },
  { id:'tackle', name:K_('Tackling'), k:'power' },
  { id:'defend', name:K_('Breakaway##the skill game Defend a Breakaway'), k:'stamina' },
  { id:'rest', name:K_('Rest Day'), k:null },
];
const trnGame = id => TRN_GAMES.find(g => g.id === id) || null;
const trnOpenTo = id => !!trnGame(id) && (id === 'rest' || !practiceBarred(id));   // may this coach play it at all
const trnList = () => TRN_GAMES.filter(g => trnOpenTo(g.id));

/* ---------- whose, and when ---------- */
const trnKey = (job, f = hcAhead(job)) => (job && f && job.stage === 'tests' ? `${job.year}:${f.kind}:${f.round}` : null);
/* The session before the next game, once it is spent: { g, w, id, s, up }, or null. */
function trnNow(job) { const t = job && job.trn; return t && t.at && t.at === trnKey(job) ? t : null; }
/* Why there is no session now: 'none' (no game to come), 'busy' (that game is under way), 'locked' (the Full Game's), 'done' (had it), or null. */
function trnWhy(job) {
  if (!job || !trnKey(job)) return 'none';
  if (job.live) return 'busy';
  if (!hcOpen(job)) return 'locked';
  return trnNow(job) ? 'done' : null;
}

/* ---------- one player ---------- */
const trnRow = job => (hcIsClub(job) ? clubDevRow(job) : hcRow(hcNation(job)));
/* How many whole points of a skill (i: its place in HC_KEYS) a player can still gain here. */
const trnRoom = (job, m, i, row = trnRow(job)) => (m ? Math.max(0, Math.min(m.pot | 0, hcCap(row, m.pos, i) - m.sk[i])) : 0);
/* Who can train: the squad for the next game, anyone called up away and nobody with a knock. */
const trnMen = job => hcSquadMen(job).filter(hcFree);
/* What the stars would bring a player in a skill, in hundredths of a point: the whole of it, or what is left to gain. */
function trnWorth(job, m, i, stars, row = trnRow(job)) { const room = trnRoom(job, m, i, row); return room ? Math.min(TRN.one[stars], room*100 - ((m.tp || [])[i] | 0)) : 0; }
function trnGain(job, m, i, stars) {
  const up = trnWorth(job, m, i, stars); if (!(up > 0)) return 0;
  const tp = Array.isArray(m.tp) ? m.tp : [0, 0, 0, 0, 0], all = tp[i] + up, add = Math.floor(all/100);
  m.sk[i] += add; m.pot -= add; tp[i] = trnRoom(job, m, i) ? all - add*100 : 0;
  if (tp.some(Boolean)) m.tp = tp; else delete m.tp;
  return up;
}
const trnShown = up => Math.round(up*59/98/10)/10;       // hundredths of a skill point as the 40 to 99 a player reads, to a tenth
/* The one to offer first for a game: of those who can gain all that three stars bring (else of any who can gain), the player last picked, or the best use of it: the
   shirt that leans on the skill most, one of the seven before the bench. */
function trnFor(job, id) {
  const g = trnGame(id), i = g && HC_KEYS.indexOf(g.k); if (!g || !g.k) return null;
  const row = trnRow(job), men = trnMen(job), some = men.filter(m => trnRoom(job, m, i, row) > 0), full = some.filter(m => trnWorth(job, m, i, 3, row) >= TRN.one[3]), can = full.length ? full : some, last = can.find(m => job.trn && job.trn.last && m.id === job.trn.last[0]);
  if (last || !can.length) return last || men[0] || null;
  const xi = (hcSheet(job) || { xi:[] }).xi, worth = m => HC_W[g.k][m.pos - 1] + (xi.includes(m.id) ? 0.1 : 0);
  return can.sort((a, b) => worth(b) - worth(a) || m0(a) - m0(b))[0];
  function m0(m) { return m.age*100 + m.id; }            // level: the younger, as they have longer to use it
}

/* ---------- a session ---------- */
/* Can it be this: g a game's id, w 'one' (id: the player) or 'team'; Rest Day takes neither. */
function trnCan(job, g, w, id) {
  if (trnWhy(job) || !trnOpenTo(g)) return false;
  if (g === 'rest' || w === 'team') return true;
  const m = trnMen(job).find(x => x.id === id); return w === 'one' && !!m && trnRoom(job, m, HC_KEYS.indexOf(trnGame(g).k)) > 0;
}
/* Spent, with nothing won yet: the record as the save has it from the moment a game starts. open: its stars are still to come, in this page alone. */
let trnOpen = null;
function trnSpend(job, g, w, id) {
  if (!trnCan(job, g, w, id)) return null;
  const one = g !== 'rest' && w === 'one', last = one ? [id, g] : job.trn && job.trn.last;
  job.trn = { at:trnKey(job), g, w:g === 'rest' ? 'rest' : w, ...(one ? { id } : null), s:0, up:0, ...(last ? { last } : null) };
  trnOpen = job.trn;
  return job.trn;
}
/* Its stars, once: the record, with what it brought (up). */
function trnGive(job, stars) {
  const t = trnNow(job); if (!t || t !== trnOpen) return null;
  trnOpen = null; t.s = clamp(Math.round(+stars || 0), 0, 3);
  if (t.w === 'one') t.up = trnGain(job, hcMan(job, t.id), HC_KEYS.indexOf(trnGame(t.g).k), t.s);
  if (t.w === 'rest') for (const m of hcSquadMen(job)) if (!m.knock) m.fit = Math.max(0, (m.fit | 0) - 1);
  return t;
}
/* Coach Takes It, or Rest Day: spent and given at once, and saved. */
const trnCoachStars = job => { const f = hcAhead(job); return 1 + (hcRng((hcSeedFor(job, f.kind, f.round) ^ TRN.salt) >>> 0)() < 0.5 ? 1 : 0); };
function trnTake(job, g, w, id) {
  if (practice || !trnSpend(job, g, w, id)) return null;
  const t = trnGive(job, g === 'rest' ? 0 : trnCoachStars(job)); hcSave(); return t;
}
/* The game itself: how practiceStart is asked for it. Spent as it starts (onStart), given as it finishes (onFinish); left before it starts, nothing has happened. then: the
   page again. False when it cannot be. */
function trnPlay(job, g, w, id, then) {
  if (practice || g === 'rest' || !trnCan(job, g, w, id)) return false;
  let on = null; const give = r => { if (on && trnNow(job) === on) trnGive(job, r && !r.quit ? r.stars : 0); };   // once: trnGive's own rule
  practiceStart(g, { once:true, leaveLabel:K_('Back to Training'),
    onStart:() => { on = trnSpend(job, g, w, id); },
    onFinish:give,                                     // as the result card comes up: practiceFinish saves it
    onDone:r => { give(r); if (on) save(); trnOpen = null; if (then) then(!!on); } });
  return !!practice;
}
/* Nobody there to take it (hcSim, src/coach.js): the coach, at the game last picked, for the player it was for, or while they cannot whoever has the best use of it; and with
   nobody left who can gain from it, the next game somebody can. Who and what you picked stay as they were. */
function trnAuto(job) {
  const last = job && job.trn && job.trn.last; if (practice || !last || trnWhy(job)) return null;
  const games = [last[1], ...TRN_GAMES.filter(g => g.k && g.id !== last[1]).map(g => g.id)].filter(trnOpenTo), who = g => (g === last[1] && trnCan(job, g, 'one', last[0]) ? last[0] : (trnFor(job, g) || {}).id);
  const g = games.find(q => trnCan(job, q, 'one', who(q))); if (!g || !trnSpend(job, g, 'one', who(g))) return null;
  job.trn.last = last;
  return trnGive(job, 1);
}

/* ---------- the next game ---------- */
/* What the session adds to an ability for the game it was for, in pips. */
function trnUp(job, k) {
  const t = job && job.trn; if (!t || (t.w !== 'team' && t.w !== 'rest') || trnNow(job) !== t) return 0;
  return t.w === 'rest' ? (k === 'stamina' ? TRN.rest : 0) : trnGame(t.g).k === k ? TRN.team[t.s] : 0;
}
function trnLift(job, b) { const t = job && job.trn; if (t && t.w !== 'one') for (const k of HC_KEYS) { const up = trnUp(job, k); if (up) b[k] = clamp(b[k] + up, 1, 5); } return b; }

/* ---------- the save ---------- */
/* job.trn as saved (raw), for a job already cleaned: a session for another game keeps only who was picked last, and one who has gone since is still said, for the game they were picked for (trnAuto). */
function trnClean(raw, job) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const man = id => Number.isInteger(id) && job.pool.some(m => m.id === id), game = g => typeof g === 'string' && !!trnGame(g);
  const L = Array.isArray(raw.last) && hcIntOf(raw.last[0], 1, job.nid) != null && game(raw.last[1]) && raw.last[1] !== 'rest' ? { last:[raw.last[0], raw.last[1]] } : null;
  const ok = typeof raw.at === 'string' && /^\d{1,4}:(club|champ|summer|world):\d{1,2}$/.test(raw.at) && game(raw.g) && (raw.g === 'rest' ? raw.w === 'rest' : raw.w === 'team' || (raw.w === 'one' && man(raw.id)));
  if (ok) job.trn = { at:raw.at, g:raw.g, w:raw.w, ...(raw.w === 'one' ? { id:raw.id } : null), s:hcIntOf(raw.s, 0, 3) ?? 0, up:raw.w === 'one' ? hcIntOf(raw.up, 0, TRN.one[3]) ?? 0 : 0, ...L };
  else if (L) job.trn = { at:null, g:null, w:'one', s:0, up:0, ...L };
}
/* A player's parts of a point (hcManClean), or null: none, or not as this writes them. */
const trnParts = v => (Array.isArray(v) && v.length === HC_KEYS.length && v.every(x => Number.isInteger(x) && x >= 0 && x < 100) && v.some(Boolean) ? v.slice() : null);
