/* ---------- the runner's moves ----------
   Goose Step, Hand-Off, Side Step and Dummy, the runner's own: up is toward the line he attacks, right is his right, whichever camera is on.
   At every level, Kids and Minis too (Gordon, 24 Dec 2026: "Implement those controls for all"). Minis is tag rugby, so it has no Hand-Off ("Ok
   yes minis no handoff"): asking for it does nothing there. The levers are MOVES.run (src/duels.js); MOVES='{"run":{"on":false}}' is the
   inputs before them for everyone, draw for draw. The youngest (matchMild) have smaller costs, and longer to press a key twice (MOVES.run.mild).
   How a move is asked for (27 Dec 2026). It was two quick pushes of the stick, and the owner could not make them on his phone: "I've been
   trying to play on mobile with a double flick for the special moves and it's not working. So I've been thinking about whether we need to use
   another button, so a button and a direction to denote a skill." Now, from the pictures he chose, one flick:
   - on the glass, of the Skill button (src/input-touch.js; Move until 1.43), while the other thumb steers; a tap of it is a Dummy;
   - on a controller, of the right stick (padFlick, src/input-devices.js); pressed in, a Dummy;
   - on a keyboard, I with a direction key (runKeyMove); I by itself, a Dummy. Two quick presses of the direction keys still make one, on
     either half of a shared keyboard too, which has no I.
   A flick is read by where it points on the screen, turned as the running stick's pushes are (stickTurn): toward the line he attacks is a
   Goose Step, back a Hand-Off, to a side a Side Step that way. The stick that runs him never makes a move, so steering never sets one off.
   Two presses: the first no longer than `tap` s, the second within `gap` s of its end, with nothing pressed between them. That history starts
   again at each new carrier, each close-up, and while Pass or Kick is held, since both aim with the run.
   What a runner is doing is kept beside him (RUN_LIVE), never on him, on the match clock. Only a human side's ringed carrier has it, so
   the CPU and AI v AI draw and play as they did. */
const RUN_LIVE = new WeakMap();                            // runner -> { id, at, s, d, lost, won }: his latest move
const RUN_PAIR = { uu:'goose', dd:'hand', rl:'stepL', lr:'stepR', ll:'dummyL', rr:'dummyR' };
const runMoves = () => MOVES.run.on;
const runNoHand = () => !!M && (M.rules.id === 'minis' || catOf(M.nat[0]) === 'minis' || !!(practice && practice.tagOnly));   // tag rugby: no Hand-Off, in a match or in a Skill Game the youngest play with tags (its sides are always men's)
const runCost = k => (matchMild() ? 1 + (k - 1)*MOVES.run.mild.cost : k);   // a cost, nearer to none for the youngest
const runTime = k => (matchMild() ? MOVES.run.mild[k] : MOVES.run[k]);      // tap and gap, longer for them
/* (24 Dec 2026, the owner) "All skill moves should have slightly decreasing effectiveness over time during the match": what a move gains, never what
   it costs, is worth a little less as the match goes on, by the share of it played, so short and long halves are alike; extra time holds at full
   time's. And "goose step yes fall but depending on difficulty": a defender who has seen a Goose Step in the last `wary.secs` falls for the
   next `wary.keep` as often, by level; forgotten at half time. Neither on Kids and Minis or in a Skill Game, and hardly on Juniors. */
