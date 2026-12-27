/* ---------- the 3D replay (23 Dec 2026) ----------
   The owner: "let's start with an initial 3d replay. The start of the game is a camera pan which looks 3d". That pan is flat pictures in a
   perspective: it looks 3D because the camera only slides. Here the camera goes round: it opens high and wide behind the attack, as the pan
   does, comes round the touchline side and finishes low in front of the scorer, in one move, over the same recorded frames as before
   (src/try-replay.js). Tries and cover tackles; a goal kick keeps its own view.
   It is drawn with WebGL 2 on a canvas of its own and laid on the match's canvas, so the banner, the clock and the bar on top are as they were.
   No library, no download. Where WebGL 2 is missing, fails or is too slow, r3Draw answers false and the replay is the 2D one, as it always was.
   Drawing only: no random number, no player, clock or camera of the match is touched. REPLAY3D={"on":false} draws every replay as before. */
const REPLAY3D = { on:true, drop:42, slow:75, rest:20000 };  // drop: milliseconds a frame past which the picture is made smaller. Low Power Mode holds an iPhone to 33, and that is not slow. slow: milliseconds a frame, at the smallest size, past which this phone keeps the 2D replay. rest: how long an unwatched replay keeps its memory
// REPLAY3D_TUNE
const R3 = { gl:null, canvas:null, off:false, lost:0, shots:new WeakMap(), scale:0, pace:0, last:0, gaps:[], rest:0, making:null, spare:null, seen:null, due:false, why:'', plain:false };   // plain: the cheap setting (src/look-3d.js). spare: what it needs, on its way while the full one shows; due: it is wanted as soon as that is there
const R3_SCALES = [1, 0.8, 0.62, 0.5];
const R3_UNIT = { noise:5, bump:6, folds:7, skin:8, hair:9, up:10 };   // where each picture sits on the graphics chip, after the five every frame has (the shadow, the sheet, the pitch, the shirts, the numbers): one place each, so that nobody reads another's. up: where a new one is put to be loaded

/* ---------- small sums ---------- */
const r3Hex = c => hexRgb(c).map(v => (v/255)**2.2);        // a colour as light, for the shaders
const r3Hash = (x, y) => turfHash(x, y);
function r3Look(eye, to) {                                  // a camera's view: columns, y up
  const f = r3Unit([to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]]), s = r3Unit(r3Cross(f, [0, 1, 0])), u = r3Cross(s, f);
  return { f, s, u, m:[s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -r3Dot(s, eye), -r3Dot(u, eye), r3Dot(f, eye), 1] };
}
function r3Times(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4 + r]*b[c*4 + k]; o[c*4 + r] = s; } return o; }
const r3Lens = (fov, aspect, n, f, [x, y] = [0, 0]) => { const t = 1/Math.tan(fov/2); return [t/aspect, 0, 0, 0, 0, t, 0, 0, -x, -y, (f + n)/(n - f), -1, 0, 0, 2*f*n/(n - f), 0]; };
const r3Box = (w, h, n, f) => [1/w, 0, 0, 0, 0, 1/h, 0, 0, 0, 0, -2/(f - n), 0, 0, 0, -(f + n)/(f - n), 1];

/* ---------- the clip's clock and its camera ----------
   A camera place is round the ball: turn 0 is behind the attack, a quarter turn is the touchline, half a turn is in front. */
const R3_PATHS = [2.30, 2.65, 1.95, 1.60, 1.25].flatMap(r => [[1, r], [-1, r]]);   // the side, and how far round it finishes
const R3_LINE = [0.86, 0.80];                               // the most of the replay the film takes: a tackle's, a try's. The rest is what follows it: the fall, or the dive over the line
const R3_EDGE = 2.6;                                        // metres past the pitch's lines a camera can stand: the boards are at 4
const R3_DEEP = [0.25, 420];                                // the nearest and the farthest a lens sees, metres
const r3Ease = t => { t = clamp(t, 0, 1); return t*t*t*(t*(6*t - 15) + 10); };
function r3Shot(shot) {
  let s = R3.shots.get(shot);
  if (s) return s;
  const F = shot.frames, n = F.length - 1, end = F[n];
  let scorer = shot.tackle ? -1 : end.held, near = 2.6;
  if (!shot.tackle && scorer < 0) M.players.forEach((p, i) => {   // a loose ball is grounded by the nearest of the attack on his feet: the engine doesn't keep who
    const j = i*DAY_FILM.stride, d = hyp(end.poses[j] - end.x, end.poses[j+1] - end.y);
    if (p.team === shot.team && end.poses[j+6] >= 0 && d < near) { near = d; scorer = i; }
  });
  // a tackle's film ends as the ball comes loose, a frame or two after he had it: here he goes down with it in his arms
  const held = F.map(f => f.held);
  let keep = n;
  while (keep >= 0 && held[keep] < 0) keep--;
  if (shot.tackle && keep >= 0 && keep < n && n - keep < 5 && end.poses[held[keep]*DAY_FILM.stride + 6] < 0) held.fill(held[keep], keep);
  s = { held, line:R3_LINE[scorer >= 0 ? 1 : 0], loose:scorer >= 0 && end.held < 0 ? [end.x, end.y] : null, tracks:M.players.map((_, i) => r3Track(shot, i, held)), n, scorer, dir:dirOf(shot.team), end:F[n].t, after:clamp(shot.span*0.17, 0.45, 0.8), path:R3_PATHS[0] };
  // a man still holding the scorer as the film ends goes over with him; in a tackle the two have already stopped
  for (const T of s.tracks) if (T.state[n] > 0) { const W = s.tracks[scorer], by = W && hyp(W.x[n] - T.x[n], W.y[n] - T.y[n]) < 2.5; if (!W || by) { T.vx[n] = W ? W.vx[n] : 0; T.vy[n] = W ? W.vy[n] : 0; } }
  // a short film is stretched to a second and a half or more, and what follows it is not: both run at one speed over the join, and the camera starts part of the way round
  s.line = Math.min(s.line, 1/(1 + 1.47*s.after/shot.span)); s.part = clamp(shot.span/2.4, 0.3, 1);
  // the ball's line for the camera to follow: the frames and the run-on past them, with a pass's zigzag taken out
  const bx = F.map(f => f.x), by = F.map(f => f.y), bz = F.map(f => f.z), T = s.loose ? null : s.tracks[held[n]];
  for (let k = 1; k <= 15; k++) {
    const p = T ? r3Man(T, n, k/DAY_FILM.hz, null, scorer >= 0 ? k/DAY_FILM.hz : null) : null;
    bz.push(1.12); bx.push(p ? p.x + (scorer >= 0 ? 0.45*Math.cos(p.yaw) : 0) : F[n].x); by.push(p ? p.y + (scorer >= 0 ? 0.45*Math.sin(p.yaw) : 0) : F[n].y);
  }
  s.bx = r3Blur(r3Blur(bx, 5), 3); s.by = r3Blur(r3Blur(by, 5), 3); s.bz = r3Blur(r3Blur(bz, 2), 2); s.top = Math.max(...s.bz);
  // the side with the clearest look at the ball, most of all at the finish
  let best = Infinity;
  for (const path of R3_PATHS) {
    let cost = Math.abs(path[1] - 2.3)*0.8;
    for (let k = 4; k <= 25; k++) {
      const u = k/25, now = r3Clock(shot, s, u), c = r3Camera(s, u, now, path), w = 0.15 + 2.4*u*u*u, who = held[Math.min(n, Math.round(now.at))], dx = c.on[0] - c.eye[0], dy = c.on[1] - c.eye[2], d = hyp(dx, dy);
      cost += w*0.12*c.pushed;
      const block = (x, y, r) => {                          // in the way, or in the lens
        const px = x - c.eye[0], py = y - c.eye[2], z = (px*dx + py*dy)/d, a = Math.abs(px*dy - py*dx)/d, near = hyp(px, py);
        if (z > -0.5 && z < d - 0.7 && a < r) cost += w*(r - a)*1.3;
        if (near < 2.6 && z > -0.5) cost += w*(2.6 - near)*0.5;
      };
      for (const T of s.tracks) if (T.i !== who && T.i !== scorer) { const p = r3Where(T, now.at, now.after); block(p[0], p[1], 1.05); }
      for (const x of [10, 110]) for (const y of [KICK.upL, KICK.upR]) block(x, y, 0.8);
    }
    if (cost < best) { best = cost; s.path = path; }
  }
  R3.shots.set(shot, s);
  return s;
}
// Where a moment of the replay is on the film: at, the place between two frames; after, the seconds past the last. It slows into the line, as the 2D one does
function r3Clock(shot, s, progress) {
  const F = shot.frames, f = clamp(progress/s.line, 0, 1), t = F[0].t + shot.span*f*(1.33 - 0.33*f);
  let i = 1;
  while (i < s.n && F[i].t < t) i++;
  const a = F[i-1], b = F[i], g = clamp((progress - s.line)/(1 - s.line), 0, 1);
  return { t, at:f >= 1 ? s.n : i - 1 + clamp((t - a.t)/(b.t - a.t), 0, 1), after:s.after*(g - 0.25*g*g*g)/0.75 };
}
function r3Camera(s, progress, now, path = s.path) {
  const [side, round] = path, d = s.dir, k = now.at + now.after*DAY_FILM.hz, i = Math.min(s.bx.length - 1, Math.floor(k)), bx = r3Read(s.bx, i, k - i), by = r3Read(s.by, i, k - i);
  const p = 1 - (1 - clamp(progress, 0, 1))*s.part, up = Math.max(0, (RM ? s.top : r3Read(s.bz, i, k - i)) - 1.6), swing = RM ? 0 : r3Ease((p - 0.06)/0.80), close = RM ? 0.68 : r3Ease((p - 0.02)/0.88), low = RM ? 0.4 : r3Smooth((p - 0.04)/0.80);
  const turn = RM ? 1.95 : 0.26 + (round - 0.26)*swing, back = 22 + (5.4 - 22)*close - (s.scorer >= 0 && !RM ? 1.15*r3Smooth((p - 0.80)/0.2) : 0), high = RM ? 3.4 : 9.4 + (1.15 - 9.4)*low + 2.2*(1 - r3Smooth(p/0.16));
  const lead = 3.4*(1 - close), ax = bx + d*lead, ay = by + (35 - by)*0.10*(1 - close);
  let ex = bx - d*Math.cos(turn)*back, ey = by + side*Math.sin(turn)*back;
  const cx = clamp(ex, -R3_EDGE, 120 + R3_EDGE), cy = clamp(ey, -R3_EDGE, 70 + R3_EDGE), pushed = hyp(ex - cx, ey - cy);
  ex = cx; ey = cy;
  const gap = hyp(ex - bx, ey - by), lens = (36 - 3*close)*Math.PI/180*clamp(gap/back, 0.9, 1) + (gap < back*0.8 ? 0.05 : 0);
  return { eye:[ex, high + Math.min(2.2, pushed*0.16)*(1 - close*0.6), ey], at:[ax, 1.25 + 0.42*up - 0.25*close - (s.scorer >= 0 && !RM ? 0.62*r3Smooth((p - 0.74)/0.16) : 0), ay], on:[bx, by], fov:up ? Math.max(lens, 2*Math.atan((0.64*up + 1.5)/gap)) : lens, pushed };   // a kick ahead: he looks up with it, and widens. Reduced Motion: wide enough for the whole of it from the start, so the view never tilts
}

