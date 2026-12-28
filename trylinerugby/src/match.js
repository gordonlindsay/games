/* =========================================================
   Match engine. World units are metres.
   x: 0..120 (dead-ball to dead-ball), try lines at 10 and 110.
   y: 0..70 touchline to touchline. Team 0 (you) attacks +x.
   ========================================================= */
let M = null;
let stepGap = 1/60;                                         // real seconds since the last step. The frame loop sets it below pace 1; a plain update(STEP) always sees 1/60
const matchPace = () => (!M || practice ? 1 : M.kids ? MATCH_PACE.kids : MATCH_PACE.match);   // real time to match time, for the frame loop and the banner's timer. A drill is 1 here: it scales its own steps (drillRate)
const dirOf = t => t === 0 ? 1 : -1;
const oppLine = t => t === 0 ? 110 : 10;
const ownLine = t => t === 0 ? 10 : 110;
const SETGAP = { ruck:1.6, scrum:5, lineout:10, penalty:10, tap:10 };
/* The sides table. Each team has an entry in M.side: whether a human plays it, which input seat that human sits in, the man
   under their ring, their Difficulty, their kick charge and their Pass press. Engine code reads these, never `team === 0`,
   `input` or `M.di`, so one player, one player as the away side (humans:[false, true]) and two player all run one path. */
const sideOf = t => M.side[t];
const isHuman = t => M.side[t].human;
const inputOf = t => (M.side[t].human ? inputs[M.side[t].seat] : null);
const ctrlOf = t => (M.side[t].human ? M.side[t].ctrl : null);
const setCtrl = (t, q) => { if (M.side[t].human && q && !(proPinned(t) && q !== M.careerP)) M.side[t].ctrl = q; };   // Pro Mode: the ring stays on your player (career-pro.js)
const levelOf = t => M.side[t].level;
const seatOfTeam = t => (M.side[t].human ? M.side[t].seat : null);   // which seat a team's human sits in, for the rumble and the ring's colour
const anyCharging = () => M.side[0].charging || M.side[1].charging;
const clearCharge = () => { for (const s of M.side) { s.charging = false; s.charge = 0; } };
const humanSlots = () => M.side.filter(s => s.human).map(s => inputs[s.seat]);   // every human's input slot
/* Balance terms are keyed by role, not by team number: a side plays the human terms or the CPU terms (cpuSpeed, cpuTackle, the
   intercept and turnover edges, the scrum and lineout rules, the CPU's kick accuracy), each at its own level (a CPU side's level is
   the human's it plays against). AI v AI and the menu demo are fair: both sides play the CPU terms (team 0 used to keep the human
   ones, because `team === 1` was the test for the CPU). */
const cpuSide = t => M.role[t] === 'cpu';
let earlyDiff = null;   // Normal's levers with EARLY.nudge, or null. Set for a match, never left over into the next.
// Keep quick matches and career on the same Adults settings. The introductory
// matches retain their existing speed and tackling help.
const adultsMatch = () => M.cpuPlan === 'team' && M.di === 1 && !M.kids && !M.demo &&
  !M.two && !M.auto && !practice;
const adultDiff = {...DIFF[1],cpuTackle:0.60,myTackle:0.53,cpuIntercept:0.135};
const diffOf = t => (M && M.international && cpuSide(t) ? INTERNATIONAL_DIFF : M && M.kids ? KIDS.diff : M && M.early && earlyDiff && levelOf(t) === M.di ? earlyDiff : adultsMatch() ? adultDiff : DIFF[levelOf(t)]);   // a Kids match (kids.js) plays both sides' terms from KIDS.diff
const CALM = { x:0, y:0, mph:0 };

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n>>16&255, n>>8&255, n&255]; }
function colorDist(a,b) { const x = hexRgb(a), y = hexRgb(b); return hyp(x[0]-y[0], x[1]-y[1], x[2]-y[2]); }
/* A team's colour for marks on the dark scoreboard and plates: the shirt, or the trim if the shirt is near black, or chalk. The two sides' are
   never alike (played through, 26 Dec 2026: navy and red hoops v red showed two red bars, England v New Zealand two white ones; one league
   pairing in twelve): each side's own two colours first, then its shirt lightened, the home side's clear of the shirt the away side wears.
   KITS off: 1.7's, each side's alone. */
const SHOW = { plate:'#0f1a12', chalk:'#f1eee4', see:60, apart:70 };
function showCol(team) {
  const ways = k => { const own = [k.fill, k.trim].filter(c => colorDist(c, SHOW.plate) >= SHOW.see); return [...(own.length ? own : [SHOW.chalk]), ...[0.4, 0.55, 0.7].map(u => mixHex(k.fill, SHOW.chalk, u)), SHOW.chalk]; };
  const pick = (k, other) => { const w = ways(k); return KITS.on && w.find(c => colorDist(c, other) >= SHOW.apart) || w[0]; };
  const home = pick(M.kit[0], M.kit[1].fill);
  return team ? pick(M.kit[1], home) : home;
}

/* The away side changes when the shirts are too alike: its change kit, then its colours swapped, then white or black. The shirt colours
   decide, as ever (the tests pin it). A split shirt (halves, quarters, 1.8) shows one half at a time side on, so it reads as either of its
   two colours: it clashes when either is near a colour the other side shows (its shirt, or either half of a split shirt). Hoops, stripes,
   sash and band read as their shirt colour, as hoops always have. A split shirt is never turned round: its colours swapped are the same
   shirt mirrored. The kit kept carries its design and third; a change kit, white or black is plain, its trim never the shirt's own colour.
   With KITS off every design is plain or hoops, so this is 1.7's rule exactly, and so is every pairing with no split shirt. A Plain
   shirt's edge (kitEdgeOf) rides on the away side's own kit, or that kit turned round, and decides nothing. */