const RUN_SAW = new WeakMap();                              // a defender: when he last saw a Goose Step, and in which half
const runFade = c => (practice || matchMild() ? 0 : MOVES.run.fade[levelOf(c.team)]*clamp((M.half - 1 + Math.min(1, M.clock/M.halfLen))/2, 0, 1));   // a half's Last Play is still that half's end
const runGain = (k, e) => 1 + (k - 1)*e;                    // odds or a pace, with e of its gain left
const runStepWorth = c => { const r = runNow(c); return r && r.id === 'step' ? r.e : 1; };
const runSaw = q => { const w = RUN_SAW.get(q); return !!w && w.half === M.half && M.dclock >= w.at && M.dclock - w.at < MOVES.run.wary.secs; };
function runNow(p) {                                       // the move p is still in, with how long ago it began, or null
  const r = RUN_LIVE.get(p);
  if (!r || M.ball.carrier !== p) return null;
  const u = M.dclock - r.at;
  return u >= 0 && u < 1.5 ? (r.u = u, r) : null;
}
function runPace(p) {                                      // his pace while the move lasts (maxSpeed, src/match.js): exactly 1 for everyone else
  const r = runNow(p); if (!r) return 1;
  const K = MOVES.run[r.id], u = r.u;
  if (r.id === 'goose') return u < K.stutter ? runCost(K.slow) : u < K.stutter + K.secs ? runGain(K.burst, r.e*r.b) : 1;
  if (r.id === 'hand') return r.won == null && u < K.secs ? runCost(K.slow) : 1;
  if (r.id === 'step') return u > MOVES.step.side*0.5 && u < K.secs ? runCost(K.slow) : 1;
  return r.lost && u < K.secs ? runCost(K.slow) : 1;
}
function runTackle(q, c, mode) {                           // what the move does to one tackle's odds (tackleChance, src/duels.js): 1 for everyone but a person's carrier
  const feet = mode === 'ai' && ringed(c) && !practice && runMoves() ? runTime('feet') : 1, r = runNow(c);
  return !r || mode === 'ankle' ? feet : feet*runOdds(q, c, r);
}
function runOdds(q, c, r) {
  const K = MOVES.run[r.id], u = r.u, rx = q.x - c.x, ry = q.y - c.y, ahead = rx*dirOf(c.team);
  if (r.id === 'goose') return u < K.stutter && ahead > Math.abs(ry) ? runCost(K.risk) : 1;              // caught head on in the stutter
  if (r.id === 'hand') {
    if (r.won != null) return 1;
    if (u < K.secs) return ahead < -0.3 ? runCost(K.risk) : runGain(clamp(K.odds - runPower(c, q)*K.pow, 0.3, 0.9), r.e);   // front or side; never from behind
    return u < K.secs + K.late ? runCost(K.risk) : 1;                                                        // the arm came out too soon
  }
  if (r.id === 'step') return c.side > 0 && ry*r.s > K.into ? runCost(K.risk) : 1;                         // he stepped into this man
  return r.lost && u < K.secs ? runCost(K.risk) : 1;
}
const runPower = (c, q) => (M.career ? careerAbility(c, 'power') - careerAbility(q, 'power') : powerOf(c.team) - powerOf(q.team));
function runBroke(c, k) {                                  // a tackle broken with the arm out (resolveContact, src/contact.js): the Hand-Off came off, and he keeps his pace
  const r = runNow(c);
  if (!r || r.id !== 'hand' || r.won != null || r.u >= MOVES.run.hand.secs || k.mode === 'ankle' || (k.q.x - c.x)*dirOf(c.team) < -0.3) return false;
  r.won = r.u; st('handOff' + c.team); sfx('tackle');
  return true;
}
function runHand(p) {                                      // the arm to draw: the fend of a tackle just broken, or a Hand-Off held out at the nearest man in front. { a, u } or null
  if (runNoHand()) return null;                            // Minis: no arm out, for a move or a tackle broken
  if (p.fend > 0) return { a:p.fendA, u:p.fend/0.2 };
  const r = runNow(p);
  if (!r || r.id !== 'hand' || r.won != null || r.u >= MOVES.run.hand.secs || p.down > 0 || p.bind) return null;
  let q = null, bd = 6;
  for (const o of M.players) { if (o.team === p.team || o.down > 0 || (o.x - p.x)*dirOf(p.team) < -0.3) continue; const dd = dist(o, p); if (dd < bd) { bd = dd; q = o; } }
  const face = Math.atan2(p.fy, p.fx), a = q ? Math.atan2(q.y - p.y, q.x - p.x) : face, off = Math.atan2(Math.sin(a - face), Math.cos(a - face));
  return { a:Math.abs(off) < 0.7 ? face + (off < 0 ? -0.7 : 0.7) : a, u:clamp(1 - r.u/0.1, 0, 1) };   // never straight ahead of him, where his own back hides it from the cameras behind
}