/* ---------- the shaders ---------- */
const R3_NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const R3_HEAD_GLSL = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
const R3_LIGHT = `
uniform vec3 uEye,uSun,uSunC,uSky,uBounce,uFogC;uniform float uFog,uShade;uniform mat4 uSunM;uniform sampler2DShadow uShadow;
float lit(vec3 w,vec3 n){vec4 p=uSunM*vec4(w+n*.025,1.);vec3 q=p.xyz*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995||q.z>1.)return 1.;
 q.z-=.0009;float s=0.;const float e=.00085;s+=texture(uShadow,q+vec3(-e,-e*.4,0));s+=texture(uShadow,q+vec3(e*.4,-e,0));s+=texture(uShadow,q+vec3(e,e*.4,0));s+=texture(uShadow,q+vec3(-e*.4,e,0));s*=.25;
 vec2 b=smoothstep(vec2(0.),vec2(.08),q.xy)*smoothstep(vec2(0.),vec2(.08),1.-q.xy);return mix(1.,s,b.x*b.y);}
vec3 tone(vec3 c){c=c*1.28/(1.+.28*c);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 haze(vec3 c,vec3 w){float d=length(w-uEye);return mix(c,uFogC,(1.-exp(-d*uFog)));}`;
const R3_LINES = `
float ln(float d,float w,float f){return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,3.*w/f);}
float lines(vec2 p,vec2 f){float w=0.;
 if(p.x>-.2&&p.x<120.2&&p.y>-.2&&p.y<70.2){
  w=max(ln(p.y,.055,f.y),ln(p.y-70.,.055,f.y));
  w=max(w,max(max(ln(p.x,.055,f.x),ln(p.x-120.,.055,f.x)),max(ln(p.x-10.,.06,f.x),ln(p.x-110.,.06,f.x))));
  w=max(w,max(ln(p.x-60.,.055,f.x),max(ln(p.x-32.,.055,f.x),ln(p.x-88.,.055,f.x))));
  float dy=step(mod(p.y,5.),2.),dx=step(mod(p.x,5.),1.)*step(10.,p.x)*step(p.x,110.);
  w=max(w,dy*max(max(ln(p.x-15.,.045,f.x),ln(p.x-105.,.045,f.x)),max(ln(p.x-50.,.045,f.x),ln(p.x-70.,.045,f.x))));
  w=max(w,dx*max(max(ln(p.y-5.,.04,f.y),ln(p.y-65.,.04,f.y)),max(ln(p.y-15.,.04,f.y),ln(p.y-55.,.04,f.y))));}
 return w;}`;   // the pitch's markings: how much of a place is paint
const R3_SKIN_GLSL = `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aB;
uniform vec4 uBones[${R3_BONES.length*3}];uniform mat4 uModel,uView;
void bend(out vec4 W,out vec3 N){int a=int(aB.y+.5)*3,b=int(aB.z+.5)*3;float w=aB.w,v=1.-w;vec4 x=uBones[a]*w+uBones[b]*v,y=uBones[a+1]*w+uBones[b+1]*v,z=uBones[a+2]*w+uBones[b+2]*v,p=vec4(aP,1.);
 W=uModel*vec4(dot(x,p),dot(y,p),dot(z,p),1.);N=normalize(mat3(uModel)*vec3(dot(x.xyz,aN),dot(y.xyz,aN),dot(z.xyz,aN)));}`;
const R3_SHADERS = {
  man:[R3_HEAD_GLSL + R3_SKIN_GLSL + `
uniform vec3 uCol[${R3_PARTS.length}];out vec3 vW,vN,vR,vC;out float vPart;
void main(){vec4 W;bend(W,vN);vW=W.xyz;vR=aP;vPart=aB.x;vC=uCol[int(aB.x+.5)];gl_Position=uView*W;}`,
  R3_HEAD_GLSL + R3_NOISE + R3_LIGHT + `
in vec3 vW,vN,vR,vC;in float vPart;out vec4 o;
uniform sampler2D uKit,uNum;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed;
void main(){
 float part=floor(vPart+.5);bool cloth=part<4.5;vec3 n=normalize(vN),base=vC,V=normalize(uEye-vW);
 vec2 g=vec2(vR.x+.5,(1.5-vR.z)/.6);
 if(part<1.5){base=texture(uKit,vec2((g.x*.98+.01+uTeam)*.5,g.y)).rgb;
  vec2 q=vec2(vR.x+.18,1.44-vR.z)/.36;
  if(vR.y<0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25);base=mix(base,t.rgb,t.a*smoothstep(0.,-.03,vR.y));}}
 if(cloth){vec3 p=vR*vec3(11.,11.,6.5)+uSeed;float a=n3(p),e=.22;vec3 d=vec3(n3(p+vec3(e,0,0)),n3(p+vec3(0,e,0)),n3(p+vec3(0,0,e)))-a;n=normalize(n-d*vec3(1.,.4,1.)*1.05);base*=.93+.14*a;}
 float m=0.;
 if(uMud>0.&&part!=9.){float a=n3(vR*8.+uSeed*3.)*.62+n3(vR*21.+uSeed)*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.47));
  m=smoothstep(.86-.52*uMud,1.02-.42*uMud,a+.22*low+.16*knee)*min(1.,.5+uMud);base=mix(base,vec3(.105,.066,.034),m*.86);}
 base*=1.-.26*uWet*float(cloth);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.86+.14)*mix(.34,1.,s)*step(-.16,nl);d*=mix(s,1.,.12);
 float ao=mix(.62,1.,smoothstep(0.,.55,vW.y))*mix(1.,.8,float(part==3.));
 vec3 c=base*(mix(uBounce,uSky,n.y*.5+.5)*ao+uSunC*d);
 vec3 H=normalize(uSun+V);float gl=part==5.?26.:part==7.?48.:part==6.||part==11.?20.:14.,sp=part==5.?.10:part==7.?.30:part==6.||part==11.?.13:.025;
 sp+=uWet*.12;c+=uSunC*pow(max(dot(n,H),0.),gl)*sp*s*(1.-m*.6);
 float r=pow(1.-max(dot(n,V),0.),3.2);c+=(uSky*.55+uSunC*.25)*r*uRim*(.35+.65*max(0.,n.y*.6+.4))*mix(vec3(1.),base,.35);
 o=vec4(tone(haze(c,vW)),uNear);}`],
  manShade:[R3_HEAD_GLSL + R3_SKIN_GLSL + 'void main(){vec4 W;vec3 N;bend(W,N);gl_Position=uView*W;}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(1.);}'],
  set:[R3_HEAD_GLSL + `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec3 aU;
uniform mat4 uModel,uView;uniform float uTime,uCheer;out vec3 vW,vN,vC,vU;
void main(){vec4 W=uModel*vec4(aP,1.);if(aU.z>.5&&aU.z<1.5)W.y+=(max(0.,sin(uTime*(8.+3.*aC.x)+aC.x*40.))*.26*uCheer+sin(uTime*1.3+aC.x*50.)*.018);
 vW=W.xyz;vN=mat3(uModel)*aN;vC=aC;vU=aU;gl_Position=uView*W;}`,
  R3_HEAD_GLSL + R3_LIGHT + `
in vec3 vW,vN,vC,vU;out vec4 o;uniform sampler2D uSet;uniform vec3 uStand;uniform float uGloss;
void main(){vec3 n=normalize(vN),c;
 if(vU.z>1.5&&vU.z<2.5){o=vec4(tone(vC*1.5),1.);return;}
 if(vU.z>.5){vec4 t=texture(uSet,vU.xy);if(t.a<.42)discard;c=t.rgb*(vU.z<1.5?vC.y:1.)*uStand;if(vU.z>3.5)c=t.rgb*(uSky*.75+uSunC*.6);}
 else{float d=max(0.,dot(n,uSun));vec3 V=normalize(uEye-vW);c=vC*(mix(uBounce,uSky,n.y*.5+.5)+uSunC*d);c+=uSunC*pow(max(dot(n,normalize(uSun+V)),0.),40.)*uGloss;}
 o=vec4(tone(haze(c,vW)),1.);}`],
  setShade:[R3_HEAD_GLSL + 'layout(location=0) in vec3 aP;uniform mat4 uModel,uView;void main(){gl_Position=uView*uModel*vec4(aP,1.);}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(1.);}'],
  turf:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uView;out vec3 vW;void main(){vW=vec3(aP.x,0.,aP.y);gl_Position=uView*vec4(vW,1.);}',
  R3_HEAD_GLSL + R3_NOISE + R3_LIGHT + R3_LINES + `
in vec3 vW;out vec4 o;uniform sampler2D uTurf;uniform float uHas,uRain,uNight,uClub;uniform vec3 uEnd0,uEnd1;
void main(){
 vec2 p=vW.xz,f=max(fwidth(p),vec2(1e-4));vec3 V=normalize(uEye-vW);float dist=length(uEye-vW),px=max(f.x,f.y);
 float far=0.;bool on=p.x>=0.&&p.x<=120.&&p.y>=0.&&p.y<=70.;
 vec3 c=mix(vec3(.040,.135,.036),vec3(.036,.062,.036),uRain);if(uNight>.5)c=vec3(.017,.105,.036);
 float band=mod(floor(p.x/5.),2.)*2.-1.;
 if(uHas>.5){vec3 t=texture(uTurf,clamp(p/vec2(120.,70.),.001,.999)).rgb;c=on?t:mix(t,c,.55)*.86;}else c*=1.+.12*band;
 c*=1.+band*.13*dot(normalize(V.xz+1e-4),vec2(1.,0.))*(1.-uRain*.5);
 float k=1.-smoothstep(.004,.05,px),k2=1.-smoothstep(.02,.22,px);
 float a=n2(p*vec2(46.,120.)),b=n2(p*vec2(130.,52.)+7.),e=n2(p*9.);c*=1.+k*((a+b-1.)*.62)+k2*(e-.5)*.26;c+=k*vec3(.03,.05,.008)*smoothstep(.70,1.,a*b*1.6);
 if(!on){float d=max(max(-p.x,p.x-120.),max(-p.y,p.y-70.));if(uClub<.5)c=mix(c,vec3(.050,.056,.060),smoothstep(3.7,3.9,d));far=smoothstep(8.,22.,d);if(uClub<.5)c=mix(c,uFogC*.42,far);}
 else{if(p.x<10.)c=mix(c,uEnd0*.5,.14);if(p.x>110.)c=mix(c,uEnd1*.5,.14);}
 float w=lines(p,f);
 c=mix(c,vec3(.80,.82,.76)*(uNight>.5?.72:1.),w*(.88-.35*k*b));
 float s=mix(1.,lit(vW,vec3(0.,1.,0.)),uShade);
 c*=uSky*1.08+uSunC*.58*s;
 float fr=pow(1.-max(V.y,0.),5.);c+=uSky*fr*(.10+.10*uRain*(1.-far)+.16*uNight);
 if(uRain>.5&&far<.5){float pud=smoothstep(.60,.80,n2(p*.55)+.24*n2(p*3.1));c=mix(c,uSky*.62,pud*(.07+.30*fr));}
 o=vec4(tone(haze(c,vW)),1.);}`],
  blob:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uView;uniform vec4 uAt;uniform vec2 uWay;out vec2 vP;void main(){vP=aP;vec2 q=aP*uAt.zw;gl_Position=uView*vec4(uAt.x+q.x*uWay.x-q.y*uWay.y,.012,uAt.y+q.x*uWay.y+q.y*uWay.x,1.);}',
  R3_HEAD_GLSL + 'in vec2 vP;out vec4 o;uniform float uDark;void main(){float d=length(vP);o=vec4(0.,.012,.008,uDark*pow(max(0.,1.-d),1.4));}'],
  cue:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uAt;void main(){vec2 q=aP*.5+.5;gl_Position=mix(mix(uAt[0],uAt[1],q.x),mix(uAt[3],uAt[2],q.x),q.y);}',
  R3_HEAD_GLSL + `out vec4 o;uniform vec4 uRing,uFill,uInk;uniform float uWide;
void main(){float a=uFill.a,b=0.;if(uRing.z>0.){vec2 q=(gl_FragCoord.xy-uRing.xy)/uRing.zw;float l=max(length(q),1e-4),d=(l-1.)*l/max(length(q/uRing.zw),1e-6);a*=clamp(.5-d,0.,1.);b=uInk.a*clamp(uWide+.5-abs(d),0.,1.);}
 float t=a*(1.-b)+b;if(t<.002)discard;o=vec4((uFill.rgb*a*(1.-b)+uInk.rgb*b)/t,t);}`],
  sky:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,.99999,1.);}',
  R3_HEAD_GLSL + R3_NOISE + `in vec2 vP;out vec4 o;uniform vec3 uF,uR,uU,uTop,uLow;uniform float uCloud;
void main(){vec3 d=normalize(uF+vP.x*uR+vP.y*uU);float h=max(0.,d.y);vec3 c=mix(uLow,uTop,pow(min(1.,h*1.7),.62));
 if(uCloud>0.&&d.y>.02){vec2 q=d.xz/(d.y+.12)*1.5;float n=n2(q)*.5+n2(q*2.1+3.)*.27+n2(q*4.3+9.)*.15+n2(q*8.7)*.08;c=mix(c,vec3(1.,.99,.97),smoothstep(.50,.78,n)*uCloud*smoothstep(.02,.22,d.y));}
 o=vec4(c+(h2(gl_FragCoord.xy)-.5)/255.,1.);}`],
  glow:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uView;uniform vec3 uAt,uR,uU;uniform float uSize;out vec2 vP;void main(){vP=aP;gl_Position=uView*vec4(uAt+(uR*aP.x+uU*aP.y)*uSize,1.);}',
  R3_HEAD_GLSL + 'in vec2 vP;out vec4 o;uniform float uPower;void main(){float d=length(vP),g=pow(max(0.,1.-d),2.6)*.62+smoothstep(.17,.05,d)*.9;g+=.16*pow(max(0.,1.-abs(vP.y)*9.),2.)*max(0.,1.-abs(vP.x));o=vec4(vec3(.80,.91,1.)*g*uPower,1.);}'],
};
function r3Program(gl, [vs, fs]) {
  const p = gl.createProgram(), part = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; };
  const parts = [part(gl.VERTEX_SHADER, vs), part(gl.FRAGMENT_SHADER, fs)];
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('3D replay shader: ' + (parts.map(s => gl.getShaderInfoLog(s)).filter(Boolean).join(' ') || gl.getProgramInfoLog(p)));
  const at = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); at[name] = gl.getUniformLocation(p, name); }
  return { p, at };
}