const KIT_SPLIT = { halves:true, quarters:true };
const kitShows = (fill, trim, d) => (KIT_SPLIT[d] ? [fill, trim] : [fill]);
const kitNear = (a, b) => Math.min(...a.map(x => Math.min(...b.map(y => colorDist(x, y)))));
function awayKit(n0, n1) {
  const d0 = kitDesignOf(n0), d1 = kitDesignOf(n1), t1 = kitThirdOf(n1), e1 = kitEdgeOf(n1), split = KIT_SPLIT[d0] || KIT_SPLIT[d1];
  const plainOn = (c, other) => (!split || colorDist(c, n1.kit) >= 60 ? n1.kit : n1.trim && colorDist(c, n1.trim) >= 60 ? n1.trim : other);   // white or black: trimmed in the shirt colour, as 1.7, unless that is white or black too
  const own = [n1.kit, n1.trim, d1, t1], turned = KIT_SPLIT[d1] ? null : [n1.trim, n1.kit, d1, t1];
  const opts = [own, [n1.alt, n1.altTrim, 'plain', null], turned, ['#f2efe6', plainOn('#f2efe6', '#1c1c1c'), 'plain', null], ['#1c1c1c', plainOn('#1c1c1c', '#f2efe6'), 'plain', null]].filter(o => o && o[0] && o[1]);
  const home = kitShows(n0.kit, n0.trim, d0);
  const apart = o => (KIT_SPLIT[d0] || KIT_SPLIT[o[2]] ? kitNear(home, kitShows(o[0], o[1], o[2])) : colorDist(n0.kit, o[0]));
  /* A tie (every option sharing a colour with a split home shirt: white and black halves v white and black halves, or black and white)
     never keeps the away side in the home side's own colours by default (1.8.1): first an option that does not show exactly the colours
     the home side shows, then the shirt furthest from the home shirt, 1.7's measure, so white and black halves meet plain black as at
     e0821ce. Only a tie is moved: every pairing with no split shirt ties only between options alike on both counts, so stays as 1.7. */
  const hs = new Set(home), same = o => { const s = new Set(kitShows(o[0], o[1], o[2])); return s.size === hs.size && [...s].every(c => hs.has(c)); };
  const rank = o => [apart(o), same(o) ? 0 : 1, colorDist(n0.kit, o[0])], ahead = (a, b) => a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] > b[2])));
  let best = opts[0], br = null;
  /* Hoops show both their colours, so an away side that has to change changes into a kit clear of the hoops too, where it has one (played
     through, 26 Dec 2026: black trimmed red, away to navy and red hoops, came out in plain red). Whether it has to is the shirts' alone, as ever. */
  const clear = d0 === 'hoops' && n0.trim && apart(own) < 140 ? opts.find(o => o !== own && apart(o) >= 140 && kitNear([n0.trim], kitShows(o[0], o[1], o[2])) >= 100) : null;
  for (const o of clear ? [clear] : opts) {
    const r = rank(o);
    if (r[0] >= 140) { best = o; break; }
    if (!br || ahead(r, br)) { br = r; best = o; }
  }
  const out = { fill:best[0], trim:best[1], hoops:best[2] === 'hoops', design:best[2], third:best[3] };
  if (e1 && (best === own || best === turned)) out.edge = e1;   // its own kit, or turned round: no key otherwise, so a kit is as it was
  return out;
}
const teamOf = t => typeof t === 'number' ? NATIONS[t] : t;
function newMatch(u, c, opts) {
  const n0 = teamOf(u);
  let n1 = teamOf(c);
  const nations = isNation(n0) && isNation(n1);   // before a mirror fixture disambiguates the away code
  if (n1.id === n0.id) n1 = { ...n1, id:n1.id.slice(0, 2) + '2' };   // e.g. a team you called Farnham Minis against Farnham: this match only
  // who plays each side: [human, cpu] in one player, [false, false] for AI v AI and the demo, [true, true] in two player; tests may pass humans directly
  const humans = opts.humans || ((opts.auto || opts.demo) ? [false, false] : [true, false]);
  if (!opts.headless && !opts.demo && !opts.auto && (humans[0] || humans[1])) noGlass();   // never the demo behind the menus
  const auto = !humans[0] && !humans[1], two = humans[0] && humans[1], di = opts.diff == null ? 1 : opts.diff;   // M.di and M.diff: the match's one level, kept for the tools; the engine reads levelOf(t)
  const ease = !!(opts.early && di === 1 && !two && !auto && !opts.demo);   // the gentler start: asked for, Normal, one player, never the demo or AI v AI
  earlyDiff = null;
  if (ease) { const d = DIFF[di], o = { ...(opts.cpuPlan === 'team' ? adultDiff : d) }; for (const k in EARLY.nudge) o[k] = d[k] + EARLY.nudge[k]; earlyDiff = o; }
  M = {
    nat:[n0,n1], kit:[Object.assign({ fill:n0.kit, trim:n0.trim, hoops:kitDesignOf(n0) === 'hoops', design:kitDesignOf(n0), third:kitThirdOf(n0) }, kitEdgeOf(n0) ? { edge:kitEdgeOf(n0) } : null), awayKit(n0, n1)],
    nations, adaptive:opts.adaptive === true, cpuPlan:cpuPlan(opts.cpuPlan), cpuIdentity:cpuIdentity(n1),
    players:[], ball:{ x:60, y:35, z:0, vx:0, vy:0, vz:0, state:'dead', carrier:null, f:null, last:0, kickInfo:null },
    score:[0,0], tries:[0,0], half:1, clock:0, halfLen:opts.halfLen, diff:DIFF[di],
    hooter:false, phase:'set', set:null, goal:null, phaseCount:0, poss:0,
    firstKick: rnd() < 0.5 ? 0 : 1, auto, two, demo:!!opts.demo, champ:!!opts.champ, headless:!!opts.headless, early:ease,
    cup:typeof opts.cup === 'string' ? opts.cup : null, cupKO:typeof opts.cup === 'string' && !!opts.cupKO,   // a cup match (src/cups.js): its id, and whether it is a knockout or a Test, which the Golden Try reads
    international:!!opts.international && di === 2 && humans[0] !== humans[1],
    paused:false, over:false, cam:{ x:60, y:35 }, cut:null, surge:null,
    di, duels:auto ? 'off' : (opts.duels || 'off'), duelPending:null, dclock:0,
    duelLog:{ last:-99, lastKind:null, lastOwner:null, half:[0, 0], bonus:[false, false], fails:0 },
    stats:{ tackles:0, broken:0, passes:0, kicks:0, rucks:0, turnovers:0, pens:0, knocks:0, intercepts:0, drops:0, duels:0, duelsWon:0, duelsPerfect:0, gk:{ att:[0, 0], made:[0, 0] }, dg:{ att:[0, 0], made:[0, 0], charged:[0, 0] },
      conv:{ att:[0, 0], made:[0, 0] }, pen:{ att:[0, 0], made:[0, 0] },   // conversions and penalty goals, kept apart; drop goals stay on dg
      tk:{ att:[0, 0], made:[0, 0] }, duelN:{ att:[0, 0], won:[0, 0] }, gain:[0, 0] },   // the full-time card: tackles by the tackler's side, duels by the owner, metres gained carrying
    dropOn:[false, false], dropArmed:[false, false],   // the drop-goal label, per side: what it read on the last frame, and what it promised at the B press
    dropSeen:[null, null], dropSet:[null, null],       // the chargers the label last saw (as the hold would leave them), and the ones the press committed the cut to
    contact:null,                                      // the bind under way: { c, q, q2, mode, tier, t, T, ... }
    pressure:[0, 0], press:{ poss:null, mark:[null, null], said:[false, false] },   // PRESSURE (src/contact.js): the pressure on each side's possession, who has it, the last breakdown's mark and whether Pressure On was said
    spr:[0, 1].map(() => ({ m:1, p:null, spent:false, cue:0, tick:-9, think:0 })),   // one Sprint meter a side: its level 0..1, who is sprinting on it, and whether a hold ran it dry
    stepN:0,                                           // every update counts one, close-ups included (gestureStep reads it)
    tags:[], fx:[], stop:0, shake:0, shakeT:0.12, rt:0, // render only: on-pitch tags, impact rings, the Big Hit's hit-stop, its shake and the shake's length, the render clock
    arcade:!!opts.arcade && !auto && !opts.demo,       // On Fire, the louder Big Hit and the Golden Try: a match you play, never AI v AI, the demo or practice
    fire:[0, 1].map(() => ({ heat:0, t:0 })), golden:false,   // each side's run towards On Fire and its seconds alight; extra time
    rules:RULES[opts.rules] || RULES.normal,           // the rule set this match plays (src/data.js): Normal unless the caller names another
    kids:!!opts.kids && di === 0 && !auto && !two && !opts.demo,   // the Kids level's levers (kids.js): asked for, on Easy, one player only; never AI v AI, the demo or two player
  };
  if (M.kids) { M.kidsR = kidsTune(opts.kidsR).r; M.kidsDone = false; const hi = humans[0] ? 0 : humans[1] ? 1 : -1; if (hi >= 0) kidsDerby(hi ? n1 : n0, hi ? n0 : n1); }   // its rating sets the levers before anything reads them: the start (0) unless the caller says (startMatch passes settings.kidsR). A local mismatch at the ceiling plays the contest at Juniors' terms
  /* A Kids half lasts the half chosen on a real clock (the owner, 2026-11-09: "2 Real Minutes"). The match runs at MATCH_PACE.kids, so
     the half is that share of the chosen half in simulated seconds (2 minutes: 90), and the clock on the scorebug reads real time
     (fmtClock), 2:00 at the hooter. The Golden Try is half of it (periodLen). Only where the Kids pace runs (matchPace): a drill keeps
     its own clock, and every other match keeps the half as given. The close-up quota reads the simulated half, as everything else in a
     half does: one close-up in a 2-minute half instead of two. It binds (the settled 7 to 8 year old has 2.2 a match, 2.6 with a quota of
     two, 3.0 in the 120-second half), but keeps the rate per real minute he had before (0.55 against 0.56; README.md, The half). */
  M.realClock = M.kids && !practice ? MATCH_PACE.kids : 0;
  if (M.realClock) M.halfLen = opts.halfLen*M.realClock;
  // the sides: a human's seat is the next free slot (the lone human of an away-side match sits in seat 0). A CPU side's level is the
  // level it is played at: its human opponent's, or the match's in AI v AI
  let seat = 0;
  M.side = [0, 1].map(t => ({ team:t, human:humans[t], seat:humans[t] ? seat++ : null, ctrl:null, ctrlPrev:null, ctrlT:0,
    charging:false, charge:0, holdN:0,                 // the kick charge: B held with the ball
    pass:null,                                         // a Pass press in hand: { mode:'tap'|'hold', to, t } so a hold can charge and an early tap is not dropped
    level:opts.levels ? opts.levels[t] : di,           // this player's Difficulty (the one level in one player)
    duel:{ half:[0, 0], lastKind:null, fails:0, first:true } }));   // two player: this owner's quota, his last kind, his failures in a row and his first-duel aid
  for (const t of [0, 1]) if (!humans[t] && humans[1 - t] && opts.levels) M.side[t].level = M.side[1 - t].level;
  M.role = [0, 1].map(t => (humans[t] ? 'human' : 'cpu'));
  { const m = M; for (const k of ['ctrl', 'ctrlPrev', 'ctrlT', 'charging', 'charge', 'holdN', 'pass']) Object.defineProperty(m, k, { get:() => m.side[0][k], set:v => { m.side[0][k] = v; }, enumerable:false, configurable:true }); }   // side 0's fields on M, for the tools and the console
  M.wind = makeWind();
  for (let t = 0; t < 2; t++) for (let i = 0; i < 7; i++) {
    M.players.push({ team:t, n:i+1, x:60, y:35, vx:0, vy:0, fx:dirOf(t), fy:0, down:0, tcd:0, side:0, hold:0, think:0, quick:false, fromKick:false, hx:60, hy:35, boost:0, boostMul:1, autoDir:0, drop:null,
      bind:null, bindOff:null, offside:0, sprint:0, sprinting:false, stumble:0, stumbleMul:1, wf:0, drawFrom:null, fend:0, fendA:0, bite:0, biteTo:null, dumAt:-9 });   // contact: the bind he is in, how long he is retiring, his sprint, a stumble, wrong-footed; then render-only smoothing and the fend; a Dummy he bought (bite: seconds left running at biteTo) and, for a CPU carrier, when he last sold one
  }
  M.side[0].ctrl = M.players[3]; if (humans[1]) M.side[1].ctrl = M.players[10];
  traitsArm();                                             // the star traits, in a match you play only (src/traits.js)
  for (const inp of inputs) inp.gest = null;               // the open-play gesture history starts clean
  M.tut = null; hintReset(); coachUntil = 0; nameKick = null;               // the hints cards start hidden, the open-play hints unshown, and a coach line from the last match does not hold the next one
  restart('halfStart', M.firstKick);
}

