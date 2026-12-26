/* Match weather is scenery. The clock below is the renderer's, never the physics clock.
   Draw on the grass before the markings, players and calls, even in a close-up. */
// One 960 x 560 surface (2.05 MiB). Its coordinates are always metres from the home
// dead-ball line and the far touchline. Reuse it when changing lens or ends.
// Auto resolves at matchdayBegin. A standalone camera can opt into a specific
// weather preset, otherwise it keeps the original plain pitch.
const dayScenery = () => !!(M && !M.demo && !practice && (dayCurrent() || settings.weather !== 'auto'));
const TURF_SCALE = 8;
let turfSurface = null, turfProfile = null;
const turfVenue = () => typeof dayVenue === 'function' ? dayVenue()?.id || 'international' : 'international';
/* A club's own ground, as it has built it (dayGroundFor, src/grounds.js): a stand there or not, and how full it is (0 to 1; null: a match with no crowd of its own to show). */
const turfStand = () => (typeof dayVenue === 'function' && dayVenue()?.stand) || 0, turfFill = () => { const f = typeof dayVenue === 'function' ? dayVenue()?.fill : null; return f == null ? null : clamp(f, 0, 1); };
const turfHome = () => { const h = typeof dayVenue === 'function' ? dayVenue()?.home : null; return h === 0 || h === 1 ? h : null; };   // whose ground it is (0 you, 1 them): its people fill most of it. Null in any other match: half and half
// A spatial hash, independent of both game randomness and the renderer clock.
function turfHash(x, y) {
  let n = Math.imul(x + y*65537, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0)/4294967296;
}
// High traffic at halfway, under the posts and around the two 22s. Soft,
// overlapping lobes keep the patches irregular where a ruck has broken up.
function turfWearMap() {
  if (turfProfile) return turfProfile;
  const field = new Float32Array(121*71);
  const areas = [
    [11,35,5,8], [31,17,7,4], [34,47,5,6], [49,39,5,3], [61,35,8,6],
    [55,53,7,4], [71,17,8,4], [83,51,6,6], [90,26,6,5], [109,34,5,8],
    [21,61,7,3], [43,9,6,4], [67,62,6,3], [100,10,5,4], [25,31,4,5]
  ];
  for (let i = 0; i < areas.length; i++) {
    const [cx, cy, rx, ry] = areas[i];
    for (let j = 0; j < 8; j++) {
      const u = cx + (turfHash(i, j + 13) - 0.5)*rx*1.6, v = cy + (turfHash(j, i + 41) - 0.5)*ry*1.6;
      const a = rx*(0.31 + 0.54*turfHash(j, i + 73)), b = ry*(0.3 + 0.56*turfHash(i, j + 97));
      for (let y = Math.max(0, Math.floor(v - b)); y <= Math.min(70, v + b); y++) {
        for (let x = Math.max(0, Math.floor(u - a)); x <= Math.min(120, u + a); x++) {
          const f = 1 - ((x - u)/a)**2 - ((y - v)/b)**2, k = y*121 + x;
          if (f > 0) field[k] = Math.max(field[k], f*(0.68 + 0.44*turfHash(x, y)));
        }
      }
    }
  }
  turfProfile = field;
  return field;
}
function turfWearAt(field, x, y) {
  const i = x|0, j = y|0, k = j*121 + i, u = x - i, v = y - j;
  return (field[k]*(1-u) + field[k+1]*u)*(1-v) + (field[k+121]*(1-u) + field[k+122]*u)*v;
}
function turfMud(x, y) {
  if (matchConditions() !== 'rain' || !(x >= 0 && x < 120 && y >= 0 && y < 70)) return 0;
  return Math.min(1, turfWearAt(turfWearMap(), x, y));
}
function turfBake(g, w, h, weather) {
  const image = g.createImageData(w, h);
  if (!image?.data) return;
  const data = image.data, wet = weather === 'rain', lit = weather === 'night', wear = turfWearMap();
  const noise = new Float32Array(121*71);
  for (let i = 0; i < noise.length; i++) noise[i] = turfHash(i, 207) - 0.5;
  for (let j = 0, p = 0; j < h; j++) {
    const y = (j + 0.5)/TURF_SCALE;
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5)/TURF_SCALE, damage = turfWearAt(wear, x, y);
      const mottled = turfWearAt(noise, x, y), broad = turfWearAt(noise, x*0.19, y*0.19);
      const grain = turfHash(i, j) - 0.5, tuft = turfHash(i >> 1, j >> 1) - 0.5;
      const strip = ((x/10|0) & 1) ? -3 : 3;
      const bright = strip + 12*broad + 8*mottled + 10*tuft + 12*grain + (turfHash(i >> 2, 491) - 0.5)*3;
      const rough = Math.min(1, Math.max(0, damage*(0.98 + 0.95*tuft + 0.72*grain) + mottled*0.32));
      const mud = rough*(wet ? 1 : 0.13);
      // Broad pools of stadium light stay anchored to the grass through a pan.
      const lamp = lit ? Math.max(0, 1 - ((Math.abs(x - 60) - 31)/30)**2 - ((Math.abs(y - 35) - 15)/25)**2) : 0;
      data[p++] = (lit ? 39 : wet ? 64 : 63) + bright + mud*(wet ? 40 : 64) + 12*lamp;
      data[p++] = (lit ? 105 : wet ? 108 : 119) + bright*1.12 - mud*(wet ? 38 : 42) + 24*lamp;
      data[p++] = (lit ? 63 : wet ? 64 : 62) + bright*0.67 - mud*25 + 14*lamp;
      data[p++] = 255;
    }
  }
  g.putImageData(image, 0, 0);
  // Small broken clods, boot divots and a few glints on the darkest wet hollows.
  if (wet) {
    for (let i = 0; i < 4600; i++) {
      const x = 120*turfHash(i, 503), y = 70*turfHash(i, 504), f = turfWearAt(wear, x, y);
      if (f < 0.12) continue;
      g.fillStyle = f > 0.66 && i%5 === 0 ? 'rgba(220,227,220,.31)' : 'rgba(53,38,23,.37)';
      g.fillRect(x*TURF_SCALE, y*TURF_SCALE, 1 + i%4, 0.7 + i%3);
    }
  }
}
// Take impressions on contact. Store no state on the players or the match;
// a rerender while paused can never deepen a mark or consume a random draw.
const turfContacts = new WeakMap();
function turfContactFor() {
  let contact = turfContacts.get(M);
  if (!contact) turfContacts.set(M, contact = { down:new WeakSet(), marks:[] });
  return contact;
}
function turfTrack(surface, contact, live) {
  // Replays and cutaways may show a different moment from the frozen match.
  // They reuse existing marks but never sample live player positions.
  if (live) for (const p of M.players) {
    if (!(p.down > 0)) { contact.down.delete(p); continue; }
    if (contact.down.has(p)) continue;
    contact.down.add(p);
    if (contact.marks.length < 96) contact.marks.push([p.x, p.y, Math.atan2(p.fy, p.fx)]);
  }
  const g = surface.g;
  while (surface.printed < contact.marks.length) {
    const [x, y, turn] = contact.marks[surface.printed++];
    g.save(); g.translate(x*TURF_SCALE, y*TURF_SCALE); g.rotate(turn);
    for (let i = 0; i < 32; i++) {
      g.fillStyle = i%5 === 0 ? 'rgba(161,126,83,.32)' : 'rgba(77,47,22,.30)';
      g.fillRect((turfHash(i, 507) - 0.5)*17, (turfHash(i, 508) - 0.5)*9, 1 + i%4, 1 + i%2);
    }
    g.restore();
  }
}
function turfImage(weather = matchConditions(), live = false) {
  if (!dayScenery()) return null;
  const contact = weather === 'rain' ? turfContactFor() : null;
  let s = turfSurface;
  if (!s || s.weather !== weather || s.contact !== contact) {
    const canvas = s ? s.canvas : document.createElement('canvas');
    canvas.width = 120*TURF_SCALE; canvas.height = 70*TURF_SCALE;
    const g = canvas.getContext('2d');
    if (!g) return null;
    turfBake(g, canvas.width, canvas.height, weather);
    turfSurface = s = { canvas, g, weather, contact, printed:0 };
  }
  if (contact) turfTrack(s, contact, live);
  return s.canvas;
}
// The cameras look straight down or across the pitch. Inverse-project horizontal
// strips of the same texture, far to near, keeping the edges on device pixels.
function turfDraw(cam, weather, live = true) {
  const image = turfImage(weather, live);
  if (!image) return false;
  if (!cam) { ctx.drawImage(image, 0, 0, 120, 70); return true; }
  const side = cam.sideOn, forward = cam.u.x > 0;
  const start = side ? cam.Cy - 70 : forward ? -cam.Cx : cam.Cx - 120;
  const left = side ? cam.Cx : forward ? cam.Cy : 70 - cam.Cy;
  return turfProject(cam, image, side, start, side ? 70 : 120, left, side ? 120 : 70, TURF_SCALE);
}
function turfProject(cam, image, side, start, depth, left, width, pixels) {
  const forward = cam.u.x > 0, end = start + depth, scale = cam.F*cam.ch;
  if (end <= CAM.near) return true;
  const top = Math.max(0, cam.hz + scale/end);
  const bottom = Math.min(V.H, cam.hz + scale/Math.max(start, CAM.near));
  if (bottom <= top) return true;
  const step = Math.max(3, Math.round(V.H*V.dpr/68))/V.dpr;
  const k0 = (top - cam.hz)/cam.ch, k1 = (bottom - cam.hz)/cam.ch;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cam.cx - left*k0, top); ctx.lineTo(cam.cx + (width - left)*k0, top);
  ctx.lineTo(cam.cx + (width - left)*k1, bottom); ctx.lineTo(cam.cx - left*k1, bottom);
  ctx.closePath(); ctx.clip();
  if (!side) ctx.transform(0, forward ? -1 : 1, forward ? 1 : -1, 0, 0, 0);
  for (let y = top; y < bottom;) {
    const next = Math.min(bottom, Math.max(y + 0.01, (Math.floor(y/step + 1e-5) + 1)*step));
    const z0 = scale/(y - cam.hz), z1 = scale/(next - cam.hz);
    const k = (next - cam.hz)/cam.ch, l = cam.cx - left*k, w = width*k;
    const length = (z0 - z1)*pixels, h = next - y;
    if (side) ctx.drawImage(image, 0, (end - z0)*pixels, image.width, length, l, y, w, h);
    else if (forward) ctx.drawImage(image, (z1 - start)*pixels, 0, length, image.height, -next, l, h, w);
    else ctx.drawImage(image, (end - z0)*pixels, 0, length, image.height, y, -l - w, h, w);
    y = next;
  }
  ctx.restore();
  return true;
}

