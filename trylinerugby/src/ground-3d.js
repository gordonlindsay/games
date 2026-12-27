/* ---------- the club's ground in 3D (24 Dec 2026) ----------
   The owner: "Render in 3d one the mechanics are set. Obviously flags etc will be in appropriate colours." The big picture on Your Ground
   (src/ui-club-works.js) as a model of the ground that the camera goes slowly round; a finger turns it. It is made from the very object the flat
   picture is made from (wkArt), so the two always show the same ground: { cap 0 to 4, pitch, train, med 1 to 5, boards, fill, kit, trim, works }.
   The flat picture (src/club-ground-art.js) is always there underneath. It is what is seen with no WebGL 2, on a phone too slow, after a lost context,
   and until the first 3D frame is drawn; the small now-and-next pictures are always flat. Reduced Motion: a still, which a finger can still turn.
   - A canvas and a context of its own, given back when the screen is left. The shaders' light, sky and sums are the replay's (src/replay-3d.js).
   - No crest, no country's flag, no words, no real place: flags are plain halves of the club's two colours. Drawing only: no chance of the game's
     is drawn, nothing is saved. GROUND3D.on = false is the flat picture as before.
   Units are the model's own: the pitch is 80 by 48 with its in-goals, the middle at 0, x along it, y up, the main stand on the far side (z below 0). */
const GROUND3D = { on:true, lap:0.085, fps:30, wait:2.4, start:-0.38 };   // lap: how fast the camera goes round, radians a second (74 s a lap). fps: the most frames a second. wait: seconds after a finger lets go before it goes on. start: where it begins, round from the near side
// GROUND3D_TUNE
const G3 = { gl:null, canvas:null, box:null, key:'', off:false, why:'', at:GROUND3D.start, spin:0, held:null, still:0, last:0, drawn:0, raf:0, watch:0, gaps:[], scale:0, stage:null, lost:0, frames:0, size:'', plain:false };   // plain: the cheap setting (src/look-3d.js)
const g3Fine = () => LOOK3D.on && !G3.plain, G3_LEAF = [1, 0, 1, 0, 1, 0, 1, 0], G3_HILL = [2, 0, 2, 0, 2, 0, 2, 0], G3_GLASS = [3, 0, 3, 0, 3, 0, 3, 0];   // what a face is made of, for the full setting: leaves, a grass bank, a window
const G3_X = 40, G3_Z = 24;                                 // half the pitch, each way