/* ---------- the moves ---------- */
const runMen = (c, far, f) => M.players.filter(q => q.team !== c.team && onFeet(q) && !(q.offside > 0) && dist(q, c) <= far && f(q));
function runBeat(q, wf, tcd) { q.wf = Math.max(q.wf, wf); q.tcd = Math.max(q.tcd, tcd); }   // wrong-footed: half pace, and no tackle for a moment. Never a man under a ring: a person is beaten by the move itself
function runGoose(c, r) {
  const K = MOVES.run.goose, lv = levelOf(c.team), v = hyp(c.vx, c.vy) || 1, edge = (paceOf(c.team) - paceOf(1 - c.team))*K.pace, W = MOVES.run.wary, mild = !!practice || matchMild();
  let n = 0;
  if (!mild && runMen(c, K.range, o => !ringed(o) && runSaw(o)).length) r.b = W.burst[lv];   // they have just seen it: nobody checks, so he gets less of a start on them
  for (const q of runMen(c, K.range, o => !ringed(o) && hyp(o.vx, o.vy) > K.moving)) {
    const dd = dist(q, c) || 1, cos = ((q.x - c.x)*c.vx + (q.y - c.y)*c.vy)/(dd*v);
    if (cos >= K.cos) continue;                            // square in front of him: he just waits for it
    if (rnd() < clamp(K.beat[lv] + edge, 0.1, 0.95)*r.e*(mild || !runSaw(q) ? 1 : W.keep[lv])) { runBeat(q, K.wf, K.tcd); n++; }
  }
  for (const q of runMen(c, W.see, o => !ringed(o))) RUN_SAW.set(q, { at:M.dclock, half:M.half });
  sfx('trip', 0.6); artStepped(c, 1, 'goose'); buzz(15, c.team);
  if (n) st('gooseWon' + c.team);
  if (n || !runMen(c, MOVES.dummy.range[1], o => !ringed(o)).length) tag(K_('Goose Step'), c.x, c.y); else tag(K_('Not Fooled'), c.x, c.y);   // always a word: the Top camera's men have no leg to see it by. A man the other player runs is never fooled by a draw, so he is no failure
}
const paceOf = t => M.nat[t].pace;
function runStep(c, r) {
  const K = MOVES.run.step, d = dirOf(c.team);
  c.side = MOVES.step.side; c.vy += r.s*K.push*runGain(r.e, K.tire);
  M.stats.steps = (M.stats.steps || 0) + 1; st('steps' + c.team);
  let q = null, bd = K.line[1];                            // the man committed on his line
  for (const o of runMen(c, K.line[1], o => (o.x - c.x)*d > 0 && Math.abs(o.y - c.y) < K.wide)) { const dd = dist(o, c); if (dd >= K.line[0] && dd < bd) { bd = dd; q = o; } }
  const won = !!q && !ringed(q) && rnd() < K.beat[levelOf(c.team)]*r.e;
  if (won) { runBeat(q, K.wf, K.tcd); st('stepWon' + c.team); }
  if (won || pressure(c) < MOVES.step.range) tag(K_('Side Step'), c.x, c.y);
  sfx('whoosh'); buzz(15, c.team); artStepped(c, r.s);
}
function runDummyTo(c, sy) {                               // the nearest team-mate he could really pass to on that side of him: level or behind, inside the age's longest pass
  const d = dirOf(c.team), far = passMax(c.team, 22); let best = null, bd = far;
  for (const q of M.players) { if (q.team !== c.team || q === c || !onFeet(q) || (q.x - c.x)*d > 0.3 || (q.y - c.y)*sy < 1.5) continue; const dd = dist(q, c); if (dd <= bd) { bd = dd; best = q; } }
  return best;
}
function runDummy(c, r) {
  const to = runDummyTo(c, r.s), k = 'sold' + c.team, was = M.stats[k] || 0, shown = dummyPass(c, to, r.e);
  r.lost = (M.stats[k] || 0) === was; c.dumAt = M.dclock;  // the try replay and the booth read a Dummy from this
  if (!shown) { const near = runMen(c, MOVES.dummy.range[1], () => true); sfx('whoosh'); if (to && near.length && near.every(q => ringed(q))) tag(K_('Dummy'), c.x, c.y); else if (pressure(c) < MOVES.dummy.range[1]) tag(K_('Not Fooled'), c.x, c.y); }   // nobody there to pass to: nobody believes it. Two Player, only the other person's man near: no draw fools him, so he is no failure
  sfx('pass', 0.6); artDummied(c, to, r.s);
}
function runGentle(c) {                                    // rules with no fend (Junior, src/data.js; no match plays them yet): the open hand keeps the nearest man in front off for a moment. Nobody is knocked or falls
  const K = MOVES.run.hand; let q = null, bd = K.reach;
  for (const o of runMen(c, K.reach, o => !ringed(o) && (o.x - c.x)*dirOf(c.team) > -0.3)) { const dd = dist(o, c); if (dd < bd) { bd = dd; q = o; } }
  if (q) { runBeat(q, K.hold, K.hold); st('handOff' + c.team); tag(K_('Hand-Off'), c.x, c.y); }
}
function runFire(t, c, pair, G) {                          // a move asked for, by its pair of presses. False when he can't make one now
  const K = MOVES.run, name = RUN_PAIR[pair], last = RUN_LIVE.get(c), d = dirOf(t);
  if (!name || (name === 'hand' && runNoHand()) || c.hold < K.since || c.side > -0.9 || (last && M.dclock - last.at < K.cd && M.dclock >= last.at)) return false;
  /* Two presses are a shape, not a stop: he goes on with the pace he had just before them, or before he let go of the keys to begin them (for
     as long as a gap may last). Not his best of the last 0.6s (24 Dec 2026): that gave back what a
     swerve or a knock had cost him, so any move, bought or not, was a free burst, and whoever made the most gained the most */
  let v = null, from = G.first == null ? -9 : G.first, i = G.V.length - 1;
  while (i >= 0 && G.V[i].t >= from) i--;
  while (i >= 0 && G.V[i].m < K.push && G.first - G.V[i].t <= runTime('gap')) from = G.V[i--].t;
  for (const h of G.V) if (h.t >= from - 0.1 && (!v || h.x*d > v.x*d)) v = h;                // his best from a tenth before that
  if (v && v.x*d > c.vx*d) { c.vx = v.x; c.vy = v.y; }
  const id = name.replace(/[LR]$/, ''), side = name.endsWith('L') ? -1 : name.endsWith('R') ? 1 : 0;
  const r = { id, at:M.dclock, s:side*d, u:0, lost:false, won:null, e:1 - runFade(c), b:1 };   // s: the side across the pitch. A runner's right is +y going up the pitch (team 0) and -y coming down it
  RUN_LIVE.set(c, r); st('run_' + name); st('run' + t);
  if (id === 'goose') runGoose(c, r); else if (id === 'step') runStep(c, r); else if (id === 'dummy') runDummy(c, r);
  else { sfx('whiff', 0.6); buzz(15, c.team); if (!M.rules.fend) runGentle(c); }   // the Hand-Off: the arm goes out, and its name comes up with the tackle it breaks
  return true;
}