/* ---------- the ground ----------
   Twelve floats a corner: place, normal, colour, then where it is on the picture sheet and what it is: 0 painted, 1 a row of the crowd, 2 a light, 3 a board, 4 a tree. */
const r3Set = () => ({ d:[], n:0 });
function r3Quad(m, pts, nor, col, uv = null, kind = 0) {
  const at = uv || [0, 0, 0, 0, 0, 0, 0, 0];
  for (const i of [0, 1, 2, 0, 2, 3]) { m.d.push(...pts[i], ...nor, ...col, at[2*i], at[2*i+1], kind); m.n++; }
}
function r3Pole(m, x, z, y0, y1, r, col, sides = 10, along = null, mat = 0) {   // an upright, or a bar from x, z to along. mat: 1 a pad's cover, 2 a painted post (src/look-3d.js)
  const uv = mat ? [mat, 0, mat, 0, mat, 0, mat, 0] : null;
  for (let i = 0; i < sides; i++) {
    const a = 2*Math.PI*i/sides, b = 2*Math.PI*(i + 1)/sides, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), mid = [Math.cos((a + b)/2), Math.sin((a + b)/2)];
    if (along) r3Quad(m, [[x + ca*r, y0 + sa*r, z], [x + cb*r, y0 + sb*r, z], [x + cb*r, y0 + sb*r, along], [x + ca*r, y0 + sa*r, along]], [mid[0], mid[1], 0], col, uv);
    else {
      r3Quad(m, [[x + ca*r, y0, z + sa*r], [x + cb*r, y0, z + sb*r], [x + cb*r, y1, z + sb*r], [x + ca*r, y1, z + sa*r]], [mid[0], 0, mid[1]], col, uv);
      r3Quad(m, [[x, y1, z], [x + ca*r, y1, z + sa*r], [x + cb*r, y1, z + sb*r], [x, y1, z]], [0, 1, 0], col, uv);
    }
  }
}
const R3_SHEET = 1024;
function r3SetPicture(night) {                              // the crowd in eight rows, the boards, the trees: made here, from the match's own colours and a fixed hash
  const c = document.createElement('canvas'), S = R3_SHEET;
  c.width = c.height = S;
  const g = c.getContext('2d'), home = M.kit[0].fill, away = M.kit[1].fill, plain = ['#60584c', '#943526', '#466084', '#cbc9b9', '#506455', '#333c46', '#996e3d', '#192e45', '#d8d2c2', '#7a3b52'];
  g.clearRect(0, 0, S, S);
  const dot = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  for (let row = 0; row < 8; row++) for (let i = 0; i < 32; i++) {
    const h = k => r3Hash(i*7 + k*131, row*53 + 900 + k);
    if (i === 0 || h(1) < (row > 5 ? 0.48 : 0.06)) continue;  // the first place in every row is the aisle; the last two rows are a thin crowd
    const x = i*32 + 16 + (h(2) - 0.5)*5, top = row*64 + 9 + h(3)*9, side = row < 3 ? home : row < 6 ? away : h(4) < 0.5 ? home : away, fan = h(5) < (row > 5 ? 0.4 : 0.6);
    const coat = fan ? side : plain[Math.floor(h(6)*plain.length)], skin = LOOK_SKIN[Math.floor(h(7)*6)], hair = LOOK_HAIR[Math.floor(h(8)*6)], up = h(9) > 0.72;
    g.fillStyle = coat; g.beginPath(); g.moveTo(x - 13, row*64 + 63); g.lineTo(x - 12, top + 27); g.quadraticCurveTo(x - 11, top + 18, x - 4, top + 17); g.lineTo(x + 4, top + 17); g.quadraticCurveTo(x + 11, top + 18, x + 12, top + 27); g.lineTo(x + 13, row*64 + 63); g.fill();
    if (up) { g.strokeStyle = coat; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s*10, top + 22); g.lineTo(x + s*13, Math.max(row*64 + 4, top - 2)); g.stroke(); g.fillStyle = skin; dot(x + s*13, Math.max(row*64 + 4, top - 3), 2.6, 2.6); } }
    else if (fan && h(10) > 0.55) { g.fillStyle = '#f1eee4'; g.fillRect(x - 9, top + 17, 18, 4); }   // a scarf
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 13, row*64 + 52, 26, 12);
    g.fillStyle = skin; dot(x, top + 9, 6.6, 7.6);
    g.fillStyle = h(11) > 0.8 ? side : hair; g.beginPath(); g.ellipse(x, top + 6.5, 7.2, 6.6, 0, Math.PI, 0); g.fill();
  }
  // the boards, four metres each: the game's own name, and stripes in the two sides' colours. No brand, real or made up
  for (let i = 0; i < 4; i++) {
    const x = i*256, y = 512;
    g.fillStyle = i === 1 ? home : i === 3 ? away : i ? '#122338' : '#0f1c2b'; g.fillRect(x, y, 256, 64);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y, 256, 3); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + 58, 256, 6); g.fillRect(x + 254, y, 2, 64);
    if (i%2) { const ink = luma(i === 1 ? home : away) > 0.55 ? '#14202e' : '#f1eee4'; g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'butt'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 52 + k*28, y + 49); g.lineTo(x + 68 + k*28, y + 30); g.lineTo(x + 52 + k*28, y + 11); g.stroke(); } }
    else { g.fillStyle = i ? '#f1eee4' : '#ffcf3d'; g.font = "900 42px 'Big Shoulders Display', Impact, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TRY LINE RUGBY', x + 127, y + 32, 226); }
  }
  // four trees for the club ground
  const greens = night ? ['#0e2022', '#142b2b', '#1b3633'] : ['#20391f', '#2f5230', '#4a7340'];
  for (let i = 0; i < 4; i++) {
    const x = i*256 + 128, y = 1020;
    g.fillStyle = night ? '#1a1a18' : '#4a3a2a'; g.fillRect(x - 9, y - 130, 18, 130);
    for (let layer = 0; layer < 3; layer++) { g.fillStyle = greens[layer]; for (let k = 0; k < 26; k++) { const a = r3Hash(k, i*9 + layer + 40)*6.283, r = Math.sqrt(r3Hash(k + 60, i*9 + layer)), R = 26 - layer*5 + 14*r3Hash(k, 77 + i); dot(x + Math.cos(a)*r*86 - layer*8, y - 215 + Math.sin(a)*r*118 - layer*12, R, R*0.86); } }
  }
  return c;
}
function r3Ground(venue, night, lamps = night) {           // lamps: lit, as they are at night, and in the rain with src/look-3d.js
  const m = r3Set(), S = R3_SHEET, club = venue === 'club', county = venue === 'county', dark = night ? [0.018, 0.026, 0.036] : [0.034, 0.046, 0.062], steel = [0.10, 0.13, 0.16], pale = [0.55, 0.58, 0.60], L = [];
  // one side of the ground: a place `along` it, `out` metres behind the boards. Its rows meet the next side's at the corner
  const sides = [
    { at:(a, o, h) => [a, h, -4 - o], nor:[0, 0, 1], a0:-4, a1:124, far:true }, { at:(a, o, h) => [a, h, 74 + o], nor:[0, 0, -1], a0:-4, a1:124 },
    { at:(a, o, h) => [-4 - o, h, a], nor:[1, 0, 0], a0:-4, a1:74, end:true }, { at:(a, o, h) => [124 + o, h, a], nor:[-1, 0, 0], a0:-4, a1:74, end:true },
  ];
  const flat = (s, a0, a1, o0, h0, o1, h1, col, nor = s.nor, mitre = true) => { const k = mitre ? 1 : 0; r3Quad(m, [s.at(a0 - o0*k, o0, h0), s.at(a1 + o0*k, o0, h0), s.at(a1 + o1*k, o1, h1), s.at(a0 - o1*k, o1, h1)], nor, col); };
  const fill = turfFill(), own = turfHome();               // a club's own crowd (src/conditions.js): as full as it is, the full rows giving way to thin ones and to bare seats, the line of people at a rail to gaps in it, eight metres at a time; and its own people everywhere but half of one end
  const crowd = (s, o, h, i, light, thin, mitre = true) => {
    const a0 = s.a0 - (mitre ? o : 0), a1 = s.a1 + (mitre ? o : 0), mid = (s.a0 + s.a1)/2;
    for (let a = Math.floor(a0/8)*8; a < a1; a += 8) {
      const x0 = Math.max(a0, a), x1 = Math.min(a1, a + 8); if (x1 - x0 < 0.05) continue;
      const key = r3Hash(Math.round(a) + 400, i*17 + (s.end ? 7 : 3)), homeSide = s.end ? s.nor[0] > 0 : (a + 4 < mid), some = fill != null && !thin && r3Hash(Math.round(a) + 700, i*29 + (s.end ? 5 : 1)) > 0.12 + 0.9*fill, mine = own == null ? homeSide : (own === 0) !== (!!s.end && s.nor[0] < 0 && a + 4 > mid), row = thin || some ? 6 + (key > 0.5 ? 1 : 0) : (mine ? 0 : 3) + Math.floor(key*2.999);
      if ((some || (thin && fill != null)) && r3Hash(Math.round(a) + 811, i*23 + (s.end ? 9 : 2)) > (thin ? 0.12 + 0.95*fill : 0.25 + fill)) continue;
      const u0 = x0/16, u1 = x1/16, v0 = (row*64 + 1)/S, v1 = (row*64 + 62.5)/S;
      r3Quad(m, [s.at(x0, o, h), s.at(x1, o, h), s.at(x1, o, h + 1), s.at(x0, o, h + 1)], s.nor, [key, light*(0.88 + 0.24*r3Hash(i, Math.round(a) + 90)), 0], [u0, v1, u1, v1, u1, v0, u0, v0], 1);
    }
  };
  const boards = (s, step) => { for (let a = s.a0, k = 0; a < s.a1 - 0.1; a += 4, k++) if (k%step === 0) { const a1 = Math.min(s.a1, a + 4), i = Math.floor(k/step)%4, u0 = (i*256 + 1)/S, u1 = (i*256 + 255*(a1 - a)/4)/S, back = s.nor[2] > 0 || s.nor[0] < 0; r3Quad(m, [s.at(a, 0, 0.04), s.at(a1, 0, 0.04), s.at(a1, 0, 1), s.at(a, 0, 1)], s.nor, [1, 1, 1], back ? [u0, 575/S, u1, 575/S, u1, 513/S, u0, 513/S] : [u1, 575/S, u0, 575/S, u0, 513/S, u1, 513/S], 3); } };
  const parts = [], begin = s => { const lo = s.at(s.a0 - 60, -0.5, 0), hi = s.at(s.a1 + 60, 60, 0); parts.push({ from:m.n, box:[[lo[0], lo[2]], [hi[0], lo[2]], [hi[0], hi[2]], [lo[0], hi[2]]] }); };   // which corners are whose side, and the ground it stands on, so a side that is out of the picture is left out
  for (const s of sides) {
    begin(s);
    if (!club) boards(s, 1); else boards(s, 5);
    if (club) {                                             // a rail, one thin line of people behind it, trees, and a pavilion on the far side
      flat(s, s.a0, s.a1, 0.3, 1.02, 0.3, 1.09, pale);
      for (let a = s.a0; a <= s.a1; a += 4) { const p = s.at(a, 0.3, 0); r3Pole(m, p[0], p[2], 0, 1.05, 0.035, pale, 5); }
      crowd(s, 1.0, 0.72, 1, 1, true, false); if (!s.end) crowd(s, 1.9, 0.86, 2, 0.92, true, false);
      for (let a = s.a0 - 22, k = 0; a < s.a1 + 22; a += 6.4, k++) for (const row of [0, 1]) {
        const o = 15 + row*6 + 3*r3Hash(k, 31 + row), b = a + 3*r3Hash(k, 71 + row), i = Math.floor(4*r3Hash(k, 11 + row)), w = 4.4 + 1.2*r3Hash(k, 5), h = (9.5 + 4*r3Hash(k, 15 + row))*(1 + row*0.15);
        if (s.far && !row && Math.abs(b - 60) < 19) continue;
        r3Quad(m, [s.at(b - w, o, -0.3), s.at(b + w, o, -0.3), s.at(b + w, o, h), s.at(b - w, o, h)], s.nor, [1, 1, 1], [i/4 + 0.002, 0.998, i/4 + 0.248, 0.998, i/4 + 0.248, 0.627, i/4 + 0.002, 0.627], 4);
      }
      if (turfStand() && !s.end) for (const [a0, a1] of s.far ? [[4, 42], [78, 116]] : [[34, 86]]) {   // the first stand a club builds: five rows under a roof, either side of the pavilion and opposite it
        const st = { ...s, a0, a1 }, n = 5, o0 = 2.4, dO = 0.85, dH = 0.46, top = o0 + dO*n, high = 0.9 + dH*n;
        flat(st, a0, a1, 2, 0, 2, 0.9, steel, st.nor, false); flat(st, a0, a1, 2, 0.88, top, high - 0.02, dark, [0, 1, 0], false);
        for (let i = 0; i < n; i++) crowd(st, o0 + dO*i + 0.25, 0.9 + dH*i, i + 40, 1, false, false);
        flat(st, a0, a1, top, 0, top, 6.2, dark, st.nor, false); flat(st, a0 - 0.6, a1 + 0.6, 2.6, 5.7, top + 0.4, 6.4, dark, [0, -1, 0], false); flat(st, a0 - 0.6, a1 + 0.6, 2.6, 5.6, 2.6, 6.1, pale, st.nor, false);
        for (let a = a0 + 2; a < a1; a += 11) { const p = st.at(a, 3, 0); r3Pole(m, p[0], p[2], 0, 5.8, 0.08, pale, 6); }
      }
      if (s.far) {
        const wall = night ? [0.09, 0.10, 0.12] : [0.46, 0.40, 0.29], roof = [0.06, 0.075, 0.085], z = -4 - 9;
        r3Quad(m, [[46, 0, z], [74, 0, z], [74, 4.2, z], [46, 4.2, z]], [0, 0, 1], wall);
        r3Quad(m, [[45, 4.1, z + 2.4], [75, 4.1, z + 2.4], [70, 7.4, z - 4], [50, 7.4, z - 4]], [0, 0.8, 0.6], roof);
        r3Quad(m, [[45, 3.8, z + 2.42], [75, 3.8, z + 2.42], [75, 4.15, z + 2.42], [45, 4.15, z + 2.42]], [0, 0, 1], pale);
        for (let x = 46.4; x <= 73.7; x += 3.03) r3Pole(m, x, z + 2.3, 0, 3.9, 0.07, pale, 6);
        for (let x = 48; x < 73; x += 3.03) r3Quad(m, [[x, 1, z + 0.03], [x + 1.7, 1, z + 0.03], [x + 1.7, 2.8, z + 0.03], [x, 2.8, z + 0.03]], [0, 0, 1], night ? [1, 0.72, 0.36] : [0.05, 0.075, 0.085], null, night ? 2 : 0);
      }
      continue;
    }
    const big = own != null && turfStand(), roofed = !s.end || big;   // a club's own (src/grounds.js): its third step, lower stands and two or three rows at the ends; its fourth, higher ones and the ends roofed too
    const rows = county ? (own == null ? (s.end ? 4 : 12) : big ? (s.end ? 9 : 14) : s.end ? 3 : 8) : 14, o0 = 2.4, h0 = 1.0, dO = 0.82, dH = county && !roofed ? 0.3 : 0.44, top = o0 + dO*rows, high = h0 + dH*rows, full = !county;
    flat(s, s.a0, s.a1, 2.0, 0, 2.0, h0, steel, s.nor, full);
    flat(s, s.a0, s.a1, 2.0, h0 - 0.02, top, high - 0.02, dark, [0, 1, 0], full);
    for (let i = 0; i < rows; i++) crowd(s, o0 + dO*i + 0.25, h0 + dH*i, i, county ? 1 : 1 - 0.018*i, county && s.end, full);
    if (county) {
      const up = own == null ? 10 : high + 3.6;               // the roof's height: a club's own by how high its rows go
      flat(s, s.a0, s.a1, top, 0, top, roofed ? up : high + 1.2, dark, s.nor, false);
      if (roofed) { flat(s, s.a0, s.a1, 3.2, up - 0.6, top + 0.6, up + 0.4, dark, [0, -1, 0], false); flat(s, s.a0, s.a1, 3.2, up - 0.7, 3.2, up, pale, s.nor, false); for (let a = s.a0 + 4; a < s.a1; a += 20) { const p = s.at(a, 4.2, 0); r3Pole(m, p[0], p[2], 0, up - 0.5, 0.12, steel, 6); } }
      continue;
    }
    // the upper tier over the back of the lower one, its front in the two sides' colours, and the roof
    const u0 = top - 2.2, v0 = high + 2.9, uO = 0.80, uH = 0.60, n = 14, back = u0 + uO*n + 0.6;
    flat(s, s.a0, s.a1, u0, high + 1.5, top + 2, high + 1.5, dark, [0, -1, 0]);
    const mid = (s.a0 + s.a1)/2, edge = t => [s.at(s.a0 - u0, u0, t), s.at(mid, u0, t), s.at(s.a1 + u0, u0, t)], lo = edge(high + 1.5), hi = edge(v0 + 0.1), kits = s.end ? (s.nor[0] > 0 ? [0, 0] : [1, 1]) : [0, 1];
    for (const k of [0, 1]) r3Quad(m, [lo[k], lo[k+1], hi[k+1], hi[k]], s.nor, r3Hex(M.kit[kits[k]].fill).map(v => 0.02 + v*0.55));
    flat(s, s.a0, s.a1, u0, v0 + 0.1, u0, v0 + 0.22, pale);
    flat(s, s.a0, s.a1, u0, v0 - 0.02, back, v0 + uH*n, dark, [0, 1, 0]);
    for (let i = 0; i < n; i++) crowd(s, u0 + uO*i + 0.3, v0 + uH*i, i + 20, 0.86 - 0.030*i, false);
    const rh = v0 + uH*n + 3.4, rf = u0 - 3.5;
    flat(s, s.a0, s.a1, back, 0, back, rh, dark);
    flat(s, s.a0, s.a1, rf, rh + 1.6, back, rh, dark, [0, -1, 0]); flat(s, s.a0, s.a1, rf, rh + 1.5, rf, rh + 2.5, [0.30, 0.34, 0.37]);
    flat(s, s.a0, s.a1, rf - 0.02, rh + 1.62, rf - 0.02, rh + 1.86, lamps ? [0.85, 0.95, 1] : [0.42, 0.46, 0.49], s.nor, true); if (lamps) for (let i = m.n - 6; i < m.n; i++) m.d[i*12 + 11] = 2;
    if (lamps) for (let a = s.a0 + 6; a < s.a1; a += 14.5) L.push([...s.at(a, rf - 0.1, rh + 1.7), 5.2]);
  }
  parts.push({ from:m.n, box:null });
  if (lamps && venue !== 'international') for (const [x, z] of [[-12, -12], [132, -12], [-12, 82], [132, 82]]) {   // a pylon at each corner
    r3Pole(m, x, z, 0, 27, 0.28, steel, 6); L.push([x, 28, z, 11]);
    const y = [Math.sign(60 - x)*0.5, 0, Math.sign(35 - z)*0.86], r = [y[2], 0, -y[0]];
    r3Quad(m, [[-2.4, 26], [2.4, 26], [2.4, 30], [-2.4, 30]].map(([a, h]) => [x + r[0]*a, h, z + r[2]*a]), y, [0.9, 0.97, 1], null, 2);
  }
  const stand = m.n, white = [0.86, 0.87, 0.82];             // the posts and flags after the stands: they throw shadows, the stands do not
  for (const x of [10, 110]) {
    for (const y of [KICK.upL, KICK.upR]) {
      r3Pole(m, x, y, 0, KICK.upH, 0.065, white, 12, null, 2); r3Pole(m, x, y, 0, 1.8, 0.29, r3Hex(C.pad), 18, null, 1);
      r3Pole(m, x, y, 1.62, 1.72, 0.296, r3Hex(C.ctrl), 18, null, 1); r3Pole(m, x, y, 0.12, 0.2, 0.296, r3Hex(C.ctrl), 18, null, 1);
    }
    r3Pole(m, x, KICK.upL, KICK.bar, 0, 0.06, white, 10, KICK.upR, 2);
  }
  for (const x of [0, 10, 110, 120]) for (const y of [-0.35, 70.35]) {
    r3Pole(m, x, y, 0, 1.45, 0.022, white, 6);
    const c = r3Hex(x === 10 || x === 110 ? C.ctrl : M.kit[x < 60 ? 0 : 1].fill), w = 0.46, s = y < 0 ? -1 : 1;
    r3Quad(m, [[x, 1.08, y], [x + w*0.5, 1.10, y + s*0.06], [x + w*0.5, 1.42, y + s*0.06], [x, 1.44, y]], [0, 0.2, -s], c); r3Quad(m, [[x + w*0.5, 1.10, y + s*0.06], [x + w, 1.07, y + s*0.01], [x + w, 1.40, y + s*0.01], [x + w*0.5, 1.42, y + s*0.06]], [0.3, 0.2, -s], c);
  }
  return { data:new Float32Array(m.d), parts, stand, count:m.n, lights:L };
}
function r3BallMesh() {                                     // a rugby ball along x, in the Locker's colours or the match ball's
  const m = r3Set(), look = lockerBall(), fill = r3Hex(look ? look.fill : '#f6f3ea'), ink = r3Hex(look ? look.line : '#1b2747'), band = look?.band && r3Hex(look.band), bow = look?.rainbow && LOCKER_RAINBOW.map(r3Hex), nu = 28, nv = 24, A = 0.158, R = 0.102;
  const at = (i, j) => { const a = Math.PI*i/nv, b = 2*Math.PI*j/nu, r = Math.sin(a)**0.88; return [-A*Math.cos(a), R*r*Math.cos(b), R*r*Math.sin(b)]; };
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
    const t = (i + 0.5)/nv, s = Math.abs(t - 0.5)*2, seam = j%7 === 0;
    let c = bow ? bow[Math.min(bow.length - 1, Math.floor(t*bow.length))] : band ? (s > 0.42 && s < 0.68 ? band : fill) : (s > 0.62 && s < 0.74) || s > 0.93 ? (look ? ink : r3Hex(C.ctrl)) : fill;
    if (!look && s > 0.74 && s < 0.93) c = ink;
    if (seam && s < 0.92) c = c.map((v, k) => v*0.72 + ink[k]*0.1);
    if (j === 3 && s < 0.34) c = i%2 ? r3Hex('#fffdf6') : ink;   // the laces
    const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], q = [0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k] + p[3][k])/4);
    r3Quad(m, p, r3Unit([q[0]/(A*A), q[1]/(R*R), q[2]/(R*R)]), c);
  }
  return new Float32Array(m.d);
}

