/* Highlights. Keep four seconds of open play and every try of the match (DAY_REEL) on the matchday
   director. No screen recording, sound, save data or simulation rewind. A frame contains
   the ball and eight floats per runner, indexed by the match's fixed player order. */
const DAY_FILM = { hz:15, count:60, stride:8 };
/* The owner, 25 Dec 2026: "all tries at half time and full time". Until then the reel held the best four clips of any kind. Every filmed
   try stays now (up to `tries`, about 30 KB each, the oldest going first), and beside them the best `others`, goals and cover tackles. */
const DAY_REEL = { tries:24, others:3 };
const dayIsTry = c => !c.kick && !c.tackle;

function dayRecord(dt) {
  const d = dayCurrent();
  if (!d || M.auto || M.paused || M.tut || document.hidden || !(dt > 0)) return;
  if (M.phase !== 'play' || M.cut || M.over || d.intro > 0 || dt > 0.18) {
    if (d.rolling && M.phase === 'set' && !M.cut && !M.over && !d.intro && dt <= 0.18 && M.set?.kind === 'ruck')
      boothCoverReplay(d,d.rolling,M.set,dt);
    d.rolling = null;                                       // never interpolate a restart, duel or maul
    return;
  }
  const take = d.rolling ||= { t:0, next:0, frames:[] };
  take.t += dt;
  if (take.t < take.next) return;
  take.next = Math.max(take.next + 1/DAY_FILM.hz, take.t);
  daySample(take, take.t);
}

function daySample(take, t) {
  const frames = take.frames, b = M.ball, c = b.state === 'held' ? b.carrier : null;
  const x = c ? c.x : b.x, y = c ? c.y : b.y, z = c ? 1.12 : Math.max(0, b.z);
  let prev = frames[frames.length-1];
  // Also catch jumps between two paints, e.g. tapping through a restart on a slow phone.
  if (prev && (M.stepN-prev.step > 12 || t-prev.t > 0.19 ||
      hyp(x-prev.x, y-prev.y) > 2 + 42*(t-prev.t) ||
      M.players.some((p, i) => {
        const j = i*DAY_FILM.stride;
        return hyp(p.x-prev.poses[j], p.y-prev.poses[j+1]) > 5;
      }))) {
    frames.length = 0; prev = null;
  }
  const reused = frames.length >= DAY_FILM.count ? frames.shift() : null;
  const poses = reused?.poses || new Float32Array(M.players.length*DAY_FILM.stride);
  let sold;
  for (let i = 0; i < M.players.length; i++) {
    const p = M.players[i], j = i*DAY_FILM.stride;
    // Record a defender actually sold a dummy. Forget live player references.
    if (c && p.team !== c.team && p.bite > 0 && p.biteTo && p.biteTo !== c && p.biteTo.team === c.team &&
        M.dclock >= c.dumAt && M.dclock-c.dumAt <= MOVES.dummy.drift+STEP)
      sold = { defender:i, runner:M.players.indexOf(p.biteTo) };
    const k = p.bind, tackler = k?.c && p !== k.c, offset = tackler && p.bindOff;
    const px = offset ? k.c.x + offset.x : p.x, py = offset ? k.c.y + offset.y : p.y;
    poses[j] = px; poses[j+1] = py;
    poses[j+2] = tackler ? k.c.x-px : p.fx; poses[j+3] = tackler ? k.c.y-py : p.fy;
    poses[j+4] = prev ? prev.poses[j+4] + hyp(px-prev.poses[j], py-prev.poses[j+1]) : 0;
    poses[j+5] = hyp(p.vx, p.vy);
    const tackle = tackler && (k.mode === 'dive' || k.mode === 'ankle');
    const u = tackler && k.T ? k.t/k.T : 1;
    // Negative means grounded. Positive values are the atlas tackle frames plus one.
    poses[j+6] = p.down > 0 ? -1 : !tackler ? 0 : tackle ? (u < 0.2 ? 2 : 3) : (u < 0.3 ? 1 : 2);
    const made = c === p && ART_STEP.get(p), step = made && !made.kind ? made : null, age = step ? M.rt-step.at : -1;
    // a Side Step alone: a Goose Step and a Dummy (kind, src/running-moves.js) are no side step to draw, name or rank
    poses[j+7] = age >= 0 && age < ART_STEP_T ? Math.sign(step.s)*(1 + Math.floor(age*6/ART_STEP_T)) : 0;
  }
  frames.push({ t, step:M.stepN, x, y, z, held:M.players.indexOf(c), pass:b.f?.kind === 'pass', poses, sold });
}

