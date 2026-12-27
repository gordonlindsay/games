/* The before and after: the same moment, the same ground, the same light and the same camera, today's players on the left and the new ones on the right */
const SIDE = { a:{ b:1, h:1.85, style:0, skin:2, g:0, hair:1 }, b:{ b:1.12, h:1.88, style:1, skin:4, g:0, hair:0 } };
SIDE.scene = {
  stand:{ label:'Standing', len:2.4, at:{ x:60, y:35, yaw:0 }, cam:t => { const a = -0.55 + t*0.42; return { eye:[60 + 4.3*Math.cos(a), 1.35, 35 + 4.3*Math.sin(a)], at:[60, 0.93, 35], fov:0.50 }; } },
  sprint:{ label:'Sprint with the ball', len:1.41, at:{ x:52, y:35 }, cam:t => { const x = 52.2 + 7.6*t; return { eye:[x + 3.6, 1.1, 30.2], at:[x + 0.05, 0.88, 35], fov:0.42 }; } },
  sidestep:{ label:'Sidestep', len:1.55, at:{ x:53, y:34 }, cam:t => { const r = MOVE.sidestep.make(0, t, SIDE.a, { x:53, y:34 }); return { eye:[Math.hypot(4.7, 0.6*Math.max(0, 57 - r.x)) + r.x, 1.35, 34.6], at:[r.x, 0.80, r.y + 0.05], fov:0.52 }; } },
  tackle:{ label:'Tackle', len:2.2, at:{ x:60, y:35 }, cam:t => { const u = r3Smooth((t - 0.2)/1.8), a = -1.25 + 0.55*u; return { eye:[60 + 6.6*Math.cos(a), 1.45 - 0.25*u, 35 + 6.6*Math.sin(a)], at:[59.85 - 0.6*(1 - r3Smooth(t/0.6)), 0.78 - 0.18*r3Smooth((t - 1.0)/0.6), 35], fov:0.50 }; } },
  dive:{ label:'Dive over the line', len:2.3, at:{ x:110, y:20 }, cam:t => { const x = MOVE.dive.make(0, t, SIDE.a, { x:110, y:20 }).x; return { eye:[x + 3.4, 1.05, 14.8], at:[x + 0.35, 0.72 - 0.2*r3Smooth((t - 0.9)/0.4), 20], fov:0.46 }; } },
};
SIDE.men = (k, t, now, looks = SIDE) => { const s = SIDE.scene[k], set = now ? NEW : OLD; return k === 'tackle' ? set.tackle(0, t, looks.a, 8, looks.b, s.at) : set[k](0, t, looks.a, s.at); };
SIDE.draw = (k, t, now, g, x, y, w, h) => {
  const s = SIDE.scene[k], men = SIDE.men(k, t, now), who = men[0], cam = s.cam(t), stage = (r3Open(), r3Stage(PROOF.shot));
  for (const [i, l] of [[0, SIDE.a], [8, SIDE.b]]) { const table = artColoursOf(kitOf(M.players[i].team, M.players[i]), l), o = stage.men[i]; R3_PARTS.forEach((p, j) => o.cols.set(r3Hex(table[p]), 3*j)); o.hair = R3_STYLES[lookArtStyle(l.style)] || 'short'; }   // the same skin and hair on both sides
  PROOF.paint(men, cam, { ball:k === 'stand' && !now ? [who.x + 0.35, 0.10, who.y - 0.55] : who.hold, axis:who.axis || r3Unit([who.model[0], who.model[1] + 0.12, who.model[2]]), held:k === 'stand' && !now ? 0 : 1, raw:true });
  const W = R3.canvas.width, H = R3.canvas.height, m = Math.min(W/w, H/h); g.drawImage(R3.canvas, (W - w*m)/2, (H - h*m)/2, w*m, h*m, x, y, w, h);
};
SIDE.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#0a1a14'; g.fillRect(0, 0, w, h); return [c, g]; };
SIDE.text = (g, s, x, y, px, col = '#f1eee4', align = 'left') => { g.font = `700 ${px}px 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif`; g.textAlign = align; g.fillStyle = col; g.fillText(s, x, y); };
SIDE.sheet = (rows, w = 700, h = 440) => {                    // rows: [move, second]
  const top = 64, gap = 10, [c, g] = SIDE.canvas(w*2 + gap*3, top + rows.length*(h + gap)); SIDE.text(g, 'Today', gap + 6, 44, 36); SIDE.text(g, 'The proof', w + gap*2 + 6, 44, 36, '#ffd84a');
  rows.forEach(([k, t, name], i) => { const y = top + i*(h + gap); SIDE.draw(k, t, false, g, gap, y, w, h); SIDE.draw(k, t, true, g, w + gap*2, y, w, h); g.font = "700 26px 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif"; g.fillStyle = 'rgba(6,18,13,.72)'; g.fillRect(gap, y + h - 40, 24 + g.measureText(name || SIDE.scene[k].label).width, 40); SIDE.text(g, name || SIDE.scene[k].label, gap + 12, y + h - 12, 26); });
  return c.toDataURL('image/jpeg', 0.93);
};
SIDE.frame = (k, t, note, w = 640, h = 480) => { const [c, g] = SIDE.canvas(w*2 + 6, h + 44); SIDE.draw(k, t, false, g, 0, 44, w, h); SIDE.draw(k, t, true, g, w + 6, 44, w, h); SIDE.text(g, 'Today', 12, 32, 28); SIDE.text(g, 'The proof', w + 18, 32, 28, '#ffd84a'); SIDE.text(g, SIDE.scene[k].label + note, w*2 - 6, 32, 24, '#c9d6cf', 'right'); return c.toDataURL('image/jpeg', 0.92); };