/* ---------- opening, filling and closing the stage ---------- */
function r3Fail(why) { R3.why = String(why && why.message || why); R3.off = true; r3Close(); return false; }
/* Too slow for a close-up or a replay: 2D from now on. The match's own players are no part of that, and keep the graphics (m3Keeps, src/match-3d.js) */
function r3Tired(why) { if (!m3Keeps()) return r3Fail(why); R3.why = why; R3.off = R3.tired = true; R3.last = 0; return false; }
function r3Close() {
  const gl = R3.gl;
  clearTimeout(R3.rest); R3.rest = 0;
  if (!gl) return;
  R3.gl = null; R3.stage = null; R3.making = R3.spare = R3.seen = null; R3.due = false;
  try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) { /* it has gone already */ }
  if (R3.canvas) R3.canvas.width = R3.canvas.height = 1;
  R3.canvas = null;
}
function r3Rest() {                                         // the watcher has gone back to the break: keep it all for the next clip, then let the memory go
  clearTimeout(R3.rest);
  R3.last = 0;
  if (R3.gl) R3.lost = 0;                                   // it saw a clip out, so it is no failing one
  if (R3.gl) R3.rest = setTimeout(() => { if (!dayWatching() && !s3Keeps()) r3Close(); }, REPLAY3D.rest);
}
function r3Open(match = false) {                             // match: for its own players too, who go on when the close-ups are too slow
  if (R3.off && !(match && R3.tired)) return false;
  if (R3.gl) return true;
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha:true, antialias:true, depth:true, stencil:false, powerPreference:'high-performance' });
  if (!gl) return r3Fail('no WebGL 2');
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (R3.gl !== gl) return; R3.gl = null; R3.canvas = null; R3.stage = null; if ((dayWatching() || s3Busy()) && ++R3.lost > 2) R3.off = true; });   // a phone takes it back from an app in the background: only one lost under a clip counts
  R3.gl = gl; R3.canvas = canvas; R3.scale = R3.scale || 0;
  return true;
}
function r3Buffer(gl, data, sizes, index = null) {
  const vao = gl.createVertexArray(), stride = sizes.reduce((a, b) => a + b, 0)*4;
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  let at = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, at); at += n*4; });
  let ib = null;
  if (index) { ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
  gl.bindVertexArray(null);
  return { vao, buf, ib, n:index ? index.length : data.length/(stride/4) };
}
function r3Texture(gl, source, { wrap = false } = {}) {
  const t = gl.createTexture(), any = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(any.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1));
  return t;
}
function r3KitPicture() {                                   // both shirts laid flat, a metre across and from 0.9 to 1.5 m up: the same rule as every other drawing of them (kitPaint)
  const c = document.createElement('canvas'), n = 256;
  c.width = 2*n; c.height = n;
  const g = c.getContext('2d'), im = g.createImageData(2*n, n);
  for (const t of [0, 1]) {
    const kit = kitOf(t), cols = [kit.shirt, kit.trim, kit.third || kit.trim].map(hexRgb);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5)/n - 0.01)/0.98 - 0.5, k = kitPaint(kit.design, 1.5 - 0.6*(j + 0.5)/n, -x, -x, kit.third), at = 4*(j*2*n + t*n + i);
      im.data.set(cols[k], at); im.data[at + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}
