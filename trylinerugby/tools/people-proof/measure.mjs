// What 14 people cost, today's and the new: RECORDED=<recorded.json> node measure.mjs. The page's own thread is slowed by Chrome (1, 4 and 6 times); the drawing itself is done here by software, so its time says nothing about a phone
import fs from 'node:fs';
import { stage } from './stage.mjs';
const { page, close } = await stage({ inject:['scene.js', 'people.js', 'pose.js', 'moves.js', 'old.js', 'show.js'], w:844, h:390, dpr:2, data:'const REC=' + fs.readFileSync(process.env.RECORDED, 'utf8') + ';\n' });
const cdp = await page.context().newCDPSession(page), run = s => page.evaluate(x => PROOF.run(x), s);
console.log('load', JSON.stringify(await run('PP.load()'))); await page.evaluate(() => { PROOF.open(); });
await run(`(() => {
  PROOF.looks = M.players.map((p, i) => ({ ...lookOf(p), g:0 }));
  const spot = i => ({ x:44 + (i*37%14)*0.75, y:24 + (i*23%14)*1.55 });
  PROOF.crowd = (now, t) => PROOF.looks.map((l, i) => (now ? NEW : OLD).sprint(i, t + i*0.11, l, spot(i))[0]);
  PROOF.lens = { eye:[64, 3.2, 21], at:[52, 0.8, 35], fov:0.62 };
  PROOF.shotOf = now => { const men = PROOF.crowd(now, 0.3); return PROOF.paint(men, PROOF.lens, { ball:men[0].hold, axis:men[0].axis }); };
  PROOF.time = (now, n) => { const a = [], px = new Uint8Array(4); for (let k = 0; k < n; k++) { const t0 = performance.now(), men = PROOF.crowd(now, k/60), t1 = performance.now(); ppPaintFrame(PROOF.shot, { men:men.map(m => (m.eye = PROOF.lens.eye, m)), cam:PROOF.lens, way:[1, 1], keep:0, time:0, cheer:0, ball:men[0].hold, axis:men[0].axis || [1, 0, 0], spin:0, held:1 }); const t2 = performance.now(); R3.gl.readPixels(0, 0, 1, 1, R3.gl.RGBA, R3.gl.UNSIGNED_BYTE, px); a.push([t1 - t0, t2 - t1, performance.now() - t2]); } a.splice(0, 5); return [0, 1, 2].map(j => +a.map(v => v[j]).sort((x, y) => x - y)[a.length >> 1].toFixed(2)); };
})()`);
for (const now of [0, 1]) if (process.argv[2]) fs.writeFileSync(`${process.argv[2]}-${now ? 'new' : 'today'}.png`, Buffer.from((await run(`PROOF.shotOf(${now})`)).split(',')[1], 'base64'));
for (const rate of [1, 4, 6]) { await cdp.send('Emulation.setCPUThrottlingRate', { rate }); for (const now of [0, 1]) console.log(`slowed ${rate}x`, now ? 'new  ' : 'today', 'pose, submit, software drawing (ms):', (await run(`PROOF.time(${now},${rate > 1 ? 25 : 45})`)).join('  ')); }
console.log('triangles', JSON.stringify(await run(`(() => { const o = PROOF.looks.map(l => (r3BodyMesh(olBody(l)).index.length + r3HairMesh('short').index.length)/3), H = PP.data.H; return { today:Math.round(o.reduce((a, b) => a + b)/14), new:H.triangles, hair:H.hair, fourteenToday:o.reduce((a, b) => a + b), fourteenNew:14*(H.triangles + 1500), graphicsMB:+((PP.data.H.corners*(4 + 4 + 4 + 4 + 3 + 4 + 6*9) + H.triangles*6 + Object.keys(H.hair).length*(1500*6 + 2500*13) + (1024*1024 + 512*512)*4*4/3 + Object.keys(H.hair).length*512*512*4*4/3)/1048576).toFixed(1) }; })()`)));
await close();
