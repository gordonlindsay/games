/* ---------- goal-kick view: a still, pitch-level camera behind the kicker ----------
   Everything is in the kick frame. The camera sits back metres behind the mark
   at 2.2m, looking along u at the posts' centre, with no pitch and no roll.
   The lens is solved per kick so the mark sits at 0.80H and the upright tops
   just under the scoreboard. Only the arrow moves while you steer. */
function kickCam(g) {
  const key = V.W + 'x' + V.H;
  if (g.cam && g.cam.key === key) return g.cam;
  const W = V.W, H = V.H, D = g.dist, u = { x:Math.cos(g.beta), y:Math.sin(g.beta) }, r = { x:-u.y, y:u.x };
  const back = CAM.b0 + CAM.bK*D, ch = CAM.h, ytop = Math.max(CAM.topY*H, CAM.topPx);
  const F = clamp((CAM.ballY*H - ytop)/(ch/back + (KICK.upH - ch)/(D + back)), CAM.Fmin*H, CAM.Fmax*H);
  g.cam = { key, W, H, cx:0.5*W, F, hz:CAM.ballY*H - F*ch/back, ch, u, r, back, ytop, Cx:g.x - back*u.x, Cy:g.y - back*u.y, fi:null, gy:0 };
  g.cam.gy = proj(g.cam, camPt(g.cam, 110, 35, 4.25)).sy;   // the goal window: the flight zoom closes on it
  return g.cam;
}
function camPt(cam, x, y, h) { const dx = x - cam.Cx, dy = y - cam.Cy; return { z:dx*cam.u.x + dy*cam.u.y, a:dx*cam.r.x + dy*cam.r.y, h }; }
function proj(cam, q) { const k = cam.F/q.z; return { sx:cam.cx + k*q.a, sy:cam.hz + k*(cam.ch - q.h), k, z:q.z }; }
function pr(cam, x, y, h) { const q = camPt(cam, x, y, h); return q.z < CAM.near ? null : proj(cam, q); }   // null behind the near plane
// a ground polygon (flat x,y pairs at height h), clipped against z >= near before projection
const CZ = [], CA = [];
function groundPoly(cam, pts, h, fill) {
  const n = pts.length >> 1, near = CAM.near;
  let m = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = camPt(cam, pts[2*i], pts[2*i + 1], h), q = camPt(cam, pts[2*j], pts[2*j + 1], h), pin = p.z >= near, qin = q.z >= near;
    if (pin) { CZ[m] = p.z; CA[m] = p.a; m++; }
    if (pin !== qin) { const t = (near - p.z)/(q.z - p.z); CZ[m] = near; CA[m] = p.a + (q.a - p.a)*t; m++; }
  }
  if (m < 3) return false;
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < m; i++) { const k = cam.F/CZ[i], sx = cam.cx + k*CA[i], sy = cam.hz + k*(cam.ch - h); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); }
  ctx.closePath(); ctx.fill();
  return true;
}
// adds one clipped ground segment to the current path; returns the mean px-per-metre, or 0 when it is all behind the camera
function groundSeg(cam, x0, y0, x1, y1, h) {
  let p = camPt(cam, x0, y0, h), q = camPt(cam, x1, y1, h);
  const near = CAM.near;
  if (p.z < near && q.z < near) return 0;
  if (p.z < near) { const t = (near - p.z)/(q.z - p.z); p = { z:near, a:p.a + (q.a - p.a)*t, h }; }
  if (q.z < near) { const t = (near - q.z)/(p.z - q.z); q = { z:near, a:q.a + (p.a - q.a)*t, h }; }
  const a = proj(cam, p), b = proj(cam, q);
  ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
  return (a.k + b.k)/2;
}
function groundLine(cam, x0, y0, x1, y1, dash) {
  ctx.beginPath();
  const k = groundSeg(cam, x0, y0, x1, y1, 0);
  if (!k) return;
  ctx.lineWidth = clamp(0.1*k, 1, 3.5); ctx.setLineDash(dash ? [k*1.5, k*1.5] : []);
  ctx.stroke(); ctx.setLineDash([]);
}
const JUDGE_KIT = { shirt:'#2b2f36', trim:'#f1eee4', hoops:false, shorts:'#1b1d22' };
const BANDS = Array.from({ length:12 }, (_, i) => [i*10, 0, i*10 + 10, 0, i*10 + 10, 70, i*10, 70]);   // the 10m grass bands, in the frame
const easeIO = u => u < 0.5 ? 2*u*u : 1 - 2*(1 - u)*(1 - u);
// where the kicker and the ball are at run-up time st (< 0 before it) and flight time tf (< 0 before the strike)
function kickPose(g, st, tf) {
  const k = KICK, drop = g.type === 'drop', ux = Math.cos(g.beta), uy = Math.sin(g.beta), rx = -uy, ry = ux;
  // a placed kicker starts 1.6m back and 1.2m left and runs up; a drop kicker stands at the mark, 0.9m left of the arrow, and steps onto the line as he drops it
  const K0x = g.x - (drop ? 0.25 : 1.6)*ux - (drop ? 0.9 : 1.2)*rx, K0y = g.y - (drop ? 0.25 : 1.6)*uy - (drop ? 0.9 : 1.2)*ry, K1x = g.x - 0.25*ux - 0.3*rx, K1y = g.y - 0.25*uy - 0.3*ry;
  const runT = drop ? k.dropT : k.runup, relT = drop ? 0 : 0.12;   // the run-up (or the drop), and when the ball leaves his hands
  const run = st < 0 ? 0 : ease3(st/runT);
  const P = { kx:K0x + (K1x - K0x)*run, ky:K0y + (K1y - K0y)*run, stride:st > 0 && !drop ? st*16 : 0, leg:0, bx:0, by:0, bh:0, held:false };
  if (st >= 0) P.leg = tf < 0 ? clamp((st - (runT - 0.10))/0.10, 0, 1) : Math.max(0, 1 - tf/0.25);
  const hx = 0.15*ux + 0.26*rx, hy = 0.15*uy + 0.26*ry;         // the held ball sits at his right hip, where it shows past his back
  if (st < relT) { P.bx = P.kx + hx; P.by = P.ky + hy; P.bh = 1.05; P.held = true; }
  else if (tf < 0 && st < runT) {                              // let go from the hands, meeting the ground on the mark as the boot arrives
    const s = (st - relT)/(runT - relT), r0 = ease3(relT/runT), Rx = K0x + (K1x - K0x)*r0 + hx, Ry = K0y + (K1y - K0y)*r0 + hy;
    P.bx = Rx + (g.x - Rx)*s; P.by = Ry + (g.y - Ry)*s; P.bh = 1.05 - (1.05 - k.h0)*s*s;
  } else if (tf < 0) { P.bx = g.x; P.by = g.y; P.bh = k.h0; }  // the hit-stop
  else { const p = ballAt(g, tf); P.bx = p.x; P.by = p.y; P.bh = p.h; }
  return P;
}
// the drawn ball at flight time tf: the closed form, then a cosmetic 0.5s rebound off the woodwork, or a roll on from a short landing
function ballAt(g, tf) {
  const X = g.X, L = g.L, res = g.res, k = KICK;
  if (g.out === 'charged') {                                 // blocked hitT into the flight: it comes back toward the lens, low
    if (tf <= g.hitT) { const p = posAt(L, tf); p.h = Math.max(0, p.h); return p; }
    const p = posAt(L, g.hitT), tau = tf - g.hitT, tr = Math.min(tau, 0.6), ux = Math.cos(g.beta), uy = Math.sin(g.beta);
    return { x:p.x - 5*ux*tr, y:p.y - 5*uy*tr, h:Math.max(0, p.h + 2*tau - 4.9*tau*tau) };
  }
  const wood = res === 'post' || res === 'postIn' || res === 'bar' || res === 'barIn';
  if (tf <= X.t || !(X.land || wood)) { const p = posAt(L, tf); p.h = Math.max(0, p.h); return p; }
  const v = velAt(L, X.t), tau = tf - X.t, tr = Math.min(tau, 0.5);
  if (X.land) return { x:X.x + v.x*0.3*tr, y:X.y + v.y*0.3*tr, h:0 };
  // in the kick's own axes (along the line to the posts' centre, and across it), so the woodwork reads on screen the way the verdict does:
  // a contact that scores carries on behind the posts, a miss comes back into play, and a post sends the ball away from itself
  const ux = Math.cos(g.beta), uy = Math.sin(g.beta), rx = -uy, ry = ux;
  const al = v.x*ux + v.y*uy, ac = v.x*rx + v.y*ry, aX = (X.x - g.x)*rx + (X.y - g.y)*ry;   // across 0 is the posts' centre
  let a2 = al, c2 = ac, vh = v.h;
  if (res === 'post' || res === 'postIn') {
    const up = Math.abs(X.y - k.upL) < Math.abs(X.y - k.upR) ? k.upL : k.upR, aU = (110 - g.x)*rx + (up - g.y)*ry;   // the nearer upright
    const away = Math.sign(aX - aU) || (res === 'postIn' ? -1 : 1)*Math.sign(aU);
    if (res === 'postIn') c2 = away*1.5;                                                   // clipped the inside and on through
    else { a2 = -0.5*al; c2 = away*Math.max(1.5, 0.5*Math.abs(ac)); }                      // off the face: back, and out
  } else if (res === 'bar') a2 = -0.5*al;                                                  // back into play
  else { a2 = 0.5*al; c2 = 0; vh = 0.5*Math.abs(v.h); }                                    // barIn: popped up and on over
  return { x:X.x + (a2*ux + c2*rx)*tr, y:X.y + (a2*uy + c2*ry)*tr, h:Math.max(0, X.h + vh*tau - 4.9*tau*tau) };
}
// worst cases of this flight, for the camera: the ball's highest screen point and how far it climbs over the scoreboard
function flightInfo(g, cam) {
  if (cam.fi) return cam.fi;
  const l = pr(cam, 110, 32.2, 3), r = pr(cam, 110, 37.8, 3), gap = Math.abs(r.sx - l.sx);
  let tA = 0, minSy = 1e9;
  for (let t = 0; t <= g.X.t; t += 0.02) { const p = posAt(g.L, t), s = pr(cam, p.x, p.y, Math.max(0, p.h)); if (s && s.sy < minSy) { minSy = s.sy; tA = t; } }
  const tZ = Math.max(0, Math.min(tA, g.X.t - 0.4));   // the zoom starts at the screen apex, but at least 0.4s before the crossing: a short kick's apex is almost on it
  cam.fi = { tA, tZ, ramp:Math.max(0.4, g.X.t - tZ), S:Math.max(0, cam.ytop + 12 - minSy), Zend:clamp(0.20*cam.W/gap, 1, 2.2) };
  return cam.fi;
}
// the flight camera at tf: a tilt keeps a high ball in frame, a zoom closes on the goal window as it comes down; sy is the ball's screen y after both
const VIEW = { tilt:0, Z:1, sy:0 };
function kickView(g, cam, tf, bx, by, bh) {
  const v = VIEW, fi = flightInfo(g, cam), pb = pr(cam, bx, by, bh), gx = cam.cx, gy = cam.gy;
  v.tilt = 0; v.Z = 1; v.sy = gy;
  if (!pb) return v;
  v.tilt = RM ? fi.S*ease3(tf/0.3) : 12*Math.log(1 + Math.exp((cam.ytop + 12 - pb.sy)/12));
  if (!RM && tf >= fi.tZ) {
    const Z = 1 + (fi.Zend - 1)*easeIO(clamp((tf - fi.tZ)/fi.ramp, 0, 1));
    // the zoom is about (gx, gy): hold it to the largest Z that keeps the ball inside x 0.04-0.96W and y ytop-0.91H, so it follows the ball rather than stepping
    const lim = (p, c, lo, hi) => p < c ? (c - lo)/(c - p) : p > c ? (hi - c)/(p - c) : 1e9;
    v.Z = Math.max(1, Math.min(Z, lim(pb.sx, gx, 0.04*cam.W, 0.96*cam.W), lim(pb.sy, gy, cam.ytop, 0.91*cam.H)));
  }
  v.sy = gy + v.tilt + v.Z*(pb.sy - gy);
  return v;
}
/* Your arrow's visibility, 0 to 1, by level lv (0 Easy and Kids, 1 Normal, 2 Hard), tAim seconds since the aim became yours and
   tSteer seconds since the stick last steered it. Easy always; Normal for KICK.show.normal seconds, Hard never at rest; steering
   shows it on both until KICK.show.steer seconds after it stops; each fades over KICK.show.fade. Opacity only, so reduced motion keeps it. */
