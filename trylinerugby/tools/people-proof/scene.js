/* The proof's scene, inside the game's own closure: one ground, one light and one camera for today's men and the new ones. */
const PROOF = window.PROOF = { shot:null };
PROOF.open = (weather = 'day') => {
  matchdayEnd?.(); newMatch(0, 3, { halfLen:240, diff:1, headless:false });
  // two invented strips in the game's own colours: nobody's club
  Object.assign(M.kit[0], { fill:'#1b2747', trim:'#f2b01e', hoops:true, design:'hoops', third:null }); Object.assign(M.kit[1], { fill:'#7a1f2b', trim:'#f2efe6', hoops:false, design:'plain', third:null });
  matchdayBegin?.(); M.tut = null;
  R3.off = false; r3Open(); R3.scale = 0;
  PROOF.shot = { weather, art:M.players.map(() => ({ wearShot:0 })), frames:[] };
  return M.players.map(p => [p.team, p.n, lookOf(p)]);
};
PROOF.old = (i, q, x, y, yaw, more = {}) => { const p = M.players[i], look = { ...lookOf(p), ...(more.look || {}) }, B = r3Body(artBuild(look.b), look.g); return r3Stand({ x, y, yaw, bank:more.bank || 0, down:more.down || 0, q:Float32Array.from(q), body:B, sc:look.h/1.8, wide:look.b/B.b, solid:true, track:{ i, p } }); };
PROOF.paint = (men, cam, more = {}) => { r3PaintFrame(PROOF.shot, { men, cam, way:more.way || [1, 1], keep:0, time:0, cheer:0, ball:more.ball || [0, 0.1, 0], axis:more.axis || [1, 0, 0], spin:0, held:more.held ?? 1 }); return more.raw ? null : R3.canvas.toDataURL('image/png'); };
PROOF.run = code => eval(code);                              // a tool's own few lines, inside the closure
/* a sheet of small pictures, one after another: shots is a list of { men, cam, o }, each cut to w x h from the middle of the frame */
PROOF.sheet = (shots, w, h, across) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w*across; c.height = h*Math.ceil(shots.length/across);
  shots.forEach((s, i) => { const { men, cam, o } = s(); PROOF.paint(men, cam, { ...o, raw:true }); const W = R3.canvas.width, H = R3.canvas.height, k = Math.min(W/w, H/h), sw = w*k, sh = h*k; g.drawImage(R3.canvas, (W - sw)/2, (H - sh)/2, sw, sh, (i%across)*w, Math.floor(i/across)*h, w, h); });
  return c.toDataURL('image/jpeg', 0.92);
};
