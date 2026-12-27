/* ---------- how the 3D pictures are finished (27 Dec 2026) ----------
   The owner, with a reel of a flat scene made real a step at a time: "use it to improve texture". This is that, for the replay, the close-ups and
   the club's ground (src/replay-3d.js, src/scenes-3d.js, src/ground-3d.js): cloth with a weave and folds, a shine for each material, skin the light
   comes through at the edges, blades of grass near the lens, wet turf that shows the sky and the lamps, a shadow where each boot and body touches, turf
   and water thrown up, beams in the mist, and a grade for each weather.
   - Each is a switch in LOOK3D. LOOK3D.on = false is the picture as it was before this file, and so is the cheap setting: a phone whose frames are
     slow goes to it by itself (r3Pace), before its picture is made smaller. The shaders in src/replay-3d.js are that cheap setting, unchanged.
   - Nothing is downloaded. The two small textures are made here from a fixed hash, once, as a match warms up.
   - Drawing only, and the same moment is the same picture: what is in the air is worked out from the moment, not remembered from the last frame.
     No random number is read. Reduced Motion: nothing thrown up, no sway, no ripple.
   - No motion blur: it needs the whole picture drawn a second time, which a phone would notice. */
const LOOK3D = { on:true, cloth:true, shine:true, skin:true, blades:true, wet:true, contact:true, spray:true, beams:true, grade:true };
// LOOK3D_TUNE
const r3Fine = () => LOOK3D.on && !R3.plain;                // the full setting, or the cheap one
const R3_FULL = ['man', 'set', 'turf', 'blade', 'mark', 'bit', 'beam'];   // the shaders only the full setting has, or has its own of

/* ---------- the two textures ----------
   Both tile. noise: soft, fine, blades of grass from above, and soft again elsewhere. bump: the slope of cloth's folds, then soft and fine once more, so that a
   place on a man is read once */
const R3_DETAIL = 256;
let r3DetailMade = null;
function r3DetailData() { const steps = r3DetailSteps(); let s; do s = steps.next(); while (!s.done); return s.value; }
function* r3DetailSteps() {                                  // a piece at a time, as a match warms up
  if (r3DetailMade) return r3DetailMade;
  const S = R3_DETAIL, noise = new Uint8Array(S*S*4), bump = new Uint8Array(S*S*4);
  const layer = (nx, ny, salt) => {                         // value noise, nx by ny cells to the tile
    const v = new Float32Array(nx*ny), o = new Float32Array(S*S); for (let i = 0; i < v.length; i++) v[i] = r3Hash(i%nx + salt*7, Math.floor(i/nx) + salt*131);
    const ease = t => t*t*(3 - 2*t);
    for (let y = 0; y < S; y++) { const b = y*ny/S, j = Math.floor(b), q = ease(b - j), r0 = j*nx, r1 = ((j + 1)%ny)*nx; for (let x = 0; x < S; x++) { const a = x*nx/S, i = Math.floor(a), p = ease(a - i), k = (i + 1)%nx, u = v[r0 + i] + (v[r0 + k] - v[r0 + i])*p, w = v[r1 + i] + (v[r1 + k] - v[r1 + i])*p; o[y*S + x] = u + (w - u)*q; } }
    return o;
  };
  const sum = (...l) => { const o = new Float32Array(S*S), all = l.reduce((a, [, w]) => a + w, 0); for (const [f, w] of l) for (let i = 0; i < o.length; i++) o[i] += f[i]*w/all; return o; };
  const L = []; for (const [nx, ny] of [[6, 6], [13, 13], [29, 29], [64, 64], [128, 128], [128, 40], [40, 128], [5, 5], [11, 11], [23, 23]]) { L.push(layer(nx, ny, L.length + 1)); if (L.length%4 === 0) yield; }
  const soft = sum([L[0], 0.5], [L[1], 0.3], [L[2], 0.2]), fine = sum([L[3], 0.5], [L[4], 0.5]), other = sum([L[7], 0.5], [L[8], 0.3], [L[9], 0.2]);
  const wide = (v, k) => clamp(Math.round(255*(0.5 + (v - 0.5)*k)), 0, 255);
  for (let i = 0; i < S*S; i++) { noise[4*i] = wide(soft[i], 1.5); noise[4*i+1] = wide(fine[i], 1.3); noise[4*i+2] = wide(Math.max(L[5][i], L[6][i]) - 0.16, 1.4); noise[4*i+3] = wide(other[i], 1.5); }
  yield;
  // folds: long soft ridges that wander, a few small ones between them
  const at = (f, x, y) => f[((Math.round(y)%S + S)%S)*S + (Math.round(x)%S + S)%S], ridge = (v, k) => Math.max(0, 1 - Math.abs(v - 0.5)*k), F = [layer(3, 6, 11), layer(6, 11, 12), layer(4, 4, 13)], h = new Float32Array(S*S);
  yield;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (!x && y && y%64 === 0) yield; const w = (at(F[2], x, y) - 0.5)*60, a = at(F[0], x + w, y + x*0.5*2 - w*0.6), b = at(F[1], x - w*0.6, y - x + w); h[y*S + x] = 0.62*ridge(a, 5)**1.5 + 0.30*ridge(b, 5)**1.5 + 0.5*at(F[2], x*2, y*2); }
  yield;
  // smoothed, five by five, a row and then a column at a time
  const H = new Float32Array(S*S), t = new Float32Array(S*S), wrap = v => (v + S)%S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let k = 0; for (let i = -2; i <= 2; i++) k += h[y*S + wrap(x + i)]; t[y*S + x] = k/5; }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let k = 0; for (let i = -2; i <= 2; i++) k += t[wrap(y + i)*S + x]; H[y*S + x] = k/5; }
  yield;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y*S + x, dx = (at(H, x + 1, y) - at(H, x - 1, y))*5, dy = (at(H, x, y + 1) - at(H, x, y - 1))*5;
    bump[4*i] = wide(0.5 + dx, 1); bump[4*i+1] = wide(0.5 + dy, 1); bump[4*i+2] = noise[4*i]; bump[4*i+3] = noise[4*i+1];
  }
  return r3DetailMade = { noise, bump };
}
function r3DetailTexture(gl, data) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, R3_DETAIL, R3_DETAIL, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}

