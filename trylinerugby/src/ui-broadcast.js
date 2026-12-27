/* Pre-match team graphic. Same shirts as the match, including an away strip
   chosen to resolve a clash. Solids and kit patterns are cached for the reveal. */
function dayShirt(kit) {
  const c = document.createElement('canvas');
  c.width = 360; c.height = 320;
  const g = c.getContext('2d');
  g.translate(180, 155); g.scale(2.8, 2.8);
  const poly = (points, colour) => {
    g.beginPath(); for (const [x, y] of points) g.lineTo(x, y); g.closePath();
    if (colour) { g.fillStyle = colour; g.fill(); }
  };
  const body = [[-15,-47],[-42,-37],[-58,-9],[-39,2],[-31,-10],[-29,15],[-31,46],[0,49],[31,46],[29,15],[31,-10],[39,2],[58,-9],[42,-37],[15,-47]];
  const edge = kit.third || kit.trim;
  g.save();
  poly(body, kit.fill); g.clip();
  if (kit.design && kit.design !== 'plain') {
    const cs = [kit.fill,kit.trim,edge];
    for (let y=-48;y<50;y++) {
      let last = 0, from = -58;
      for (let x=-58;x<=59;x++) {
        const k = x === 59 ? -1 : kitPaint(kit.design, 1.44-(y+47)*0.0053,x*0.006,x*0.006,kit.third);
        if (k !== last) {
          if (last) { g.fillStyle = cs[last]; g.fillRect(from, y-0.18, x-from+0.18, 1.36); }
          last = k; from = x;
        }
      }
    }
  }
  const sheen = g.createLinearGradient(-40, 0, 42, 12);
  for (const [at, ink] of [[0,'#0004'],[0.23,'#fff2'],[0.49,'#fff0'],[0.76,'#0002'],[1,'#0006']]) sheen.addColorStop(at, ink);
  g.fillStyle = sheen; g.fillRect(-60,-50,120,102);
  for (const sign of [-1,1]) {
    g.save(); g.scale(sign,1);
    poly([[14,-47],[41,-38],[47,-28],[32,-35],[20,-37]], kit.trim);
    poly([[36,-3],[59,-16],[59,-9],[38,4]],kit.trim);
    poly([[31,-10],[35,-31],[30,-15],[20,8]],'#0003');
    poly([[29,9],[29,15],[16,32]],'#0002');
    g.restore();
  }
  poly([[-16,-49],[16,-49],[12,-38],[0,-29],[-12,-38]],kit.trim);
  poly([[-11,-48],[11,-48],[8,-41],[0,-35],[-8,-41]],'#0c191d');
  poly([[12,-21],[21,-21],[21,-15],[16.5,-11],[12,-15]],edge);
  poly([[14,-19],[19,-19],[19,-16],[16.5,-14],[14,-16]],kit.fill);
  g.restore();
  g.lineWidth = 0.7; g.strokeStyle = 'rgba(255,255,255,.36)'; poly(body); g.stroke();
  return c;
}
// A crane move towards the actual halfway formation. One frozen pose for every
// player, the same strips and ground as the match and no change to the live view.
function dayOpening(d, t) {
  if (!d.opening) {
    d.opening = { team:M.firstKick, side:-1, weather:d.weather, wind:windNow(0),
      frames:[], art:M.players.map(() => ({})) };
    daySample(d.opening,0);
  }
  const { W,H } = V, shot = d.opening;
  const u = RM ? 0.75 : easeIO(t / DAY_TUNE.intro);
  // A fixed bearing keeps the rotated turf texture cached throughout the move.
  const dx = -dirOf(shot.team)*0.36, dy = Math.sqrt(1-dx*dx);
  const back = 29-13*u, ch = 6.4-4.4*u, k = Math.min(H*1.67,W*0.9)/back;
  const x = 60+dirOf(shot.team)*5*(1-u), y = 31+4*u;
  const cam = { W,H,ch, F:k*back, Cx:x-back*dx, Cy:y-back*dy, u:{x:dx,y:dy},
    r:{x:-dy,y:dx}, cx:W*0.5, hz:H*0.54-ch*k };
  shot.empty = t <= 0 && m3Soon(); shot.fade = RM ? 1 : clamp(t/0.35,0,1); shot.t = d.now;
  dayScene(shot,cam,t,0,0);
}