// Goal kicks use the kicker's coordinate frame. Replays can have an oblique
// angle too. Rotate the turf once per new heading, then reuse the usual strips.
let turfTurned = null;
function turfOblique(cam, team = 0, weather = matchConditions()) {
  const view = team ? { ...cam, Cx:120 - cam.Cx, Cy:70 - cam.Cy,
    u:{ x:-cam.u.x, y:-cam.u.y }, r:{ x:-cam.r.x, y:-cam.r.y } } : cam;
  if (Math.abs(view.u.y) < 1e-6) return turfDraw(view, weather, false);
  const field = turfImage(weather);
  if (!field) return false;
  const { u, r } = view, scale = 6, size = 140*scale;
  let t = turfTurned;
  if (!t || t.source !== turfSurface || t.printed !== turfSurface.printed || t.x !== u.x || t.y !== u.y) {
    const canvas = t ? t.canvas : document.createElement('canvas');
    canvas.width = canvas.height = size;
    const g = canvas.getContext('2d');
    if (!g) return false;
    g.setTransform(scale*r.x, -scale*u.x, scale*r.y, -scale*u.y,
      scale*(70 - 60*r.x - 35*r.y), scale*(70 + 60*u.x + 35*u.y));
    g.drawImage(field, 0, 0, 120, 70);
    turfTurned = t = { canvas, source:turfSurface, printed:turfSurface.printed, x:u.x, y:u.y };
  }
  const x = 60 - view.Cx, y = 35 - view.Cy;
  return turfProject(view, t.canvas, true, x*u.x + y*u.y - 70, 140, 70 - x*r.x - y*r.y, 140, scale);
}