/* ---------- the model ---------- */
function g3Model(o) {
  const m = r3Set(), folk = [], hex = (c, d) => r3Hex(/^#[0-9a-f]{6}$/i.test(c) ? c : d), kit = hex(o.kit, '#2050b0'), trim = hex(o.trim, '#f2efe6'), works = o.works || [], fill = clamp(o.fill ?? 0.6, 0, 1), H = c => r3Hex(c);
  const wood = H('#a4784c'), brown = H('#5e4630'), dark = H('#39443f'), steel = H('#8d9a96'), pale = H('#dfe4e0'), wall = H('#e7ebe6'), glass = H('#5f97ad'), concrete = H('#a3aaa6'), step = H('#77827e'), green = H('#2f9e6a'), yellow = H('#ffcf3d'), white = H('#f6f5ee');
  const quad = (p, col, uv = null, kind = 0) => r3Quad(m, p, r3Unit(r3Cross(p[1].map((v, i) => v - p[0][i]), p[2].map((v, i) => v - p[0][i]))), col, uv, kind);
  const box = (x0, y0, z0, x1, y1, z1, col, top = col, kind = 0) => {
    const uv = col === glass ? G3_GLASS : null;
    quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top, null, kind);
    for (const z of [z0, z1]) quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, uv, kind);
    for (const x of [x0, x1]) quad([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, uv, kind);
  };
  const bar = (a, b, r, col) => {                           // a thin square bar between any two points
    const d = r3Unit(b.map((v, i) => v - a[i])), s = r3Unit(r3Cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), u = r3Cross(s, d), at = (p, i, j) => p.map((v, k) => v + s[k]*i*r + u[k]*j*r);
    for (const [i, j, k, l] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) quad([at(a, i, j), at(a, k, l), at(b, k, l), at(b, i, j)], col);
  };
  const pitched = (x0, x1, z0, z1, y, up, col, end) => {    // a roof with its ridge along x, and its two gables
    const z = (z0 + z1)/2, e = 0.7;
    quad([[x0 - e, y - 0.2, z0 - e], [x1 + e, y - 0.2, z0 - e], [x1 + e, y + up, z], [x0 - e, y + up, z]], col); quad([[x0 - e, y - 0.2, z1 + e], [x1 + e, y - 0.2, z1 + e], [x1 + e, y + up, z], [x0 - e, y + up, z]], col);
    for (const x of [x0, x1]) quad([[x, y, z0], [x, y, z1], [x, y + up - 0.1, z], [x, y + up - 0.1, z]], end);
  };
  const cone = (x, z, r, h, col, y = 0, n = 7) => { for (let i = 0; i < n; i++) { const a = 6.2832*i/n, b = 6.2832*(i + 1)/n; quad([[x + r*Math.cos(a), y, z + r*Math.sin(a)], [x + r*Math.cos(b), y, z + r*Math.sin(b)], [x, y + h, z], [x, y + h, z]], col); } };
  const ball = (x, y, z, r, col, nu = 8, nv = 5, uv = null) => { const p = (i, j) => { const a = Math.PI*i/nv, b = 6.2832*j/nu; return [x + r*Math.sin(a)*Math.cos(b), y + r*Math.cos(a), z + r*Math.sin(a)*Math.sin(b)]; }; for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const q = i ? [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)] : [p(1, j), p(1, j + 1), p(0, 0), p(0, 0)]; quad(q, col, uv); } };
  const tree = (x, z, s) => { r3Pole(m, x, z, 0, 3*s, 0.35*s, H('#4d3b2a'), 6); ball(x, 5.4*s, z, 2.9*s, H('#2e5a3a'), 8, 5, G3_LEAF); ball(x + 1.5*s, 4.3*s, z + 1.1*s, 2*s, H('#3d7049'), 8, 5, G3_LEAF); };
  const lamp = (x, z, h) => {                               // a floodlight, its lamps turned to the middle
    r3Pole(m, x, z, 0, h, 0.32, steel, 6); const l = hyp(x, z) || 1, f = [-x/l, 0, -z/l], r = [f[2], 0, -f[0]], at = (a, y, d) => [x + r[0]*a + f[0]*d, h + y, z + r[2]*a + f[2]*d];
    quad([at(-2.5, -0.3, 0.3), at(2.5, -0.3, 0.3), at(2.5, 3, 0.1), at(-2.5, 3, 0.1)], dark);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) quad([at(-2.2 + i*1.13, 0.05 + j*1.45, 0.45), at(-1.25 + i*1.13, 0.05 + j*1.45, 0.45), at(-1.25 + i*1.13, 1.2 + j*1.45, 0.4), at(-2.2 + i*1.13, 1.2 + j*1.45, 0.4)], H('#fff6cf'), null, 2);
  };
  const flag = (x, y, z, s = 1) => {                        // plain halves of the club's two colours, one over the other: never a crest or a country's
    r3Pole(m, x, z, y, y + 5.4*s, 0.09, pale, 5); const w = 3.9*s, h = 1.15*s;
    [kit, trim].forEach((c, k) => { for (let i = 0; i < 6; i++) { const a = x + 0.08 + w*i/6, b = x + 0.08 + w*(i + 1)/6, t = y + 5.3*s - k*h; quad([[a, t - h, z], [b, t - h, z], [b, t, z], [a, t, z]], c, [i/6, 0, (i + 1)/6, 0, (i + 1)/6, 1, i/6, 1], 1); } });
  };
  const frame = (x0, y0, z0, x1, y1, z1) => {               // scaffolding, up the summer it is built
    const n = v => Math.max(1, Math.round(v)), nx = n((x1 - x0)/5), nz = n((z1 - z0)/5), ny = n((y1 - y0)/3), X = i => x0 + (x1 - x0)*i/nx, Z = i => z0 + (z1 - z0)*i/nz, r = 0.13;
    for (let i = 0; i <= nx; i++) for (const z of [z0, z1]) bar([X(i), y0, z], [X(i), y1 + 0.8, z], r, yellow);
    for (let i = 1; i < nz; i++) for (const x of [x0, x1]) bar([x, y0, Z(i)], [x, y1 + 0.8, Z(i)], r, yellow);
    for (let j = 1; j <= ny; j++) { const y = y0 + (y1 - y0)*j/ny; for (const z of [z0, z1]) { bar([x0, y, z], [x1, y, z], r, yellow); box(x0, y - 0.55, z - 0.5, x1, y - 0.4, z + 0.5, wood); } for (const x of [x0, x1]) bar([x, y, z0], [x, y, z1], r, yellow); }
    for (const z of [z0, z1]) bar([x0, y0, z], [X(1), y0 + (y1 - y0)/ny, z], r*0.8, yellow);
  };
  const cross = (x, y, z, s) => { box(x - s, y - s*3, z, x + s, y + s*3, z + 0.12, green); box(x - s*3, y - s, z, x + s*3, y + s, z + 0.12, green); };   // green, the usual sign for first aid
  const crossUp = (x, y, z, s) => { box(x - s, y, z - s*3, x + s, y + 0.12, z + s*3, green); box(x - s*3, y, z - s, x + s*3, y + 0.12, z + s, green); };
  const panes = (x0, x1, y, h, z, n) => { const w = (x1 - x0)/n; for (let i = 0; i < n; i++) box(x0 + w*(i + 0.16), y, z, x0 + w*(i + 0.84), y + h, z + 0.1, glass); };

  /* the stands: a side of the ground is a place along it and a distance out from the boards */
  const sides = { far:[(a, d, h) => [a, h, -27 - d], 0], near:[(a, d, h) => [a, h, 27 + d], Math.PI], left:[(a, d, h) => [-43 - d, h, a], Math.PI/2], right:[(a, d, h) => [43 + d, h, a], -Math.PI/2] };
  const person = (p, yaw, i, j, share) => {                 // in the club's colours among others: the same places filled each time
    const q = clubArtN(i + 3, j + 5); if (q >= share) return;
    const c = clubArtN(i + 71, j + 13), s = Math.floor(clubArtN(i + 7, j + 41)*4);
    folk.push(...p, yaw, ...(c < 0.42 ? kit : c < 0.62 ? trim : c < 0.80 ? H('#6c7b8a') : c < 0.92 ? H('#a34b3c') : H('#d9cfae')), clubArtN(i + 29, j + 3), ...H(['#f0c8a0', '#c98f62', '#8a5a3a', '#e2b088'][s]));
  };
  const D = 1.5, U = 0.85;                                  // a row's depth and its rise
  const tier = (side, w, d0, h0, rows, salt, under = 0) => {
    const [at, yaw] = sides[side], a = w/2;
    quad([at(-a, d0, under), at(a, d0, under), at(a, d0, h0), at(-a, d0, h0)], under ? kit : concrete);
    for (let i = 0; i < rows; i++) {
      const d = d0 + i*D, h = h0 + i*U; quad([at(-a, d, h), at(a, d, h), at(a, d + D, h), at(-a, d + D, h)], step); quad([at(-a, d + D, h), at(a, d + D, h), at(a, d + D, h + U), at(-a, d + D, h + U)], concrete);
      for (const s of [-a, a]) quad([at(s, d, under), at(s, d + D, under), at(s, d + D, h + U), at(s, d, h)], concrete);
      const n = Math.floor((w - 1.4)/1.25); for (let k = 0; k < n; k++) { if (n > 24 && k%14 === 7) continue; person(at(-a + 1.3 + k*1.25, d + 0.85, h), yaw, k + salt*97, i + salt*7, fill); }
    }
    return [d0 + rows*D, h0 + rows*U];
  };
  const roof = (side, w, d0, d1, h, posts, back) => {       // the club's colour on top, its other along the front
    const [at] = sides[side], a = w/2 + 0.8;
    quad([at(-a, d0, h + 1), at(a, d0, h + 1), at(a, d1, h), at(-a, d1, h)], kit); quad([at(-a, d0, h + 0.7), at(a, d0, h + 0.7), at(a, d1, h - 0.3), at(-a, d1, h - 0.3)], dark);
    quad([at(-a, d0 - 0.02, h + 0.2), at(a, d0 - 0.02, h + 0.2), at(a, d0 - 0.02, h + 1.1), at(-a, d0 - 0.02, h + 1.1)], trim);
    for (const s of [-a, a]) quad([at(s, d0, h + 0.2), at(s, d1, h - 0.6), at(s, d1, h + 0.1), at(s, d0, h + 1.1)], trim);
    quad([at(-w/2, d1, 0), at(w/2, d1, 0), at(w/2, d1, h), at(-w/2, d1, h)], back);
    for (let i = 0; i <= posts; i++) { const s = -w/2 + 0.4 + (w - 0.8)*i/posts; bar(at(s, d1 - 0.4, 0), at(s, d1 - 0.4, h), 0.16, pale); bar(at(s, d1 - 0.5, h - 3), at(s, d0 + 1, h + 0.5), 0.11, pale); }
  };
  const cap = o.cap, big = cap === 4;
  let high = 0;                                             // how tall the main stand is: the camera goes over it
  if (cap === 0) {                                          // a bank and a rope
    const at = (a, d) => [a, 4.2*Math.max(0, Math.sin(Math.PI*clamp(d/13, 0, 1)))*Math.sqrt(Math.max(0, 1 - (a/37)**2)), -28.5 - d], bank = H('#5f9a50');
    for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) { const a = -37 + 74*i/24, b = -37 + 74*(i + 1)/24, d = 13*j/8, e = 13*(j + 1)/8; quad([at(a, d), at(b, d), at(b, e), at(a, e)], bank.map(v => v*(0.93 + 0.12*clubArtN(i, j))), G3_HILL); }
    for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) person(at(-32 + i*3.7 + 1.6*clubArtN(i, j + 60), 1.6 + j*1.7), 0, i + 5, j, fill);
    for (let i = 0; i <= 20; i++) { const x = -40 + i*4; r3Pole(m, x, -27.2, 0, 1.5, 0.12, wood, 5); if (i < 20) { bar([x, 1.35, -27.2], [x + 2, 1.1, -27.2], 0.05, white); bar([x + 2, 1.1, -27.2], [x + 4, 1.35, -27.2], 0.05, white); } }
    flag(-39, 0, -30); flag(39, 0, -30);
  } else if (cap === 1) { const [d, h] = tier('far', 30, 1.6, 0.9, 5, 1); roof('far', 30, 0.6, d + 0.2, high = h + 3.4, 4, brown); flag(-18.5, 0, -30, 1.2); flag(18.5, 0, -30, 1.2);
    for (let i = 0; i < 26; i++) { const x = (i%2 ? 1 : -1)*(19.5 + (i >> 1)*1.6); person([x, 0, -28.3 - 0.8*clubArtN(i, 9)], 0, i + 300, 2, fill*0.8); }
  } else if (cap === 2) { const [d, h] = tier('far', 58, 1.6, 0.9, 8, 2); roof('far', 58, 1, d + 0.2, high = h + 3.6, 7, dark); for (const x of [-21, -7, 7, 21]) flag(x, high, -35, 0.8); lamp(-36, -31, 15); lamp(36, -31, 15);
  } else {
    const low = big ? 6 : 5, up = big ? 7 : 5, stand = (side, w, two) => { let [d, h] = tier(side, w, 1.6, 0.9, two ? low : big ? 8 : 6, side.length*3 + (two ? 1 : 0)); if (two) [d, h] = tier(side, w, d - 1.6, h + 1.6, up, side.length*5 + 2, h + 0.1); if (side === 'near') { const at = sides.near[0], a = w/2; quad([at(-a, d + 0.05, 0), at(a, d + 0.05, 0), at(a, d + 0.05, h + 1.2), at(-a, d + 0.05, h + 1.2)], pale); for (const [y0, y1, c] of [[h - 0.6, h + 0.9, kit], [h + 0.9, h + 1.2, trim]]) quad([at(-a, d + 0.12, y0), at(a, d + 0.12, y0), at(a, d + 0.12, y1), at(-a, d + 0.12, y1)], c);
      for (let i = 0; i < 8; i++) { const x = -a + w*(i + 0.5)/8; quad([at(x - 1.7, d + 0.12, 0), at(x + 1.7, d + 0.12, 0), at(x + 1.7, d + 0.12, 3.6), at(x - 1.7, d + 0.12, 3.6)], dark); } return h; }   // the near one has no roof: the pitch is seen over it
      roof(side, w, two ? 5 : 2, d + 0.2, h + 3.4, Math.round(w/9), concrete); return h + 3.4; };
    high = stand('far', 76, true); stand('left', 44, false); stand('right', 44, false); if (big) stand('near', 76, false);
    for (const x of [-30, -11, 11, 30]) flag(x, high, -40, 0.8);
    for (const x of [-49, 49]) for (const z of [-33, 33]) lamp(x, z, big ? 21 : 17);
    if (big) { const y = high + 1.6, z = -36; box(-8, y, z - 0.8, 8, y + 7.6, z, dark); box(-7.4, y + 0.6, z, -0.6, y + 7, z + 0.1, kit, kit, 2); box(0.6, y + 0.6, z, 7.4, y + 7, z + 0.1, trim, trim, 2); box(-0.6, y + 0.6, z, 0.6, y + 7, z + 0.1, H('#0f3a2a')); for (const x of [-6, 6]) bar([x, high - 1, z - 0.4], [x, y, z - 0.4], 0.3, steel); }
  }
  // the ad boards along the far touchline: one for each the club has, no words on them
  const n = clamp(o.boards || 6, 1, 16); for (let i = 0; i < n; i++) { const x = (i - n/2)*5, c = [kit, white, H('#d2433a'), H('#2b6cb0'), yellow, H('#2f855a')][i%6], ink = i%6 === 1 || i%6 === 4 ? dark : white; box(x + 0.12, 0, -26, x + 4.88, 1.6, -25.7, c); box(x + 1.3, 0.6, -25.7, x + 3.7, 1, -25.62, ink); }
  // the posts, padded in the club's colour, and a small flag at each corner
  for (const x of [-30, 30]) { for (const z of [-2.2, 2.2]) { r3Pole(m, x, z, 0, 9.5, 0.17, white, 8); r3Pole(m, x, z, 0, 2, 0.5, kit, 10); } bar([x, 3.3, -2.2], [x, 3.3, 2.2], 0.14, white); }
  for (const x of [-40, 40]) for (const z of [-24.3, 24.3]) { r3Pole(m, x, z, 0, 2.1, 0.08, white, 5); quad([[x, 1.3, z], [x + 1.1, 1.3, z], [x + 1.1, 2.1, z], [x, 2.1, z]], kit, [0, 0, 0.3, 0, 0.3, 1, 0, 1], 1); }
  if (o.pitch === 5) for (const [x, z, s, t] of [[-36, -23, 1, 1], [36, -23, -1, 1], [-36, 23, 1, -1], [36, 23, -1, -1], [0, -23, 1, 1], [0, 23, -1, -1]]) {   // watered
    r3Pole(m, x, z, 0, 0.7, 0.16, dark, 6); for (let k = 0; k < 5; k++) { const a = 0.35 + 0.22*k, l = 7 + (k%2)*2.5, P = u => [x + s*l*u*Math.cos(a), 0.7 + 9.5*u*(1 - u) - 0.6*u, z + t*l*u*Math.sin(a)]; for (let i = 0; i < 7; i++) { const p = P(i/7), q = P((i + 1)/7); quad([p, q, [q[0], q[1] + 0.26, q[2]], [p[0], p[1] + 0.26, p[2]]], H('#e4f4fb'), [i/7, k, (i + 1)/7, k, (i + 1)/7, k, i/7, k], 5); } }
  }
  if (works.includes('pitch')) { box(6, 0.8, 5, 11, 2.2, 8, yellow); box(8.6, 2.2, 5.2, 10.8, 4.4, 7.8, glass, yellow); bar([6, 1.1, 6.5], [3, 1.1, 6.5], 0.15, dark); for (const [x, r, z0, z1] of [[2.6, 1.15, 4.6, 8.4], [7, 0.95, 4.7, 5.3], [7, 0.95, 7.7, 8.3], [10, 0.95, 4.7, 5.3], [10, 0.95, 7.7, 8.3]]) { r3Pole(m, x, z0, r, r, r, x < 5 ? steel : dark, 12, z1); for (const z of [z0, z1]) for (let i = 0; i < 12; i++) { const a = 6.2832*i/12, b = 6.2832*(i + 1)/12; quad([[x, r, z], [x + r*Math.cos(a), r + r*Math.sin(a), z], [x + r*Math.cos(b), r + r*Math.sin(b), z], [x, r, z]], x < 5 ? pale : steel); } } }   // the roller

  /* training, front left */
  const tx = -58, tz = 35, cones = (x, z, k) => { for (let i = 0; i < k; i++) cone(x + i*2.4, z, 0.6, 1.5, H('#ef7d32')); };
  if (o.train === 1) { box(tx - 4, 0, tz - 3, tx + 4, 3.4, tz + 3, wood); pitched(tx - 4, tx + 4, tz - 3, tz + 3, 3.4, 2, brown, wood); box(tx - 1, 0, tz + 3, tx + 1, 2.5, tz + 3.1, dark); cones(tx + 7, tz + 1, 3); }
  else if (o.train === 2) { box(tx - 7, 0, tz - 4, tx + 7, 4, tz + 4, wood); pitched(tx - 7, tx + 7, tz - 4, tz + 4, 4, 2.4, brown, wood); panes(tx - 6, tx + 2, 1.5, 1.5, tz + 4, 3); box(tx + 3, 0, tz + 4, tx + 5, 3, tz + 4.1, dark); for (let i = 0; i < 4; i++) r3Pole(m, tx + 9.5 + i*2, tz + 1, 0, 2.7, 0.7, i%2 ? trim : kit, 10); }   // tackle bags
  else if (o.train === 3) { const w = 9, d = 5.5, y = 4.6, A = i => { const a = Math.PI*i/10; return [tz - (d + 0.4)*Math.cos(a), y + 3.4*Math.sin(a)]; }; box(tx - w, 0, tz - d, tx + w, y, tz + d, pale); for (let i = 0; i < 10; i++) { const p = A(i), q = A(i + 1); quad([[tx - w - 0.5, p[1], p[0]], [tx + w + 0.5, p[1], p[0]], [tx + w + 0.5, q[1], q[0]], [tx - w - 0.5, q[1], q[0]]], kit); for (const x of [tx - w, tx + w]) quad([[x, y, tz], [x, p[1], p[0]], [x, q[1], q[0]], [x, y, tz]], pale); } panes(tx - 8, tx + 3, 1.6, 1.9, tz + d, 4); box(tx + 4.5, 0, tz + d, tx + 7.5, 3.4, tz + d + 0.1, dark); cones(tx + 11.5, tz + 2, 2); }
  else { box(tx - 11, 0, tz - 6, tx + 9, 8, tz + 6, wall, concrete); box(tx - 11.3, 7.2, tz - 6.3, tx + 9.3, 8.4, tz + 6.3, kit, concrete); box(tx - 11.3, 8.4, tz - 6.3, tx + 9.3, 8.7, tz + 6.3, trim, concrete); box(tx - 8, 8.7, tz - 3, tx - 4, 9.7, tz, steel); for (const y of [1.3, 4.6]) panes(tx - 10.3, tx + 4, y, 1.9, tz + 6, 6); box(tx + 5, 0, tz + 6, tx + 8, 3.6, tz + 6.1, dark); box(tx + 4.4, 3.7, tz + 6, tx + 8.6, 4.1, tz + 8, trim);
    if (o.train === 5) { const x0 = tx - 11, x1 = tx + 9, z0 = tz + 8, z1 = tz + 18, y = 0.06; box(x0, 0, z0, x1, y, z1, H('#58b04a')); for (const z of [z0 + 0.4, z1 - 0.7]) box(x0 + 0.4, y, z, x1 - 0.4, y + 0.03, z + 0.3, white); for (const x of [x0 + 0.4, tx, x1 - 0.7]) box(x, y, z0 + 0.4, x + 0.3, y + 0.03, z1 - 0.4, white); lamp(x0 - 1, z1 + 1, 9); lamp(x1 + 1, z0 - 1, 9); for (const z of [z0 + 4, z0 + 7]) r3Pole(m, x0 + 2, z, 0, 5, 0.12, white, 6); bar([x0 + 2, 2, z0 + 4], [x0 + 2, 2, z0 + 7], 0.1, white); }   // its own lit pitch
    else cones(tx + 11.5, tz + 5, 2); }
  if (works.includes('train')) { const w = [0, 4.8, 7.8, 9.8, 12][Math.min(4, o.train)], d = [0, 3.8, 4.8, 6.3, 7.2][Math.min(4, o.train)]; frame(tx - w, 0, tz - d, tx + (o.train > 3 ? 10 : w), [0, 5, 6, 8, 9][Math.min(4, o.train)], tz + d); }

  /* medical, front right */
  const mx = 57, mz = 35;
  if (o.med === 1) { for (const z of [mz - 3, mz + 3]) quad([[mx - 3.6, 0, z], [mx + 3.6, 0, z], [mx, 4.6, z], [mx, 4.6, z]], white); for (const s of [-1, 1]) quad([[mx + 3.6*s, 0, mz - 3], [mx + 3.6*s, 0, mz + 3], [mx, 4.6, mz + 3], [mx, 4.6, mz - 3]], white); quad([[mx - 0.9, 0, mz + 3.05], [mx + 0.9, 0, mz + 3.05], [mx, 2.3, mz + 3.05], [mx, 2.3, mz + 3.05]], dark); cross(mx, 3.1, mz + 3.02, 0.2); r3Pole(m, mx + 5.4, mz + 2, 0, 3.4, 0.1, pale, 6); box(mx + 4.4, 2.2, mz + 1.9, mx + 6.4, 4.2, mz + 2.1, white); cross(mx + 5.4, 3.2, mz + 2.1, 0.24); }
  else if (o.med === 2) { box(mx - 4.4, 0, mz - 3, mx + 4.4, 3.8, mz + 3, H('#e3ddcb')); pitched(mx - 4.4, mx + 4.4, mz - 3, mz + 3, 3.8, 1.9, H('#5f7d6c'), H('#e3ddcb')); panes(mx - 3.8, mx - 1, 1.4, 1.5, mz + 3, 1); box(mx + 1.9, 0, mz + 3, mx + 3.7, 2.8, mz + 3.1, dark); cross(mx + 0.5, 2.3, mz + 3, 0.3); }
  else if (o.med === 3) { box(mx - 7, 0, mz - 4, mx + 7, 4.6, mz + 4, H('#f2efe6')); box(mx - 7.6, 4.6, mz - 4.6, mx + 7.6, 5.3, mz + 4.6, steel); panes(mx - 6.4, mx - 1.6, 1.6, 1.7, mz + 4, 2); box(mx + 3.4, 0, mz + 4, mx + 5.8, 3.2, mz + 4.1, dark); cross(mx + 1, 2.6, mz + 4, 0.42); crossUp(mx, 5.3, mz, 0.7); }
  else if (o.med >= 4) { box(mx - 9, 0, mz - 5.5, mx + 9, 7.6, mz + 5.5, H('#f2f4f0')); box(mx - 9.3, 7.2, mz - 5.8, mx + 9.3, 8.1, mz + 5.8, green, concrete); for (const y of [1.3, 4.5]) { panes(mx - 8.4, mx - 3, y, 1.7, mz + 5.5, 2); panes(mx + 3, mx + 8.4, y, 1.7, mz + 5.5, 2); } box(mx - 1.8, 0, mz + 5.5, mx + 1.8, 3.2, mz + 5.6, dark); box(mx - 2.6, 3.3, mz + 5.5, mx + 2.6, 3.7, mz + 7.5, steel); cross(mx, 5.4, mz + 5.5, 0.5); crossUp(mx, 8.1, mz, 1);
    if (o.med === 5) { box(mx + 9, 0, mz - 4.5, mx + 16, 5.2, mz + 4, H('#dfe6e1')); box(mx + 8.8, 5, mz - 4.8, mx + 16.3, 5.8, mz + 4.3, green, concrete); panes(mx + 10, mx + 15.4, 1.5, 1.8, mz + 4, 2);   // a wing, and an ambulance
      const x = mx + 4, z = mz + 9; box(x, 0.8, z - 1.6, x + 5.4, 4.1, z + 1.6, white); box(x + 5.4, 0.8, z - 1.6, x + 7.6, 2.9, z + 1.6, white); box(x + 5.5, 2, z - 1.5, x + 7.3, 3.5, z + 1.5, glass, white); box(x, 1.6, z + 1.6, x + 7.6, 2, z + 1.66, green); box(x, 1.6, z - 1.66, x + 7.6, 2, z - 1.6, green); cross(x + 2.7, 3, z + 1.6, 0.24); crossUp(x + 2.7, 4.1, z, 0.35); box(x + 4.2, 4.1, z - 1.1, x + 5, 4.6, z + 1.1, H('#2b6cb0'), H('#6aa8ea'), 2); for (const a of [x + 1.3, x + 6.2]) r3Pole(m, a, z - 1.7, 0.8, 0.8, 0.8, dark, 10, z + 1.7); } }
  if (works.includes('med')) { const w = [0, 4.6, 5.4, 8.4, 10.2, 10.2][o.med], d = [0, 4, 4.2, 5.4, 6.8, 6.8][o.med]; frame(mx - w, 0, mz - d, o.med === 5 ? mx + 17.2 : mx + w, [0, 5, 5.5, 5.8, 8.6, 8.6][o.med], mz + d); }
  if (works.includes('cap')) { if (cap === 0) frame(-14, 0, -40, 14, 6, -29); else { const w = cap === 1 ? 17 : cap === 2 ? 31 : 40; frame(-w, 0, cap === 1 ? -38.5 : cap === 2 ? -43 : big ? -48 : -44.5, w, high + 1.6, cap === 1 ? -36.8 : cap === 2 ? -41.3 : big ? -46.4 : -43); for (const s of [-1, 1]) frame(s > 0 ? w : -w - 2, 0, cap === 1 ? -36 : -40, s > 0 ? w + 2 : -w, high + 1, -28.5); } }

  /* what is round it: trees where the stands leave room, and low hills */
  const round = []; for (let i = 0; i < 64; i++) { const a = 6.2832*(i + 0.7*clubArtN(i, 3))/64, r = 138 + 40*clubArtN(i, 8), x = r*Math.cos(a), z = r*Math.sin(a); round.push([x, z, 1.5 + 0.9*clubArtN(i, 21)]); }
  if (cap < 3) for (const [x, z] of [[-52, -30], [-60, -22], [-56, -6], [-63, 8], [52, -30], [61, -20], [56, -5], [64, 9]]) round.push([x, z, 1.05]);
  if (cap < 2) for (const x of [-34, -25, -12, 3, 15, 27, 37]) round.push([x + 2*clubArtN(x + 50, 4), -49 - 5*clubArtN(x + 50, 6), 1.3]);
  for (const [x, z, s] of round) tree(x, z, s);
  for (let i = 0; i < 48; i++) { const h = k => 9 + 13*clubArtN(k%48, 77) + 5*Math.sin(k%48*0.52), p = (k, y, r) => [r*Math.cos(6.2832*k/48), y, r*Math.sin(6.2832*k/48)], c = H(i%3 ? '#6d9a72' : '#7ba57c'); quad([p(i, -1, 235), p(i + 1, -1, 235), p(i + 1, h(i + 1), 285), p(i, h(i), 285)], c, G3_HILL); }
  return { data:new Float32Array(m.d), folk:new Float32Array(folk), people:folk.length/11, high };
}
function g3Man() {                                          // one of the crowd: a round-shouldered body and a head. u: 0 the coat, 1 the skin
  const m = r3Set(), n = 6, ring = (y, r, d) => Array.from({ length:n + 1 }, (_, i) => [r*Math.cos(6.2832*i/n), y, d*Math.sin(6.2832*i/n)]), rows = [[[0, 0.42, 0.3], [1.05, 0.5, 0.34], 0], [[1.05, 0.5, 0.34], [1.35, 0.2, 0.18], 0], [[1.3, 0.2, 0.2], [1.58, 0.33, 0.33], 1], [[1.58, 0.33, 0.33], [1.86, 0.28, 0.28], 1], [[1.86, 0.28, 0.28], [2, 0, 0], 1]];
  for (const [a, b, k] of rows) { const p = ring(...a), q = ring(...b); for (let i = 0; i < n; i++) { const c = 6.2832*(i + 0.5)/n; r3Quad(m, [p[i], p[i + 1], q[i + 1], q[i]], r3Unit([Math.cos(c), (a[1] - b[1])*0.9 + (k && a[0] > 1.8 ? 0.8 : 0), Math.sin(c)]), [k, 0, 0]); } }
  return new Float32Array(m.d);
}