function drawMatchdayIntro() {
  const d = dayCurrent();
  if (!d || !d.intro || !(V.W > 0 && V.H > 0)) return;
  const { W,H } = V, mid = W/2, t = DAY_TUNE.intro-d.intro;
  m3Frame();                                                // the players in 3D (src/match-3d.js)
  dayOpening(d,t);
  const w = Math.min(W*0.82,H*1.58,980), s = w/560, left = mid-w/2;
  const reveal = RM ? 1 : easeIO(clamp((t-0.23)/0.42,0,1));
  const fade = RM ? 1 : clamp(d.intro/0.3,0,1);
  const paper = '#fff9e9', hi = '#ffcf3d', ink = '#07191d';
  const rect = (x,y,ww,hh,colour) => { ctx.fillStyle = colour; ctx.fillRect(x,y,ww,hh); };
  const label = (str,x,y,size,colour,max,head) => {
    ctx.fillStyle = colour;
    ctx.font = head ? '900 '+size+'px "Big Shoulders Display",Impact,sans-serif' : '700 '+size+'px "Atkinson Hyperlegible",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(str,x,y,max);
  };
  ctx.save();
  ctx.setTransform(V.dpr,0,0,V.dpr,0,0);
  const veil = ctx.createLinearGradient(0,H*0.52,0,H);
  veil.addColorStop(0,'rgba(1,10,14,0)'); veil.addColorStop(1,'rgba(1,10,14,.65)');
  rect(0,H*0.52,W,H*0.48,veil);
  if (!RM) rect(0,0,W,H,'rgba(1,10,14,'+Math.max(0,0.49-t*2.4)+')');
  ctx.translate(left,H*0.865-s*(86-12*(1-reveal)));
  ctx.scale(s,s);
  ctx.globalAlpha = reveal*fade;
  const subtitle = M.hc ? T_('Head Coach') : M.career ? T_('Career') : M.cup ? T_('Cup match') : M.champ ? T_('Championship') : M.two ? T_('Two player##match for two players') : T_('Rugby sevens');
  const venue = typeof dayVenue === 'function' ? dayVenue()?.label : null;   // K_ in grounds.js
  const weather = T_({day:K_('Daylight'),night:K_('Under the lights'),rain:K_('Rain')}[d.weather]);
  rect(0,0,560,86,'#07191df0');
  rect(0,0,132,26,hi);
  label(venue ? T_(venue) : subtitle,66,13,15,ink,118);
  label(weather+'    /    '+T_('{0} min halves',HALF_SECONDS[settings.half]/60)+'    /    '+T_('{0} kick off##the code of the side kicking off',M.nat[M.firstKick].id),346,13,15,paper,398);
  rect(0,26,560,1,'#ffffff29');
  d.shirts ??= M.kit.map(dayShirt);
  for (const i of [0,1]) {
    const sign = i ? 1 : -1, side = i*280;
    const glow = ctx.createLinearGradient(i*560,0,280,0);
    glow.addColorStop(0,M.kit[i].fill); glow.addColorStop(1,ink);
    ctx.globalAlpha = reveal*fade*0.28; rect(side,27,280,55,glow);
    ctx.globalAlpha = reveal*fade;
    ctx.drawImage(d.shirts[i],280+sign*242-28,30,56,50);
    const name = sideName(M.nat[i]).toLocaleUpperCase(langLocale());
    label(name,280+sign*116,54,34,paper,183,true);
    rect(side,82,280,4,showCol(i));
  }
  label(T_('v##versus'),280,54,23,hi,17);
  ctx.restore();
}
