/* ---------- your player's picture in 3D (29 Dec 2026) ----------
   The owner, of Your Look: "player creation on v22 seems like the older style graphics"; of what to do, "Build with 3D faces" and "update all the player
   creation". So the player you make is the match's own (src/people-3d.js), standing in the club's kit, wherever that picture is: New Player, Your Look, the
   setup, My Profile, Players and My Team's box; and Your Look's hair and skin are chosen from heads of the same people.
   It is drawn off a match, with the replay's one graphics context, and copied to the plain canvas each screen has (artPreview asks here first). The people's
   file and the shaders are made ready a piece at a time from when such a picture is first wanted, and a match that follows finds them done.
   The nine styles of the picker that the people's file has no hair for are made here, out of the hair it has and of twists laid over the scalp.
   No WebGL 2, or anything that fails: the pictures of before. PERSON3D={"on":false} is the game before it. */
const PERSON3D = { on:true, turn:0.42, sheet:1024, wait:6000, edge:0.8 };   // turn: how far round from facing you, in radians. wait: ms for the file before the picture of before is shown after all
// PERSON3D_TUNE
const P3D = { state:'idle', gl:null, steps:null, since:0, asked:new Map(), after:new Map(), kits:new Map(), fine:null, shadow:null, to:null, blank:null, sheet:null, broken:false, again:0, made:0 };
const personCan = () => PERSON3D.on && !P3D.broken && MATCH3D.on && REPLAY3D.on && LOOK3D.on && PEOPLE3D.on && !R3.refused && (!R3.off || !!R3.tired) && !(P3.tried > 2 && P3.state === 'idle') && typeof WebGL2RenderingContext !== 'undefined' && typeof createImageBitmap === 'function';
const personReady = () => personCan() && P3D.state === 'ready' && !!R3.gl && P3D.gl === R3.gl && !R3.gl.isContextLost() && P3.gl?.gl === R3.gl && p3Has(R3.gl, true);
const personLost = () => !!P3D.gl && P3D.gl.isContextLost();   // asked of the graphics it was being made on: by now the game may have let go of them (R3.gl)
/* Ready it, a piece a turn of the page, so that a screen that opens never hitches */
function personWarm() {
  if (!personCan() || personReady()) return;
  if (P3D.state === 'going' && (P3D.steps || !P3.gl)) return;
  P3D.state = 'going'; P3D.since = performance.now(); P3D.steps = null; if (P3.state === 'idle') p3Load();
  const go = () => {
    try {
      if (!personCan()) return personLose();
      if (P3.state !== 'ready') { if (P3.state === 'idle' || performance.now() - P3D.since > PERSON3D.wait) return personLose(); setTimeout(go, 40); return; }
      P3D.steps ||= personSteps();
      const t = performance.now(); let s; do s = P3D.steps.next(); while (!s.done && performance.now() - t < 6);
      if (!s.done) { setTimeout(go, 12); return; }
      P3D.steps = null; P3D.again = 0; P3D.state = 'ready'; personShow();
    } catch (e) { P3D.steps = null; if (personLost() && P3D.again++ < 3) { setTimeout(go, 150); return; }   // lost in the middle of it: from the start, a few times
      P3D.broken = !personLost(); if (P3D.broken && typeof console !== 'undefined') console.warn('your player in 3D:', e.message); personLose(); }
  };
  setTimeout(go, 0);
}
function personLose() { P3D.state = 'idle'; const all = [...P3D.asked.values(), ...P3D.after.values()]; P3D.asked.clear(); P3D.after.clear(); P3D.lost = true; try { for (const f of all) f(); } finally { P3D.lost = false; } }   // the pictures of before, for whoever was waiting
function personShow() { const all = [...P3D.asked.values(), ...P3D.after.values()]; P3D.asked.clear(); P3D.after.clear(); for (const f of all) f(); }
function* personSteps() {
  if (R3.gl && R3.gl.isContextLost()) R3.gl = R3.canvas = R3.stage = null;   // taken back by the phone, and the page not told yet: new ones now
  if (!r3Open(true)) throw new Error('no graphics'); yield;
  const gl = R3.gl; if (P3D.gl !== gl) { P3D.kits.clear(); P3D.shadow = P3D.blank = P3D.fine = null; P3D.gl = gl; }
  if (P3.gl?.gl !== gl) { P3.making = P3.making?.gl === gl ? P3.making : { gl, steps:p3Steps(gl) }; while (P3.making && !P3.making.steps.next().done) yield; P3.making = null; }
  if (!p3Has(gl, true)) yield* p3Fit(gl, true);
  if (!p3Has(gl, true)) throw new Error('not the full finish');
  if (!P3D.fine) { const D = yield* r3DetailSteps(); yield; P3D.fine = { noise:r3DetailTexture(gl, D.noise), bump:r3DetailTexture(gl, D.bump) }; yield; }
  if (!P3D.shadow) {
    const t = P3D.shadow = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, R3_SHADOW, R3_SHADOW);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    P3D.to = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, P3D.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); if (!ok) throw new Error('no shadow buffer');
    const c = document.createElement('canvas'); c.width = c.height = 8; P3D.blank = r3Texture(gl, c); yield;   // the numbers' sheet, with none: he is seen from the front
  }
  if (!P3.gl.hair.afro) yield* personHair(P3.gl);
}

