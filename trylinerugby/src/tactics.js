/* Adaptive defence. Only a completed pass tells the CPU anything. The cover player
   shades towards a repeated flank and the line follows by a fraction of a step.
   An inside switch therefore has more space. No change to pace, tackles, a
   defender already pursuing the ball or the pick-up delay. No random draws. */
const WING = { minWidth:3, memory:12, wait:0.2, settle:0.4, fade:4, cover:[0, 4, 5.5], line:0.2 };
const wingEligible = t => !!(M && M.arcade && !M.two && !M.kids && !M.demo && !M.international &&
  !M.careerPro && !practice && M.rules === RULES.normal && isHuman(t) && !isHuman(1-t) && (levelOf(t) === 1 || levelOf(t) === 2));

function readWing(f, p) {                                   // setCarrier, before the flight is cleared
  if (!M.adaptive || !wingEligible(p.team)) return;
  const dy = p.y - f.y0;
  if (!(Math.abs(dy) >= WING.minWidth)) return;                // a short pop pass says nothing about the wing
  const side = Math.sign(dy), prev = M.wing, now = M.dclock;
  const again = prev && prev.half === M.half && prev.side === side && now - prev.at < WING.memory;
  M.wing = { side, half:M.half, at:now, formed:again ? (prev.formed ?? now) : null };
}

function wingShift(t) {                                     // metres along world y, never the stick or the intended receiver
  const r = M.wing;
  if (!r || r.formed == null || r.half !== M.half || !M.adaptive || !wingEligible(t)) return 0;
  const trust = clamp((M.dclock - r.formed - WING.wait)/WING.settle, 0, 1);
  const recent = clamp((r.at + WING.memory - M.dclock)/WING.fade, 0, 1);
  const touch = r.side > 0 ? 70 - M.ball.y : M.ball.y;
  const room = clamp((touch - 4)/12, 0, 1);                // no point drifting into touch
  const shift = r.side * WING.cover[levelOf(t)] * trust * recent * room;
  if (M.cpuPlan !== 'team' || t !== 0) return shift;
  // A direct side guards the inside lane, a wide side commits to the wing.
  // Tired cover stays nearer the middle. Never exceed the usual cover shift.
  const commit = M.cpuIdentity === 'direct' ? 0.7 : M.cpuIdentity === 'wide' ? 1 : 0.85;
  return shift * commit * (1 - 0.25*cpuTeamLoad());
}