/* ---------- the shaders: the replay's light and sky, and a pitch of five kinds ---------- */
const G3_LIGHT = R3_LIGHT.replace('n*.025', 'n*.17');       // the model is bigger than a man: its shadows start further off
const G3_FOLK = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=4) in vec4 iAt;layout(location=5) in vec4 iCoat;layout(location=6) in vec3 iSkin;
uniform mat4 uView;uniform float uTime;vec3 place(out vec3 n){float c=cos(iAt.w),s=sin(iAt.w),k=.92+.16*iCoat.w;n=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s);vec3 p=aP*k;p.y+=max(0.,sin(uTime*(1.4+iCoat.w)+iCoat.w*50.)-.72)*.7;return iAt.xyz+vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}`;
const G3_SHADERS = {
  set:[R3_HEAD_GLSL + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec3 aU;uniform mat4 uView;uniform float uTime;out vec3 vW,vN,vC,vU;
void main(){vW=aP;vN=aN;vC=aC;vU=aU;if(aU.z>.5&&aU.z<1.5){float a=aU.x*5.-uTime*3.4+aP.x*.7;vW.z+=sin(a)*.42*aU.x;vW.y+=sin(a*.7+1.)*.12*aU.x;vN=normalize(vec3(-cos(a)*.55,.12,1.));}gl_Position=uView*vec4(vW,1.);}`,
  R3_HEAD_GLSL + G3_LIGHT + `in vec3 vW,vN,vC,vU;out vec4 o;uniform float uTime;
void main(){vec3 V=normalize(uEye-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;
 if(vU.z>1.5&&vU.z<2.5){o=vec4(tone(vC*1.25),1.);return;}
 if(vU.z>4.5&&fract(vU.x*4.-uTime*1.5+vU.y*.37)>.55)discard;
 float s=mix(1.,lit(vW,n),uShade),d=max(0.,dot(n,uSun))*s;vec3 c=vC*(mix(uBounce,uSky,n.y*.5+.5)*.80+uSunC*.60*d);o=vec4(tone(haze(c,vW)),1.);}`],
  folk:[R3_HEAD_GLSL + G3_FOLK + 'out vec3 vW,vN,vC;void main(){vW=place(vN);vC=mix(iCoat.rgb,iSkin,aC.x);gl_Position=uView*vec4(vW,1.);}',
  R3_HEAD_GLSL + G3_LIGHT + 'in vec3 vW,vN,vC;out vec4 o;void main(){vec3 n=normalize(vN);float s=mix(1.,lit(vW,n),uShade);o=vec4(tone(haze(vC*(mix(uBounce,uSky,n.y*.5+.5)*.95+uSunC*.70*max(0.,dot(n,uSun)*.8+.2)*s),vW)),1.);}'],
  folkShade:[R3_HEAD_GLSL + G3_FOLK + 'void main(){vec3 n;gl_Position=uView*vec4(place(n),1.);}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(1.);}'],
  setShade:R3_SHADERS.setShade, sky:R3_SHADERS.sky,
  turf:[R3_SHADERS.turf[0], R3_HEAD_GLSL + R3_NOISE + G3_LIGHT + `in vec3 vW;out vec4 o;uniform float uPitch,uCap;
float ln(float d,float w,float f){return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,3.*w/f);}
void main(){vec2 p=vW.xz,f=max(fwidth(p),vec2(1e-4)),q=abs(p);bool on=q.x<40.&&q.y<24.;vec3 c=vec3(.085,.195,.052)*(.86+.28*n2(p*.09)+.12*n2(p*.7));
 float n=n2(p*.13+3.)*.62+n2(p*.42)*.38,fine=n2(p*2.6);
 if(on){c=uPitch<1.5?vec3(.150,.185,.052):uPitch<2.5?vec3(.088,.200,.050):vec3(.052,.205,.045);c*=.92+.16*fine;
  if(uPitch<2.5){float mid=1.-smoothstep(6.,24.,q.y),k=uPitch<1.5?smoothstep(.50,.60,n+.17*mid):smoothstep(.64,.72,n+.10*mid);c=mix(c,vec3(.165,.098,.043)*(.75+.5*fine),k*.92);}
  if(uPitch>3.5)c*=mod(floor((p.x+40.)/5.),2.)<.5?1.34:.86;
  if(uPitch>4.5)c*=mod(floor((p.y+24.)/6.),2.)<.5?1.36:.74;
  float w=max(ln(q.x-39.8,.15,f.x),ln(q.y-23.8,.15,f.y));w=max(w,max(ln(q.x-30.,.15,f.x),ln(p.x,.15,f.x)));w=max(w,ln(q.x-16.,.13,f.x));w=max(w,ln(q.x-7.,.12,f.x)*step(mod(p.y+24.,4.),2.));w=max(w,ln(q.y-19.,.12,f.y)*step(mod(p.x+40.,5.),1.6)*step(q.x,30.));
  c=mix(c,vec3(.86,.87,.82),w*(uPitch<1.5?.55:.95));}
 else if(uCap>2.5&&q.x<63.&&q.y<47.)c=mix(vec3(.30,.32,.32),vec3(.36,.38,.37),fine)*(q.x<43.&&q.y<27.?.8:1.);
 else if(q.y>28.&&p.y>0.){float road=min(abs(p.y-59.-2.*sin(p.x*.05)),min(length(vec2(max(0.,abs(q.x-57.5)-1.6),max(0.,abs(p.y-50.)-8.)))+1.2,99.));if(uCap<2.5||q.y>=47.)c=mix(vec3(.42,.36,.25)*(.85+.3*fine),c,smoothstep(1.9,2.4,road));}
 float s=mix(1.,lit(vW,vec3(0.,1.,0.)),uShade);c*=uSky*.95+uSunC*.52*s;o=vec4(tone(haze(c,vW)),1.);}`],
};