let terraceArt = null;
function terraceStrip(night) {
  // A single cached strip for all four stands. Crowd density, roof and boundary
  // rail differ between a club ground and a full international.
  const own = turfHome(), home = M.kit[own ?? 0].fill, away = M.kit[own == null ? 1 : 1 - own].fill, venue = turfVenue(), split = own == null ? 96 : 170;
  const club = venue === 'club', county = venue === 'county', stand = turfStand(), fill = turfFill(), key = [home, away, night, venue, stand, fill == null ? '' : Math.round(fill*50)].join();
  if (terraceArt && terraceArt.key === key) return terraceArt.canvas;
  const c = terraceArt ? terraceArt.canvas : document.createElement('canvas');
  c.width = 1024; c.height = 96;
  const g = c.getContext('2d');
  if (!g) { terraceArt = null; return null; }
  const bar = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const palette = ['#60584c', '#943526', '#466084', '#cbc9b9', '#506455', '#333c46', '#996e3d', '#192e45'];
  if (club) {
    // A stand of trees and a small pavilion beyond the open rail.
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 92; i++) {
        const x = i*11.4, y = 22 + j*15 + 17*turfHash(i, j + 163);
        g.fillStyle = (night ? ['#182838','#142630','#0e2022'] : ['#5c766a','#3d5f4f','#2d4935'])[j];
        for (let k = 0; k < 6; k++) {
          const r = 4 + 9*turfHash(i + k, j + 247);
          g.beginPath(); g.arc(x + 12*turfHash(i + j, k + 107) - 6, y + k*1.6, r, 0, 7); g.fill();
        }
      }
    }
    bar(0, 61, 1024, 35, night ? '#1e3725' : '#537947');
    bar(368, 31, 230, 34, night ? '#55616a' : '#b9ac8e');
    for (let i = 0; i < 9; i++) bar(375 + i*25, 40, 17, 13, night ? '#eed5a0' : '#314145');
    g.fillStyle = night ? '#152633' : '#444e54';
    g.beginPath(); g.moveTo(355, 34); g.lineTo(393, 13); g.lineTo(571, 13); g.lineTo(609, 34); g.fill();
    bar(550, 7, 9, 14, '#604337');
    bar(360, 34, 246, 2, '#e6e2ce');
    if (stand) for (const x of [40, 650]) {                  // the first stand a club builds, either side of the pavilion: a back wall, three rows of seats in its colour, a roof on posts
      bar(x, 24, 300, 42, night ? '#16232c' : '#3c4a50');
      for (let j = 0; j < 4; j++) { bar(x, 34 + 8*j, 300, 7, mixHex(home, '#101a16', 0.55)); bar(x, 41 + 8*j, 300, 1, '#8a979b'); }
      for (let i = 0; i <= 5; i++) bar(x + i*59, 18, 3, 48, '#9fb0b6');
      bar(x - 6, 14, 312, 6, night ? '#0d1820' : '#26343b'); bar(x - 6, 20, 312, 1, '#dfe6e2');
    }
  } else {
    bar(0, 0, 1024, 96, night ? '#122238' : county ? '#4b5f5e' : '#354754');
    bar(0, 2, 1024, 2, '#819298');
    bar(0, 7, 1024, 12, '#0a1520');
    for (let i = 0; i < 16; i++) {
      const x = i*64;
      bar(x + 3, 10, 58, 2, night ? '#a0d8f8' : '#5a7282');
      bar(x + 5, 13, 54, 1, night ? '#45637f' : '#647981');
      bar(x, 17, 5, 62, '#455463');
      for (let j = 0; j < 8; j++) bar(x, 21 + 7*j, 5, 2, '#839097');
    }
  }
  const gaps = fill == null ? (club ? 0.61 : county ? 0.29 : 0.055) : 1 - clamp(fill, 0.08, 0.97);   // empty places among them: a club's own crowd as it is, else as such a ground usually has
  for (let j = club ? 6 : county ? 2 : 0; j < 8; j++) for (let i = 0; i < 192; i++) {
    if (!(i % 12)) continue;
    const n = (Math.imul((i + 193*j) ^ 347, 0x45d9f3b) >>> 0), x = Math.floor(i*16/3) + (j & 1), y = 18 + 7*j + n%3;
    if (turfHash(i, j + 68) < gaps) continue;
    const col = n%5 < 2 ? (i < split ? home : away) : palette[n%palette.length];
    bar(x, y + 3, 4, 5, col); bar(x + 1, y, 2, 3, n & 4 ? '#d1ae94' : '#785d4b');
  }
  if (club && stand) for (const x0 of [40, 650]) for (let j = 0; j < 4; j++) for (let i = 0; i < 48; i++) {   // and the people in it
    if (i % 12 === 11 || turfHash(i + x0, j + 401) < gaps) continue;
    const n = (Math.imul((i + x0 + 97*j) ^ 911, 0x45d9f3b) >>> 0), x = x0 + 5 + i*6 + (n & 1), y = 32 + 8*j; bar(x, y + 3, 4, 5, n%5 < 3 ? home : palette[n%palette.length]); bar(x + 1, y, 2, 3, n & 4 ? '#d1ae94' : '#785d4b');
  }
  if (club) {
    for (let x = 0; x < 1024; x += 27) bar(x, 66, 2, 21, '#bec7bf');
    bar(0, 66, 1024, 2, '#e3e5d9');
    bar(0, 74, 1024, 1, '#c7d0bf');
  } else {
    bar(0, 15, 1024, 62, night ? '#07122670' : '#162c3b55');
    if (!county) {
      bar(0, 40, 1024, 5, '#101e30'); bar(0, 40, 1024, 1, '#7697ad');
      for (let x = 0; x < 1024; x += 64) bar(x+5, 42, 48, 1, night ? '#aad1df' : '#728799');
    }
    bar(0, 74, 1024, 3, '#192939'); bar(0, 77, 1024, 1, '#b1d3dc');
  }
  for (let i = 0; i < 16; i++) {
    const x = i*64;
    if (club && i%3 !== 0) continue;
    bar(x, 79, 63, 14, county ? (i & 1 ? '#d6d3c6' : '#4f6156') : (i & 1 ? '#16324a' : '#162332'));
    bar(x, 91, 63, 2, i < 8 ? home : away);
    g.strokeStyle = county && (i & 1) ? '#315149' : i & 1 ? '#8facce' : '#d2c59b';
    g.lineWidth = 3; g.beginPath();
    for (let a = 0; a < 3; a++) { g.moveTo(x + 22 + 7*a, 89); g.lineTo(x + 27 + 7*a, 82); }
    g.stroke();
  }
  terraceArt = { key, canvas:c, venue };
  return c;
}

