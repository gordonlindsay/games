/* =========================================================
   Player looks, for the behind views only: height, build, skin, hair, a head style and a body (g: 0 male, 1 female, on the same rig in the same kit). Worked out from the team and shirt number with
   a local generator, so the same player looks the same every run, the match's random stream is never touched and nothing is added to
   M.players or a save. Skin is never tied to a team or a country. The team's side picks the bodies (teamSide): a men's squad is all male, a women's squad all
   female, a mixed squad about half and half. A squad entry with a look (the career player) overrides it, and so does your profile's look
   on the one man of your side who wears it (M.you, set by startMatch from profileYou: src/profile.js), its body already the side's.
   ========================================================= */
const LOOK_SKIN = ['#f1d0b4', '#e2b593', '#c69c7c', '#a8764f', '#7f5337', '#553522'];
const LOOK_HAIR = ['#17120e', '#2a1d16', '#4c2f1b', '#7d4f25', '#c29a55', '#a33f1f',   // black, dark brown, brown, light brown, blonde, red: the six a squad deals
  '#6e2a19', '#d0915f', '#e2d6b4', '#8e8a85', '#f0eee8', '#2d5ba8'];   // the picker's own (2026-12-19): auburn, strawberry blonde, platinum, grey, white, dyed blue. Append only, a saved look holds the index
const LOOK_RANGE = { h:[1.62, 2.02], b:[0.88, 1.16] };
const LOOK_STYLES = 12;                                     // the styles the art draws (players.json's styles, in look.style's order): short, shaved, big hair, scrum cap, headband, bun, ponytail, plait, long plait, bunches, high ponytail, long bob. The code-drawn man shows everything from the bun on as a bun
/* The picker's styles past the art's twelve (2026-12-19, the owner: "Have more hair colour and styles with improved graphics when selecting even if not
   fully realised within the actual game"). Your Look draws every one of them in its portraits; the match art has no picture of its own for them, so each is
   drawn there as the nearest of the twelve, and this table is the one place that says which. Append only: a saved look holds the index. */
