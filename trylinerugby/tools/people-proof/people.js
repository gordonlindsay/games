/* The proof's people, inside the game's own closure: the file build.py makes, a skeleton of 32 bones, and one shader more. The ground, the light,
   the shadow and the camera are r3PaintFrame's own. Body space is the game's: x to his right, y ahead, z up, metres for a man 1.8 m tall. */
const PP = { data:null, gl:null };
const PP_BONES = ['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head', ...['R', 'L'].flatMap(s => ['clav', 'arm', 'fore', 'twist', 'hand', 'finga', 'fingb', 'thua', 'thub', 'thigh', 'calf', 'foot', 'toe'].map(b => b + s))];
const PP_B = Object.fromEntries(PP_BONES.map((b, i) => [b, i]));
PP.load = async (base = 'tools/people-proof/out/') => {
  const t0 = performance.now(), get = f => fetch(base + f), buf = await (await get('people.bin')).arrayBuffer(), n = new DataView(buf).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), at = 8 + n;
  const T = { u16:Uint16Array, i16:Int16Array, u8:Uint8Array, i8:Int8Array }, A = {};
  for (const [k, [o, len, ty]] of Object.entries(H.arrays)) A[k] = new T[ty](buf, at + o, len);
  const pic = async f => createImageBitmap(await (await get(f)).blob(), { premultiplyAlpha:'none', colorSpaceConversion:'none' });
  const pics = { normal:await pic('normal.webp'), skin:await pic('skin.webp') }; for (const k in H.hair) pics['hair-' + k] = await pic(`hair-${k}.webp`);
  // how far down the sleeve each corner is, for the cuff
  const J = H.builds['medium.m'].joints, P = A['pos.medium.m'], cuff = new Uint8Array(H.corners*4);
  for (let i = 0; i < H.corners; i++) {
    const p = [P[3*i]/16000, P[3*i+1]/16000, P[3*i+2]/16000]; cuff[4*i] = A.part[i]; cuff[4*i+1] = A.ao[i];
    if (A.part[i] === 1 && Math.abs(p[0]) > 0.2) { const [a, b] = J[p[0] > 0 ? 'armR' : 'armL'], d = [0, 1, 2].map(k => b[k] - a[k]), t = r3Dot(d, [0, 1, 2].map(k => p[k] - a[k]))/r3Dot(d, d); cuff[4*i+2] = clamp(t*255, 0, 255); }
  }
  PP.data = { H, A, pics, info:cuff, ms:performance.now() - t0 }; PP.gl = null;
  return { ms:PP.data.ms, corners:H.corners, triangles:H.triangles, bytes:buf.byteLength };
};

/* ---------- drawing ---------- */
const PP_BEND = `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aT;layout(location=3) in vec2 aU;layout(location=4) in vec4 aI;layout(location=5) in vec4 aB;layout(location=6) in vec4 aW;layout(location=7) in vec2 aQ;
uniform vec4 uBones[${PP_BONES.length*3}];uniform mat4 uModel,uView;
void bend(out vec4 W,out mat3 M){vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);for(int i=0;i<4;i++){int b=int(aB[i]+.5)*3;x+=uBones[b]*aW[i];y+=uBones[b+1]*aW[i];z+=uBones[b+2]*aW[i];}
 vec4 p=vec4(aP/16000.,1.);W=uModel*vec4(dot(x,p),dot(y,p),dot(z,p),1.);M=mat3(uModel)*transpose(mat3(x.xyz,y.xyz,z.xyz));}`;