// A single shear keeps the rail continuous across short perspective strips.
function terraceSide(c, cam, side, distance, endZ, height, sky) {
  const endX = cam.cx + side*distance*cam.F/endZ, edge = side === 1 ? V.W : 0;
  if ((edge - endX)*side <= 0) return;
  const length = Math.abs(edge - endX), slope = side*cam.ch/distance;
  const kAt = x => (x - cam.cx)*side/distance;
  // Keep the club pavilion on the far side only.
  const span = terraceArt.venue === 'club' ? 395 : 145;
  const uAt = x => clamp((endZ - cam.F/kAt(x))/span, 0, 1)*c.width;
  const base = x => cam.hz + cam.ch*kAt(x);
  const roof = x => base(x) - height*kAt(x);
  const band = (a,b,d,e) => {
    ctx.beginPath(); ctx.moveTo(endX, a); ctx.lineTo(edge, b);
    ctx.lineTo(edge, d); ctx.lineTo(endX, e); ctx.closePath();
  };
  ctx.save();
  band(0, 0, base(edge), base(endX)); ctx.fillStyle = sky; ctx.fill();
  band(roof(endX), roof(edge), base(edge), base(endX)); ctx.clip();
  ctx.transform(1, slope, 0, 1, cam.cx, cam.hz);
  const step = terraceArt.venue === 'club' ? 7 : Math.max(12, V.W/36);
  for (let px = 0; px < length; px += step) {
    const width = Math.min(step, length - px), b = edge - px*side, a = b - width*side;
    const u = uAt(a), v = uAt(b), x = Math.min(a, b), h = height*kAt(b);
    if (v > u) ctx.drawImage(c, side < 0 ? c.width - v : u, 0, v - u, c.height, x - cam.cx, -h, width + 0.5, h);
  }
  ctx.restore();
  if (terraceArt.venue !== 'club') {
    // A dark continuous fascia hides the joins where the upper rows recede.
    band(roof(endX), roof(edge), roof(edge) + kAt(edge)*1.13, roof(endX) + kAt(endX)*1.13);
    ctx.fillStyle = '#203343'; ctx.fill();
  }
}