const LOOK_ART_STYLE = [
  [12, 0],                                                  // curly top: short
  [13, 2],                                                  // afro: big hair
  [14, 0],                                                  // cornrows: short (they lie flat to the head)
  [15, 11],                                                 // dreadlocks: long bob (to the shoulders)
  [16, 1],                                                  // mohawk: shaved (the sides are; the ridge is too small to read at game size)
  [17, 8],                                                  // braids: long plait
  [18, 11],                                                 // long straight: long bob
  [19, 11],                                                 // long curly: long bob
  [20, 1],                                                  // bald: shaved
];
const LOOK_STYLES_ALL = LOOK_STYLES + LOOK_ART_STYLE.length;  // every style a look can hold: the art's twelve and the picker's nine
const lookArtStyle = st => (st >= LOOK_STYLES ? (LOOK_ART_STYLE.find(([i]) => i === st) || [0, 0])[1] : st);   // the style the match art and the code-drawn man draw for a look's
const LOOK_LONG = 8;                                        // the four long styles start here (render-art.js keeps them apart from the shirt and the face)
const LOOK_FEMALE = [8, 9, 10, 11, 5, 2, 3, 0];             // what a women's squad wears: the styles that read from the front as well as the back. The ponytail and the plait hang out of sight from the front and the headband is a coloured ring round the head, so they are left to the picker. Eight, so stepping by five gives seven different in a squad
const LOOKS = new WeakMap();
function lookHash(text) {                                   // FNV-1a
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function cleanLook(l) {                                     // keeps only the fields that make sense, clamped; anything else is dropped
  const out = {};
  if (!l || typeof l !== 'object') return out;
  for (const k of ['h', 'b']) if (Number.isFinite(l[k])) out[k] = clamp(l[k], LOOK_RANGE[k][0], LOOK_RANGE[k][1]);
  if (Number.isInteger(l.skin)) out.skin = clamp(l.skin, 0, LOOK_SKIN.length - 1);
  if (Number.isInteger(l.hair)) out.hair = clamp(l.hair, 0, LOOK_HAIR.length - 1);
  if (Number.isInteger(l.style)) out.style = clamp(l.style, 0, LOOK_STYLES_ALL - 1);
  if (l.g === 0 || l.g === 1) out.g = l.g;
  return out;
}
function lookRng(seed) {                                    // mulberry, with its own state
  let s = seed;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
}
function lookDeal(name, tag, n) {                         // shirt n's place in a shuffled squad of seven, so a squad's spread never rests on chance
  const deck = [0, 1, 2, 3, 4, 5, 6], r = lookRng(lookHash(name + ':' + tag));
  for (let i = 6; i > 0; i--) { const j = Math.floor(r()*(i + 1)), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
  return deck[(n - 1) % 7];
}
function lookBody(name, n) {                                // shirt n's height and build, dealt from the side's name
  const next = lookRng(lookHash(name + ':' + n)), big = n <= 3 ? 1 : 0;   // the front row leans a little bigger
  return { h:clamp(1.62 + 0.40*(lookDeal(name, 'h', n) + next())/7 + big*0.04, 1.62, 2.02),
    b:clamp(0.88 + 0.28*(lookDeal(name, 'b', n) + next())/7 + big*0.07, 0.88, 1.16) };
}
/* The seven shirts' heights and builds, with the build's spread made sure (22 Dec 2026). The deal alone makes the height's: the man dealt
   lowest stands at most 1.62 + 0.40/7 + 0.04 = 1.717, the man dealt highest at least 1.62 + 0.40*6/7 = 1.963, so it is 0.246 or more. Not
   the build's: the front row's 0.07 can lift the man dealt lowest to 0.99 while the man dealt highest is 1.12, and Grey College, South
   Africa's (src/clubs-world.js), came out at 0.134. So a squad under LOOK_SPREAD has its slightest and its biggest man moved apart, about
   their middle, to LOOK_SPREAD + 0.01. Every other squad keeps its builds to the last digit, and it holds for any name, a made team's too.
   It can only come to this when the lightest is over 0.98 and the biggest under 1.13, so each moves under a hundredth and neither nears
   the range's ends; the clamp is there all the same. */
const LOOK_SPREAD = 0.14, LOOK_SQUADS = new Map();
function lookSquad(name) {
  let sq = LOOK_SQUADS.get(name);
  if (sq) return sq;
  sq = [1, 2, 3, 4, 5, 6, 7].map(n => lookBody(name, n));
  const bs = sq.map(s => s.b), lo = Math.min(...bs), hi = Math.max(...bs);
  if (hi - lo < LOOK_SPREAD) {
    const [b0, b1] = LOOK_RANGE.b, half = (LOOK_SPREAD + 0.01)/2, mid = clamp((lo + hi)/2, b0 + half, b1 - half);
    sq[bs.indexOf(lo)] = { ...sq[bs.indexOf(lo)], b:mid - half };
    sq[bs.indexOf(hi)] = { ...sq[bs.indexOf(hi)], b:mid + half };
  }
  if (LOOK_SQUADS.size > 500) LOOK_SQUADS.clear();          // a few a match; the cap only stops a long session's names piling up
  LOOK_SQUADS.set(name, sq);
  return sq;
}
function lookOf(p) {
  let look = LOOKS.get(p);
  if (look) return look;
  // a custom team's key or a team's name, not its id: newMatch rewrites a clashing id for one match, and the same team should look the same.
  // A mirror match is twins in different kits.
  const nat = M.nat[p.team], name = String(nat.key || nat.name || nat.id || p.team), teamHash = lookHash(name);
  const deal = tag => lookDeal(name, tag, p.n);
  const body = p.n >= 1 && p.n <= 7 ? lookSquad(name)[p.n - 1] : lookBody(name, p.n);   // the seven a squad holds; any other shirt as dealt
  const seeded = {
    h:body.h,
    b:body.b,
    skin:(Math.floor(deal('skin')*6/7) + teamHash) % 6,      // every squad holds all six, one of them twice, so no tone belongs to a team
    hair:(Math.floor(deal('hair')*6/7) + teamHash) % 6,     // the first six colours only: the picker's own are for your player, so every squad looks as it did
    style:(teamHash + p.n*5) % 6,                           // walks the six styles shirt by shirt
    g:0,
  };
  const side = teamSide(nat);
  if (side) {                                               // a men's squad never comes here, so it stays exactly as it was
    seeded.g = side === 1 ? 1 : (deal('g') + teamHash) % 2;  // mixed: a shuffled deal of its own, so three or four of the seven and nothing to do with skin or shirt
    if (seeded.g) seeded.style = LOOK_FEMALE[(teamHash + p.n*5) % LOOK_FEMALE.length];
  }
  const entry = Array.isArray(nat.squad) ? nat.squad.find(e => e && e.n === p.n) : null;
  const own = cleanLook(entry && entry.look);
  if (own.g && own.style == null) seeded.style = (teamHash + p.n*5) % 8;   // a saved female look with no style of its own: the same eight it always walked, so it keeps its hair
  const you = M.you && M.you.team === p.team && M.you.n === p.n && !M.career ? M.you.look : null;   // your player: your face, skin, hair and build, the side's body
  look = { ...seeded, ...own, ...(you || {}) };
  LOOKS.set(p, look);
  return look;
}

/* ---------- Your Look's portraits (2026-12-19) ----------
   A head and shoulders for each option on Your Look (src/ui-career.js): the face in the look's skin, the hair in its colour and style, the shoulders in
   the club's shirt with its trim at the collar, a little narrower on a female body and broader on a big build. Flat shapes under the dark outline the
   code-drawn men wear, on a canvas of its own and a square W wide: drawing only, it reads no match and draws no random number. Every style is drawn
   here as itself, the picker's nine past the art's twelve included, though a match shows those as their nearest (LOOK_ART_STYLE). */
const LOOK_INK = 'rgba(8,17,11,.55)', LOOK_TILE = '#30693a';   // the outline, and the tile the portraits stand on (styles.css, .ck-tile)
function lookPortrait(g, W, look, kit) {
  if (!g || typeof g.save !== 'function') return false;
  const skin = LOOK_SKIN[look.skin] || LOOK_SKIN[2], hair = LOOK_HAIR[look.hair] || LOOK_HAIR[1], st = Number.isInteger(look.style) ? look.style : 0;
  const dark = luma(hair) < 0.16, hi = artMix(hair, dark ? '#a08468' : '#ffffff', dark ? 0.3 : 0.32), lo = artMix(hair, '#0b0806', dark ? 0.25 : 0.32);
  const shirt = (kit && kit.shirt) || '#1f4fa0', trim0 = (kit && kit.trim) || '#f1eee4';
  const trim = colorDist(trim0, LOOK_TILE) < 60 || colorDist(trim0, shirt) < 40 ? '#f1eee4' : trim0;   // a trim that melts into the tile or the shirt: chalk
  const cx = 60, hy = 50, rx = 18, ry = 22, TAU = Math.PI*2;
  const P = () => g.beginPath(), ell = (x, y, a, b, r = 0) => { P(); g.ellipse(x, y, a, b, r, 0, TAU); };
  const fill = c => { g.fillStyle = c; g.fill(); }, ink = (w = 1.5, c = LOOK_INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const stroke = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  // the hair over the top of the head: e past the scalp, down to y at the temples, the hairline rising to brow in the middle
  const cap = (e, y, brow) => { P(); g.moveTo(cx - rx - e, y); g.lineTo(cx - rx - e, hy); g.ellipse(cx, hy, rx + e, ry + e, 0, Math.PI, TAU); g.lineTo(cx + rx + e, y);
    g.bezierCurveTo(cx + rx*0.7, y - 1, cx + rx*0.35, brow, cx, brow); g.bezierCurveTo(cx - rx*0.35, brow, cx - rx*0.7, y - 1, cx - rx - e, y); g.closePath(); };
  const hairCap = (e, y, brow, alpha = 1) => { g.globalAlpha = alpha; cap(e, y, brow); fill(hair); g.globalAlpha = 1; if (alpha > 0.6) { ink(1.3); sheen(); } };
  const sheen = () => { g.globalAlpha = 0.55; ell(cx - 5, hy - ry + 4, 8, 2.6, -0.35); fill(hi); g.globalAlpha = 1; };
  const part = (x0, x1) => { P(); g.moveTo(x0, hy - ry - 1); g.lineTo(x1, hy - ry*0.5); stroke(lo, 1.3); };
  const back = () => hairCap(2, hy - 2, hy - ry*0.66);        // pulled back from the face: a bun's, a tail's, a plait's
  const combed = () => { for (const dx of [-8, 0, 8]) { P(); g.moveTo(cx + dx, hy - ry*0.64); g.quadraticCurveTo(cx + dx*1.1, hy - ry - 1, cx + dx*0.5, hy - ry - 2); stroke(lo, 1); } };
  const rope = (pts, w, tie) => {                           // a plait or a braid: a chain of overlapping links, a tie and a tuft at the end
    for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; ell(x, y, w, w*0.82, i % 2 ? 0.5 : -0.5); fill(hair); ink(1); P(); g.moveTo(x - w*0.6, y - w*0.3); g.lineTo(x + w*0.6, y + w*0.3); stroke(lo, 0.9); }
    const [x, y] = pts[pts.length - 1]; if (tie) { ell(x, y + w, w*0.7, w*0.45); fill(tie); } ell(x, y + w*1.9, w*0.7, w*0.9); fill(hair); ink(0.9);
  };
  const lock = (x0, y0, x1, y1, w, bend = 0) => {          // a dreadlock or a straight braid: an outlined rope from the head
    for (const [c, ww] of [[LOOK_INK, w + 1.8], [hair, w]]) { P(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1)/2 + bend, (y0 + y1)/2, x1, y1); stroke(c, ww); }
    for (let t = 0.2; t < 1; t += 0.2) { const x = x0 + (x1 - x0)*t + bend*2*t*(1 - t), y = y0 + (y1 - y0)*t; P(); g.moveTo(x - w*0.4, y - 0.8); g.lineTo(x + w*0.4, y + 0.8); stroke(lo, 0.8); }
  };
  const curls = (pts, r) => { for (const [x, y] of pts) { ell(x, y, r, r); fill(hair); ink(1.1); } for (const [x, y] of pts) { P(); g.arc(x - r*0.15, y - r*0.1, r*0.5, Math.PI*1.1, Math.PI*1.9); stroke(hi, 1); } };
  const side = (s, x0, y1, w) => {                          // a long fall of hair down one side, in front of the ear: s -1 left, 1 right
    P(); g.moveTo(cx + s*(rx - 4), hy - 10); g.bezierCurveTo(cx + s*(rx + 4), hy - 4, cx + s*(rx + x0), hy + 14, cx + s*(rx + x0 + 1), y1);
    g.lineTo(cx + s*(rx + x0 - w), y1 + 1); g.bezierCurveTo(cx + s*(rx + x0 - w - 1), hy + 16, cx + s*(rx - 1), hy + 4, cx + s*(rx - 5), hy - 2); g.closePath(); fill(hair); ink(1.2);
    for (const f of [0.35, 0.7]) { P(); g.moveTo(cx + s*(rx + x0 - w*f), hy + 4); g.lineTo(cx + s*(rx + x0 + 0.5 - w*f), y1 - 3); stroke(lo, 0.9); }
  };
  g.save(); g.clearRect(0, 0, W, W); g.scale(W/100, W/100); g.translate(-10, -6); g.lineJoin = 'round'; g.lineCap = 'round';   // drawn on 120 square, shown from 10 to 110 across and 6 to 106 down: the head and shoulders filling the tile
  // behind the head and the shoulders
  if (st === 2) { ell(cx, hy - 5, rx + 11, ry + 7); fill(hair); ink(1.4); }                                   // big hair
  else if (st === 13) {                                                                                       // an afro: a round of curls, filled
    const R = rx + 13, ps = []; for (let a = -0.25; a <= 1.25; a += 0.125) ps.push([cx + Math.cos(Math.PI*(1 + a))*R, hy - 6 + Math.sin(Math.PI*(1 + a))*R*0.9]);
    for (const [x, y] of ps) { ell(x, y, 7.5, 7.5); fill(hair); ink(1.1); }
    ell(cx, hy - 6, R, R*0.9); fill(hair);
  } else if (st === 6) {                                                                                      // a ponytail, falling behind on the right
    P(); g.moveTo(cx + rx - 8, hy - 12); g.bezierCurveTo(cx + rx + 14, hy - 8, cx + rx + 12, hy + 22, cx + rx + 5, hy + 40); g.bezierCurveTo(cx + rx + 1, hy + 24, cx + rx - 1, hy + 6, cx + rx - 10, hy - 2); g.closePath(); fill(hair); ink(1.3);
  } else if (st === 7) rope([[cx + rx - 1, hy + 4], [cx + rx + 2, hy + 12], [cx + rx + 4, hy + 20], [cx + rx + 5, hy + 28], [cx + rx + 6, hy + 36]], 4.6, lo);   // a plait behind
  else if (st === 8) { ell(cx + rx - 3, hy + 8, 6, 9); fill(hair); ink(1.2); }                              // a long plait gathered at the nape
  else if (st === 9) for (const s of [-1, 1]) {                                                               // bunches past the ears
    P(); g.moveTo(cx + s*(rx - 1), hy - 6); g.bezierCurveTo(cx + s*(rx + 18), hy - 8, cx + s*(rx + 16), hy + 22, cx + s*(rx + 8), hy + 26); g.bezierCurveTo(cx + s*(rx + 6), hy + 14, cx + s*(rx + 4), hy + 2, cx + s*(rx - 1), hy + 2); g.closePath(); fill(hair); ink(1.3);
  }
  else if (st === 10) {                                                                                       // a high ponytail standing over the crown
    P(); g.moveTo(cx - 2, hy - ry - 3); g.bezierCurveTo(cx + 6, hy - ry - 22, cx + rx + 20, hy - ry - 14, cx + rx + 14, hy + 8); g.bezierCurveTo(cx + rx + 10, hy - ry + 2, cx + 10, hy - ry - 10, cx + 6, hy - ry); g.closePath(); fill(hair); ink(1.3);
  } else if (st === 11 || st === 18) {                                                                        // a long bob, or long straight hair, behind the neck
    const y1 = st === 11 ? hy + ry + 6 : hy + ry + 30; P(); g.moveTo(cx - rx - 6, hy - 4); g.lineTo(cx - rx - 7, y1); g.quadraticCurveTo(cx, y1 + 5, cx + rx + 7, y1); g.lineTo(cx + rx + 6, hy - 4); g.closePath(); fill(lo); ink(1.2);
  } else if (st === 15 || st === 17) {                                                                        // dreadlocks or braids, falling behind
    const w = st === 15 ? 5.6 : 3.2, xs = st === 15 ? [-22, -16, -10, 10, 16, 22] : [-23, -19, -15, -11, 11, 15, 19, 23];
    for (const o of xs) lock(cx + o*0.7, hy - 2, cx + o*1.05, hy + ry + (st === 15 ? 20 : 30), w, o*0.06);
  } else if (st === 19) {                                                                                     // long curls, a cloud to the shoulders
    const ps = []; for (let y = hy - 14; y <= hy + ry + 18; y += 7) for (const s of [-1, 1]) ps.push([cx + s*(rx + 5 + Math.sin(y)*1.5), y]);
    for (let a = 0.1; a < 0.95; a += 0.16) ps.push([cx + Math.cos(Math.PI*(1 + a))*(rx + 6), hy - 6 + Math.sin(Math.PI*(1 + a))*(ry + 4)]);
    for (const [x, y] of ps) { ell(x, y, 7, 7); fill(hair); ink(1.1); }
    P(); g.rect(cx - rx - 4, hy - 10, (rx + 4)*2, ry + 26); fill(hair);
  }
  // the shoulders, the neck and the collar
  const sw = (look.g === 1 ? 35 : 41) + ((look.b || 1) - 1)*36;
  P(); g.rect(cx - 8.5, hy + ry - 10, 17, 30); fill(artMix(skin, '#000000', 0.14));
  P(); g.moveTo(cx - sw - 8, 121); g.bezierCurveTo(cx - sw - 6, 98, cx - sw + 6, 90, cx - 13, 88); g.lineTo(cx + 13, 88); g.bezierCurveTo(cx + sw - 6, 90, cx + sw + 6, 98, cx + sw + 8, 121); g.closePath(); fill(shirt); ink(1.6);
  P(); g.moveTo(cx - 14, 88.5); g.quadraticCurveTo(cx, 101, cx + 14, 88.5); stroke(trim, 4.5);
  // the head: ears, face, the eyes, brows, nose and mouth
  for (const s of [-1, 1]) { ell(cx + s*rx, hy + 3, 4, 6); fill(skin); ink(1.2); }
  ell(cx, hy, rx, ry); fill(skin); ink(1.6);
  for (const s of [-1, 1]) { ell(cx + s*7, hy + 3, 1.9, 2.3); fill('#1b120d'); P(); g.moveTo(cx + s*11, hy - 3); g.quadraticCurveTo(cx + s*7, hy - 6, cx + s*3, hy - 3.6); stroke(st === 20 ? artMix(skin, '#2a1d16', 0.55) : lo, 1.8); }
  P(); g.moveTo(cx, hy + 3); g.lineTo(cx - 1.6, hy + 9); g.lineTo(cx + 0.8, hy + 9.6); stroke(artMix(skin, '#000000', 0.28), 1.1);
  P(); g.moveTo(cx - 5, hy + 13.5); g.quadraticCurveTo(cx, hy + 16.5, cx + 5, hy + 13.5); stroke('rgba(70,28,22,.6)', 1.4);
  // the hair over the head
  if (st === 0) { hairCap(2.5, hy - 1, hy - ry*0.5); for (const s of [-1, 1]) { P(); g.rect(cx + s*(rx - 0.5) - 1.5, hy - 2, 3, 8); fill(hair); } }   // short
  else if (st === 1) { hairCap(0.8, hy - 2, hy - ry*0.52, 0.42); cap(0.8, hy - 2, hy - ry*0.52); ink(0.8, 'rgba(8,17,11,.3)'); }   // shaved
  else if (st === 2) hairCap(4, hy + 2, hy - ry*0.42);                                                        // big hair
  else if (st === 3) {                                                                                        // a scrum cap, in the kit's trim
    const seam = artMix(trim, '#000000', 0.3);
    cap(3.5, hy + 4, hy - ry*0.56); fill(trim); ink(1.4);
    for (const dx of [-9, 0, 9]) { P(); g.moveTo(cx + dx*0.6, hy - ry - 3); g.quadraticCurveTo(cx + dx, hy - ry*0.8, cx + dx*1.2, hy - ry*0.58); stroke(seam, 1.1); }
    for (const s of [-1, 1]) { ell(cx + s*(rx + 1.5), hy + 4, 5.5, 8); fill(trim); ink(1.2); }
    P(); g.moveTo(cx - rx - 1, hy + 10); g.quadraticCurveTo(cx, hy + ry + 9, cx + rx + 1, hy + 10); stroke(seam, 1.6);
  } else if (st === 4) { hairCap(2.5, hy - 1, hy - ry*0.5); P(); g.moveTo(cx - rx - 2.5, hy - 4); g.quadraticCurveTo(cx, hy - ry*0.7 - 5, cx + rx + 2.5, hy - 4); stroke(trim, 6); }   // a headband, in the kit's trim
  else if (st === 5) { back(); combed(); ell(cx, hy - ry - 6, 8.5, 7.5); fill(hair); ink(1.2); P(); g.arc(cx, hy - ry - 1.5, 5.5, Math.PI*1.1, Math.PI*1.9); stroke(lo, 2); }   // a bun
  else if (st === 6 || st === 7) { back(); combed(); ell(cx + rx + 1, hy - 4, 2.6, 3.2); fill(lo); }       // a ponytail or a plait: pulled back, the tie at the side
  else if (st === 8) { hairCap(2.5, hy + 1, hy - ry*0.5); part(cx - 6, cx - 4); }                           // a long plait: a side parting
  else if (st === 9) { hairCap(2.5, hy + 1, hy - ry*0.5); part(cx, cx); for (const s of [-1, 1]) { ell(cx + s*(rx + 1), hy - 3, 2.8, 3.4); fill(lo); } }   // bunches: a centre parting, a tie each side
  else if (st === 10) { back(); combed(); ell(cx + 2, hy - ry - 2, 4.5, 3); fill(lo); }                    // a high ponytail: its tie on the crown
  else if (st === 11) { hairCap(3.5, hy + 2, hy - ry*0.45); part(cx - 5, cx - 3); }                         // a long bob
  else if (st === 12) {                                                                                       // a curly top: the sides faded, curls on top
    hairCap(1, hy - 1, hy - ry*0.5, 0.45);
    curls([[cx - 13, hy - ry + 8], [cx + 13, hy - ry + 8], [cx - 7, hy - ry + 2], [cx + 7, hy - ry + 2], [cx, hy - ry - 1], [cx - 3, hy - ry + 7], [cx + 4, hy - ry + 6]], 5.6);
  } else if (st === 13) { hairCap(3, hy, hy - ry*0.42); curls([[cx - 11, hy - ry*0.5], [cx - 4, hy - ry*0.56], [cx + 4, hy - ry*0.56], [cx + 11, hy - ry*0.5]], 3.6); }   // an afro's hairline
  else if (st === 14) {                                                                                       // cornrows: tight rows from the brow to the crown
    hairCap(1.2, hy - 1, hy - ry*0.55);
    g.save(); cap(1.2, hy - 1, hy - ry*0.55); g.clip();
    for (let k = -3; k <= 3; k++) { P(); g.moveTo(cx + k*5.2, hy - ry*0.55 + Math.abs(k)*1.6); g.quadraticCurveTo(cx + k*5.8, hy - ry*0.95, cx + k*3, hy - ry - 2); stroke(lo, 1.6); }
    g.restore();
  } else if (st === 15) { hairCap(3, hy + 1, hy - ry*0.45); }                                                // dreadlocks: the roots
  else if (st === 16) {                                                                                       // a mohawk: the sides shaved, a ridge down the middle
    hairCap(0.8, hy - 2, hy - ry*0.55, 0.35);
    P(); g.moveTo(cx - 5, hy - ry*0.58); g.quadraticCurveTo(cx - 7, hy - ry - 13, cx, hy - ry - 16); g.quadraticCurveTo(cx + 7, hy - ry - 13, cx + 5, hy - ry*0.58); g.closePath(); fill(hair); ink(1.3);
    P(); g.moveTo(cx - 1, hy - ry - 12); g.quadraticCurveTo(cx - 2.5, hy - ry - 4, cx - 1.5, hy - ry*0.7); stroke(hi, 1.4);
  } else if (st === 17) { hairCap(2.5, hy + 1, hy - ry*0.48); part(cx, cx); for (const dx of [-8, 8]) part(cx + dx, cx + dx*1.1); }   // braids: the parts between them
  else if (st === 18) { hairCap(3, hy + 2, hy - ry*0.5); part(cx, cx); }                                    // long straight: a centre parting
  else if (st === 19) { hairCap(4, hy + 2, hy - ry*0.42); curls([[cx - 12, hy - ry*0.45], [cx - 5, hy - ry*0.55], [cx + 3, hy - ry*0.56], [cx + 11, hy - ry*0.46]], 3.8); }   // long curls
  else if (st === 20) { g.globalAlpha = 0.28; ell(cx - 5, hy - ry + 6, 7, 3, -0.35); fill('#ffffff'); g.globalAlpha = 1; }   // bald: the light on the scalp
  // what falls in front of the shoulders
  if (st === 8) rope([[cx + rx - 3, hy + 14], [cx + rx - 1, hy + 21], [cx + rx + 1, hy + 28], [cx + rx + 2, hy + 35], [cx + rx + 2, hy + 42], [cx + rx + 1, hy + 49]], 4.8, lo);   // over the shoulder and down the chest
  else if (st === 11) for (const s of [-1, 1]) side(s, 3, hy + ry + 4, 8);                                // the bob framing the face
  else if (st === 15) for (const s of [-1, 1]) for (const o of [2, 7]) lock(cx + s*(rx - 4 + o*0.4), hy - 8, cx + s*(rx + o), hy + ry + 14, 5.2, s*2);
  else if (st === 17) for (const s of [-1, 1]) for (const o of [1, 5]) { lock(cx + s*(rx - 3 + o*0.3), hy - 6, cx + s*(rx + o), hy + ry + 26, 3, s); ell(cx + s*(rx + o), hy + ry + 28, 2.4, 2.4); fill('#e0b84a'); ink(0.8); }   // braids with beads
  else if (st === 18) for (const s of [-1, 1]) side(s, 4, hy + ry + 32, 9);                               // long straight hair over the shoulders
  else if (st === 19) for (const s of [-1, 1]) curls([[cx + s*(rx + 2), hy + 8], [cx + s*(rx + 4), hy + 16], [cx + s*(rx + 4), hy + 24], [cx + s*(rx + 6), hy + 31], [cx + s*(rx + 5), hy + 38]], 5.2);
  g.restore();
  return true;
}