function maxSpeed(p) {
  let s = 7.6 + (M.career ? careerNatOf(p) : M.nat[p.team]).pace*0.25;   // a career match: your player's own pace
  if (cpuSide(p.team)) s *= diffOf(p.team).cpuSpeed;
  let f = 1;
  if (p.boost > 0) f *= 1 + ((p.boostMul || 1) - 1)*Math.min(1, p.boost/0.6)*(p.boostRamp > 0 ? Math.min(1, (p.boost0 - p.boost)/p.boostRamp) : 1);   // a ramped burst (a won Get Past, MOVES.past) builds over boostRamp s
  if (M.surge && M.surge.team === p.team) f *= 1.08;
  if (p.chase > 0) f *= chaseMul(p);                        // chasing his side's kick (src/chase.js)
  if (onFire(p.team)) f *= ARCADE.fire.speed;
  if (edgeCarry(p)) f *= EDGE.pace;                          // Easy: your carrier, a little quicker with the ball (src/edge.js)
  f *= traitPace(p, staminaPace(p.team));                   // tired legs late in a half (1 outside matches you play); an Engine feels less of it
  const sp = sprintLevel(p);                                 // the bigger of the sprint and the duel's burst applies, never both
  if (sp > 0) f = Math.max(f, 1 + ((M.ball.carrier === p ? (M.kids ? SPRINT.kidsBall : (isHuman(p.team) ? SPRINT.mulBall : SPRINT.cpuBall)[levelOf(p.team)]) : SPRINT.mul[levelOf(p.team)]) - 1)*sp)*traitBurst(p, sp);   // a Burst sprints a little quicker. Kids keeps its own with-ball burst (kidsBall), and a CPU carrier the old table (cpuBall, 20 Dec 2026)
  if (p.stumble > 0) f *= p.stumbleMul || CONTACT.stumble[1];
  if (p.wf > 0) f *= RUCK.wf.mul;
  f *= runPace(p);                                          // a runner's move: the goose step's burst, a mistimed one's cost (src/running-moves.js)
  if (M.career) f *= careerFade(p);                         // a career match: your player's stamina, late in the half
  return s*f;
}
function nearestOf(arr, x, y) { let best = null, bd = 1e9; for (const p of arr) { const d = hyp(p.x-x, p.y-y); if (d < bd) { bd = d; best = p; } } return best; }
function nearestFree(team, x, y) { return nearestOf(M.players.filter(p => p.team === team && p.down <= 0 && !p.bind), x, y); }
function ruckPicker(team, s, m) {                         // RUCKPICK: the nearest free man behind the ball who can reach its base (the box, no deeper than `deep`) before it comes out; failing that, the nearest behind it who can with the ball held for him (`wait`); failing that, whoever of all gets there soonest
  const d = dirOf(team), free = M.players.filter(p => p.team === team && p.down <= 0 && !p.bind), B = { ...ruckBox(team, s.x, s.y, s), a0:-RUCKPICK.deep };
  const reach = new Map(free.map(p => [p, ruckReach(p, B)])), behind = free.filter(p => (p.x - s.x)*d <= 0);
  const by = lim => nearestOf(behind.filter(p => reach.get(p) <= lim), m.x, m.y);
  return by(s.t - RUCKPICK.spare) || by(s.t + rpk('wait', team) + ruckUse(team, s) - RUCKPICK.spare) || free.reduce((a, p) => (!a || reach.get(p) < reach.get(a) ? p : a), null);
}
const ruckUse = (t, s) => M.kids || (s && s.maul) || (proPinned(t) && (!s || s.picker !== M.careerP)) ? 0 : rpk('useIt', t);   // Use It: how long the ball waits for the picker once it is called, after the quiet `wait` (Adults and up). 0, the old wait and hand-off: Juniors and Kids; the maul's own quick ruck (it has called Use It already, and its release is the maul's); and in Pro Mode a picker the computer runs (the ring stays on your man, so you could not have got him there)
function ruckBox(team, x, y, set) {                             // RUCKPICK's box behind the ball: along (metres past the ruck line) at most -ahead, aside within wide of the mark and never over the touchline
  const d = dirOf(team);
  const w = M.kids ? RUCKPICK.kidsWide : set && set.maul ? rpk('maulWide', team) : rpk('wide', team);   // narrower on Normal and Hard; Kids keeps 1.10.1's, and the maul's own quick ruck the box it had before Use It (maulWide)
  return { d, x, y, w, a0:-Infinity, a1:-RUCKPICK.ahead, y0:Math.max(y - w, RUCKPICK.touch), y1:Math.min(y + w, 70 - RUCKPICK.touch) };
}
function ruckSpot(B, j) {                                  // the stick's place inside the box: forward on the front edge, back as deep as `deep`, sideways across. Never past the ruck line
  const push = j.x*B.d, depth = push > 0.05 ? RUCKPICK.ahead : clamp(RUCKPICK.ahead + Math.max(0, -push)*(RUCKPICK.deep - RUCKPICK.ahead), RUCKPICK.ahead, RUCKPICK.deep);
  return { x:B.x + B.d*-depth, y:clamp(B.y + j.y*B.w, B.y0, B.y1) };
}
function ruckSet(s) {                                      // on the pick-up spot, slowed, and square to the attack
  const p = s.picker; if (!p || p.down > 0) return false;
  const spot = playFrom(s.team, s.x, s.y, 'ruck'), d = dirOf(s.team);
  return hyp(p.x - spot.x, p.y - spot.y) <= RUCK.place.near && hyp(p.vx, p.vy) < RUCK.place.still && p.fx*d > RUCK.place.face;
}
function ruckPlace(s, dt) {                                // in front of the ball the ruck lasts longer, up to place.front; set and square it ends sooner, up to place.cut, and never under place.floor
  if (!s || s.kind !== 'ruck' || !s.picker || !isHuman(s.team)) return;
  const p = s.picker, d = dirOf(s.team);
  if ((p.x - s.x)*d > 0.15) {
    s.square = false;
    const room = RUCK.place.front - (s.fronted || 0);
    if (room > 0) { const add = Math.min(room, dt); s.t += add; s.fronted = (s.fronted || 0) + add; }
    return;
  }
  if (!ruckSet(s)) { s.square = false; return; }
  s.square = true;
  if (s.t <= RUCK.place.floor) return;
  const room = RUCK.place.cut - (s.cut || 0);
  if (room <= 0) return;
  const cut = Math.min(room, dt, s.t - RUCK.place.floor);
  if (cut > 0) { s.t -= cut; s.cut = (s.cut || 0) + cut; }
}
function ruckJob() {                                       // the box and the pick-up spot, for a human ruck: drawn under the men
  if (!M || M.phase !== 'set' || !M.set || M.set.kind !== 'ruck' || !isHuman(M.set.team)) return null;
  const s = M.set, B = ruckBox(s.team, s.x, s.y, s), ax = a => B.x + B.d*a, back = -RUCKPICK.deep, front = B.a1;
  return { box:[[ax(back), B.y0], [ax(back), B.y1], [ax(front), B.y1], [ax(front), B.y0]], spot:playFrom(s.team, s.x, s.y, 'ruck'), picker:s.picker };
}
function ruckBoxNear(p, B) {                               // the box's nearest point to him, and how far out of it he is (0 inside). The box has no back edge (a0), bar the picker's choice
  const a = (p.x - B.x)*B.d, a2 = clamp(a, B.a0, B.a1), y2 = clamp(p.y, B.y0, B.y1);
  return { x:B.x + B.d*a2, y:y2, out:hyp(a - a2, p.y - y2) };
}
function ruckRoute(p, B) {                                 // where he runs to get into the box, and how far it is: its nearest point; or, in front of the ball (the ruck line) and within `round` m of the mark aside, first out past `round` m aside, no more than `front` m in front, so he goes round the men on the ground (the tackled man and the tackler) rather than into them
  const q = ruckBoxNear(p, B);
  if (q.out <= 0) return { ...q, len:0 };
  const a = (p.x - B.x)*B.d, dy = p.y - B.y, R = RUCKPICK.round, I = RUCKPICK.inset;
  if (a <= 0 || Math.abs(dy) >= R) {                       // aimed `inset` m inside the edge, so he crosses it rather than pulling up short of it
    const a2 = clamp(a, B.a0 + I, B.a1 - I), y2 = clamp(p.y, Math.min(B.y0 + I, B.y), Math.max(B.y1 - I, B.y));
    return { x:B.x + B.d*a2, y:y2, out:q.out, len:q.out };
  }
  const W = R + I;                                         // the waypoint `inset` m past `round` aside, as the box's is inside its edge: seek stops dead within 0.05m of its target, so aimed at `round` itself he could stand still just short of it and never turn into the box (1.10.1's second to fourth cuts, once in about 3,000 matches)
  let side = dy >= 0 ? 1 : -1;
  if (B.y + side*W > 70 - RUCKPICK.touch || B.y + side*W < RUCKPICK.touch) side = -side;   // never round the touchline side
  const wa = Math.min(a, RUCKPICK.front), wy = B.y + side*W;
  return { x:B.x + B.d*wa, y:wy, out:q.out, len:hyp(a - wa, p.y - wy) + (wa - B.a1) };
}
function ruckReach(p, B) {                                 // the seconds he needs to reach the box at full pace (seek's acceleration) on the route he runs (ruckRoute), braking first from any pace away from it
  const q = ruckRoute(p, B);
  if (q.out < 1e-6) return 0;
  const to = Math.max(1e-6, hyp(q.x - p.x, q.y - p.y));
  const V = maxSpeed(p), A = RUCKPICK.acc, away = Math.max(0, -(p.vx*(q.x - p.x) + p.vy*(q.y - p.y))/to);
  const D = q.len + away*away/(2*A), run = D <= V*V/(2*A) ? Math.sqrt(2*D/A) : V/A + (D - V*V/(2*A))/V;
  return away/A + run;
}
function ruckBehind(team, x, y, m, but) {                  // the nearest free man to the mark at or behind the ruck line (other than `but`), or null
  const d = dirOf(team);
  return nearestOf(M.players.filter(q => q !== but && q.team === team && q.down <= 0 && !q.bind && (q.x - x)*d <= 0), m.x, m.y);
}
function ruckWait(s, dt) {                                 // RUCKPICK: the ball held at the base until a human side's picker is in the box (released on the step he gets there), for `wait` s at most, or `waitLast` when nobody but him is at or behind the ruck line to take it. The defence holds its ruck line meanwhile, and the tackler stays down
  const p = s.picker;
  if (!RUCKPICK.on || s.kind !== 'ruck' || !p || p.team !== s.team || !isHuman(s.team) || !onFeet(p)) return false;
  const B = ruckBox(s.team, s.x, s.y, s), e = ruckBoxNear(p, B);
  if (e.out <= RUCKPICK.in) return false;
  if (e.out <= RUCKPICK.put && s.from && e.out >= ruckBoxNear(s.from, B).out && hyp(e.x - s.from.x, e.y - s.from.y) <= RUCKPICK.put) return false;   // a shove nudged him out: near enough that releaseTo puts him back on its edge (ruckBoxPut, the same `put` test), and this step took him no nearer, so he is not running in (a man who is gets in on his own a step or two later, with no put). Not waited on, as the shove went on pushing him out while the ball was held for him. His step and the put together move him `put` at most
  const w = s.waited || 0, use = ruckUse(s.team, s);
  if (use > 0) {                                           // Adults and up: the ball waits `wait` s for him quietly, as before; then the referee calls Use It once, and it waits `useIt` s more; not in by then, it is a scrum to the other side (resolveRuck)
    const quiet = rpk('wait', s.team);
    if (w >= quiet - 1e-9 && !s.useCalled) { s.useCalled = true; st('useIt'); say(K_('Use It'), 'small', callCol(s.team)); sfx('whistle'); }
    if (w >= quiet + use - 1e-9) { s.unused = true; return false; }
  } else if (w >= rpk('wait', s.team) - 1e-9 && (w >= rpk('waitLast', s.team) - 1e-9 || ruckBehind(s.team, s.x, s.y, playFrom(s.team, s.x, s.y, 'ruck'), p))) return false;
  s.waited = w + dt;
  const q = s.tackler;                                     // his clocks stand still while it waits, so he is still down and retiring when it comes out, as the ruck had him
  if (q) for (const k of ['down', 'tcd', 'offside']) if (q[k] > 0) q[k] += dt;
  return true;
}
function ruckBoxPut(p, B) {                                // a picker a push moved just out of the box back on its edge: a collision-sized correction only, never a jump
  const q = ruckBoxNear(p, B);
  if (q.out > RUCKPICK.put) return false;
  p.x = q.x; p.y = q.y; return true;
}
function ruckBoxHold(p, B, dt) {                           // the stick's velocity cut at the box's edge, so he slides along it rather than stopping dead
  const a = (p.x - B.x)*B.d;
  const va = p.vx*B.d, vaMax = Math.max(0, (B.a1 - a)/dt);
  if (va > vaMax) p.vx = B.d*vaMax;
  const vyMax = Math.max(0, (B.y1 - p.y)/dt), vyMin = -Math.max(0, (p.y - B.y0)/dt);
  if (p.vy > vyMax) p.vy = vyMax; else if (p.vy < vyMin) p.vy = vyMin;
}
function pressure(p) { let m = 99; for (const q of M.players) if (q.team !== p.team && q.down <= 0) m = Math.min(m, dist(p,q)); return m; }
function ourBall(t) {                                      // side t has it: held by its man, or its pass in the air
  const b = M.ball;
  return (b.state === 'held' && b.carrier.team === t) || (b.state === 'air' && b.f.kind === 'pass' && b.f.team === t);
}
function userActive(t) { return !!ctrlOf(t) && (M.phase === 'play' || (M.phase === 'set' && M.set.kind === 'ruck')); }   // the stick stays live through a ruck, on the man who will pick the ball up

