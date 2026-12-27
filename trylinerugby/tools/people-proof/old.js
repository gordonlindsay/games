/* Today's men doing the same moves on the same paths, with the game's own poses, stride and timing (src/replay-3d-men.js, and the "drive" tackle of src/scenes-3d.js). Nothing here is made worse */
const OLD = {};
const olBody = l => r3Body(artBuild(l.b), l.g), olMix = (a, b, w, legs = w) => r3Mix(new Float32Array(R3_POSE), a, b, w, legs), olKeys = (q, K, u) => r3Keys(new Float32Array(R3_POSE), q, K, clamp(u, 0, K.length - 1.001));
const olRun = (B, dist, v, carry, sc) => { const g = r3Gait(v); return r3Stride(new Float32Array(R3_POSE), B, dist/(sc*g.length), g, carry); };
OLD.stand = (i, t, look, at = { x:60, y:35, yaw:0 }) => { const B = olBody(look), C = r3Clips(B); return [PROOF.old(i, olMix(C.idle[0], C.idle[1], 0.5 + 0.5*Math.sin(t*1.9)), at.x, at.y, at.yaw || 0, { look })]; };
OLD.sprint = (i, t, look, at = { x:60, y:35 }) => { const B = olBody(look), x = 7.6*t; return [PROOF.old(i, olRun(B, x, 7.6, 1, look.h/1.8), at.x + x, at.y, 0, { look })]; };
OLD.sidestep = (i, t, look, at = { x:60, y:35 }) => { const B = olBody(look), C = r3Clips(B), r = MOVE.sidestep.make(i, t, look, at); let d = 0; for (let u = 0; u < t; u += 0.02) { const a = MOVE.sidestep.make(i, u, look, at), b = MOVE.sidestep.make(i, Math.min(t, u + 0.02), look, at); d += Math.hypot(b.x - a.x, b.y - a.y); }
  let q = olRun(B, d, 6.2, 1, look.h/1.8); const s = t - 0.72; if (s > 0 && s < 0.42) q = olMix(q, olKeys(q, C.sidestep, s/0.36*5), r3Smooth(s/0.05)*r3Smooth((0.42 - s)/0.08)); return [PROOF.old(i, q, r.x, r.y, r.yaw, { look })]; };
OLD.tackle = (i, t, look, j, look2, at = { x:60, y:35 }) => {
  const h = MV_HIT, B = olBody(look), C = r3Clips(B), Sk = s3Clips(B), B2 = olBody(look2), C2 = r3Clips(B2), S2 = s3Clips(B2), hit = t - h, f = s3Fall(Math.max(0, hit), 0.36), sm = r3Smooth(f);
  const kx = at.x + (t < h ? -0.06 - 6*(h - t) : -0.06), tx = at.x + 0.62 + (t < h ? 3.6*(h - t) : 0);
  let k = olRun(B, Math.min(t, h)*6, 6, 1, look.h/1.8), q = olRun(B2, Math.min(t, h)*3.6, 3.6, 0, look2.h/1.8); const g = r3Smooth((t - 0.1)/0.25); q = olMix(q, S2.guard[0], g, g*0.45);
  const into = r3Smooth((t - h + 0.16)/0.14); if (into > 0) q = olMix(q, olKeys(q, [null, S2.wrap[0], S2.wrap[1], C2.tackle[1], C2.fall[2], C2.lying[0]], hit < 0 ? into : 1 + sm*4), 1); if (hit > 0) k = olMix(k, olKeys(k, [null, Sk.back[0], Sk.back[1], Sk.back[2]], f*3), 1);
  const on = hit > 0 ? 0.46*r3Smooth(hit/0.09) : 0, more = 0.10*sm, a = PROOF.old(i, k, kx - more, at.y, 0.18*(hit > 0 ? sm : 0), { look, down:sm }), b = PROOF.old(j, q, tx - on, at.y, Math.PI, { look:look2, down:r3Smooth((f - 0.2)/0.8) }); b.model[13] += 0.07*r3Smooth((f - 0.35)/0.6); return [a, b];
};
OLD.dive = (i, t, look, at = { x:60, y:35 }) => { const B = olBody(look), C = r3Clips(B), r = MOVE.dive.make(i, t, look, at), d = r.x - MOVE.dive.make(i, 0, look, at).x; let q = olRun(B, d, 7.2, 1, look.h/1.8); const u = t - 0.70; if (u > 0) q = olKeys(q, [null, ...C.dive.slice(0, 4), C.dive[3], C.dive[4]], u < 0.575 ? u/0.115 : 5 + (u - 0.575)/0.28); return [PROOF.old(i, q, r.x, r.y, 0, { look, down:r3Smooth(u/0.4) })]; };
/* and the new ones, in the same shape */
const NEW = {};
const nwMan = (i, r, look, more) => PROOF.new(i, r.q, r.x, r.y, r.yaw, { look, ...more, ball:r.b2 ? null : r.ball, tuck:!!r.ball && !r.b2 && (r.both || 0) < 0.5 });
for (const k of ['sprint', 'sidestep', 'dive', 'stand']) NEW[k] = (i, t, look, at) => [nwMan(i, MOVE[k].make(i, t, look, at), look)];
NEW.tackle = (i, t, look, j, look2, at) => { const who = u => nwMan(i, MOVE.tackle.make(i, u, look, at), look), a = who(t); return [a, nwMan(j, MOVE.tackle.other(j, t, look2, who), look2)]; };