/* The full setting: leaves with gaps between them, walls and roofs that have seen weather, windows with the sky in them, the pitch's grain and the
   sheen of its stripes, the dark at the foot of things, and the shadows of clouds going over */
const G3_FINE_LIGHT = R3_FINE_LIGHT.replace('n*.025', 'n*.17') + 'uniform sampler2D uNoise;float cloud(vec2 p,float t){p+=vec2(t*.8,t*.3);p+=14.*sin(p.yx*.031+vec2(1.,2.));float c=sin(p.x*.040+p.y*.013)+sin(p.y*.047-p.x*.017+2.)+.5*sin(p.x*.093+p.y*.071+4.);return 1.-.50*smoothstep(.15,.95,c);}\n';
const G3_CLOUDY = src => src.replace('uniform float uTime;', 'uniform float uTime;out float vSun;' + G3_FINE_LIGHT.slice(G3_FINE_LIGHT.indexOf('uniform sampler2D uNoise'))).replace(/gl_Position=/, 'vSun=cloud(vW.xz,uTime);gl_Position=');   // for what stands, the clouds at its corners are enough
const G3_FULL_SHADERS = {
  set:[G3_CLOUDY(G3_SHADERS.set[0]), R3_HEAD_GLSL + G3_FINE_LIGHT + `in vec3 vW,vN,vC,vU;in float vSun;out vec4 o;uniform float uTime;
void main(){vec3 V=normalize(uEye-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;
 if(vU.z>1.5&&vU.z<2.5){o=vec4(tone(vC*1.25),1.);return;}
 if(vU.z>4.5&&fract(vU.x*4.-uTime*1.5+vU.y*.37)>.55)discard;
 vec3 b=vC;float ao=1.,thin=0.,env=0.;
 if(vU.z<.5){vec2 q=n.y>.6?vW.xz:vec2(vW.x+vW.z,vW.y);
  if(vU.x>2.5)env=1.;
  else if(vU.x>1.5){vec4 t=texture(uNoise,vW.xz*.021);b*=.74+.52*t.r;b=mix(b,b*vec3(1.22,1.05,.72),t.a*.45);}
  else if(vU.x>.5){vec4 t=texture(uNoise,vec2(vW.x+vW.y*.6,vW.z+vW.y*.8)*.115);b*=(.30+1.35*t.r)*(.60+.8*t.g);b=mix(b,b*vec3(1.35,1.1,.6),t.a*.6);n=normalize(n+vec3(t.r-.5,t.a-.5,t.g-.5)*1.5);thin=.7;}
  else{vec4 t=texture(uNoise,q*vec2(.13,.045));b*=(.80+.30*t.r)*(.90+.16*t.g);env=n.y>.6?.0:.05;
   if(n.y>.5&&vW.y>5.){float w=fwidth(q.x)*1.1;b*=1.-.16*smoothstep(.36,.5,abs(fract(q.x*.8)-.5))*clamp(1.6-w*1.6,0.,1.);}}
  ao=mix(.58,1.,smoothstep(0.,2.6,vW.y+(n.y>.6?2.6:0.)));}
 float s=mix(1.,lit(vW,n),uShade)*vSun,d=max(0.,dot(n,uSun))*s;vec3 c=b*(mix(uBounce,uSky,n.y*.5+.5)*.80*ao+uSunC*.62*d);
 if(thin>0.){float back=max(dot(-V,uSun)*.5+.5,0.);c+=b*uSunC*vec3(.8,1.,.3)*thin*back*back*.30*s;}
 if(env>0.){float f=1.-max(dot(n,V),0.);vec3 R=reflect(-V,n);c=mix(c,mix(uFogC*.75,uSky*1.1,smoothstep(0.,.5,R.y)),clamp(env*(.28+.7*f*f*f),0.,1.));float h=max(dot(R,uSun),0.);h*=h;h*=h;h*=h;h*=h;c+=uSunC*h*env*.8*s;}
 o=vec4(tone(haze(c,vW)),1.);}`],
  folk:[G3_SHADERS.folk[0].replace('out vec3 vW,vN,vC;', 'out vec3 vW,vN,vC;out float vUp;').replace('vW=place(vN);', 'vW=place(vN);vUp=aP.y;'),
  R3_HEAD_GLSL + G3_FINE_LIGHT + 'in vec3 vW,vN,vC;in float vUp;out vec4 o;void main(){vec3 n=normalize(vN);float s=mix(1.,lit(vW,n),uShade),ao=mix(.42,1.,smoothstep(0.,1.3,vUp))*mix(1.,.8,smoothstep(1.42,1.30,vUp)*step(1.2,vUp));o=vec4(tone(haze(vC*(mix(uBounce,uSky,n.y*.5+.5)*.95*ao+uSunC*.74*max(0.,dot(n,uSun)*.8+.2)*s),vW)),1.);}'],
  turf:[G3_CLOUDY(R3_HEAD_GLSL + 'layout(location=0) in vec2 aP;uniform mat4 uView;uniform float uTime;out vec3 vW;out vec4 vBig;void main(){vW=vec3(aP.x,0.,aP.y);vBig=textureLod(uNoise,aP*.0125,0.);gl_Position=uView*vec4(vW,1.);}'), R3_HEAD_GLSL + G3_FINE_LIGHT + `in vec3 vW;in float vSun;in vec4 vBig;out vec4 o;uniform float uPitch,uCap;
float ln(float d,float w,float f){return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,3.*w/f);}
void main(){vec2 p=vW.xz,f=max(fwidth(p),vec2(1e-4)),q=abs(p);bool on=q.x<40.&&q.y<24.;vec3 V=normalize(uEye-vW);
 float lod=log2(max(f.x,f.y)*256.);vec4 mid=textureLod(uNoise,p*.047+.3,max(0.,lod-4.4)),tip=vec4(.5);
 vec3 c;float grain=1.,gloss=0.;
 if(on){tip=textureLod(uNoise,p*.33,max(0.,lod-1.9));grain=.72+.56*tip.b;c=uPitch<1.5?vec3(.150,.185,.052):uPitch<2.5?vec3(.088,.200,.050):vec3(.052,.205,.045);c*=.76+.48*mid.r;
  vec2 way=normalize(V.xz);
  if(uPitch<2.5){float play=(1.-smoothstep(4.,25.,q.y))*(1.-.5*smoothstep(26.,38.,q.x)),n=mid.a*.62+tip.r*.38+.26*play-(uPitch<1.5?.62:.72);c=mix(c,c*vec3(1.55,1.12,.7),smoothstep(-.16,.0,n)*.75);float k=smoothstep(-.01,.09,n);c=mix(c,vec3(.150,.094,.045)*(.55+.9*tip.g),k*.94);grain=mix(grain,.85+.3*tip.g,k);}
  if(uPitch>3.5){float m=mod(floor((p.x+40.)/5.),2.)<.5?1.:-1.;c*=m>0.?1.34:.84;c*=1.+m*.16*way.x;gloss=.5+.5*m;}
  if(uPitch>4.5){float m=mod(floor((p.y+24.)/6.),2.)<.5?1.:-1.;c*=m>0.?1.32:.76;c*=1.+m*.12*way.y;}
  float post=length(vec2(q.x-30.,p.y*.8));c=mix(c,vec3(.150,.105,.050)*(.7+.6*tip.g),(1.-smoothstep(.8,4.2,post+2.2*mid.a))*(uPitch<2.5?.9:uPitch<3.5?.6:.28));c*=1.-.35*(1.-smoothstep(.3,1.6,length(vec2(q.x-30.,q.y-2.2))));
  float w=max(ln(q.x-39.8,.15,f.x),ln(q.y-23.8,.15,f.y));w=max(w,max(ln(q.x-30.,.15,f.x),ln(p.x,.15,f.x)));w=max(w,ln(q.x-16.,.13,f.x));w=max(w,ln(q.x-7.,.12,f.x)*step(mod(p.y+24.,4.),2.));w=max(w,ln(q.y-19.,.12,f.y)*step(mod(p.x+40.,5.),1.6)*step(q.x,30.));
  c=mix(c,vec3(.86,.87,.82),w*(uPitch<1.5?.55:.95)*(uPitch<2.5?.55+.45*tip.g:1.));grain=mix(grain,1.,w);}
 else if(uCap>2.5&&q.x<63.&&q.y<47.){tip=textureLod(uNoise,p*.33,max(0.,lod-1.9));c=mix(vec3(.27,.29,.29),vec3(.38,.40,.39),mid.r)*(q.x<43.&&q.y<27.?.8:1.);vec2 e=abs(fract(p/3.)-.5);c*=1.-.14*smoothstep(.47,.5,max(e.x,e.y));grain=.93+.14*tip.g;}
 else{vec4 big=vBig;c=vec3(.078,.180,.046)*(.50+.62*big.r+.42*mid.r);c=mix(c,c*vec3(1.55,1.14,.66),smoothstep(.48,.80,big.a)*.7);grain=.80+.40*mid.g;
  if(q.y>28.&&p.y>0.){float road=min(abs(p.y-59.-2.*sin(p.x*.05)),min(length(vec2(max(0.,abs(q.x-57.5)-1.6),max(0.,abs(p.y-50.)-8.)))+1.2,99.))+.5*(mid.g-.5);if(uCap<2.5||q.y>=47.){c=mix(c,c*vec3(1.35,1.1,.75),1.-smoothstep(2.4,5.,road));float r=1.-smoothstep(1.8,2.4,road);c=mix(c,vec3(.40,.34,.24)*(.62+.76*mid.g),r);}}}
 c*=grain;
 float s=mix(1.,lit(vW,vec3(0.,1.,0.)),uShade)*vSun;vec2 g=(mid.ra-.5)*.34;float nl=max(dot(normalize(vec3(g.x,1.,g.y)),uSun),0.)/uSun.y;c*=uSky*.82+uSunC*.64*s*nl;
 float fr=1.-max(V.y,0.);c+=uSky*fr*fr*fr*(.05+.07*gloss);o=vec4(tone(haze(c,vW)),1.);}`],
};
function g3Programs(gl, s) {                                // made as they are wanted: the full setting's, or the cheap one's where this phone is slow or will not have them
  if (g3Fine() && !s.fine) try { s.fine = Object.fromEntries(Object.entries(G3_FULL_SHADERS).map(([k, v]) => [k, r3Program(gl, v)])); s.noise = r3DetailTexture(gl, r3DetailData().noise); } catch (e) { if (gl.isContextLost()) throw e; G3.plain = true; G3.why = String(e && e.message || e); s.fine = null; }
  s.P ||= {}; for (const [k, v] of Object.entries(G3_SHADERS)) if (!s.P[k] && !(g3Fine() && G3_FULL_SHADERS[k])) s.P[k] = r3Program(gl, v);
  return g3Fine() ? { ...s.P, ...s.fine } : s.P;
}