function steer(p, tvx, tvy, acc, dt) {
  const dx = tvx-p.vx, dy = tvy-p.vy, m = hyp(dx,dy), a = acc*dt*traitAcc(p);   // a Burst gets going quicker while he sprints (src/traits.js)
  if (m <= a) { p.vx = tvx; p.vy = tvy; } else { p.vx += dx/m*a; p.vy += dy/m*a; }
}
function seek(p, tx, ty, speed, acc, dt, pursue) {
  const dx = tx-p.x, dy = ty-p.y, d = hyp(dx,dy);
  if (d < 0.05) { steer(p, 0, 0, acc, dt); return; }
  const sp = pursue ? speed : Math.min(speed, d*2.2);
  steer(p, dx/d*sp, dy/d*sp, acc, dt);
}

function placeBall(x, y) {
  const b = M.ball;
  b.state = 'dead'; b.carrier = null; b.f = null; b.x = x; b.y = y; b.z = 0; b.vx = b.vy = b.vz = 0;
  eggOff(b); if (b.off) b.off = null;                      // nobody is offside at a dead ball (CALLS, src/calls.js)
}
function playFrom(team, x, y, kind) {                      // the mark the ball is played from: a ruck 1.6m behind, a scrum 1.2, a lineout 1.5 and out to the side
  const d = dirOf(team);
  const off = kind === 'ruck' ? 1.6 : kind === 'scrum' ? 1.2 : kind === 'lineout' ? 1.5 : 0.6;
  const sy = kind === 'lineout' ? (y < 35 ? y + 4 : y - 4) : y;
  return { x:x - d*off, y:sy };
}
function startSet(o) {
  M.phase = 'set'; M.set = o;
  if (o.label) say(o.label);
  if (o.kind === 'ruck') {
    // the ring leaves the tackled man for the teammate who will pick the ball up, so the stick can place him while the ruck is still down. A CPU side is left alone
    if (isHuman(o.team)) {
      const m = playFrom(o.team, o.x, o.y, 'ruck'), p = RUCKPICK.on ? ruckPicker(o.team, o, m) : nearestFree(o.team, m.x, m.y);   // RUCKPICK: from behind the ball
      if (p) { o.picker = p; setCtrl(o.team, p); }
    }
    return;
  }
  if (o.kind !== 'try' && o.kind !== 'score') for (const t of [0, 1]) {
    if (!isHuman(t)) continue;
    const q = nearestFree(t, o.x, o.y); if (q) setCtrl(t, q);
  }
}