function dayScoreReplay(team) {
  const d = dayCurrent();
  if (!d) return;
  const take = d.rolling;
  d.lastTry = d.rolling = d.tryDue = null;
  if (!take || M.phase !== 'play' || M.cut || !take.frames.length) return;
  const frames = take.frames;
  // The scoring step runs before this display frame's clock. Capture the carrier now,
  // before scoreTry's placeBall removes him. A grounding of a loose ball has no carrier.
  daySample(take, take.t + STEP);
  const last = frames[frames.length-1], span = last.t-frames[0].t;
  if (span < 0.48 || !['held','loose'].includes(M.ball.state) || (last.x-oppLine(team))*dirOf(team) < -0.1 ||
      (last.held >= 0 && M.players[last.held].team !== team)) return;
  d.lastTry = dayFieldShot(take,team);
  d.lastTry.number = M.tries[0]+M.tries[1];
  d.lastTry.booth = boothTryRead(frames,team);
  dayChooseHighlight(d, d.lastTry);
  if (settings.presentation && isHuman(team)) d.tryDue = d.lastTry;   // your own try, either player's in Two Player: replayed before the conversion (dayTryDue, src/ui-replay.js)
}

function dayFieldShot(take, team) {
  const frames = take.frames, span = frames[frames.length-1].t-frames[0].t;
  // Smooth the tracking shot symmetrically once, so a pass doesn't whip the camera.
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i], from = frames[i-1]?.held;
    if (f.pass && from >= 0) {
      const a = frames[i-1], j = from*DAY_FILM.stride;
      const flip = (f.y-a.y)*a.poses[j+2] - (f.x-a.x)*a.poses[j+3] > 0;
      for (let n=i; n<frames.length && frames[n].t-f.t < 0.23; n++) {
        frames[n].release = { from, flip, frame:Math.min(2,Math.floor((frames[n].t-f.t)*14)) };
      }
    }
    let sx = 0, sy = 0, weight = 0;
    for (let j = Math.max(0,i-4); j <= Math.min(i+4,frames.length-1); j++) {
      const w = 5-Math.abs(j-i);
      sx += frames[j].x*w; sy += frames[j].y*w; weight += w;
    }
    frames[i].cx = sx/weight; frames[i].cy = sy/weight;
  }
  return { team, frames, span, weather:matchConditions(), wind:windNow(0), ...daySelectView(frames, team), art:M.players.map(p => ({ wearShot:kitWear(p) })),
    clock:fmtClock(), period:M.golden ? 'ET' : 'H'+M.half };
}

// Start wide for the move and cut once to the touchline for the grounding.
// Cut on a settled carry, never during the flight of a pass or a sidestep.
// Keep short or interrupted runs in a single shot.
function dayCutTime(frames, span) {
  if (span < 1.95) return 0;
  const mid = frames[0].t + span*0.56;
  let best = span*0.16, cut = 0;
  for (let i=2; i<frames.length-2; i++) {
    const f = frames[i], j = f.held*DAY_FILM.stride;
    if (Math.abs(f.t-mid) >= best || f.held < 0 || f.poses[j+7] ||
        frames[i-2].held !== f.held || frames[i+2].held !== f.held) continue;
    cut = f.t;
    best = Math.abs(cut-mid);
  }
  return cut;
}