// Build the bank, its reflectors and the halo once. No pulsing brightness or
// camera-facing lens flare. A night pan only moves the fixture in projection.
let terraceLamp = null;
function terraceLights(x, y, scale) {
  const r = scale*4.4;
  if (x < -r || x > V.W + r || y < -r || y > V.H + r) return;
  if (!terraceLamp) {
    const lamp = document.createElement('canvas');
    lamp.width = lamp.height = 256;
    const g = lamp.getContext('2d');
    if (!g) return;
    g.fillStyle = '#53617a'; g.fillRect(124, 128, 8, 44);
    g.fillStyle = '#0b1b28'; g.fillRect(99, 115, 58, 25);
    const light = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    light.addColorStop(0, 'rgba(251,255,255,.93)');
    light.addColorStop(0.18, 'rgba(202,234,255,.54)');
    light.addColorStop(0.47, 'rgba(145,202,249,.20)');
    light.addColorStop(1, 'rgba(120,186,255,0)');
    g.fillStyle = light; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#f9ffff';
    for (let i = -4; i < 5; i++) for (let j = -1; j < 2; j++) g.fillRect(126 + 6*i, 126 + 6*j, 4.75, 4.75);
    terraceLamp = lamp;
  }
  ctx.drawImage(terraceLamp, x-r, y-r, 2*r, 2*r);
}
// Raise the supporters' scarves in their own half of the far stand. Follow the
// same reaction as the audio, but leave the seats still for a kick or reduced motion.
function terraceCheers(x, base, w, h) {
  const d = dayCurrent();
  if (!d || d.climax <= d.now || M.cut || RM || base < 12 || h < 12) return;
  // A pass need not interrupt the reaction while the ball changes hands.
  const team = M.set?.kind === 'try' ? M.set.team : M.ball.carrier?.team ?? M.ball.f?.team;
  if (team == null) return;
  const kit = M.kit[team], u = Math.min(h*0.06, clamp(w*0.0028, 1, 3.6));
  ctx.save();
  ctx.globalAlpha *= 0.78*clamp((d.climax - d.now)*3, 0, 1);
  for (let i = 0; i < 9; i++) {
    const centre = x + w*(team*0.5 + 0.046 + i*0.051);
    if (centre < -u*5 || centre > V.W + u*5) continue;
    const lift = Math.sin(5*d.now + i*1.6);
    ctx.save(); ctx.translate(centre, base - h*(0.38 + (i*5%7)*0.055 + 0.045*lift));
    ctx.rotate(lift*0.18);
    ctx.fillStyle = kit.fill; ctx.fillRect(-4*u, -u, 8*u, 2*u);
    ctx.fillStyle = kit.trim;
    for (const edge of [-3, 2]) ctx.fillRect(edge*u, -u, u, 2.8*u);
    ctx.restore();
  }
  ctx.restore();
}
function drawTerraces(view, top, night) {
  const c = terraceStrip(night);
  if (!c) return;
  const W = V.W, H = V.H, cam = typeof view === 'number' ? null : view;
  const span = cam?.sideOn ? 128 : 78;
  const d = cam ? cam.u.x : 1, z = cam?.sideOn ? cam.Cy + 4 : cam ? (d > 0 ? 124 - cam.Cx : cam.Cx + 4) : 1;
  if (z <= 0) return;
  const k = cam ? cam.F/z : 0, base = cam ? cam.hz + cam.ch*k : view;
  if (base <= top && !cam) return;
  const club = terraceArt.venue === 'club', county = terraceArt.venue === 'county';
  const roof = club ? 5.5 : county ? (turfHome() == null ? 6 : turfStand() ? 6.8 : 5) : 7.5;   // a club's own third step lower than a county final's stands, its fourth higher
  const tall = club || turfHome() == null ? 1 : roof/6;    // no camera (a kick at goal, a set piece and a duel give the horizon alone): a club's own stands as high for their step as they are in play
  const h = cam ? k*roof : Math.min(base*(club ? 0.62 : county ? 0.7*tall : 0.86), W*0.16*tall);
  const left = cam?.sideOn ? cam.Cx + 4 : cam ? (d > 0 ? cam.Cy + 4 : 74 - cam.Cy) : 0;
  const x = cam ? cam.cx - left*k : 0, w = cam ? span*k : W;
  // The Wide camera can see over the roof. Use a continuous backdrop even
  // when the far end disappears but the stand down the side is still visible.
  const wide = cam?.wide, clear = !night && matchConditions() === 'day';
  const sky = ctx.createLinearGradient(0, top, 0, Math.max(wide ? H*0.55 : base, top + 1));
  sky.addColorStop(0, night ? '#071226' : clear ? '#6d98ab' : wide ? '#263d4a' : '#4c6474');
  sky.addColorStop(1, night ? (wide ? '#162c4a' : '#254773') : clear ? '#d4e7ed' : wide ? '#4c6474' : '#c4d0d2');
  if (base > top) { ctx.fillStyle = sky; ctx.fillRect(0, top, W, base - top); }
  if (cam) {
    terraceSide(c, cam, -1, left, z, roof, sky);
    terraceSide(c, cam, 1, span - left, z, roof, sky);
    if (night && cam.wide) {
      for (const x of [28, 92]) for (const y of [-4, 74]) {
        const at = pr(cam, x, y, 6.25);
        if (at && at.sy < H + 50) terraceLights(at.sx, at.sy, clamp(at.k*2, 8, 28));
      }
    }
  }
  if (base > top) {
    ctx.drawImage(c, x - 0.5, base - h, w + 1, h);
    if (!club) terraceCheers(x, base, w, h);
  }
  // The near touchline leaves a strip of run-off on screen. Reuse the seated crowd below its rail.
  if (!club && cam?.sideOn && cam.Cy > 74) {
    const near = cam.F/(cam.Cy - 74), rail = cam.hz + cam.ch*near;
    if (rail < H) {
      const nx = cam.cx - left*near, nw = span*near, nh = 5.5*near;
      ctx.drawImage(c, 0, 76, 1024, 20, nx, rail, nw, near);
      ctx.drawImage(c, 0, 16, 1024, 60, nx, rail + near, nw, nh);
      ctx.fillStyle = 'rgba(5,15,30,.48)';
      ctx.fillRect(nx, rail, nw, nh + near);
    }
  }
  if (night) {
    const scale = clamp(h*(club ? 0.24 : county ? 0.33 : 0.39), 10, H*0.088);
    const banks = cam?.sideOn ? (club ? [0.22, 0.78] : [0.1, 0.3, 0.5, 0.7, 0.9]) : [0.13, 0.87];
    for (const f of banks) terraceLights(x + w*f, base - h*(club ? 0.87 : 0.93), scale);
  }
}