/* ---------- the camera ---------- */
function g3Camera(at, high, cap, aspect, train = 1) {                  // at: how far round from the near side. train: it stands back as the training centre grows. It rises to look over a stand that is in the way
  const behind = Math.max(0, -Math.cos(at)), side = Math.abs(Math.sin(at)), lift = (cap === 4 ? 0.44 : 0.35 + (cap === 3 ? 0.07*side : 0)) + 0.012*high*r3Smooth(behind), fov = 0.56, tan = Math.tan(fov/2), wide = 74 - 10*side, far = Math.max([114, 114, 116, 124, 125, 127][train], wide/(tan*aspect)*0.98 + [16, 16, 18, 27, 28, 31][train]), on = [0, 3, (train === 5 ? 8 : 5) + 3*Math.cos(at)];
  return { eye:[on[0] + Math.sin(at)*Math.cos(lift)*far, on[1] + Math.sin(lift)*far, on[2] + Math.cos(at)*Math.cos(lift)*far], at:on, fov };
}

/* ---------- the stage and a frame ---------- */
const G3_SUN = r3Unit([-0.52, 0.80, 0.50]), G3_SHADOW = 2048;
function g3Stage(o) {                                       // the ground as it stands: made once, its shadows too, as nothing in it moves but flags, water and a few of the crowd
  const gl = G3.gl, s = G3.stage || {}, P = g3Programs(gl, s), model = g3Model(o);
  for (const b of [s.set, s.folk]) if (b) { gl.deleteVertexArray(b.vao); gl.deleteBuffer(b.buf); if (b.who) gl.deleteBuffer(b.who); }
  s.set = r3Buffer(gl, model.data, [3, 3, 3, 3]); s.folk = r3Buffer(gl, g3Man(), [3, 3, 3, 3]); s.people = model.people; s.high = model.high; s.o = o;
  s.folk.who = gl.createBuffer(); gl.bindVertexArray(s.folk.vao); gl.bindBuffer(gl.ARRAY_BUFFER, s.folk.who); gl.bufferData(gl.ARRAY_BUFFER, model.folk, gl.STATIC_DRAW);
  [[4, 4, 0], [5, 4, 16], [6, 3, 32]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, at); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
  s.sheet ||= r3Buffer(gl, new Float32Array(Array.from({ length:784 }, (_, i) => { const at = k => { const u = k/14 - 1; return 300*Math.sign(u)*Math.abs(u)**1.5; }, j = Math.floor(i/28), x = at(i%28), z = at(j), X = at(i%28 + 1), Z = at(j + 1); return [x, z, X, z, X, Z, x, z, X, Z, x, Z]; }).flat()), [2]); s.square ||= r3Buffer(gl, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), [2]);
  if (!s.shadow) {
    const t = s.shadow = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, G3_SHADOW, G3_SHADOW);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    s.to = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, s.to); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no shadow buffer');
  }
  s.sunM = r3Times(r3Box(92, 74, 20, 330), r3Look(G3_SUN.map((v, i) => v*170 + (i === 2 ? 6 : 0)), [0, 0, 6]).m);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, s.to); gl.viewport(0, 0, G3_SHADOW, G3_SHADOW); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  gl.useProgram(P.setShade.p); gl.uniformMatrix4fv(P.setShade.at.uView, false, s.sunM); gl.uniformMatrix4fv(P.setShade.at.uModel, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.bindVertexArray(s.set.vao); gl.drawArrays(gl.TRIANGLES, 0, s.set.n);
  gl.useProgram(P.folkShade.p); gl.uniformMatrix4fv(P.folkShade.at.uView, false, s.sunM); gl.uniform1f(P.folkShade.at.uTime, 0); gl.bindVertexArray(s.folk.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.folk.n, s.people);
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
  return G3.stage = s;
}
const g3Size = r => Math.round(r.width) + 'x' + Math.round(r.height);
function g3Paint(time) {
  const gl = G3.gl, s = G3.stage, P = g3Programs(gl, s), fine = g3Fine(), grade = LOOK3D.grade ? R3_GRADES.day : { sat:1, tint:[1, 1, 1], punch:0 }, c = G3.canvas, r = c.getBoundingClientRect(), size = R3_SCALES[G3.scale]*Math.min(2, window.devicePixelRatio || 1), W = Math.max(2, Math.round(r.width*size)), H = Math.max(2, Math.round(r.height*size)), sky = R3_SKIES.day;
  if (r.width < 2 || r.height < 2) return false;
  G3.size = g3Size(r);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const cam = g3Camera(G3.at, s.high, s.o.cap, W/H, s.o.train), look = r3Look(cam.eye, cam.at), tan = Math.tan(cam.fov/2), view = r3Times(r3Lens(cam.fov, W/H, 2, 620), look.m);
  const use = pr => { const set = (k, kind, ...v) => { if (pr.at[k]) gl[kind](pr.at[k], ...v); }; gl.useProgram(pr.p); set('uView', 'uniformMatrix4fv', false, view); set('uSunM', 'uniformMatrix4fv', false, s.sunM); set('uEye', 'uniform3fv', cam.eye); set('uSun', 'uniform3fv', G3_SUN); set('uSunC', 'uniform3fv', sky.sun); set('uSky', 'uniform3fv', sky.sky); set('uBounce', 'uniform3fv', sky.bounce); set('uFogC', 'uniform3fv', r3Hex(sky.low)); set('uFog', 'uniform1f', fine ? 0.0004 : 0.0006); set('uShade', 'uniform1f', 1); set('uShadow', 'uniform1i', 0); set('uTime', 'uniform1f', time); if (fine) { set('uNoise', 'uniform1i', 1); set('uTint', 'uniform3fv', grade.tint); set('uPunch', 'uniform2f', grade.sat, grade.punch); } return set; };
  gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearColor(0.6, 0.78, 0.85, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (fine) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.noise); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.shadow);
  use(P.set); gl.bindVertexArray(s.set.vao); gl.drawArrays(gl.TRIANGLES, 0, s.set.n);
  use(P.folk); gl.bindVertexArray(s.folk.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, s.folk.n, s.people);
  let set = use(P.turf); set('uPitch', 'uniform1f', s.o.pitch); set('uCap', 'uniform1f', s.o.cap); gl.bindVertexArray(s.sheet.vao); gl.drawArrays(gl.TRIANGLES, 0, s.sheet.n);
  set = use(P.sky); const flat = k => hexRgb(k).map(v => v/255); set('uF', 'uniform3fv', look.f); set('uR', 'uniform3fv', look.s.map(v => v*tan*W/H)); set('uU', 'uniform3fv', look.u.map(v => v*tan)); set('uTop', 'uniform3fv', flat(sky.top)); set('uLow', 'uniform3fv', flat(sky.low)); set('uCloud', 'uniform1f', sky.cloud);
  gl.depthMask(false); gl.bindVertexArray(s.square.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true); gl.bindVertexArray(null);
  return !gl.isContextLost();
}