// Rank evidence in the saved frames, not whole-match counters. Count a pass only
// when we have the release, flight and a different team-mate receiving the ball.
function dayChooseHighlight(d, shot) {
  const { team, frames, span } = shot, last = frames[frames.length-1];
  shot.cutAt = dayCutTime(frames,span);
  let passes = 0, step = false, from = -1, carry = 0, longest = 0;
  for (let i=0; i<frames.length; i++) {
    const f = frames[i], p = frames[i-1], mine = M.players[f.held]?.team === team;
    if (f.pass && p?.held >= 0 && M.players[p.held].team === team) from = p.held;
    if (!f.pass) {
      if (from >= 0 && mine && from !== f.held) passes++;
      from = -1;
    }
    if (mine && f.poses[f.held*DAY_FILM.stride+7]) step = true;
    carry = mine && p?.held === f.held ? carry+(f.x-p.x)*dirOf(team) : 0;
    longest = Math.max(carry,longest);
  }
  const margin = M.score[team] - M.score[1-team];
  const ahead = margin > 0 && margin < M.rules.points.try;
  const corner = last.y < 5 || last.y > 65;
  // Kept in English; put into the language where it is shown (ui-replay.js dayClipDetail, which also counts the passes).
  shot.detail = M.golden ? K_('Golden try') : ahead ? K_('Into the lead') : !margin ? K_('Scores level') :
    passes > 1 ? passes+' passes' : step ? K_('Sidestep') : longest >= 20 ? K_('Long run') :
    corner ? K_('In the corner') : '';
  shot.rank = (M.golden ? 20 : ahead ? 7 : !margin ? 1 : 0) + Math.min(3,passes)*2 +
    (step ? 2 : 0) + (longest >= 20 ? 2 : 0) + (corner ? 1 : 0);

  dayStoreHighlight(d,shot);
}

// A successful kick in the kick view already has its exact launch and crossing.
// Keep just those numbers and the participants, never the control slot, live
// camera, or a reference back to the match. Routine conversions stay out.
function dayGoalReplay(g) {
  const d = dayCurrent();
  if (!d || !g.ok || !g.judged || !g.X || !g.L || M.paused || document.hidden ||
      M.cut?.kind !== 'goal' || M.cut.g !== g || g.skipped) return;
  const { team, kind, type, W, L, X, res, x, y, beta, dist, tStrike } = g;
  const points = M.rules.points[kind === 'drop' ? 'dropGoal' : kind];
  const margin = M.score[team]-M.score[1-team], swing = margin >= 0 && margin <= points;
  const wood = res === 'postIn' || res === 'barIn';
  if (kind === 'conversion' && !swing && !wood) return;
  const kick = { type, team, W:{...W}, X:{...X}, res, x, y, beta, dist, tStrike,
    L:{ p0:{...L.p0}, v0:{...L.v0}, A:{...L.A} }, kicker:M.players.indexOf(g.kicker),
    rush:g.rush?.map(({q,...r}) => ({ ...r, player:M.players.indexOf(q) })) };
  const detail = { conversion:K_('Conversion'), drop:K_('Drop goal'), penalty:K_('Penalty') }[kind];
  const run = type === 'drop' ? KICK.dropT : KICK.runup;
  dayStoreHighlight(d, { team, kick, detail, span:run+X.t+0.28, weather:matchConditions(),
    clock:fmtClock(), period:M.golden ? 'ET' : 'H'+M.half,
    rank:(swing ? 7 : wood ? 5 : type === 'drop' ? 3 : 1),
    art:M.players.map(p => typeof kitWear === 'function' ? {wearShot:kitWear(p)} : {}) });
}

function dayStoreHighlight(d,shot) {
  const reel = d.reel ||= [];
  reel.push(shot);
  if (reel.filter(dayIsTry).length > DAY_REEL.tries) reel.splice(reel.findIndex(dayIsTry),1);
  const rest = reel.filter(c => !dayIsTry(c));
  if (rest.length > DAY_REEL.others)                       // the least of the others goes, the oldest on a tie
    reel.splice(reel.indexOf(rest.reduce((low,c) => c.rank < low.rank ? c : low)),1);
  d.reelAt = reel.length-1;
}

// Scout both touchlines before the replay. Prefer the side with fewer bodies passing
// between the camera and the ball, especially at the finish.
function daySelectView(frames, team) {
  let best;
  for (const side of [1,-1]) for (const turn of [-1,1]) {
    const look = { x:0.32*dirOf(team)*turn, y:-Math.sqrt(1-0.32*0.32)*side };
    const right = { x:-look.y, y:look.x };
    let cost = 0;
    for (let i=0; i<frames.length; i++) {
      const f = frames[i];
      cost += Math.max(0,20-(side > 0 ? f.y : 70-f.y));
      for (let n=0; n<M.players.length; n++) {
        if (n === f.held) continue;
        const j=n*DAY_FILM.stride, dx=f.poses[j]-f.x, dy=f.poses[j+1]-f.y;
        const z = dx*look.x + dy*look.y, x = Math.abs(dx*right.x + dy*right.y);
        if (z < 0 && z > -6 && x < 1.1) cost += (1.1-x)*(i+6 >= frames.length ? 5 : 1);
      }
    }
    if (!best || cost < best.cost) best = { side, look, right, cost };
  }
  return best;
}

