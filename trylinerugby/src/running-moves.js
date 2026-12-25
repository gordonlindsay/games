/* ---------- the runner's moves ----------
   Gordon, 24 Dec 2026: "Up twice goose step / Down twice hand off / Right left side step left / Left right side step right / Left twice
   dummy left / Right twice dummy right". Directions are the runner's own whichever camera is on: up is toward the line he attacks, right
   is his right. They take the place of the Side Step's single flick and the Dummy's pull back and push on (gestureStep, src/movement.js)
   at every level, Kids and Minis too (Gordon, the same day: "Implement those controls for all"). Minis is tag rugby, so it has no Hand-Off
   ("Ok yes minis no handoff"): down twice does nothing there. The levers are MOVES.run (src/duels.js); MOVES='{"run":{"on":false}}' is
   the old inputs for everyone, draw for draw. The youngest (matchMild) have longer to make the two pushes and smaller costs (MOVES.run.mild).
   A push is the stick going past `push` within about 37 degrees of a direction, and it ends when the stick comes back under `ease` that
   way. A move is two pushes: the first no longer than `tap` s, the second begun within `gap` s of its end, with nothing pushed between
   them. So a direction held, a swerve through forward and a slow weave are steering. The thumb may lift between the two (endStick keeps
   this history, src/input-touch.js). A key or a d-pad button is a push while it is down, whatever else is held. The history starts
   again at each new carrier, each close-up, and while Pass or Kick is held, since both aim with the stick.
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
function runFire(t, c, pair, G) {                          // two pushes made a move. False when he can't make one now
  const K = MOVES.run, name = RUN_PAIR[pair], last = RUN_LIVE.get(c), d = dirOf(t);
  if (!name || (name === 'hand' && runNoHand()) || c.hold < K.since || c.side > -0.9 || (last && M.dclock - last.at < K.cd && M.dclock >= last.at)) return false;
  /* The pushes are a shape, not a stop: he goes on with the pace he had just before them, or before he eased the stick to begin them (a thumb
     that comes back to the middle first, for as long as a gap may last). Not his best of the last 0.6s (24 Dec 2026): that gave back what a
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

/* ---------- reading the pushes ---------- */
function runKeyDir(inp, code, d) {                         // a direction key in the runner's own terms, as world() turns it
  const k = KEYDIR[code]; if (!k) return null;
  const f = keyFwd(inp, k)*d; if (f) return f > 0 ? 'u' : 'd';
  const t = stickTurn(inp.seat), a = (t ? k[0]*t : k[1])*d;
  return a > 0 ? 'r' : a < 0 ? 'l' : null;
}
function runStart(G, dir, key) {                           // a push begins: the second of a pair, or a new first one. Returns the pair
  if (G.cur) runEnd(G);
  const a = G.last, hit = a && a.key === !!key && a.t1 - a.t0 <= runTime('tap') && G.t - a.t1 <= runTime('gap') ? a.dir + dir : null;
  const pair = hit && RUN_PAIR[hit] && (!G.touch || G.home) ? hit : null; G.past = a; G.home = false;
  if (pair) G.first = a.t0;
  G.cur = { dir, t0:G.t, t1:0, key:!!key, code:key || null, used:!!pair || (G.touch && !G.arm) }; G.last = null; G.arm = false;
  return pair;
}
function runEnd(G) { const c = G.cur; if (!c) return; c.t1 = G.t; G.last = c.used ? null : c; G.cur = null; }
const RUN_VEC = { u:[1, 0], d:[-1, 0], r:[0, 1], l:[0, -1] };
function runFeed(G, F, R) {                                // one stick sample, F up his run and R to his right
  const K = MOVES.run, m = hyp(F, R);
  if (G.cur && !G.cur.key) { const v = RUN_VEC[G.cur.dir]; if (F*v[0] + R*v[1] < K.ease) runEnd(G); }
  if (m < K.ease) G.rest = true;
  if (m < K.push) return null;
  const dir = F >= K.cone*m ? 'u' : F <= -K.cone*m ? 'd' : R >= K.cone*m ? 'r' : R <= -K.cone*m ? 'l' : null;
  if (!dir || (G.cur && (G.cur.key || G.cur.dir === dir))) return null;
  const via = !G.touch && dir !== 'u' && G.via && G.via.dir === dir ? G.via : null;   // the same side again, by way of forward: two pushes that way (left, on, left), as a thumb running on makes them
  if (via) { runEnd(G); G.last = via; } G.via = null;
  const pair = runStart(G, dir);
  if (dir === 'u' && !G.rest) { G.cur.used = true; if (G.past) G.via = G.past; }   // swung back to forward from a swerve: he is running on, not tapping up
  G.rest = false;
  return pair;
}
/* The thumb on the glass (24 Dec 2026). The ring follows a long flick (onStickMove), so read from the ring the thumb back where it began was
   pushed the other way, and one long flick left was a Side Step right. It is read from two places at once, and either may make the pair:
   - H, where he holds it: where the thumb came down, where it was as the carry began, or where it has since stayed within `still` px for
     longer than a push may last;
   - R, the ring's middle as it was before these flicks dragged it, where How to Play draws the pushes from.
   Going from one to the other is easing off, or running on, and never a push, unless the thumb goes `past` px beyond. A thumb that stops in the
   middle holds it there. A first push counts only from a thumb at rest: settled there, or eased back to the middle from a hold. A weave is
   never at rest, so it is steering. Returns the pair. */