/* ---------- the grade ----------
   sat: how much of the colour is left. tint: over the light. punch: how far the darks and lights are pulled apart. Small, so a kit keeps its colour */
const R3_GRADES = {
  day:{ sat:0.98, tint:[1.035, 1.0, 0.955], punch:0.26 }, rain:{ sat:0.93, tint:[0.965, 1.0, 1.035], punch:0.34 }, night:{ sat:0.93, tint:[1.0, 0.985, 1.05], punch:0.34 },
};
const R3_FINE_LIGHT = R3_LIGHT.replace(/vec3 tone\(vec3 c\)\{[^\n]*\n/, `uniform vec3 uTint;uniform vec2 uPunch;
vec3 tone(vec3 c){c=c*1.28/(1.+.28*c);c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,uPunch.x),0.)*uTint;c=pow(clamp(c,0.,1.),vec3(.4545));return mix(c,c*c*(3.-2.*c),uPunch.y);}
`).replace(/s\+=texture\(uShadow,q\+vec3\(-e,-e\*\.4,0\)\);[^\n]*?s\*=\.25;/, 's=textureLod(uShadow,q+vec3(-e,-e*.4,0),0.)+textureLod(uShadow,q+vec3(e,e*.4,0),0.);if(s>.001&&s<1.999)s=(s+textureLod(uShadow,q+vec3(e*.4,-e,0),0.)+textureLod(uShadow,q+vec3(-e*.4,e,0),0.))*.25;else s*=.5;');   // two looks at the shadow where both agree, four along its edge

/* ---------- the materials ----------
   For each part of a man: how tight its shine is, how strong, how much of the sky it shows, and the soft light on the nap of a cloth */
const R3_MATTER = { shirt:[16, 0.050, 0.10, 0.30], hoop:[16, 0.050, 0.10, 0.30], trim:[14, 0.045, 0.08, 0.26], shorts:[24, 0.085, 0.16, 0.20], socks:[9, 0.020, 0.03, 0.42], skin:[30, 0.130, 0.12, 0], hair:[44, 0.170, 0.06, 0.10], boots:[70, 0.420, 0.42, 0], shaved:[18, 0.060, 0.05, 0.10], eye:[150, 1.100, 0.50, 0], cap:[20, 0.070, 0.10, 0.16], lock:[44, 0.170, 0.06, 0.10] };
const R3_FULL_SHADERS = {
  man:[R3_HEAD_GLSL + R3_SKIN_GLSL + `
uniform vec3 uCol[${R3_PARTS.length}];uniform vec4 uMat[${R3_PARTS.length}];out vec3 vW,vN,vR,vC,vX,vZ;flat out vec4 vM;flat out float vPart;
void main(){vec4 W;bend(W,vN);vW=W.xyz;vR=aP;vPart=floor(aB.x+.5);int k=int(vPart);vC=uCol[k];vM=uMat[k];
 int a=int(aB.y+.5)*3,b=int(aB.z+.5)*3;float w=aB.w,v=1.-w;vec4 x=uBones[a]*w+uBones[b]*v,y=uBones[a+1]*w+uBones[b+1]*v,z=uBones[a+2]*w+uBones[b+2]*v;
 mat3 M=mat3(uModel);vX=normalize(M*vec3(x.x,y.x,z.x));vZ=normalize(M*vec3(x.z,y.z,z.z));gl_Position=uView*W;}`,
  R3_HEAD_GLSL + R3_FINE_LIGHT + `
in vec3 vW,vN,vR,vC,vX,vZ;flat in vec4 vM;flat in float vPart;out vec4 o;
uniform sampler2D uKit,uNum,uBump;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed,uTexel;
void main(){
 float part=vPart;bool cloth=part<4.5,skin=part==5.,hair=part==6.||part==11.;vec3 N=normalize(vN),n=N,base=vC,V=normalize(uEye-vW),Y=cross(vZ,vX),r=vec3(dot(N,vX),dot(N,Y),dot(N,vZ));
 if(part<1.5){base=texture(uKit,vec2(((vR.x+.5)*.98+.01+uTeam)*.5,(1.5-vR.z)/.6)).rgb;
  vec2 q=vec2(vR.x+.18,1.44-vR.z)/.36;
  if(vR.y<0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25);base=mix(base,t.rgb,t.a*smoothstep(0.,-.03,vR.y));}}
 bool side=abs(r.x)>.7;float lod=max(0.,log2(max(1.,length(uEye-vW)*uTexel))-.6);
 vec4 grit=textureLod(uBump,(side?vR.yz+.37:vR.xz)*1.25+uSeed*vec2(.071,.113),lod);
#ifdef CLOTH
 if(cloth){vec2 g=(grit.xy-.498)*(part==4.?.9:part==3.?2.0:2.1);
  if(lod<1.4){vec2 k=abs(fract(vec2(vR.x+vR.y,vR.z)*100.)-.5)-.25;g+=k*(part==3.?.2:.7)*(1.4-lod);}
  n=normalize(N-(side?Y:vX)*g.x-vZ*g.y);base*=1.03-.20*min(1.,dot(g,g)*2.2);}
#else
 if(cloth){vec2 g=(grit.xy-.498)*.4;n=normalize(N-vX*g.x-vZ*g.y);}
#endif
 if(skin)base*=mix(vec3(.94,.90,.88),vec3(1.05,1.03,1.02),grit.z);
 if(hair){float h=grit.w;base*=.72+.56*h;n=normalize(n+(vX*(h-.5))*.5);}
 float m=0.;
 if(uMud>0.&&part!=9.){float a=grit.z*.62+grit.w*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.47));
  m=smoothstep(.84-.52*uMud,1.10-.42*uMud,a+.22*low+.16*knee)*min(1.,.5+uMud);base=mix(base,vec3(.105,.066,.034)*(.75+.5*grit.w),m*.86);}
 base*=1.-.26*uWet*float(cloth);
 float s=mix(1.,lit(vW,N),uShade),nl=dot(n,uSun),nv=max(dot(n,V),0.);
 float ao=mix(.55,1.,smoothstep(0.,.55,vW.y));
 float leg=step(vR.z,.92)*step(part,7.5);ao*=1.-.42*leg*clamp(-r.x*sign(vR.x),0.,1.)*smoothstep(.12,.7,vR.z);
 if(part<1.5)ao*=1.-.40*smoothstep(.10,.26,abs(vR.x))*smoothstep(.55,1.,abs(r.x))*smoothstep(1.40,1.30,vR.z);
 if(skin){ao*=mix(.55,1.,smoothstep(.0,.075,abs(vR.z-1.475)));ao*=1.-.45*smoothstep(1.105,1.165,vR.z)*step(vR.z,1.17);ao*=1.-.40*smoothstep(.56,.62,vR.z)*step(vR.z,.75);}
 vec3 c;
#ifdef SKIN
 if(skin){vec3 w=vec3(.30,.16,.11),d=max((vec3(nl)+w)/(1.+w),0.);d*=pow(vec3(max(s,.02)),vec3(.70,.95,1.02));
  float edge=(1.-nv)*(1.-nv);c=base*(mix(uBounce,uSky,n.y*.5+.5)*vec3(1.03,.99,.96)*ao+uSunC*d)+uSunC*vec3(.34,.10,.05)*base*edge*(.35+.65*s)*(1.-.6*max(nl,0.))*1.5;}
 else
#endif
 {float d=max(0.,nl*.86+.14)*mix(.34,1.,s)*step(-.16,nl);d*=mix(s,1.,.12);c=base*(mix(uBounce,uSky,n.y*.5+.5)*ao+uSunC*d);}
 vec3 H=normalize(uSun+V);
#ifdef SHINE
 float wet=uWet*(1.-m*.5),pw=mix(vM.x,max(vM.x,46.),wet*.7),nh=max(dot(n,H),0.),fe=(1.-nv)*(1.-nv),f=fe*fe;if(hair){float t=dot(vZ,H);nh=sqrt(max(0.,1.-t*t))*step(0.,nl);}
 float sp=(vM.y+wet*.16)*(1.-m*.75)*mix(1.,.55+.9*grit.w,.6);c+=uSunC*pow(nh,pw)*sp*s;
 float up=reflect(-V,n).y;c+=mix(uBounce,uSky*1.5,smoothstep(-.15,.45,up))*(vM.z+wet*.18)*(.22+f*1.3)*ao*(1.-m*.7);
 c+=base*(uSky+uSunC*.35*s)*vM.w*fe*ao*(1.-wet*.6);
#else
 c+=uSunC*pow(max(dot(n,H),0.),20.)*.05*s;
#endif
 float e=1.-max(dot(N,V),0.);e*=e*e;c+=(uSky*.55+uSunC*.25)*e*uRim*.8*(.35+.65*max(0.,N.y*.6+.4))*mix(vec3(1.),base,.35);
 o=vec4(tone(haze(c,vW)),uNear);}`],
  set:[R3_HEAD_GLSL + `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec3 aU;
uniform mat4 uModel,uView;uniform float uTime,uCheer;out vec3 vW,vN,vC,vU,vO;
void main(){vec4 W=uModel*vec4(aP,1.);if(aU.z>.5&&aU.z<1.5)W.y+=(max(0.,sin(uTime*(8.+3.*aC.x)+aC.x*40.))*.26*uCheer+sin(uTime*1.3+aC.x*50.)*.018);
 vW=W.xyz;vN=mat3(uModel)*aN;vC=aC;vU=aU;vO=aP;gl_Position=uView*W;}`,
  R3_HEAD_GLSL + R3_FINE_LIGHT + `
in vec3 vW,vN,vC,vU,vO;out vec4 o;uniform sampler2D uSet;uniform vec3 uStand;uniform float uGloss,uRain;uniform mat4 uModel;
void main(){vec3 n=normalize(vN),c;
 if(vU.z>1.5&&vU.z<2.5){o=vec4(tone(vC*1.5),1.);return;}
 if(vU.z>.5){vec4 t=texture(uSet,vU.xy);if(t.a<.42)discard;c=t.rgb*(vU.z<1.5?vC.y:1.)*uStand;if(vU.z>3.5)c=t.rgb*(uSky*.75+uSunC*.6);}
 else if(vU.x<.5&&uGloss<.1){float d=max(0.,dot(n,uSun));c=vC*(mix(uBounce,uSky,n.y*.5+.5)+uSunC*d);c+=uSunC*pow(max(dot(n,normalize(uSun+normalize(uEye-vW))),0.),40.)*uGloss;}
 else{vec3 V=normalize(uEye-vW),b=vC;float s=1.,p=40.,g=uGloss,env=.05;
#ifdef SHINE
  if(uGloss>.1){vec3 q=vO/vec3(.158,.102,.102);n=normalize(mat3(uModel)*(vO/vec3(.02496,.0104,.0104)));float a=atan(vO.y,vO.z);vec2 u=vec2(vO.x*8.,a*.8);
   vec2 e=vec2(u.x+u.y,u.x-u.y)*3.5,k=(abs(fract(e)-.5)-.25)*(1.-smoothstep(.10,.45,max(fwidth(e.x),fwidth(e.y))));n=normalize(n+mat3(uModel)*vec3(k.x,k.y*vO.z*6.,-k.y*vO.y*6.)*.34);p=34.;g=.34;env=.16+.2*uRain;s=mix(1.,lit(vW,n),uShade*.7);}
  else if(vU.x>.5&&vU.x<1.5){vec2 at=vec2(vW.x<60.?10.:110.,vW.z<35.?${KICK.upL.toFixed(3)}:${KICK.upR.toFixed(3)}),out0=normalize(vW.xz-at);if(n.y<.5)n=vec3(out0.x,0.,out0.y);float a=atan(out0.y,out0.x);b*=1.-.22*smoothstep(.035,.0,abs(fract(a*.63662+.5)-.5)*.46);b=mix(b,vec3(.10,.075,.04),.40*smoothstep(.30,.0,vW.y));p=22.;g=.16;env=.14+.16*uRain;s=mix(1.,lit(vW,n),uShade*.85);}
  else if(vU.x>1.5){p=60.;g=.35;env=.10+.15*uRain;}
#endif
  float d=max(0.,dot(n,uSun))*s,ao=vU.x>.5?mix(.5,1.,smoothstep(0.,.35,vW.y)):1.,nv=max(dot(n,V),0.);c=b*(mix(uBounce,uSky,n.y*.5+.5)*ao+uSunC*d);c+=uSunC*pow(max(dot(n,normalize(uSun+V)),0.),p)*g*s;
  c+=mix(uBounce,uSky*1.5,smoothstep(-.15,.45,reflect(-V,n).y))*env*(.2+1.2*pow(1.-nv,4.));}
 o=vec4(tone(haze(c,vW)),1.);}`],
  turf:[R3_SHADERS.turf[0], R3_HEAD_GLSL + R3_NOISE + R3_FINE_LIGHT + R3_LINES + `
in vec3 vW;out vec4 o;uniform sampler2D uTurf,uNoise;uniform float uHas,uRain,uNight,uClub,uTime,uDew;uniform vec3 uEnd0,uEnd1,uThru;uniform vec4 uLamp[3];
float cell(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec2 p=vW.xz,f=max(fwidth(p),vec2(1e-4));vec3 V=normalize(uEye-vW);float px=max(f.x,f.y);
 float far=0.;bool on=p.x>=0.&&p.x<=120.&&p.y>=0.&&p.y<=70.;
 vec3 c=mix(vec3(.040,.135,.036),vec3(.036,.062,.036),uRain);if(uNight>.5)c=vec3(.017,.105,.036);
 float band=mod(floor(p.x/5.),2.)*2.-1.;
 if(uHas>.5){vec3 t=texture(uTurf,clamp(p/vec2(120.,70.),.001,.999)).rgb;c=on?t:mix(t,c,.55)*.86;}else c*=1.+.12*band;
 c*=1.+band*.13*dot(normalize(V.xz+1e-4),vec2(1.,0.))*(1.-uRain*.5);
 float k=1.-smoothstep(.004,.026,px);vec4 big=texture(uNoise,p*.13),mid=texture(uNoise,p*.83+.3),tip=vec4(.5);if(k>0.)tip=textureLod(uNoise,mat2(2.62,-1.66,1.98,3.12)*p,log2(max(1.,sqrt(f.x*f.y)*430.)));
 float bare=smoothstep(.72,1.25,c.r/max(c.g,1e-3));
 float calm=1.-.80*smoothstep(.012,.07,px);c*=1.+(big.r-.5)*.26+(mid.r-.5)*.24*calm;c=mix(c,c*vec3(1.24,1.05,.74),smoothstep(.55,.85,big.a)*.42*(1.-bare));
 float blade=tip.b;c*=mix(1.,(.30+1.10*blade)*(.72+.56*tip.r),k*(1.-bare*.6));c+=k*(1.-bare)*vec3(.026,.045,.006)*smoothstep(.60,.92,blade);
 if(px<.22){float o=1.-k*.8,kf=(1.-smoothstep(.004,.05,px))*o,k2=(1.-smoothstep(.02,.22,px))*o,a=n2(p*vec2(46.,120.)),b=n2(p*vec2(130.,52.)+7.);   // where the picture of blades has faded, the nap of the cheap setting's grass, which has no tile to show
  c*=1.+kf*((a+b-1.)*.62)+k2*(n2(p*9.)-.5)*.26;c+=kf*(1.-bare)*vec3(.015,.025,.004)*smoothstep(.70,1.,a*b*1.6);}
 c=mix(c,vec3(.082,.056,.032)*(.6+.8*mid.a),bare*.6);
 if(!on){float d=max(max(-p.x,p.x-120.),max(-p.y,p.y-70.));if(uClub<.5)c=mix(c,vec3(.050,.056,.060)*(.8+.4*mid.r),smoothstep(3.7,3.9,d));far=smoothstep(8.,22.,d);if(uClub<.5)c=mix(c,uFogC*.42,far);}
 else{if(p.x<10.)c=mix(c,uEnd0*.5,.14);if(p.x>110.)c=mix(c,uEnd1*.5,.14);}
 float w=lines(p,f);c=mix(c,vec3(.80,.82,.76)*(uNight>.5?.72:1.),w*(.90-.42*k*smoothstep(.45,.75,tip.g)-.25*smoothstep(.55,.8,mid.r)));
 float s=mix(1.,lit(vW,vec3(0.,1.,0.)),uShade);
 vec2 g=((mid.ra-.5)*.45*calm+(tip.ga-.5)*.95*k)*(1.-w*.6);vec3 n=normalize(vec3(g.x,1.,g.y));
 float nl=max(dot(n,uSun),0.)/max(uSun.y,.3),tr=max(dot(-V,uThru),0.),thru=tr*tr*tr*(1.-bare)*(1.-far);
 vec3 alb=c;c*=uSky*1.04*(.86+.28*tip.g)+uSunC*.60*s*mix(1.,nl,.8);c+=alb*uSunC*vec3(.85,1.,.25)*thru*.32*s;
 float fr=1.-max(V.y,0.);fr*=fr*fr*fr*fr;
#ifdef WET
 float wet=max(uRain,uDew*k)*(1.-far);c+=uSky*fr*(.07+.10*uDew);
 if(wet>.01){float pud=uRain>.5?smoothstep(.55,.80,big.a*.80+mid.r*.20+bare*.16):0.;
 vec2 rp=g*mix(.9,.10,pud);
 if(pud>.02&&k>0.&&uTime>0.){vec2 q=p*5.5,i=floor(q);float h=cell(i),t=fract(uTime*1.1+h*7.),l=length(fract(q)-.5);rp+=(fract(q)-.5)/max(l,.02)*sin((l-t*.5)*60.)*smoothstep(.07,.0,abs(l-t*.45))*(1.-t)*.22*k;}
 vec3 rn=normalize(vec3(rp.x,1.,rp.y)),R=reflect(-V,rn);R.y=abs(R.y);
 float fw=1.-max(dot(rn,V),0.);fw*=fw;fw=.03+.97*fw*fw;vec3 env=mix(uFogC*.62,uSky*.36,smoothstep(.0,.45,R.y)),Q=normalize(R*vec3(1.,.42,1.));float shine=0.;
 for(int i=0;i<(uRain>.5?3:2);i++){vec3 l=(uLamp[i].xyz-vW)*vec3(1.,.42,1.);float a=max(dot(Q,l),0.)*inversesqrt(dot(l,l));a*=a;a*=a;a*=a;a*=a;float b=a*a;b*=b;b*=b;shine+=mix(a*.07,b*.7,pud)*uLamp[i].w;}
 c*=1.-wet*mix(.20*uRain+.06*uDew,.62,pud);
 c=mix(c,env,clamp(pud*(.10+1.25*fw),0.,.85));shine/=1.+mix(0.,2.2,pud)*shine;c+=shine*vec3(.86,.94,1.)*(.10+fw)*wet;
 c+=wet*k*(uSunC*.5+uSky)*smoothstep(.70,.92,tip.g*blade*1.5)*(.10+.5*fr)*(1.-pud)*(.3+.7*s);}
#else
 c+=uSky*fr*(.10+.16*uNight);
#endif
 o=vec4(tone(haze(c,vW)),1.);}`],
  // a metre of blades, laid as many times as the lens has metres of near grass in it. Each takes its colour from the pitch under it
  blade:[R3_HEAD_GLSL + R3_FINE_LIGHT + R3_LINES + `
layout(location=0) in vec4 aP;layout(location=1) in vec2 aQ;layout(location=2) in vec2 iAt;uniform mat4 uView;uniform sampler2D uTurf,uNoise;uniform float uHas,uRain,uNight,uTime,uReach,uDew,uThick;uniform vec3 uEnd0,uEnd1,uThru;out vec3 vC;
void main(){float h=fract(sin(dot(iAt,vec2(12.99,78.23)))*4375.5);vec2 q=aP.xy;if(h>.5)q=vec2(1.-q.y,q.x);if(fract(h*2.)>.5)q=1.-q;
 vec2 p=iAt+q;float d=length(uEye-vec3(p.x,0.,p.y)),fade=(1.-smoothstep(uReach*.45,uReach,d))*smoothstep(.35,.9,d);
 bool on=p.x>0.&&p.x<120.&&p.y>0.&&p.y<70.;vec3 c=uHas>.5?textureLod(uTurf,clamp(p/vec2(120.,70.),.001,.999),0.).rgb:mix(vec3(.040,.135,.036),vec3(.036,.062,.036),uRain);
 float bare=smoothstep(.70,1.1,c.r/max(c.g,1e-3));vec4 big=textureLod(uNoise,p*.13,0.),mid=textureLod(uNoise,p*.83+.3,0.);
 if(p.x<-3.5||p.x>123.5||p.y<-3.5||p.y>73.5)fade=0.;fade*=1.-uRain*.85*smoothstep(.60,.76,big.a*.80+mid.r*.20+bare*.16);
 c*=1.+(big.r-.5)*.26+(mid.r-.5)*.24;c=mix(c,c*vec3(1.24,1.05,.74),smoothstep(.55,.85,big.a)*.42);if(on&&p.x<10.)c=mix(c,uEnd0*.5,.14);if(on&&p.x>110.)c=mix(c,uEnd1*.5,.14);
 float tall=(.030+.034*aQ.y)*(.65+.7*mid.a)*fade*(1.-.82*bare),wide=(.0030+.00115*d)*uThick,up=aP.w,ang=aP.z+h*6.28;
 vec2 dir=vec2(cos(ang),sin(ang)),lean=dir.yx*vec2(1.,-1.)*(.35+.5*aQ.y)*tall+vec2(sin(uTime*1.7+p.x*1.3+p.y*.7),cos(uTime*1.3+p.y))*.004*fade;
 vec3 W=vec3(p.x,0.,p.y);W.xz+=dir*aQ.x*wide*step(.02,fade)+lean*up*up;W.y=tall*up;
 c=mix(c,vec3(.74,.77,.70)*(uNight>.5?.72:1.),lines(p,vec2(.02))*.8);
 vec3 u=(uSunM*vec4(p.x,.03,p.y,1.)).xyz*.5+.5;float s=all(lessThan(abs(u.xy-.5),vec2(.46)))?mix(1.,texture(uShadow,u-vec3(0.,0.,.0009)),uShade):1.,tr=max(dot(normalize(W-uEye),uThru),0.);
 c*=mix(1.,.66+.72*aQ.y,fade);vec3 a=c*mix(mix(.50,.78,uNight),1.62,up);vC=a*(uSky*1.04+uSunC*.60*s)+a*uSunC*vec3(.85,1.,.25)*(.08+tr*tr*tr*.45)*s*up+(uSky*.22*uDew+uSky*.10*uRain)*up*step(.45,aQ.y);
 vC=tone(haze(vC,W));gl_Position=uView*vec4(W,1.);}`, R3_HEAD_GLSL + 'in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}'],
  mark:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;layout(location=1) in vec4 iAt;layout(location=2) in vec3 iWay;uniform mat4 uView;out vec3 vP;void main(){vP=vec3(aP,iWay.z);vec2 q=aP*iAt.zw;gl_Position=uView*vec4(iAt.x+q.x*iWay.x-q.y*iWay.y,.014,iAt.y+q.x*iWay.y+q.y*iWay.x,1.);}',
  R3_HEAD_GLSL + 'in vec3 vP;out vec4 o;void main(){float d=length(vP.xy);o=vec4(0.,.012,.008,vP.z*pow(max(0.,1.-d),1.4));}'],
  bit:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;layout(location=1) in vec4 iAt;layout(location=2) in vec4 iCol;layout(location=3) in vec4 iGo;uniform mat4 uView;uniform vec3 uR,uU;out vec3 vP;out vec4 vC;void main(){vP=vec3(aP,step(iGo.w,.5));vC=iCol;vec2 g=vec2(dot(iGo.xyz,uR),dot(iGo.xyz,uU));float l=length(g);vec2 a=l>1e-3?g/l:vec2(0.,1.),q=a*aP.y*(1.+iGo.w*l)+vec2(a.y,-a.x)*aP.x;gl_Position=uView*vec4(iAt.xyz+(uR*q.x+uU*q.y)*iAt.w,1.);}',
  R3_HEAD_GLSL + 'in vec3 vP;in vec4 vC;out vec4 o;void main(){float a=atan(vP.y,vP.x),d=length(vP.xy)*(1.+vP.z*(.15*sin(a*2.+vC.r*90.)+.07*sin(a*3.+vC.g*70.)+.04*sin(a*7.+vC.b*50.)));float k=smoothstep(1.,.62,d)*vC.a;if(k<.01)discard;o=vec4(vC.rgb*(.72+.5*(vP.y*.5+.5)),k);}'],
  beam:[R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uView;uniform vec3 uFrom,uTo,uEye;uniform vec2 uWide;out vec3 vP;out vec3 vW;void main(){float t=aP.y*.5+.5;vec3 c=mix(uFrom,uTo,t),s=normalize(cross(uTo-uFrom,c-uEye));vP=vec3(aP.x,t,0.);vW=c+s*aP.x*mix(uWide.x,uWide.y,t);gl_Position=uView*vec4(vW,1.);}',
  R3_HEAD_GLSL + 'in vec3 vP;in vec3 vW;out vec4 o;uniform sampler2D uNoise;uniform float uPower,uTime;void main(){float e=max(0.,1.-vP.x*vP.x),n=texture(uNoise,vec2(vW.x+vW.z,vW.y*1.6)*.021+vec2(uTime*.006,-uTime*.003)).r;o=vec4(vec3(.74,.87,1.)*e*e*(1.-vP.y)*(.25+1.3*n)*uPower,1.);}'],
};
const r3Switches = () => ['cloth', 'shine', 'skin', 'wet'].filter(k => LOOK3D[k]).map(k => '#define ' + k.toUpperCase() + '\n').join('');
const r3FullProgram = (gl, k, from = R3_FULL_SHADERS) => r3Program(gl, from[k].map(src => src.replace('#version 300 es\n', '#version 300 es\n' + r3Switches())));