// An interrupted finish cannot be advertised as the latest try. At a
// break the list can still offer older, explicitly numbered highlights.
function dayChosenTake() {
  const d = dayCurrent();
  return d?.reel && M.phase === 'break' ? d.reel[d.watch?.at ?? d.reelAt] : d?.lastTry;
}
const dayReplayReady = () => !!dayChosenTake();
function dayReplayDuration(shot = dayChosenTake(), live = false) {
  if (!shot) return 0;
  if (live) return clamp(shot.span*1.25, 1.6, 5);          // before the conversion, a little brisker and with no commentary of its own
  const normal = clamp(shot.span*1.5, 1.6, 6);
  if (!shot.booth || !settings.sound || !settings.commentary) return normal;
  const pair = typeof selectedDuration === 'function' && selectedDuration(shot.booth);
  return Math.max(normal, Math.min((pair > 0 ? pair : 5.9)+0.1, 9));
}

// Ease closer to the finish. Never reuse the live camera or its controls.
function dayStandCamera(shot, x, y, height, u) {
  const { W, H } = V, d = dirOf(shot.team), { side:s, look, right } = shot;
  const close = RM ? 0.4 : easeIO(clamp((u-0.18)/0.82, 0, 1));
  const back = 15, k = Math.min(H*(0.11+close*0.045), W/(13-4*close), 0.51*H/Math.max(2,height+0.35));
  const ch = 4.85-1.15*close;
  return { W,H, ch, u:look, r:right, F:back*k, Cx:x-back*look.x, Cy:y-back*look.y,
    cx:W*(0.5 + d*s*(close*0.13-0.085)), hz:H*0.68 - ch*k };
}

// A high tracking lens along the pitch gives the width of the passing move.
// The same saved poses are projected again, so the second view has true depth.
function dayEndCamera(shot, x, y, height) {
  const { W,H } = V, d = dirOf(shot.team);
  const k = Math.min(H*0.07, W/26, 0.48*H/Math.max(2,height+0.5)), ch = 10, back = 23;
  return { W,H,ch, u:{x:d,y:0}, r:{x:0,y:d}, F:back*k, Cx:x-back*d, Cy:y,
    cx:W*0.5, hz:H*0.64-ch*k, end:true };
}

// Pan the far stand with the camera. Its foot sits on the far rail even in an
// oblique view. Use the stadium's existing cached strip and floodlights.
function dayReplayStand(cam, shot, night) {
  const { W,H,end } = cam;
  const gap = end ? (cam.u.x > 0 ? 124 : -4)-cam.Cx : (shot.side > 0 ? -4 : 74)-cam.Cy;
  const k = cam.F*(end ? cam.u.x : cam.u.y)/gap, base = cam.hz + cam.ch*k;
  const strip = terraceStrip(night);
  if (!strip) return base;
  const h = clamp(k*7,0.19*H,0.275*H), w = h*1024/96;
  const offset = end ? (cam.Cy+gap*cam.u.y/cam.u.x-35)*cam.u.x : (cam.Cx+gap*cam.u.x/cam.u.y-60)*shot.side;
  const phase = (cam.cx-w/2-offset*k)%w;
  // The stand's local origin is its foot. Let the sky lighten down to its roof.
  const sky = ctx.createLinearGradient(0,-Math.max(base,h+1),0,-h);
  sky.addColorStop(0,night ? '#061428' : shot.weather === 'rain' ? '#708895' : '#679ac4');
  sky.addColorStop(1,night ? '#2c4764' : shot.weather === 'rain' ? '#b1c4c7' : '#d5eafa');
  ctx.save();
  const slope = cam.ch*(end ? cam.r.x : cam.r.y)/gap;
  ctx.transform(1,slope,0,1,0,base-slope*cam.cx);
  ctx.fillStyle = sky; ctx.fillRect(0,-H,W,H);
  for (let x=phase > 0 ? phase-w : phase; x<W; x+=w) {
    ctx.drawImage(strip,x-0.5,-h,w+1,h+0.5);
    if (night) for (const along of [0.18,0.5,0.82]) terraceLights(x+along*w,-h*0.88,h*0.24);
  }
  ctx.restore();
  return base;
}