/* ---------- restarts ----------
   Every stoppage comes through restart(): why play stopped (a row of the match's rule set, src/data.js), the side that gets
   the ball, and where. Once the hooter has gone a stoppage ends the half instead, unless its row plays on. */
const RESTART_KIND = { kickoff, dropOut, scrum, lineout, penalty };
function restart(why, team, x, y) {
  if (M.hooter && !M.demo && !M.rules.restarts[why].playOn) { endHalf(); return; }
  restartNow(why, team, x, y);
}
function restartNow(why, team, x, y) {                     // the restart with no look at the hooter: for a caller that settled the dead ball earlier (knockBeat, src/contact.js)
  const r = M.rules.restarts[why];
  // The pea for the ball going into touch, here and once, and never when the hooter has ended the half instead (restart), where the long whistle
  // alone is heard. Not for a penalty kicked to touch: the penalty blew, and the boot is the cue. The owner, 2026-12-20: "Lacking whistle when there
  // is kick off half time etc or a penalty or try etc"; then, offered a whistle at every stoppage, "Don't for every stoppage it's excessive", and he
  // picked the ball into touch alone. Kick-offs, penalties, tries, half time and full time have their own; scrums, a held maul and drop-outs are quiet
  if (r.kind === 'lineout' && why !== 'penaltyTouch') sfx('whistle');
  RESTART_KIND[r.kind](team, x, y, r.label);
}
function kickoffFormation(kTeam, kx) {
  const d = dirOf(kTeam);
  const KY = [6,16,26,35,44,54,64];
  const RX = [12,12,12,22,24,24,38], RY = [15,35,55,8,28,48,35];
  let i = 0, j = 0;
  for (const p of M.players) {
    if (p.team === kTeam) { p.x = kx - d*(i === 3 ? 2.5 : 1.2); p.y = KY[i]; i++; p.fx = d; }
    else { p.x = clamp(kx + d*RX[j], 2, 118); p.y = RY[j]; j++; p.fx = -d; }
    p.fy = 0; p.vx = p.vy = 0; p.down = 0; p.tcd = 0; p.side = 0; p.boost = 0; p.hx = p.x; p.hy = p.y;
    p.bind = null; p.offside = 0; p.sprint = 0; p.sprinting = false; p.stumble = 0; p.wf = 0; p.drawFrom = null; p.fend = 0;
  }
  M.contact = null;
  for (const S of M.spr) { S.p = null; S.spent = false; }
}
function kickoff(team) {
  kickoffFormation(team, 60);
  placeBall(60, 35);
  M.phaseCount = 0; M.poss = team;
  startSet({ kind:'kickoff', team, x:60, y:35, t:1.4, then:() => restartKick(team, 60, 35, 'kickoff') });
  if (!M.two && !M.strongerSaid && outmatched(realBase(M.nat[0]), realBase(M.nat[1]))) { M.strongerSaid = true; say(K_('Stronger Side'), 'small'); }   // the match's first kick-off only (the owner, 2026-12-09: "lose the 'stronger side' that's stated each kick off. just say at the start"), never again after a try or at half time; say itself is quiet in the demo and headless; the sides as they are, as the card said it, never this week's Form (src/results.js)
  if (M.career) careerKickoff();                           // a career match: the ring starts on your player
}
function dropOut(team) {
  const kx = team === 0 ? 32 : 88;
  kickoffFormation(team, kx);
  placeBall(kx, 35);
  M.phaseCount = 0; M.poss = team;
  startSet({ kind:'dropout', team, x:kx, y:35, t:1.5, label:K_('22 Drop-Out'), then:s => restartKick(s.team, s.x, 35, 'dropout') });
}
function restartKick(team, x, y, kind) {
  const d = dirOf(team);
  const len = kind === 'kickoff' ? 13 + rnd()*9 : 30 + rnd()*10;
  const ty = clamp(y + (rnd()-0.5)*44, 10, 60);
  kickBall(team, x, y, x + d*len, ty, kind === 'kickoff' ? 2.2 : 2.5, kind === 'kickoff' ? 11 : 13, 'restart');
  if (kind === 'kickoff') sfx('kickoff'); else sfx('kick');
}
function scrum(team, x, y, reason) {
  M.stats.scrums = (M.stats.scrums||0) + 1;
  placeBall(clamp(x,15,105), clamp(y,15,55));
  startSet({ kind:'scrum', team, x:clamp(x,15,105), y:clamp(y,15,55), t:interactive() ? 1.1 : 1.8, snap:true,
    label:(reason ? T_(reason) + ' · ' : '') + T_('Scrum {0}##a side code', M.nat[team].id), then:s => interactive() && !proSkip() ? startScrum(s) : autoScrum(s) });   // Pro Mode: a back's scrum is played for the team
}
function lineout(team, x, y, reason) {
  const ly = y < 35 ? 8 : 62;
  placeBall(clamp(x,15,105), ly);
  startSet({ kind:'lineout', team, x:clamp(x,15,105), y:ly, t:interactive() ? 1.1 : 1.8, snap:true,
    label:(reason ? T_(reason) + ' · ' : '') + T_('Lineout {0}##a side code', M.nat[team].id), then:s => interactive() && !proSkip() ? startLineout(s) : autoLineout(s) });   // and his lineout
}
function releaseTo(team, x, y, kind, who, set) {   // set: the ruck it ends, for its box (ruckBox)
  const d = dirOf(team);
  const m = playFrom(team, x, y, kind);
  let pinned = kind === 'ruck' && who && who.team === team && onFeet(who) ? who : null;   // the man the stick was placing picks it up, wherever he was put; a turnover never asks for him
  let base = null;
  if (kind === 'ruck' && RUCKPICK.on && isHuman(team) && !(pinned && ruckBoxPut(pinned, ruckBox(team, x, y, set)))) {   // RUCKPICK: a push moved him just out of the box, so he takes it on its edge
    pinned = null;                                         // further out (he never got there, even with the ball held for him), or no picker on his feet: the nearest free man to the mark at or behind the ruck line has it where he stands
    base = ruckBehind(team, x, y, m);
  }
  const p = pinned || base || nearestFree(team, m.x, m.y) || M.players.find(q => q.team === team);
  if (kind === 'scrum' || kind === 'lineout') {   // the scrum-half or catcher takes it at the mark, whoever won it
    p.x = clamp(m.x, 1, 119); p.y = clamp(m.y, 2, 68); p.vx = p.vy = 0; p.fx = d; p.fy = 0;
  }
  M.phase = 'play';
  setCarrier(p);
  p.fromRuck = kind === 'ruck';
  p.quick = kind === 'ruck' || kind === 'scrum' || kind === 'lineout';
  if (kind === 'ruck' && team === M.poss) { /* phase count already advanced at the tackle */ }
}