/* ---------- what the full setting adds to the stage ---------- */
const R3_NEAR = { tufts:120, reach:5.6, near:2.8, most:64 };           // blades: tufts to a metre, how near all of them are drawn (further off two in five, each wider), how far from the lens they stand, and the most metres of them
const R3_MOST = { marks:260, bits:260 };
function r3Many(gl, corners, sizes, most) {                 // a small shape drawn many times: its corners, then what each one has of its own
  const b = r3Buffer(gl, corners, sizes.corner), stride = sizes.each.reduce((a, v) => a + v, 0);
  b.each = gl.createBuffer(); b.stride = stride; b.data = new Float32Array(most*stride); gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.each); gl.bufferData(gl.ARRAY_BUFFER, b.data.byteLength, gl.DYNAMIC_DRAW);
  let at = 0; sizes.each.forEach((n, i) => { const k = sizes.corner.length + i; gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, stride*4, at); gl.vertexAttribDivisor(k, 1); at += n*4; }); gl.bindVertexArray(null);
  return b;
}
function r3Lay(gl, b, count, n = b.n, from = 0) { if (!count) return; gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.each); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.data.subarray(from*b.stride, (from + count)*b.stride)); gl.drawArraysInstanced(gl.TRIANGLES, 0, n, count); }
function r3BladeMesh() {                                    // a metre of grass: three blades to a tuft
  const d = []; for (let i = 0; i < R3_NEAR.tufts; i++) { const x = r3Hash(i, 611), y = r3Hash(i, 612); for (let k = 0; k < 3; k++) { const a = r3Hash(i, 620 + k)*6.283, t = r3Hash(i, 630 + k), px = x + 0.035*(r3Hash(i, 640 + k) - 0.5), py = y + 0.035*(r3Hash(i, 650 + k) - 0.5); d.push(px, py, a, 0, -1, t, px, py, a, 0, 1, t, px, py, a, 1, 0, t); } }
  return new Float32Array(d);
}
function* r3FineSteps(gl, had) {                            // its shaders and textures, a piece at a time
  if (had) return had;
  const F = { P:{} };
  for (const k of R3_FULL) if (k !== 'man' || !p3Coming()) { F.P[k] = r3FullProgram(gl, k); yield; }   // the men of before only if it is to be them (r3Old, src/replay-3d.js)
  const D = yield* r3DetailSteps(); yield;
  F.noise = r3DetailTexture(gl, D.noise); F.bump = r3DetailTexture(gl, D.bump); yield;
  const square = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  F.blades = r3Many(gl, r3BladeMesh(), { corner:[4, 2], each:[2] }, R3_NEAR.most); F.marks = r3Many(gl, square, { corner:[2], each:[4, 3] }, R3_MOST.marks); F.bits = r3Many(gl, square, { corner:[2], each:[4, 4, 4] }, R3_MOST.bits);
  F.matter = new Float32Array(R3_PARTS.flatMap(k => R3_MATTER[k]));
  return F;
}