// A soft contact shadow and the longer pool cast by the sun or the two floodlight
// banks. Cache the footprint in local ground coordinates and flatten in perspective.
let turfShade = null;
function turfShadow(weather, dir) {
  const key = weather + dir;
  if (turfShade?.key === key) return turfShade.canvas;
  const canvas = turfShade ? turfShade.canvas : document.createElement('canvas');
  canvas.width = 112; canvas.height = 80;
  const g = canvas.getContext('2d');
  if (!g) return null;
  const shade = (x, y, a, b, theta, opacity) => {
    g.save(); g.translate(56 + x, 40 + y); g.rotate(theta); g.scale(a,b);
    const grad = g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0, 'rgba(7,13,17,' + opacity + ')');
    grad.addColorStop(0.6, 'rgba(8,15,21,' + 0.52*opacity + ')');
    grad.addColorStop(1, 'rgba(8,15,21,0)');
    g.fillStyle = grad; g.fillRect(-1,-1,2,2); g.restore();
  };
  if (weather === 'night') {
    for (const side of [-1,1]) shade(side*19, 11, 33, 9, side*0.58, 0.32);
  } else if (weather === 'day') shade(18*dir, 11*dir, 33, 11, 0.54, 0.39);
  shade(0, 1, 22, 12, 0, 0.35);
  turfShade = { canvas, key };
  return canvas;
}
function terraceFeet(cam, weather) {
  const stamp = turfShadow(weather, cam.u.x || 1), splash = weather === 'rain' && !RM;
  if (splash) { ctx.strokeStyle = 'rgba(217,230,237,.53)'; ctx.lineWidth = 1; }
  for (let i = 0; i < M.players.length; i++) {
    const p = M.players[i];
    const [x, y] = drawPos(p), q = pr(cam, x, y, 0);
    if (!q || q.sy > V.H + 32 || q.sx < -32 || q.sx > V.W + 32) continue;
    const k = q.k, flat = bvFlat(cam, q.z);
    if (stamp) ctx.drawImage(stamp, q.sx - 1.75*k, q.sy - 1.25*k*flat, 3.5*k, 2.5*k*flat);
    if (!splash || p.down > 0 || p.bind || p.vx*p.vx + p.vy*p.vy <= 6) continue;
    const t = (M.rt*3.2 + i*0.32)%1, up = t*(1 - t)*k;
    const drift = -(p.vx*cam.r.x + p.vy*cam.r.y)*k*0.08*t;
    const trailing = (p.vx*cam.u.x + p.vy*cam.u.y)*flat*k*0.08*t;
    ctx.beginPath();
    for (const j of [-2, -1, 1, 2]) {
      const sx = q.sx + drift + k*j*(0.07 + 0.13*t), sy = q.sy + trailing - up*(Math.abs(j) > 1 ? 0.5 : 1.17);
      ctx.moveTo(sx, sy); ctx.lineTo(sx + j*0.6, sy - 1.4);
    }
    ctx.stroke();
  }
}
function matchRain(top, cam, cut) {
  const W = V.W, H = V.H - top, t = M.rt;
  const n = clamp(Math.round(W*H/3900), 38, 138);
  // Near and distant rain in two strokes. The flags and chip are authoritative
  // on a goal kick, so there the rain follows the kick camera's crosswind too.
  const kick = cut?.kind === 'goal' && cut.g;
  const air = windNow(cut?.own || 0);                       // a duel faces along its owner's +x
  let cross = cam ? air.x*cam.r.x + air.y*cam.r.y : cut?.own != null ? air.y : air.x;
  if (kick && kick.cam && kick.W) {
    const wind = kick.W, right = kick.cam.r;
    cross = wind.mph < KICK.wind.calm ? 0 : wind.x*right.x + wind.y*right.y;
  }
  const slant = clamp(0.075*cross, -0.45, 0.45);
  for (let layer = 0; layer < 2; layer++) {
    const speed = layer ? 505 : 315;
    ctx.strokeStyle = layer ? 'rgba(234,250,255,.34)' : 'rgba(220,239,255,.22)';
    ctx.lineWidth = layer ? 1 : 0.8;
    ctx.beginPath();
    for (let i = layer; i < n; i += 2) {
      const travel = t*(speed + i%17*4), length = (layer ? 9 : 4) + i%4;
      const x = ((i*0.618034%1)*W + travel*slant%W + W)%W;
      const y = top + ((i*i*0.79123%1)*H + travel)%(H + 15) - 15;
      ctx.moveTo(x, y); ctx.lineTo(x + length*slant, y + length);
    }
    ctx.stroke();
  }
}