/* ---------- asking for one ---------- */
const runCarrying = (t, inp) => { const c = ctrlOf(t), b = M.ball; return M.phase === 'play' && !M.cut && !!c && b.state === 'held' && b.carrier === c && !c.bind && !inp.aDown && !inp.bDown && !sideOf(t).charging; };   // his man has the ball in open play, with nothing being aimed
function runAsk(inp, v) {                                  // one flick, v its way on the screen, or null for a tap: made on the next step. False when there is nobody to make it
  const t = teamOfSeat(inp.seat);
  if (!M || t < 0 || M.paused || demoOn() || !runMoves() || !runCarrying(t, inp)) return false;
  inp.mv = v ? (v.way ? { way:v.way } : { x:v.x, y:v.y }) : { tap:true };
  return true;
}
function runWay(seat, v, d) {                              // a way on the screen in the runner's own terms, as world() turns the stick: the nearest of the four
  const k = stickTurn(seat), F = (k ? -v.y*k : v.x)*d, R = (k ? v.x*k : v.y)*d;
  return Math.abs(F) >= Math.abs(R) ? (F > 0 ? 'u' : 'd') : R > 0 ? 'r' : 'l';
}
const RUN_ONE = { u:'uu', d:'dd', l:'rl', r:'lr' };         // one flick's move, by the pair of presses that makes the same (RUN_PAIR)
/* One tap of Skill (TAPS, src/input-touch.js): the move that suits where he is being steered and who is in front of him, or null when he runs nobody. Sideways,
   a Side Step that way; a man in reach before him, a Hand-Off; straight on, a Goose Step; a stick at rest or pulled back, a Dummy. sure: the stick says so plainly */