function runThumb(inp, G, fresh, pk, dirs) {
  const K = MOVES.run.thumb, tap = runTime('tap'), x = inp.px, y = inp.py, far = (a, b) => hyp(a.x - b.x, a.y - b.y), reader = arm => ({ touch:true, arm, home:arm, out:0, rest:true, cur:null, last:null, t:0 });
  let A = G.thumb;
  if (fresh || !A || A.no !== inp.grabs) {
    if (A) runLift(G); const was = fresh || !A ? null : A.h.last || A.r.last;   // off the glass and on again: a push made before it still counts as the first
    const R = { x:inp.ox, y:inp.oy }, H = fresh ? { x, y } : { x:inp.bx, y:inp.by };
    A = G.thumb = { no:inp.grabs, H, R, S:{ ...H }, st:0, atH:0, atR:0, off:fresh && far(H, R) > K.still ? 9 : 0, h:reader(!fresh), r:reader(!fresh) };
    A.h.last = A.r.last = was;
  }
  const P = { x, y }, ring = { x:inp.ox, y:inp.oy };
  if (far(P, A.S) > K.still) { A.S = P; A.st = 0; } else A.st += stepGap;
  if (A.st > tap && far(A.S, A.H) > K.still) { A.H = P; A.h = reader(false); A.r = reader(false); A.atH = 0; }      // held here now, and what the middle read of the way here was no push
  if (far(P, A.H) <= K.still) { A.atH += stepGap; A.offH = 0; } else { A.atH = 0; A.offH = (A.offH || 0) + stepGap; }
  if (A.atH >= K.settle) A.h.arm = true; else if (A.offH > tap) A.h.arm = false;
  A.away = A.atH || A.atR ? 0 : (A.away || 0) + stepGap;
  if ((A.st > tap || A.away > tap) && far(ring, A.R) > 1 && far(P, ring) > K.still) { A.R = ring; A.r = reader(false); A.off = 9; }   // a hold or a long pull, no flick: the middle is where the ring is now
  if (far(P, A.R) <= K.still) {
    A.atR += stepGap;
    if (A.off > tap || A.atR >= K.settle) A.r.arm = true;
    if (A.atR >= K.stop) { A.off = 0; if (far(A.H, A.R) > K.still) { A.H = { ...A.R }; A.h = reader(true); } }
  } else { if (A.atR) A.off = 0; A.atR = 0; A.off += stepGap; if (A.off > tap) A.r.arm = false; }
  inp.bx = A.H.x; inp.by = A.H.y;
  const read = (g, O, Q, p) => {                           // where p is from O, as the stick would have it; nothing on the way to Q
    const dx = p.x - O.x, dy = p.y - O.y, m = hyp(dx, dy), q = far(O, Q); g.t = G.t;
    // back where these pushes start from, near enough for how far out it went: judged on the way from the last sample, as one fast sweep jumps the middle between two frames
    const w0 = g.at || { x:dx, y:dy }, sx = dx - w0.x, sy = dy - w0.y, l2 = sx*sx + sy*sy, k = l2 ? clamp(-(w0.x*sx + w0.y*sy)/l2, 0, 1) : 0, near = hyp(w0.x + sx*k, w0.y + sy*k);
    g.at = { x:dx, y:dy }; g.out = Math.max(g.out, m); if (near <= Math.max(K.still, g.out*0.35)) { g.home = true; g.out = m; }
    if (q > K.still && m > 0) { const a = (dx*(Q.x - O.x) + dy*(Q.y - O.y))/q; if (a >= MOVES.run.cone*m && a < q + K.past) { if (g === A.r && a > q - K.still && !A.over && q >= MOVES.run.push*STICK_R) A.to = { t0:A.to ? A.to.t0 : G.t, t1:G.t, x:dx/m, y:dy/m, arm:A.to ? A.to.arm : g.arm }; return runFeed(g, 0, 0); } }
    if (g === A.r && m > K.still) { A.to = A.wait = null; A.over = true; }   // further, or another way: a push of its own, all the way back
    const w = dirs({ x:dx/Math.max(STICK_R, m), y:dy/Math.max(STICK_R, m) }); return runFeed(g, w.x, w.y);
  };
  /* From the middle to H and back again: a push up, say, by a thumb that had been held forward. The way back tells it from running on, so it
     counts then: at once as the first of a pair, and as the second when the thumb has stopped in the middle (a pull back from H goes on) */
  const there = () => {
    const g = A.r, to = A.to; if (far(P, A.R) > K.still) return; A.over = false; if (!to) return; A.to = null; if (g.cur || to.t1 - to.t0 > tap) return;
    const w = dirs(to), C = MOVES.run.cone, dir = w.x >= C ? 'u' : w.x <= -C ? 'd' : w.y >= C ? 'r' : w.y <= -C ? 'l' : null, was = g.last; if (!dir) return;
    if (was) { if (RUN_PAIR[was.dir + dir] && was.t1 - was.t0 <= tap && to.t0 - was.t1 <= runTime('gap')) { A.wait = was.dir + dir; A.first = was.t0; } g.last = null; }
    else if (to.arm) { g.last = { dir, t0:to.t0, t1:to.t1, key:false }; g.arm = false; }
  };
  const mid = far(A.H, A.R) <= K.still; if (mid) A.h.at = { x:P.x - A.H.x, y:P.y - A.H.y };   // he rests it in the middle: that is where he holds it now, and only the middle is read. Where he is from the hold is kept up all the same, for the next leg to be judged from
  let a = null, b = null;
  if (pk && pk.at && far(pk.at, P) > 0.15*STICK_R) { a = mid ? null : read(A.h, A.H, A.R, pk.at); b = read(A.r, A.R, A.H, pk.at); }   // a flick over between two steps: its furthest point first
  a = (mid ? null : read(A.h, A.H, A.R, P)) || a; b = read(A.r, A.R, A.H, P) || b; there();
  if (!a && !b && A.wait && A.atR >= K.settle) { b = A.wait; A.wait = null; A.r.first = A.first; }
  if (!a && !b) return null;
  for (const g of [A.h, A.r]) { g.last = null; if (g.cur) g.cur.used = true; }
  G.first = a ? A.h.first : A.r.first;
  return a && b && a !== b ? null : a || b;
}
function runLift(G) { const A = G.thumb; for (const g of [A.h, A.r]) { g.t = G.t; runEnd(g); } }   // the thumb off the glass ends its push
function runGesture(t) {                                   // one human side, once a step, in gestureStep's place
  const inp = inputOf(t), c = ctrlOf(t), b = M.ball, S = sideOf(t); let pk = inp.pk;
  inp.pk = null; inp.latPeak = null;
  let G = inp.gest; if (!G || !G.pairs) G = inp.gest = { pairs:true, rest:true, who:null, n:-9, t:0, cur:null, last:null, keys:new Set(), V:[] };
  G.t += stepGap;                                          // the thumb's own time, whatever the match's pace
  const carrying = M.phase === 'play' && !!c && b.state === 'held' && b.carrier === c && !c.bind && !inp.aDown && !inp.bDown && !S.charging;
  if (!carrying) { G.who = null; return; }
  const d = dirOf(t), fresh = G.who !== c || G.n !== M.stepN - 1, tn = stickTurn(inp.seat), turn = p => (tn ? { x:-p.y*tn, y:p.x*tn } : p);
  const thumb = !inp.keys.size && (inp.stickId != null || !!(pk && pk.at && G.thumb && G.thumb.no === inp.grabs));   // a thumb lifted since the last step still made its last movement
  /* (25 Dec 2026) A finger or a palm left on the glass took the reading for as long as it lay there, so a controller steered him and none of its
     moves came. The thumb has its own two readers (runThumb), so with a finger down G reads the pad's stick beside them, and nothing of the
     finger's: what a finger does is read as it was, and G goes on from the same push when it lifts */
  const j = inp.world(), stick = !inp.keys.size, p = thumb && !inp.padStick ? { x:0, y:0 } : j;
  if (G.thumb && inp.stickId == null && !thumb) runLift(G);
  if (fresh) {                                             // a new carry: whatever is already pushed or held is where he starts from, never a tap
    G.who = c; pk = null; G.last = G.cur = G.via = G.past = null; G.V.length = 0; G.keys = new Set(inp.keys);
    if (stick) runFeed(G, p.x*d, p.y*d);
    if (G.cur) G.cur.used = true;
  }
  G.n = M.stepN;
  G.V.push({ t:G.t, x:c.vx, y:c.vy, m:hyp(j.x, j.y) }); while (G.t - G.V[0].t > MOVES.run.look) G.V.shift();
  let pair = null;
  for (const code of G.keys) if (!inp.keys.has(code)) { G.keys.delete(code); if (G.cur && G.cur.code === code) runEnd(G); }
  for (const code of inp.keys) if (!G.keys.has(code)) { G.keys.add(code); const dir = runKeyDir(inp, code, d); if (dir) pair = runStart(G, dir, code) || pair; }
  if (stick) {
    if (!thumb && pk && hyp(pk.x, pk.y) > hyp(j.x, j.y) + 0.15) { const q = turn(pk); pair = runFeed(G, q.x*d, q.y*d); }   // a flick over between two steps: its furthest point first, then where the thumb is now
    pair = runFeed(G, p.x*d, p.y*d) || pair;
  }
  if (thumb) pair = runThumb(inp, G, fresh, pk, p => { const q = turn(p); return { x:q.x*d, y:q.y*d }; }) || pair;   // both at once: one move, the thumb's, and `cd` keeps the other's back
  if (pair) runFire(t, c, pair, G);
}