function dayReplayField(cam, shot) {
  const { W,H } = cam, night = shot.weather === 'night', rain = shot.weather === 'rain';
  ctx.fillStyle = '#244f38'; ctx.fillRect(0,0,W,H);
  if (typeof turfOblique !== 'function' || !turfOblique(cam,shot.kick ? shot.team : 0,shot.weather)) {
    for (let i = 0; i < BANDS.length; i++) groundPoly(cam, BANDS[i], 0, i%2 ? '#367d43' : '#3c8647');
  }
  ctx.globalAlpha = 0.2;
  const left = shot.kick ? shot.team : 0;                   // the kick frame always attacks towards +x
  groundPoly(cam, BANDS[0], 0, M.kit[left].fill); groundPoly(cam, BANDS[11], 0, M.kit[1-left].fill);
  ctx.globalAlpha = 1;
  const base = dayReplayStand(cam,shot,night);
  if (rain || night) {
    const wash = conditionWash(night);
    if (wash) ctx.drawImage(wash, 0,0,W,H);
  }
  const shade = ctx.createLinearGradient(0,base,0,H);
  shade.addColorStop(0,'rgba(3,20,27,.22)'); shade.addColorStop(0.42,'rgba(3,20,27,0)'); shade.addColorStop(1,'rgba(3,20,27,.28)');
  ctx.fillStyle = shade; ctx.fillRect(0,0,W,H);
  // Project painted strips at real width. Dashes shorten towards the far stand.
  const stripe = (x,y,l,w) => groundPoly(cam,[x,y,x+l,y,x+l,y+w,x,y+w],0,C.line);
  for (const y of [0,70]) stripe(0,y-0.05,120,0.1);
  for (const x of [0,10,32,60,88,110,120]) stripe(x-0.055,0,0.11,70);
  for (const x of [15,50,70,105]) for (let y=0; y<70; y+=5) stripe(x-0.045,y,0.09,2);
  for (const y of [5,15,55,65]) for (let x=10; x<110; x+=5) stripe(x,y,1,0.08);
}

// The nearer pad mustn't hide the ball even when the finish is under the posts.
function dayReplayPosts(cam, team, ball) {
  const x = oppLine(team), a = pr(cam,x,32.2,KICK.bar), b = pr(cam,x,37.8,KICK.bar);
  ctx.strokeStyle = '#fffef3';
  if (a && b) {
    ctx.lineWidth = Math.min(0.06*(a.k+b.k),12);
    seg(a.sx,a.sy,b.sx,b.sy);
  }
  for (const y of [32.2,37.8]) {
    const q = pr(cam,x,y,0);
    if (!q || q.sx < -q.k || q.sx > cam.W+q.k || q.z < 5) continue;
    const k = q.k;
    ctx.globalAlpha = q.z > ball.z ? 1 : clamp(Math.abs(q.sx-ball.sx)/k,0.62,1);
    ctx.lineWidth = 0.12*k;
    seg(q.sx,q.sy,q.sx,q.sy-KICK.upH*k);
    ctx.fillStyle = C.pad; ctx.fillRect(q.sx-0.29*k,q.sy-1.8*k,0.58*k,1.8*k);
    ctx.fillStyle = '#ffffff2b'; ctx.fillRect(q.sx-0.22*k,q.sy-1.8*k,0.09*k,1.8*k);
    ctx.fillStyle = C.ctrl; ctx.fillRect(q.sx-0.29*k,q.sy-1.74*k,0.58*k,0.065*k);
    ctx.globalAlpha = 1;
  }
}