function arrowShow(lv, tAim, tSteer) {
  if (!lv) return 1;
  const k = KICK.show, held = (hold, s) => (s <= hold ? 1 : s >= hold + k.fade ? 0 : 1 - (s - hold)/k.fade);
  return Math.max(lv === 1 ? held(k.normal, tAim) : 0, held(k.steer, tSteer));
}
const ARROW = new Array(14).fill(0);
function arrowLen(g, psi) { const fx = Math.cos(psi); return Math.max(2, Math.min(14, (108 - g.x)/Math.max(0.2, fx) - 0.6)); }
function drawArrow(cam, g, aim, alpha, chalk) {
  const psi = g.beta + aim, fx = Math.cos(psi), fy = Math.sin(psi), nx = -fy, ny = fx;
  const len = arrowLen(g, psi), s0 = 0.6, s1 = s0 + len, hl = 1.4, hw = 0.55, sw = 0.16;
  const S = [s0, -sw, s0, sw, s1 - hl, sw, s1 - hl, hw, s1, 0, s1 - hl, -hw, s1 - hl, -sw];
  for (let i = 0; i < 7; i++) { const s = S[2*i], w = S[2*i + 1]; ARROW[2*i] = g.x + fx*s + nx*w; ARROW[2*i + 1] = g.y + fy*s + ny*w; }
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0*alpha;
  if (groundPoly(cam, ARROW, 0.02, chalk ? 'rgba(241,238,228,.8)' : C.ctrl)) { ctx.strokeStyle = C.outline; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.globalAlpha = a0;
}
function drawAimLine(cam, g, aim, show) {                     // Normal and Hard: the bearing run on to the goal line, with a tick across it, shown as the arrow is (arrowShow)
  const psi = g.beta + aim, fx = Math.cos(psi), fy = Math.sin(psi), nx = -fy, ny = fx;
  if (fx < 0.05) return;
  const sEnd = (110 - g.x)/fx, s0 = 0.6 + arrowLen(g, psi) + 0.3;
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0*0.7*show; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath();
  for (let s = s0; s < sEnd; s += 1.2) { const e = Math.min(s + 0.6, sEnd); groundSeg(cam, g.x + fx*s, g.y + fy*s, g.x + fx*e, g.y + fy*e, 0.01); }
  groundSeg(cam, g.x + fx*sEnd - nx*0.5, g.y + fy*sEnd - ny*0.5, g.x + fx*sEnd + nx*0.5, g.y + fy*sEnd + ny*0.5, 0.01);
  ctx.stroke(); ctx.globalAlpha = a0;
}
function pathPts(g, m, aim) {                                 // Easy: 16 points of the real flight, cached by aim and power
  const key = Math.round(aim*1000) + '|' + Math.round(m*200);
  if (g.pathKey === key) return g.pathPts;
  const L = launchOf(g, m, aim), X = crossOf(L), pts = g.pathPts || (g.pathPts = new Array(48).fill(0));
  for (let i = 0; i < 16; i++) { const p = posAt(L, X.t*i/15); pts[3*i] = p.x; pts[3*i + 1] = p.y; pts[3*i + 2] = Math.max(0, p.h); }
  g.pathLand = X.land; g.pathKey = key;
  return pts;
}
function drawPath(cam, g, m, aim) {
  const pts = pathPts(g, m, aim), a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0*0.85;
  for (let i = 0; i < 16; i++) {
    const p = pr(cam, pts[3*i], pts[3*i + 1], pts[3*i + 2]); if (!p) continue;
    if (i < 15) { ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(2, 0.08*p.k), 0, 7); ctx.fill(); }
    else if (g.pathLand) { ctx.strokeStyle = C.line; ctx.lineWidth = 2; const r = Math.max(4, 0.2*p.k); seg(p.sx - r, p.sy - r, p.sx + r, p.sy + r); seg(p.sx + r, p.sy - r, p.sx - r, p.sy + r); }
    else { ctx.fillStyle = C.ctrl; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(4, 0.16*p.k), 0, 7); ctx.fill(); ctx.stroke(); }
  }
  ctx.globalAlpha = a0;
}
// The camera is already in the kick frame. Place the light on the terrace
// and project the shadows back onto the grass before the aiming aid is drawn.
function dayStandLight(cam) {
  const { W,H,hz } = cam, weather = matchConditions(), night = weather === 'night';
  const venue = dayVenue().id, club = venue === 'club';
  const roof = Math.min(hz*(club ? 0.62 : venue === 'county' ? 0.70 : 0.86),W*0.16);
  ctx.save();
  // A shaded rail and run-off at the base of the bank. Let the turf show through.
  const shade = ctx.createLinearGradient(0,hz-roof,0,hz+0.13*H);
  shade.addColorStop(0,night ? '#04112312' : '#253a460b');
  shade.addColorStop(0.61,night ? '#07122154' : '#12233338');
  shade.addColorStop(0.91,'#03151f5e');
  shade.addColorStop(1,'#05121600');
  ctx.fillStyle = shade; ctx.fillRect(0,hz-roof,W,roof+0.13*H);
  ctx.fillStyle = '#03121ab5'; ctx.fillRect(0,hz-1,W,Math.max(1,H*0.008));
  ctx.fillStyle = '#cce5f440'; ctx.fillRect(0,hz-2,W,1);
  if (!club) {
    // Short stanchions carry the low safety rail along the dead-ball end.
    const height = Math.max(3,roof*0.046);
    ctx.fillStyle = night ? '#7494a1' : '#8e9b9e';
    ctx.fillRect(0,hz+height*0.58,W,0.72);
    for (let i=0; i<16; i++) ctx.fillRect(W*(i+0.5)/16,hz,1,height);
    ctx.fillStyle = '#09181aa8'; ctx.fillRect(0,hz+height,W,1.3);
  }
  if (night) {
    // The existing banks are at 13% and 87% of the stand. Carry their cool
    // light into the air above the grass without drawing beams over the ball.
    for (const x of [W*0.13,W*0.87]) {
      const y = hz-roof*(club ? 0.87 : 0.93), r = H*0.56;
      const glow = ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#e0f9ff9c'); glow.addColorStop(0.16,'#aadeff4b');
      glow.addColorStop(0.65,'#92d5ff10'); glow.addColorStop(1,'#81c6ff00');
      ctx.fillStyle = glow; ctx.fillRect(x-r,y-r,2*r,2*r);
    }
  }
  ctx.restore();
}
function dayKickLight(cam) {
  dayStandLight(cam);
  const weather=matchConditions(), night=weather==='night';
  ctx.save();
  // The uprights, pad and crossbar all share one ground projection. Daylight
  // gives one longer shadow. Rain softens it and floodlights split it in two.
  const sun = weather === 'day';
  ctx.lineCap = 'round';
  for (const side of night ? [-1,1] : [1]) {
    const across = side*(sun ? 0.47 : 0.31), back = sun ? 0.68 : 0.29;
    const dx = across*cam.r.x-back*cam.u.x, dy = across*cam.r.y-back*cam.u.y;
    const shadow = (y,h) => pr(cam,110+dx*h,y+dy*h,0);
    const cast = (a,b,width) => {
      if (!a || !b) return;
      const k = (a.k+b.k)*0.5;
      ctx.strokeStyle = '#00141f10'; ctx.lineWidth = k*(width+0.17); seg(a.sx,a.sy,b.sx,b.sy);
      ctx.strokeStyle = sun ? '#03131a58' : night ? '#0014202e' : '#13252d14';
      ctx.lineWidth = Math.max(0.8,k*width); seg(a.sx,a.sy,b.sx,b.sy);
    };
    for (const y of [KICK.upL,KICK.upR]) {
      cast(shadow(y,0),shadow(y,1.8),0.42);
      cast(shadow(y,1.8),shadow(y,KICK.upH),0.10);
    }
    cast(shadow(KICK.upL,KICK.bar),shadow(KICK.upR,KICK.bar),0.10);
  }
  ctx.restore();
}