/* ---------- on the screen ---------- */
function g3Close() {                                        // the memory given back; the flat picture is there underneath
  const gl = G3.gl, c = G3.canvas;
  cancelAnimationFrame(G3.raf); clearInterval(G3.watch); Object.assign(G3, { gl:null, canvas:null, box:null, stage:null, key:'', raf:0, watch:0, held:null, spin:0, still:0, last:0, frames:0 }); G3.gaps.length = 0;
  if (c) c.remove();
  if (gl) try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) { /* it has gone already */ }
}
const g3Fail = why => { G3.why = String(why && why.message || why); G3.off = true; g3Close(); return false; };
const g3Seen = () => !!(G3.box && G3.box.isConnected && !G3.box.closest('[hidden]'));
function g3Slow(gap) {                                      // the replay's rule: a slow phone gets a smaller picture, and one slow even then the flat one
  const G = G3.gaps; if (G.push(gap) < 15 && (G.length < 5 || G.reduce((a, b) => a + b, 0) < 1500)) return false;
  const pace = G.sort((a, b) => a - b)[G.length >> 1]; G.length = 0;
  if (pace <= REPLAY3D.drop + 8) return false;              // it is held to 30 a second here
  if (pace > REPLAY3D.slow*3 || (G3.scale === R3_SCALES.length - 1 && pace > REPLAY3D.slow)) return true;
  G3.plain = true;                                          // the cheap setting (src/look-3d.js), and a smaller picture with it
  if (G3.scale < R3_SCALES.length - 1) G3.scale++;
  return false;
}
function g3Frame(now) {
  G3.raf = 0;
  if (!G3.gl) return;
  if (!g3Seen()) { g3Close(); return; }
  if (document.hidden || uprightPhone.matches) { G3.last = 0; G3.raf = requestAnimationFrame(g3Frame); return; }
  if (G3.last && now - G3.last < 1000/GROUND3D.fps - 4) { G3.raf = requestAnimationFrame(g3Frame); return; }
  const gap = G3.last ? now - G3.last : 0, dt = Math.min(0.1, gap/1000); G3.last = now;
  if (!RM && G3.frames > 2 && g3Slow(gap)) { g3Fail('too slow'); return; }
  if (!G3.held) { if (Math.abs(G3.spin) > 0.01 && !RM) { G3.at += G3.spin*dt; G3.spin *= Math.exp(-3*dt); } else if (!RM) { G3.still = Math.max(0, G3.still - dt); G3.at += GROUND3D.lap*dt*(1 - Math.min(1, G3.still)); } }
  try { if (g3Paint(RM ? 1.3 : now/1000)) { G3.frames++; G3.canvas.style.opacity = '1'; } } catch (e) { g3Fail(e); return; }
  if (!RM) G3.raf = requestAnimationFrame(g3Frame);
}
const g3Ask = () => { if (!G3.raf && G3.gl) G3.raf = requestAnimationFrame(g3Frame); };
const g3Drop = () => { if (!G3.held) return; G3.held = null; G3.spin = 0; G3.still = GROUND3D.wait; g3Ask(); };   // the finger has gone without a word: another app, or the page put away
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('blur', g3Drop);
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => { if (document.hidden) g3Drop(); });
function g3Canvas() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha:false, antialias:true, depth:true, stencil:false });
  if (!gl) return g3Fail('no WebGL 2');
  c.className = 'wk-3d'; c.setAttribute('aria-hidden', 'true'); c.style.opacity = '0';
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G3.gl !== gl) return; const box = G3.box, o = G3.stage?.o; if (++G3.lost > 2) G3.off = true; g3Close(); if (!G3.off && o) setTimeout(() => { if (box.isConnected && !G3.gl) g3Show(box, o); }, 400); });   // a phone may take it back: the flat picture, then once more
  // a finger, or the mouse, turns it; a swipe up or down still scrolls the page (touch-action, .wk-3d)
  c.addEventListener('pointerdown', e => { if (G3.held && !e.isPrimary) return; G3.held = { id:e.pointerId, x:e.clientX, t:e.timeStamp }; G3.spin = 0; try { c.setPointerCapture(e.pointerId); } catch (x) { /* a pointer that has gone */ } });
  c.addEventListener('pointermove', e => { const h = G3.held; if (!h || h.id !== e.pointerId) return; const d = -(e.clientX - h.x)/Math.max(200, c.clientWidth)*3.2, t = Math.max(8, e.timeStamp - h.t); G3.at += d; G3.spin = clamp(0.6*G3.spin + 0.4*d/t*1000, -3, 3); h.x = e.clientX; h.t = e.timeStamp; g3Ask(); });
  const up = e => { const h = G3.held; if (!h || h.id !== e.pointerId) return; if (e.timeStamp - h.t > 90) G3.spin = 0; G3.held = null; G3.still = GROUND3D.wait; g3Ask(); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('lostpointercapture', up);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (G3.canvas === c && G3.frames && g3Size(c.getBoundingClientRect()) !== G3.size) g3Ask(); }).observe(c);   // a still has no next frame to fit a new size
  G3.gl = gl; G3.canvas = c; G3.watch = setInterval(() => { if (!g3Seen()) g3Close(); }, 500);   // left: a still has no next frame to notice it
  return true;
}
/* The one door: box is the picture's place with the flat one in it. True if the 3D one is on its way over it. */
function g3Show(box, o) {
  if (!GROUND3D.on || !REPLAY3D.on || G3.off || !box || !box.appendChild || !box.closest || typeof WebGL2RenderingContext === 'undefined') return false;
  try {
    if (!G3.gl && !g3Canvas()) return false;
    const key = JSON.stringify(o); G3.box = box; box.appendChild(G3.canvas);
    if (key !== G3.key) { g3Stage(o); G3.key = key; }
    G3.last = 0; G3.gaps.length = 0; g3Ask();
    return true;
  } catch (e) { return g3Fail(e); }
}