/* ---------- where things touch the ground ---------- */
const r3Joint = (m, bone, p) => { const b = m.bones, o = R3_B[bone]*12; return r3Point(m.model, [0, 1, 2].map(i => b[o+4*i]*p[0] + b[o+4*i+1]*p[1] + b[o+4*i+2]*p[2] + b[o+4*i+3])); };
/* The new people (src/people-3d.js): under each boot, heel and toe on their own, and under whatever else of a man is near the turf, from joint to joint,
   whatever he is doing. Joints as he is stood (r3Stood), so no bone is worked out again */
const R3_LIMBS = [['pelvis', 'neck', 0.13, 0.26, 0.78], ['neck', 'head', 0.10, 0.17, 0.62], ...['R', 'L'].flatMap(s => [['thigh' + s, 'calf' + s, 0.075, 0.145, 0.55], ['calf' + s, 'foot' + s, 0.055, 0.115, 0.60], ['arm' + s, 'fore' + s, 0.045, 0.105, 0.50], ['fore' + s, 'hand' + s, 0.035, 0.095, 0.55]])];   // from, to, how far his skin is from the bone, how wide the shadow, how dark
function p3Marks(put, m, J, near) {
  const at = (b, v) => r3Point(m.model, v ? p3Add(J.at[b], p3Way(J.R[b], v)) : J.at[b]), sole = m.body.ankle;
  const lay = (p, q, r, wide, dark, reach) => {              // the end that is down is where the shadow is; a limb along the turf has one as long as it is
    const a = 1 - r3Smooth((p[1] - r)/reach), b = 1 - r3Smooth((q[1] - r)/reach), most = Math.max(a, b); if (most < 0.02) return;
    const t = b/(a + b), dx = q[0] - p[0], dy = q[2] - p[2]; put(p[0] + dx*t, p[2] + dy*t, hyp(dx, dy)*0.62*Math.min(a, b)/most + wide, wide, Math.atan2(dy, dx), dark*most*near);
  };
  for (const s of ['R', 'L']) lay(at('foot' + s, [0, -0.035, 0.012 - sole]), at('toe' + s, [0, 0.045, 0]), 0.012, 0.115, 0.92, 0.11);
  for (const [a, b, r, wide, dark] of R3_LIMBS) lay(at(a), at(b), r, wide, dark, 0.22);
}
function r3Marks(out, men, scene, eye) {                    // each: x, y, its half length and half width, which way it lies, how dark. Answers how many
  let n = 0; const put = (x, y, a, b, yaw, k) => { if (n < R3_MOST.marks && k > 0.01) { out.set([x, y, a, b, Math.cos(yaw), Math.sin(yaw), k], 7*n); n++; } };
  for (const m of men) {
    const near = m.near ?? 1, close = LOOK3D.contact && hyp(m.x - eye[0], m.y - eye[2]) < 17;
    if (!close) { put(m.x, m.y, 0.62 + 0.55*m.down, 0.52, m.yaw, 0.44*near); continue; }
    const J = m.body.pp && r3Stood.get(m);
    if (J) {                                                // the sky he keeps off the turf, under his trunk whichever way that lies
      const p = r3Point(m.model, J.at.pelvis), q = r3Point(m.model, J.at.neck), dx = q[0] - p[0], dy = q[2] - p[2], flat = hyp(dx, dy)/(0.57*m.sc); put(p[0] + dx*0.4, p[2] + dy*0.4, 0.58 + 0.34*Math.min(1, flat), 0.50, flat > 0.1 ? Math.atan2(dy, dx) : m.yaw, 0.42*near); p3Marks(put, m, J, near); continue;
    }
    put(m.x, m.y, 0.60 + 0.30*m.down, 0.50, m.yaw, 0.32*near);
    const touch = (bone, p, a, b, k) => { const q = r3Joint(m, bone, p), low = 1 - r3Smooth((q[1] - 0.04)/0.30); put(q[0], q[2], a, b, m.yaw, k*low*near); };
    for (const s of [-1, 1]) { const S = s < 0 ? 'L' : 'R', x = s*m.body.hx; touch('foot' + S, [x, 0.05, 0.04], 0.21, 0.115, 0.80); if (m.down > 0.1) { touch('shin' + S, [x, 0, m.body.knee - 0.05], 0.24, 0.17, 0.62); touch('fore' + S, [s*m.body.sx, 0, 0.95], 0.20, 0.14, 0.55); } }
    if (m.down > 0.1) { touch('pelvis', [0, 0, 0.92], 0.36, 0.33, 0.75); touch('chest', [0, 0, 1.26], 0.38, 0.36, 0.75); touch('head', [0, 0, 1.64], 0.23, 0.22, 0.65); }
  }
  if (scene.held < 0.5 || scene.ball[1] < 0.35) put(scene.ball[0], scene.ball[2], scene.ball[1] < 0.35 ? 0.21 : 0.3, scene.ball[1] < 0.35 ? 0.16 : 0.24, 0, scene.ball[1] < 0.35 ? 0.72*(1 - r3Smooth((scene.ball[1] - 0.1)/0.25)) : 0.5*clamp(1 - scene.ball[1]/7, 0.15, 1));
  return n;
}

