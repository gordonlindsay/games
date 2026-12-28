/* ---------- close-up view: a side-on broadcast camera ---------- */
const CROWD = Array.from({ length:280 }, () => [Math.random(), Math.random(), Math.floor(Math.random()*5)]);
const CROWD_C = ['#2b3a4a', '#4a3a2e', '#6b5a48', '#203528', '#5a2f35'];
let SKIN = '#c69c7c', HAIR = '#2a1d16';   // let: paintMan sets them for one man
function luma(hex) { const [r, g, b] = hexRgb(hex); return (0.299*r + 0.587*g + 0.114*b)/255; }
function shade(hex, k) { const a = hexRgb(hex); return `rgb(${a.map(v => Math.round(v*(1-k) + 11*k)).join(',')})`; }
function kitOf(team, p = null) { const k = M.kit[team]; return { shirt:k.fill, trim:k.trim, hoops:k.hoops, design:k.design || (k.hoops ? 'hoops' : 'plain'), third:k.third || null, edge:k.edge || null, shorts:luma(k.fill) > 0.6 ? '#1b2233' : '#ece9df', boots:lockerBoots(team, p) }; }   // boots: the Locker's on your side in a match you play, else null for black (src/locker.js); p, the man drawn when a close-up knows him, so a career's are his alone
function seg(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function rrect(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function cutGeom() { const W = V.W, H = V.H; return { W, H, horizon:H*0.38, ground:H*0.83, sc:H*0.15 }; }
// The touchline rig stays still through an engagement. Project the grass once
// at this lens and keep just one bounded surface, including the studs' scuffs.
let setField = null;
function setPieceField(g) {
  const { W,H,horizon }=g, c=M.cut, weather=matchConditions(), venue=turfVenue();
  if (!dayCurrent() || !c || W<1 || H<1) return false;
  const line=c.kind==='lineout', pack=c.kind==='scrum';
  const mx=clamp(c.x ?? c.mark?.x ?? M.ball.x ?? 60,0,120);
  const my=clamp(c.y ?? c.mark?.y ?? M.ball.y ?? 35,0,70);
  // Freeze the patch at the mark. The pack can drive over it without sliding the turf.
  const seed=(Math.floor(mx)*103+Math.floor(my)*37)|0;
  const tag=[W,H,V.dpr,weather,venue,c.kind,seed].join('/');
  if (setField?.tag!==tag) {
    const canvas=setField?.canvas || document.createElement('canvas');
    const h0=H-horizon, scale=Math.min(1.65,V.dpr || 1,Math.sqrt(266240/(W*h0)));
    const w=canvas.width=Math.ceil(W*scale),h=canvas.height=Math.ceil(h0*scale);
    const pen=canvas.getContext('2d'), im=pen?.createImageData?.(w,h);
    if(!im?.data) {setField=null;return false;}
    const data=im.data, wet=weather==='rain', night=weather==='night';
    const rough=(venue==='club'?1.34:venue==='county'?1.12:1)*(wet?1.42:1);
    const depth=(line?6.9:5.4), sc=H*(line?.15:pack?.20:.185), feet=H*(line?.83:pack?.85:.84);
    const cx=line?.3*W:W/2, field=turfWearMap();
    for(let j=0;j<h;j++) {
      const f=(j+.5)/h, near=f*f, d=(.055+f*h0/(feet-horizon))/1.055;
      const z=depth/d-depth, meter=sc*d, py=clamp(my-z,.01,69.99);
      const daylight=1-(night?.25:.17)*(1-f)**3;
      const blade=clamp(Math.round(meter*.033*h/h0),1,6);
      for(let i=0,p=j*w*4;i<w;i++,p+=4) {
        const x=((i+.5)*W/w-cx)/meter, px=clamp(mx+x,.01,119.99);
        const grain=turfHash(i,j+seed), tuft=turfHash(i>>1,(j>>1)+seed+901);
        const patch=turfHash(x*8+1024|0,z*9+1024|0);
        const cut=(Math.floor((px+0.2)/5)&1)?-2.7:2.7;
        const side=(i/w-.5), light=daylight-(night?.44:.21)*side*side;
        const clump=(turfHash(i>>3,(j>>2)+seed)-.5)*5;
        const root=clamp(1-(z/.92)**2-((Math.abs(x)-1.1)/1.05)**2,0,1);
        const wear=rough*(.37*turfWearAt(field,px,py)+root*(line?.17:.50));
        const rub=clamp((wear*(.38+1.36*patch)-grain)*1.55,0,1);
        const value=(grain-.5)*(6+20*near)+(tuft-.5)*11+(patch-.5)*9+clump+cut;
        const soil=wet?.88:.59;
        data[p]=((night?42:wet?67:73)+value+rub*soil*53)*light;
        data[p+1]=((night?118:wet?113:131)+value*1.25-rub*soil*54)*light;
        data[p+2]=((night?72:wet?66:65)+value*.84-rub*soil*36)*light;
        data[p+3]=255;
        // Short, inclined blades in front of the boots. A wet pitch has
        // flattened thatch and the odd glint on a worn clod.
        if(grain<.046 && j>blade && i>1 && i<w-2) {
          const rise=1+Math.round((blade-1)*tuft*(wet?.55:1));
          const gleam=wet && rub>.3 && tuft>.68 ? 45 : rub>.34 ? -21 : 12+patch*14;
          for(let k=1;k<=rise;k++) {
            const q=p-4*(k*w+(k*2>rise?(cut<0?-1:1):0));
            data[q]+=gleam*.77*near;data[q+1]+=gleam*near;data[q+2]+=gleam*.57*near;
          }
        }
      }
    }
    pen.putImageData(im,0,0);
    pen.scale(w/W,h/h0);
    // Paired stud marks follow the two packs, with a few older divots further out.
    for(let i=0;i<(line?50:112);i++) {
      const z=turfHash(i,seed+14)*2.9-.9;
      const m=sc*depth/(z+depth), y=(feet-horizon)*m/sc;
      const x=i<45&&!line ? cx+(i%2?1:-1)*m*(.8+turfHash(i,seed+400)*1.1) : W*turfHash(i,seed+447);
      for(let t=0;t<9;t++) {
        const b=(turfHash(i,t+31)-.5)*m*.16, yy=y+b*.24+(turfHash(t,i+831)-.5)*m*.048;
        pen.fillStyle=t%3===0?'#c0ba725c':wet?'#30291f93':'#1c281d61';
        pen.fillRect(x+b,yy,m*.032,.65+m*.009);
      }
    }
    setField={canvas,tag};
  }
  ctx.drawImage(setField.canvas,0,horizon-0.5,W,H-horizon+0.5);
  return true;
}
function drawStage(g) {
  const { W, H, horizon } = g;
  drawStands(g, horizon, 0, 0.04);
  if (setPieceField(g)) {
    drawConditions(horizon);
    dayStandLight({ W,H,hz:horizon });
    return;
  }
  ctx.fillStyle = '#2b6334'; ctx.fillRect(0, horizon, W, H - horizon);
  const vx = W*0.5, vy = horizon - H*0.9, k = (horizon - vy)/(H - vy);
  ctx.fillStyle = '#326e3b';
  for (let i = -14; i < 14; i += 2) {
    const a = vx + i*W*0.09, b = vx + (i+1)*W*0.09;
    ctx.beginPath(); ctx.moveTo(a, H); ctx.lineTo(b, H); ctx.lineTo(vx + (b-vx)*k, horizon); ctx.lineTo(vx + (a-vx)*k, horizon); ctx.closePath(); ctx.fill();
  }
  const sh = ctx.createLinearGradient(0, horizon, 0, H);
  sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(0.4, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, horizon, W, H - horizon);
  drawConditions(horizon);
}
/* A side-on player. x/gy: feet position in px; sc: px per metre.
   o.face 1 = facing right; o.lean 0..1 bends the body forward (1 = horizontal);
   o.crouch 0..1; o.lift metres off the ground; o.arms down|up|bind|reach|carry; o.stride run phase. */
function fig(x, gy, sc, kit0, o) {
  const f = o.face || 1, lift = (o.lift || 0)*sc, lean = o.lean || 0, cr = o.crouch || 0, w = sc*0.15;
  const dk = o.dim || 0, tone = h => dk ? shade(h, dk) : h;
  const kit = { shirt:tone(kit0.shirt), trim:tone(kit0.trim), shorts:tone(kit0.shorts), third:kit0.third ? tone(kit0.third) : null, design:kit0.design }, skin = tone(SKIN), hair = tone(HAIR);
  const edge = kit0.edge && !kitPainted(kit) ? tone(kit0.edge) : null;   // a Plain shirt's third (kitEdgeOf): the trim's top edge and the cuff
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ellipse(x, gy, sc*(0.42 - Math.min(o.lift || 0, 1.5)*0.12), sc*0.08); ctx.fill();
  ctx.save(); ctx.translate(x, gy - lift); ctx.scale(f, 1);
  ctx.lineCap = 'round';
  const hipH = (0.95 - cr*0.4)*sc, st = o.stride || 0;
  for (const [hx, sw] of [[-0.04*sc, Math.sin(st)], [0.04*sc, -Math.sin(st)]]) {
    let fx = hx + sw*0.34*sc + lean*0.12*sc, kx = (hx + fx)/2 + cr*0.3*sc + sw*0.06*sc, ky = -hipH*0.5;
    if (o.drive) { fx = hx - 0.55*sc + sw*0.06*sc; kx = hx - 0.12*sc; ky = -hipH*0.42; }
    ctx.strokeStyle = kit.shorts; ctx.lineWidth = w*1.15; seg(hx, -hipH, kx, ky);
    ctx.strokeStyle = kit.shirt; ctx.lineWidth = w*0.85; seg(kx, ky, fx, -0.07*sc);
    ctx.fillStyle = kit0.boots || '#111'; ctx.fillRect(fx - 0.04*sc, -0.08*sc, 0.2*sc, 0.08*sc);
  }
  ctx.translate(0, -hipH); ctx.rotate(lean*1.42);
  ctx.strokeStyle = C.outline; ctx.lineWidth = 1.5;
  ctx.fillStyle = kit.shirt; rrect(-0.2*sc, -0.64*sc, 0.4*sc, 0.68*sc, 0.12*sc); ctx.fill();
  if (kitPainted(kit)) {                                     // a design (src/kit-design.js), side on: he shows his right side facing right, his left facing left
    const xb = f > 0 ? -0.2 : 0.2, rim = KIT_ASYM[kit.design] && kit.design !== 'sash';   // halves and quarters side on: the far half at his back and his chest, the outer sixth of the torso each, a third in all, or the shirt reads as one colour (the owner, 15 Nov 2026: "Widen the Strip")
    ctx.save(); ctx.clip(); kitPaintBox(ctx, kit, -0.2*sc, 0.2*sc, -0.64*sc, 0.04*sc, (x, y) => ({ z:0.95 - y/sc*0.78, xb:rim && Math.abs(x/sc) > 0.133 ? -xb : xb, u:x/sc })); ctx.restore();
    ctx.stroke();
  } else { ctx.stroke();
  ctx.fillStyle = kit.trim; ctx.fillRect(-0.19*sc, -0.5*sc, 0.38*sc, 0.07*sc);
  if (edge) { ctx.fillStyle = edge; ctx.fillRect(-0.19*sc, -0.5*sc, 0.38*sc, 0.025*sc); ctx.fillStyle = kit.trim; } }
  if (kit0.hoops && !kitPainted(kit)) { ctx.fillRect(-0.19*sc, -0.34*sc, 0.38*sc, 0.07*sc); ctx.fillRect(-0.19*sc, -0.18*sc, 0.38*sc, 0.07*sc); }
  ctx.fillStyle = kit.shorts; rrect(-0.21*sc, -0.06*sc, 0.42*sc, 0.16*sc, 0.05*sc); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0.04*sc, -0.78*sc, 0.13*sc, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0.02*sc, -0.81*sc, 0.135*sc, Math.PI*0.85, Math.PI*2.05); ctx.fill();
  const sx = 0.03*sc, sy = -0.56*sc;
  const ARMS = { up:[0.1, -1.24], bind:[0.56, -0.48], reach:[0.62, -0.78], carry:[0.3, -0.32], down:[0.1, -0.1] };
  const [ex, ey] = (ARMS[o.arms] || ARMS.down).map(v => v*sc);
  const mx = (sx + ex)/2, my = (sy + ey)/2;
  ctx.strokeStyle = kitPainted(kit) ? kitSleeve(kit, f > 0 ? -0.25 : 0.25) : kit.shirt; ctx.lineWidth = w*0.85; seg(sx, sy, mx, my);   // the near sleeve, the near shoulder's colour
  ctx.strokeStyle = skin; ctx.lineWidth = w*0.7; seg(mx, my, ex, ey);
  if (edge) { const L = Math.hypot(mx - sx, my - sy) || 1, c = 0.04*sc/L; ctx.strokeStyle = edge; ctx.lineWidth = w*0.85; ctx.lineCap = 'butt'; seg(mx - (mx - sx)*c, my - (my - sy)*c, mx, my); }   // the cuff, at the sleeve's end
  ctx.restore();
}
// A regulation-style four-panel oval. Make the ball once, in its own frame,
// so a spinning chip and a held kick use identical seams without a per-frame bake.
let dayBallFace = null;
function dayMakeBall() {
  if (dayBallFace) return dayBallFace;
  const c=document.createElement('canvas'); c.width=192; c.height=128;
  const g=c.getContext('2d');
  if (!g) return null;
  g.save();g.translate(96,64);
  const shape=()=>{
    g.beginPath();g.moveTo(-88,0);
    g.bezierCurveTo(-86,-22,-43,-56,0,-56);g.bezierCurveTo(43,-56,86,-22,88,0);
    g.bezierCurveTo(86,22,43,56,0,56);g.bezierCurveTo(-43,56,-86,22,-88,0);
    g.closePath();
  };
  shape();g.fillStyle='#fffcf0';g.fill();g.save();g.clip();
  for (const side of [-1,1]) {
    g.save();g.scale(side,side);
    g.beginPath();g.moveTo(-86,-36);g.lineTo(-52,-49);
    g.bezierCurveTo(-8,-40,-9,17,-50,46);
    g.bezierCurveTo(-23,-2,-56,-28,-86,-20);
    g.fillStyle='#15334e';g.fill();
    g.beginPath();g.moveTo(-87,-12);
    g.bezierCurveTo(-61,-26,-38,-13,-44,21);
    g.bezierCurveTo(-52,-6,-64,-1,-90,4);
    g.fillStyle='#198178';g.fill();
    g.restore();
  }
  g.lineWidth=1.75;g.strokeStyle='rgba(48,57,68,.66)';
  for (const h of [-18,61]) {
    g.beginPath();g.moveTo(-88,0);g.quadraticCurveTo(-6,h,88,0);g.stroke();
  }
  // A few rows of rubber dimples remain visible on high-density displays.
  g.fillStyle='rgba(55,63,70,.12)';
  for(let y=-52;y<53;y+=5)for(let x=-87+((y+52)%10)*0.5;x<87;x+=5)g.fillRect(x,y,1.3,1.3);
  g.scale(1,.68);
  const glaze=g.createRadialGradient(-29,-42,1,-8,-25,108);
  glaze.addColorStop(0,'rgba(255,255,255,.78)');glaze.addColorStop(.44,'rgba(255,255,255,0)');
  glaze.addColorStop(.7,'rgba(24,40,51,.08)');glaze.addColorStop(.94,'rgba(8,22,36,.43)');
  glaze.addColorStop(1,'rgba(15,28,43,.31)');
  g.fillStyle=glaze;g.fillRect(-90,-90,180,180);g.restore();
  shape();g.lineWidth=5;g.strokeStyle='rgba(12,26,32,.84)';g.stroke();
  g.restore();
  dayBallFace=c;
  return c;
}
function cutBall(x, y, sc, ang) {
  const rx = Math.max(5, sc*0.17);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0);
  const look = lockerBall();                               // the Locker's ball in a match you play (src/locker.js)
  if (!look && dayCurrent() && !M.kids && rx >= 5.7 && (M.cut || dayWatching() || dayIntroOn())) {
    const face=dayMakeBall(), unit=rx/88;
    if (face) {
      ctx.drawImage(face,-96*unit,-64*unit,192*unit,128*unit);
      ctx.restore();return;
    }
  }
  ctx.fillStyle = look ? lockerBallFill(look, rx) : '#f6f3ea'; ctx.strokeStyle = look ? look.line : '#3b2f22'; ctx.lineWidth = 1.4;
  ellipse(0, 0, rx, rx*0.62); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function cutText(text, y, size, alpha) {
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0*(alpha == null ? 1 : alpha);
  ctx.font = `900 ${Math.round(size)}px 'Big Shoulders Display', Impact, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillText(T_(text).toUpperCase(), V.W/2 + 2, y + 3);
  ctx.fillStyle = '#f1eee4'; ctx.fillText(T_(text).toUpperCase(), V.W/2, y);
  ctx.globalAlpha = a0;
}
function cutTag(text, g) {
  ctx.font = `700 ${Math.round(g.H*0.034)}px 'Atkinson Hyperlegible', system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#a7b4a9';
  ctx.fillText(text.toUpperCase(), 16, g.H*0.035);
}
/* two player: each player's cue in the bottom bar of a close-up, in his colour and naming his own key (the on-screen buttons are off,
   so this is where a pair learns that Kick at goal, Push and Jump are the Pass key). The owner's cue stays until the verdict; the
   other player's until his choice locks. [[seat, text], ...], Player 1's first */
const KEYCAP = { KeyW:'W', KeyA:'A', KeyS:'S', KeyD:'D', KeyF:'F', KeyG:'G', KeyH:'H', KeyJ:'J', KeyK:'K', KeyL:'L', Slash:'/', Period:'.', Comma:',', Space:K_('Space'), ShiftLeft:K_('Shift'), ShiftRight:K_('Shift'), Numpad1:K_('Num 1'), Numpad2:K_('Num 2'), Numpad3:K_('Num 3') };
const keyCap = code => { const k = KEYCAP[code]; return k && k.length > 1 ? T_(k) : k; };   // a key's name as shown: the letters are the keyboard's own in every language
function seatKey(s, act, word) {                           // what seat s presses for an action, as the screen names it: a keycap, or a controller button by its position (word: the action's own, which can move it: padPlace, src/input-devices.js)
  const sch = seatScheme(s);
  if (!sch) return padName(act, word);
  if (act === 'x') return sch === 'right' ? T_('Arrows##keys') : 'A D';   // a sideways step or guard
  if (act === 'm') return sch === 'right' ? T_('Arrows##keys') : 'W A S D';
  return keyCap(KB[sch][act][0]) || KB[sch][act][0];
}
function cutCues(c) {
  const out = [], key = (t, act, word) => seatKey(seatOfTeam(t), act, word);
  if (c.kind === 'scrum') { for (const t of [0, 1]) out.push([seatOfTeam(t), key(t, 'a') + ' · ' + T_('Push')]); return out; }
  if (c.kind === 'lineout') { for (const t of [0, 1]) out.push([seatOfTeam(t), key(t, 'a') + ' · ' + T_('Jump')]); return out; }
  if (c.kind === 'maul') return c.result ? out : maulCues(c);   // src/maul.js
  if (c.kind === 'goal') { const t = c.g.team; if (!c.after && !c.g.out && !c.g.watch) out.push([seatOfTeam(t), c.g.type === 'drop' ? key(t, 'b') + ' · ' + T_('Drop Goal') : T_('Hold {0}##keep this key down', key(t, 'a')) + ' · ' + T_('Kick')]); return out; }
  if (c.out != null) return out;
  const k = c.kind, U = c.own, O = 1 - c.own;
  out.push([seatOfTeam(U), k === 'past' ? key(U, 'x') + ' · ' + T_('Step Left') + ' · ' + T_('Step Right') : k === 'pass' ? T_('{0} Pass##press this key', key(U, 'a')) + ' · ' + T_('{0} Dummy##press this key', key(U, 'b')) : k === 'tackle' ? key(U, 'a', 'Tackle') + ' · ' + T_('Tackle') : key(U, 'a', 'Block') + ' · ' + T_('Block')]);
  if (!c.locked) out.push([seatOfTeam(O), k === 'past' ? key(O, 'x') + ' · ' + T_('Guard Left') + ' · ' + T_('Guard Right') : k === 'pass' ? key(O, 'x') + ' · ' + T_('Drift##defence') + ' · ' + T_('Rush##defence') : k === 'tackle' ? key(O, 'x') + ' · ' + T_('Step Left') + ' · ' + T_('Step Right') : key(O, 'b') + ' · ' + T_('Dummy')]);
  out.sort((a, b) => a[0] - b[0]);
  return out;
}
function cutSeatTag(s, x, y, size) {                       // two player: a seat tag (the numeral on the seat colour) over a figure in a close-up, its bottom edge at y
  if (s == null) return;
  const w = Math.max(14, size), h = w*0.9;
  ctx.fillStyle = s === 1 ? C.p2 : C.ctrl; rrect(x - w/2, y - h, w, h, w*0.18); ctx.fill();
  ctx.fillStyle = TAG_INK[s]; ctx.font = `900 ${Math.round(w*0.72)}px 'Big Shoulders Display', Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(s + 1), x, y - h/2 + 0.5);
}
function drawCutCues(c, g) {
  const cues = cutCues(c); if (!cues.length) return;
  const lines = cues.map(([s, text]) => [s, (T_('Player {0}', s + 1) + ' · ' + text).toUpperCase()]), room = cues.length > 1 ? (g.W - 56)/2 : g.W - 32;
  let px = Math.round(g.H*0.034);
  const font = () => { ctx.font = `700 ${px}px 'Atkinson Hyperlegible', system-ui, sans-serif`; };
  font(); ctx.textBaseline = 'middle';
  if (langCode !== 'en') { const floor = Math.max(9, Math.round(px*0.75)); while (px > floor && lines.some(([, t]) => ctx.measureText(t).width > room)) { px--; font(); } }   // another language's longer cues: smaller, then pressed to fit, never over each other (src/lang.js)
  for (const [s, t] of lines) {
    ctx.fillStyle = s === 1 ? C.p2 : C.ctrl; ctx.textAlign = s === 1 ? 'right' : 'left';
    if (langCode !== 'en') ctx.fillText(t, s === 1 ? g.W - 16 : 16, g.H*0.965, room);
    else ctx.fillText(t, s === 1 ? g.W - 16 : 16, g.H*0.965);
  }
}
// The pack uses the same tint, wear and high-resolution sheet as the kicker.
// Each player has a separate cache ID here. Shadows belong on the grass, even
// when a jumper leaves it or a nearer forward crosses a team-mate's boots.
const PACK_SHIRTS = new WeakMap();
function packBody(p, x, floor, k, face, clip, frame, lean = 0, lift = 0, view = 2) {
  const look = lookOf(p), pose = { ...artSprite(clip, frame, face > 0 ? view : 8 - view, false, look) };
  const r = pose.row, bottom = (r[4] - r[6] - 1.5)/ART.man.px;
  const pivot = clip === 'bind' && frame ? (frame === 1 ? 0.39 : 0.2) : 0;
  return { p, pose, k, look, face, floor, lift, view:face > 0 ? view : 8 - view, own:false, pivot, angle:face*lean, sx:x, sy:floor - lift - k*(bottom - pivot*Math.sin(lean)) };
}
// a body for the 3D players: the touchline's camera is low, so the ground hardly shows. The ball is laid over them, at his hands (packHands)
const packAsk = m => ({ clip:m.pose.clip === 'carry' ? 'carryidle' : m.pose.clip, frame:m.pose.frame, yaw:m.view*45*D2R, tilt:0.14, ang:m.angle });
function packHands(m, x, y) { const h = m3Hands(m.p, packAsk(m)); return h ? { x:m.sx + h.x*m.k, y:m.floor - m.lift + h.y*m.k } : packPoint(m, x, y); }
function packPoint(body, x, y) {                           // a point on the rig, in metres in right-facing profile
  const { angle, face, k, sx, sy, pose, look } = body;
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x:sx + (face*x*c - y*s)*k*artWidth(look, pose), y:sy + (face*x*s + y*c)*k };
}
// The rig's back boot is a half metre farther from the high match camera.
// From the touchline, project that leg down to the turf around the planted
// foot. The torso and the binding arm keep the original pose.
function packDrive(m, state) {
  const { p, pose, angle, k, face, pivot } = m;
  const slot = artCell(p, state, pose, 1, true), { c, cv, x, y } = slot;
  const sign = pose.mirror && artAsym(p) ? -1 : 1;          // an asymmetric shirt was already mirrored at bake time
  const split = Math.round((c.S.ox - sign*pivot)*c.T), scale = k/c.T;
  ctx.save(); ctx.translate(m.sx, m.sy); ctx.scale(artWidth(m.look, pose), 1); ctx.rotate(angle);
  ctx.scale(face*sign, 1); ctx.translate((split/c.T - c.S.ox)*k, 0);
  const strip = (a, b) => ctx.drawImage(cv, x + a, y, b-a, c.h, (a-split)*scale, -c.S.oy*k, (b-a)*scale, c.h*scale);
  if (sign > 0) strip(split, c.w); else strip(0, split);
  ctx.transform(1, -sign*(0.265 + angle*face), 0, 1, 0, 0);
  if (sign > 0) strip(0, split + 1); else strip(split - 1, c.w);
  ctx.restore();
}
function drawPack(bodies) {
  const stamp = turfShadow(matchConditions(), 1);
  if (stamp) for (const m of bodies) {
    const w = m.k*(m.pivot ? 4.1 : 3.1), h = m.k*0.59;
    ctx.drawImage(stamp, m.sx - w/2 - (m.pivot ? m.face*m.k*0.57 : 0), m.floor - h/2, w, h);
  }
  const saved = BV.bakes;
  ART.tick++;
  try {
    for (const m of bodies) {
      let state = PACK_SHIRTS.get(m.p);
      if (!state) { state = { noShadow:true }; PACK_SHIRTS.set(m.p, state); }
      m.own = m3Figure(m.p, state, m.sx, m.floor - m.lift, m.k, packAsk(m)); if (m.own) continue;   // the players in 3D
      if (m.pivot) { packDrive(m, state); continue; }
      const nominal = Math.max(m.k, 47/V.dpr);
      artDraw(m, m.p, state, nominal, m.k/nominal, m.angle, m.pose, true);
    }
  } finally { BV.bakes = saved; }
}
function packBall(m, at, size, angle) {
  cutBall(at.x, at.y, size, angle);
  ctx.save(); ctx.translate(at.x, at.y); ctx.scale(m.face, 1);
  goalFingers(m.p, { x:0, y:0 }, Math.max(5, size*0.17), m.face*angle);
  ctx.restore();
}
function scrumFrontRow(c, g, mid) {
  const t = c.t, bound = t >= 0.75, set = t >= SCRUM_SET;
  const close = easeIO(clamp((t - 0.66)/0.31, 0, 1)), lock = easeIO(clamp((t - SCRUM_SET + 0.12)/0.15, 0, 1));
  const bodies = [], scale = Math.min(g.H*0.235, g.W*0.158);
  // Oblique view along three pairs of shoulders. Register the bind at the
  // front of the rig, so a different build cannot open a hole in the tunnel.
  for (let i = 2; i >= 0; i--) {
    const axis = mid + (i - 1)*0.26*scale, floor = (0.825 - i*0.04)*g.H;
    for (const team of [1, 0]) {
      const p = M.players.find(q => q.team === team && q.n === i + 1);
      const face = team ? -1 : 1, effort = clamp((team ? c.theirs : c.mine) || 0, 0, 1.5);
      const drive = set && !c.result && !RM;
      const phase = (t - SCRUM_SET)*(12 + i*0.7) + i*1.8 + team*1.2;
      const press = drive ? Math.sin(phase)*(0.013 + effort*0.021) : 0;
      const frame = set ? (drive && Math.cos(phase) < 0 ? 2 : 1) : bound ? 0 : 2;
      const k = scale*(1.065 - 0.045*i)*(1 + (lookOf(p).h - 1.8)*0.28);
      const m = packBody(p, axis, floor, k, face, bound ? 'bind' : 'crouch', frame, set ? press - 0.052 : 0);
      const gap = 0.43*(1 - close) + 0.13*(1 - lock);
      m.sx -= face*(gap*scale + (set ? 0.50 : bound ? 0.49 : 0.59)*k*artWidth(m.look, m.pose));
      bodies.push(m);
    }
  }
  drawPack(bodies);
}
function lineoutPack(c, g, X, sc) {
  const { H, ground } = g, t = c.t, dt = t - c.throwT, u = dt/c.flight;
  const side = (team, n) => M.players.find(p => p.team === team && p.n === n);
  const thrower = side(c.team, 4), k = sc*1.14*lookOf(thrower).h/1.8;
  const wind = RM ? 0 : easeIO(clamp((dt + 0.23)/0.23, 0, 1)) - 1;
  const release = packBody(thrower, X(-0.82), ground + H*0.045, k, 1, 'catch', 1, 0.105 + 0.20*wind);
  const start = packHands(release, 0.12, -1.965);
  const bodies = [dt < 0.08 ? release : packBody(thrower, release.sx, release.floor, k, 1, dt < 0.45 ? 'catch' : 'idle', 0)];
  const tags = [];
  let holder, catchAt;
  for (const team of [1, 0]) {
    const s = sc*(team ? 0.915 : 1), floor = ground - (team ? 0.059*H : 0);
    const x = X(LINE_X + (team ? 0.62 : -0.17));
    const lift = liftAt(c.jump[team] == null ? null : t - c.jump[team]), high = lift/1.45;
    // Plant the lifters facing in. Extend at the knee, then take the thighs
    // above shoulder height. The jumper is always painted over their grips.
    for (const face of [1, -1]) {
      const p = side(team, face > 0 ? 1 : 3), reach = lift > 0.95;
      const lean = reach ? 0.19 - 0.04*high : 0.045;
      const span = reach ? 0.57 : 0.61;
      bodies.push(packBody(p, x - face*span*s, floor, s*(1.06 + (lookOf(p).h - 1.8)*0.28), face,
        lift < 0.36 ? 'crouch' : 'catch', lift < 0.36 || reach ? 1 : 0, lean));
    }
    const won = c.outcome === 'caught' && c.winner === team, up = lift > 0.12 || won;
    const jumper = packBody(side(team, 2), x, floor, s*c.reach[team]/2.04, -1, 'catch', up ? 1 : 0,
      (team ? 0.065 : -0.06)*high, lift*s, team ? 3 : 2);
    bodies.push(jumper);
    if (M.two) tags.push([seatOfTeam(team), x + (team ? 0.13 : -0.13)*s, floor - (lift + c.reach[team] + 0.18)*s, Math.max(16, H*0.045)]);
    if (won) { holder = jumper; catchAt = packHands(jumper, 0.12, -1.965); }
  }
  drawPack(bodies);
  for (const tag of tags) cutSeatTag(...tag);
  // Interpolate from the actual throwing hands. The release, apex and verdict
  // all use the match clock. No read-ahead of the opposing jumper's decision.
  const endX = X(LINE_X + 0.08), endY = ground - c.catchH*sc;
  let x = start.x, y = start.y;
  if (holder) {
    const settle = easeIO(clamp((t - c.arrive)/0.08, 0, 1));
    x = endX + (catchAt.x - endX)*settle; y = endY + (catchAt.y - endY)*settle;
  } else if (u > 0) {
    x += (endX - start.x)*u;
    y = u <= 1 ? y + (endY - y)*u - 2.8*sc*u*(1-u) : Math.min(ground - 0.1*sc, endY + (u-1)*5*sc);
  }
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ellipse(x, ground, sc*0.12, sc*0.034); ctx.fill();
  if (holder?.own) cutBall(x, y, sc*0.94, 0.36);
  else if (holder) packBall(holder, { x, y }, sc*0.94, 0.36);
  else if (dt <= 0 && release.own) cutBall(start.x, start.y, sc, -0.4);
  else if (dt <= 0) packBall(release, start, sc, -0.4);
  else cutBall(x, y, sc, -0.4 + u*0.76);
}
function drawScrum(c, g) {
  if (practice) dvStage(g.H*0.62); else drawStage(g);
  const { W, H } = g, sc = H*0.2, ground = H*0.85;
  const t = c.t, engaged = t >= SCRUM_SET;
  const mid = W*0.5 + scrumShown(c)*sc*0.7 + (engaged && !c.result && !RM ? Math.sin(t*31)*1.5 : 0);   // the packs meet on the line at dead level and lean the way of the pack ahead, as the bar does
  const gap = engaged ? 0 : t < 0.75 ? 0.9 : 0.4;
  const lean = engaged ? 1 : t < 0.75 ? 0.5 : 0.85, crouch = engaged ? 0.75 : t < 0.75 ? 0.35 : 0.65;
  // far prop, hooker, near prop: the far two sit just behind and darker
  const packed = !practice && artReady();
  if (packed) scrumFrontRow(c, g, mid);
  else { const pack = () => { for (const [k, dy, dim] of [[0.86, -0.045, 0.42], [0.93, -0.022, 0.22], [1, 0, 0]]) {
    const s = sc*k;
    for (const team of [1, 0]) {
      const f = team === 0 ? 1 : -1, reach = practice && M3.live ? 0.68 : 0.92;   // the players in 3D are slimmer, and stand closer to meet
      if (!(practice && dvScrumMan(team, dim ? (dim > 0.3 ? 2 : 1) : 0, mid - f*(reach + gap/2)*s, ground + dy*H, s, f, t, engaged))) fig(mid - f*(0.92 + gap/2)*s, ground + dy*H, s, kitOf(team), { face:f, lean, crouch, arms:'down', drive:t >= 0.75, dim });
    }
  } };
  if (practice) m3Together(pack); pack(); }
  if (M.two) for (const team of [0, 1]) {                     // the seat tag over each pack, and that pack's Early or Good Hit for 0.9s
    const f = team === 0 ? 1 : -1, px = mid - f*((packed ? 1.3 : 0.92) + gap/2)*sc, ty = ground - 1.75*sc, tag = Math.max(16, H*0.045);
    cutSeatTag(seatOfTeam(team), px, ty, tag);
    const m = c.msg[team];
    if (m && t - m.at < 0.9) { ctx.fillStyle = ringCol(team); ctx.font = `800 ${Math.round(H*0.045)}px 'Big Shoulders Display', Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(T_(m.text).toUpperCase(), px, ty - tag*0.9 - 4); }
  }
  // whose ball it will be (2026-11-09): the bar's middle is the line that decides it, and the feeder's head start leans the bar its
  // way from Crouch (SCRUM_HEAD). Each half fills at that pack's penalty line, in the colour of the pack ahead; dead level shows no
  // fill and is the feeder's. The ball sits between the bar and the name of the side whose ball it is. A drill's bar has no ball:
  // its line is the mark, and it reads as it always did
  const side = H*0.075, over = Math.max(0, W*0.69 + 10 + side + (practice ? 0 : 2*Math.max(8, H*0.022)*1.1 + 8) - bigLeft());   // side: the room for a name. over: how far the far name would reach under Push on a small phone, so the bar moves left by it
  const bw = W*0.38, bx = W*0.5 - bw/2 - over, bm = bx + bw/2, by = H*0.885, bh = Math.max(8, H*0.022), frac = scrumBar(c), rb = bh*1.1, slot = practice ? 0 : 2*rb + 8;
  // the feed: the ball waits at the mouth of the tunnel, clear of the bar, then rolls in
  const roll = engaged ? clamp((t - SCRUM_SET - 0.2)/0.35, 0, 1) : 0, shF = c.feed === 0 ? 1 : -1, fs = sc*(1.1 - 0.25*roll);
  cutBall(mid - shF*0.5*sc*(1 - roll), Math.min(ground + (0.06 - 0.075*roll)*H, by - 7 - Math.max(5, fs*0.17)*0.62), fs, roll*6);
  // calls
  const call = t < 0.75 ? K_('Crouch##scrum call') : t < 1.3 ? K_('Bind##scrum call') : t < 1.9 ? 'Set' : null;
  const spoken = t - (c.noteAt ?? -9) < 0.9;   // Good Timing or Early is up (scrumPush), where Set would stand: one at a time
  if (call && t > CUT_IN && !(call === 'Set' && spoken)) cutText(call === 'Set' ? T_('Set##scrum call') : call, H*(packed ? 0.29 : 0.37), H*(call === 'Set' ? 0.17 : 0.13), call === 'Set' ? 1 : 0.92);
  ctx.fillStyle = 'rgba(8,14,10,.8)'; rrect(bx - 3, by - 3, bw + 6, bh + 6, 4); ctx.fill();
  ctx.fillStyle = M.two ? (frac >= 0 ? ringCol(0) : ringCol(1)) : (frac >= 0 ? C.ctrl : showCol(1));   // two player: each pack's gain in its player's colour
  if (frac > 0) ctx.fillRect(bm, by, bw/2*frac, bh); else if (frac < 0) ctx.fillRect(bm + bw/2*frac, by, -bw/2*frac, bh);
  ctx.fillStyle = '#f1eee4'; ctx.fillRect(bm - 2, by - 6, 4, bh + 12);   // the line
  ctx.font = `800 ${Math.round(H*0.04)}px 'Big Shoulders Display', Impact, sans-serif`; ctx.textBaseline = 'middle';
  ctx.textAlign = 'right'; ctx.fillText(practice ? T_('YOU') : M.nat[0].id, bx - 10 - slot, by + bh/2);
  ctx.textAlign = 'left'; ctx.fillText(practice ? T_('THEM') : M.nat[1].id, bx + bw + 10 + slot, by + bh/2);
  if (!practice) cutBall(scrumAhead(c) === 0 ? bx - 7 - rb : bx + bw + 7 + rb, by + bh/2, rb/0.17);
}
function drawLineout(c, g) {
  drawStage(g);
  const { W, H, ground } = g, t = c.t;
  const sc = Math.min(g.sc, (W*0.96 - W*0.3)/((LINE_X + 1.15)*0.9 + 0.25));   // the far lifter stays on screen
  const X = m => W*0.3 + m*sc*0.9;   // clear of the joystick on the left
  ctx.strokeStyle = 'rgba(244,241,232,.85)'; ctx.lineWidth = 3;
  seg(X(-0.6), H, X(-0.6) + (W*0.5 - X(-0.6))*0.18, g.horizon);
  if (!practice && artReady()) return lineoutPack(c, g, X, sc);
  const thrown = t >= c.throwT;
  fig(X(-0.2), ground + 0.05*H, sc*1.08, kitOf(c.team), { face:1, arms:thrown ? 'reach' : 'up', crouch:thrown ? 0 : 0.1, lean:thrown ? 0.15 : 0 });
  for (const team of [1, 0]) {
    const k = team === 0 ? 1 : 0.88, off = team === 0 ? 0 : 0.4, gy = ground + (team === 0 ? 0 : -0.08*H), s = sc*k;
    const lift = liftAt(c.jump[team] == null ? null : t - c.jump[team]);
    const kit = kitOf(team);
    fig(X(LINE_X + off - 0.75), gy, s, kit, { face:-1, arms:lift > 0.3 ? 'up' : 'carry', crouch:lift > 0.3 ? 0.05 : 0.3 });
    fig(X(LINE_X + off + 0.75), gy, s, kit, { face:-1, arms:lift > 0.3 ? 'up' : 'carry', crouch:lift > 0.3 ? 0.05 : 0.3 });
    fig(X(LINE_X + off), gy, s, kit, { face:-1, lift, arms:lift > 0.15 || (c.winner === team) ? 'up' : 'down' });
    if (M.two) cutSeatTag(seatOfTeam(team), X(LINE_X + off), gy - (lift + 2.45)*s, Math.max(16, H*0.045));   // the seat tag over each jumper
  }
  let bx, bh, ang = 0;
  if (!thrown) { bx = -0.05; bh = 2.5; }
  else if (c.outcome === 'caught') { const off = c.winner === 0 ? 0 : 0.4; bx = LINE_X + off; bh = handAt(c, c.winner, t) + 0.08; }
  else {
    const u = (t - c.throwT)/c.flight;
    if (u <= 1) { bx = -0.05 + (LINE_X + 0.05)*u; bh = 2.5 + (c.catchH - 2.5)*u + 2.8*u*(1-u); ang = -0.5 + u; }
    else { bx = LINE_X + (u-1)*LINE_X*1.1; bh = Math.max(0.1, c.catchH - (u-1)*5); ang = u; }
  }
  const gyB = c.outcome === 'caught' && c.winner === 1 ? ground - 0.08*H : ground;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ellipse(X(bx), gyB, sc*0.12, sc*0.035); ctx.fill();
  cutBall(X(bx), gyB - bh*sc*(c.outcome === 'caught' && c.winner === 1 ? 0.88 : 1), sc, ang);
}
function drawCut() {
  const c = M.cut; if (!c) return;
  const g = cutGeom();
  const ease = u => 1 - Math.pow(1 - u, 3);
  const ein = ease(clamp(c.t/CUT_IN, 0, 1)), eout = c.exit > 0 ? ease(clamp(c.exit/CUT_OUT, 0, 1)) : 0;
  const left = RM ? 0 : eout*g.W, right = RM ? g.W : ein*g.W;
  if (right - left <= 0.5) return;
  ctx.save();
  if (RM) ctx.globalAlpha = Math.min(ein, 1 - eout);
  ctx.beginPath(); ctx.rect(left, 0, right - left, g.H); ctx.clip();
  if (c.kind === 'scrum') drawScrum(c, g);
  else if (c.kind === 'lineout') drawLineout(c, g);
  else if (c.kind === 'goal') drawKick(c, g);
  else if (c.kind === 'maul') drawMaul(c, g);              // src/render-maul.js
  else drawDuel(c, g);
  if (!practice) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, g.W, g.H*0.07); ctx.fillRect(0, g.H*0.93, g.W, g.H*0.07); }   // the broadcast bars are a match's
  if (!(hintShown[0] && hintShown[0].title)) cutTag(cutTitle(c), g);   // a hints card with a title sits where the tag goes and names the moment itself
  if (M.two) drawCutCues(c, g);
  ctx.restore();
  if (RM) return;
  ctx.fillStyle = C.ctrl;
  if (ein < 1) ctx.fillRect(right - 3, 0, 6, g.H);
  if (eout > 0 && eout < 1) ctx.fillRect(left - 3, 0, 6, g.H);
}