// A player of the opening in 3D, standing in his place: false when the pictures of before should draw him
function dayStander(cam, shot, { i, q, fx, fy }) {
  const p = M.players[i], k = q.k, look = lookOf(p), flat = bvFlat(cam,q.z);
  ctx.save(); ctx.globalAlpha = shot.fade;
  try {
    if (M3.live) { const w = 0.62*k, h = Math.max(0.10,0.42*flat)*k; ctx.drawImage(m3Shade(),q.sx-w,q.sy-h,2*w,2*h); }
    if (!m3Figure(p,shot.art[i],q.sx,q.sy,k*look.h/1.8,{ clip:'idle',frame:0,yaw:Math.atan2(fx*cam.r.x + fy*cam.r.y,fx*cam.u.x + fy*cam.u.y),tilt:flat,sway:RM ? 0 : 0.5 + 0.5*Math.sin(shot.t*1.6 + i*1.9) })) return false;
  } finally { ctx.restore(); }
  return true;
}

function dayRunner(cam, shot, runner, index) {
  const frame = shot.frames[index];
  const { i, q, speed, dist, fx, fy } = runner;
  const p = M.players[i], j = i*DAY_FILM.stride, pose = frame.poses[j+6], step = frame.poses[j+7];
  const carry = frame.held === i, k = q.k, look = lookOf(p), sc = look.h/1.8;
  const fu = fx*cam.u.x + fy*cam.u.y, fr = fx*cam.r.x + fy*cam.r.y;
  const face = fr < 0 ? -1 : 1;
  const view = Math.abs(fu) > Math.abs(fr) ? (fu > 0 ? 0 : 1) : 2;
  let clip = speed > 7 ? 'sprint' : 'run', phase = 0, flip = false;
  if (pose < 0) {
    clip = 'lying';
    // The first and last three samples of a knockdown cover the fall and recovery.
    // A clip which starts or ends on the ground mustn't invent either transition.
    for (let d = 1; !RM && d <= 3; d++) {
      if (shot.frames[index-d]?.poses[j+6] >= 0) { clip = 'fall'; phase = d-1; break; }
      if (shot.frames[index+d]?.poses[j+6] >= 0) { clip = 'getup'; phase = 3-d; break; }
    }
  } else if (pose > 0) { clip = 'tackle'; phase = pose-1; }
  else if (!carry && frame.release?.from === i) { clip = 'pass'; phase = frame.release.frame; flip = frame.release.flip; }
  else if (step && carry) { clip = 'sidestep'; phase = Math.abs(step)-1; flip = step*(cam.r.y*fu-cam.u.y*fr) < 0; }
  else if (speed < 0.6) clip = carry ? 'carryidle' : 'idle';
  else {
    if (carry) clip = 'carry';
    const stride = artReady() ? ART.man.stride : { run:2.318, sprint:3 };
    const length = clip === 'sprint' ? stride.sprint : stride.run;
    phase = Math.floor(8*(dist/(sc*length) + artStrideStart(p)))%8;
  }
  ctx.save();
  ctx.fillStyle = 'rgba(0,13,9,.18)';
  ellipse(q.sx-0.3*k,q.sy,k*0.82,k*0.085,0.06); ctx.fill();
  let bx = q.sx + 0.28*k*sc*(view === 2 ? face : 1), by = q.sy - 1.23*k*sc;
  if (artReady()) {
    const d8 = (Math.round(Math.atan2(fr,fu)/(Math.PI/4))+8)%8;
    const cell = artSprite(clip,phase,d8,flip,look);
    let lean = 0;
    if (clip === 'run' || clip === 'sprint' || clip === 'carry') {
      // Derive the turn from adjacent recorded positions. Seeking or
      // replaying frames in a different order gives the same result.
      const a = shot.frames[index-1], b = shot.frames[index+1];
      if (a && b && a.t < frame.t && b.t > frame.t) {
        const dt = b.t - a.t, v = n => (b.poses[n] - a.poses[n])/dt;
        const acc = n => 2*((b.poses[n] - frame.poses[n])/(b.t - frame.t) - (frame.poses[n] - a.poses[n])/(frame.t - a.t))/dt;
        lean = bvBank(cam, speed, v(j), v(j+1), acc(j), acc(j+1));
      }
    }
    artDraw(q,p,shot.art[i],k,sc,lean,cell,true);
    if (carry && cell.row.length > 12) {
      const hand = bvHands(q,cell,look,k,sc,lean);
      bx = hand.x; by = hand.y;
    }
  } else {
    ctx.save(); ctx.translate(q.sx,q.sy); ctx.scale(look.b*sc,sc);
    paintMan(ctx,p,{ k, view:pose ? 1 : view, face, frame:phase/2, arms:carry ? 'carry' : pose ? 'wide' : 'run',
      lying:pose < 0, dive:pose ? face : 0, crouch:pose > 0 ? 0.65 : 0 });
    ctx.restore();
  }
  if (carry) {
    cutBall(bx,by,k*1.06,0.26*face);
    ballLaces(bx,by,k*0.18,0.26*face);
  }
  ctx.restore();
}