function skillPick(seat, was) {                            // was: the way it reads now, which it leaves a little later than it came to it
  const t = teamOfSeat(seat), c = t < 0 || !M ? null : ctrlOf(t); if (!c) return null;
  const j = inputOf(t).world(), d = dirOf(t), F = j.x*d, R = j.y*d, moving = hyp(F, R) >= TAPS.rest, held = was === 'l' || was === 'r';
  if (moving && Math.abs(R) > Math.abs(F)*TAPS.side[held ? 0 : 1]) return { way:R > 0 ? 'r' : 'l', sure:Math.abs(R) > Math.abs(F) };
  if (!runNoHand() && runMen(c, MOVES.run.hand.reach + (was === 'd' ? TAPS.reach : 0), q => (q.x - c.x)*d > -0.3).length) return { way:'d' };
  return moving && F > 0 ? { way:'u', sure:Math.abs(R) < F*0.3 && was !== 'd' } : { way:'tap', sure:!moving && was !== 'd' };
}
/* What Skill reads, once a frame (updateHud): a plain change of the stick at once, a doubtful one only when the last has stood a while, so that a thumb
   near a line does not make it chatter. A tap is for the word he saw: the one before, if it has only just gone */
const SKILL_NOW = { c:null, p:null, at:0, was:null, sure:true };
const skillWay = p => (p ? p.way : 'tap');
function skillNow() {
  const S = SKILL_NOW, t = teamOfSeat(0), c = t < 0 || !M ? null : ctrlOf(t), p = skillPick(0, S.c === c && S.p ? S.p.way : null), now = performance.now();
  if (S.c !== c) Object.assign(S, { c, p, at:now, was:p, sure:true });
  else if (skillWay(p) === skillWay(S.p)) S.sure ||= !!(p && p.sure);   // come to in doubt, and now plainly meant
  else if (skillWay(S.p) === 'tap' || (p && p.sure) || now - S.at >= TAPS.word) Object.assign(S, { was:S.p, p, at:now, sure:skillWay(S.p) === 'tap' || !!(p && p.sure) });   // out of rest is never in doubt: a push from standing is no Dummy
  return S.p;
}
function skillTap() { skillNow(); const S = SKILL_NOW, p = !S.sure && performance.now() - S.at < TAPS.late ? S.was : S.p; return p && p.way !== 'tap' ? { way:p.way } : null; }
const skillName = p => (!p || p.way === 'tap' ? K_('Dummy') : p.way === 'u' ? K_('Goose Step') : p.way === 'd' ? K_('Hand-Off') : K_('Side Step'));
function runDummySide(c) {                                 // a tap's Dummy, to the side where it would do most: one with a team-mate to show it to, and of two the one that takes the defender further off his line
  const d = dirOf(c.team), up = runDummyTo(c, 1), down = runDummyTo(c, -1);
  let side = up && !down ? 1 : down && !up ? -1 : 0;
  if (!side) {
    const [lo, hi] = MOVES.dummy.range, q = runMen(c, hi, o => !ringed(o) && (o.x - c.x)*d >= -0.5 && dist(o, c) >= lo).sort((a, b) => dist(a, c) - dist(b, c))[0];   // the man dummyPass would try to sell it to
    side = q && Math.abs(q.y - c.y) > 0.5 ? Math.sign(q.y - c.y) : up && dist(up, c) <= dist(down, c) ? 1 : up ? -1 : c.y < 35 ? 1 : -1;
  }
  return side*d > 0 ? 'rr' : 'll';
}
function runCooling(c) {                                   // too soon after his last for another: the Skill button is dimmed
  const last = RUN_LIVE.get(c);
  return c.side > -0.9 || !!(last && M.dclock - last.at < MOVES.run.cd && M.dclock >= last.at);
}
function runNames(seat) {                                  // what a flick each way on the screen would be for this seat now: { u, d, l, r }, empty where there is none
  const d = dirOf(Math.max(0, teamOfSeat(seat))), out = {};
  for (const [k, v] of [['u', { x:0, y:-1 }], ['d', { x:0, y:1 }], ['l', { x:-1, y:0 }], ['r', { x:1, y:0 }]]) {
    const w = runWay(seat, v, d);
    out[k] = w === 'u' ? T_('Goose Step') : w === 'd' ? (runNoHand() ? '' : T_('Hand-Off')) : T_('Side Step');   // the name's place says which side
  }
  return out;
}