// White enamel with a shaded edge so the goal stays visible against a light
// sky. The padded wrap sits below the bar, with two stitched retaining bands.
function dayKickUpright(a,b) {
  const x = a.sx, k = a.k, w = Math.max(1.7,0.135*k);
  const side = Math.max(2.6,0.32*k), h = 1.8*k, y = a.sy-h;
  ctx.save();
  ctx.fillStyle = '#06141a65';
  ellipse(x,a.sy,side*1.42,0.105*k,0); ctx.fill();
  const pole = ctx.createLinearGradient(x-w*0.5,0,x+w*0.5,0);
  pole.addColorStop(0,'#cfdae1'); pole.addColorStop(0.36,'#fffffb');
  pole.addColorStop(0.76,'#fffef6'); pole.addColorStop(1,'#93a2b1');
  ctx.strokeStyle = '#06132459'; ctx.lineWidth = w+1.15; seg(x,a.sy,x,b.sy);
  ctx.strokeStyle = pole; ctx.lineWidth = w; seg(x,a.sy,x,b.sy);
  const wrap = ctx.createLinearGradient(x-side,0,x+side,0);
  wrap.addColorStop(0,'#111d31'); wrap.addColorStop(0.18,'#465f84');
  wrap.addColorStop(0.49,'#283f67'); wrap.addColorStop(0.84,C.pad); wrap.addColorStop(1,'#0c1325');
  ctx.fillStyle = wrap; ctx.fillRect(x-side,y,side*2,h);
  ctx.fillStyle = '#526781'; ellipse(x,y,side,k*0.052,0); ctx.fill();
  ctx.fillStyle = '#f5f6ee'; ctx.fillRect(x-w/2,y-k*0.13,w,k*0.13);
  for (const f of [0.11,0.87]) {
    const top = y+f*h;
    ctx.fillStyle = '#07101caf'; ctx.fillRect(x-side,top,side*2,k*0.105);
    ctx.fillStyle = '#cedce4be'; ctx.fillRect(x-side,top,side*2,k*0.054);
  }
  ctx.fillStyle = '#c9e7ff42'; ctx.fillRect(x-side*0.67,y,Math.max(0.45,0.025*k),h);
  ctx.restore();
}