function r3NumberPicture() {
  const c = document.createElement('canvas'), n = 128;
  c.width = c.height = 4*n;
  const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = "900 118px 'Big Shoulders Display', Impact, sans-serif";
  if (!practice) M.players.forEach((p, i) => {               // a training top has none
    if (i > 15) return;
    const kit = kitOf(p.team), x = (i%4 + 0.5)*n, y = (Math.floor(i/4) + 0.54)*n, ink = luma(kit.shirt) > 0.6 ? '#1b2233' : '#f1eee4';
    g.fillStyle = ink;                                       // a clear edge in the ink's own colour would halo: the cell starts as nothing
    if (kit.hoops || kitPainted(kit)) { g.strokeStyle = kit.shirt; g.lineWidth = 18; g.strokeText(String(p.n), x, y); }
    g.fillText(String(p.n), x, y);
  });
  return c;
}
const R3_SKIES = {
  day:{ top:'#4f8fd0', low:'#cfe6f7', cloud:0.75, sun:[1.95, 1.76, 1.42], sky:[0.40, 0.50, 0.66], bounce:[0.17, 0.24, 0.11], fog:0.0010, shade:1, stand:[1.08, 1.08, 1.10], rim:0.5 },
  rain:{ top:'#6f8794', low:'#b4c6c9', cloud:0, sun:[0.66, 0.70, 0.74], sky:[0.60, 0.67, 0.73], bounce:[0.15, 0.18, 0.13], fog:0.0029, shade:0.42, stand:[0.52, 0.57, 0.62], rim:0.5 },
  night:{ top:'#040d1d', low:'#1d3350', cloud:0, sun:[1.55, 1.64, 1.76], sky:[0.27, 0.35, 0.50], bounce:[0.07, 0.13, 0.09], fog:0.0009, shade:0.8, stand:[0.30, 0.36, 0.48], rim:1.0 },
};
const R3_SHADOW = 1536;
/* everything that stands still for a match in one weather: made once. All at once when a picture needs it now; or, as a match begins, a piece a
   frame (s3Warm, src/scenes-3d.js), so that no frame waits for the whole of it. One begun that way is finished by whoever needs it first. */