/* ---------- the nine styles more ----------
   What look.style 12 and on puts on the head (LOOK_ART_STYLE, src/looks.js). The meshes are the file's own hair, reshaped, and twists: thin tubes
   laid over the scalp or hung from it, in the plain of a hair picture's own strands */
const PERSON_WEAR = [['curly'], ['afro'], ['cornrows'], ['dreads'], ['mohawk'], ['braids'], ['longbob'], ['longcurl'], []];   // in the picker's order from 12: curly top, afro, cornrows, dreadlocks, mohawk, braids, long straight, long curly, bald
const PERSON_STUBBLE = new Set([14, 16, 20]);                   // cornrows, the mohawk and the bald: a shaved head's scalp
/* The skull: the file's face is fine in front and has next to nothing behind, where the hair covers it. A squarish egg that goes through what there is of it */
const P3D_MID = [0, 0.045, 1.70], P3D_EGG = [0.0755, 0.1035, 0.1005], P3D_SQ = 2.6;
const personSkull = d => Math.pow(Math.pow(Math.abs(d[0])/P3D_EGG[0], P3D_SQ) + Math.pow(Math.abs(d[1])/P3D_EGG[1], P3D_SQ) + Math.pow(Math.abs(d[2])/P3D_EGG[2], P3D_SQ), -1/P3D_SQ);
const personOn = (d, up = 0) => { const u = r3Unit(d); return p3Add(P3D_MID, u, personSkull(u) + up); };
const personBump = (p, k, s) => Math.sin(p[0]*k + s)*Math.sin(p[1]*k*1.07 + 1.7*s)*Math.sin(p[2]*k*0.93 + 0.6*s);
/* Where hair starts on the forehead: metres above it, less than nothing on the face. The shader's own line, near enough */
const personLine = p => p[2] - 0.30*Math.max(0, p[1] - 0.02) + 0.10*r3Smooth(-p[1]/0.08) + 0.055*(1 - r3Smooth((p[1] + 0.05)/0.07)) - 1.697, personSide = p => (p[1] > 0.02 ? p[2] - 1.672 - 0.75*(p[1] - 0.02) : 1);   // and before the ear, where it would come down over the temple
/* A thickness of hair over the whole head, closed at its edge: thick, metres off the skull in a direction, given how far it is over the hairline */
function personShell(thick, uv, nx = 72, ny = 44, cut = 0.0005) {   // cut: what is no thicker than this is left out
  const l3 = v => hyp(v[0], v[1], v[2]);
  const o = { p:[], n:[], u:[], i:[], t:'crop' }, at = (a, b) => { const d = [Math.cos(b)*Math.cos(a), Math.cos(b)*Math.sin(a), Math.sin(b)], q = personOn(d); return personOn(d, thick(q, d, Math.min(personLine(q), personSide(q)))); }, off = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i/nx*2*Math.PI, b = Math.PI/2 - j/ny*(Math.PI/2 + 0.62), e = 0.03, p = at(a, b), n = r3Cross(p3Sub(at(a + e, b), at(a - e, b)), p3Sub(at(a, Math.min(1.569, b + e)), at(a, b - e))), up = p3Sub(p, P3D_MID), l = hyp(...n); let m = l > 1e-9 && j ? n.map(v => v/l) : r3Unit(up); if (r3Dot(m, up) < 0) m = m.map(v => -v); { const u = r3Unit(up); off.push(l3(up) - personSkull(u)); } o.p.push(...p); o.n.push(...m); o.u.push(...uv); if (i && j) { const c = j*(nx + 1) + i, g = c - nx - 1; for (const t of [[g - 1, c - 1, c], [g - 1, c, g]]) if (t.some(v => off[v] > cut)) o.i.push(...t); } }
  return o;
}
function* personHair(G) {
  const { A, H, pics } = P3, gl = G.gl, mid = P3D_MID;
  const mesh = (k, f) => { const P = A[`hair.${k}.pos`], N = A[`hair.${k}.normal`], U = A[`hair.${k}.uv`], I = A[`hair.${k}.index`], n = P.length/3, o = { p:new Float32Array(3*n), n:new Float32Array(3*n), u:Float32Array.from(U, v => v/65535), i:Array.from(I), t:k }; for (let j = 0; j < n; j++) { const w = [N[3*j]/127, N[3*j+1]/127, N[3*j+2]/127]; o.p.set(f([P[3*j]/16000, P[3*j+1]/16000, P[3*j+2]/16000], w), 3*j); o.n.set(w, 3*j); } return o; };
  const round = (x, a, b) => r3Smooth((x - a)/(b - a)), on = personOn;
  const join = (...all) => { const o = { p:[], n:[], u:[], i:[], t:all[0].t }; for (const m of all) { const at = o.p.length/3; for (const k of ['p', 'n', 'u']) for (const v of m[k]) o[k].push(v); for (const i of m.i) o.i.push(at + i); } return o; };
  // a dot of a hair picture that is all hair, for what is made here
  const solid = (() => { const im = pics['hair-crop'], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently:true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let best = [0.5, 0.5], most = -1e9; for (let y = 8; y < c.height - 8; y += 4) for (let x = 8; x < c.width - 8; x += 4) { let low = 255, r = 0; for (const [a, b] of [[0, 0], [-6, 0], [6, 0], [0, -6], [0, 6]]) { const i = 4*((y + b)*c.width + x + a); low = Math.min(low, d[i+1]); r += d[i]; } const v = low - Math.abs(r/5 - 120)*0.5; if (v > most) { most = v; best = [(x + 0.5)/c.width, (y + 0.5)/c.height]; } } return best; })(); yield;
  // a twist along a line of points: r its thickness at t, 0 to 1, with a bead every so often, as a plait has. Its ends come to a point
  const twist = (line, r, bead = 0, sides = 6) => { const o = { p:[], n:[], u:[], i:[], t:'crop' }, N = line.length - 1; line.forEach((q, j) => { const a = line[Math.max(0, j - 1)], b = line[Math.min(N, j + 1)], d = r3Unit(p3Sub(b, a)), x = r3Unit(r3Cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), y = r3Cross(x, d), w = j && j < N ? r(j/N)*(1 + bead*(j%2 ? 1 : -1)) : 0.0008; for (let k = 0; k < sides; k++) { const c = Math.cos(k/sides*2*Math.PI), s = Math.sin(k/sides*2*Math.PI), n = [0, 1, 2].map(i => x[i]*c + y[i]*s); o.p.push(...p3Add(q, n, w)); o.n.push(...n); o.u.push(...solid); if (j) { const f = (j - 1)*sides, e = j*sides, k2 = (k + 1)%sides; o.i.push(f + k, e + k, e + k2, f + k, e + k2, f + k2); } } }); return o; };
  const make = {};
  // how far to a ball round the head, along a line from its middle: an afro is round, whatever the skull is
  const ball = (d, c, rad) => { const o = p3Sub(mid, c), b = r3Dot(o, d); return -b + Math.sqrt(Math.max(0, b*b - r3Dot(o, o) + rad*rad)); };
  make.afro = personShell((p, d, l) => { const t = round(l, -0.006, 0.050); return t <= 0 ? -0.004 : (ball(d, [0, 0.030, 1.735], 0.142) - personSkull(d))*Math.sqrt(t) + t*(0.0045*personBump(p, 300, 2) + 0.0035*personBump(p, 520, 5)); }, solid, 120, 80); yield;
  make.curly = personShell((p, d, l) => { const top = round(d[2], 0.30, 0.75), t = round(l, -0.004, 0.022); return t <= 0 ? -0.004 : 0.0055*t + top*t*(Math.max(0.010, ball(d, [0, 0.050, 1.725], 0.112) - personSkull(d)) + 0.009*personBump(p, 330, 1) + 0.005*personBump(p, 560, 4)); }, solid, 110, 70); yield;
  make.mohawk = personShell((p, d, l) => { const x = 1 - round(Math.abs(p[0]), 0.008, 0.021), t = round(l, -0.004, 0.035); return x*t <= 0 ? -0.004 : x*t*(0.052 + 0.006*Math.sin(Math.atan2(p[2] - 1.70, p[1] - 0.045)*34)); }, solid, 160, 70); yield;
  // long: the bob let down, its tips as they were
  const drop = (p, by) => p[2] - by*round(1.70 - p[2], 0, 0.085);
  make.longbob = mesh('bob', p => { const w = round(1.68 - p[2], 0, 0.1); return [p[0]*(1 + 0.06*w), p[1] - 0.010*w, drop(p, 0.17)]; });
  yield;
  // the tail tied high, at the crown
  make.hightail = mesh('pony', p => { const w = round(-0.052 - p[1], 0, 0.022); return [p[0], p[1] + 0.012*w, p[2] + 0.058*w]; }); yield;
  { const rows = []; for (let k = 0; k < 11; k++) { const x = (k - 5)/5*0.90, line = []; for (let j = 0; j <= 40; j++) { const a = (0.10 + 1.02*j/40)*Math.PI, r = Math.sqrt(1 - x*x*0.97), d = [x, Math.cos(a)*r, Math.sin(a)*r + 0.12*x*x*(1 - j/40)], q = on(d, 0.001); if (personLine(q) > -0.001) line.push(q); } const end = line[line.length-1]; for (let j = 1; j <= 5; j++) line.push([end[0], end[1] - 0.003*j, end[2] - 0.010*j]); rows.push(twist(line, t => 0.0056*(t > 0.9 ? 0.8 : 1), 0.17)); } make.cornrows = join(...rows); } yield;
  // strands from the scalp, let hang: n rings of them, r thick, down to a height. Those over the forehead go to either side of it
  const strands = (rings, r, end, bead, wild, sides) => { const all = []; rings.forEach(([lift, n], ring) => { for (let k = 0; k < n; k++) { const a = (k + 0.5*(ring%2))/n*2*Math.PI, d = [Math.cos(a)*Math.cos(lift), Math.sin(a)*Math.cos(lift), Math.sin(lift)], root = on(d, 0.0015); if (personLine(root) < 0.002) continue;
    const h = r3Hash(k + 40*ring, 77), front = Math.max(0, Math.sin(a)), side = d[0] >= 0 ? 1 : -1, to = [d[0] + side*front*(1.25 - Math.abs(d[0])), d[1]*(1 - 0.72*front) - 0.12*front, -0.30], line = [root], out = 0.010 + 0.0045*(rings.length - ring) + (wild > 1 ? 0.012 : 0);
    for (let j = 1; j <= 6; j++) { const t = r3Smooth(j/6.5); line.push(on([0, 1, 2].map(i => d[i]*(1 - t) + to[i]*t), 0.003 + out*t)); }
    const low = line[line.length-1], stop = end + 0.05*h*(wild ? 1 : 0.3), steps = 16; for (let j = 1; j <= steps; j++) { const t = j/steps; const wave = wild > 1 ? 1.75 : 0.85; line.push([low[0]*(1 + (wild > 1 ? 0.30 : 0.12)*t) + wild*0.004*Math.sin(j*wave + 9*h), low[1] - 0.010*t + wild*0.004*Math.cos(j*wave + 7*h), low[2] + (stop - low[2])*t]); }
    all.push(twist(line, t => r*(1 - 0.22*t), bead, sides)); } }); return join(...all); };
  make.dreads = strands([[1.42, 7], [1.10, 14], [0.82, 20], [0.56, 24], [0.32, 24], [0.10, 24]], 0.0078, 1.50, 0.10, 1, 6); yield;
  make.braids = strands([[1.45, 9], [1.20, 16], [0.98, 24], [0.76, 30], [0.56, 34], [0.36, 34], [0.16, 34]], 0.0052, 1.42, 0.16, 0, 5); yield;
  make.longcurl = strands([[1.42, 8], [1.12, 16], [0.86, 22], [0.62, 28], [0.40, 28], [0.20, 28]], 0.0088, 1.47, 0.22, 2.6, 6); yield;
  yield* personHeadMade(G);
  const put = (i, d, n, ty, norm) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, norm, 0, 0); };
  for (const k in make) { const m = make[k], v = gl.createVertexArray(); gl.bindVertexArray(v); put(0, Int16Array.from(m.p, x => clamp(Math.round(x*16000), -32767, 32767)), 3, gl.SHORT, false); put(1, Int8Array.from(m.n, x => clamp(Math.round(x*127), -127, 127)), 3, gl.BYTE, true); put(2, Uint16Array.from(m.u, x => Math.round(x*65535)), 2, gl.UNSIGNED_SHORT, true); const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint16Array.from(m.i), gl.STATIC_DRAW); gl.bindVertexArray(null); G.hair[k] = { v, n:m.i.length, t:G.hair[m.t].t }; yield; }
}
/* Each build with a whole skull: the file's corners, and an egg behind them that wears the same skin */
function* personHeadMade(G) {
  const { A, H, info } = P3, gl = G.gl, N = H.corners, nx = 48, ny = 26, E = personShell((p, d) => (d[1] > 0.55 ? -0.004 : -0.0004), [0, 0], nx, ny, -1), n = E.p.length/3, all = N + n, wide = (a, k, fill) => { const o = new a.constructor(all*k); o.set(a.subarray(0, N*k)); for (let i = N; i < all; i++) fill(o, i*k, i - N); return o; };
  if (all > 65535) return;
  let fore = 0, best = 9; const M0 = A['pos.medium.m']; for (let i = 0; i < N; i++) if (A.part[i] === 0) { const q = Math.hypot(M0[3*i]/16000, M0[3*i+1]/16000 - 0.121, M0[3*i+2]/16000 - 1.78); if (q < best) { best = q; fore = i; } }   // plain forehead, for the skin's picture
  const keep = []; for (let t = 0; t < E.i.length; t += 3) { const z = Math.min(...[0, 1, 2].map(c => E.p[3*E.i[t+c]+2])), y = E.p[3*E.i[t]+1]; if (z > (y < 0.0 ? 1.684 : 1.715 + 0.05*Math.max(0, y))) keep.push(N + E.i[t], N + E.i[t+1], N + E.i[t+2]); }
  const I = new Uint16Array(A.index.length + keep.length); I.set(A.index); I.set(keep, A.index.length); G.skull = {}; const none = k => (o, i) => o.fill(0, i, i + k), like = (a, k) => (o, i) => { for (let c = 0; c < k; c++) o[i+c] = a[fore*k+c]; };
  const uv = wide(A.uv, 2, like(A.uv, 2)), bone = wide(A.bone, 4, (o, i) => { o[i] = P3_B.head; o[i+1] = o[i+2] = o[i+3] = 0; }), weight = wide(A.weight, 4, (o, i) => { o[i] = 255; o[i+1] = o[i+2] = o[i+3] = 0; }), pat = wide(A.pat, 2, none(2)), about = wide(info, 4, (o, i) => { o[i] = 0; o[i+1] = 255; o[i+2] = o[i+3] = 0; }), normal = wide(A.normal, 3, (o, i, j) => { for (let c = 0; c < 3; c++) o[i+c] = Math.round(127*E.n[3*j+c]); }); yield;
  const ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, X = [normal, uv, about, bone, weight, pat].map(buf);
  for (const k in H.builds) {
    const F = H.builds[k].hair, fit = p => [0, 1, 2].map(r => F[4*r]*p[0] + F[4*r+1]*p[1] + F[4*r+2]*p[2] + F[4*r+3]), pos = wide(A['pos.' + k], 3, (o, i, j) => { const p = fit([E.p[3*j], E.p[3*j+1], E.p[3*j+2]]); for (let c = 0; c < 3; c++) o[i+c] = Math.round(p[c]*16000); });
    for (let i = 0; i < N; i++) if (A.part[i] === 0 && M0[3*i+2] > 1.72*16000 && M0[3*i+1] < 0.056*16000) { const d = r3Unit(p3Sub([M0[3*i]/16000, M0[3*i+1]/16000, M0[3*i+2]/16000], P3D_MID)), p = fit(personOn(d, -0.003)); for (let c = 0; c < 3; c++) pos[3*i+c] = Math.round(p[c]*16000); }   // the few corners the file has behind stand out past the egg: in under it
    const turn = wide(A['turn.' + k], 3, none(3)), v = gl.createVertexArray(); gl.bindVertexArray(v);
    const at = (i, b, n, ty, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, norm, 0, 0); };
    at(0, buf(pos), 3, gl.SHORT); at(1, X[0], 3, gl.BYTE, true); at(2, buf(turn), 3, gl.BYTE, true); at(3, X[1], 2, gl.UNSIGNED_SHORT, true); at(4, X[2], 4, gl.UNSIGNED_BYTE); at(5, X[3], 4, gl.UNSIGNED_BYTE); at(6, X[4], 4, gl.UNSIGNED_BYTE, true); at(7, X[5], 2, gl.SHORT);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(null); G.skull[k] = { v, n:I.length }; yield;
  }
}
for (const w of PERSON_WEAR) if (w.length) P3_WEAR['+' + w.join('+')] = w;   // by a name no style of R3_STYLES has, so that the match's own are as they were
P3_WEAR['+'] = [];
const PERSON_TURN = { 5:1.15, 6:1.40, 7:2.30, 8:2.55, 9:-0.30, 10:1.40, 11:0.52, 14:0.62, 16:0.62, 18:0.52, 19:0.52 };   // a head is turned to show what it wears behind: the bun, the tails and the plaits
P3_WEAR['+high'] = ['hightail'];
const PERSON_TIED = new Set([5, 6, 7, 8, 10]);              // and the standing player is turned further round for the same
const PERSON_FRAME = { 7:[0.47, 1.625], 8:[0.47, 1.615] };   // how many metres of him the picture holds, and its middle: lower where a plait goes down his back
const personStyle = st => (st === 10 ? '+high' : st >= LOOK_STYLES ? '+' + (PERSON_WEAR[st - LOOK_STYLES] || []).join('+') : R3_STYLES[st] || 'short');