/* ---------- possession ---------- */
function setCarrier(p) {
  M.runStart=null;
  const b = M.ball;
  if (M.career && M.careerLifeStats && b.state==='air' && b.f?.kind==='pass' && b.f.lifeFrom && p.team===0 && p!==M.careerP)
    M.careerLifeStats.complete=(M.careerLifeStats.complete||0)+1;
  if (M.adaptive && b.state === 'air' && b.f && b.f.kind === 'pass' && b.f.team === p.team) readWing(b.f, p);
  if (M.half === 1 && b.state === 'air' && b.f?.kind === 'pass' && b.f.team === 0) halfCatch(b.f,p);
  if (M.poss !== p.team) M.phaseCount = 0;
  b.state = 'held'; b.carrier = p; b.f = null; b.last = p.team; b.kickInfo = null; eggOff(b); if (b.off) b.off = null;   // a new phase: nobody is offside from the last (CALLS)
  p.fromRuck = p.phaseCarry = false; p.hold = 0; p.think = 0.1; p.quick = false; p.drop = null;
  if (M.proCall) M.proCall = null;                         // Pro Mode: a call lasts one possession, his own catch and the caller's next one included (career-pro.js)
  M.poss = p.team;
  clearCharge();
  for (const t of [0, 1]) {                                // the carrier's side takes him; any other human side re-picks when its man is down or far off
    if (!isHuman(t)) continue;
    if (p.team === t) setCtrl(t, p);
    else { const cur = ctrlOf(t); if (!cur || cur.down > 0 || dist(cur, p) > 8) { const q = practice && practice.id === 'defend' ? defendRepick(t, p) : nearestFree(t, p.x, p.y); if (q) setCtrl(t, q); } }   // Defend a Breakaway: never back to the beaten man (training.js)
  }
}
function catchBall(p, kind) {
  const n = M.career ? careerNatOf(p) : M.nat[p.team], f = M.ball.f;   // a career match: your player's own handling
  const base = (0.015 + (5-n.handling)*0.01)*knockLv('base'), marked = pressure(p) < 1.8, long = kind === 'pass' && !!f && !!f.long;   // the base: the drop with no cause to see, halved (KNOCK, src/knock.js)
  let k = base + (kind === 'kick' ? 0.05 : 0) + (kind === 'intercept' ? knockLv('intercept') : 0);   // an interception your man ran into: KNOCK.intercept, 0.2 before
  if (marked) k += 0.04;
  if (long) k += LONG.knock;                               // a floater is a little harder to take
  if (onFire(p.team)) k *= ARCADE.fire.hands;            // On Fire: surer hands
  if (M.kids && isHuman(p.team)) k *= KIDS.hands;         // Kids: your side hardly ever knocks on
  if (M.tac) k *= tacHands(p.team, kind);                  // a coach's Run: your passes shorter, so surer (src/play-tactics.js)
  if (M.career) k *= careerLifeHands(p, kind, f);          // a career match: Team Spirit, on a pass to or from your player
  const r = rnd(), pk = traitHands(p, k);                  // one draw whatever the chance (tools/knock.mjs)
  if (globalThis.__knockSpy) globalThis.__knockSpy('catch', p, { kind, base, marked, long, k, pk, r });   // the tools sort every catch by its cause
  if (r < pk) { knockOn(p); return; }                      // Safe Hands: hardly ever
  setCarrier(p); sfx('catch');
  traitCaught(p, r, k);
  p.fromKick = kind === 'kick';
  if (kind === 'pass' && isHuman(p.team)) p.grace = M.kids ? KIDS.grace : adultsMatch() ? 0.32 : PASS_FLIGHT.grace[levelOf(p.team)];   // a moment to see the catch before an AI man can commit (Kids: its rating's, kidsTune)
  if (kind === 'intercept') { M.stats.intercepts++; say(K_('Intercepted'), 'small', callCol(p.team), null, false, (typeof squadName === 'function' ? squadName(p) : '')); heat(p.team, 'turnover'); callWon(p); possCall(p, K_('Intercepted'), true); }   // in the winner's colour, and called over him (src/calls.js)
  else if (kind === 'pass' && f && f.call) possCall(p, f.call, false);   // an offload a teammate the computer runs made to the ring's man: Offload
}
function knockOn(p, why) {                                 // why: 'catch' (the default), 'contact' (jolted loose) or 'offload'
  M.stats.knocks++; st('ko_' + (why || 'catch'));
  if (globalThis.__knockSpy) globalThis.__knockSpy('knock', p, { why:why || 'catch' });   // whose, and how
  if (knockLv('tag')) tag(K_('Knock-On'), p.x, p.y);           // over the man who dropped it, as Loose Ball is (KNOCK, src/knock.js)
  placeBall(p.x, p.y);
  sfx('fumble');
  if (knockBeat(p)) return;                                // PRESSURE: it hops for a beat before the whistle (src/contact.js)
  restart('knockOn', 1-p.team, p.x, p.y);
}
function pickUp(p) {
  const b = M.ball;
  if (b.x < 10 || b.x > 110) {
    const defTeam = b.x < 10 ? 0 : 1;
    if (p.team !== defTeam) { scoreTry(p); return; }
    placeBall(b.x, b.y);
    restart('groundedInGoal', defTeam);   // the whistle is restartNow's
    return;
  }
  const turn = p.team !== b.last && !b.kickInfo;
  setCarrier(p); sfx('catch');
  if (turn) { M.stats.turnovers++; say(K_('Turnover'), 'small', callCol(p.team)); heat(p.team, 'turnover'); callWon(p); }
  possCall(p, turn ? K_('Turnover') : K_('Picked Up'), turn);       // the ring's man has it: say how (src/calls.js). A kick is anyone's, a kick-off and a drop-out among them, so a kick gathered is Picked Up
}