/* ---------- turf, mud and water in the air ----------
   Worked out from the moment alone. A boot throws some as it leaves the ground, and when that was is in the stride; a fall, a dive or a bounce is a
   landing: { x, y, age (seconds since), power, dx, dy (the way it was going) }, from the scene */
function r3Bits(out, men, scene, weather, sky, eye) {       // each: x, height, y, size, colour and how solid, the way it goes and how far that draws it out. Answers how many
  let n = 0; if (RM || !LOOK3D.spray) return 0;
  const wet = weather === 'rain', light = [0, 1, 2].map(i => sky.sky[i] + sky.sun[i]*0.55), show = c => c.map((v, i) => Math.min(1, (v*light[i])**0.4545)), green = show([0.055, 0.115, 0.025]), dark = show([0.070, 0.046, 0.024]), water = show([0.62, 0.70, 0.74]);
  const put = (x, y, h, r, col, a, vx, vy, vh, long) => { if (n < R3_MOST.bits && h > 0 && a > 0.02) { out.set([x, h, y, r, ...col, a, vx, vh, vy, long], 12*n); n++; } };
  const throwUp = (x, y, dx, dy, age, power, count, key, spread, life, wide = 0) => {   // wide: how far round the place it comes up from
    if (!(age >= 0) || age > life) return;
    for (let i = 0; i < count; i++) {
      const R = k => r3Hash(i*13 + k*71 + 5, Math.round(key*7) + k*29), drop = i%(wet ? 5 : 9) > (wet ? 1 : 7), a = R(1)*6.283, out0 = spread*(0.25 + 0.75*R(2)), up = power*(0.45 + 0.75*R(3)), vx = dx*(0.35 + 0.5*R(4)) + Math.cos(a)*out0, vy = dy*(0.35 + 0.5*R(4)) + Math.sin(a)*out0, x0 = x + Math.cos(a)*wide*(0.4 + 0.6*R(8)), y0 = y + Math.sin(a)*wide*(0.4 + 0.6*R(8)), h = 0.03 + up*age - 4.9*age*age, vh = up - 9.8*age;
      const fade = 1 - r3Smooth((age/life - 0.65)/0.35);
      if (drop) put(x0 + vx*age, y0 + vy*age, h, 0.003 + 0.005*R(5)*R(6), water, 0.55*fade, vx, vy, vh, 0.75);
      else put(x0 + vx*age, y0 + vy*age, h, 0.006 + 0.017*R(5)*R(6), R(7) < (wet ? 0.30 : 0.55) ? green : dark, 0.96*fade, vx, vy, vh, 0.10);
    }
  };
  for (const m of men) {
    const g = m.step; if (!g || m.speed < 3 || m.down > 0.3 || (m.near ?? 1) < 0.5 || hyp(m.x - eye[0], m.y - eye[2]) > 13) continue;
    const turn = m.speed/(m.sc*g.length), c = Math.cos(m.yaw), s = Math.sin(m.yaw);
    for (const x of [1, -1]) {
      const at = g.phase + (x > 0 ? 0 : 0.5) - g.f, foot = Math.floor(at), age = (at - foot)/turn, pp = m.body.pp, back = m.speed*age + (pp ? (g.a + g.back - 0.15)*m.sc : g.a*0.9), side = x*(pp ? m.body.hx*0.68*m.sc : 0.10);   // where his toes left it
      throwUp(m.x - c*back - s*side, m.y - s*back + c*side, c*m.speed*0.30, s*m.speed*0.30, age, 1.2 + m.speed*0.17, wet ? 9 : 5, foot*3 + x + m.track.i*41, 0.55, 0.46);
    }
  }
  for (const [i, e] of (scene.lands || []).entries()) throwUp(e.x, e.y, (e.dx || 0)*0.5, (e.dy || 0)*0.5, e.age, 1.7 + 1.7*e.power, Math.round((wet ? 80 : 46)*e.power), 900 + i*37 + Math.round(e.x*3), 0.7 + 0.9*e.power, 0.62, e.power < 0.5 ? 0.08 : 0.55);
  return n;
}
/* The landings of a clip, once: each fall, the dive for the line, and each bounce of the ball */
function r3Landings(shot, s) {
  const F = shot.frames, out = [];
  for (const T of s.tracks) for (const { s:k } of T.downs) if (k > 0) { const j = Math.min(s.n, k); out.push({ at:F[j].t + (k >= s.n ? 0.30 : 0.14), who:T, k:j + 2, power:0.6 }); }
  if (s.scorer >= 0) out.push({ at:s.end + 0.16, who:s.tracks[s.scorer], k:s.n, dive:true, power:0.9 });
  for (let k = 1; k < s.n; k++) if (s.held[k] < 0 && F[k].z < 0.45 && F[k].z <= F[k-1].z && F[k].z < F[k+1].z) out.push({ at:F[k].t, x:F[k].x, y:F[k].y, power:0.35, dx:(F[k+1].x - F[k-1].x)*DAY_FILM.hz/4, dy:(F[k+1].y - F[k-1].y)*DAY_FILM.hz/4 });
  return out;
}
function r3LandsAt(shot, s, now) {
  const t = now.t + now.after;
  return (s.lands ||= r3Landings(shot, s)).filter(e => t >= e.at && t < e.at + 0.62).map(e => {
    if (!e.who) return { ...e, age:t - e.at };
    const after = Math.max(0, e.at - s.end), [x, y] = r3Where(e.who, Math.min(s.n, after ? s.n : e.k), after, !!e.dive), k = Math.min(s.n, e.k);
    const vx = e.who.vx[k], vy = e.who.vy[k], v = e.dive ? 0.95/Math.max(1, hyp(vx, vy)) : 0;   // he comes down on his chest, ahead of his feet
    return { x:x + vx*v, y:y + vy*v, age:t - e.at, power:e.power, dx:vx, dy:vy };
  });
}

