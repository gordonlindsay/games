// Takes the recorded run out of the npm package ara3d (dist/index.js), read as text and never run: node motion.mjs <ara3d dist/index.js> <out.json>
// Recorded by the Carnegie Mellon University Graphics Lab, mocap.cs.cmu.edu; turned to a T-pose by ara3d. See LICENCES.md. The file made here stays out of the repository.
import fs from 'node:fs';
const [, , from, to] = process.argv, s = fs.readFileSync(from, 'utf8'), out = {};
for (const id of ['run', 'strafe_left', 'strafe_right', 'walk']) {
  const i = s.search(new RegExp(`[{,]${id}:\\{duration:[.\\d]+,loop:!0,travel:\\[[^\\]]*\\],frames:`)), t = s.slice(i, i + 60000), one = re => t.match(re)[1];
  const b64 = re => { const b = Buffer.from(one(re), 'base64'); return Array.from(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))); };
  out[id] = { duration:+one(/duration:([.\d]+)/), frames:+one(/frames:(\d+)/), travel:one(/travel:\[([^\]]*)\]/).split(',').map(Number), bones:one(/bones:\[([^\]]*)\]/).replace(/`/g, '').split(','), rot:b64(/rot:`([^`]*)`/), hips:b64(/hips:`([^`]*)`/),
    dir:Object.fromEntries([...one(/dir:\{(.*?)\},bias/).matchAll(/(\w+):\[([^\]]*)\]/g)].map(m => [m[1], m[2].split(',').map(Number)])) };
  console.log(id, out[id].duration, out[id].frames, out[id].rot.length/4/out[id].bones.length, out[id].hips.slice(0, 6));
}
fs.writeFileSync(to, JSON.stringify(out));