// The sim and the stadium clock are stopped at the break. Let the drops run on
// replay time instead, drifting across the same pitch in the match's actual wind.
function dayReplayRain(cam, t, wind) {
  const drift = clamp((wind.x*cam.r.x+wind.y*cam.r.y)*0.075,-0.45,0.45);
  const { W,H } = cam;
  ctx.strokeStyle = 'rgba(226,245,255,.38)';
  ctx.lineWidth = Math.max(0.8,H/420);
  ctx.beginPath();
  for (let i=0; i<125; i++) {
    const fall = t*(0.8 + 0.12*(i%5)), len = H*(0.011+0.005*(i%5));
    const x = ((i*0.618034 + fall*drift*H/W + 5)%1)*W, y = ((i*i*0.79123+fall)%1)*(H+len)-len;
    ctx.moveTo(x,y); ctx.lineTo(x+len*drift,y+len);
  }
  ctx.stroke();
}

// The recorded kick viewed without a meter or aim line. Keep the original
// strike, wind, charging defenders and exact flight, including a brush with a post.
function dayShowKick(shot, u) {
  const g = shot.kick, start = g.type === 'drop' ? KICK.dropT : KICK.runup;
  const t = u*shot.span, tf = t-start, P = kickPose(g,Math.min(start,t),tf);
  const base = kickCam(g), { Z,tilt } = tf < 0 ? { Z:1,tilt:0 } : kickView(g,base,tf,P.bx,P.by,P.bh);
  const cam = { ...base, end:true, F:base.F*Z, hz:base.gy+(base.hz-base.gy)*Z+tilt };
  const ball = pr(cam,P.bx,P.by,P.bh), saved = BV.bakes;
  if (!ball) return false;
  ctx.save();
  try {
    ctx.setTransform(V.dpr,0,0,V.dpr,0,0); ctx.globalAlpha = 1;
    ctx.lineCap = 'butt'; ctx.setLineDash([]);
    dayReplayField(cam,shot);
    drawPosts(cam,g,tf); drawPennants(cam,g,t);
    if (artReady()) ART.tick++;
    m3Frame();
    const tau = Math.max(0,g.tStrike-CUT_IN+tf);
    for (const it of kickScene(cam,g,P,tau,tf)) {
      if (it.kind === 'ball') {
        const k = Math.max(12,ball.k), ang = tf > 0 ? tf*9 : 0.3;
        cutBall(ball.sx,ball.sy,k,ang); ballLaces(ball.sx,ball.sy,k*0.17,ang);
        continue;
      }
      const striker = it.kind === 'kicker', i = striker ? g.kicker : it.r.player, p = M.players[i];
      if (!p) continue;
      const o = striker ? { back:true, stride:P.stride, kickLeg:P.leg, arms:P.held ? 'carry' : 'run' } : it.o;
      ctx.save(); ctx.globalAlpha = it.alpha;
      ctx.fillStyle = '#001a153b'; ellipse(it.sx,it.sy,it.k*0.58,it.k*0.08,0); ctx.fill();
      if (artReady()) {
        const look = lookOf(p);
        let clip = 'idle', frame = 0;
        if (striker && (P.leg > 0 || tf >= 0 && tf < 0.45)) {
          clip = 'kick'; frame = tf >= 0.06 ? 2 : P.leg > 0.5 ? 1 : 0;
        } else if (o.stride > 0 && tf < 0.45) { clip = 'run'; frame = Math.floor(o.stride/1.6)&7; }
        else if (striker && P.held) clip = 'carryidle';
        if (M3.live) { const w = 0.62*k, h = Math.max(0.10,0.42*flat)*k; ctx.drawImage(m3Shade(),q.sx-w,q.sy-h,2*w,2*h); }
    if (!m3Figure(p,shot.art[i],it.sx,it.sy,it.k*look.h/1.8,{ clip,frame,yaw:o.back ? 0 : Math.PI,ph:((o.stride || 0)/12.8)%1,v:6,tilt:bvFlat(cam,it.z ?? 9) })) artDraw(it,p,shot.art[i],it.k,look.h/1.8,0,artSprite(clip,frame,o.back ? 0 : 4,false,look),true);
      } else figFB(it.sx,it.sy,it.k,p.team,{ ...o, kit:kitOf(p.team,p), num:p.n });
      ctx.restore();
    }
    if (shot.weather === 'rain' && !RM) dayReplayRain(cam,t,g.W);
  } finally { BV.bakes = saved; ctx.restore(); }
  return true;
}

