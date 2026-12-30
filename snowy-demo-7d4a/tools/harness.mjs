// Loads the game's own scripts from index.html into Node, so the checks always
// run the code that ships. Only the page around them is a stand-in.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const page = fileURLToPath(new URL('../index.html', import.meta.url));
export const read = file => fs.readFileSync(file || process.env.SNOWY || page, 'utf8');

export function scripts(html) {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
}
// Pick out the block that defines a global, such as window.Run.
export function block(html, name) {
  const found = scripts(html).filter(s => new RegExp('window\\.' + name + '\\s*=').test(s));
  if (found.length !== 1) throw new Error(name + ' is defined ' + found.length + ' times');
  return found[0];
}
export function load(html, names, window = {}, extra = {}) {
  // Blocks refer to one another as bare globals, some of them defined later.
  // Look each one up when it is used, as the page does.
  const scope = new Proxy(extra, {
    has: (_, k) => typeof k === 'string' && (k in extra || k === 'window' || /^[A-Z][a-z]\w+$/.test(k) && !(k in globalThis)),
    get: (_, k) => k === 'window' ? window : k in extra ? extra[k] : window[k]
  });
  // The built-ins go in as arguments, because looking each up is slow.
  const known = {window, Math, Object, Array, Number, Set, Map, String, Infinity, undefined};
  for (const name of names) new Function('scope', 'known', `with(scope){(function(${Object.keys(known)}){${block(html, name)}\n})(...known)}`)(scope, Object.values(known));
  return window;
}
export const game = html => load(html || read(), ['Run', 'RangeGame']);

// Repeatable random numbers, so a failure can be run again.
export function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// A scripted skier. It steers for the next gate, jumps the logs, dodges the
// boulders and shoots straight. `tuck` is how hard it pushes, `trick` what it
// tries on big air: a list of [direction x, direction y, seconds to hold].
export function pilot(Run, Range, {tuck = .4, aim = true, jump = true, trick = null, react = .42} = {}) {
  const s = {plan: null, lead: 0};
  return (p, dt) => {
    const I = {steer: 0, tuck: 0, brake: 0, jump: false, shoot: false, jumpHeld: false, aimX: 0, aimY: 0, pointer: null};
    if (p.range) {
      const shot = Range.perfectInput(p);
      return {...I, ...shot};
    }
    I.tuck = tuck;
    if (p.c.night && p.gap < 16 && p.flares && !p.cool) I.shoot = true;
    let goal = null;
    if (aim) {
      const mark = Run.nextMark(p);
      const ramp = Run.rowsAhead(p, 70).find(q => q.type === 'ramp');
      if (mark && mark.type !== 'station') goal = mark;
      if (ramp && (!goal || ramp.d < goal.d)) goal = ramp;
      for (const q of Run.rowsAhead(p, Math.max(8, p.v) * 1.3)) {
        if (q.type !== 'boulder') continue;
        const cross = Run.rowX(q, p, (q.d - p.d) / Math.max(5, p.v));
        if (Math.abs(cross - p.x) < 3) goal = {x: cross > 0 ? cross - 4.5 : cross + 4.5, d: q.d};
        break;
      }
    }
    if (goal) {
      const time = Math.max(.25, (goal.d - p.d) / Math.max(6, p.v) - .15);
      const drift = p.track.curvature ? p.track.curvature * p.v * p.v * (p.level ? .24 : .16) : 0;
      I.steer = Run.clamp(((goal.x - p.x) / time + drift) / 12.7 * 1.25, -1, 1);
    }
    if (jump && !p.y) {
      const log = Run.rowsAhead(p, Math.max(6, p.v) * .6).find(q => q.type === 'log');
      if (log && Math.abs(log.x - p.x) < 2.6 && (log.d - p.d) / Math.max(6, p.v) < react) I.jump = true;
    }
    if (trick && p.y > 0) {
      if (!s.plan) s.plan = Run.airLeft(p) > 1 ? trick : [];
      const [x = 0, y = 0, hold = 0] = s.plan;
      if (hold && p.air > .06 && p.air < .06 + hold) Object.assign(I, {jumpHeld: true, aimX: x, aimY: y, slide: true});
    } else if (!p.y) s.plan = null;
    return I;
  };
}
// Ski a whole run and note every flight on the way.
export function ski({Run, RangeGame}, mode, level, options = {}, {fps = 120, limit = 400, until = Infinity, setup} = {}) {
  const c = Run.course(mode), p = Run.racer(0, c, level, 2), drive = pilot(Run, RangeGame, options);
  setup?.(p, c);
  const events = {}, flights = [], dt = 1 / fps, steps = Math.max(1, Math.ceil(dt * 120));
  let flight = null, top = 0, high = 0;
  const emit = name => { events[name] = (events[name] || 0) + 1; };
  while (!p.ended && p.time < limit && p.d < until) {
    const I = drive(p, dt);
    for (let j = 0; j < steps && !p.ended; j++) {
      const v = p.v, d = p.d;
      Run.step(p, I, dt / steps, emit);
      I.jump = I.shoot = false;
      top = Math.max(top, p.v); high = Math.max(high, p.y);
      if (p.air && !flight) flight = {d, v, big: false, high: 0, from: p.time};
      if (flight) {
        if (p.big) flight.big = true;
        flight.high = Math.max(flight.high, p.y);
        if (!p.air) { flights.push({...flight, air: p.time - flight.from, land: p.d, impact: p.impact}); flight = null; }
      }
    }
  }
  return {p, c, events, flights, top, high, score: Run.score(p), time: Run.adjusted(p) / 100};
}