// Lighting across the grass is static at a given size. Rasterise once instead of
// shading a million pixels every frame. One phone-resolution surface, 4 MiB max.
let terraceWash = null;
function conditionWash(night) {
  const { W, H, dpr } = V;
  const scale = Math.min(dpr, 1024/Math.sqrt(W*H), 2048/Math.max(W,H));
  const w = Math.max(1, Math.floor(W*scale)), h = Math.max(1, Math.floor(H*scale));
  if (terraceWash && terraceWash.night === night && terraceWash.canvas.width === w && terraceWash.canvas.height === h) return terraceWash.canvas;
  const canvas = terraceWash ? terraceWash.canvas : document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) { terraceWash = null; return null; }
  const tint = night ? g.createRadialGradient(w/2, h*0.55, h*0.09, w/2, h*0.55, Math.max(w*0.6, h*0.75)) : g.createLinearGradient(0, 0, 0, h);
  tint.addColorStop(0, night ? 'rgba(143,231,211,.13)' : 'rgba(174,198,211,.38)');
  tint.addColorStop(0.45, night ? 'rgba(5,47,72,.13)' : 'rgba(45,85,114,.32)');
  tint.addColorStop(1, night ? 'rgba(1,12,42,.70)' : 'rgba(20,45,63,.46)');
  g.fillStyle = tint; g.fillRect(0, 0, w, h);
  terraceWash = { night, canvas };
  return canvas;
}

