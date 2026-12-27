/* The new people as 1.31 drew them (27 Dec 2026): the shaders written out, and the hand that drew one. Run inside the game's closure by tools/look-people.mjs, which holds the
   cheap setting to it, pixel for pixel. Not to be edited: if the cheap people are ever meant to look different, say so in the README and freeze them again */
const OLD = { gl:null, P:{}, lit:{}, shaders:{
  man:[`#version 300 es
precision highp float;
precision highp sampler2DShadow;

layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aT;layout(location=3) in vec2 aU;layout(location=4) in vec4 aI;layout(location=5) in vec4 aB;layout(location=6) in vec4 aW;layout(location=7) in vec2 aQ;
uniform vec4 uBones[96];uniform mat4 uModel,uView;uniform float uCap;
void bend(out vec4 W,out mat3 M){vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);for(int i=0;i<4;i++){int b=int(aB[i]+.5)*3;x+=uBones[b]*aW[i];y+=uBones[b+1]*aW[i];z+=uBones[b+2]*aW[i];}
 vec4 p=vec4(aP/16000.,1.);
 if(aI.x>3.5&&aI.x<4.5)p.xyz-=aN*.02*smoothstep(.90,.95,aQ.y/8192.);   // a sock goes in inside its boot
 if(uCap>.5&&aI.x<.5)p.xyz-=aN*.02*smoothstep(1.73,1.76,p.z);          // and the head inside its cap
 if(aI.x>.5&&aI.x<1.5){int t=(p.x>0.?15:28)*3;float f=dot(vec3(uBones[0].z,uBones[1].z,uBones[2].z),vec3(uBones[t].z,uBones[t+1].z,uBones[t+2].z));p.z+=.08*(1.-clamp(f,0.,1.))*smoothstep(1.06,.95,p.z)*smoothstep(-.02,.06,p.y);}   // the front of a shirt rides up in a bend, and does not come out between the legs
 W=uModel*vec4(dot(x,p),dot(y,p),dot(z,p),1.);M=mat3(uModel)*transpose(mat3(x.xyz,y.xyz,z.xyz));}
uniform vec3 uEye;out vec3 vW,vR,vT,vN,vA,vB,vC;out vec4 vI;out vec2 vU,vQ;
void main(){vec4 W;mat3 M;bend(W,M);vW=W.xyz;vR=aP/16000.;vT=aT;vN=aN;vU=aU;vI=aI;vQ=aQ/8192.;vA=M[0];vB=M[1];vC=M[2];gl_Position=uView*W;
 float under=aI.x<.5?(vR.z>.5&&vR.z<1.&&abs(vR.x)<.29?.03:.008):aI.x>2.5&&aI.x<3.5?.018:0.;vec4 f=uView*vec4(W.xyz+normalize(W.xyz-uEye)*under,1.);gl_Position.z=f.z/f.w*gl_Position.w;}`,
`#version 300 es
precision highp float;
precision highp sampler2DShadow;

float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
uniform vec3 uEye,uSun,uSunC,uSky,uBounce,uFogC;uniform float uFog,uShade;uniform mat4 uSunM;uniform sampler2DShadow uShadow;
float lit(vec3 w,vec3 n){vec4 p=uSunM*vec4(w+n*.025,1.);vec3 q=p.xyz*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995||q.z>1.)return 1.;
 q.z-=.0009;float s=0.;const float e=.00085;s+=texture(uShadow,q+vec3(-e,-e*.4,0));s+=texture(uShadow,q+vec3(e*.4,-e,0));s+=texture(uShadow,q+vec3(e,e*.4,0));s+=texture(uShadow,q+vec3(-e*.4,e,0));s*=.25;
 vec2 b=smoothstep(vec2(0.),vec2(.08),q.xy)*smoothstep(vec2(0.),vec2(.08),1.-q.xy);return mix(1.,s,b.x*b.y);}
vec3 tone(vec3 c){c=c*1.28/(1.+.28*c);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 haze(vec3 c,vec3 w){float d=length(w-uEye);return mix(c,uFogC,(1.-exp(-d*uFog)));}
in vec3 vW,vR,vT,vN,vA,vB,vC;in vec4 vI;in vec2 vU,vQ;out vec4 o;
uniform sampler2D uKit,uNum,uNrm,uAlb;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed,uShaved;uniform vec3 uCol[12],uIris;
vec3 fold(vec3 t,vec3 v,float part){float k=part>.5&&part<3.5?.9:.22;return normalize(t+(t-v)*k+vT);}
void main(){
 float part=floor(vI.x+.5),ao=vI.y/255.;vec3 V=normalize(uEye-vW),nr=part>5.5?normalize(vN):fold(texture(uNrm,vU).xyz*2.-1.,normalize(vN),part),n=normalize(mat3(vA,vB,vC)*nr),base,trim=uCol[2];
 float gl=14.,sp=.02,soft=0.;
 if(part<.5){vec3 t=texture(uAlb,vU).rgb;base=uCol[5]*.80*pow(max(t/.6,0.),vec3(1.6));sp=.10;gl=22.;soft=1.;
  float scalp=smoothstep(1.660,1.690,vR.z-.30*max(0.,vR.y-.02)+.10*smoothstep(.0,-.08,vR.y)-.02+.055*smoothstep(.02,-.05,vR.y))*step(1.5,vR.z);
  base=mix(base,uCol[6],scalp*(uShaved>.5?.8*(n3(vR*900.)*.5+.5):.97));}
 else if(part<1.5){base=texture(uKit,vec2((clamp(vQ.x+.5,0.,1.)*.98+.01+uTeam)*.5,(1.5-vQ.y)/.6)).rgb;
  vec2 q=vec2(vQ.x+.15,1.385-vQ.y)/.30;if(vR.y<0.&&vI.z<60.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25);base=mix(base,t.rgb,t.a);}
  base=mix(base,trim,smoothstep(.548,.554,vI.z/255.));}
 else if(part<2.5)base=trim;
 else if(part<3.5)base=uCol[3];
 else if(part<4.5){base=mix(uCol[4],trim,smoothstep(.238,.232,vQ.y));base*=.93+.07*sin(atan(vR.y-.02,abs(vR.x)-.17)*46.);}
 else if(part<5.5){base=mix(uCol[7]*.35+.02,uCol[7],smoothstep(.014,.018,vQ.y));sp=.22;gl=38.;}
 else{vec2 e=(vU-.5)*2.;float r=length(e);base=vec3(.40,.36,.33);if(vU.x>0.){base=mix(base,uIris*.55,smoothstep(.70,.62,r));base=mix(base,vec3(.012),smoothstep(.36,.28,r));}base*=mix(1.,.45,smoothstep(.05,.45,e.y));sp=.7;gl=160.;}
 bool cloth=part>.5&&part<4.5;
 if(cloth){vec2 w=vU*900.;float k=1.-smoothstep(.15,.6,max(fwidth(w.x),fwidth(w.y)));base*=1.-.10*k*(.5+.5*sin(w.x*3.14)*sin(w.y*3.14));}
 float m=0.;
 if(uMud>0.&&part<5.5){float a=n3(vR*8.+uSeed*3.)*.62+n3(vR*21.+uSeed)*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.5));m=smoothstep(.86-.52*uMud,1.02-.42*uMud,a+.22*low+.16*knee)*min(1.,.5+uMud);base=mix(base,vec3(.105,.066,.034),m*.86);}
 base*=1.-.26*uWet*float(cloth);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.90+.10)*mix(.30,1.,s)*step(-.12,nl);d*=mix(s,1.,.12);
 float open=mix(.35,1.,ao)*mix(.70,1.,smoothstep(0.,.55,vW.y));
 vec3 c=base*(mix(uBounce,uSky,n.y*.5+.5)*open+uSunC*d*mix(.75,1.,ao));
 c+=soft*base*vec3(.34,.10,.05)*uSunC*smoothstep(-.25,.15,nl)*smoothstep(.45,.0,nl)*.45*mix(.4,1.,s);
 sp+=uWet*.10;c+=uSunC*pow(max(dot(n,normalize(uSun+V)),0.),gl)*sp*s*(1.-m*.6)*ao;
 float r=pow(1.-max(dot(n,V),0.),4.);c+=(uSky*.55+uSunC*.25)*r*uRim*(.35+.65*max(0.,n.y*.6+.4))*mix(vec3(1.),base,.45)*ao*(cloth?.8:.5);
 o=vec4(tone(haze(c,vW)),uNear);}`],
  hair:[`#version 300 es
precision highp float;
precision highp sampler2DShadow;
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;uniform vec4 uHead[3],uBack[3],uFit[3];uniform mat4 uModel,uView;out vec3 vW,vN;out vec2 vU;
void main(){vec4 p=vec4(aP/16000.+aN*.004,1.);p=vec4(dot(uFit[0],p),dot(uFit[1],p),dot(uFit[2],p),1.);float w=smoothstep(1.56,1.42,p.z);p.y-=.015*w;vec4 W=uModel*vec4(mix(vec3(dot(uHead[0],p),dot(uHead[1],p),dot(uHead[2],p)),vec3(dot(uBack[0],p),dot(uBack[1],p),dot(uBack[2],p)),w),1.);vW=W.xyz;vN=mat3(uModel)*vec3(dot(uHead[0].xyz,aN),dot(uHead[1].xyz,aN),dot(uHead[2].xyz,aN));vU=aU;gl_Position=uView*W;}`,
`#version 300 es
precision highp float;
precision highp sampler2DShadow;

uniform vec3 uEye,uSun,uSunC,uSky,uBounce,uFogC;uniform float uFog,uShade;uniform mat4 uSunM;uniform sampler2DShadow uShadow;
float lit(vec3 w,vec3 n){vec4 p=uSunM*vec4(w+n*.025,1.);vec3 q=p.xyz*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995||q.z>1.)return 1.;
 q.z-=.0009;float s=0.;const float e=.00085;s+=texture(uShadow,q+vec3(-e,-e*.4,0));s+=texture(uShadow,q+vec3(e*.4,-e,0));s+=texture(uShadow,q+vec3(e,e*.4,0));s+=texture(uShadow,q+vec3(-e*.4,e,0));s*=.25;
 vec2 b=smoothstep(vec2(0.),vec2(.08),q.xy)*smoothstep(vec2(0.),vec2(.08),1.-q.xy);return mix(1.,s,b.x*b.y);}
vec3 tone(vec3 c){c=c*1.28/(1.+.28*c);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 haze(vec3 c,vec3 w){float d=length(w-uEye);return mix(c,uFogC,(1.-exp(-d*uFog)));}in vec3 vW,vN;in vec2 vU;out vec4 o;uniform sampler2D uPic;uniform vec3 uHair;uniform float uNear,uRim;
void main(){vec2 t=texture(uPic,vU).rg;float a=clamp((t.g-.42)/max(fwidth(t.g),.08)+.5,0.,1.);if(a<(uNear<1.?.5:.08))discard;vec3 n=normalize(vN),V=normalize(uEye-vW);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.7+.3)*mix(.25,1.,s),g=t.r/.43;vec3 c=uHair*pow(g,1.6)*(mix(uBounce,uSky,n.y*.5+.5)*.8+uSunC*d);
 c+=uSunC*(.035+.10*uHair)*pow(max(dot(n,normalize(uSun+V)),0.),16.)*g*s;c+=uSky*.10*pow(1.-max(dot(n,V),0.),3.)*uRim*g;o=vec4(tone(haze(c,vW)),uNear<1.?uNear:a);}`],
  shade:[`#version 300 es
precision highp float;
precision highp sampler2DShadow;

layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aT;layout(location=3) in vec2 aU;layout(location=4) in vec4 aI;layout(location=5) in vec4 aB;layout(location=6) in vec4 aW;layout(location=7) in vec2 aQ;
uniform vec4 uBones[96];uniform mat4 uModel,uView;uniform float uCap;
void bend(out vec4 W,out mat3 M){vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);for(int i=0;i<4;i++){int b=int(aB[i]+.5)*3;x+=uBones[b]*aW[i];y+=uBones[b+1]*aW[i];z+=uBones[b+2]*aW[i];}
 vec4 p=vec4(aP/16000.,1.);
 if(aI.x>3.5&&aI.x<4.5)p.xyz-=aN*.02*smoothstep(.90,.95,aQ.y/8192.);   // a sock goes in inside its boot
 if(uCap>.5&&aI.x<.5)p.xyz-=aN*.02*smoothstep(1.73,1.76,p.z);          // and the head inside its cap
 if(aI.x>.5&&aI.x<1.5){int t=(p.x>0.?15:28)*3;float f=dot(vec3(uBones[0].z,uBones[1].z,uBones[2].z),vec3(uBones[t].z,uBones[t+1].z,uBones[t+2].z));p.z+=.08*(1.-clamp(f,0.,1.))*smoothstep(1.06,.95,p.z)*smoothstep(-.02,.06,p.y);}   // the front of a shirt rides up in a bend, and does not come out between the legs
 W=uModel*vec4(dot(x,p),dot(y,p),dot(z,p),1.);M=mat3(uModel)*transpose(mat3(x.xyz,y.xyz,z.xyz));}void main(){vec4 W;mat3 M;bend(W,M);gl_Position=uView*W;}`,
`#version 300 es
precision highp float;
precision highp sampler2DShadow;
out vec4 o;void main(){o=vec4(1.);}`],
} };
OLD.man = function (gl, m, view, light, frame, k, wear) {
  if (OLD.gl !== gl) Object.assign(OLD, { gl, lit:{}, P:Object.fromEntries(Object.entries(OLD.shaders).map(([k, v]) => [k, r3Program(gl, v)])) });
  const G = { ...P3.gl, P:OLD.P, lit:OLD.lit }, pr = G.P[light ? 'man' : 'shade'], set = (p, n, kind, ...v) => { const at = p.at[n]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  gl.useProgram(pr.p);
  if (G.lit[light ? 'man' : 'shade'] !== frame) {
    G.lit[light ? 'man' : 'shade'] = frame; set(pr, 'uView', 'uniformMatrix4fv', false, view);
    if (light) { light(pr); set(pr, 'uRim', 'uniform1f', wear.rim); set(pr, 'uKit', 'uniform1i', 3); set(pr, 'uNum', 'uniform1i', 4); set(pr, 'uNrm', 'uniform1i', 5); set(pr, 'uAlb', 'uniform1i', 6); bind(5, G.tex.normal); bind(6, G.tex.skin); }
  }
  set(pr, 'uModel', 'uniformMatrix4fv', false, m.model); set(pr, 'uBones', 'uniform4fv', m.bones);
  if (light) {
    set(pr, 'uCol', 'uniform3fv', k.cols); set(pr, 'uIris', 'uniform3fv', r3Hex(P3_IRIS[k.dark ? 2 : m.track.i%4])); set(pr, 'uTeam', 'uniform1f', m.track.p.team); set(pr, 'uCell', 'uniform2fv', k.cell); set(pr, 'uSeed', 'uniform1f', k.seed%100);
    set(pr, 'uNear', 'uniform1f', m.near ?? 1); set(pr, 'uMud', 'uniform1f', wear.mud); set(pr, 'uWet', 'uniform1f', wear.wet); set(pr, 'uShaved', 'uniform1f', k.hair === 'shaved' ? 1 : 0); set(pr, 'uCap', 'uniform1f', k.hair === 'cap' ? 1 : 0);
  }
  gl.bindVertexArray(G.vao[m.body.name]); gl.drawElements(gl.TRIANGLES, P3.H.triangles*3, gl.UNSIGNED_SHORT, 0);
  const on = light ? P3_WEAR[k.hair] || P3_WEAR.short : []; if (!on.length) return;
  const h = G.P.hair, whole = (m.near ?? 1) >= 1; gl.useProgram(h.p);
  if (G.lit.hair !== frame) { G.lit.hair = frame; light(h); set(h, 'uView', 'uniformMatrix4fv', false, view); set(h, 'uRim', 'uniform1f', wear.rim); set(h, 'uPic', 'uniform1i', 7); }
  set(h, 'uModel', 'uniformMatrix4fv', false, m.model); set(h, 'uHead', 'uniform4fv', m.bones.subarray(P3_B.head*12, P3_B.head*12 + 12)); set(h, 'uBack', 'uniform4fv', m.bones.subarray(P3_B.spine3*12, P3_B.spine3*12 + 12)); set(h, 'uFit', 'uniform4fv', P3.H.builds[m.body.name].hair); set(h, 'uNear', 'uniform1f', m.near ?? 1);
  if (whole) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  for (const name of on) { const w = G.hair[name], c = R3_PARTS.indexOf(name === 'cap' || name === 'band' ? 'cap' : 'hair')*3; set(h, 'uHair', 'uniform3fv', k.cols.subarray(c, c + 3)); bind(7, w.t); gl.bindVertexArray(w.v); gl.drawElements(gl.TRIANGLES, w.n, gl.UNSIGNED_SHORT, 0); }
  if (whole) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
};
