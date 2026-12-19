/* The team's existing ratings determine its plan. The low-level simulator
   can pin a single plan for comparisons. No pace bonuses or input reads. */
const CPU_PLANS = {
  standard:'The usual mix of carries, passes and kicks.',
  team:'The opposition plays to its in-game ratings and adjusts as it tires.',
  wide:'The opposition looks for an unmarked runner out wide as pressure builds.',
  direct:'The opposition keeps the ball in hand longer, then looks for support as legs tire.',
  territory:'The opposition kicks earlier from its own half, unless it needs to chase the game.'
};

// Compare three scores on the same 1-5 scale at kick-off. Carrying is
// primarily about power, with stamina counting for a third. Near-flat ratings
// take the mixed plan. A tie favours keeping the ball in hand.
function cpuIdentity(side) {
  const n = side.realBase || side;  // temporary form affects ability, not the team's identity
  const wide = (n.handling + n.pace)/2;
  const direct = (2*n.power + staminaOf(n))/3;
  const kick = n.kicking;
  if (Math.max(wide,direct,kick) - Math.min(wide,direct,kick) < 0.5) return 'standard';
  if (wide >= direct && wide >= kick) return 'wide';
  return direct >= kick ? 'direct' : 'territory';
}

// Stamina already governs pace and power. Only change where support stands.
// Ease the line in as either the sprint meter drops or power fades this half.
const cpuTeamLoad = () => clamp(Math.max(staminaFade(1)/0.8, (0.5-M.spr[1].m)/0.25),0,1);
function cpuTeamSpread() {
  const width = M.cpuIdentity === 'wide' ? 0.8 : M.cpuIdentity === 'direct' ? -0.4 : 0;
  return width - 0.55*cpuTeamLoad();
}

function cpuWideSupport(c, near) {
  let runner = null, best = -Infinity;
  for (const r of M.players) {
    if (!passOk(c,r,passMax(c.team, 18)) || r.offside || r.y < 3 || r.y > 67) continue;   // PASS_LEN: within the age's longest pass
    const x = r.x-c.x, y = r.y-c.y, width = Math.abs(y);
    if (width < 6 || x*dirOf(c.team) > 0 || Math.abs(x)>7) continue;
    const space = pressure(r);
    if (space < Math.max(SUPPORT.mark,near+1)) continue;
    const length2 = x*x + y*y;
    let blocked = false;
    for (const o of M.players) {
      if (o.team === c.team || !onFeet(o)) continue;
      const a = o.x-c.x, b = o.y-c.y, u = clamp((a*x+b*y)/length2,0,1);
      if (hyp(a-x*u,b-y*u)<1.8) { blocked=true; break; }
    }
    const value = Math.min(space,11) + width*0.28 - Math.abs(x)*0.5;
    if (!blocked && value>best) { best=value; runner=r; }
  }
  return runner;
}

// A territorial team can see a deep defender in the likely landing channel.
// Use only current positions and a broad range. The kick and its error have
// yet to be decided, and there is no look ahead to the player's next input.
function cpuDeepCover(p, d) {
  for (const q of M.players) {
    if (q.team === p.team || !onFeet(q) || q.offside) continue;
    const depth = (q.x - p.x)*d;
    if (depth > 33 && depth < 65 && Math.abs(q.y - p.y) < 16) return true;
  }
  return false;
}

// Return nothing to keep the existing AI decision. The same pass, block,
// kicking and contact rules still apply to every choice.
function cpuPlanChoice(p,near) {
  const team = M.cpuPlan === 'team';
  const plan = team ? M.cpuIdentity : M.cpuPlan;
  if (!plan || (!team && plan === 'standard') || p.team !== 1 || !wingEligible(0) || M.contact ||
      M.phase !== 'play' || M.ball.state !== 'held' || M.ball.carrier !== p || p.bind || p.quick) return;
  const t = p.team, d = dirOf(t), fromOwn = (p.x-ownLine(t))*d;
  const chasing = (M.half===2 && periodLen()-M.clock <= 25 && M.score[t]<M.score[0]) ||
    (M.hooter && M.score[t]<=M.score[0]);
  const tired = staminaFade(t)>=0.8 || M.spr[t].m < 0.25;
  if (fromOwn>95 && near>2) return { type:'carry' };
  // Protect a clear break, even when the usual policy would return a kick.
  if (cleanThrough(p,0) && near>3) return { type:'carry' };
  if (plan==='territory' && !chasing && near>3 && fromOwn < (tired ? 43 : 37) &&
      (p.fromKick || fromOwn<22 || M.phaseCount>=2 || near<6)) {
    if (team && fromOwn>=22 && cpuDeepCover(p,d)) return { type:'carry' };
    return { type:fromOwn<22 ? 'clear' : 'territory' };
  }
  // After two rucks, direct teams can release the ball to the open wing.
  const release = team && plan==='direct' && M.phaseCount>=2;
  if (plan==='wide' || chasing || release || ((plan==='direct' || plan==='standard') && tired)) {
    if (near>2 && near < (tired ? 7.5 : 6) && fromOwn>12) {
      const r = cpuWideSupport(p,near);
      if (r) return { type:'pass', to:r };
    }
  }
  if (plan==='direct' && !release && !chasing && !tired && fromOwn>=22 &&
      near>(team ? 2.25 : 1.75) && (fromOwn<70 || M.phaseCount<2)) return { type:'carry' };
  // When trailing late, decline speculative territory kicks in our own half.
  // Leave drop goals in range and passes under pressure to the existing logic.
  if (chasing && fromOwn<45) {
    const r = near<2.6 ? bestReceiver(p) : null;
    if (r && r.space >= SUPPORT.mark && !r.q.offside) return { type:'pass', to:r.q };
    return { type:'carry' };
  }
}

function cpuPlannedPlay(p,near) {
  const action = cpuPlanChoice(p,near);
  if (!action) return false;
  p.fromKick=false;
  if (action.type==='pass') passOrBlock(p,action.to);
  else if (action.type!=='carry') aiKick(p,action.type);
  return true;
}
