// The game's version, small at the foot of Settings (the owner, 26 Dec 2026: "Version number is ok"), so whoever is testing can say which copy
// they have. It is only worth reading if it moves: a change to the game's files must have a GAME_VERSION (src/data.js) higher than main's.
// The files are compared by the worker's own version (sw.js, a digest of everything a player's phone fetches), so a change to a check or to these
// notes needs no new number, however far main has moved on since. What this work changed is told from the main it was cut from or merged with (the
// merge base; on GitHub, which checks out the pull request merged into main with one commit behind it, that commit's first parent), and the number
// is compared with main as it is now, fetched where a checkout has not got it. On GitHub main must be there to read; a copy with no git, or no
// network, says it did not compare.
// node tools/version.mjs       (BASE=a ref to compare with, unless set main)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const git = (...args) => { try { return execFileSync('git', args, { cwd:root, encoding:'utf8', stdio:['ignore', 'pipe', 'ignore'], maxBuffer:64*1024*1024, timeout:60000 }); } catch { return ''; } };
const file = name => fs.readFileSync(root + name, 'utf8'), at = (ref, name) => (ref ? git('show', `${ref}:trylinerugby/${name}`) : '');
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };

const versionOf = data => (data.match(/^const GAME_VERSION = '([^']*)';$/m) || [])[1] || '';
const parts = v => v.split('.').map(Number), higher = (a, b) => { const [x, y] = [parts(a), parts(b)]; for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const shellOf = worker => (worker.match(/^const VERSION = '([0-9a-f]{24})';$/m) || [])[1] || '';
ok(higher('1.12', '1.11') && higher('1.20', '1.9') && higher('2.0', '1.99') && higher('1.12.1', '1.12') && !higher('1.12', '1.12') && !higher('1.9', '1.12'), 'which of two versions is higher is read by its numbers, 1.20 over 1.9');

const mine = versionOf(file('src/data.js')), shell = shellOf(file('sw.js'));
ok(/^\d+(\.\d+){1,2}$/.test(mine), `GAME_VERSION is a number a person can read out (${mine || 'none'})`);
ok(shell, 'sw.js names the version of the files it holds (node tools/build.mjs)');

let main = process.env.BASE || 'origin/main', theirs = at(main, 'src/data.js');
if (!theirs && !process.env.BASE) { git('fetch', '--quiet', ...(git('rev-parse', '--is-shallow-repository').trim() === 'true' ? ['--depth=1'] : []), 'origin', 'main'); main = git('rev-parse', 'FETCH_HEAD').trim(); theirs = at(main, 'src/data.js'); }   // --depth on a whole repository would cut its history short
if (theirs) {
  const parent = git('rev-list', '--parents', '-n', '1', 'HEAD').trim().split(' '), from = git('merge-base', 'HEAD', main).trim() || (parent.length > 2 ? parent[1] : ''), was = shellOf(at(from, 'sw.js')) || shellOf(at(main, 'sw.js')), now = versionOf(theirs);
  if (was === shell || shellOf(at(main, 'sw.js')) === shell) ok(true, `the game's files are as they were on main, version ${mine}`);
  else ok(higher(mine, now), `the game's files have changed, so its version is higher than main's: ${mine} here, ${now} on main (up by one in src/data.js, once this has main's latest in it)`);
} else if (process.env.GITHUB_ACTIONS || process.env.BASE) ok(false, `main could not be read (${main}), so the version could not be compared with it`);
console.log(`Version ${mine}: ${passed} checks passed, ${failed} failed${theirs ? '' : '; main could not be read here, so not compared with it'}.`);
process.exitCode = failed ? 1 : 0;