/* ---------- the light in the air, and which lamps the wet ground shows ---------- */
function r3LampsFor(lights, look, eye) {                    // the three most in front of the lens
  const far = l => { const d = [l[0] - eye[0], l[1] - eye[1], l[2] - eye[2]], k = hyp(d[0], d[1], d[2]); return r3Dot(d, look.f)/k; };
  const L = lights.map(l => [far(l), l]).sort((a, b) => b[0] - a[0]), out = new Float32Array(12), step = Math.max(1, Math.floor(Math.min(L.length, 12)/3));
  for (let i = 0; i < 3; i++) { const l = L[i*step]; if (l) out.set([l[1][0], l[1][1], l[1][2], r3Smooth((l[0] - 0.1)/0.4)], 4*i); }
  return out;
}
function r3Patches(cam, look, list) {                         // the metres of pitch near the lens and in its sight, far ones first: how many, and how many of them are far
  let n = 0, far = 0; const [ex, ey, ez] = cam.eye, R = Math.min(R3_NEAR.reach, 3.2*R3_NEAR.reach/Math.max(1, ey)), wide = Math.tan(cam.fov/2)*V.W/V.H, fl = hyp(look.f[0], look.f[2]) || 1, f = [look.f[0]/fl, look.f[2]/fl], found = [];
  if (ey > 4.5) return [0, 0];
  for (let x = Math.floor(ex - R); x <= ex + R; x++) for (let z = Math.floor(ez - R); z <= ez + R; z++) {
    const dx = x + 0.5 - ex, dz = z + 0.5 - ez, ahead = dx*f[0] + dz*f[1], side = Math.abs(dz*f[0] - dx*f[1]), d = hyp(dx, dz);
    if (d > R + 0.7 || ahead < -0.7 || side > Math.max(0, ahead)*wide + 0.75*hyp(1, wide)) continue;
    found.push([d, x, z]);
  }
  found.sort((a, b) => b[0] - a[0]);                        // far ones first: the blades are laid one over the next
  for (const [d, x, z] of found.slice(-R3_NEAR.most)) { list[2*n] = x; list[2*n+1] = z; n++; if (d > R3_NEAR.near) far = n; }
  return [n, far];
}