function drawConditions(view, top = 0) {
  if (!dayScenery() || V.W <= 0 || V.H <= 0) return;
  const weather = matchConditions(), night = weather === 'night';
  // A full-screen close-up paints its own sky and pitch. Keep the open-play
  // backdrop only while some of it is visible during the wipe or fade.
  if (typeof view !== 'number' && M.cut && M.cut.t >= CUT_IN && !(M.cut.exit > 0)) return;
  const W = V.W, H = V.H;
  ctx.save();
  if (view == null) ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); // Top's pitch is still in world units
  const cam = view && typeof view === 'object' ? view : null;
  if (view != null) drawTerraces(view, top, night);
  const wash = weather === 'day' ? null : conditionWash(night);
  // Stretch the existing wash as a high goal kick tilts the camera up.
  if (wash) ctx.drawImage(wash, 0, top, W, H - top);
  if (weather === 'rain' && !RM) matchRain(top, cam, typeof view === 'number' ? M.cut : null);
  if (cam) terraceFeet(cam, weather);
  if (M.cut && M.cut.kind === 'goal' && typeof view === 'number') {
    const shade = ctx.createLinearGradient(0, top, 0, H*0.35);
    shade.addColorStop(0, 'rgba(4,14,24,.93)'); shade.addColorStop(1, 'rgba(4,14,24,0)');
    ctx.fillStyle = shade; ctx.fillRect(0, top, W, H*0.35 - top);  // keep the wind readout legible
  }
  ctx.restore();
}