/* ---------- the picture ---------- */
const personKit = t => ({ fill:t.kit, trim:t.trim, design:kitDesignOf(t), third:kitThirdOf(t), edge:kitEdgeOf(t), hoops:kitDesignOf(t) === 'hoops' });
/* all: { look, n, box:[x, y, w, h] on the sheet, head: head and shoulders }, every one in kit t */
function personMake(all, t) {
  const gl = R3.gl, cv = R3.canvas, S = PERSON3D.sheet, k = personKit(t), id = JSON.stringify(k), was = M, sky = R3_SKIES.day, grade = LOOK3D.grade ? R3_GRADES.day : { sat:1, tint:[1, 1, 1], punch:0 };
  if (cv.width !== S || cv.height !== S) cv.width = cv.height = S;
  const set = (pr, n, kind, ...v) => { const at = pr.at[n]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); };
  const sun = r3Unit([-0.62, 0.80, 0.46]), over = r3Times(r3Box(2.1, 2.1, 5, 40), r3Look([sun[0]*20, 0.9 + sun[1]*20, sun[2]*20], [0, 0.9, 0]).m), men = [];
  M = { kit:[k, k], players:[], demo:false, career:null }; const onWas = P3.on; P3.on = true;   // what the kit's and the player's own code reads of a match, for as long as this drawing takes
  try {
    let kit = P3D.kits.get(id); if (!kit) { if (P3D.kits.size > 7) { for (const x of P3D.kits.values()) gl.deleteTexture(x); P3D.kits.clear(); } gl.activeTexture(gl.TEXTURE0 + R3_UNIT.up); P3D.kits.set(id, kit = r3Texture(gl, r3KitPicture())); }
    const cloth = { shirt:k.fill, trim:k.trim, hoops:k.hoops, design:k.design, third:k.third || null, edge:k.edge || null, shorts:luma(k.fill) > 0.6 ? '#1b2233' : '#ece9df' };
    for (const a of all) {
      const L = { b:1, skin:1, hair:1, style:0, g:0, ...a.look }, B = r3Body(artBuild(L.b), L.g), p = { n:a.n || 4, team:0 }, q = Float32Array.from(r3Clips(B).idle[0]), table = artColoursOf(cloth, L), cols = new Float32Array(R3_PARTS.length*3); table.hair = LOOK_HAIR[L.hair] || table.hair;   // the colour picked, as it is: a match lightens long dark hair off a dark shirt, and here that made black hair blond
      if (luma(table.cap) > 0.8) table.cap = artMix(table.cap, '#7d858c', 0.24);   // a white cap in the sun had no shape
      if (L.style === 20) table.hair = table.skin;   // bald: the scalp is skin, and has no hair's colour
      R3_PARTS.forEach((c, j) => cols.set(r3Hex(table[c]), 3*j)); const brow = r3Hex(artMix(LOOK_HAIR[L.hair] || LOOK_HAIR[1], '#17120e', 0.35));
      const man = r3Stand({ x:0, y:0, yaw:Math.PI + (a.head ? PERSON_TURN[L.style] ?? 0.32 : PERSON_TIED.has(L.style) ? 1.12 : PERSON3D.turn), bank:0, speed:0, carry:0, down:0, lift:0, solid:true, q, body:B, sc:1, wide:L.b/B.b, track:{ i:p.n, p, look:L, sc:1 } }); man.near = 0.999; man.skull = true;
      const [, , w, h] = a.box, fr = PERSON_FRAME[L.style] || [0.365, 1.697], tall = a.head ? fr[0] : 2.06, per = tall/h, wide = w*per, mid = a.head ? fr[1] : tall/2 - 0.07, t0 = a.head ? 0.05 : 0.10, Y = 2/tall, off = a.head ? man.head[2]*0.8 : 0;
      men.push({ a, man, px:1/per, view:new Float32Array([0, Y*t0, 0.12, 0, 0, Y, -0.12*t0, 0, 2/wide, 0, 0, 0, -off*2/wide, -mid*Y, 0.1, 1]), dress:{ cols, hair:personStyle(L.style), cell:[0, 0], seed:p.n*3.7, dark:L.skin > 2, face:L.g ? 1.7075 : 1.7120, brow, bare:PERSON_STUBBLE.has(L.style) }, tilt:t0 });
    }
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.scissor(0, 0, S, S); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const m of men) {                                 // each with the shadow map to himself: they are few, and near
      const [x, y, w, h] = m.a.box; bind(0, null); gl.bindFramebuffer(gl.FRAMEBUFFER, P3D.to); gl.viewport(0, 0, R3_SHADOW, R3_SHADOW); gl.scissor(0, 0, R3_SHADOW, R3_SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      p3Man(gl, m.man, over, null, {}); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(x, S - y - h, w, h); gl.scissor(x, S - y - h, w, h); bind(0, P3D.shadow); bind(3, kit); bind(4, P3D.blank); bind(R3_UNIT.noise, P3D.fine.noise); bind(R3_UNIT.bump, P3D.fine.bump);
      const light = pr => { set(pr, 'uEye', 'uniform3fv', [-60, 60*m.tilt, 0]); set(pr, 'uSun', 'uniform3fv', sun); set(pr, 'uSunC', 'uniform3fv', sky.sun.map(v => v*0.68)); set(pr, 'uSky', 'uniform3fv', sky.sky.map(v => v*1.25)); set(pr, 'uBounce', 'uniform3fv', sky.bounce.map(v => v*1.3)); set(pr, 'uFogC', 'uniform3fv', [0, 0, 0]); set(pr, 'uFog', 'uniform1f', 0); set(pr, 'uShade', 'uniform1f', sky.shade); set(pr, 'uSunM', 'uniformMatrix4fv', false, over); set(pr, 'uShadow', 'uniform1i', 0);
        set(pr, 'uNoise', 'uniform1i', R3_UNIT.noise); set(pr, 'uBump', 'uniform1i', R3_UNIT.bump); set(pr, 'uTint', 'uniform3fv', grade.tint); set(pr, 'uPunch', 'uniform2f', grade.sat, grade.punch); set(pr, 'uRain', 'uniform1f', 0); set(pr, 'uThru', 'uniform3fv', r3Unit([sun[0], -0.15, sun[2]])); set(pr, 'uDew', 'uniform1f', 0); set(pr, 'uTime', 'uniform1f', 1); };
      p3Man(gl, m.man, m.view, light, {}, m.dress, { bold:0, mud:0, wet:0, rim:sky.rim*1.2, fine:true });
      p3Edge(gl, m.man, m.view, PERSON3D.edge/m.px);
    }
    gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); P3D.made++;
    if (!P3D.sheet) { P3D.sheet = document.createElement('canvas'); P3D.sheet.width = P3D.sheet.height = S; } const g = P3D.sheet.getContext('2d'), used = Math.min(S, Math.max(...all.map(a => a.box[1] + a.box[3]))); g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0, S, used, 0, 0, S, used);   // read back from the graphics chip once, however many heads are on it
  } finally { M = was; P3.on = onWas; }
}
function personCopy(cv, [x, y, w, h]) { const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(P3D.sheet, x, y, w, h, 0, 0, cv.width, cv.height); }
function personTry(f) { try { f(); return true; } catch (e) { P3D.broken = !personLost(); P3D.state = 'idle'; if (P3D.broken && typeof console !== 'undefined') console.warn('your player in 3D:', e.message); return false; } }
/* The standing player, for artPreview: true when he is drawn, or on his way (the canvas then waits empty, and is filled); false for the picture of before */
function personStanding(cv, t, look, n) {
  if (!personCan() || P3D.lost || !cv.getContext) { if (cv.plain && cv.width !== cv.plain[0]) [cv.width, cv.height] = cv.plain; return false; }
  const [bw, bh] = cv.plain ||= [cv.width, cv.height];     // the picture of before is drawn to this size; this one three times as sharp
  const go = () => { if (cv.width !== 3*bw) { cv.width = 3*bw; cv.height = 3*bh; } const h = Math.min(PERSON3D.sheet, 2*cv.height), w = Math.round(h*bw/bh), box = [0, 0, w, h]; return personTry(() => { personMake([{ look, n, box }], t); personCopy(cv, box); const g = cv.getContext('2d'), u = cv.height/2.06, y = cv.height - 0.075*u; g.save(); g.globalCompositeOperation = 'destination-over'; g.drawImage(m3Shade(), cv.width/2 - 0.40*u, y - 0.075*u, 0.80*u, 0.15*u); g.restore(); }); };   // and the soft dark under his boots
  if (personReady()) { P3D.asked.delete(cv); return go(); }
  P3D.asked.set(cv, () => { if (P3D.lost || !personReady() || !go()) { P3D.lost = true; try { artPreview(cv, t, look); } finally { P3D.lost = false; } } }); personWarm();
  cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); return true;
}
/* Heads for Your Look's grids: list of { cv, look }. False: not yet, or never, and the drawn faces stand. again: called when they can be drawn */
function personHeads(list, t, n, again) {
  if (!personCan() || P3D.lost) return false;
  if (!personReady()) { P3D.after.set('heads', again); personWarm(); return false; }
  const S = PERSON3D.sheet, h = S/4, w = S/2, tag = a => JSON.stringify([a.look, n, personKit(t)]); list = list.filter(a => a.cv.tag !== tag(a));   // one that is as it was is left: a style picked changes no other tile
  return personTry(() => { for (let i = 0; i < list.length; i += 8) { const some = list.slice(i, i + 8).map((a, j) => ({ ...a, n, head:true, box:[j%2*w, Math.floor(j/2)*h, w, h] })); personMake(some, t); for (const a of some) { personCopy(a.cv, a.box); a.cv.tag = tag(a); } } });
}
