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
function runNow(p) {                                       // the move p is still in, with how long ago it began, or null
  const r = RUN_LIVE.get(p);
  if (!r || M.ball.carrier !== p) return null;
  const u = M.dclock - r.at;
  return u >= 0 && u < 1.5 ? (r.u = u, r) : null;
}
function runPace(p) {                                      // his pace while the move lasts (maxSpeed, src/match.js): exactly 1 for everyone else
  const r = runNow(p); if (!r) return 1;
  const K = MOVES.run[r.id], u = r.u;
  if (r.id === 'goose') return u < K.stutter ? runCost(K.slow) : u < K.stutter + K.secs ? K.burst : 1;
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
    if (u < K.secs) return ahead < -0.3 ? runCost(K.risk) : clamp(K.odds - runPower(c, q)*K.pow, 0.3, 0.9);   // front or side; never from behind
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
  const K = MOVES.run.goose, lv = levelOf(c.team), v = hyp(c.vx, c.vy) || 1, edge = (paceOf(c.team) - paceOf(1 - c.team))*K.pace;
  let n = 0;
  for (const q of runMen(c, K.range, o => !ringed(o) && hyp(o.vx, o.vy) > K.moving)) {
    const dd = dist(q, c) || 1, cos = ((q.x - c.x)*c.vx + (q.y - c.y)*c.vy)/(dd*v);
    if (cos >= K.cos) continue;                            // square in front of him: he just waits for it
    if (rnd() < clamp(K.beat[lv] + edge, 0.1, 0.95)) { runBeat(q, K.wf, K.tcd); n++; }
  }
  sfx('trip', 0.6); artStepped(c, 1, 'goose'); buzz(15, c.team);
  if (n) st('gooseWon' + c.team);
  if (n || pressure(c) >= MOVES.dummy.range[1]) tag(K_('Goose Step'), c.x, c.y); else tag(K_('Not Fooled'), c.x, c.y);   // always a word: the Top camera's men have no leg to see it by
}
const paceOf = t => M.nat[t].pace;
function runStep(c, r) {
  const K = MOVES.run.step, d = dirOf(c.team);
  c.side = MOVES.step.side; c.vy += r.s*K.push;
  M.stats.steps = (M.stats.steps || 0) + 1; st('steps' + c.team);
  let q = null, bd = K.line[1];                            // the man committed on his line
  for (const o of runMen(c, K.line[1], o => (o.x - c.x)*d > 0 && Math.abs(o.y - c.y) < K.wide)) { const dd = dist(o, c); if (dd >= K.line[0] && dd < bd) { bd = dd; q = o; } }
  const won = !!q && !ringed(q) && rnd() < K.beat[levelOf(c.team)];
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
  const to = runDummyTo(c, r.s), k = 'sold' + c.team, was = M.stats[k] || 0, shown = dummyPass(c, to);
  r.lost = (M.stats[k] || 0) === was; c.dumAt = M.dclock;  // the try replay and the booth read a Dummy from this
  if (!shown) { sfx('whoosh'); if (pressure(c) < MOVES.dummy.range[1]) tag(K_('Not Fooled'), c.x, c.y); }   // nobody there to pass to: nobody believes it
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
  let v = null;                                            // the pushes are a shape, not a stop: he goes on with the pace he had before them, as the old Dummy did
  for (const h of G.V) if (!v || h.x*d > v.x*d) v = h;
  if (v && v.x*d > c.vx*d) { c.vx = v.x; c.vy = v.y; }
  const id = name.replace(/[LR]$/, ''), side = name.endsWith('L') ? -1 : name.endsWith('R') ? 1 : 0;
  const r = { id, at:M.dclock, s:side*d, u:0, lost:false, won:null };   // s: the side across the pitch. A runner's right is +y going up the pitch (team 0) and -y coming down it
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
  const pair = hit && RUN_PAIR[hit] ? hit : null; G.past = a;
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
/* The thumb on the glass, read from where it was last at rest and not from the ring: the ring follows a long flick (onStickMove), so the
   thumb back where it began read as pushed the other way, and one long flick was a Side Step to the wrong side (24 Dec 2026). bx, by is the
   rest: where the thumb came down, where it was as the carry began, or where it has since stayed within `still` px for longer than a push may
   last. A first push counts only from a thumb that had settled there (arm), so a weave, which never settles, is steering. */
function runThumb(inp, G, fresh) {
  const K = MOVES.run.thumb, x = inp.px, y = inp.py;
  if (fresh || G.no !== inp.grabs) { G.no = inp.grabs; if (fresh) { inp.bx = x; inp.by = y; } G.sx = inp.bx; G.sy = inp.by; G.st = 0; G.near = 0; G.arm = !fresh; }
  if (hyp(x - G.sx, y - G.sy) > K.still) { G.sx = x; G.sy = y; G.st = 0; } else G.st += stepGap;
  if (G.st > runTime('tap') && hyp(G.sx - inp.bx, G.sy - inp.by) > K.still) { inp.bx = G.sx; inp.by = G.sy; G.cur = G.last = null; }   // held there: that is where he rests it now
  G.near = hyp(x - inp.bx, y - inp.by) <= K.still ? G.near + stepGap : 0;
  if (G.near >= K.settle) G.arm = true;
  const dx = x - inp.bx, dy = y - inp.by, m = Math.max(STICK_R, hyp(dx, dy));
  return { x:dx/m, y:dy/m };
}
function runGesture(t) {                                   // one human side, once a step, in gestureStep's place
  const inp = inputOf(t), c = ctrlOf(t), b = M.ball, S = sideOf(t); let pk = inp.pk;
  inp.pk = null; inp.latPeak = null;
  let G = inp.gest; if (!G || !G.pairs) G = inp.gest = { pairs:true, rest:true, who:null, n:-9, t:0, cur:null, last:null, keys:new Set(), V:[] };
  G.t += stepGap;                                          // the thumb's own time, whatever the match's pace
  const carrying = M.phase === 'play' && !!c && b.state === 'held' && b.carrier === c && !c.bind && !inp.aDown && !inp.bDown && !S.charging;
  if (!carrying) { G.who = null; return; }
  const d = dirOf(t), fresh = G.who !== c || G.n !== M.stepN - 1, tn = stickTurn(inp.seat), turn = p => (tn ? { x:-p.y*tn, y:p.x*tn } : p);
  G.touch = inp.stickId != null && !inp.keys.size;
  const j = G.touch ? turn(runThumb(inp, G, fresh)) : inp.world();
  if (fresh) {                // a new carry: whatever is already pushed or held is where he starts from, never a tap
    G.who = c; pk = null; G.last = null; G.cur = null; G.V.length = 0; G.keys = new Set(inp.keys);
    if (!inp.keys.size) runFeed(G, j.x*d, j.y*d);
    if (G.cur) G.cur.used = true;
  }
  G.n = M.stepN;
  G.V.push({ t:G.t, x:c.vx, y:c.vy }); while (G.t - G.V[0].t > MOVES.run.look) G.V.shift();
  let pair = null;
  for (const code of G.keys) if (!inp.keys.has(code)) { G.keys.delete(code); if (G.cur && G.cur.code === code) runEnd(G); }
  for (const code of inp.keys) if (!G.keys.has(code)) { G.keys.add(code); const dir = runKeyDir(inp, code, d); if (dir) pair = runStart(G, dir, code) || pair; }
  if (!inp.keys.size) {
    if (pk && hyp(pk.x, pk.y) > hyp(j.x, j.y) + 0.15) { const q = turn(pk); pair = runFeed(G, q.x*d, q.y*d); }   // a flick over between two steps: its furthest point first, then where the thumb is now
    pair = runFeed(G, j.x*d, j.y*d) || pair;
  }
  if (pair) runFire(t, c, pair, G);
}