const PP_SHADERS = {
  man:[R3_HEAD_GLSL + PP_BEND + `
uniform vec3 uFrom;out vec3 vW,vR,vT,vN;out vec4 vI;out vec2 vU,vQ;out vec3 vA,vB,vC;
void main(){vec4 W;mat3 M;bend(W,M);vW=W.xyz;vR=aP/16000.;vT=aT;vN=aN;vU=aU;vI=aI;vQ=aQ/8192.;vA=M[0];vB=M[1];vC=M[2];gl_Position=uView*W;float under=aI.x<.5?(aP.z>8000.&&aP.z<16000.&&abs(aP.x)<4600.?.034:.010):aI.x>2.5&&aI.x<3.5?.018:0.;vec4 far=uView*vec4(W.xyz+normalize(W.xyz-uFrom)*under,1.);gl_Position.z=far.z/far.w*gl_Position.w;}`,
  R3_HEAD_GLSL + R3_NOISE + R3_LIGHT + `
in vec3 vW,vR,vT,vN;in vec4 vI;in vec2 vU,vQ;in vec3 vA,vB,vC;out vec4 o;
uniform sampler2D uKit,uNum,uNrm,uAlb;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed,uShaved;uniform vec3 uSkin,uHair,uTrim,uShorts,uSocks,uBoots,uIris;
vec3 fold(vec3 t,vec3 v,float part){float k=part>.5&&part<3.5?.9:part>3.5?.2:.25;return normalize(t+(t-v)*k+vT);}
void main(){
 float part=floor(vI.x+.5),ao=vI.y/255.;vec3 V=normalize(uEye-vW),nr=part>5.5?normalize(vN):fold(texture(uNrm,vU).xyz*2.-1.,normalize(vN),part),n=normalize(mat3(vA,vB,vC)*nr),base=vec3(.5);
 float gl=14.,sp=.02,soft=0.;
 if(part<.5){vec3 t=texture(uAlb,vU).rgb;base=uSkin*.80*pow(max(t/.6,0.),vec3(1.6));sp=.10;gl=22.;soft=1.;
  float scalp=smoothstep(1.660,1.690,vR.z-.30*max(0.,vR.y-.02)+.10*smoothstep(.0,-.08,vR.y)-.02+.055*smoothstep(.02,-.05,vR.y))*step(1.5,vR.z);
  float grain=n3(vR*900.)*.5+.5;base=mix(base,uHair,uShaved*scalp*mix(.80*grain,1.,step(1.5,uShaved)*.0+step(uShaved,.99)));}
 else if(part<1.5){vec2 g=vec2(vQ.x+.5,(1.5-vQ.y)/.6);base=texture(uKit,vec2((clamp(g.x,0.,1.)*.98+.01+uTeam)*.5,g.y)).rgb;
  vec2 q=vec2(vQ.x+.15,1.385-vQ.y)/.30;if(vR.y<0.&&vI.z<60.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25);base=mix(base,t.rgb,t.a);}
  base=mix(base,uTrim,smoothstep(.548,.554,vI.z/255.));}
 else if(part<2.5)base=uTrim;
 else if(part<3.5)base=uShorts;
 else if(part<4.5){base=mix(uSocks,uTrim,smoothstep(.238,.232,vQ.y));base*=.93+.07*sin(atan(vR.y-.02,abs(vR.x)-.17)*46.);}
 else if(part<5.5){float z=vQ.y;base=mix(uBoots*.35+.02,uBoots,smoothstep(.014,.018,z));sp=.22;gl=38.;}
 else{vec2 e=(vU-.5)*2.;float r=length(e);base=vec3(.40,.36,.33);if(vU.x>0.){base=mix(base,uIris*.55,smoothstep(.70,.62,r));base=mix(base,vec3(.012),smoothstep(.36,.28,r));}base*=mix(1.,.45,smoothstep(.05,.45,e.y));sp=.7;gl=160.;}
 bool cloth=part>.5&&part<4.5;
 if(cloth){vec2 w=vU*vec2(900.);float k=1.-smoothstep(.15,.6,max(fwidth(w.x),fwidth(w.y)));base*=1.-.10*k*(.5+.5*sin(w.x*3.14)*sin(w.y*3.14));}
 float m=0.;
 if(uMud>0.&&part<5.5){float a=n3(vR*8.+uSeed*3.)*.62+n3(vR*21.+uSeed)*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.5));m=smoothstep(.86-.52*uMud,1.02-.42*uMud,a+.22*low+.16*knee)*min(1.,.5+uMud);base=mix(base,vec3(.105,.066,.034),m*.86);}
 base*=1.-.26*uWet*float(cloth);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.90+.10)*mix(.30,1.,s)*step(-.12,nl);d*=mix(s,1.,.12);
 float open=mix(.35,1.,ao)*mix(.70,1.,smoothstep(0.,.55,vW.y));
 vec3 c=base*(mix(uBounce,uSky,n.y*.5+.5)*open+uSunC*d*mix(.75,1.,ao));
 c+=soft*base*vec3(.34,.10,.05)*uSunC*smoothstep(-.25,.15,nl)*smoothstep(.45,.0,nl)*.45*mix(.4,1.,s);
 vec3 Hh=normalize(uSun+V);sp+=uWet*.10;c+=uSunC*pow(max(dot(n,Hh),0.),gl)*sp*s*(1.-m*.6)*ao;
 float r=pow(1.-max(dot(n,V),0.),4.);c+=(uSky*.55+uSunC*.25)*r*uRim*(.35+.65*max(0.,n.y*.6+.4))*mix(vec3(1.),base,.45)*ao*(cloth?.8:.5);
 o=vec4(tone(haze(c,vW)),uNear);}`],
  hair:[R3_HEAD_GLSL + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;uniform vec4 uBones[${PP_BONES.length*3}];uniform mat4 uModel,uView;uniform vec4 uFit[3];out vec3 vW,vN;out vec2 vU;
void main(){int b=${PP_B.head*3};vec4 p=vec4(aP/16000.+aN*.004,1.);p=vec4(dot(uFit[0],p),dot(uFit[1],p),dot(uFit[2],p),1.);vec4 W=uModel*vec4(dot(uBones[b],p),dot(uBones[b+1],p),dot(uBones[b+2],p),1.);vW=W.xyz;vN=mat3(uModel)*vec3(dot(uBones[b].xyz,aN),dot(uBones[b+1].xyz,aN),dot(uBones[b+2].xyz,aN));vU=aU;gl_Position=uView*W;}`,
  R3_HEAD_GLSL + R3_LIGHT + `in vec3 vW,vN;in vec2 vU;out vec4 o;uniform sampler2D uPic;uniform vec3 uHair;uniform float uNear,uRim;
void main(){vec2 t=texture(uPic,vU).rg;float a=clamp((t.g-.42)/max(fwidth(t.g),.08)+.5,0.,1.);if(a<.08)discard;vec3 n=normalize(vN),V=normalize(uEye-vW);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.7+.3)*mix(.25,1.,s);float g=t.r/.43;vec3 base=uHair*pow(g,1.6);vec3 c=base*(mix(uBounce,uSky,n.y*.5+.5)*.8+uSunC*d);
 vec3 h=normalize(uSun+V);c+=uSunC*(.035+.10*uHair)*pow(max(dot(n,h),0.),16.)*g*s;c+=uSky*.10*pow(1.-max(dot(n,V),0.),3.)*uRim*g;o=vec4(tone(haze(c,vW)),a*uNear);}`],
  shade:[R3_HEAD_GLSL + PP_BEND + 'void main(){vec4 W;mat3 M;bend(W,M);gl_Position=uView*W;}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(1.);}'],
};
PP.open = gl => {
  const { H, A, pics, info } = PP.data, G = PP.gl = { gl, P:{}, vao:{}, hair:{}, tex:{} };
  for (const [k, v] of Object.entries(PP_SHADERS)) G.P[k] = r3Program(gl, v);
  const buffer = (kind, d) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, d, gl.STATIC_DRAW); return b; };
  gl.bindVertexArray(null);
  const X = {}; for (const k of ['uv', 'bone', 'weight', 'pat', 'normal']) X[k] = buffer(gl.ARRAY_BUFFER, A[k]); X.info = buffer(gl.ARRAY_BUFFER, info);
  const index = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, A.index, gl.STATIC_DRAW);
  const on = (i, b, n, ty, norm = false, stride = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, norm, stride, 0); };
  for (const k in H.builds) {
    const v = G.vao[k] = gl.createVertexArray(); const p = buffer(gl.ARRAY_BUFFER, A['pos.' + k]), t = buffer(gl.ARRAY_BUFFER, A['turn.' + k]); gl.bindVertexArray(v);
    on(0, p, 3, gl.SHORT); on(1, X.normal, 3, gl.BYTE, true); on(2, t, 3, gl.BYTE, true); on(3, X.uv, 2, gl.UNSIGNED_SHORT, true); on(4, X.info, 4, gl.UNSIGNED_BYTE); on(5, X.bone, 4, gl.UNSIGNED_BYTE); on(6, X.weight, 4, gl.UNSIGNED_BYTE, true); on(7, X.pat, 2, gl.SHORT);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bindVertexArray(null);
  }
  const picture = (im, srgb) => { const t = gl.createTexture(), any = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
  gl.activeTexture(gl.TEXTURE5); G.tex.normal = picture(pics.normal); G.tex.skin = picture(pics.skin);
  for (const k in H.hair) {
    const v = gl.createVertexArray(), p = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.pos`]), n = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.normal`]), u = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.uv`]); gl.bindVertexArray(v); on(0, p, 3, gl.SHORT); on(1, n, 3, gl.BYTE, true); on(2, u, 2, gl.UNSIGNED_SHORT, true);
    buffer(gl.ELEMENT_ARRAY_BUFFER, A[`hair.${k}.index`]); gl.bindVertexArray(null); G.hair[k] = { v, n:H.hair[k]*3, t:picture(pics['hair-' + k]) };
  }
};
const PP_IRIS = ['#5b3a22', '#4a6b7a', '#3a2415', '#5d6b45'];
/* one man, in the shadow or in the light; whatever was bound before is put back by whoever called */
PP.draw = (m, light, view) => {
  const gl = R3.gl; if (!PP.gl || PP.gl.gl !== gl) PP.open(gl);
  const G = PP.gl, pr = G.P[light ? 'man' : 'shade'], set = (p, k, kind, ...v) => { const at = p.at[k]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  gl.useProgram(pr.p); set(pr, 'uView', 'uniformMatrix4fv', false, view); set(pr, 'uModel', 'uniformMatrix4fv', false, m.model); set(pr, 'uBones', 'uniform4fv', m.bones);
  const c = m.cols;
  if (light) {
    light(pr); set(pr, 'uFrom', 'uniform3fv', m.eye); set(pr, 'uRim', 'uniform1f', m.rim ?? 0.5); set(pr, 'uKit', 'uniform1i', 3); set(pr, 'uNum', 'uniform1i', 4); set(pr, 'uNrm', 'uniform1i', 5); set(pr, 'uAlb', 'uniform1i', 6); bind(5, G.tex.normal); bind(6, G.tex.skin);
    for (const [k, v] of [['uSkin', c.skin], ['uHair', c.hair], ['uTrim', c.trim], ['uShorts', c.shorts], ['uSocks', c.socks], ['uBoots', c.boots], ['uIris', PP_IRIS[m.dark ? 2 : m.track.i%4]]]) set(pr, k, 'uniform3fv', r3Hex(v));
    set(pr, 'uTeam', 'uniform1f', m.track.p.team); set(pr, 'uCell', 'uniform2fv', [m.track.i%4, Math.floor(m.track.i/4)]); set(pr, 'uNear', 'uniform1f', m.near ?? 1); set(pr, 'uSeed', 'uniform1f', m.track.i*3.7); set(pr, 'uMud', 'uniform1f', m.mud || 0); set(pr, 'uWet', 'uniform1f', m.wet || 0); set(pr, 'uShaved', 'uniform1f', m.hair ? 0.97 : 1);
  }
  gl.bindVertexArray(G.vao[m.build]); gl.drawElements(gl.TRIANGLES, PP.data.H.triangles*3, gl.UNSIGNED_SHORT, 0);
  if (m.hair && light) {
    const h = G.hair[m.hair], q = G.P.hair; gl.useProgram(q.p); light(q); set(q, 'uView', 'uniformMatrix4fv', false, view); set(q, 'uModel', 'uniformMatrix4fv', false, m.model); set(q, 'uBones', 'uniform4fv', m.bones); set(q, 'uFit', 'uniform4fv', PP.data.H.builds[m.build].hair); set(q, 'uHair', 'uniform3fv', r3Hex(c.hair)); set(q, 'uNear', 'uniform1f', 1); set(q, 'uRim', 'uniform1f', m.rim ?? 0.5); set(q, 'uPic', 'uniform1i', 7); bind(7, h.t);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(h.v); gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
};
// r3PaintFrame as it is, with one line more: a man of the new kind is drawn by PP.draw. Nothing else in the picture changes
const ppPaintFrame = (() => {
  const was = r3PaintFrame.toString(), a = 'const man = (pr, m) => {'; if (was.split(a).length !== 2) throw new Error('r3PaintFrame has changed: look at people.js');
  return eval('(' + was.replace(a, a + ' if (m.pp) { PP.draw(m, pr === P.man ? light : null, pr === P.man ? view : sunM); gl.useProgram(pr.p); return; }') + ')');
})();