function r3Stage(shot) { const steps = r3StageSteps(shot); let s; do s = steps.next(); while (!s.done); return s.value; }
const r3Lamps = (s, fine) => +(s.night || (s.weather === 'rain' && !!fine && LOOK3D.beams));   // lit at night, and in the rain on the full setting: which of the two grounds it is
const r3Later = k => k === 'manShade' || k === 'blob' || R3_FULL.includes(k);   // what the full setting has its own of, or, for the men of before, may never want
const r3Has = (s, fine = r3Fine()) => !!s.grounds[r3Lamps(s, fine)] && (!fine || !!s.fine) && Object.keys(R3_SHADERS).every(k => s.programs[k] || (fine && r3Later(k)));
function* r3Fit(s, fine = r3Fine()) {                       // the shaders and the ground of one setting: only what is not there yet, and each kept as it is made
  const gl = R3.gl;
  if (fine && !s.fine) try { s.fine = yield* r3FineSteps(gl); } catch (e) { if (gl.isContextLost()) throw e; R3.plain = R3.refused = true; R3.why = String(e && e.message || e); fine = false; }   // a phone whose driver won't have them: the cheap ones
  for (const [k, v] of Object.entries(R3_SHADERS)) if (!s.programs[k] && !(fine && r3Later(k) && (k !== 'manShade' || p3Coming()))) { s.programs[k] = r3Program(gl, v); yield; }
  const lit = r3Lamps(s, fine); if (!s.grounds[lit]) { const G = r3Ground(s.venue, s.night, !!lit); s.grounds[lit] = { ...r3Buffer(gl, G.data, [3, 3, 3, 3]), parts:G.parts, stand:G.stand, lights:G.lights }; yield; }
}
/* What the cheap setting will need, made in the quiet while the full one shows (s3WarmMen), so that a phone going to it in play does not wait. One
   piece a call; true when there is nothing left. A driver that will not have it: the full one stays until it has to go, and then it is found out */
function r3SpareStep() {
  const s = R3.stage, gl = R3.gl;
  if (!s || !gl || s.lone || (r3Has(s, false) && (!P3.on || p3Has(gl, false)))) { R3.spare = null; return true; }
  if (R3.spare?.stage !== s || R3.spare.people !== P3.on) R3.spare = { stage:s, people:P3.on, steps:(function* () { yield* r3Fit(s, false); if (P3.on) yield* p3Fit(gl, false); })() };
  try { if (!R3.spare.steps.next().done) return false; } catch (e) { if (gl.isContextLost()) throw e; s.lone = true; }
  R3.spare = null; return true;
}
function r3Cheap() { R3.due = !r3SpareStep(); if (!R3.due) { R3.plain = true; R3.gaps.length = 0; } }   // at once if it is all there. If not, a piece a frame, and the full one shows until then
const r3Sharp = (gl, s, fine) => {                          // the full setting has its own fine detail near the lens, and spends less on the far end of these. The pitch gets 4: with 1 the grass went soft from 15 metres off, and 8 is hardly sharper and shimmers more
  if (s.sharp === fine) return; s.sharp = fine;
  const any = gl.getExtension('EXT_texture_filter_anisotropic'), most = any && (gl.getParameter(any.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1); if (!any) return;
  gl.activeTexture(gl.TEXTURE0 + R3_UNIT.up); for (const [t, k] of [[s.kit, 2], [s.num, 2], [s.set, 2], [s.turf, 4]]) if (t) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(fine ? k : 8, most)); }
};
function r3Dress(p, i) {                                     // his colours, his hair and his number's place
  const look = lookOf(p), table = artColoursOf(kitOf(p.team, p), look), cols = new Float32Array(R3_PARTS.length*3);
  R3_PARTS.forEach((k, j) => cols.set(r3Hex(table[k]), 3*j));
  return { cols, hair:R3_STYLES[lookArtStyle(look.style)] || 'short', cell:[i%4, Math.floor(i/4)], seed:p.n*3.7 + p.team*31, dark:look.skin > 2 };
}
function* r3StageSteps(shot) {
  const begun = R3.making;
  if (begun) { R3.making = null; if (begun.gl === R3.gl) { let s; do s = begun.steps.next(); while (!s.done); } }
  const gl = R3.gl, venue = turfVenue(), key = [shot.weather, venue, turfStand(), Math.round((turfFill() ?? 1)*20), turfHome(), M.kit[0].fill, M.kit[1].fill, lockerBall()?.id, !!practice].join(), s = R3.stage;
  if (s && practice && s.drill && s.key === key) { s.match = M; s.men = M.players.map(r3Dress); }   // a Skill Game again: its ground and kits are the last one's
  if (s && s.match === M && s.key === key) { if (!r3Has(s)) yield* r3Fit(s); return s; }
  const night = shot.weather === 'night', next = { match:M, drill:!!practice, key, weather:shot.weather, venue, night, programs:s ? s.programs : {}, fine:s ? s.fine : null, grounds:[], meshes:s ? s.meshes : new Map() };
  yield* r3Fit(next);
  if (s) { for (const t of [s.kit, s.num, s.set, s.turf]) if (t) gl.deleteTexture(t); for (const b of [...s.grounds, s.ball]) if (b) { gl.deleteVertexArray(b.vao); gl.deleteBuffer(b.buf); } }
  next.ball = r3Buffer(gl, r3BallMesh(), [3, 3, 3, 3]); yield;
  const turf = turfImage(shot.weather); yield;
  next.turf = turf ? r3Texture(gl, turf) : null; yield;
  const shirts = r3KitPicture(); yield;
  next.kit = r3Texture(gl, shirts); next.num = r3Texture(gl, r3NumberPicture()); yield;
  const sheet = r3SetPicture(night); yield;
  next.set = r3Texture(gl, sheet, { wrap:true }); yield;
  next.sheet = s ? s.sheet : r3Buffer(gl, new Float32Array([-140, -140, 260, -140, 260, 210, -140, -140, 260, 210, -140, 210]), [2]);
  next.square = s ? s.square : r3Buffer(gl, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), [2]);
  if (s) { next.shadow = s.shadow; next.shadowTo = s.shadowTo; }
  else {
    const t = next.shadow = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, R3_SHADOW, R3_SHADOW);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    next.shadowTo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, next.shadowTo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no shadow buffer');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  next.men = M.players.map(r3Dress);
  return R3.stage = next;
}
function r3Mesh3(gl, stage, key, make) { let b = stage.meshes.get(key); if (!b) { const m = make(); stage.meshes.set(key, b = r3Buffer(gl, m.data, [3, 3, 4], m.index)); } return b; }

