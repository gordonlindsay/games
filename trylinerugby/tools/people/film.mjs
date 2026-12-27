// The men of before beside the new people, in the game's own scenes, as pictures for ffmpeg: node tools/people/film.mjs <scene> <folder>. scene: try, tackle, step, pass, caught, ruck
import fs from 'node:fs';
import { stage } from './stage.mjs';
const [, , scene, out] = process.argv, { page, close } = await stage({ more:fs.readFileSync(new URL('./look.js', import.meta.url), 'utf8') + '\nPROOF.L = L;', w:680, h:383, dpr:1.5 }), run = s => page.evaluate(x => PROOF.run(x), s);
fs.mkdirSync(out, { recursive:true }); await page.evaluate(async () => { await PROOF.run('L.load()'); PROOF.run('L.open()'); });
const all = await run(`(() => {
  const DUEL = { tackle:['tackle', 0, 'bighit', 'perfect', 'Big Hit'], step:['past', 0, 'break', 'perfect', 'Get Past'], pass:['pass', 0, 'drawn', 'perfect', 'Key Pass'], caught:['past', 0, 'tackled', 'early', 'Caught'] };
  const words = (g, s, x, y, c, a = 'left') => { g.font = '700 26px Arial'; g.textAlign = a; g.fillStyle = c; g.fillText(s, x, y); };
  L.pair = (a, b, label) => { const c = document.createElement('canvas'), w = a.width, h = a.height, g = c.getContext('2d'); c.width = 2*w + 6; c.height = h + 42; g.fillStyle = '#0a1a14'; g.fillRect(0, 0, c.width, c.height); g.drawImage(a, 0, 42); g.drawImage(b, w + 6, 42); words(g, 'Before', 12, 31, '#f1eee4'); words(g, 'New', w + 18, 31, '#ffd84a'); words(g, label, c.width - 12, 31, '#c9d6cf', 'right'); return c.toDataURL('image/jpeg', 0.92); };
  const both = f => { p3Turn(false); const a = f(); p3Turn(true); return [a, f()]; };
  if ('${scene}' === 'try') { const shot = L.film(0, 22), len = dayReplayDuration(shot); L.at = k => { const p = Math.min(1, k/30/len); return L.pair(...both(() => { r3Paint(shot, p); return L.copy(); }), 'A try, watched again'); }; return Math.ceil(len*30) + 12; }
  if ('${scene}' === 'ruck') { L.open(); M.phase = 'play'; M.dclock = 100; const a = M.players.filter(p => p.team === 1), b = M.players.filter(p => p.team === 0); Object.assign(a[0], { x:52, y:30, down:1 }); Object.assign(b[0], { x:51, y:31, down:0.5 }); Object.assign(M.ball, { state:'held', carrier:b[1] }); S3.last = -1e9; const S = s3Ruck({ team:1, x:52, y:30, tackler:b[0], dom:true }, true); L.at = k => L.pair(...both(() => L.paint(s3RuckFrame(S, k/30*0.7), S.shot)), 'The ball stolen at a ruck'); return Math.ceil(S.len/0.7*30); }
  const [kind, own, o, res, label] = DUEL['${scene}'], d = L.duel(kind, own, o, res); let t = 0; const step = 1/60; L.t = 0;
  // at full speed until the press, then at two fifths
  L.at = () => { const F = both(() => L.paint(d.frame(L.t), d.c.s3.shot)); const c = L.pair(...F, label + (d.c.out ? ', slowed down' : '')); L.t += d.c.out ? 0.4/30 : 1/30; return c; }; L.t = 0.35; const slow = d.c.tk + 0.55 - d.c.centre; return Math.ceil((d.c.centre - 0.35)*30 + slow*75);
})()`);
for (let k = 0; k < all; k++) fs.writeFileSync(`${out}/${String(k).padStart(4, '0')}.jpg`, Buffer.from((await run(`L.at(${k})`)).split(',')[1], 'base64'));
console.log(scene, all); await close();