function drawPosts(cam, g, tf) {
  const X = g.X, hit = tf >= 0 && X && (g.res === 'post' || g.res === 'postIn') && tf > X.t && tf < X.t + 0.4 && !RM;
  for (const py of [32.2, 37.8]) {
    let y = py;
    if (hit && Math.abs(X.y - py) < 1) { const tau = tf - X.t; y += 0.06*Math.sin(tau*2*Math.PI*12)*(1 - tau/0.4); }
    const a = pr(cam, 110, y, 0), b = pr(cam, 110, y, KICK.upH);
    if (!a || a.z < 0.8) continue;
    if (dayCurrent()) { dayKickUpright(a,b); continue; }
    ctx.strokeStyle = '#f7f5ee'; ctx.lineWidth = Math.max(1.5, 0.12*a.k); seg(a.sx, a.sy, b.sx, b.sy);
    ctx.fillStyle = C.pad; ctx.fillRect(a.sx - 0.3*a.k, a.sy - 1.8*a.k, 0.6*a.k, 1.8*a.k);
  }
  const l = pr(cam, 110, 32.2, KICK.bar), r = pr(cam, 110, 37.8, KICK.bar);
  if (l && r && l.z >= 0.8 && dayCurrent()) {
    ctx.save();
    const w = Math.max(1.65,(l.k+r.k)*0.065);
    ctx.strokeStyle = '#07142183'; ctx.lineWidth = w+1.3; seg(l.sx,l.sy+0.4,r.sx,r.sy+0.4);
    ctx.strokeStyle = '#fffef6'; ctx.lineWidth = w; seg(l.sx,l.sy,r.sx,r.sy);
    ctx.restore();
    return;
  }
  if (l && r && l.z >= 0.8) { ctx.strokeStyle = '#f7f5ee'; ctx.lineWidth = Math.max(1.5, 0.12*l.k); seg(l.sx, l.sy, r.sx, r.sy); }
}
function drawPennants(cam, g, t) {                            // coral, streaming downwind with a little droop; limp when calm
  const W = g.W, mph = W.mph, calm = mph < KICK.wind.calm, len = 1.4*(0.4 + 0.6*Math.min(1, mph/12));
  const m = hyp(W.x, W.y) || 1, dx = calm ? 0 : W.x/m, dy = calm ? 0 : W.y/m;
  const fl = RM || calm ? 0 : 0.15*Math.sin(t*2*Math.PI*(1.5 + 0.15*mph));
  ctx.fillStyle = '#ff8466';
  for (const py of [32.2, 37.8]) {
    const a = pr(cam, 110, py, KICK.upH), b = pr(cam, 110, py, KICK.upH - 0.6);
    const tip = calm ? pr(cam, 110.08, py + 0.12, KICK.upH - 1.1) : pr(cam, 110 + dx*len, py + dy*len, KICK.upH - 0.3 + fl);
    if (!a || !b || !tip || a.z < 0.8) continue;
    if (dayCurrent()) {
      // Two faces of folded cloth. End-on wind naturally foreshortens each flag.
      const middle = (a.sx+tip.sx)*0.5, fold = (a.sy+tip.sy)*0.5 + a.k*(calm ? 0.13 : 0.07-fl*0.38);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(a.sx,a.sy); ctx.lineTo(middle,fold);
      ctx.lineTo(tip.sx,tip.sy); ctx.lineTo(middle,fold+0.30*a.k); ctx.lineTo(b.sx,b.sy);
      ctx.closePath(); ctx.fillStyle = '#ee583b'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(a.sx,a.sy); ctx.lineTo(middle,fold); ctx.lineTo(middle,fold+0.30*a.k);
      ctx.lineTo(b.sx,b.sy); ctx.closePath(); ctx.fillStyle = '#ff8057'; ctx.fill();
      ctx.strokeStyle = '#ffdbc0'; ctx.lineWidth = Math.max(0.6,0.035*a.k); seg(a.sx,a.sy,middle,fold);
      ctx.restore();
      continue;
    }
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.lineTo(tip.sx, tip.sy); ctx.closePath(); ctx.fill();
  }
}
function drawTouchJudges(cam, g, up) {
  for (const jy of [30.2, 39.8]) {
    const p = pr(cam, 113, jy, 0); if (!p || p.z < 0.8) continue;
    figFB(p.sx, p.sy, p.k, g.team, { kit:JUDGE_KIT, arms:up ? 'reach' : 'carry' });
    const hx = p.sx + (up ? 0.32 : 0.12)*p.k, hy = p.sy - (up ? 1.85 : 1.12)*p.k, fl = 0.45*p.k;   // the flag, from the right hand
    ctx.strokeStyle = '#f1eee4'; ctx.lineWidth = Math.max(1, 0.04*p.k); seg(hx, hy, hx, hy - fl);
    ctx.fillStyle = '#f1eee4'; ctx.beginPath(); ctx.moveTo(hx, hy - fl); ctx.lineTo(hx + 0.3*p.k, hy - fl + 0.12*p.k); ctx.lineTo(hx, hy - fl + 0.24*p.k); ctx.closePath(); ctx.fill();
  }
}
// The goal camera uses the match player's own kit, build and boots. At the
// mark the right foot comes through at an angle to the posts, so the camera
// sees the strike and the held ball beside the shirt number.
const GOAL_SHIRTS = new WeakMap();
function goalFigure(g, st, tf, t) {
  const p = g.kicker;
  if (!dayCurrent() || !artReady() || !p) return null;
  const look = lookOf(p), sc = look.h/1.8, drop = g.type === 'drop';
  const time = drop ? KICK.dropT : KICK.runup, release = drop ? 0 : 0.12;
  const travelled = ease3(st/time), stride = (drop ? 0.6 : Math.hypot(1.35,0.9))/(ART.man.stride.run*sc);
  const run = u => 4.5 - (1 - u)*8*stride, foot = u => (Math.floor(run(u)) + 8) & 7;
  let clip = 'carryidle', frame = 0, angle = 0, direction = 1;
  if (tf >= 0.42) { clip = 'idle'; direction = 0; }
  else if (tf >= 0 || st >= time - 0.14) {
    clip = 'kick';
    frame = tf > 0.04 ? 2 : st >= time - 0.023 ? 1 : 0;
    if (frame === 2 && tf < 0.25) direction = 2;
    if (!RM) angle = frame === 0 ? 0.025 : frame === 2 ? -0.054*Math.sin(Math.PI*(tf-0.04)/0.38) : 0;
  } else if (st > 0 || (st === 0 && drop)) {
    clip = st < release ? 'carry' : 'run';
    frame = foot(travelled);
    if (!RM) angle = 0.035*(1 - travelled);
  } else if (!RM) angle = Math.sin(3*t)*0.008;
  const pose = { ...artSprite(clip, frame, direction, false, look) };
  // The packed art is foreshortened for the elevated match camera. Restore
  // height here at grass level, keeping the width and the wrist in register.
  const height = 1.035;
  let grip = null;
  if (tf < 0 && st < time) {
    const u = st < release ? 0 : (st-release)/(time-release);
    const src = st < release ? pose : artSprite(drop ? 'carryidle' : 'carry',drop ? 0 : foot(ease3(release/time)),1,false,look);
    const hand = bvHands({sx:0,sy:0},src,look,height,sc,st < release ? angle : 0);
    // The ball is cupped out beyond the sleeve for a kick. The atlas
    // marker is for a runner tucking the ball tightly against the chest.
    grip = { x:hand.x + 0.20*sc, y:hand.y + 0.17*sc, u };
    const own = m3Hands(p, st < release ? { clip, frame, ph:(run(travelled)/8 + 9)%1, yaw:direction*45*D2R, tilt:0.2, ang:angle } : { clip:drop ? 'carryidle' : 'carry', frame:0, yaw:45*D2R, tilt:0.2 });   // the 3D player's own hands
    if (own) { const out = 0.4 + 0.6*clamp(st/0.08, 0, 1); grip = { x:(own.x + 0.20*out)*sc, y:(own.y + 0.17*out)*sc, u, own:true }; }   // out beyond his sleeve too, or it looks stuck to his back
  }
  let s = GOAL_SHIRTS.get(p);
  if (!s) { s = {}; GOAL_SHIRTS.set(p,s); }
  return { p, pose, sc, height, angle, grip, s, yaw:direction*45*D2R, ph:(run(travelled)/8 + 9)%1 };
}
function drawGoalFigure(cam, it, player) {
  const { p, s, sc, pose, angle, height } = player, k = it.k;
  // The rig turns in profile on the follow-through. Match the inside
  // edge of the supporting boot to the previous three-quarter pose.
  const at = pose.dir === 2 ? { sx:it.sx - 0.14*k*sc, sy:it.sy } : it;
  const stamp = turfShadow(matchConditions(), 1), flat = bvFlat(cam, it.z);
  if (stamp) ctx.drawImage(stamp, at.sx - 1.75*k, at.sy - 1.25*k*flat, 3.5*k, 2.5*k*flat);
  // Keep this single close-up on the 64 px/m sheet on smaller phones.
  // Compensate the scale so neither the foot nor the wrist shifts.
  if (m3Figure(p, s, it.sx, it.sy, k*sc, { clip:pose.clip, frame:pose.frame, yaw:player.yaw, ph:player.ph, tilt:flat, ang:angle })) return;
  const nominal = Math.max(k*height, 47/V.dpr);
  const saved = BV.bakes;
  ART.tick++;
  try { artDraw(at,p,s,nominal,sc*k*height/nominal,angle,pose,true); }
  finally { BV.bakes = saved; }
}
// The men chasing a drop goal charge from their own positions. The running
// stride follows distance travelled, then both hands rise inside the last 3 m.
function drawGoalCharger(cam, it) {
  const p = it.r?.q;
  if (!dayCurrent() || !artReady() || !p) return false;
  let s = GOAL_SHIRTS.get(p);
  if (!s) { s = { noShadow:true }; GOAL_SHIRTS.set(p,s); }
  const r = it.r, look = lookOf(p), sc = look.h/1.8;
  const across = r.ux*cam.r.x + r.uy*cam.r.y, ahead = r.ux*cam.u.x + r.uy*cam.u.y;
  const dir = (Math.round(Math.atan2(across,ahead)*4/Math.PI)+8)%8;
  const distance = Math.max(0,r.d0-it.a.d);
  const stride = Math.floor(8*(artStrideStart(p)+distance/(ART.man.stride.run*sc)));
  const reach = it.o.arms === 'reach';
  const pose = artSprite(reach ? 'catch' : 'run',reach ? 1 : stride,dir,false,look);
  const height = reach ? 0.91 : 1;
  const stamp = turfShadow(matchConditions(),1), k = it.k, flat = bvFlat(cam,it.z);
  if (stamp) ctx.drawImage(stamp,it.sx-1.75*k,it.sy-1.25*k*flat,3.5*k,2.5*k*flat);
  if (m3Figure(p, s, it.sx, it.sy, k*sc, { clip:pose.clip, frame:pose.frame, yaw:Math.atan2(across, ahead), ph:(artStrideStart(p) + distance/(r3Gait(6).length*sc))%1, v:6, tilt:flat })) return true;
  const saved = BV.bakes;
  try { return !!artDraw(it,p,s,k,sc*height,0,pose,true); }
  finally { BV.bakes = saved; }
}
function goalGrip(cam, g, P, pb, shadow, grip) {
  // kickPose already has the drop and the rebound. Carry the difference
  // between its old hand mark and the new wrist only as far as the mark.
  const r = P.held ? P : kickPose(g,(g.type === 'drop' ? 0 : 0.12) - 1e-6,-1);
  const at = pr(cam,r.kx,r.ky,0), old = pr(cam,r.bx,r.by,r.bh);
  if (!at || !old) return;
  const delta = (at.sx + grip.x*at.k - old.sx)*(1 - grip.u);
  pb.sx += delta;
  pb.sy += (at.sy + grip.y*at.k - old.sy)*(1 - grip.u*grip.u);
  if (shadow) shadow.sx += delta;
}
function goalFingers(p, at, radius, angle) {
  const skin = LOOK_SKIN[lookOf(p).skin];
  ctx.save(); ctx.translate(at.sx,at.sy); ctx.rotate(angle); ctx.scale(radius,radius);
  const light = ctx.createLinearGradient(-0.6,0.25,-0.5,0.87);
  light.addColorStop(0,artMix(skin,'#fff1dc',0.18));
  light.addColorStop(0.62,skin); light.addColorStop(1,artMix(skin,'#2b1710',0.45));
  ctx.fillStyle = light; ctx.strokeStyle = 'rgba(16,13,8,.40)'; ctx.lineWidth = 0.085;
  ctx.beginPath(); ctx.moveTo(-1.16,0.67); ctx.lineTo(-0.87,0.33);
  ctx.quadraticCurveTo(-0.69,0.1,-0.36,0.25);
  ctx.quadraticCurveTo(-0.17,0.3,-0.22,0.4);
  ctx.lineTo(-0.49,0.42); ctx.lineTo(-0.12,0.46);
  ctx.quadraticCurveTo(0.09,0.68,-0.45,0.79);
  ctx.quadraticCurveTo(-0.87,0.9,-1.16,0.67); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// The wide pitch texture is only eight samples per metre. Add close detail
// to the visible strip below the horizon, once per fixed conversion lens.
// The normal flight pan and zoom then move this layer with the markings.
let conversionGrass = null;
function drawConversionGrass(cam, g) {
  if (g.kind !== 'conversion' || !dayCurrent()) return;
  const weather = matchConditions(), venue = turfVenue();
  let layer = conversionGrass;
  if (!layer || layer.cam !== cam || layer.weather !== weather || layer.venue !== venue || layer.dpr !== V.dpr) {
    const { W,H,hz,ch,F,cx,Cx,Cy,u,r,back } = cam;
    const atMark = F*ch/back, top = Math.max(0, Math.floor(hz + atMark*0.2)), height = H-top;
    if (height <= 0 || W <= 0) return;
    const scale = Math.min(V.dpr,1.65,Math.sqrt(245760/(W*height)));
    const w = Math.ceil(W*scale), h = Math.ceil(height*scale);
    const canvas = layer ? layer.canvas : document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const pen = canvas.getContext('2d'), image = pen?.createImageData?.(w,h);
    if (!image?.data) return;
    const data = image.data, wet = weather === 'rain', night = weather === 'night';
    const seed = (g.x*193 + g.y*127 + g.team*991)|0;
    const rough = venue === 'club' ? 1.3 : venue === 'county' ? 1.12 : 1;
    const high = wet ? [164,189,163] : night ? [140,214,156] : [185,219,100];
    const low = night ? [8,41,34] : [17,39,12], chalkTip = [248,245,224];
    const thatch = wet ? [80,57,36] : night ? [111,99,56] : [145,108,63];
    const soil = wet ? [47,33,20] : [70,55,24];
    // Convert distance in pitch metres to distance from each projected
    // chalk edge. The dashed lines and the cross at the spot stay intact.
    const d22 = Math.hypot(Cx-88,ch*r.x), goal = Math.hypot(Cx-110,ch*r.x);
    const d0 = Math.hypot(Cy,ch*r.y), d70 = Math.hypot(Cy-70,ch*r.y);
    for (let j=0; j<h; j++) {
      const row = top + (j+0.5)*height/h - hz;
      if (row <= 0) continue;
      const depth = F*ch/row, dx = depth-back, step = ch*W/(row*w);
      const near = clamp((row/atMark-0.28)*0.93,0,1);
      const blade = 0.043*row/ch*h/height;
      for (let i=0, p=j*w*4; i<w; i++,p+=4) {
        const side = (i+0.5-w/2)*step;
        const x = Cx + depth*u.x + side*r.x, y = Cy + depth*u.y + side*r.y;
        if (x<0 || x>120 || y<0 || y>70) continue;
        const grain = turfHash(i,j+seed), tuft = turfHash(i>>1,(j>>1)+seed+201);
        const chalk = row*Math.min(Math.abs(x-88)/d22, Math.abs(x-110)/goal, y/d0, (70-y)/d70);
        if (chalk < 2.55) {
          // Paint catches on the tips of the longer blades, leaving a
          // broken edge and the occasional green fleck through the white.
          const white = chalk > 1.7 && grain > 0.58;
          const ink = white ? chalkTip : low;
          data[p]=ink[0]; data[p+1]=ink[1]; data[p+2]=ink[2];
          data[p+3] = near*(white ? 112 : (chalk>1.15 ? 95 : 35))*tuft;
          continue;
        }
        // Alternate the nap along the mowing runs. Near the plant foot,
        // the blades are rubbed down to olive thatch or rain-darkened soil.
        const stripe = ((x/5|0)&1) ? -1 : 1;
        const patch = turfHash(x*7|0,y*7|0);
        const clump = turfHash(i>>2,(j>>1)+seed+331);
        const edge = (i/w-0.5)**2;
        const scuff = 0.96 - ((dx+0.54)/1.8)**2 - ((side+0.34)/1.1)**2 + (patch-0.5)*0.34;
        const grainLight = (grain-0.5)*0.71 + (tuft-0.5)*0.42 + (patch-0.5)*0.27 +
          (clump-0.5)*0.32 + stripe*0.2 - edge*0.94;
        const worn = scuff*rough*(0.32+patch) > grain;
        const ink = worn ? (tuft>0.37 ? thatch : soil) : grainLight>0 ? high : low;
        data[p]=ink[0]; data[p+1]=ink[1]; data[p+2]=ink[2];
        data[p+3]=near*(worn ? 44+104*tuft : Math.abs(grainLight)*(grainLight>0 ? 61 : 92));
        // Keep the small aiming cross legible even in a worn patch.
        if (Math.abs(dx)<0.3 && Math.abs(side)<0.3) data[p+3]*=0.2;
        else if (grain < 0.038 && !worn && j>blade*1.6 && i>0 && i<w-1) {
          const length = Math.max(1, Math.round(blade*(0.45+clump)));
          const lean = tuft>0.36 ? stripe : 0;
          for (let n=1; n<=length; n++) {
            const b = p - 4*(w*n-(n*2>length ? lean : 0));
            data[b]=high[0]; data[b+1]=high[1]; data[b+2]=high[2];
            data[b+3]=near*near*((wet ? 16 : 21) + tuft*36);
          }
        }
      }
    }
    pen.putImageData(image,0,0);
    // Disturbed clumps and short boot scuffs in the run-up. Place the
    // impressions in metres, with the same foreshortening as the field.
    pen.scale(w/W,h/height);
    for (let i=0; i<85; i++) {
      const z = i<5 ? back-0.28-i*0.49 : F*ch/(atMark*(0.55+turfHash(i,seed+231)));
      const a = i<5 ? -0.27-i*0.28+(i%2 ? -0.14 : 0.08) : (turfHash(i,seed+232)-0.5)*W*z/F;
      const x = Cx+z*u.x+a*r.x, y = Cy+z*u.y+a*r.y;
      if (x<0.2 || y<0.2 || x>119.8 || y>69.8) continue;
      const k = F/z, length = k*(i<5 ? 0.19 : 0.045+0.18*turfHash(i,seed+233));
      const sx = cx+k*a, sy = hz+k*ch-top;
      const slope = i<5 ? -0.26 : turfHash(i,seed+234)*0.58-0.29;
      pen.globalAlpha = clamp((k*back/F-0.41)*rough,0,1)*(wet ? 0.47 : 0.29);
      for (let t=0; t<13; t++) {
        const off = (turfHash(i,t+241)-0.5)*length;
        const yy = sy+off*slope+(turfHash(i,t+275)-0.5)*length*0.27;
        pen.fillStyle = t%4 ? (wet ? '#352217' : '#312919') : (wet ? '#a9b5a6' : '#ac9c5e');
        pen.fillRect(sx+off,yy,0.65+length*0.18,0.48+length*0.062);
      }
    }
    conversionGrass = layer = {cam,weather,venue,dpr:V.dpr,canvas,top,height};
  }
  ctx.drawImage(layer.canvas,0,layer.top,cam.W,layer.height);
}
function drawKick(c, g0) {
  const g = c.g, cam = kickCam(g), { W, H } = g0, t = c.t, k = KICK, hz = cam.hz, a0 = ctx.globalAlpha, drop = g.type === 'drop';
  const tf = g.stage === 'flight' ? t - g.tStrike - k.hitStop : -1;              // the flight clock, hit-stop included
  const runT = drop ? k.dropT : k.runup;
  const st = g.stage === 'runup' || g.stage === 'drop' ? g.st : g.stage === 'flight' ? runT : -1;   // the run-up (or drop) clock
  const live = g.stage === 'aim' || g.stage === 'wait' || g.stage === 'hold';   // the arrow is yours to steer
  let tau = t - CUT_IN - (g.stage === 'flight' ? clamp(t - g.tStrike, 0, k.hitStop) : 0);   // the chargers' clock pauses with the hit-stop
  if (g.out === 'smothered') tau = Math.min(tau, g.tauStop);
  const P = kickPose(g, st, tf), player = goalFigure(g, st, tf, t);
  const aimShown = g.watch ? g.aim*easeIO(clamp((t - CUT_IN)/0.5, 0, 1)) : g.aim;
  // camera: a tilt keeps a high ball in frame, and a zoom closes on the goal window as it comes down
  let tilt = 0, Z = 1;
  const gx = cam.cx, gy = cam.gy;
  if (tf >= 0 && g.out !== 'charged') { const v = kickView(g, cam, tf, P.bx, P.by, P.bh); tilt = v.tilt; Z = v.Z; }
  ctx.save();
  const ds = tf + k.hitStop;                                                   // the shake is deterministic: no Math.random
  if (!RM && ds >= 0 && ds < 0.12) { const a = 4*Math.exp(-ds/0.04); ctx.translate(a*Math.sin(97*t), a*Math.cos(83*t)); }
  ctx.translate(gx, gy + tilt); ctx.scale(Z, Z); ctx.translate(-gx, -gy);
  if (practice) dvKickField(cam, g, hz, W, H, tilt);
  else {
    drawStands(g0, hz, -tilt - 8);
    ctx.fillStyle = C.surround;
    if (dayCurrent()) {
      // The grass beyond the dead-ball line catches light just outside the
      // stand's shadow. Paint it first, so it never covers the playing surface.
      const runOff = ctx.createLinearGradient(0,hz,0,hz+0.13*H);
      runOff.addColorStop(0,'#10251f'); runOff.addColorStop(0.46,'#2a503b');
      runOff.addColorStop(1,'#2c643d'); ctx.fillStyle = runOff;
    }
    ctx.fillRect(0, hz, W, H - hz + tilt + 8);
    if (!turfOblique(cam, g.team)) for (let i = 0; i < 12; i++) groundPoly(cam, BANDS[i], 0, i % 2 ? C.grassA : C.grassB);
    ctx.globalAlpha = a0*0.14;
    groundPoly(cam, BANDS[11], 0, M.kit[1 - g.team].fill);
    groundPoly(cam, BANDS[0], 0, M.kit[g.team].fill);
    ctx.globalAlpha = a0;
    drawConditions(hz, -tilt - 8);
    if (dayCurrent()) dayKickLight(cam);
    ctx.strokeStyle = C.line;
    for (const x of [10, 110, 32, 88, 60]) groundLine(cam, x, 0, x, 70, false);
    for (const x of [50, 70, 15, 105]) groundLine(cam, x, 0, x, 70, true);
    for (const y of [0, 70]) groundLine(cam, 0, y, 120, y, false);
    for (const x of [0, 120]) groundLine(cam, x, 0, x, 70, false);
    groundLine(cam, g.x - 0.25, g.y, g.x + 0.25, g.y, false); groundLine(cam, g.x, g.y - 0.25, g.x, g.y + 0.25, false);   // the kick mark
    drawConversionGrass(cam, g);
  }
  // the aim aid, then the arrow: gold is the one you steer, chalk the CPU's. Yours on Normal and Hard shows as arrowShow says, through every stage to the strike
  const struck = tf >= -k.hitStop, show = g.watch ? 1 : arrowShow(g.di, t - g.aimT, t - g.steerT);
  let arrowA = (g.watch ? 0.6 : live ? (RM ? 0.85 : 0.85 + 0.15*Math.sin(t*2*Math.PI*1.6)) : 0.6)*show;
  if (struck) arrowA *= Math.max(0, 1 - (tf + k.hitStop)/0.3);
  if (arrowA > 0.01) {
    if (!g.watch && !struck) {
      if (g.aid === 'path') drawPath(cam, g, g.stage === 'aim' || g.stage === 'wait' ? g.ctr : g.m, g.aim);   // the live meter from Power on, so the run-up shows the kick that was struck
      else drawAimLine(cam, g, g.aim, show);
    }
    drawArrow(cam, g, aimShown, arrowA, g.watch);
  }
  // far figures and the posts, then the chargers closing from the posts' side
  if (!practice) drawTouchJudges(cam, g, g.judged && g.ok);
  drawPosts(cam, g, tf);
  drawPennants(cam, g, t);
  // the kicker, the ball and the chargers in one list, far to near. Until the strike the ball is in his hands or at his feet, so it goes over him
  const scene = kickScene(cam, g, P, tau, tf), qb = camPt(cam, P.bx, P.by, P.bh);
  { const s = seatOfTeam(g.team), cw = Math.min(340, W/2 - 116), top = 0.07*H + 56, bot = top + 112, l = s === 1 ? W - 62 - cw : 12, r = l + cw;   // a charger drawn under the kick hint card dims it (the card is 12..12+cw by 0.07H+56..+112 at the left, mirrored for Player 2)
    g.hcOver = s != null && scene.some(it => it.kind === 'charger' && it.sx + 0.45*it.k > l && it.sx - 0.45*it.k < r && it.sy > top && it.sy - 1.85*it.k < bot); }
  const ball = () => {
    if (practice) dvTee(cam, g);                               // the tee, on the mark
    if (qb.z < CAM.near) return;
    const pb = proj(cam, qb), sh = pr(cam, P.bx, P.by, 0);
    if (player?.grip) goalGrip(cam,g,P,pb,sh,player.grip);
    if (tf > 0 && !RM) {                                                       // a chalk trail over the last 0.4s, sampled from the drawn ball's own path
      for (let i = 1; i <= 8; i++) { const tt = tf - 0.05*i; if (tt < 0) break; const p = ballAt(g, tt), s = pr(cam, p.x, p.y, p.h); if (!s) continue; ctx.fillStyle = `rgba(241,238,228,${(0.5 - i*0.055).toFixed(3)})`; ctx.beginPath(); ctx.arc(s.sx, s.sy, Math.max(1.5, 0.06*s.k), 0, 7); ctx.fill(); }
    }
    if (sh && sh.z >= 0.8) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ellipse(sh.sx, sh.sy, 0.18*sh.k, 0.05*sh.k); ctx.fill(); }
    const scale = Math.max(10, pb.k*0.9);
    const spin = player?.grip ? 0.3 + 0.6*easeIO(Math.min(1,player.grip.u*1.6)) : P.held ? 0.3 : tf > 0 ? tf*9 : 0.9;
    cutBall(pb.sx, pb.sy, scale, spin);
    if (player && P.held && !player.grip?.own) goalFingers(player.p,pb,Math.max(5,scale*0.17),spin);
  };
  for (const it of scene) {
    if (it.kind === 'ball') ball();
    else if (it.kind === 'kicker') {
      if (player) drawGoalFigure(cam,it,player);
      else if (!(practice && dvKicker(it, g, P, tf))) figFB(it.sx, it.sy, it.k, g.team, { back:true, kit:kitOf(g.team, g.kicker), num:g.kicker ? g.kicker.n : 10, stride:P.stride, kickLeg:P.leg, arms:P.held ? 'carry' : 'run' });
      if (M.two && !g.judged) cutSeatTag(seatOfTeam(g.team), it.sx, it.sy - 2.25*it.k, 0.4*it.k);
    }
    else {
      ctx.globalAlpha = a0*it.alpha;
      if (!drawGoalCharger(cam,it)) figFB(it.sx, it.sy, it.k, 1 - g.team, it.o);
      ctx.globalAlpha = a0;
    }
  }
  ctx.restore();
  if (!g.watch && g.out !== 'smothered') drawMeter(g, g0, tf);
  drawWindChip(g, cam, g0);
}
// what the close-up draws between the posts and the lens, far to near: the kicker (from 0.8m in front of the lens), the ball (over him until the strike,
// then by depth) and the chargers, front-on in their kit, arms up within 3m and on the block. A charger is not drawn until he is CAM.fadeZ metres in
// front of the lens, fades in over the next fadeW, and never stands taller than figH of the screen, so one closing from behind or beside the kicker is
// a figure over him, not a wall of shirt under him. P is the kicker's pose, tau the chargers' clock, tf the flight clock.
function kickScene(cam, g, P, tau, tf) {
  const items = [], qk = camPt(cam, P.kx, P.ky, 0), qb = camPt(cam, P.bx, P.by, P.bh), kMax = CAM.figH*cam.H/1.85;   // a figure is 1.85k tall with his arms up
  if (qk.z >= 0.8) { const p = proj(cam, qk); items.push({ kind:'kicker', z:qk.z, sx:p.sx, sy:p.sy, k:p.k, alpha:1 }); }
  if (qb.z >= CAM.near) items.push({ kind:'ball', z:tf >= 0 ? qb.z : Math.min(qb.z, qk.z) - 1e-6, alpha:1 });
  if (g.rush) for (const r of g.rush) {
    const a = rushAt(r, tau);
    if (a.d < 0.8) { const s = Math.max(0, r.d0 - 0.8); a.x = r.x + r.ux*s; a.y = r.y + r.uy*s; }   // drawn no closer than 0.8m, so he and the kicker stay two figures
    const q = camPt(cam, a.x, a.y, 0);
    if (q.z <= CAM.fadeZ) continue;
    const p = proj(cam, q), moving = a.d > 0.8 && g.out !== 'smothered', hit = g.out === 'charged' && g.outQ === r.q && tf >= g.hitT;
    items.push({ kind:'charger', z:q.z, sx:p.sx, sy:p.sy, k:Math.min(p.k, kMax), alpha:clamp((q.z - CAM.fadeZ)/CAM.fadeW, 0, 1), r, a,
      o:{ stride:moving ? tau*19 : 0, arms:hit || a.d < 3 ? 'reach' : 'run', lean:moving ? 0.1 : 0, back:r.ux > 0.3 } });   // one closing from behind the kicker is seen from behind
  }
  return items.sort((p, q) => q.z - p.z);
}
function drawMeter(g, g0, tf) {
  const { W, H } = g0, x = kickMeterX(W), y0 = 0.40*H, y1 = 0.86*H, w = 16, h = y1 - y0, a0 = ctx.globalAlpha;
  let alpha = 1;
  if (tf >= 0) { alpha = 1 - tf/0.4; if (alpha <= 0) return; }
  const yOf = m => y1 - clamp(m, 0, 1)*h, lo = g.lo, hi = g.hi, m = g.m;
  ctx.globalAlpha = a0*alpha;
  ctx.fillStyle = 'rgba(8,14,10,.85)'; rrect(x, y0, w, h, 8); ctx.fill();
  ctx.save(); rrect(x, y0, w, h, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,132,102,.25)'; ctx.fillRect(x, y0, w, yOf(hi) - y0);
  ctx.fillStyle = 'rgba(255,207,61,.30)'; ctx.fillRect(x, yOf(hi), w, yOf(lo) - yOf(hi));
  if (m > 0) {
    ctx.fillStyle = m < lo ? '#f1eee4' : m <= hi ? ringCol(g.team) : '#ff8466'; ctx.fillRect(x, yOf(m), w, y1 - yOf(m));
    ctx.fillStyle = '#fff'; ctx.fillRect(x, yOf(m) - 1.5, w, 3);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(241,238,228,.35)'; ctx.lineWidth = 1.5; rrect(x, y0, w, h, 8); ctx.stroke();
  ctx.fillStyle = '#f1eee4';
  for (const e of [lo, hi]) ctx.fillRect(x - 3, yOf(e) - 1.5, w + 6, 3);   // chalk ticks: the band doesn't rely on colour
  if (g.mRel != null && g.stage !== 'aim' && g.stage !== 'wait') { ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, yOf(g.mRel) - 1.5, 24, 3); }
  ctx.globalAlpha = a0;
}
function drawWindChip(g, cam, g0) {
  const { H } = g0, W = g.W, x = 16, y = 0.07*H + 6, r = 22, cx = x + r, cy = y + r, calm = W.mph < KICK.wind.calm;
  // A compact dark backplate keeps the wind legible on bright sky or seats.
  if (practice || dayCurrent() && !M.two && !M.kids) {   // a skill game is always under a bright sky
    ctx.fillStyle = 'rgba(5,20,28,.86)'; rrect(x-2,y-1,116,r*2+2,5);ctx.fill();
    ctx.fillStyle = '#ffce47'; ctx.fillRect(x-2,y+5,2,r*2-10);
  }
  ctx.fillStyle = 'rgba(8,14,10,.74)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(241,238,228,.25)'; ctx.lineWidth = 1; ctx.stroke();
  if (!calm) {                                                 // chalk, always: up is at your back, toward the posts
    const vx = W.x*cam.r.x + W.y*cam.r.y, vy = -(W.x*cam.u.x + W.y*cam.u.y), m = hyp(vx, vy) || 1;
    const len = 16*Math.max(0.4, Math.min(1, W.mph/15)), ex = vx/m*len/2, ey = vy/m*len/2, hx = -ey/len*5, hy = ex/len*5;
    ctx.strokeStyle = '#f1eee4'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    seg(cx - ex, cy - ey, cx + ex, cy + ey);
    seg(cx + ex, cy + ey, cx + ex*0.55 + hx, cy + ey*0.55 + hy); seg(cx + ex, cy + ey, cx + ex*0.55 - hx, cy + ey*0.55 - hy);
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `700 11px 'Atkinson Hyperlegible', system-ui, sans-serif`; ctx.fillStyle = '#a7b4a9';
  ctx.letterSpacing = '1.3px'; ctx.fillText(T_('WIND'), x + 52, y + 11); ctx.letterSpacing = '0px';
  ctx.font = `800 22px 'Big Shoulders Display', Impact, sans-serif`; ctx.fillStyle = W.mph >= 15 ? '#ff8466' : '#f1eee4';
  ctx.fillText(calm ? T_('CALM') : (windMph() ? T_('{0} MPH', Math.round(W.mph)) : T_('{0} km/h', Math.round(W.mph*1.609344))), x + 52, y + 31);
}
const kickMeterX = W => Math.min(0.62*W, bigLeft() - 24);     // the power meter: left of the button it belongs to on a small phone too
function layoutOf(c) {                                        // the framing, for the tests
  const g = c.g, cam = kickCam(g), W = V.W, H = V.H;
  const l = pr(cam, 110, 32.2, 3), r = pr(cam, 110, 37.8, 3), tl = pr(cam, 110, 32.2, KICK.upH), tr = pr(cam, 110, 37.8, KICK.upH), b = pr(cam, g.x, g.y, 0);
  return { gapPx:Math.abs(r.sx - l.sx), ballY:b.sy, topsY:Math.min(tl.sy, tr.sy), meter:{ x:kickMeterX(W), y:0.40*H, w:16, h:0.46*H }, chip:{ x:16, y:0.07*H + 6, w:116, h:44 }, ball:{ x:b.sx, y:b.sy } };
}
/* A front- or back-on player. sx, sy: feet in px; k: px per metre. */
function figFB(sx, sy, k, team, o) {
  const kit = o.kit || kitOf(team), cr = o.crouch || 0, sh = (o.shift || 0)*k;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ellipse(sx, sy, 0.38*k, 0.09*k); ctx.fill();
  ctx.save(); ctx.translate(sx, sy);
  if (o.lying) { ctx.rotate(Math.PI/2*(o.dive || 1)); ctx.translate(0, 0.25*k); }
  else if (o.dive) ctx.rotate((o.back ? -0.35 : 0.35)*o.dive);
  ctx.lineCap = 'round';
  const hip = 0.95*(1 - 0.3*cr)*k, shY = 1.5*(1 - 0.3*cr)*k, st = o.stride || 0;
  // legs: shorts on the thigh, trim socks, boots
  // shading to one side: the hips slide over, the feet stay planted
  for (const side of [-1, 1]) {
    const lift = Math.max(0, Math.sin(st + (side > 0 ? Math.PI : 0)))*0.22*k + (side > 0 ? (o.kickLeg || 0)*0.6*k : 0);   // the right boot swings through a kick
    const fx = side*0.16*k + (side === Math.sign(sh) ? sh*0.6 : 0), kx = side*0.12*k + sh*0.55;
    ctx.strokeStyle = kit.shorts; ctx.lineWidth = 0.17*k; seg(side*0.08*k + sh, -hip, kx, -hip*0.5 - lift*0.6);
    ctx.strokeStyle = kit.trim; ctx.lineWidth = 0.13*k; seg(kx, -hip*0.5 - lift*0.6, fx, -0.08*k - lift);
    ctx.fillStyle = kit.boots || '#111'; ctx.fillRect(fx - 0.07*k, -0.09*k - lift, 0.14*k, 0.09*k);
  }
  ctx.translate(sh, -hip); ctx.rotate(o.lean || 0); ctx.translate(0, hip);   // lean pivots at the hips
  if (o.twist) ctx.scale(1 - 0.25*o.twist, 1);
  // torso
  ctx.strokeStyle = C.outline; ctx.lineWidth = 1.5;
  ctx.fillStyle = kit.shirt;
  ctx.beginPath(); ctx.moveTo(-0.2*k, -hip + 0.02*k); ctx.lineTo(0.2*k, -hip + 0.02*k); ctx.lineTo(0.28*k, -shY); ctx.lineTo(-0.28*k, -shY); ctx.closePath(); ctx.fill();
  if (kitPainted(kit)) {                                     // a design (src/kit-design.js), front or back on. Behind him his left is the picture's left
    const lx = o.back ? -1 : 1;
    ctx.save(); ctx.clip(); kitPaintBox(ctx, kit, -0.28*k, 0.28*k, -shY, -hip + 0.02*k, (x, y) => ({ z:0.95 + (-hip - y)/(shY - hip)*0.49, xb:lx*x/k, u:x/k })); ctx.restore();
  }
  ctx.stroke();
  ctx.fillStyle = KIT_TRIM_HALF[kit.design] && kit.third ? kit.third : kit.trim; ctx.fillRect(-0.27*k, -shY + 0.02*k, 0.54*k, 0.06*k);   // the collar: the third where the trim is half the shirt, as the icon's
  const edge = kit.edge && !kitPainted(kit) ? kit.edge : null;   // a Plain shirt's third (kitEdgeOf): the collar's top edge and the cuffs
  if (edge) { ctx.fillStyle = edge; ctx.fillRect(-0.27*k, -shY + 0.02*k, 0.54*k, 0.025*k); ctx.fillStyle = kit.trim; }
  if (kit.hoops && !kitPainted(kit)) for (const t of [0.36, 0.66]) { const y = -shY + (shY - hip)*t, hw = (0.27 - 0.08*t)*k; ctx.fillRect(-hw, y, hw*2, 0.07*k); }
  ctx.fillStyle = kit.shorts; rrect(-0.21*k, -hip - 0.02*k, 0.42*k, 0.16*k, 0.05*k); ctx.fill();
  if (o.back && o.num) {
    ctx.fillStyle = luma(kit.shirt) > 0.6 ? '#1b2233' : '#f1eee4';
    ctx.font = `900 ${Math.max(8, Math.round(0.3*k))}px 'Big Shoulders Display', Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (kit.hoops || kitPainted(kit)) { ctx.save(); ctx.strokeStyle = kit.shirt; ctx.lineWidth = 0.08*k; ctx.lineJoin = 'round'; ctx.strokeText(String(o.num), 0, -(hip + shY)/2); ctx.restore(); }
    ctx.fillText(String(o.num), 0, -(hip + shY)/2);
  }
  // arms
  const ARM = { run:[[-0.36, -0.95], [0.36, -1.05]], wide:[[-0.75, -1.3], [0.75, -1.3]], carry:[[-0.1, -1.1], [0.12, -1.12]], pass:[[0.5, -1.25], [0.62, -1.3]], reach:[[-0.32, -1.85], [0.32, -1.85]] };
  const arms = ARM[o.arms] || ARM.run, swing = Math.sin(st)*0.08;
  for (const [i, [ax, ay]] of arms.entries()) {
    const ex = ax*k, ey = (ay + (i ? swing : -swing))*k*(1 - 0.3*cr), s0 = (i ? 0.26 : -0.26)*k;
    ctx.strokeStyle = kitPainted(kit) ? kitSleeve(kit, (o.back ? -1 : 1)*Math.sign(s0)*0.25) : kit.shirt; ctx.lineWidth = 0.12*k; seg(s0, -shY + 0.05*k, (s0 + ex)/2, (-shY + ey)/2);   // each sleeve its own shoulder's colour
    ctx.strokeStyle = SKIN; ctx.lineWidth = 0.1*k; seg((s0 + ex)/2, (-shY + ey)/2, ex, ey);
    if (edge) {                                               // the cuff, at the sleeve's end
      const x1 = (s0 + ex)/2, y1 = (-shY + ey)/2, x0 = s0, y0 = -shY + 0.05*k, c = 0.04*k/(Math.hypot(x1 - x0, y1 - y0) || 1);
      ctx.strokeStyle = edge; ctx.lineWidth = 0.12*k; ctx.lineCap = 'butt'; seg(x1 - (x1 - x0)*c, y1 - (y1 - y0)*c, x1, y1); ctx.lineCap = 'round';
    }
  }
  // head
  const hy = -1.68*(1 - 0.3*cr)*k;
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, hy, 0.12*k, 0, 7); ctx.fill();
  ctx.fillStyle = HAIR;
  if (o.back) { ctx.beginPath(); ctx.arc(0, hy - 0.01*k, 0.125*k, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, hy - 0.03*k, 0.125*k, Math.PI*1.05, Math.PI*1.95); ctx.fill(); }
  ctx.restore();
}
function cutTitle(c) {
  if (practice) return '';                                     // the Training Ground names its own moments
  if (c.duel) return T_(DUEL[c.kind].name);
  if (c.kind === 'goal') return (c.g.kind === 'conversion' ? T_('Conversion') : c.g.kind === 'penalty' ? T_('Penalty Goal') : T_('Drop Goal')) + ' · ' + T_('{0}m##metres', Math.round(c.g.dist));
  if (c.kind === 'scrum') return T_('Scrum') + ' · ' + T_('{0} Ball##possession', M.nat[/^(win|steal)/.test(c.result || '') ? +c.result.slice(-1) : c.feed].id);   // the put-in's, then whoever won it (2026-11-09: Against the Head names the side that took it)
  if (c.kind === 'maul') return T_('Maul') + ' · ' + T_('{0} Ball##possession', M.nat[c.team].id);
  return T_('Lineout') + ' · ' + T_('{0} Throw##lineout', M.nat[c.team].id);
}
function duelLabels(c) {
  if (c.kind === 'past') return [null, null];
  if (c.kind === 'pass') return [K_('Pass'), K_('Dummy')];
  return [c.kind === 'tackle' ? K_('Tackle') : K_('Block'), null];
}
