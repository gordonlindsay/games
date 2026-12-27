// The side by side as pictures, one clip a run: RECORDED=<recorded.json> node film.mjs <move> <folder>. ffmpeg makes the film from them
import fs from 'node:fs';
import { stage } from './stage.mjs';
const [, , move, out] = process.argv, FPS = 30, data = 'const REC=' + fs.readFileSync(process.env.RECORDED, 'utf8') + ';\n';
const { page, close } = await stage({ inject:['scene.js', 'people.js', 'pose.js', 'moves.js', 'old.js', 'show.js'], w:640, h:480, dpr:1.5, data });
fs.mkdirSync(out, { recursive:true });
await page.evaluate(async () => { await PROOF.run('PP.load()'); PROOF.open(); });
const len = await page.evaluate(m => PROOF.run(`SIDE.scene.${m}.len`), move), passes = move === 'stand' ? [[1, '']] : [[1, ''], [0.4, ', slowed down']]; let n = 0;
for (const [rate, note] of passes) for (let k = 0; k <= len*FPS/rate; k++) {
  const jpg = await page.evaluate(([m, t, s]) => PROOF.run(`SIDE.frame('${m}',${t},'${s}')`), [move, Math.min(len, k*rate/FPS), note]);
  fs.writeFileSync(`${out}/${String(n++).padStart(4, '0')}.jpg`, Buffer.from(jpg.split(',')[1], 'base64'));
}
console.log(move, n); await close();
