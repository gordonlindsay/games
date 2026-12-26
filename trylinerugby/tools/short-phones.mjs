// Every main button in view as its page opens, on the phones a link is played on (26 Dec 2026): Safari keeps its address bar, so an 844x390 phone gives the
// page 844x340 and a 667x375 one 667x320, and the smallest is 568x320. A sweep found Start Career, Announce Squad, Take the Job, Play Match, Start
// Season and Continue half under the edge there, all of which fit at 844x390. The menus' scenes of tools/lang-screens.mjs, in English, one question
// of each moment (--fit); the pages meant to scroll to their button are listed there (FIT_OK). Exits 1 on any failure.
// TRYLINE_PLAYWRIGHT=1 node tools/short-phones.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); process.exit(0); }
const tool = fileURLToPath(new URL('./lang-screens.mjs', import.meta.url)), run = args => spawnSync(process.execPath, [tool, ...args], { encoding:'utf8', maxBuffer:1 << 26 });
// a match, a game being played and what is drawn on a pitch are not pages with a main button to find; the pause card, half time and full time are here as breaks
const play = /^(watch-|bot-(?!match-kids)|match|duels$|set-pieces|goal-kicks|hint-cards|banner|pitch-notes|matchday|replays|booth|rotate|tutorial|coach$|penalty)/;
const scenes = run(['--list']).stdout.split('\n').filter(n => /^[a-z]/.test(n) && !play.test(n));
const out = run(['--fit', '--size', process.env.SIZES || '844x390,667x375,844x340,667x320,568x320', '--only', scenes.join(',')]);
process.stdout.write(out.stdout); process.stderr.write(out.stderr || ''); process.exit(scenes.length > 40 ? out.status ?? 1 : 1);