/* ---------- a frame ---------- */
const r3ModelOf = m => {                                    // the man's own space to the ground: x to his right, y ahead, z up, tipped into his turn
  const c = Math.cos(m.yaw), s = Math.sin(m.yaw), b = Math.cos(m.bank), k = Math.sin(m.bank), w = m.sc*m.wide, h = m.sc;
  return [-s*b*w, -k*w, c*b*w, 0, c*h, 0, s*h, 0, -s*k*h, b*h, c*k*h, 0, m.x, 0, m.y, 1];
};
const r3Point = (m, p) => [m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12], m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13], m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14]];
function r3Stand(m) {                                       // a man's pose made into joints, and the places on him the ball and the camera ask for. lift: how far off the turf he is, on top of another man
  const J = r3Solve(m.q, m.body, { bones:new Float32Array(R3_BONES.length*12), ball:null, head:null, chest:null });
  m.q = null; m.bones = J.bones; m.model = r3ModelOf(m); if (m.lift) m.model[13] += m.lift;
  if (m.body.pp) { p3Face(m.bones, m.body.J.head[0], m.track.p); m.axis = r3Unit([0, 1, 2].map(i => m.model[i]*J.axis[0] + m.model[4+i]*J.axis[1] + m.model[8+i]*J.axis[2])); r3Stood.set(m, J); }
  m.hold = r3Point(m.model, J.ball); m.hold[1] = Math.max(0.105, m.hold[1]); m.head = r3Point(m.model, J.head); m.chest = r3Point(m.model, J.chest);
  return m;
}
/* Everyone and the ball at one moment of a clip: numbers only, so the checks can read it. */
function r3Scene(shot, progress) {
  const s = r3Shot(shot), now = r3Clock(shot, s, progress), F = shot.frames, k = Math.min(s.n, Math.floor(now.at)), u = now.at - k, a = F[k], b = F[Math.min(s.n, k + 1)], ha = s.held[k], hb = s.held[Math.min(s.n, k + 1)];
  const eyes = [a.x + (b.x - a.x)*u, a.y + (b.y - a.y)*u], men = [];
  for (const T of s.tracks) {
    const line = T.i === s.scorer && T.state[s.n] === 0 ? now.t - s.end + now.after : null;
    men.push(r3Stand(r3Man(T, now.at, now.after, eyes, line, s.loose)));
  }
  // the ball: in the hands of whoever has it, on its recorded line when nobody does, and from one to the other in between
  const from = (f, h) => (h >= 0 ? men[h].hold : [f.x, Math.max(0.105, f.z), f.y]), p = from(a, ha), q = from(b, hb), held = r3Smooth((ha >= 0 ? 1 - u : 0) + (hb >= 0 ? u : 0)), who = men[hb >= 0 ? hb : ha >= 0 ? ha : 0];
  const ball = [0, 1, 2].map(i => p[i] + (q[i] - p[i])*u), grab = s.loose ? r3Smooth(now.after/0.2) : 0, M0 = who.model, right = who.axis || r3Unit([M0[0], M0[1] + 0.12, M0[2]]);
  if (grab) for (let i = 0; i < 3; i++) ball[i] += (men[s.scorer].hold[i] - ball[i])*grab;
  let way = [b.x - a.x, (b.z - a.z), b.y - a.y];
  if (hyp(way[0], way[1], way[2]) < 0.05) way = right;
  way = r3Unit(way);
  const spiral = a.pass || b.pass, tumble = spiral ? way : [way[0]*Math.cos(now.t*11), Math.sin(now.t*11), way[2]*Math.cos(now.t*11)];
  const sign = r3Dot(right, tumble) < 0 ? -1 : 1, axis = r3Unit([0, 1, 2].map(i => right[i]*held + sign*tumble[i]*(1 - held) + 1e-4));
  return { s, now, men, lands:r3LandsAt(shot, s, now), ball, axis, spin:spiral ? now.t*16*(1 - held) : 0, held };
}
// How solid a man is drawn. One about to walk into the lens is faded out: all but the men the picture is of (m.solid) and the scorer (keep). m.show is a scene's own say
const r3Near = (m, eye, keep) => m.solid || m.track.i === keep ? 1 : (m.show ?? 1)*r3Smooth((hyp(m.chest[0] - eye[0], m.chest[1] - eye[1], m.chest[2] - eye[2]) - 1.3)/1.5);
function r3BallModel(p, x, spin) {
  const up = Math.abs(x[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], z = r3Unit(r3Cross(x, up)), y = r3Cross(z, x), c = Math.cos(spin), s = Math.sin(spin);
  return [...x, 0, ...y.map((v, i) => v*c + z[i]*s), 0, ...z.map((v, i) => v*c - y[i]*s), 0, ...p, 1];
}
function r3Pace() {                                         // a slow phone gets a smaller picture, and one that is slow even then gets its 2D replay back
  const now = performance.now(), gap = now - R3.last, first = !R3.last, G = R3.gaps;
  R3.last = now;
  if (R3.due) { r3Cheap(); G.length = 0; return true; }     // a frame that makes a piece of the cheap setting is as long as the piece takes to make: it says nothing of the phone's pace
  if (first) { G.length = 0; return true; }
  if (G.push(gap) < 15 && (G.length < 5 || G.reduce((a, b) => a + b, 0) < 1500)) return true;
  const pace = G.sort((a, b) => a - b)[G.length >> 1];      // the middle one of fifteen (of five, when they are slow): one long gap while the shaders are made, or in another app, is not a slow phone
  R3.gaps.length = 0; R3.pace = pace;
  if (pace <= REPLAY3D.drop) return true;
  if (pace > REPLAY3D.slow*3) { R3.plain = true; return p3Drop() || r3Tired('too slow: ' + Math.round(pace) + ' ms a frame'); }   // drawn without a graphics chip, say: no smaller picture would save it, the men of before with the cheap setting might
  if (r3Fine()) { r3Cheap(); if (pace <= REPLAY3D.slow) return true; }   // the cheap setting first; a smaller picture as well, or next; then the men of before
  if (R3.scale < R3_SCALES.length - 1) R3.scale++;
  else if (pace > REPLAY3D.slow) return p3Drop() || r3Tired('too slow: ' + Math.round(pace) + ' ms a frame');
  return true;
}
function r3Paint(shot, progress) {
  const scene = r3Scene(shot, progress), { s, now } = scene;
  return r3PaintFrame(shot, { ...scene, cam:r3Camera(s, progress, now), way:[s.dir, s.path[0]], keep:s.scorer, time:now.t + now.after, cheer:shot.tackle ? 0.25 : r3Smooth((progress - 0.62)/0.2) });
}
/* The ring and the open lane of a close-up (duelCues, src/render-duels.js), pixel for pixel where the 2D one draws them, but at the depth of the turf
   behind each pixel: so they lie on the grass, and whoever stands nearer covers them. The square is bound, and so is blending. A plane's depth on
   the screen is a straight line from top to bottom: 1/z = -(f.y + up.y*Y)/height, then through the lens (r3Lens) */
function r3Cue(gl, pr, set, { lane, ring }, cam, look, W, H) {
  const [n, f] = R3_DEEP, tan = Math.tan(cam.fov/2), y0 = cam.shift ? cam.shift[1] : 0, k = W/V.W, up = 0.012, rgba = c => c ? [c[0]/255, c[1]/255, c[2]/255, c[3]] : [0, 0, 0, 0];
  const at = (sx, sy) => { const y = 1 - 2*sy/V.H; return [2*sx/V.W - 1, y, (f + n)/(f - n) + 2*f*n/(f - n)*(look.f[1] + look.u[1]*(y - y0)*tan)/(cam.eye[1] - up), 1]; };
  const lay = (pts, fill, ink, wide, on) => { set(pr, 'uAt', 'uniformMatrix4fv', false, pts.flat()); set(pr, 'uFill', 'uniform4fv', rgba(fill)); set(pr, 'uInk', 'uniform4fv', rgba(ink)); set(pr, 'uWide', 'uniform1f', wide*k/2); set(pr, 'uRing', 'uniform4fv', on); gl.drawArrays(gl.TRIANGLES, 0, 6); };
  if (lane) lay(lane.pts.map(p => at(p.sx, p.sy)), lane.fill, null, 0, [0, 0, 0, 0]);
  if (ring) { const { x, y, rx, ry } = ring, a = rx + ring.wide, b = ry + ring.wide; lay([at(x - a, y + b), at(x + a, y + b), at(x + a, y - b), at(x - a, y - b)], ring.fill, ring.ink, ring.wide, [x*k, (V.H - y)*H/V.H, rx*k, ry*H/V.H]); }
}
function r3Old(gl, s, fine) {                               // the men of before, when it is they who are drawn: with the new people on their way (p3Coming) their full shaders are not made ahead
  if (!s.programs.manShade) s.programs.manShade = r3Program(gl, R3_SHADERS.manShade);
  if (fine && !s.fine.P.man) s.fine.P.man = r3FullProgram(gl, 'man');
}
/* One picture of any moment: the men and the ball (as r3Scene gives them), cam (its shift, if any, slides the picture over the lens, in half screens), way (up the pitch, and the camera's side: where the sun is), keep
   (the man who is never faded out; m.solid is another), time and cheer for the crowd. A replay's frame, or a close-up's (src/scenes-3d.js) */
function r3PaintFrame(shot, scene) {
  const gl = R3.gl; let stage = r3Stage(shot); const old = scene.men.some(m => !m.body.pp);
  if (scene.men.some(m => m.body.pp) && !p3Has(gl, r3Fine())) { p3Open(gl); stage = r3Stage(shot); }   // if the chip will not have the new people's full look, that was the end of it, and this is the cheap stage
  if (old) r3Old(gl, stage, r3Fine());
  const fine = r3Fine() ? stage.fine : null, G = stage.grounds[r3Lamps(stage, fine)], P = fine ? { ...stage.programs, ...fine.P } : stage.programs, rain = shot.weather === 'rain', grade = LOOK3D.grade ? R3_GRADES[shot.weather] || R3_GRADES.day : { sat:1, tint:[1, 1, 1], punch:0 }, sky = R3_SKIES[shot.weather] || R3_SKIES.day, { men, cam } = scene;
  const size = R3_SCALES[R3.scale]*Math.min(2, V.dpr), W = Math.max(2, Math.round(V.W*size)), H = Math.max(2, Math.round(V.H*size));
  if (R3.canvas.width !== W || R3.canvas.height !== H) { R3.canvas.width = W; R3.canvas.height = H; }
  const look = r3Look(cam.eye, cam.at), view = r3Times(r3Lens(cam.fov, W/H, ...R3_DEEP, cam.shift), look.m), tan = Math.tan(cam.fov/2);
  // the sun is over the lens's shoulder and ahead of the attack, as a director picks his side: the scorer comes in with the light on his face
  const [dir, side] = scene.way, sun = r3Unit(stage.night ? [0.42*dir, 1, 0.36*side] : [0.52*dir, 0.86, 0.46*side]), mid = [scene.ball[0]*0.7 + cam.at[0]*0.3, 0, scene.ball[2]*0.7 + cam.at[2]*0.3], reach = 15;
  const sunView = r3Look([mid[0] + sun[0]*40, sun[1]*40, mid[2] + sun[2]*40], mid), sunM = r3Times(r3Box(reach, reach, 5, 80), sunView.m), cheer = scene.cheer;
  const set = (pr, name, kind, ...v) => { const at = pr.at[name]; if (at !== undefined && at !== null) gl[kind](at, ...v); };
  const light = pr => {
    set(pr, 'uEye', 'uniform3fv', cam.eye); set(pr, 'uSun', 'uniform3fv', sun); set(pr, 'uSunC', 'uniform3fv', sky.sun); set(pr, 'uSky', 'uniform3fv', sky.sky); set(pr, 'uBounce', 'uniform3fv', sky.bounce);
    set(pr, 'uFogC', 'uniform3fv', r3Hex(sky.low)); set(pr, 'uFog', 'uniform1f', sky.fog); set(pr, 'uShade', 'uniform1f', sky.shade); set(pr, 'uSunM', 'uniformMatrix4fv', false, sunM); set(pr, 'uShadow', 'uniform1i', 0);
    if (fine) { set(pr, 'uNoise', 'uniform1i', R3_UNIT.noise); set(pr, 'uBump', 'uniform1i', R3_UNIT.bump); set(pr, 'uTint', 'uniform3fv', grade.tint); set(pr, 'uPunch', 'uniform2f', grade.sat, grade.punch); set(pr, 'uRain', 'uniform1f', rain ? 1 : 0); set(pr, 'uThru', 'uniform3fv', r3Unit([sun[0], -0.15, sun[2]])); set(pr, 'uTexel', 'uniform1f', 256*1.2*2*tan/H); set(pr, 'uDew', 'uniform1f', stage.night && LOOK3D.wet ? 0.55 : 0); set(pr, 'uTime', 'uniform1f', RM ? 0 : scene.time + 1); }
  };
  const use = (pr, m) => { gl.useProgram(pr.p); set(pr, 'uView', 'uniformMatrix4fv', false, m); return pr; };
  const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
  const one = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], ballM = r3BallModel(scene.ball, scene.axis, scene.spin);
  const man = (pr, m) => {
    if (m.body.pp) { p3Man(gl, m, sunM, null, scene); if (old) gl.useProgram(pr.p); return; }
    set(pr, 'uModel', 'uniformMatrix4fv', false, m.model); set(pr, 'uBones', 'uniform4fv', m.bones);
    for (const b of [r3Mesh3(gl, stage, m.body.key, () => r3BodyMesh(m.body)), r3Mesh3(gl, stage, 'hair.' + stage.men[m.track.i].hair, () => r3HairMesh(stage.men[m.track.i].hair))]) { gl.bindVertexArray(b.vao); gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0); }
  };
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
  // shadows first: who and what is near the ball, seen from the sun
  r3Sharp(gl, stage, !!fine);
  bind(0, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, stage.shadowTo); gl.viewport(0, 0, R3_SHADOW, R3_SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  let pr = old ? use(P.manShade, sunM) : null;
  for (const m of men) { const d = [m.x - mid[0], 0.9, m.y - mid[2]]; if (Math.abs(r3Dot(d, sunView.s)) < reach + 2 && Math.abs(r3Dot(d, sunView.u)) < reach + 2) man(pr, m); }   // only who can throw one into the square it covers
  pr = use(P.setShade, sunM); set(pr, 'uModel', 'uniformMatrix4fv', false, one);
  gl.bindVertexArray(G.vao); gl.drawArrays(gl.TRIANGLES, G.stand, G.n - G.stand);
  set(pr, 'uModel', 'uniformMatrix4fv', false, ballM); gl.bindVertexArray(stage.ball.vao); gl.drawArrays(gl.TRIANGLES, 0, stage.ball.n);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.colorMask(true, true, true, false);   // whole from edge to edge: only the match's cells (src/match-3d.js) are seen through
  // the ground, then the men, then the sky where nothing stands
  bind(0, stage.shadow); bind(1, stage.set); bind(2, stage.turf || stage.set); bind(3, stage.kit); bind(4, stage.num);
  if (fine) { bind(R3_UNIT.noise, fine.noise); bind(R3_UNIT.bump, fine.bump); }
  if (old) { pr = use(P.man, view); light(pr); set(pr, 'uKit', 'uniform1i', 3); set(pr, 'uNum', 'uniform1i', 4); set(pr, 'uRim', 'uniform1f', sky.rim); if (fine) set(pr, 'uMat', 'uniform4fv', fine.matter); }
  const ghosts = [], person = m => {
    const k = stage.men[m.track.i], wear = shot.art[m.track.i]?.wearShot || 0;
    if (m.body.pp) { p3Man(gl, m, view, light, scene, k, { mud:(wear & 7)/5*(shot.weather === 'rain' ? 0.8 : 0.5), wet:(wear >> 3)/2, rim:sky.rim, fine:!!fine }); return; }
    set(pr, 'uCol', 'uniform3fv', k.cols); set(pr, 'uCell', 'uniform2fv', k.cell); set(pr, 'uTeam', 'uniform1f', m.track.p.team); set(pr, 'uSeed', 'uniform1f', k.seed);
    set(pr, 'uMud', 'uniform1f', (wear & 7)/5*(shot.weather === 'rain' ? 0.8 : 0.5)); set(pr, 'uWet', 'uniform1f', (wear >> 3)/2); set(pr, 'uNear', 'uniform1f', m.near);
    man(pr, m);
  };
  const across = tan*W/H*(1 + Math.abs(cam.shift ? cam.shift[0] : 0)), room = 1.9*hyp(1, across), inView = m => { const d = [m.x - cam.eye[0], 1 - cam.eye[1], m.y - cam.eye[2]], z = r3Dot(d, look.f); return z > -1.9 && Math.abs(r3Dot(d, look.s)) < Math.max(0, z)*across + room; };   // nobody is worked out who stands behind the lens or well off the side of the picture
  for (const m of men) {                                    // a man about to walk into the lens is faded out, last of all (below)
    m.near = r3Near(m, cam.eye, scene.keep);
    if (!inView(m)) continue;
    if (m.near >= 1) person(m); else if (m.near > 0.02) ghosts.push(m);
  }
  pr = use(P.set, view); light(pr); set(pr, 'uSet', 'uniform1i', 1); set(pr, 'uStand', 'uniform3fv', sky.stand); set(pr, 'uTime', 'uniform1f', RM ? 0 : scene.time); set(pr, 'uCheer', 'uniform1f', RM ? 0 : cheer);
  set(pr, 'uGloss', 'uniform1f', 0.22); set(pr, 'uModel', 'uniformMatrix4fv', false, ballM); gl.bindVertexArray(stage.ball.vao); gl.drawArrays(gl.TRIANGLES, 0, stage.ball.n);
  set(pr, 'uGloss', 'uniform1f', 0.04); set(pr, 'uModel', 'uniformMatrix4fv', false, one); gl.bindVertexArray(G.vao);
  { const planes = [look.f, look.f.map((v, i) => v*across + look.s[i]), look.f.map((v, i) => v*across - look.s[i])], hidden = box => planes.some(n => box.every(([x, z]) => [-1, 70].every(y => (x - cam.eye[0])*n[0] + (y - cam.eye[1])*n[1] + (z - cam.eye[2])*n[2] < 0)));   // all of a side behind the lens, or past one edge of the picture
    G.parts.forEach(({ from, box }, i) => { const n = (G.parts[i+1]?.from ?? G.n) - from; if (n && !(box && hidden(box))) gl.drawArrays(gl.TRIANGLES, from, n); }); }
  const ground = pr => { light(pr); set(pr, 'uTurf', 'uniform1i', 2); set(pr, 'uHas', 'uniform1f', stage.turf ? 1 : 0); set(pr, 'uRain', 'uniform1f', rain ? 1 : 0); set(pr, 'uNight', 'uniform1f', stage.night ? 1 : 0); set(pr, 'uClub', 'uniform1f', stage.venue === 'club' ? 1 : 0); set(pr, 'uEnd0', 'uniform3fv', r3Hex(M.kit[0].fill)); set(pr, 'uEnd1', 'uniform3fv', r3Hex(M.kit[1].fill)); };
  pr = use(P.turf, view); ground(pr); if (fine) set(pr, 'uLamp', 'uniform4fv', r3LampsFor(G.lights, look, cam.eye));
  gl.bindVertexArray(stage.sheet.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
  pr = use(P.sky, view); gl.depthMask(false);
  { const [x, y] = cam.shift || [0, 0]; set(pr, 'uF', 'uniform3fv', look.f.map((v, i) => v - look.s[i]*x*tan*W/H - look.u[i]*y*tan)); } set(pr, 'uR', 'uniform3fv', look.s.map(v => v*tan*W/H)); set(pr, 'uU', 'uniform3fv', look.u.map(v => v*tan)); set(pr, 'uTop', 'uniform3fv', hexRgb(sky.top).map(v => v/255)); set(pr, 'uLow', 'uniform3fv', hexRgb(sky.low).map(v => v/255)); set(pr, 'uCloud', 'uniform1f', sky.cloud);
  gl.bindVertexArray(stage.square.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
  // soft dark under every man, near or far, and the glow of the lights
  if (fine && LOOK3D.blades) { const [n, far] = r3Patches(cam, look, fine.blades.data), B = fine.blades; if (n) { pr = use(P.blade, view); ground(pr); set(pr, 'uReach', 'uniform1f', R3_NEAR.reach); set(pr, 'uThick', 'uniform1f', 1.5); r3Lay(gl, B, far, Math.round(R3_NEAR.tufts*0.4)*9); set(pr, 'uThick', 'uniform1f', 1); r3Lay(gl, B, n - far, B.n, far); } }   // laid on the picture without a depth of their own, so the ring and the shadows lie on them
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  if (fine) { use(P.mark, view); r3Lay(gl, fine.marks, r3Marks(fine.marks.data, men, scene, cam.eye)); } else {
  pr = use(P.blob, view);
  const dark = (x, y, a, b, yaw, k) => { set(pr, 'uAt', 'uniform4f', x, y, a, b); set(pr, 'uWay', 'uniform2f', Math.cos(yaw), Math.sin(yaw)); set(pr, 'uDark', 'uniform1f', k); gl.drawArrays(gl.TRIANGLES, 0, 6); };
  for (const m of men) dark(m.x, m.y, 0.62 + 0.55*m.down, 0.52, m.yaw, 0.44*m.near);
  if (scene.held < 0.5) dark(scene.ball[0], scene.ball[2], 0.3, 0.24, 0, 0.5*clamp(1 - scene.ball[1]/7, 0.15, 1));
  }
  gl.bindVertexArray(stage.square.vao);
  if (scene.cue) r3Cue(gl, use(P.cue, view), set, scene.cue, cam, look, W, H);
  if (fine) { const n = r3Bits(fine.bits.data, men, scene, shot.weather, sky, cam.eye); if (n) { pr = use(P.bit, view); set(pr, 'uR', 'uniform3fv', look.s); set(pr, 'uU', 'uniform3fv', look.u); r3Lay(gl, fine.bits, n); } }
  if (fine && LOOK3D.beams && G.lights.length) {        // from each lamp down to the pitch, in the mist
    gl.blendFunc(gl.ONE, gl.ONE); pr = use(P.beam, view); set(pr, 'uEye', 'uniform3fv', cam.eye); set(pr, 'uNoise', 'uniform1i', R3_UNIT.noise); set(pr, 'uTime', 'uniform1f', RM ? 0 : scene.time); gl.bindVertexArray(stage.square.vao);
    const step = Math.ceil(G.lights.length/9);
    G.lights.forEach(([x, y, z, r], i) => { if (i%step || r3Dot([x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]], look.f) < 8) return; set(pr, 'uFrom', 'uniform3f', x, y, z); set(pr, 'uTo', 'uniform3f', x + (60 - x)*0.42, 0, z + (35 - z)*0.55); set(pr, 'uWide', 'uniform2f', r*0.12, r*0.6 + 2.4); set(pr, 'uPower', 'uniform1f', rain ? 0.26 : 0.24); gl.drawArrays(gl.TRIANGLES, 0, 6); });
  }
  gl.bindVertexArray(stage.square.vao);
  if (G.lights.length) {
    gl.blendFunc(gl.ONE, gl.ONE); pr = use(P.glow, view); set(pr, 'uR', 'uniform3fv', look.s); set(pr, 'uU', 'uniform3fv', look.u);
    for (const [x, y, z, r] of G.lights) { set(pr, 'uAt', 'uniform3f', x, y, z); set(pr, 'uSize', 'uniform1f', r); set(pr, 'uPower', 'uniform1f', rain ? 0.6 : 0.8); gl.drawArrays(gl.TRIANGLES, 0, 6); }
  }
  gl.depthMask(true);
  if (ghosts.length) {                                      // depth first, then colour, so a faded man is one picture and not his own insides
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (old) { gl.useProgram(P.man.p); pr = P.man; }
    for (const m of ghosts) { gl.colorMask(false, false, false, false); person(m); gl.colorMask(true, true, true, false); person(m); }
  }
  gl.disable(gl.BLEND); gl.bindVertexArray(null);
  return { cam, look };
}
/* The one door: draws a clip at a moment (0 to 1) and answers true, or draws nothing and answers false for the 2D replay to take over. */
function r3Draw(progress, shot) {
  if (!REPLAY3D.on || shot.kick || !(shot.frames?.length > 3) || M.players.length > 16 || !dayScenery() || !r3Open()) return false;
  if (!R3.last) p3Turn();
  try {
    if (!r3Pace()) return false;
    const { look } = r3Paint(shot, progress), gl = R3.gl;
    if (!gl || gl.isContextLost()) return false;
    ctx.save();
    try {
      ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.globalAlpha = 1;
      ctx.drawImage(R3.canvas, 0, 0, V.W, V.H);
      const g = ctx.createRadialGradient(V.W/2, V.H*0.52, Math.min(V.W, V.H)*0.55, V.W/2, V.H*0.52, Math.max(V.W, V.H)*0.62);
      g.addColorStop(0, 'rgba(3,12,18,0)'); g.addColorStop(1, 'rgba(3,12,18,.20)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, V.W, V.H);
      if (shot.weather === 'rain' && !RM) { const l = hyp(look.s[0], look.s[2]) || 1; ctx.setLineDash([]); dayReplayRain({ W:V.W, H:V.H, r:{ x:look.s[0]/l, y:look.s[2]/l } }, r3Clock(shot, r3Shot(shot), progress).t, shot.wind); }
    } finally { ctx.restore(); }
    return true;
  } catch (e) { const off = ++R3.lost > 2; r3Fail(e); R3.off = off; return false; }   // a context lost while the ground is being built throws here: it counts as one loss, and the third is the last
}
