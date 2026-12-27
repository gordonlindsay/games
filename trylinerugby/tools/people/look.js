/* Scenes for tools/people/pictures.mjs, run inside the game's closure: L.duel and L.replay stage a real close-up and a real try, L.men stands anybody anywhere */
const L = {};
L.kits = () => { Object.assign(M.kit[0], { fill:'#1b2747', trim:'#f2b01e', hoops:true, design:'hoops', third:null }); Object.assign(M.kit[1], { fill:'#7a1f2b', trim:'#f2efe6', hoops:false, design:'plain', third:null }); };
L.load = async () => { for (let i = 0; i < 400 && P3.state !== 'ready'; i++) { p3Load(); await new Promise(r => setTimeout(r, 25)); } return P3.state; };
L.open = (weather = 'day') => { matchdayEnd(); newMatch(0, 3, { halfLen:240, diff:1, duels:'live', headless:false }); L.kits(); matchdayBegin(); daySkipIntro(); M.tut = null; R3.off = false; r3Open(); R3.scale = 0; L.shot = { weather, art:M.players.map(() => ({ wearShot:0 })), frames:[] }; };
L.copy = () => { const c = document.createElement('canvas'); c.width = R3.canvas.width; c.height = R3.canvas.height; c.getContext('2d').drawImage(R3.canvas, 0, 0); return c; };
L.paint = (F, shot = L.shot) => { r3PaintFrame(shot, { way:[1, 1], keep:0, time:0, cheer:0, held:1, spin:0, ball:[0, 0.1, 0], axis:[1, 0, 0], ...F }); return L.copy(); };
L.sheet = (pics, across, w, h, words = []) => {              // each cut from the middle to w by h
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = across*w; c.height = Math.ceil(pics.length/across)*h;
  pics.forEach((f, i) => { const p = f(), k = Math.min(p.width/w, p.height/h), x = (i%across)*w, y = Math.floor(i/across)*h; g.drawImage(p, (p.width - w*k)/2, (p.height - h*k)/2, w*k, h*k, x, y, w, h); if (words[i]) { g.font = '700 20px Arial'; g.fillStyle = 'rgba(6,18,13,.75)'; g.fillRect(x, y, g.measureText(words[i]).width + 16, 28); g.fillStyle = '#fff'; g.fillText(words[i], x + 8, y + 20); } });
  return c.toDataURL('image/jpeg', 0.93);
};
L.film = (team = 0, y = 34) => {                            // a try, recorded by the game's own recorder
  const c = M.players.filter(p => p.team === team)[3], dir = team ? -1 : 1, finish = team ? 9.6 : 110.4; Object.assign(M, { phase:'play', set:null, cut:null }); Object.assign(c, { x:finish - 34*dir, y, vx:8*dir, vy:0, fx:dir, fy:0, down:0 }); Object.assign(M.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
  M.players.forEach((p, i) => { if (p === c) return; p.run = [p.team === team ? 6.8 : 6.4, (i*37%13 - 6)*0.05]; p.x = finish - (36 + (i*7%9) - (p.team === team ? 0 : 12))*dir; p.y = clamp(y + (i*23%29 - 14)*1.3, 3, 67); });
  for (let i = 290; i >= 1; i--) { M.stepN++; c.x = M.ball.x = finish - 8*dir*i*STEP; for (const p of M.players) if (p !== c) { p.vx = p.run[0]*dir; p.vy = p.run[1]*6; p.fx = dir; p.fy = 0; p.x += p.vx*STEP; p.y += p.vy*STEP; } matchdayFrame(STEP); }
  M.stepN++; c.x = M.ball.x = finish; scoreTry(c); return dayState.lastTry;
};
L.duel = (kind, own, out, res) => {                          // a close-up as the engine deals it, judged the way asked for; gives its picture's frame at second t
  const c = forceDuel(kind, own); M.tut = null; if (kind === 'pass') { c.drift = out === 'sold' || out === 'covered'; c.fakeAt = null; c.driftAt = c.drift ? c.win[0] - 0.32 : null; }
  const at = res === 'perfect' ? c.centre : res === 'ok' ? c.win[0] + 0.02 : res === 'early' ? c.win[0] - 0.12 : c.win[1] + 0.017, act = res === 'late' ? null : kind === 'past' ? (out === 'tackled' && res === 'ok' ? -c.open : c.open) : kind === 'pass' ? (out === 'sold' || (out === 'tackled' && res === 'early') ? 'dummy' : 'pass') : 1;
  return { c, frame:t => { if (t >= at && !c.out) Object.assign(c, { judged:at, res, act, out, good:['break', 'drawn', 'sold', 'bighit', 'intercept', 'knock'].includes(out) }); const cam = duelCam(c), P = duelPose(c, t), Pl = duelPose(c, Math.max(0, t - 0.12)); return s3Frame(c, t, P, Pl, cam); } };
};