/* ---------- the keyboard ----------
   I with a direction key (one player's keys, or the lone keyboard seat's): the direction pressed while I is down, or up to RUN_KEYS.early ms
   before it, fingers being fingers. The keys go on steering him, but the one back toward his own line, which would stop him dead. */
const RUN_KEYS = { early:150 };
function runKeyMove(inp, code) {                           // a direction key pressed with I down. True when it is not to steer him too
  const d = dirOf(Math.max(0, teamOfSeat(inp.seat))), v = KEYDIR[code];
  inp.mvKey.used = true;
  runAsk(inp, { x:v[0], y:v[1] });
  return keyFwd(inp, v)*d < 0;
}
function runKeyDown(inp) {
  const k = inp.lastKey, now = performance.now(); inp.mvKey = { at:now, used:false };
  if (k && now - k.at <= RUN_KEYS.early && inp.keys.has(k.code) && runKeyMove(inp, k.code)) inp.keys.delete(k.code);
}
function runKeyUp(inp) {                                   // let go with no direction pressed: a tap, a Dummy
  const k = inp.mvKey; inp.mvKey = null;
  if (k && !k.used && performance.now() - k.at < FLICK.tap*1000) runAsk(inp, null);
}
function runKeyDir(inp, code, d) {                         // a direction key in the runner's own terms, as world() turns it
  const k = KEYDIR[code]; if (!k) return null;
  const f = keyFwd(inp, k)*d; if (f) return f > 0 ? 'u' : 'd';
  const t = stickTurn(inp.seat), a = (t ? k[0]*t : k[1])*d;
  return a > 0 ? 'r' : a < 0 ? 'l' : null;
}
function runStart(G, dir, key) {                           // a press begins: the second of a pair, or a new first one. Returns the pair
  if (G.cur) runEnd(G);
  const a = G.last, hit = a && a.t1 - a.t0 <= runTime('tap') && G.t - a.t1 <= runTime('gap') ? a.dir + dir : null, pair = hit && RUN_PAIR[hit] ? hit : null;
  if (pair) G.first = a.t0;
  G.cur = { dir, t0:G.t, t1:0, code:key, used:!!pair }; G.last = null;
  return pair;
}
function runEnd(G) { const c = G.cur; if (!c) return; c.t1 = G.t; G.last = c.used ? null : c; G.cur = null; }
function runGesture(t) {                                   // one human side, once a step, in gestureStep's place
  const inp = inputOf(t), c = ctrlOf(t), ask = inp.mv;
  inp.latPeak = null;
  let G = inp.gest; if (!G || !G.pairs) G = inp.gest = { pairs:true, who:null, n:-9, t:0, cur:null, last:null, keys:new Set(), V:[] };
  G.t += stepGap;                                          // the player's own time, whatever the match's pace
  if (!runCarrying(t, inp)) { G.who = null; inp.mv = null; return; }
  const d = dirOf(t);
  if (G.who !== c || G.n !== M.stepN - 1) { G.who = c; G.last = G.cur = null; G.V.length = 0; G.keys = new Set(inp.keys); }   // a new carry: a key already down is where he starts from, never a press
  G.n = M.stepN;
  const j = inp.world();
  G.V.push({ t:G.t, x:c.vx, y:c.vy, m:hyp(j.x, j.y) }); while (G.t - G.V[0].t > MOVES.run.look) G.V.shift();
  let pair = null;                                         // the keyboard's own: a controller's d-pad only runs
  for (const code of G.keys) if (!inp.keys.has(code)) { G.keys.delete(code); if (G.cur && G.cur.code === code) runEnd(G); }
  for (const code of inp.keys) if (!G.keys.has(code)) { G.keys.add(code); const dir = code.startsWith('Pad') ? null : runKeyDir(inp, code, d); if (dir) pair = runStart(G, dir, code) || pair; }
  if (ask && c.hold >= MOVES.run.since) {                  // asked for in his first moments on the ball, it waits for them to pass
    inp.mv = null;
    runFire(t, c, ask.tap ? runDummySide(c) : RUN_ONE[ask.way || runWay(inp.seat, ask, d)], { V:[] });   // he runs on with the pace he has: the thumb that steers him never left it
  } else if (pair) runFire(t, c, pair, G);
}