function dayDrawReplay(progress, shot = dayChosenTake()) {
  if (!shot || !Number.isFinite(progress) || !(V.W > 0 && V.H > 0)) return false;
  if (r3Draw(progress, shot)) return true;                  // in 3D where the phone can (src/replay-3d.js); from here on, the 2D replay
  const { frames } = shot, f = clamp(progress/0.94,0,1), u = f*(1.33-0.33*f);
  if (shot.kick) return dayShowKick(shot,u);
  const t = frames[0].t + shot.span*u;
  let index = 1;
  while (index < frames.length-1 && frames[index].t < t) index++;
  const a = frames[index-1], b = frames[index], sub = clamp((t-a.t)/(b.t-a.t),0,1);
  const mix = (l,r) => l+(r-l)*sub;
  const camera = !RM && t < shot.cutAt ? dayEndCamera : dayStandCamera;
  return dayScene(shot,camera(shot,mix(a.cx,b.cx),mix(a.cy,b.cy),mix(a.z,b.z),u),t,index,sub);
}

// The opening uses a single pose at kick-off. Replays interpolate between two
// adjacent samples. Neither path needs to set the live view or player positions.
function dayScene(shot, cam, t, index, sub) {
  const prev = Math.max(0,index-1), current = sub < 0.5 ? prev : index;
  const a = shot.frames[prev], b = shot.frames[index], frame = shot.frames[current];
  const mix = (l,r) => l+(r-l)*sub, h = mix(a.z,b.z);
  const ball = pr(cam,mix(a.x,b.x),mix(a.y,b.y),h);
  if (!ball) return false;
  const order = [];
  for (let i=0; i<M.players.length; i++) {
    const j = i*DAY_FILM.stride, field = n => mix(a.poses[j+n],b.poses[j+n]);
    const q = pr(cam,field(0),field(1),0);
    if (!q || q.z < 6 || q.sx < -2*q.k || q.sx > V.W+2*q.k || q.sy > V.H+2*q.k) continue;
    order.push({ i, q, fx:field(2), fy:field(3), dist:field(4), speed:field(5) });
  }
  order.sort((a,b) => b.q.z-a.q.z);
  const saved = BV.bakes;
  ctx.save();
  try {
    ctx.setTransform(V.dpr,0,0,V.dpr,0,0); ctx.globalAlpha = 1;
    ctx.lineCap = 'butt'; ctx.setLineDash([]);
    dayReplayField(cam,shot);
    dayReplayPosts(cam,shot.team,ball);
    if (artReady()) ART.tick++;
    for (const runner of shot.empty ? [] : order) if (!(shot.fade != null && dayStander(cam,shot,runner))) dayRunner(cam,shot,runner,current);
    if (frame.held < 0) {
      const k = ball.k*1.22, ang = index ? t*(frame.pass ? 4 : 9) : 0.26;
      ctx.fillStyle = 'rgba(0,9,9,.35)';
      ellipse(ball.sx,ball.sy+h*ball.k,0.2*k,0.06*k); ctx.fill();
      cutBall(ball.sx,ball.sy,k,ang); ballLaces(ball.sx,ball.sy,0.17*k,ang);
    }
    if (shot.weather === 'rain' && !RM) dayReplayRain(cam,t,shot.wind);
  } finally { BV.bakes = saved; ctx.restore(); }
  return true;
}
