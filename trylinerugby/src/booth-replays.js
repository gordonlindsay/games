/* Optional replay analysis uses only events and positions captured in the clip.
   Allow the pictures to speak when a claim cannot be substantiated. */
function boothClipEnd(watch) {
  if (watch.voice && typeof selectedReplayEnd === 'function') selectedReplayEnd();
  watch.started = false;
  watch.voice = null;
}

// A sold dummy is recorded by the defender's biteTo, not inferred from space.
// The scorer must carry past the defender without giving the pass, and the
// defender must actually move towards a nearby support runner on that side.
function boothTryRead(frames, team) {
  const end = frames[frames.length-1], scorer = end.held, dir = dirOf(team), stride = DAY_FILM.stride;
  if (scorer < 0 || M.players[scorer]?.team !== team || end.t-frames[0].t < 1.25) return;
  for (let i = frames.length-2; i >= 0; i--) {
    const a = frames[i];
    if (a.held !== scorer) break;
    if (!a.sold || end.t-a.t > 2.75 || end.t-a.t < 0.34) continue;
    const { defender, runner } = a.sold, q = defender*stride, r = runner*stride;
    if (M.players[defender]?.team !== 1-team || M.players[runner]?.team !== team || runner === scorer) continue;
    const dx = (a.poses[q]-a.x)*dir, back = (a.x-a.poses[r])*dir;
    const side = Math.sign(a.poses[r+1]-a.y), width = side*(a.poses[r+1]-a.y);
    if (dx < 0.2 || dx > 8 || Math.abs(a.poses[q+1]-a.y) > 3.2 ||
        width < 3 || width > 12 || back < -0.6 || back > 9 || a.poses[r+6] || a.poses[q+6]) continue;
    if ((end.x-a.poses[q])*dir < 0.8 || (end.x-end.poses[q])*dir <= 0) continue;
    // Ignore a static support player, a defender who still covered the lane,
    // or a different tackler who was actually the last man.
    const b = frames.find(f => f.t >= a.t+0.32);
    if (!b || b.poses[r+6] || b.poses[q+6] || (b.poses[r]-a.poses[r])*dir < 0.55 ||
        (b.poses[q+1]-a.poses[q+1])*side < 0.8 || (b.poses[q+1]-b.y)*side < 1.05 ||
        (b.poses[r+1]-b.poses[q+1])*side < 0) continue;
    const out = Math.abs(a.poses[r+1]-35)-Math.abs(a.y-35);
    if (out > 1.5 && Math.abs(b.poses[r+1]-35) > Math.abs(b.y-35) &&
        Math.abs(b.poses[q+1]-35) > Math.abs(a.poses[q+1]-35) &&
        !M.players.some((p,k) => p.team !== team && k !== defender && !a.poses[k*stride+6] &&
          (a.poses[k*stride]-a.x)*dir > 0)) return '35';
    if (out < -1.5 && Math.abs(b.poses[r+1]-35) < Math.abs(b.y-35) &&
        !frames.some(f => f.held === runner)) return '34';
  }
}

// Only a real stopped carry can create a tackle highlight. The attacking team
// sets the camera direction, but the successful defender gets the credit.
function boothCoverReplay(d,take,set,dt) {
  const { frames } = take, end = frames[frames.length-1], team = set.team;
  if (!set.tackler || !end || end.held < 0 || end.t-frames[0].t < 1.55) return;
  const player = M.players[end.held], pos = M.players.indexOf(set.tackler), stride = DAY_FILM.stride;
  const q = pos*stride, r = end.held*stride, dir = dirOf(team), line = oppLine(team);
  const side = Math.sign(set.y-35), edge = side > 0 ? 70 : 0, depth = (line-set.x)*dir;
  if (player?.team !== team || player.n !== 7 || player.down <= 0 || pos < 0 ||
      set.tackler.team !== 1-team || set.tackler.down <= 0 || !(end.poses[q+6] > 0) ||
      depth < 0.25 || depth > 6 || Math.abs(set.y-edge) > 10 || hyp(end.x-set.x,end.y-set.y) > 2) return;
  // Require the tackler to have run at least eight metres, cutting towards
  // the same corner before the winger turned there or received the pass.
  const corner = (f,j) => hyp(f.poses[j]-line,f.poses[j+1]-edge);
  const began = frames.findIndex(f => f.t >= end.t-3.2);
  let seen = false;
  for (let i=began; i>=0 && i<frames.length && end.t-frames[i].t > 1; i++) {
    const a = frames[i], b = frames.find(f => f.t >= a.t+0.4);
    if (!b || a.poses[q+6] || b.poses[q+6] || a.poses[r+6] || b.poses[r+6]) continue;
    if (corner(a,r)-corner(b,r) > 0.8 || end.poses[q+4]-a.poses[q+4] < 8 ||
        (end.poses[q+1]-a.poses[q+1])*side < 4 ||
        (b.poses[q+1]-a.poses[q+1])*side < 1.15 || corner(a,q)-corner(b,q) < 1.5 ||
        (b.poses[r+1]-a.poses[r+1])*side > 0.45 || (end.y-b.poses[r+1])*side < 1.5 ||
        (end.x-b.poses[r])*dir < 2) continue;
    if (frames.some(f => f.t >= a.t && (f.poses[q+6]<0 || f.poses[r+6]<0))) continue;
    seen = true;
    break;
  }
  if (!seen) return;
  daySample(take,take.t+dt);
  if (frames.length < 2) return;                       // the sampler discards a discontinuity
  const shot = dayFieldShot(take,team);
  Object.assign(shot,{ tackle:true, credit:1-team, booth:'36', detail:K_('Cover tackle'),
    cutAt:dayCutTime(frames,shot.span), rank:5 });
  dayStoreHighlight(d,shot);
}
