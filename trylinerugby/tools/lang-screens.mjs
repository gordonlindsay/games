// Every screen and card of the game, walked in a real browser in each language: text that is cut, spills or overlaps, text that never went
// through translation (src/lang.js), and the proof that the English game still draws what it always did.
// node tools/lang-screens.mjs                          every language the game has, at 844x390, 667x375 and 956x440
//   --lang fr,ja | xx | en    some languages. English always runs first: a fault is only a fault where English at the same scene and size
//                             does not have it too. xx is the test language, which puts every translated phrase in brackets, so a word
//                             with none was never translated (it is not measured for fit). en alone is the English game, for --dump
//   --size 844x390,667x375    some sizes
//   --only home,career-hub    the scenes whose name starts so; a moment within one is scene/moment (--only banner/try)
//   --shots <folder>          a PNG of every moment, in <folder>/<size>/<language>/
//   --dump <file.json>        every moment's words: each visible run of text with where it is and how big, each label, and the canvas's
//   --compare a.json b.json   two dumps, every difference printed. Exits 1 if there is one
//   --game <folder>           another copy of the game (its index.html), such as the last release: one with no languages runs in English
//   --jobs 6                  pages at once      --list   the scenes' names      --all   every place a fault shows, not only the first
//   --fit                     English alone, and one question of every moment: is each main button (the yellow one) on the screen as its page opens?
//                             (tools/short-phones.mjs asks it of the menus at Safari's sizes)
// Exits 1 if a scene does not stage, a fault is found, a word was never translated, or two dumps differ.
// The English proof:  --lang en --game <the last release> --dump a.json, then --lang en --dump b.json, then --compare a.json b.json
// Not part of tools/check.mjs: it needs Playwright and a Chromium (npm i -g playwright && npx playwright install chromium), and says so and
// exits 0 where there is none. Layout is Chromium's at a phone's size: it is not a phone.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';

const argv = process.argv.slice(2);
const flag = name => argv.includes('--' + name);
const value = (name, or) => { const i = argv.indexOf('--' + name); return i < 0 || argv[i + 1] == null ? or : argv[i + 1]; };
const list = s => String(s || '').split(',').map(v => v.trim()).filter(Boolean);

/* ---------- the page's clock, chance and canvas ----------
   Set up before the game loads. Nothing in the page moves by itself: the clock, the timers and the animation frames go only when a scene
   says so (window.__turn), chance is seeded, and the date is always the same Sunday. The art, the fonts and the sounds still load in real
   time, so ready() waits for them before a scene begins. Two runs are then the same to the pixel. */
function pageSetup({ save, seed }) {
  const real = { later:window.setTimeout.bind(window), fetch:window.fetch.bind(window) };
  let now = 0, ids = 1, timers = [], frames = [], loading = 0;
  const START = Date.UTC(2026, 10, 8, 14, 0, 0), RealDate = Date;
  const at = (f, ms, args, every) => { timers.push({ id:++ids, at:now + Math.max(0, +ms || 0), f, args, every }); return ids; };
  window.setTimeout = (f, ms, ...args) => at(f, ms, args, 0);
  window.setInterval = (f, ms, ...args) => at(f, ms, args, Math.max(1, +ms || 1));
  window.clearTimeout = window.clearInterval = id => { timers = timers.filter(t => t.id !== id); };
  window.requestAnimationFrame = f => { frames.push({ id:++ids, f }); return ids; };
  window.cancelAnimationFrame = id => { frames = frames.filter(q => q.id !== id); };
  performance.now = () => now;
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(START + now); } static now() { return START + Math.round(now); } };
  window.fetch = (...a) => { loading++; const done = () => { real.later(() => loading--, 0); }; const p = real.fetch(...a); p.then(done, done); return p; };
  let s = seed;
  const random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = random;
  Crypto.prototype.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(random()*4294967296); return a; };
  window.AudioContext = window.webkitAudioContext = undefined;   // no sound: a running context draws on Math.random in its own time
  try { localStorage.clear(); if (save) localStorage.setItem('tryline.v1', JSON.stringify(save)); } catch (e) { /* no storage */ }
  // what the canvas is asked to write: each string with its box on the screen
  const said = [], fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y, max) {
    const str = String(text);
    if (str.trim() && !(this.canvas.id !== 'cv' && /^\d+$/.test(str.trim()))) {   // not a shirt's number painted on its own sheet, which is kept from one moment to the next
      const w = Math.min(this.measureText(str).width, max || Infinity), size = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 10])[1]), m = this.getTransform(), c = this.canvas;
      const x0 = this.textAlign === 'center' ? x - w/2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - w : x;
      const y0 = this.textBaseline === 'middle' ? y - size*0.36 : this.textBaseline === 'top' || this.textBaseline === 'hanging' ? y : y - size*0.72;
      const k = c.id === 'cv' && c.clientWidth ? c.clientWidth/c.width : 0, p = [[x0, y0], [x0 + w, y0 + size*0.72]].map(([a, b]) => [(a*m.a + b*m.c + m.e)*k, (a*m.b + b*m.d + m.f)*k]);
      said.push({ text:str, main:k > 0, x:p[0][0], y:p[0][1], x2:p[1][0], y2:p[1][1], a:this.globalAlpha });
    }
    return max === undefined ? fill.call(this, text, x, y) : fill.call(this, text, x, y, max);
  };
  /* A close-up drawn over the whole pitch (drawCut, src/render-setpieces.js) clips to the screen and paints it, so the pitch's words drawn
     before it in that frame (a Knock-On tag under the scrum) cannot be seen: said.cover is where the last such clip came, and the words
     before it are not measured for overlaps. One that is still wiping in or fading clips less of the screen or is see-through, so is not one */
  const C2 = CanvasRenderingContext2D.prototype, begin = C2.beginPath, rect = C2.rect, clip = C2.clip;
  C2.beginPath = function (...a) { this.__rects = []; return begin.apply(this, a); };
  C2.rect = function (x, y, w, h) { if (this.__rects) { const m = this.getTransform(); this.__rects.push([x*m.a + m.e, y*m.d + m.f, (x + w)*m.a + m.e, (y + h)*m.d + m.f]); } return rect.call(this, x, y, w, h); };
  C2.clip = function (...a) {
    const c = this.canvas, r = this.__rects;
    if (c.id === 'cv' && !a.length && r && r.length === 1 && this.globalAlpha >= 0.99 && r[0][0] <= 0.5 && r[0][1] <= 0.5 && r[0][2] >= c.width - 0.5 && r[0][3] >= c.height - 0.5) said.cover = said.length;
    return clip.apply(this, a);
  };
  const due = () => { let n = 0; for (;;) { const t = timers.filter(q => q.at <= now).sort((a, b) => a.at - b.at || a.id - b.id)[0]; if (!t || ++n > 5000) return; if (t.every) t.at += t.every; else timers = timers.filter(q => q !== t); t.f(...t.args); } };
  window.__turn = {
    said, seed:v => { if (v !== undefined) s = v; return s; },
    tick(ms = 1000/60) { const end = now + ms; while (now < end - 1e-6) { now = Math.min(end, now + 1000/60); due(); const q = frames; frames = []; for (const r of q) r.f(now); } },
    tick0() { now += 1000/60; due(); },                      // a frame's worth of clock and timers, with no frame drawn
    skip(ms) { now += ms; },                               // the clock alone: no frame, no step of the play
    real:ms => new Promise(ok => real.later(ok, ms)),
    async ready() {
      for (let i = 0; i < 4000; i++) {
        due();
        const T = window.__tryline;
        if (T && loading === 0 && (!T.behind.ART || ['ready', 'off'].includes(T.behind.ART.state))) break;
        await this.real(5);
      }
      await Promise.all([...document.fonts].map(f => f.load().catch(() => null)));
      await document.fonts.ready; await this.real(0);
      due();
    },
  };
}

/* ---------- what is on the screen ----------
   Runs in the page. The words: each text node that can be seen, with its element's path, its box and its size, and each label (aria-label,
   placeholder, title) of an element that can be. The faults, each { kind, sel, text, by }, by in CSS pixels past the edge:
   - cut: a box that hides what does not fit (overflow hidden or clip, an ellipsis, a line clamp) hides some of these words
   - spill: the words run past their own element, or past the content box of the button, card or panel they sit in
   - over: two runs of words lie on each other
   - off: words or a button past the screen's edge, where nothing scrolls them into view
   - scroll: a screen or a list scrolls
   - small: words under 9px
   English has some of these on purpose (a long club's name is cut with an ellipsis), so the tool only reports what English does not do too. */
function pageMeasure() {
  const vw = innerWidth, vh = innerHeight, round = r => [r.left, r.top, r.right - r.left, r.bottom - r.top].map(Math.round);
  const seen = new Map(), css = el => { let c = seen.get(el); if (!c) seen.set(el, c = getComputedStyle(el)); return c; };
  const path = el => {                                      // the nearest id, then the way down from it
    const up = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (e.id) { up.unshift('#' + e.id); break; }
      const cls = [...e.classList].filter(c => !/^(on|off|in|out|spent)$/.test(c))[0], same = e.parentElement ? [...e.parentElement.children].filter(x => x.tagName === e.tagName) : [e];
      up.unshift(e.tagName.toLowerCase() + (cls ? '.' + cls : '') + (same.length > 1 ? ':' + (same.indexOf(e) + 1) : ''));
    }
    return up.join('>');
  };
  const visible = el => el.checkVisibility({ checkOpacity:true, checkVisibilityCSS:true, opacityProperty:true, visibilityProperty:true });
  const layer = el => { const l = el.closest('.modal, .hq-side, .screen'); return l ? l.id : 'play'; };   // a player's panel on the squad lies over the cards beside it, as a card does (src/ui-squad.js); the play's own (the score, the buttons, the hints, the banner) all share the pitch
  const hides = v => v === 'hidden' || v === 'clip', scrolls = v => v === 'auto' || v === 'scroll';
  const painted = el => { const c = css(el); return el.tagName === 'BUTTON' || (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') || c.backgroundImage !== 'none' || parseFloat(c.borderTopWidth) > 0; };
  const runs = [], labels = [], faults = [], boxes = [], here = [];
  const fault = (kind, el, text, by) => { if (by > 1) faults.push({ kind, sel:path(el), text:text.slice(0, 90), by:Math.round(by) }); };
  const past = (a, b) => Math.max(b.left - a.left, a.right - b.right);   // how far a is past b's sides
  const marked = document.body.textContent.includes('⟦'), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement, text = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (!text || !el || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(el.tagName) || !visible(el)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) continue;
    const c = css(el), size = parseFloat(c.fontSize), R = { left:Math.min(...rects.map(r => r.left)), top:Math.min(...rects.map(r => r.top)), right:Math.max(...rects.map(r => r.right)), bottom:Math.max(...rects.map(r => r.bottom)) };
    const sel = path(el), own = el.getBoundingClientRect(), spoken = own.width <= 2 || own.height <= 2 || (c.position === 'absolute' && /inset\(50%|rect\(0/.test(c.clipPath + c.clip));
    let open = 0;                                          // the test language's brackets still open where these words begin: a phrase with a key cap in it is several runs
    if (marked) { let top = el; while (css(top).display === 'inline' && top.parentElement) top = top.parentElement; const before = document.createRange(); before.setStart(top, 0); before.setEnd(n, 0); for (const ch of before.toString()) open = ch === '⟦' ? open + 1 : ch === '⟧' ? Math.max(0, open - 1) : open; }
    runs.push({ sel, text, box:round(R), size:Math.round(size*10)/10, ...(spoken ? { spoken:true } : null), ...(open ? { open } : null) });
    if (spoken) continue;                                  // for a screen reader only: words, but nothing to fit
    if (size < 9) fault('small', el, text, 9 - size + 1.1);
    // the letters themselves, without the line's own leading: what is compared up and down
    const ink = rects.map(r => { const t = Math.max(0, (r.height - size*0.78)/2); return { left:r.left, right:r.right, top:r.top + t, bottom:r.bottom - t }; });
    const I = { left:R.left, right:R.right, top:Math.min(...ink.map(r => r.top)), bottom:Math.max(...ink.map(r => r.bottom)) };
    // the way up: what cuts it, what scrolls it, what holds it
    let sx = false, sy = false, held = false, cut = 0, clip = { left:-1e9, top:-1e9, right:1e9, bottom:1e9 }, cutter = null;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const k = css(e);
      if (k.display === 'contents') continue;
      const inline = k.display === 'inline', b = e.getBoundingClientRect(), bl = parseFloat(k.borderLeftWidth), bt = parseFloat(k.borderTopWidth), br = parseFloat(k.borderRightWidth), bb = parseFloat(k.borderBottomWidth);
      const pad = { left:b.left + bl, top:b.top + bt, right:b.right - br, bottom:b.bottom - bb };
      if (!inline) {
        if (hides(k.overflowX) && !sx) { const d = past(I, pad); if (d > cut) { cut = d; cutter = e; } clip.left = Math.max(clip.left, pad.left); clip.right = Math.min(clip.right, pad.right); }
        if (hides(k.overflowY) && !sy) { const d = Math.max(pad.top - I.top, I.bottom - pad.bottom); if (d > cut) { cut = d; cutter = e; } clip.top = Math.max(clip.top, pad.top); clip.bottom = Math.min(clip.bottom, pad.bottom); }
        if (e === el && k.textOverflow === 'ellipsis' && e.scrollWidth - e.clientWidth > cut) { cut = e.scrollWidth - e.clientWidth; cutter = e; }
        if (!held && !sx && painted(e)) {                  // the button, the card or the panel
          held = true;
          const inner = { left:pad.left + parseFloat(k.paddingLeft), right:pad.right - parseFloat(k.paddingRight) }, x = past(I, inner), y = sy || scrolls(k.overflowY) ? 0 : Math.max(b.top - I.top, I.bottom - b.bottom);
          if (Math.max(x, y) > 1 && !(hides(k.overflowX) && past(I, pad) > 1)) fault('spill', e, text, Math.max(x, y));
        } else if (e === el && !hides(k.overflowX) && !sx) fault('spill', e, text, past(I, b));
        if (scrolls(k.overflowX)) { sx = true; clip.left = Math.max(clip.left, pad.left); clip.right = Math.min(clip.right, pad.right); }
        if (scrolls(k.overflowY)) { sy = true; clip.top = Math.max(clip.top, pad.top); clip.bottom = Math.min(clip.bottom, pad.bottom); }
      }
      if (k.position === 'fixed') break;
    }
    if (cutter) fault('cut', cutter, text, cut);
    const out = Math.max(sx ? 0 : Math.max(-I.left, I.right - vw), sy ? 0 : Math.max(-I.top, I.bottom - vh));
    if (!cutter) fault('off', el, text, out);
    for (const r of ink) {                                   // what of it can be seen, for the runs that lie on each other
      const q = { left:Math.max(r.left, clip.left, 0), top:Math.max(r.top, clip.top, 0), right:Math.min(r.right, clip.right, vw), bottom:Math.min(r.bottom, clip.bottom, vh) };
      if (q.right - q.left > 2 && q.bottom - q.top > 2) boxes.push({ ...q, el, n, text, layer:layer(el) });
    }
  }
  // a button pinned to the foot of a page that scrolls (Start Season, Announce Squad, Start New Career) hides what goes under it: of those words only what shows over it is compared
  for (const p of [...document.querySelectorAll('button')].filter(e => css(e).position === 'sticky' && visible(e))) {
    const b = p.getBoundingClientRect(), l = layer(p);
    for (const q of boxes) {
      const x0 = Math.max(q.left, b.left), x1 = Math.min(q.right, b.right), y0 = Math.max(q.top, b.top), y1 = Math.min(q.bottom, b.bottom);
      if (q.layer === l && !p.contains(q.el) && x1 > x0 && y1 > y0 && p.contains(document.elementFromPoint((x0 + x1)/2, (y0 + y1)/2))) q.bottom = b.top;   // the button is what is seen there, never the words
    }
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.n === b.n || a.layer !== b.layer) continue;
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (x > 2 && y > 2) fault('over', a.el, `${a.text} | ${b.text}`, Math.min(x, y));
  }
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName !== 'svg') continue;
    const named = ['aria-label', 'placeholder', 'title', 'alt'].filter(a => el.getAttribute(a)), field = el.tagName === 'INPUT';
    const button = el.tagName === 'BUTTON' || el.getAttribute('role') === 'button';
    if (!named.length && !el.id && !button && !field && !scrolls(css(el).overflowY)) continue;
    if (!visible(el)) continue;
    const b = el.getBoundingClientRect(); if (b.width < 0.5 || b.height < 0.5) continue;
    for (const a of named) labels.push({ sel:path(el), attr:a, text:el.getAttribute(a) });
    if (el.id || button) here.push(path(el));
    const k = css(el);
    if (field && (el.value || el.placeholder)) {              // a field's own words: cut where they are wider than it
      const g = pageMeasure.ctx || (pageMeasure.ctx = document.createElement('canvas').getContext('2d')); g.font = `${k.fontStyle} ${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;
      if (el.value) labels.push({ sel:path(el), attr:'value', text:el.value });
      fault('cut', el, el.value || el.placeholder, g.measureText(el.value || el.placeholder).width - (el.clientWidth - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight)));
    }
    if (scrolls(k.overflowY) && el.scrollHeight > el.clientHeight + 1) fault('scroll', el, '', el.scrollHeight - el.clientHeight);
    if (button) {                                            // a button off the screen that nothing scrolls to
      let e = el.parentElement; while (e && !scrolls(css(e).overflowY)) e = e.parentElement;
      if (!e) fault('off', el, el.textContent.replace(/\s+/g, ' ').trim(), Math.max(b.bottom - vh, b.right - vw, -b.left, -b.top));
    }
  }
  // the canvas: what was drawn since the last moment, and, in the last frame, what ran off it or lies on something else
  const S = window.__turn.said, words = [...new Set(S.filter(q => q.a > 0.05).map(q => q.text.replace(/\s+/g, ' ').trim()))].sort(), last = S.slice(Math.max(S.mark || 0, S.cover || 0)).filter(q => q.main && q.a > 0.05);
  const ink = last.filter((q, i) => !last.some((o, j) => j < i && o.text === q.text && Math.abs(o.x - q.x) < 6 && Math.abs(o.y - q.y) < 6) && /[\p{L}]{2}/u.test(q.text));   // a word and its shadow are one
  for (const q of ink) { const by = Math.max(-Math.min(q.x, q.x2), Math.max(q.x, q.x2) - vw); if (by > 1 && by < q.x2 - q.x) faults.push({ kind:'off', sel:'canvas', text:q.text, by:Math.round(by) }); }
  for (let i = 0; i < ink.length; i++) for (let j = i + 1; j < ink.length; j++) {
    const a = ink[i], b = ink[j], x = Math.min(a.x2, b.x2) - Math.max(a.x, b.x), y = Math.min(a.y2, b.y2) - Math.max(a.y, b.y);
    if (x > 2 && y > 2) faults.push({ kind:'over', sel:'canvas', text:a.text + ' | ' + b.text, by:Math.round(Math.min(x, y)) });
  }
  S.length = 0; S.mark = 0; S.cover = 0;
  return { runs, labels, canvas:words, faults, here };
}

/* ---------- the hands that stage a scene ---------- */
function pageHelpers(T, env) {
  const turn = window.__turn, D = T.debug, shots = [], H = { w:innerWidth, h:innerHeight, results:env.results };
  const $ = H.$ = id => document.getElementById(id), get = x => (typeof x === 'string' ? $(x) : x);
  const all = H.all = sel => [...document.querySelectorAll(sel)];
  const vis = H.vis = x => { const e = get(x); if (!e || !e.checkVisibility({ checkOpacity:true, checkVisibilityCSS:true })) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  H.shown = () => all('.screen, .modal').filter(vis).map(e => e.id);
  const must = H.must = id => { if (!vis(id)) throw Error(`#${id} is not showing (${H.shown().join(', ') || 'no screen'} is)`); };
  H.screen = id => { for (const s of all('.screen')) s.hidden = s.id !== id; for (const m of all('.modal')) m.hidden = true; };
  const click = H.click = x => {                             // a tap on a button that can be seen. The clock moves on first, so a second tap that has to wait (CONFIRM) has waited
    const e = get(x); if (!e) throw Error(`no button ${x}`); if (!vis(e)) throw Error(`the button ${e.id || x} cannot be seen (${H.shown().join(', ')})`); if (e.disabled) throw Error(`the button ${e.id} is off`);
    turn.skip(700); e.click();
  };
  H.later = ms => { turn.skip(ms); turn.tick(); };            // some time later
  H.size = async (w, h) => { await window.__size(w, h); for (let i = 0; i < 200 && (innerWidth !== w || innerHeight !== h); i++) await turn.real(10); window.dispatchEvent(new Event('resize')); turn.tick(); };
  const still = () => {                                      // every transition and animation at its end, and the endless ones at their start
    for (const a of document.getAnimations()) { try { const t = a.effect && a.effect.getComputedTiming(); if (t && Number.isFinite(t.endTime)) a.finish(); else a.cancel(); } catch (e) { /* it went with its element */ } }
  };
  /* A moment: the last frame drawn again, everything at rest, what must be showing showing, then measured (pageMeasure) and, for --shots, photographed. */
  /* The main buttons under the edge of a page nobody has scrolled: each by its id or its words, and how far under. */
  const lowButtons = () => [...document.querySelectorAll('.btn.primary')].filter(b => b.checkVisibility() && b.getBoundingClientRect().height > 0 && !b.closest('[data-scroll]')).map(b => {
    let p = b.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
    return [b.id || b.textContent.trim().slice(0, 24), p && p.scrollTop > 0 ? 0 : Math.round(b.getBoundingClientRect().bottom - innerHeight)];
  }).filter(([, by]) => by > 1);
  /* A button with something of its own page over all of it, so no tap reaches it (26 Dec 2026: the strip round a pinned button lay over the whole close season).
     Asked at its middle and at four points round it: a tick box over the end of a row (Squad Day) leaves the row the rest. A card over the page is another
     layer; a button that is pinned covers what scrolls under it, which scrolls out from it. Skill without the ball is there to be gone through (1.42) */
  const coveredButtons = () => [...document.querySelectorAll('button:not(.act.off)')].filter(b => b.checkVisibility({ visibilityProperty:true, opacityProperty:true })).map(b => {
    const r = b.getBoundingClientRect(), own = b.closest('.modal, .screen'); if (r.width <= 1 || r.height <= 1) return null;
    let top = 0, low = innerHeight; for (let p = b.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)) { const q = p.getBoundingClientRect(); top = Math.max(top, q.top); low = Math.min(low, q.bottom); }   // what of it shows in its own list
    let by = null;
    for (const [u, v] of [[0.5, 0.5], [0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]]) {
      const x = r.left + r.width*u, y = r.top + r.height*v; if (x <= 0 || x >= innerWidth || y <= top || y >= low) continue;
      const on = b.closest('[inert]') ? null : document.elementFromPoint(x, y); if (!on || b.contains(on) || on.contains(b) || on.closest('.modal, .screen') !== own) return null;
      const over = on.closest('button') || on; if (getComputedStyle(over).position === 'sticky') return null;
      by = by || over;
    }
    return by && [b.id || b.textContent.trim().slice(0, 24), by.id || String(by.className).slice(0, 24) || by.tagName];
  }).filter(Boolean);
  const cap = H.cap = async (name, want, drawn, unlike) => {    // drawn: the frame on the screen is the one to take; unlike: see newFaults
    for (const id of [].concat(want || [])) must(id);
    if (env.only && !env.only(name)) return;
    if (shots.some(s => s.name === name)) throw Error('two moments called ' + name);
    const luck = turn.seed();                                // the game's chance is put back after, whatever the drawing and the wait spent of it
    if (!drawn) { turn.said.mark = turn.said.length; if (T.M) T.behind.frameDraw(0.0001, false); }
    still(); await document.fonts.ready; await turn.real(0); still();
    for (const id of [].concat(want || [])) must(id);
    shots.push({ name, ...(env.fit ? { low:lowButtons(), covered:coveredButtons() } : null), ...pageMeasure(), ...(unlike ? { unlike:[].concat(unlike).map(id => '#' + id) } : null) });
    if (env.shots) await window.__shot(name);
    turn.seed(luck);
  };
  H.taken = shots;
  H.run = n => { for (let i = 0; i < n; i++) turn.tick(); };  // whole frames, as the phone runs them
  H.frames = n => { H.run(n - 1); turn.said.mark = turn.said.length; H.run(1); };   // the same, the canvas's words read from the last of them only (cap(..., true))
  /* The play alone, quickly: n steps of the world with the clock and the timers, and the pitch drawn every `every` steps, so a note on it is never missed. */
  const step = (i, each, every = 12) => {                    // true on a step that drew
    turn.tick0(); const m = T.M; if (!m) return; m.stop = 0; if (each) each(i); if (!m.paused && m.phase !== 'break' && m.phase !== 'menu') T.update(T.STEP); D.updateHud(); if (i % every !== every - 1) return false; turn.said.mark = turn.said.length; T.behind.frameDraw(T.STEP, false); return true; };
  const play = H.play = (n, each) => { for (let i = 0; i < n; i++) step(i, each); };
  H.until = (f, max = 1200) => { for (let i = 0; i < max; i++) { if (f()) return; step(i); } throw Error('it never came: ' + f); };
  H.press = (k, s = 0) => { T.inputs[s][k + 'Pressed'] = true; };
  /* The stick pushed towards (x, y) on the pitch, whichever way the camera looks. */
  const push = H.push = (s, x, y) => { const inp = T.inputs[s], r = Math.hypot(x, y) || 1; inp.jx = 1; inp.jy = 0; const a = inp.world(); inp.jx = 0; inp.jy = 1; const b = inp.world(); inp.jx = (x*a.x + y*a.y)/r; inp.jy = (x*b.x + y*b.y)/r; };
  H.start = () => { if (!T.practice.state() || !T.practice.state().ready) throw Error('no ready card'); click(vis('pr-retry') ? 'pr-retry' : 'pr-runner'); turn.tick(); if (T.practice.state().ready) throw Error('the game did not start'); };

  /* A thumb. It runs on with the ball, after it without, taps what it is shown at about the right moment, and sometimes taps at nothing:
     kind 1 mashes every button, kind 2 wanders and taps now and then, a match's is the middling player. Its own chance, not the game's. */
  let seed = 7; const rnd = () => { seed = (seed*16807) % 2147483647; return seed/2147483647; };
  const thumb = (s, kind) => {
    const m = T.M, inp = T.inputs[s]; if (!inp || !m) return;
    inp.aDown = inp.aDown && rnd() > 0.04; inp.bDown = inp.bDown && rnd() > 0.06; inp.cDown = rnd() < (inp.cDown ? 0.985 : 0.004);
    if (kind === 1) { if (rnd() < 0.12) inp.aPressed = inp.aDown = true; if (rnd() < 0.05) inp.bPressed = inp.bDown = true; if (rnd() < 0.03) { const a = rnd()*6.28; inp.jx = Math.cos(a); inp.jy = Math.sin(a); } if (rnd() < 0.02) inp.flick = rnd() < 0.5 ? -1 : 1; return; }
    const c = m.cut;
    if (m.phase === 'cut' && c) {
      if (c.duel) { if (!c.th) c.th = { at:(c.win[0] + c.win[1])/2 + (rnd() + rnd() - 1)*0.35, wrong:rnd() < 0.3, none:rnd() < 0.1 }; if (c.th.none || c.th.done || c.t < c.th.at) return; c.th.done = true; if (c.kind === 'past') inp.flick = c.th.wrong ? -c.open : c.open; else if (c.kind === 'pass') inp[(!!c.drift) !== c.th.wrong ? 'bPressed' : 'aPressed'] = true; else inp.aPressed = true; return; }
      if (c.kind === 'goal') { const g = c.g, k = g.type === 'drop' ? 'b' : 'a'; if (g.watch || c.after || c.t < 0.3) return; if (!c.th) c.th = { aim:T.kick.aimFor(g, g.ctr) + (rnd() - 0.5)*0.12, rel:g.ctr*g.fill + (rnd() - 0.5)*0.25 }; const e = c.th.aim - g.aim; inp.jx = Math.abs(e) > 0.004 ? Math.sign(e)*Math.max(0.15, Math.min(1, Math.abs(e)/0.05)) : 0; inp.jy = 0;
        if (g.stage === 'power' || g.stage === 'hold') inp[k + 'Down'] = g.pt + 0.02 < c.th.rel; else if (Math.abs(e) <= 0.004 || c.t > 2.5) { if (!inp[k + 'Down']) inp[k + 'Pressed'] = true; inp[k + 'Down'] = true; } return; }
      inp.jx = 0; inp.jy = 0; if (rnd() < (c.kind === 'lineout' ? 0.02 : 0.1)) inp.aPressed = true; return;
    }
    const me = T.sides.ctrlOf(s); if (!me || m.phase !== 'play') return;
    if (rnd() < 0.05) { const b = m.ball, d = s ? -1 : 1, mine = b.state === 'held' && b.carrier === me, x = mine ? d : b.x - me.x, y = mine ? (rnd() - 0.5)*1.6 : b.y - me.y, away = kind === 2 && rnd() < 0.4 ? rnd()*6.28 : null; if (away == null) push(s, x, y); else push(s, Math.cos(away), Math.sin(away)); }
    if (rnd() < 0.02) { inp.aPressed = true; inp.aDown = rnd() < 0.3; } if (rnd() < 0.006) { inp.bPressed = true; inp.bDown = rnd() < 0.5; } if (rnd() < 0.006) inp.flick = rnd() < 0.5 ? -1 : 1;
  };
  /* Runs on while alive() and takes a moment each time key() says something new, up to max of them. A moment is taken only on a step that draws
     anyway, and is named by that step: taking one never changes what happens next, so a game goes the same way in every language, and two words
     that come out alike in one of them leave a moment out there and put none out of step. */
  H.watch = async (name, key, alive, want, frames, kind = null, max = 30) => {
    const had = new Set(); let n = 0;
    for (let i = 0; i < frames && alive(); i++) {
      const drew = step(i, kind ? () => thumb(0, kind) : null, 6); if (!alive()) break; if (!drew) continue;
      const k = key(); if (had.has(k) || !k.replace(/\|/g, '')) continue; had.add(k); if (n++ < max) await cap(`${name}-${String(i + 1).padStart(4, '0')}`, want, true);
    }
    if (!n && want) throw Error(name + ': nothing to see');
    if (alive() && T.practice.state()) { T.practice.finish(false, '', 0); turn.tick(); }
  };
  /* A whole match: every word the screen says in play, once each, and every card that stops it, answered as it comes. Taken and named as watch does it. */
  H.wholeMatch = async (frames, o) => {
    const had = new Set(), cards = {}; let n = 0, i = 0;
    const words = () => [['buttons', ['la', 'lb', 'lc'].filter(vis).map(x => $(x).textContent).join('/')], ['status', vis('h-stat') ? $('h-stat-w').textContent : ''], ['clock', $('h-sub').textContent.replace(/[\d:.]+/g, '')], ['banner', $('banner').textContent], ['hint', ['hc0', 'hc1'].filter(vis).map(x => $(x).innerText).join('/')], ['plates', vis('plates') ? $('plates').textContent : ''], ['caption', vis('h-cap') ? $('h-cap').textContent : '']];
    for (; i < frames && !T.M.over; i++) {
      const drew = step(i, () => { thumb(0); if (o.two) thumb(1); }, 6);
      const card = ['m-pen', 'm-tut', 'm-break'].find(vis);
      if (card) {
        cards[card] = (cards[card] || 0) + 1; const t = card + $(card).innerText.replace(/\d+/g, '#');
        if (!had.has(t) && cards[card] <= 12) { had.add(t); await cap(`${card.slice(2)}-${cards[card]}`, card); }
        if (card === 'm-break') { if (T.M.over) break; click('br-go'); } else if (card === 'm-tut') click(vis('tu-next') ? 'tu-next' : 'tu-play'); else click($('p-goal').disabled || cards[card] % 3 === 0 ? (cards[card] % 2 ? 'p-touch' : 'p-tap') : 'p-goal');
        continue;
      }
      if (drew) for (const [k, w] of words()) if (w && !had.has(k + w)) { had.add(k + w); if (n++ < 90) await cap(`${k}-${String(i + 1).padStart(5, '0')}`, 'hud', true); }
    }
    if (!T.M.over && i < frames) throw Error('the match stopped');
  };
  H.forceDuel = (k, t = 0) => { T.forceDuel(k, t); };
  H.duel = async (k, how) => {                               // one close-up played: never pressed, too soon, on gold, or the other button on gold
    const c = T.M.cut; if (!c) throw Error('no close-up'); let done = how === 'late';
    for (let i = 0; i < 400 && c.out == null && T.M.cut === c; i++) step(i, () => { const at = how === 'early' ? c.win[0] - 0.2 : (c.win[0] + c.win[1])/2; if (done || c.t < Math.max(0.3, at)) return; done = true; const inp = T.inputs[0], o = how === 'other'; if (k === 'past') inp.flick = o ? -c.open : c.open; else if (k === 'pass') inp[(!!c.drift) !== o ? 'bPressed' : 'aPressed'] = true; else inp.aPressed = true; });
    if (c.out == null) throw Error('the close-up had no verdict'); play(2);
  };
  H.kick = async (how, see, k = 'a') => {                    // a kick at goal: let go on gold, short of it, past it, or dragged to a side
    const c = T.M.cut, g = c.g, inp = T.inputs[0]; let last = '';
    const aim = T.kick.aimFor(g, g.ctr) + (how === 'left' ? -0.3 : how === 'right' ? 0.3 : 0), rel = (how === 'soft' ? 0.35 : how === 'hard' ? 1.2 : g.ctr)*g.fill;
    for (let i = 0; i < 900 && T.M.cut === c; i++) {
      step(i, () => { if (g.watch || c.after || c.t < 0.3 || how === 'wait') return; const e = aim - g.aim; inp.jx = Math.abs(e) > 0.004 && Math.abs(g.aim) < 0.5 ? Math.sign(e)*Math.max(0.15, Math.min(1, Math.abs(e)/0.05)) : 0; if (g.stage === 'power' || g.stage === 'hold') inp[k + 'Down'] = g.pt + 1.5*T.STEP < rel; else if (inp.jx === 0 || c.t > 3) { if (!inp[k + 'Down']) inp[k + 'Pressed'] = true; inp[k + 'Down'] = true; } });
      const b = $('banner').textContent; if (b && b !== last) { last = b; await see('verdict'); break; }
    }
    inp[k + 'Down'] = false;
  };
  H.maul = t => {                                            // a maul called, as tools/maul.mjs stages one
    const N = T.teams.NATIONS, S = D.settings(); S.cam = 0; D.startMatch(N[0], N[1], false); const m = T.M, P = m.players, d = t === 0 ? 1 : -1, b = m.ball;
    m.phase = 'play'; m.set = null; m.cut = null; m.duelPending = null; m.contact = null; m.clock = 40; for (const p of P) Object.assign(p, { vx:0, vy:0, down:0, tcd:0, bind:null, offside:0, sprint:0, sprinting:false, drawFrom:null });
    const own = P.filter(p => p.team === t), opp = P.filter(p => p.team !== t); own.forEach((p, i) => { p.x = 60 - d*(20 + 3*i); p.y = 5 + i*10; }); opp.forEach((p, i) => { p.x = 60 - d*(40 + i); p.y = 5 + i*10; });
    const c = own.find(p => p.n === 2), q = opp[0], mate = own.find(p => p.n === 1); Object.assign(mate, { x:60 - d*2.5, y:30.6 }); T.sides.side(0).ctrl = t === 0 ? c : opp[2]; T.maul.MAUL.cpu.base = 1; T.maul.MAUL.cpu.max = 1;
    let k = null;
    for (let i = 0; i < 600 && !k; i++) { Object.assign(c, { x:60, y:30, vx:d*6, fx:d, bind:null }); Object.assign(q, { x:60 + d*1.2, y:30, vx:-d*3, tcd:0, down:0, bind:null }); m.contact = null; b.state = 'held'; b.carrier = c; b.f = null; b.last = t; m.poss = t; const kk = T.contact.commitTackle(q, c, 'ai'); if (m.contact && T.maul.can(m.contact)) k = m.contact; else if (kk && T.maul.can(kk)) k = kk; }
    if (!k) throw Error('nobody could be bound into a maul'); if (t === 0) T.maul.press(0); else if (!m.cut) T.maul.call(k, T.maul.mate(c)); H.until(() => m.cut && m.cut.kind === 'maul', 120); play(20);
  };
  H.tutorial = (id, seat) => {                               // a tutorial card as its moment opens it
    D.tutReset(); const goal = id === 'goal' || id === 'drop'; D.tutStart(goal ? { kind:'goal', g:{ type:id === 'drop' ? 'drop' : 'place', team:seat, watch:false } } : ['past', 'pass', 'tackle', 'block'].includes(id) ? { duel:true, kind:id, own:seat } : { kind:id, team:seat, feed:seat }); must('m-tut');
  };
  H.matchStats = m => { const s = m.stats, two = (a, b) => [a, b]; for (const [k, v] of Object.entries({ conv:two(2, 1), pen:two(1, 0), dg:two(1, 0), gk:two(3, 1), tk:two(11, 9), duelN:two(4, 2) })) if (s[k]) for (const f of Object.keys(s[k])) if (Array.isArray(s[k][f])) s[k][f] = f === 'att' ? v.map(x => x + 2) : v.slice(); if (Array.isArray(s.gain)) s.gain = [212, 148]; };
  H.stats = c => { const r = c.results[0] && c.results[0].find(x => x.h === c.user || x.a === c.user) || null; const mk = () => ({ conv:{ made:3, att:4 }, pen:{ made:1, att:1 }, dg:{ made:0, att:1 }, tk:{ made:11, att:14 }, duelN:{ won:4, att:6 }, gain:212 }); if (!c.results.length) { c.results.push(c.fixtures[0].map(([h, a]) => ({ h, a, hs:20, as:10, ht:3, at:1 }))); c.round = 1; } for (const rd of c.results) for (const x of rd) if (x.h === c.user || x.a === c.user) x.stats = mk(); return r; };
  H.trophies = () => {                                       // a season won and one lost, and every cup, in the Trophy Cabinet
    const X = T.teams, K = T.cups, nat = id => X.natList('men').find(t => t.id === id), by = id => X.ALL_TEAMS.find(t => t.id === id) || X.NATIONAL.flat().find(t => t.id === id);
    const season = won => { X.newChamp(X.NATIONS[0], X.NATIONS.slice(1)); const c = X.champ(); for (let i = 0; i < 5; i++) { c.results.push(c.fixtures[i].map(([h, a]) => ({ h, a, hs:h === c.user ? (won ? 30 : 5) : 10, as:a === c.user ? (won ? 30 : 5) : 10, ht:2, at:2 }))); c.round++; } H.stats(c); X.setChamp(c); X.save(); X.load(); X.setChamp(null); };
    const run = (c, won) => { for (let n = 0; c && n < 12 && !K.cupDone(c); n++) { const f = K.cupFixture(c); if (!f) break; const h = f.home === c.user, u = won ? 30 : 5, t = won ? 10 : 30; K.cupRecord(c, h ? { score:[u, t], tries:[4, 1] } : { score:[t, u], tries:[1, 4] }); } if (c) K.retain(c); };
    season(false); season(true); turn.skip(5000); run(K.cupNew('euro', { user:by('BTH') }), true); run(K.cupNew('world', { user:nat('NZL') }), true); run(K.cupNew('tour', { user:K.cupTourSide('men') }), true); run(K.cupNew('county', { user:by('FAR') }), true); run(K.cupNew('world', { user:nat('SCO') }), false); K.set(null); X.setChamp(null);
  };
  const SIDES = ['Sevenoaks', 'Farnborough', 'Camberley', 'Bracknell RFC', 'Reading Abbey', 'Marlow'].map((name, i) => ({ name, kit:['#1b3a8f', '#b01f2e', '#0a7a3c', '#399913', '#101820', '#6a1b9a'][i], trim:'#ffffff' }));
  H.league = () => T.importer.clean({ teams:SIDES.slice(0, 5).map((s, i) => ({ key:'lg-Q' + i, id:['SVQ', 'FBQ', 'CMQ', 'BKQ', 'RDQ'][i], ...s, pace:3, power:3, handling:3, kicking:3, stamina:3 })) });
  H.importData = () => ({ club:{ key:'my1', name:'Bracknell RFC', kit:'#399913', trim:'#e4c200' }, league:SIDES.map((s, i) => ({ ...s, own:i === 3 })), teams:[], level:'county' });
  return H;
}

/* ---------- the scenes ----------
   Runs in the page: each scene sets the game up through window.__tryline and its own buttons, and calls cap(moment, what must be showing)
   for each thing to look at. Every scene starts from a fresh load (pageSetup) on the home with START's save. A button is found by its id
   or its data, never by its words, so a scene is the same in every language. In the tool itself it is called with nothing, for the names. */
function pageScenes(T, H) {
  const { $, all, click, cap, run, play, must, press, size, bot, settle } = H || {};
  const D = T && T.debug, X = T && T.teams, C = T && T.career, K = T && T.cups, S = T && T.store, L = T && T.locker, HM = T && T.home, P = T && T.picker, I = T && T.importer;
  const st = () => D.settings(), M = () => T.M;
  const team = id => X.ALL_TEAMS.find(t => t.id === id) || X.NATIONAL.flat().find(t => t.id === id), nat = (id, cat = 'men') => X.natList(cat).find(t => t.id === id);
  const named = n => X.ALL_TEAMS.find(t => t.name === n) || X.NATIONAL.flat().find(t => t.name === n);
  const say = (en, ...v) => (T.lang && T.lang.T ? T.lang.T(en, ...v) : en);   // a banner's word shown for its size alone: the moment itself is in match/ and bot/
  const MADE = { key:'my1', id:'BRK', name:'Bracknell RFC', kit:'#399913', trim:'#e4c200', pace:3, power:3, handling:3, kicking:3, stamina:3 };
  const own = id => { st().myClub = id; st().myNat = 'ENG'; };
  const home = () => { D.goHome(); HM.fit(); };
  const bare = () => { T.coach.talkShut(); if (T.interview) T.interview.shut(); };   // a result alone: the talk and the interview that come up over one have scenes of their own (head-coach-talks, head-coach-interview)
  const native = (bought = [], prices = true) => {            // the iPhone app, as a new player has it, or with something bought
    S.setNative(true); S.setStarted(true); S.setBought(bought);
    if (prices) S.setPrices(Object.fromEntries(S.offers(null).concat(S.FAN_CLUBS.map(c => ({ id:c.product }))).map(o => [o.id, '£2.99'])));
    home();
  };
  const free = () => { S.setTier('free'); home(); };          // the web's own free tier, with the app's link
  // a league season as far as round n, his matches by `as`: W, D or L a round
  const champ = (me, others, as, cat) => {
    X.newChamp(me, others, cat); const c = X.champ(), SC = { W:[27, 10, 4, 1], D:[17, 17, 2, 2], L:[7, 24, 1, 3], B:[20, 24, 4, 3] };
    [...as].forEach((r, k) => {
      const [us, them, ut, tt] = SC[r];
      c.results.push(c.fixtures[k].map(([h, a]) => (h === c.user ? { h, a, hs:us, as:them, ht:ut, at:tt } : a === c.user ? { h, a, hs:them, as:us, ht:tt, at:ut } : { h, a, hs:15 + h, as:12 + a, ht:2, at:1 }))); c.round++;
    });
    X.setChamp(c); return c;
  };
  const hub = () => { H.screen('s-hub'); D.renderHub(); $('s-hub').scrollTop = 0; };
  const six = cat => X.natGroup('ENG', cat).map(t => X.catTeam ? X.catTeam(t, cat) || t : t);
  const cupPlay = (c, us, them) => { const f = K.cupFixture(c); if (!f) return false; const h = f.home === c.user, u = [us, Math.floor(us/6)], t = [them, Math.floor(them/6)]; return K.cupRecord(c, h ? { score:[u[0], t[0]], tries:[u[1], t[1]] } : { score:[t[0], u[0]], tries:[t[1], u[1]] }); };
  const cupShow = () => { K.render(); H.screen('s-cup'); };
  // a match as a person plays it, in open play with the ball in his hands
  const match = (a = nat('ENG'), b = nat('FRA'), o) => { D.startMatch(a, b, false, o); must('hud'); return M(); };
  const open = (at = 60) => { const m = M(); m.phase = 'play'; m.set = null; m.cut = null; m.contact = null; m.clock = 40; m.players.forEach((p, i) => { Object.assign(p, { vx:0, vy:0, down:0, tcd:0, bind:null, offside:0, x:p.team ? at + 22 + (i % 7)*2 : at - 8 - (i % 7)*2, y:6 + (i % 7)*9 }); }); return m; };
  const hold = (m, t, i = 1) => { const p = m.players.filter(q => q.team === t)[i]; m.ball.state = 'held'; m.ball.carrier = p; m.ball.f = null; m.ball.last = t; m.poss = t; if (t === 0) T.sides.setCtrl ? T.sides.side(0).ctrl = p : null; return p; };
  const hud = () => { D.render(T.STEP); D.updateHud(); };
  // Manage's menu (29 Dec 2026, src/ui-manage-nav.js): a tab along the top and the page in the list under it (its first, or the one named; a tab with one page has no list), a page of the
  // section you are in, how the page works under the cog, and Play, Watch or Instant in a card beside Kick Off
  const up = () => all('.screen').find(H.vis) || document.body, tab = (k, p) => { click(up().querySelector(`.mb-tab[data-sec="${k}"]`)); if (!$('m-pages').hidden) click($('mn-list').querySelector(p ? `[data-page="${p}"]` : '[data-page]')); else if (p) throw Error(`no list under ${k}, for ${p}`); }, page = k => tab(up().querySelector('.mb-tab[aria-current]').dataset.sec, k), how = k => { click('hz-how'); click('hz-' + k); };
  const lists = async (name, secs, unlike) => { for (const k of secs) { click(up().querySelector(`.mb-tab[data-sec="${k}"]`)); await cap(name + '-' + k, ['m-pages', 'mn-list'], false, unlike); click(up().querySelector(`.mb-tab[data-sec="${k}"]`)); } }, cog = () => click(up().querySelector('[data-mn-menu]'));   // each tab's list, as it comes down over the page, and away by its tab again; and the cog, which brings its Menu and puts it away
  const helpUp = () => { if (up().classList.contains('has-bar')) { click(up().querySelector('[data-mn-menu]')); click('mn-help'); } else click(up().querySelector('[data-help]')); };
  const help = async name => { helpUp(); await cap(name, ['m-hkey', 'hk-keylist']); click('hk-keyclose'); };   // how the page works: behind its ? where it has a head, in Menu where it has the bar (src/page-help.js; 26 Dec 2026)
  // careers, as tools/career-season.mjs sets them up
  const mk = o => { const cr = C.create({ name:'Alfie', pos:'B', num:7, club:team('BTH'), ...o }); C.set(cr); return cr; };
  const finishOrder = (cr, order) => { const c = cr.season, rk = i => order.indexOf(i); c.results = c.fixtures.map(rd => rd.map(([h, a]) => (rk(h) < rk(a) ? { h, a, hs:20, as:0, ht:4, at:0 } : { h, a, hs:0, as:20, ht:0, at:4 }))); c.round = 5; };
  const finish = (cr, place) => { const order = [1, 2, 3, 4, 5]; order.splice(place - 1, 0, cr.season.user); finishOrder(cr, order); };
  const rounds = (cr, n) => { const c = cr.season; for (let k = 0; k < n; k++) { c.results.push(c.fixtures[k].map(([h, a]) => ({ h, a, hs:h === 0 ? 24 : 10, as:a === 0 ? 24 : 7, ht:h === 0 ? 4 : 1, at:a === 0 ? 4 : 1 }))); c.round++; } };
  const skills = (cr, v) => { for (const [k] of C.skills()) cr.skills[k] = v; };
  const answered = cr => { if (cr.season) cr.life.done = cr.season.id + ':' + cr.season.round; };
  const crCup = (cr, us, them) => { const f = C.ahead(cr), h = f.home === f.user; K.cupRecord(cr.cup, h ? { score:[us, them], tries:[Math.floor(us/5), Math.floor(them/5)] } : { score:[them, us], tries:[Math.floor(them/5), Math.floor(us/5)] }); };
  const euro = o => { const cr = mk(o); cr.year = 2; finish(cr, 1); C.advance(); return cr; };
  const world = o => { const cr = mk(o); cr.year = 4; cr.country = 'ENG'; skills(cr, 85); finish(cr, 2); C.advance(); return cr; };
  const tour = o => { const cr = mk({ pos:'F', num:2, club:team('DUB'), ...o }); cr.year = 6; cr.country = 'IRE'; skills(cr, 95); finish(cr, 4); C.advance(); finish(cr, 3); C.advance(); return cr; };
  const whistle = (us, them, tu, tt) => { const m = M(); m.half = 2; m.score = [us, them]; m.tries = [tu ?? Math.floor(us/6), tt ?? Math.floor(them/6)]; T.arcade.endHalf(); };
  const full = (go, us, them) => { click(go); whistle(us, them); };
  const exit = () => { D.exitMatch(); H.later(6000); };       // back to the menu, and the last banner gone
  const FORMS = { some:{ w:6, d:1, l:3, last:'WWLDW' }, long:{ w:124, d:18, l:96, last:'LLDWW' } };
  const form = (t, f) => HM.form.set([{ k:HM.form.key(t), ...f }]);

  return {
    /* ---------- the first launch ---------- */
    'setup': async () => {
      const R = T.profile;
      R.open(); R.step(R.at('age')); await cap('age', 's-setup');   // Your Union and Your Name first since 20 Dec 2026: the setup-who scene
      // #56: the setup has no gender question, and Play a Quick Match moved to the Difficulty step
      for (const age of ['mini', 'junior', 'adult']) { R.step(R.at('age')); R.answer(age); R.step(R.at('level')); await cap('level-' + age, ['s-setup', 'su-quick']); }
      R.step(R.at('club')); await cap('club', 'm-filter');
      P.filterType('farn'); await cap('club-search', 'm-filter');
      R.clubPick(team('FAR')); R.step(R.at('club')); await cap('club-picked', 's-teams');
      R.step(R.at('look')); await cap('look', ['s-career-look', 'ck-skip', 'ck-body-f']);   // #56: Your Look's Male | Female row, always there, sets the teams
      click($('ck-tab-hair')); click($('ck-hair').children[3]); await cap('look-begun', ['s-career-look', 'ck-done']);   // Hair Colour's tab first: one grid at a time (2026-12-19)
      click($('ck-body').children[1]); await cap('look-female', ['s-career-look', 'ck-body-f']);
    },
    'setup-who': async () => {                                // Your Union and Your Name (20 Dec 2026, several players on one phone)
      const R = T.profile;
      R.open(); await cap('union', ['s-setup', 'su-why']);
      R.step(R.at('name')); await cap('name', ['s-setup', 'su-name', 'su-why']);
      // in the iPhone app the line says the phone, on the web the device (20 Dec 2026, the owner: "Say Kept on This Phone"): the app is
      // Capacitor's bridge saying it is native (nativeOn), stubbed for this moment alone
      window.Capacitor = { isNativePlatform:() => true, Plugins:{} };
      try { R.step(R.at('name')); await cap('name-app', ['s-setup', 'su-name', 'su-why']); } finally { delete window.Capacitor; }
      $('su-name').value = 'Alexandra-Lo'; R.run().name = 'Alexandra-Lo'; R.step(R.at('name')); await cap('name-typed', ['s-setup', 'su-name']);
      // a player just added (as Add Player leaves storage, without its reload): Cancel on the first step
      T.players.reset(); T.players.ensure();
      localStorage.setItem('tryline.p.p2', JSON.stringify({ settings:{ myClubLegacy:false }, profile:{ age:'adult', gender:null, look:null, name:'Ann' }, who:'p2' }));
      localStorage.setItem('tryline.players', JSON.stringify({ v:1, on:'p1', n:2, list:[{ id:'p2', c:0 }, { id:'p1', c:1, fresh:1, prev:'p2' }], gone:[] }));
      T.players.reset(); T.players.boot(); R.open(); await cap('union-added', ['s-setup', 'su-back']);
      R.end(false); own('FAR'); T.profile.set({ age:'junior', gender:null, look:null, name:'Alexandra-Lo' }); T.profile.profileOpen(); await cap('profile-name', ['s-profile', 'pf-name']);
      window.Capacitor = { isNativePlatform:() => true, Plugins:{} };
      try { T.profile.profileOpen(); await cap('profile-name-app', ['s-profile', 'pf-name', 'pf-name-why']); } finally { delete window.Capacitor; }
    },
    'profile': async () => {
      own('FAR'); T.profile.set({ age:'adult', gender:'male', look:null }); T.profile.profileOpen(); await cap('adult', 's-profile');
      T.profile.set({ age:'mini', gender:'na', look:null }); T.profile.profileOpen(); await cap('mini', 's-profile');
      st().myClub = null; T.profile.set({ age:null, gender:null, look:null }); T.profile.profileOpen(); await cap('empty', 's-profile');
      own('FAR'); click('pf-look'); await cap('look', ['s-career-look', 'ck-back']);
    },

    /* ---------- several players on one phone (20 Dec 2026, src/ui-players.js) ---------- */
    'who-plays': async () => {
      // a family made in storage as Add Player leaves it: this game player 1, the rest parked, then a launch's own reading of it
      const LOOK = (g, skin, hair, style) => ({ g, skin, hair, style, b:1 });
      const fam = (more, me = { name:'Alexandra-Lo', age:'junior', look:LOOK(1, 2, 3, 9) }) => {
        own('FAR'); T.profile.set({ age:me.age, gender:null, look:me.look, name:me.name }); T.players.reset(); T.players.ensure();
        const list = [{ id:'p1', c:0 }];
        more.forEach((m, i) => {
          const id = 'p' + (i + 2);
          localStorage.setItem('tryline.p.' + id, JSON.stringify({ settings:{ myClubLegacy:false, myClub:m.club || null }, profile:{ age:m.age || null, gender:null, look:m.look || null, ...(m.name ? { name:m.name } : {}) }, who:id }));
          list.push({ id, c:i + 1, ...(m.fresh ? { fresh:1, prev:'p1' } : {}) });
        });
        localStorage.setItem('tryline.players', JSON.stringify({ v:1, on:'p1', n:list.length, list, gone:[] }));
        T.players.reset(); T.players.boot();
      };
      const KIDS = [{ name:'Sam', age:'mini', club:'BTH', look:LOOK(0, 4, 1, 2) }, { name:'Wiremu', age:'adult', club:'DUB', look:LOOK(0, 5, 0, 14) }];
      fam(KIDS.slice(0, 1)); home(); await cap('home-badge', ['s-home', 'b-player']);
      HM.open('settings', null, 'team'); await cap('team-tab', ['ts-team', 'b-players']);
      T.players.open('start'); await cap('start-two', 's-players');
      fam(KIDS); T.players.open('home'); await cap('three', ['s-players', 'pl-back']);
      fam([...KIDS, { name:'', age:null }, { name:'\u3055\u304f\u3089', age:'junior', club:'FAR', look:LOOK(1, 1, 2, 5) }, { fresh:true }]); T.players.open('home'); await cap('six', 's-players');
      T.players.manage(true); await cap('manage', ['s-players', 'pl-manage']);
      T.players.removeAsk('p3'); await cap('remove', ['m-remove', 'rm-keep']);
      T.players.removeClose(false);
      fam([]); home(); HM.open('settings', null, 'team'); await cap('team-tab-one', ['ts-team', 'b-players']);
    },

    /* ---------- the home ---------- */
    'home': async () => {
      home(); await cap('no-club', ['s-home', 'my-none']);
      own('FAR'); home(); await cap('club', 'my-name');
      form(team('FAR'), FORMS.some); home(); await cap('form', 'my-rec');
      form(team('FAR'), FORMS.long); home(); await cap('form-long', 'my-rec');
      own('BLO'); st().myClub = named('Bloemfontein').id; home(); await cap('long-names', 's-home');
      X.load && X.restore({ settings:{ ...st(), myClub:'my1' }, custom:[MADE] }); home(); await cap('made-team', 's-home');
    },
    'home-real': async () => {                                // last week's real result, and the form it leaves
      own('FAR'); T.real.set(H.results, '2026-11-17'); home(); await cap('won', 'my-real');
      const lost = JSON.parse(JSON.stringify(H.results)); Object.assign(lost.clubs.FAR, { opp:null, oppName:'United Services, Portsmouth', res:'L', f:10, a:24, why:'loss', boost:-1 });
      T.real.set(lost, '2026-11-17'); home(); await cap('long', 'my-real');
      form(team('FAR'), FORMS.some); home(); await cap('with-games', 'my-real');
      D.openTeams('quick'); await cap('team-card', 's-teams');
      home(); HM.open('match'); await cap('play', 'hp-match');
    },
    'home-notes': async () => {                               // what each tile says under its name
      own('FAR'); const note = async (name, f) => { X.setChamp(null); K.set(null); C.set(null); f(); home(); await cap(name, 'home-main'); };
      await note('champ', () => { champ(team('FAR'), ['WIM', 'OAE', 'BRC', 'TWE', 'QUI'].map(team), 'W'); st().last = 'champ'; });
      await note('champ-nations', () => { champ(nat('ENG'), six('men').filter(t => t.id !== 'ENG'), 'WWWW'); st().last = 'champ'; });
      await note('cup', () => { K.set(K.cupNew('euro', { user:team('BTH') })); st().last = 'champ'; });
      await note('cup-world', () => { K.set(K.cupNew('world', { user:nat('ENG') })); st().last = 'champ'; });
      await note('cup-tour', () => { K.set(K.cupNew('tour', { user:K.cupTourSide('men') })); st().last = 'champ'; });
      await note('career', () => { const cr = mk(); rounds(cr, 2); st().last = 'career'; });
      await note('career-euro', () => { euro(); st().last = 'career'; });
      await note('career-world', () => { world(); st().last = 'career'; });
      await note('career-tour', () => { tour(); st().last = 'career'; });
      await note('career-ended', () => { const cr = mk(); finish(cr, 1); st().last = 'career'; });
      await note('career-window', () => { const cr = mk(); cr.year = 2; skills(cr, 55); finish(cr, 3); C.advance(); st().last = 'career'; });
      await note('both', () => { champ(team('FAR'), ['WIM', 'OAE', 'BRC', 'TWE', 'QUI'].map(team), 'WL'); mk(); st().last = 'champ'; });
    },
    'home-tools': async () => {                               // beside the wordmark: the offline line, Install Game, Updating
      own('FAR'); home(); for (const id of ['app-tools', 'offline-status', 'b-install', 'offline-update']) $(id).hidden = false;
      await cap('updating', ['b-install', 'offline-update']); $('offline-update').hidden = true;
      if (innerHeight <= 340) $('b-install').hidden = true;    // on Safari's bars Offline Ready gives way to Install Game (styles.css): it is up only without it
      await cap('offline', innerHeight <= 340 ? 'offline-status' : ['b-install', 'offline-status']);
    },
    'home-app': async () => {                                 // the iPhone app, free
      own('FAR'); native(); await cap('free', 's-home');
      HM.open('match'); await cap('play', 'hp-match'); for (const t of [0, 1, 2]) { HM.setTier(t); HM.open('champ'); await cap('competitions-' + t, 'hc-new'); }
      HM.open('drills'); await cap('games', 'hp-drills'); HM.open('settings', null, 'team'); await cap('team', 'ts-team'); HM.open('settings', null, 'game'); await cap('settings', ['hp-settings', 'b-grown']);
      native([S.FULL.id || 'tryline.full', 'tryline.fan.farnham']); await cap('super-fan', 's-home'); HM.open('settings', null, 'team'); await cap('super-fan-team', 'ts-team');
    },
    'home-free-web': async () => { own('FAR'); free(); await cap('home', 's-home'); HM.open('champ'); await cap('competitions', 'hc-new'); HM.open('settings', null, 'team'); await cap('team', 'ts-team'); },
    'play': async () => {
      own('FAR'); home(); click('b-match'); await cap('new', 'hp-match');
      champ(team('FAR'), ['WIM', 'OAE', 'BRC', 'TWE', 'QUI'].map(team), 'W'); st().last = 'champ'; HM.open('match'); await cap('continue-championship', 'b-gcont');
      X.setChamp(null); K.set(K.cupNew('world', { user:nat('ENG') })); HM.open('match'); await cap('continue-cup', 'b-gcont');
      
    },
    'competitions': async () => {
      own('FAR'); home(); click('b-match'); click('b-comps');
      for (const t of [0, 1, 2]) { HM.setTier(t); HM.open('champ'); await cap('tier-' + t, 'hc-new'); }
      st().myClub = null; HM.setTier(0); HM.open('champ'); await cap('no-club', 'hc-new'); own('BTH'); HM.open('champ'); await cap('national', 'hc-new');
      champ(team('BTH'), X.NATIONAL[0].filter(t => t.id !== 'BTH').slice(0, 5), 'WW'); HM.open('champ'); await cap('under-way', 'hc-go'); click('hc-fresh'); await cap('start-new', 'hc-fresh');
      X.setChamp(null);
      for (const [id, o] of [['euro', { user:team('BTH') }], ['world', { user:nat('ENG') }], ['tour', { user:K.cupTourSide('men') }], ['county', { user:team('FAR') }]]) { const c = K.cupNew(id, o); if (!c) continue; K.set(c); HM.open('champ'); await cap('under-way-' + id, 'hc-go'); }
    },
    'skill-games': async () => {
      home(); click('b-drills'); await cap('adult', ['hp-drills', 'pr-tackle']); click('pr-grown'); await cap('grown-ups', 'pr-grownups'); $('pr-grownups').scrollTop = 9999; await cap('grown-ups-end', 'pr-grownups');
      T.profile.set({ age:'junior', gender:null, look:null }); HM.open('drills'); await cap('junior', 'hp-drills');
      T.profile.set({ age:'mini', gender:null, look:null }); HM.open('drills'); await cap('mini', 'hp-drills');
    },
    'players': async () => { home(); HM.open('drills'); for (const id of ['tag', 'scrum', 'circle']) { click('pr-' + id); await cap(id, 'm-players'); click('mp-back'); } },
    'team-tab': async () => {
      home(); click('b-set'); HM.open('settings', null, 'team'); await cap('no-club', 'ts-team'); own('FAR'); HM.open('settings', null, 'team'); await cap('club', 'ts-team');
      H.trophies(); HM.open('settings', null, 'team'); await cap('trophies', 'b-cabinet'); T.importer.setLeague(H.league()); HM.open('settings', null, 'team'); await cap('my-league', 'ts-team');
    },
    'settings-tab': async () => {
      home(); HM.open('settings', null, 'game'); for (const i of [0, 1, 2, 3, 4]) { T.kids.segSet(i); HM.render(); HM.open('settings', null, 'game'); await cap('level-' + i, 'hp-settings'); }
      T.profile.set({ age:'mini', gender:'female', look:null }); HM.open('settings', null, 'game'); await cap('mini', 'hp-settings');
      if (T.lang && T.lang.open) { HM.open('settings', null, 'game'); click('b-lang'); await cap('union', 'm-lang'); T.lang.close(); }   // the Union button, where Language was
    },

    /* ---------- the team screen ---------- */
    'teams-quick': async () => {
      own('FAR'); D.openTeams('quick'); await cap('first', 's-teams');
      st().pick = [{ id:'FAR', cat:'men', g:null }, { id:'WIM', cat:'men', g:null }]; D.openTeams('quick'); await cap('both', 's-teams');
      st().pick = [{ id:'ENG', cat:'men', g:null }, { id:'RSA', cat:'men', g:null }]; D.openTeams('quick'); await cap('nations', 's-teams');
      for (const cat of ['women', 'minis']) { X.catPick(cat); await cap(cat, 's-teams'); }
      X.catPick('men'); const n = P.view(0).ladder.length; for (let i = 0; i < n; i++) { if (i) P.group(0, 1); await cap('group-' + (P.view(0).group.key || i), 's-teams'); if (i > 40) break; }
      // Tonga's and Samoa's own groups (NAT_MORE, src/data.js) lie past the 42 above: each is walked too, where the game has it
      for (const key of ['nat.tga', 'nat.sam']) { const at = P.view(0).ladder.findIndex(g => g.key === key); if (at > 41) { P.group(0, at - P.view(0).gi); await cap('group-' + key, 's-teams'); } }
    },
    'teams-modes': async () => {
      own('BTH'); for (const c of ['int', 'world', 'tour', 'sur', 'eng', 'county', 'euro']) { D.openTeams('champ', c); if (H.shown().includes('s-teams')) await cap('champ-' + c, 's-teams'); }
      st().myClub = null; D.openTeams('champ', 'eng'); await cap('champ-no-club', 's-teams'); own('BTH');
      D.openTeams('my'); P.filterShut(); await cap('my', 's-teams'); D.setTwo(true); D.openTeams('two'); await cap('two', 's-teams'); D.setTwo(false);
      if (C.UNION) C.UNION.on = false; C.newOpen(); D.openTeams('career'); P.filterShut(); await cap('career', 's-teams');   // every club, as before unions
      // The union's own: a career starts at a club of its country. England's is a long list with a Filter; France's, Italy's and Japan's
      // fit on one page, so they have none (pickFilterable, src/ui-menus.js)
      if (C.UNION) { C.UNION.on = true; C.newOpen(); D.openTeams('career'); P.filterShut(); await cap('career-union', 's-teams', false, 't-find'); }
    },
    'teams-pad': async () => { own('FAR'); st().pick = [{ id:'FAR', cat:'men', g:null }, { id:'WIM', cat:'men', g:null }]; D.openTeams('quick'); D.setDev('pad'); P.hint(); await cap('lift', 's-teams'); P.lift(0); P.hint(); await cap('lifted', 's-teams'); },
    'teams-made': async () => {
      X.restore({ settings:st(), custom:[MADE] }); own('my1'); T.importer.setLeague(H.league()); st().pick = [{ id:'my1', cat:'men', g:null }, { id:'FAR', cat:'men', g:null }]; D.openTeams('quick');
      const V = P.view(0).ladder; for (let i = 0; i < V.length && i < 8; i++) { P.group(0, i ? 1 : 0); await cap('group-' + i, 's-teams'); }
    },
    'teams-locked': async () => { own('FAR'); native(); D.openTeams('quick'); const n = P.view(0).ladder.length; for (let i = 0; i < n; i += 5) { await cap('group-' + i, 's-teams'); for (let k = 0; k < 5; k++) P.group(0, 1); } },
    'filter': async () => {
      own('FAR'); D.openTeams('quick'); P.filter(0, '', { dev:'touch', from:'sheet' }); await cap('open', 'm-filter');
      // down the columns as they go: every area, every country in it, every league or county in that
      const col = c => all('#fl-cols [data-col]').filter(e => e.dataset.col === String(c) && H.vis(e)).map(e => e.dataset.i), tap = (c, i) => { const b = all('#fl-cols [data-col]').find(e => e.dataset.col === String(c) && e.dataset.i === i); if (b) b.click(); if ($('m-filter').hidden) { P.filter(0, '', { dev:'touch', from:'sheet' }); return false; } return !!b; };
      for (const a of col(0)) { if (!tap(0, a)) continue; await cap('area-' + a, 'm-filter'); for (const b of col(1)) { tap(0, a); if (!tap(1, b)) continue; await cap(`area-${a}-${b}`, 'm-filter'); if (b !== '0' || a === '2') continue; for (const c of col(2)) { tap(0, a); tap(1, b); if (tap(2, c)) await cap(`area-${a}-${b}-${c}`, 'm-filter'); } } }
      for (const [name, q] of [['search', 'lon'], ['one', 'farnham'], ['place', 'sco'], ['league', 'regional'], ['nothing', 'zzz']]) { P.filterType(q); await cap(name, 'm-filter'); }
      P.filterClose(); st().myClub = null; D.openTeams('my'); await cap('clubs-only', 'm-filter'); P.filterType('eng'); await cap('clubs-only-search', 'm-filter');
    },
    'builder': async () => {
      const B = T.stamina; B.openBuilder(null); await cap('levels', ['s-build', 'bd-levels']); B.builderLevel(X && T.ratings.TEAM_LEVELS[1].id); await cap('form', 'bd-form');
      const step = all('#bd-abs .step').find(b => b.dataset.d === '-1' && !b.disabled); click(step); await cap('spend', 'bd-level-note'); click('bd-level-change'); await cap('keep-level', 'bd-level-keep');
      B.builderLevel(T.ratings.TEAM_LEVELS[T.ratings.TEAM_LEVELS.length - 1].id); await cap('top-level', 'bd-form'); B.builderLevel(T.ratings.TEAM_LEVELS[0].id); await cap('lowered', 'bd-level-note');
      for (const d of T.kits.KIT_DESIGNS) { click(all('#bd-design button').find(b => b.dataset.design === d)); await cap('design-' + d, 'bd-dname'); }
      $('bd-name').value = 'Fuck'; click('bd-save'); await cap('name-no', 'bd-name-note'); $('s-build').scrollTop = 9999; await cap('foot', 's-build');
      X.restore({ settings:st(), custom:[MADE] }); B.openBuilder(X.custom()[0]); await cap('edit', 'bd-del'); click('bd-del'); await cap('delete', 'bd-del');
    },
    'squad': async () => {
      T.stamina.openBuilder(null); T.stamina.builderLevel(T.ratings.TEAM_LEVELS[0].id); click('bd-squad');
      for (let i = 0; i < 7; i++) { T.names.go(i); await cap('shirt-' + (i + 1), 'm-squad'); }
      $('sq-s').value = 'Smith'; $('sq-k').value = 'Smudge'; T.names.go(0); await cap('named', 'm-squad'); $('sq-s').value = 'Fuck'; T.names.go(1); await cap('name-no', 'sq-note'); $('sq-s').value = ''; click('sq-done'); await cap('builder', 'bd-squad-n');
    },
    'import': async () => {
      const u = () => I.state(), draw = async (n, w = 'm-import') => { I.render(); await cap(n, w); };
      own('FAR'); D.openTeams('quick'); I.open(); await cap('open', 'm-import'); u().step = 'web'; await draw('web', 'im-line'); u().step = 'link'; await draw('link', 'im-field');
      for (const k of Object.keys(I.MSG)) { u().err = I.MSG[k]; const e = I.MSG[k]; if (T.lang) u().err = say(e); await draw('err-' + k, 'im-err'); } u().err = '';
      $('im-url').value = 'javascript:x'; click('im-go'); await cap('bad-link', 'im-err'); u().err = ''; u().step = 'busy'; await draw('busy', 'im-go');
      const data = H.importData(); u().step = 'preview'; u().data = data; u().draft = { ...data.club }; await draw('club-and-league', 'im-league');
      click('im-lv-up'); await cap('level-up', 'im-level'); u().pick = true; await draw('colours', 'im-cols'); u().data = { ...data, club:null }; u().draft = null; await draw('league-only', 'im-league'); u().data = { ...data, others:[], teams:[], sides:[] }; u().draft = { ...data.club }; await draw('club-only', 'im-go');
      u().step = 'mine'; u().club = { ...MADE }; await draw('mine', 'im-mine'); T.importer.setLeague(H.league()); u().step = 'link'; u().data = null; await draw('remove', 'im-alt'); click('im-alt'); await cap('remove-sure', 'im-alt');
      I.setLeague(null); u().from = 'home'; await draw('from-home', 'im-back');
    },

    /* ---------- the Championship, the cups and the cabinet ---------- */
    'champ-hub': async () => {
      const others = six('men').filter(t => t.id !== 'ENG');
      for (const as of ['', 'W', 'WW', 'WWW', 'WWWW', 'WWWWW', 'L', 'LL', 'WLW', 'WWLW', 'WLWWW', 'LLLL', 'LLLLL', 'DWB', 'DDDDD', 'WWWWD', 'LWWWW', 'WWWWL']) { champ(nat('ENG'), others, as); hub(); await cap(as || 'start', 's-hub'); }
      champ(nat('ENG'), others, 'WWWWW'); hub(); $('hub-cabinet').open = true; await cap('cabinet', 'hub-history');
    },
    'champ-hub-more': async () => {
      const wom = six('women'), me = wom.find(t => t.id === 'ENG'); for (const as of ['', 'WWWWW']) { champ(me, wom.filter(t => t !== me), as, 'women'); hub(); await cap('women-' + (as || 'start'), 's-hub'); }
      const mates = X.NATIONAL[0].filter(t => t.id !== 'BTH').slice(0, 5); champ(team('BTH'), mates, 'WWWWW'); hub(); await cap('euro-offer', 'hub-euro'); click('hub-later'); await cap('euro-not-now', 'hub-new');
      champ(team('FAR'), ['WIM', 'OAE', 'BRC', 'TWE', 'QUI'].map(team), 'WW'); T.real.set(H.results, '2026-11-17'); hub(); await cap('real-form', 's-hub'); T.real.set(null);
      champ(nat('ITA'), six('men').filter(t => t.id !== 'ITA').concat(nat('ENG')).slice(0, 5), ''); hub(); await cap('stronger-side', 's-hub'); H.stats(X.champ()); hub(); for (const d of all('#s-hub details')) d.open = true; await cap('match-stats', 'hub-results');
    },
    'cup-hub': async () => {
      const go = async (name, c, marks) => { if (!c) throw Error('no cup for ' + name); K.set(c); cupShow(); await cap(name + '-start', 's-cup'); for (let i = 0; i < marks.length; i++) { cupPlay(c, marks[i] === 'W' ? 30 : marks[i] === 'D' ? 12 : 3, marks[i] === 'W' ? 6 : marks[i] === 'D' ? 12 : 30); cupShow(); await cap(name + '-' + marks.slice(0, i + 1), 's-cup'); const b = $('cup-pools'); if (b && H.vis(b)) { click(b); await cap(name + '-' + marks.slice(0, i + 1) + '-pools', 's-cup'); } if (K.cupDone(c) || !K.cupFixture(c)) break; } };
      await go('euro', K.cupNew('euro', { user:team('BTH') }), 'WW'); await go('euro-out', K.cupNew('euro', { user:team('BTH') }), 'L');
      await go('world', K.cupNew('world', { user:nat('ENG') }), 'WWWWW'); await go('world-out', K.cupNew('world', { user:nat('ITA') }), 'LLL'); await go('world-final-lost', K.cupNew('world', { user:nat('WAL') }), 'WDWWL');
      await go('tour', K.cupNew('tour', { user:K.cupTourSide('men') }), 'WLW'); await go('tour-lost', K.cupNew('tour', { user:K.cupTourSide('women'), cat:'women' }), 'LLL'); await go('tour-clean', K.cupNew('tour', { user:K.cupTourSide('men') }), 'WWW');
      await go('county', K.cupNew('county', { user:team('FAR') }), 'WWW'); await go('county-out', K.cupNew('county', { user:team('FAR') }), 'L');
      const w = K.cupNew('world', { user:nat('ENG', 'women'), cat:'women' }); K.set(w); cupShow(); await cap('world-women', 's-cup');
    },
    'cabinet': async () => { home(); H.screen('s-cabinet'); K.setHistory([]); K.renderCabinet('home-history'); await cap('empty', 's-cabinet'); H.trophies(); home(); HM.open('settings', null, 'team'); click('b-cabinet'); await cap('full', 's-cabinet'); $('s-cabinet').scrollTop = 99999; await cap('full-end', 's-cabinet'); for (const d of all('#s-cabinet details')) d.open = true; await cap('details', 's-cabinet'); },

    /* ---------- Career ---------- */
    'career-new': async () => {
      // The New Player screen as it was before unions, in every language: Farnham kept and Bloemfontein picked (a new career starts at a club of
      // the union's country, src/career.js, which is tools/career.mjs 15b's). The union's own start is the last moment
      if (C.UNION) C.UNION.on = false;
      C.newOpen(); await cap('first', 's-career-new'); own('FAR'); C.newOpen(); await cap('club', 's-career-new'); C.clubPick(named('Bloemfontein')); C.catPick(1); await cap('women', 's-career-new');
      T.careerPro.modePick(1); click($('cn-pos').children[0]); await cap('my-player', 's-career-new'); $('cn-name').value = 'Fuck'; click('cn-go'); await cap('name-no', 'cn-note'); click('cn-look-go'); await cap('look', 's-career-look');
      // My Team a club of the union's country: kept to start. Spain's union has no club in the game, so any club starts as before (careerHomeFits)
      if (C.UNION) { C.UNION.on = true; const u = T.lang.union(), at = X.ALL_TEAMS.find(t => !t.legend && C.clubHome(t) === u); if (at) { own(at.key || at.id); C.newOpen(); await cap('union-club', 's-career-new'); } }
    },
    /* Head Coach (src/ui-coach.js): Manage's New screen, the hub, Squad Day, the team sheet and a shirt's choices, a Test's result, the
       table, a man's page, a window's end, the close season, the World Cup's hub and pools, and the home with a job and a career, Manage
       locked (20 Dec 2026, the owner's five-mode menu: the chooser and Career's Player | Head Coach went) */
    'head-coach': async () => {
      const HC = T.coach;
      home(); click('b-manage'); await cap('manage', 's-manage'); click('mg-nation'); await cap('new', 's-coach-new');   // Manage's choice first (Club 2) click($('hk-cat').children[1]); await cap('new-women', 's-coach-new'); click($('hk-cat').children[0]);
      click('hk-go'); await cap('hub', 's-coach'); tab('team'); await cap('squad-day', 's-coach-squad'); click('hq-go'); await cap('hub-tests', 's-coach');
      // the match-day sheet (22 Dec 2026; the panel, 25 Dec 2026): the bench; a starter shown, with who could come in; the two side by side; a
      // swap of shirts; a bench player and where he could play; the goal kicker set, with one of the seven shown; the three ways to play it, and Menu; a change's note with Undo; Pick For Me's answer
      tab('team'); await cap('sheet', 's-coach-sheet');
      { const sh = HC.sheet(HC.get()), b = HC.bench(HC.get())[0].id;
        HC.sheetTap(sh.xi[5]); await cap('sheet-picked', 's-coach-sheet'); HC.sheetTap(b); await cap('sheet-beside', 'hz-panel'); HC.sheetRow(sh.xi[3]); await cap('sheet-swap', 'hz-panel'); HC.sheetRow(b); HC.sheetGo(); await cap('sheet-swapped', 'hz-note');
        HC.sheetTap(b); await cap('sheet-compare', 'hz-panel'); HC.sheetCancel(); HC.sheetCancel(); HC.sheetTap(HC.sheet(HC.get()).xi[3]); click('hz-k'); await cap('sheet-kicker', ['s-coach-sheet', 'hz-c']); HC.sheetCancel();
        click('hz-how'); await cap('sheet-how', 'm-how'); click('hz-how'); cog(); await cap('menu', ['m-menu', 'mn-help']); cog(); await lists('list', ['squad', 'team']);
        click('hz-auto'); await cap('sheet-auto', 'hz-note'); }
      how('sim'); click('hz-kick'); bare(); await cap('result', 's-coach-result'); click('hr-go'); click('hk-table'); await cap('table', 's-coach-table');
      HC.squadOpen('view'); await cap('squad', 's-coach-squad'); click(all('#hq-cols [data-id]')[0]); await cap('squad-man', ['s-coach-squad', 'hq-side']); click('hq-full'); await cap('man', 's-coach-player');
      // the carried seven (the review of 22 Dec 2026): a seven of your own from the last Test and a knock covered, said on the pitch; a Tired player on their card
      { const j = HC.get(), k0 = HC.HC.knock; HC.HC.knock = 0; HC.swapMen(HC.bench(j)[0].id, HC.sheet(j).xi[3]); HC.sim(); HC.HC.knock = k0;
        if (HC.ahead(j)) { HC.man(j, HC.sheet(j).xi[1]).knock = true; HC.carry(j); const t = HC.man(j, HC.sheet(j).xi[0]), f0 = t.fit; t.fit = 1; HC.sheetOpen(); await cap('sheet-carried', 'hz-note'); await cap('sheet-carried-bench', 'hz-bench'); t.fit = f0; HC.hub(); } }
      while (HC.get().stage === 'tests') HC.sim(); HC.hub(); await cap('end', 's-coach-end');
      HC.advance(); HC.announce(); while (HC.get().stage === 'tests') HC.sim(); HC.advance(); HC.hub(); await cap('close', 's-coach-close');
      // on to year 4's World Cup through the game's own calls (newYear only at a close season: setting the year by hand left the job on year 3's
      // Summer Tests, the review, 2026-12-20), then its hub, pools, team sheet, a result and its end; then England Women's World Cup hub
      for (let g = 0; g < 400 && !(HC.get().year === 4 && HC.get().win === 'world'); g++) { const j = HC.get(); if (j.stage === 'close') HC.newYear(); else if (j.stage === 'squad') HC.announce(); else if (j.stage === 'tests') HC.sim(); else HC.advance(); }
      if (HC.get().win !== 'world') throw Error('no World Cup in year 4');
      HC.announce(); HC.hub(); await cap('world-hub', 's-coach'); click('hk-table'); await cap('world-pools', 's-coach-table');
      HC.sheetOpen(); await cap('world-sheet', 's-coach-sheet'); how('sim'); click('hz-kick'); bare(); await cap('world-result', 's-coach-result');
      while (HC.get().stage === 'tests') HC.sim(); HC.hub(); await cap('world-end', 's-coach-end');
      HC.end(); const w = HC.create({ nat:'ENG', cat:'women', seed:3 }); w.win = 'world'; HC.openWindow(w); HC.set(w); HC.announce(); HC.hub(); await cap('world-women-hub', 's-coach');
      mk(); st().last = 'coach'; home(); await cap('home-both', 'home-main');   // Career's note and Manage's, each its own
      champ(team('FAR'), ['WIM', 'OAE', 'BRC', 'TWE', 'QUI'].map(team), 'WL'); home(); await cap('home-all', 'home-main'); X.setChamp(null);   // and Play's with them: all three notes at once (20 Dec 2026, for the owner's words on the tiles)
      C.set(null); const L = HC.create({ nat:'NZL', cat:'women', seed:3 }); L.year = 2; HC.set(L); T.store.setTier('free'); home(); await cap('home-locked', 'home-main'); click('b-manage'); await cap('manage-choice-locked', 's-manage'); click('mg-nation'); await cap('manage-locked', 'm-store'); T.store.close(); T.store.setTier(null);   // a locked job: Coach a Nation's lock on Manage's choice (Coach a Club free, Club 2), and its Unlock card
    },
    /* Head Coach v2, Stage 1 (21 Dec 2026, the owner): a man's sheet from each place it opens (a Squad Day row, the shirt picker's info
       button, the player of the match, the close season's retired and academy names), a man with special skills earned and close, his
       sheet with Make Captain and with the armband, Rename, the Key, and Back to the shirt picker it was opened from */
    'head-coach-man': async () => {
      const HC = T.coach;
      HC.start({ nat:'ENG', cat:'men', seed:5 }); HC.squadOpen('pick'); await cap('squad-ticks', 's-coach-squad');
      click(all('#hq-cols [data-id]')[0]); await cap('man-from-squad-day', 's-coach-player');
      click('hn-key'); await cap('key', 'm-hkey'); click('hk-keyclose');
      click('hn-rename'); await cap('man-rename', 'hn-name'); click('hn-rename'); click('hn-back');
      HC.announce(); HC.sheetOpen(); await cap('sheet-bench', 'hz-bench'); helpUp(); await cap('key-from-sheet', 'm-hkey'); click('hk-keyclose');
      const j = HC.get(), s = HC.sheet(j), fly = HC.man(j, s.xi[4]), prop = HC.man(j, s.xi[0]);
      fly.fit = 1; fly.form = 1; prop.sk[1] = 96; prop.sk[4] = 90; prop.form = -1;   // today's reasons on the fly-half; Crunch earned and Engine close on the loosehead
      HC.sheetTap(s.xi[4]); await cap('sheet-panel', 'hz-tray'); click(all('#hz-tray [data-player]')[0]); await cap('man-from-sheet', 's-coach-player');
      click('hn-back'); await cap('sheet-back', 'hz-tray'); HC.sheetCancel(); HC.sheetTap(s.xi[0]); click(all('#hz-tray [data-player]')[0]); await cap('man-traits', 's-coach-player');
      if ($('hn-cap')) { click('hn-cap'); await cap('man-captain', 's-coach-player'); }
      const tight = HC.sheet(HC.get()).xi[2]; HC.swap(2, tight); HC.manOpen(tight, { to:'view' }); await cap('man-out-of-position', 's-coach-player');   // the tighthead at hooker
      HC.sheetOpen(); how('sim'); click('hz-kick'); bare();
      for (let g = 0; g < 4 && !all('#hr-news [data-player]')[0] && HC.get().stage === 'tests'; g++) { click('hr-go'); HC.sheetOpen(); how('sim'); click('hz-kick'); bare(); }   // Instant is seeded per fixture (Stage 2): a Test whose player of the match is theirs plays the same every time, so on to the next until one is ours
      const pom = all('#hr-news [data-player]')[0]; if (pom) { click(pom); await cap('man-from-result', 's-coach-player'); click('hn-back'); }
      for (let g = 0; g < 60 && HC.get().stage !== 'close'; g++) { const st0 = HC.get().stage; if (st0 === 'squad') HC.announce(); else if (st0 === 'tests') HC.sim(); else if (st0 === 'done') { HC.get().pool.slice().sort((x, y) => y.caps - x.caps)[0].age = 35; HC.advance(); } else HC.advance(); }   // the most capped man 35 at the year's end (nobody plays past 35, Stage 6a), so he retires and his sheet shows
      HC.hub(); const ret = all('#hy-body [data-ret]')[0];
      if (ret) { click(ret); await cap('man-retired', 's-coach-player'); click('hn-back'); }
      const kid = all('#hy-prog .hy-u20s [data-player]')[0];   // asked again: Back draws the close season afresh; an Under-20 (Stage 6a), where the academy's were
      if (kid) { click(kid); await cap('man-under-20s', 's-coach-player'); click('hn-back'); }
      HC.end();
    },
    /* Head Coach, Stage 2 (21 Dec 2026): the hub's Skip Ahead, its choices and two of its summaries (one year with nothing stopping it, and
       five years stopped at the World Cup's Squad Day), the team sheet with Instant last pressed, a Test finished without you (quit), and
       Automatic a result at a time (26 Dec 2026): the Championship's table, the Summer Tests, a World Cup's pool and a knockout round */
    'head-coach-skip': async () => {
      const HC = T.coach;
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed:5 }); HC.hub(); await cap('hub', 's-coach');
      const FOUR = { world:false, star:false, captain:false, target:false, youth:false };
      click('hk-skip'); await cap('sheet', 's-coach-skip'); HC.skippedShow(HC.skip(1, FOUR)); await cap('summary-year', 's-coach-skipped');
      const on = () => { const j = HC.get(); if (j.stage === 'close') HC.newYear(); else if (j.stage === 'done') HC.advance(); HC.hub(); };   // a stop at the close season or a window's end: on to a hub with Skip Ahead
      click('hg-go'); on(); click('hk-skip'); await cap('squad-day', 's-coach-skip');
      HC.skippedShow(HC.skip(5, { ...FOUR, world:true, youth:true })); await cap('summary-world', 's-coach-skipped');
      click('hg-go'); on(); if (HC.get().stage === 'squad') HC.announce(); HC.hub(); HC.sheetOpen(); how('sim'); click('hz-kick'); bare(); click('hr-go'); HC.sheetOpen(); await cap('sheet-instant', 's-coach-sheet');
      HC.get().live = { kind:HC.ahead(HC.get()).kind, round:HC.ahead(HC.get()).round, us:7, them:3, ut:1, tt:0, t:0.4, s:HC.sheet(HC.get()) }; HC.resolveLive(); HC.afterMatch(); await cap('left', 's-coach-result');
      const RUN = T.seasonRun, had = new Set(), kinds = { nation:v => v.past.length > 2, summer:v => v.T.ties.filter(t => t.res).length === 2, pool:v => v.past.length === 1, knockout:() => true }; RUN.HX.hand = true; HC.end(); HC.start({ nat:'NZL', cat:'men', seed:5 });
      for (let g = 0; g < 90 && had.size < 4; g++) { const j = HC.get(); if (j.stage === 'close') { HC.newYear(); continue; } if (j.stage === 'done') { HC.advance(); continue; } HC.hub(); HC.skipGo('window');
        while (RUN.state()) { const v = RUN.state().v, k = /^world/.test(v.T.key) ? (v.T.ties ? 'knockout' : 'pool') : v.T.key.replace(/\d+/, ''); if (!had.has(k) && kinds[k](v)) { had.add(k); RUN.frame(0); await cap('automatic-' + k, 's-coach-run'); } RUN.step(); } }
      if (had.size < 4) throw Error('Automatic showed only ' + [...had]); RUN.HX.hand = false; HC.end();
    },
    /* Head Coach, Stage 3 (the owner's decisions of 21 Dec 2026): the half-time team talk on the break card and how it landed, the result's
       Full-Time Talk, A Quiet Word's list of the seven and the reaction, the close season's Progress list and a player's year on his sheet
       with From Your Coaching; and (Stage 6b) the close season's Rivals, each kind of line */
    'head-coach-talks': async () => {
      const HC = T.coach, M = () => T.M;
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed:5 }); HC.announce(); HC.sheetOpen(); how('play'); click('hz-kick'); H.frames(4);   // a match drawn before its whistle, as every one is: its buttons' words are fitted as they are first drawn
      M().score = [5, 12]; M().tries = [1, 2]; T.arcade.endHalf(); await cap('half-talk', ['m-talk', 'tk-side']);
      HC.talkTap('demand'); await cap('half-talk-said', ['m-talk', 'tk-go']); HC.talkDone();
      click('br-go'); M().hc.ht = [5, 19]; M().half = 2; M().score = [19, 17]; M().tries = [3, 3]; T.arcade.endHalf(); click('br-go');
      await cap('full-talk', ['m-talk', 'tk-side']);
      HC.talkTap('word'); await cap('full-talk-word', ['m-talk', 'tk-side']);
      HC.talkWord(HC.last().talk.xi[0]); await cap('full-talk-said', ['m-talk', 'tk-go']); HC.talkDone();
      // every scene, and every way each talk lands, at its longest (the owner, 25 Dec 2026): the question's words change with the match
      const me = T.teams.NATIONS.find(n => n.id === 'NZL'), opp = T.teams.NATIONS.find(n => n.id === 'RSA'), big = o => HC.talkAsk({ half:true, score:[7, 28], seed:1, me, opp, men:['Moengangongo'], give:id => o(id), ...o.more });
      const longest = L => L.reduce((a, b) => (T.lang.T(b).length > T.lang.T(a).length ? b : a)), scenes = longest([...Object.values(HC.HALF_SCENES), ...Object.values(HC.FULL_SCENES)].flat());
      big(id => ({ id, out:-1, twice:true, d:-0.5, kind:'half' })); HC.talkUp().scene = scenes; HC.talkDraw(); await cap('talk-longest', ['m-talk', 'tk-side']);
      const room = Object.entries(HC.TALK_ROOM).filter(([k]) => HC.HALF[k]).flatMap(([k, l]) => l.flatMap((xs, i) => xs.map((x, n) => [k, i, x, n]))), top = longest(room.map(x => x[2])), [k, i, , nth] = room.find(x => x[2] === top);
      HC.talkShut(); big(id => ({ id, out:1 - i, twice:true, d:(1 - i)/2, kind:'half' })); HC.talkUp().nth = nth; HC.talkTap(k); await cap('talk-longest-said', ['m-talk', 'tk-go']); HC.talkShut();
      click('hr-go');
      for (let g = 0; g < 200 && HC.get().stage !== 'close'; g++) { const j = HC.get(); if (j.stage === 'squad') HC.announce(); else if (j.stage === 'tests') HC.sim('play'); else HC.advance(); }   // the year under Play: the coaching's part shows
      HC.hub(); await cap('close-review', 's-coach-close');
      // Stage 6b: the rivals a year on, every kind of line with the longest names (the screen's own render)
      HC.get().report.world = [{ id:'NZL', k:'up', v:96 }, { id:'RSA', k:'down', v:90 }, { id:'ARG', k:'crop' }, { id:'AUS', k:'thin' }];
      HC.hub(); document.querySelector('#hy-prog .hy-rivals').scrollIntoView({ block:'center' }); await cap('close-rivals', 's-coach-close');   // scrolled to the Rivals, under the buttons
      const best = HC.get().pool.filter(m => m.dc.some(Boolean)).sort((a, b) => b.dc.reduce((x, y) => x + y) - a.dc.reduce((x, y) => x + y))[0];
      const row = best && all('#hy-prog .hy-moves [data-player]').find(b => +b.dataset.player === best.id);
      if (!row) throw Error('no player whose coaching showed on the Progress list');
      click(row); await cap('man-growth', 's-coach-player');
      HC.end();
    },
    /* Interviews after a match (the owner, 26 Dec 2026; src/coach-interview.js, src/ui-coach-interview.js): a question at a club and the headline of an answer, a nation's, the
       longest question, answer and headline there are in this language with the longest name, and what an earlier answer brought, on the result and in Automatic */
    'head-coach-interview': async () => {
      const HC = T.coach, CL = T.club, I = T.interview, RUN = T.seasonRun; CL.Q.n = CL.Q.kids = 0;
      const seen = async () => { for (let i = 0; i < 500 && !(all('#iv img')[0] || { complete:true }).complete; i++) await window.__turn.real(10); };   // its photo, which loads in its own time
      const result = () => { HC.sheetOpen(); HC.simGo(); bare(); }, list = nation => I.ASKS.filter(d => !d.nat === !nation).map(d => d.id);
      const show = async (name, id, i) => { I.ask(id); I.open(); await seen(); await cap(name, ['m-interview', 'iv-no']); click(all('#iv [data-iv]')[i]); await cap(name + '-said', ['m-interview', 'iv-go']); click('iv-go'); };
      CL.job = null; HC.set(null); const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true; for (let g = 0; g < 3; g++) result();
      await show('club', list(false)[0], 2);
      for (const m of j.pool) m.s = 'Moengangongo'; result();
      const top = { q:[0], say:[0], head:[0] }, than = (k, n, ...v) => { if (n > top[k][0]) top[k] = [n, ...v]; };
      for (const id of list(false)) for (let i = 0; i < 3; i++) { I.ask(id); const q = I.now(), o = q.opts[i]; than('q', q.q.length, id, i); than('say', o.say.length + Math.max(...o.chips.map(c => c[1].length)), id, i); const s = I.pick(i); than('head', s.head.length + s.line.length, id, i); }
      for (const [k, [, id, i]] of Object.entries(top)) await show('longest-' + k, id, i);
      // come back: an answer that waits on the next game, and that game, on its result and in Automatic
      const bold = () => { const d = I.ASKS.find(d => !d.nat && d.opts.some(o => o.back)); I.ask(d.id); I.pick(d.opts.findIndex(o => o.back)); };
      result(); bold(); result(); if (!HC.last().said) throw Error('an answer did not come back on its result'); HC.resultShow(); bare(); await cap('came-back', 's-coach-result');
      bold(); RUN.HX.hand = true; CL.N.stop = false; CL.hubOpen(); CL.skipGo('auto'); if (!RUN.state().v.told) throw Error('an answer did not come back in Automatic'); await cap('automatic-came-back', 's-coach-run'); click('hx-stop'); RUN.HX.hand = false;
      CL.job = null; CL.mode = false; HC.start({ nat:'NZL', cat:'women', seed:4 }); HC.announce(); result(); await show('nation', list(true)[0], 0); HC.end();
    },
    /* Head Coach v2, Stage 6a (the owner's decisions of 21 Dec 2026): the close season with the Under-20s' season and Thinking of Retiring,
       the list of eight under the buttons with a Last Chance row, three Promoted and the rest off, a warned player's sheet and an
       Under-20's, Skip Ahead's five stops, and a skip stopped for a three-star youngster with its Promoted line; the swap (the owner's
       decisions of 22 Dec 2026): Make Room over a full squad, scrolled to its end, who goes said under the list, and a skip's Released line */
    'head-coach-youth': async () => {
      const HC = T.coach, OFF = { world:false, star:false, captain:false, target:false, youth:false };
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed:5 });
      for (let g = 0; g < 400 && HC.get().stage !== 'close'; g++) { const j = HC.get(); if (j.stage === 'squad') HC.announce(); else if (j.stage === 'tests') HC.sim(); else HC.advance(); }
      const j = HC.get(), warn = j.pool.slice().sort((a, b) => b.age - a.age || a.id - b.id)[0]; warn.rt = true;
      while (j.youth.length < HC.HC.u20.max) HC.youthIntake(j, { n:1, row:HC.row(HC.nation(j)), nat:j.nat, seed:j.youth.length + 40 });
      j.youth[0].age = HC.HC.u20.out;                    // one on his last chance
      HC.hub(); await cap('close', 's-coach-close'); await help('close-help');
      $('hy-prog').scrollIntoView(); await cap('close-list', 'hy-prog');
      for (const m of j.youth.slice(0, 3)) HC.promoteTap(m.id);
      await cap('close-promoted', 'hy-prog');
      // the pool full (the review of Stage 6a): the rule says why every Promote is off
      j.report.up = []; HC.academy(j, HC.nation(j), HC.HC.max - j.pool.length); HC.hub(); await cap('close-full', 's-coach-close');
      $('hy-prog').scrollIntoView(); await cap('close-full-list', 'hy-prog');
      // the swap: Promote with the squad full brings up Make Room, the warned (the oldest) first; one picked, who goes is said under the list
      HC.promoteTap(j.youth[1].id); await cap('close-swap', ['m-hswap']);
      $('hs-list').scrollTop = $('hs-list').scrollHeight; await cap('close-swap-end', ['m-hswap']);
      HC.swapPick(warn.id); HC.promoteTap(j.youth[2].id); HC.swapPick(HC.releasable(j)[0].id);
      $('hy-rel').scrollIntoView(); await cap('close-swapped', ['hy-prog', 'hy-rel']);
      j.report.up = []; j.report.rel = [];
      HC.manOpen(warn.id, { to:'close' }); await cap('man-retiring', 's-coach-player'); click('hn-back');
      HC.manOpen(j.youth[4].id, { to:'close' }); await cap('man-under-20', 's-coach-player'); click('hn-back');
      // the academy under the Under-20s (the review of Stage 6a): an older save's three, a row each, and Start Year's two said
      j.pool.splice(0, j.pool.length - (HC.HC.pool - 2)); j.pool.push(warn); j.report.up = [];
      j.report.academy = HC.academy(j, HC.nation(j), 3).map(m => m.id); j.pool.splice(0, 4); HC.hub(); await cap('close-academy', 's-coach-close');
      all('#hy-prog .hy-acads')[0].scrollIntoView(); await cap('close-academy-list', 'hy-prog');
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed:1 }); HC.hub(); HC.skippedShow(HC.skip(4, { ...OFF, youth:true }));
      if (!HC.skipped() || !HC.skipped().stop || HC.skipped().stop.id !== 'youth') throw Error('no three-star youngster stopped the skip');
      await cap('skip-youngster', 's-coach-skipped');
      // a year skipped from a full squad's close season with a three-star youngster: Pick For Me releases a senior for him
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed:5 });
      for (let g = 0; g < 400 && HC.get().stage !== 'close'; g++) { const k = HC.get(); if (k.stage === 'squad') HC.announce(); else if (k.stage === 'tests') HC.sim(); else HC.advance(); }
      const f = HC.get(); HC.academy(f, HC.nation(f), HC.HC.max - f.pool.length); f.report.up = []; f.report.rel = []; Object.assign(f.youth[0], { age:HC.HC.u20.out - 1, pz:150 });
      HC.hub(); HC.skippedShow(HC.skip(1, { ...OFF }));
      if (!HC.skipped() || !(HC.skipped().released || []).length) throw Error('nobody released by Pick For Me');
      await cap('skip-released', 's-coach-skipped');
      HC.end();
    },
    /* Club mode (Club 2, 22 Dec 2026): Manage's choice, a new club (another union, Women, Create Your Own Club), the club's hub, its team
       sheet and a game's result, the league table, the club's page, a man's sheet, Skip Ahead to the season's end and its summary, the
       season's end, the close season, season 2's hub, the sack's three clubs, and the club locked past season 1's six free games */
    'club': async () => {
      const CL = T.club, HC = T.coach; CL.Q.n = CL.Q.kids = 0;   // no dilemma before the hub: 'club-ask' has them
      CL.job = null; HC.set(null); home(); click('b-manage'); await cap('manage', 's-manage');
      click('mg-club'); await cap('new', 's-club-new');
      click('cw-unext'); await cap('new-union', 's-club-new'); click('cw-uprev');
      click($('cw-cat').children[1]); await cap('new-women', 's-club-new'); click($('cw-cat').children[0]);
      click('cw-lnext'); await cap('new-league', 's-club-new'); click('cw-lprev');
      click(all('#cw-clubs [data-id="own"]')[0]); $('cw-name').value = 'Ashgrove Vale'; $('cw-name').dispatchEvent(new Event('input')); await cap('own', 's-club-new'); click('cw-back');
      click('cw-go'); await cap('hub', 's-club');
      tab('team'); await cap('sheet', 's-coach-sheet');
      // the match-day sheet at a club (23 Dec 2026): a starter shown with who could come in, one of them away with the national side beside him, the Key
      HC.sheetTap(HC.sheet(CL.job).xi[4]); await cap('sheet-picked', 's-coach-sheet'); { const j = CL.job, was = j.squad.slice(), off = HC.bench(j)[2].id; j.squad = was.filter(id => id !== off); HC.sheetRow(off); await cap('sheet-called', 'hz-panel'); j.squad = was; } HC.sheetCancel(); HC.sheetCancel(); helpUp(); await cap('sheet-key', 'm-hkey'); click('hk-keyclose');
      how('sim'); click('hz-kick'); bare(); await cap('result', 's-coach-result'); click('hr-go');
      // your seven carried from the last game, a knock in it covered; then Pick For Me's again
      { const j = CL.job, k0 = HC.HC.knock; HC.HC.knock = 0; HC.swapMen(HC.bench(j)[6].id, HC.sheet(j).xi[3]); HC.sim(); HC.HC.knock = k0; const m = HC.man(j, HC.sheet(j).xi[1]); m.knock = true; HC.carry(j); HC.sheetOpen(); await cap('sheet-carried', 'hz-note', false, 'hz-derby'); m.knock = false; HC.auto(); CL.hubOpen(); }
      click('cb-table'); await cap('table', 's-club-leagues'); click('lg-see'); await cap('table-results', 's-club-leagues'); CL.leagueTap(CL.job.chain.length - 1); await cap('table-top', 's-club-leagues'); tab('home');
      click('cb-info'); await cap('info', 's-club-info'); tab('home');
      cog(); await cap('menu', ['m-menu', 'mn-main'], false, 'cb-derby'); cog(); await lists('list', ['home', 'squad', 'team', 'fin'], 'cb-derby');   // Menu where there is no page to explain
      tab('squad'); await cap('squad', 's-coach-squad'); click(all('#hq-cols [data-id]')[0]); await cap('squad-man', ['s-coach-squad', 'hq-side']); click('hq-full'); await cap('man', 's-coach-player'); click('hn-back'); click('hq-x'); tab('home');
      // Automatic, a result at a time (26 Dec 2026): the first, one with three under it, with Auto on, a dilemma, the result that opens the halfway window, and the season's last
      const RUN = T.seasonRun, had = new Set(), once = async (name, yes = true, want = 's-coach-run') => { if (!yes || had.has(name)) return false; had.add(name); RUN.frame(0); await cap(name, want, false, OWN); return true; }, OWN = ['hx-derby', 'hx-world']; RUN.HX.hand = true; CL.N.stop = false;   // hand: a result waits to be seen; no stop before a big game. OWN: another union's club has its derbies in other rounds, and other news
      const playOn = async () => { CL.skipGo('auto'); for (let g = 0; g < 90 && (RUN.state() || CL.run()); g++) {
        if (!RUN.state()) { if (!had.has('automatic-ask')) { had.add('automatic-ask'); await cap('automatic-ask', 's-club-ask', false, ['cq-face', 'cq-note']); } CL.askTap(1); continue; }   // the question is chance's: one about nobody has no face, and one before a game has been played nothing to say under it
        const v = RUN.state().v; if (!await once('automatic') && await once('automatic-on', v.past.length > 2 && v.where.length > 1)) { click('hx-auto'); await cap('automatic-auto', 's-coach-run', false, OWN); click('hx-auto'); }
        await once('automatic-window', v.matter.length && CL.window(CL.job) === 'mid'); await once('automatic-off', v.next.length > 4); await once('automatic-last', CL.job.stage === 'done'); RUN.step(); } };
      click('cb-skip'); await cap('skip', 's-coach-skip'); CL.Q.n = 6; await playOn(); CL.Q.n = 0; await cap('skipped', 's-coach-skipped');
      click('hg-go'); await cap('halfway', 's-club-market'); tab('home'); await cap('halfway-hub', 's-club'); click('cb-news'); await cap('news', ['m-hkey', 'hk-keylist']); click('hk-keyclose'); await playOn(); if (had.size < 5) throw Error('Automatic showed only ' + [...had]); RUN.HX.hand = false;   // the halfway window, then on, to the season's end
      await cap('end', 's-club-end'); click('cv-table'); await cap('table-end', 's-club-leagues'); click('lg-back');
      click('cv-go'); await cap('paper', 's-club-paper'); click('cp-go'); await cap('close', 's-coach-close'); click('hy-go'); await cap('hub-2', 's-club');
      click('cb-info'); await cap('info-2', 's-club-info'); tab('home');
      const j = CL.job; j.stage = 'sacked'; j.offers = CL.sackOffers(j); CL.hubOpen(); await cap('sacked', 's-club-new');   // at the bottom league: none below
      const hl = j.history[j.history.length - 1], was = hl.i; hl.i = was + 1; CL.hubOpen(); await cap('sacked-down', 's-club-new'); hl.i = was;   // as if coached a level up: A level down
      // Skip Ahead stopped before a big game (26 Dec 2026): a derby with its record, then one that settles something; the same club on its team page, with the word beside the round
      { CL.N.stop = true; RUN.HX.hand = true; const met = new Set(); for (let seed = 1; seed < 30 && met.size < 2; seed++) { CL.job = null; const at = { union:'ENG', county:'SUR' }; const b = CL.start({ ...at, seed, id:CL.offersAt(CL.floorFor(at), seed)[0] }); CL.mode = true; CL.hubOpen();
        for (let g = 0; g < 60 && b.stage === 'tests' && met.size < 2; g++) { const B = CL.bigGame(b), k = !B || !B.stakes ? '' : B.why === 'derby' ? 'derby' : 'decider'; if (k && !met.has(k)) { met.add(k); if (CL.askNow(b)) CL.askPick(0); CL.hubOpen(); CL.skipGo('auto'); if (!CL.bigUp()) CL.skipGo('auto'); if (!CL.bigUp()) throw Error('Automatic did not stop before a big game'); await cap('big-' + k, 'm-big'); click('bg-go'); await cap('big-' + k + '-sheet', 's-coach-sheet'); } HC.sim(); } }
        if (met.size < 2) throw Error('no derby and decider'); CL.N.stop = false; RUN.HX.hand = false; }
      CL.job = null; CL.start({ union:'ENG', county:'SUR', seed:9, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); CL.mode = true;
      for (let g = 0; g < 6; g++) HC.sim(); T.store.setTier('free'); home(); click('b-manage'); await cap('manage-club-locked', 's-manage'); click('mg-club'); await cap('club-locked', 'm-store'); T.store.close(); T.store.setTier(null);
      CL.job = null;
    },
    /* Club 3 (22 Dec 2026): Union Watch under the club's card and on its page, the Call in the nation's kit (the union's own side; a pick of
       the twelve for a union with none), Not Yet, Take Both Jobs, the two-card hub and its Next for the nation's Squad Day and Test, the
       national hub waiting on the club's game, a Test's card with the week's club game, a man called up, Skip Ahead over both jobs (its summary,
       and Automatic's Test with that week's club game after it), and the one close season for both */
    'club-call': async () => {
      const CL = T.club, HC = T.coach;
      const two = (o = {}) => {
        CL.job = null; HC.set(null);
        const j = CL.start({ union:'ENG', county:'SUR', seed:9, id:CL.offersAt(CL.floorFor({ union:o.union || 'ENG', county:o.county === undefined ? 'SUR' : o.county }), 9)[0], ...o }); CL.mode = true;
        for (let s = 1; s <= 2; s++) { for (let g = 0; g < 60 && j.stage === 'tests'; g++) HC.sim(); if (s === 2) j.uw = 1000; CL.advance(); if (s === 1) CL.newSeason(); } j.offered = true;
        CL.hist(j).news = null;   // its paper read (club-history's)
        return j;
      };
      CL.job = null; HC.set(null);
      let j = CL.start({ union:'ENG', county:'SUR', seed:9, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); CL.mode = true; j.uw = 40;
      CL.hubOpen(); await cap('hub-watch', 's-club'); click('cb-info'); await cap('info-watch', 's-club-info'); tab('home');
      j = two(); CL.hubOpen(); await cap('call', 's-club-call');
      click('cc-not'); await cap('not-yet', 's-coach-close');
      j.offered = true; j.uw = 100; CL.hubOpen(); click('cc-take'); await cap('taken', 's-coach-close');
      click('hy-go'); await cap('hub-two', 's-club');
      click('cb-jnat'); await cap('nation-wait', 's-coach'); click('hk-club');
      click('cb-skip'); await cap('skip-both', 's-coach-skip'); click('hf-back');
      for (let g = 0; g < 60 && !CL.nationDue() && j.stage === 'tests'; g++) HC.sim();
      CL.hubOpen(); await cap('hub-squad-day', 's-club'); tab('team'); await cap('squad-day', 's-coach-squad'); click('hq-go'); await cap('hub-test', 's-club');
      tab('team'); await cap('sheet-test', 's-coach-sheet'); how('sim'); click('hz-kick'); bare(); await cap('result-week', 's-coach-result'); click('hr-go');
      for (let g = 0; g < 60 && !CL.nationDue() && j.stage === 'tests'; g++) HC.sim();
      CL.hubOpen(); st().calls = 0; tab('team'); how('watch'); click('hz-kick'); for (let i = 0; i < 4000 && HC.watchState() && HC.watchState().mode !== 'half'; i++) HC.watchFrame(0.5); click('hw-go'); click('hw-finish'); bare(); await cap('watched-week', ['s-coach-result', 'hr-go']); click('hr-go');
      CL.mode = true; const keep = j.squad.slice(); j.squad = j.squad.filter(id => !j.pool.slice(0, 2).some(m => m.id === id)); HC.squadOpen(); await cap('called-up', 's-coach-squad'); tab('home');
      { const m = j.pool.find(x => j.squad.includes(x.id)), was = { ...m }; m.knock = 1; m.form = 1; m.caps = 0; HC.squadOpen(); await cap('knocked', 's-coach-squad'); for (const k of Object.keys(m)) if (!(k in was)) delete m[k]; Object.assign(m, was); }   // the word beside the form and the stars: the widest a row gets
      j.squad = keep; tab('home');
      { const RUN = T.seasonRun; let seen = 0, squad = false; RUN.HX.hand = true;   // Automatic over both: a Test, then that week's club game
        for (let g = 0; g < 80 && seen < 2; g++) { if (RUN.state()) { const club = /^club/.test(RUN.state().v.T.key); RUN.frame(0); if (!club && !seen) { seen = 1; await cap('automatic-test', 's-coach-run'); } else if (club && seen) { seen = 2; await cap('automatic-week', 's-coach-run'); } RUN.step(); continue; } if (!$('s-club-ask').hidden) { CL.askTap(1); continue; }
          if (!$('s-coach-squad').hidden && !squad) { squad = true; await cap('automatic-squad', 's-coach-squad'); }   // Squad Day, with Automatic waiting on it
          const N = HC.get(); if (CL.nationDue() && N.stage !== 'tests') { CL.mode = false; if (N.stage === 'squad') HC.announce(); else HC.advance(); CL.mode = true; } CL.hubOpen(); CL.skipGo('auto'); }
        if (seen < 2) throw Error('no Test and club game in Automatic'); if (RUN.state()) { RUN.frame(1); click('hx-stop'); } RUN.HX.hand = false; }
      CL.hubOpen(); HC.skippedShow(CL.skip('season', {})); await cap('skipped-both', 's-coach-skipped');
      for (let g = 0; g < 6 && !(j.stage === 'close' && HC.get().stage === 'close'); g++) CL.skip('season', { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false });
      { const N = HC.get(); N.pool[1].rt = N.pool[4].rt = true; while (N.youth.length && !N.youth.some(m => m.age >= 21)) N.youth[0].age = 21; }
      CL.hubOpen(); await cap('close-both', 's-coach-close');
      { const J = CL.job, was = J.report, long = J.pool.slice().sort((a, b) => b.s.length - a.s.length); J.report = { ...was, academy:long.slice(0, 4).map(m => m.id), retired:long.slice(4, 6).map(m => ({ s:m.s, age:34, caps:118, pos:m.pos, sk:m.sk.slice() })) }; CL.hubOpen(); await cap('close-both-full', 's-coach-close'); J.report = was; CL.hubOpen(); }   // the fullest it gets, four from the academy and two retired, with the longest names (the review of 26 Dec 2026: two and none hid Start Season going under the edge)
      click('hy-money'); await cap('close-both-money', 's-club-money'); click('cm-back'); click('hy-deals'); await cap('close-both-contracts', 's-club-deals'); click('dl-back');
      click('hy-natgo'); await cap('close-nation', 's-coach-close'); if (all('.hy-up')[0]) { all('.hy-up')[0].scrollIntoView({ block:'center' }); click(all('.hy-up')[0]); } await cap('close-promote', 's-coach-close');
      click('hy-back'); CL.skip(3, { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false }); CL.hubOpen();
      HC.skippedShow(CL.skip(5, { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false })); await cap('skipped-long', 's-coach-skipped');
      // a club at the top with no national job: a Test week's sheet with two away, your own seven with them covered, and the two of them back
      j = two(); CL.callNotYet(); { const top = j.chain.length - 1, a = j.chain[CL.your(j)].ids, b = j.chain[top].ids, x = b[3]; if (a !== b) { a[a.indexOf(j.id)] = x; b[3] = j.id; a.sort(); b.sort(); } } CL.newSeason(); CL.mode = true;
      const st0 = CL.testStart(j), kn = HC.HC.knock; HC.HC.knock = 0;
      while (HC.ahead(j).round < st0 - 1) HC.sim();
      const men = CL.calledUp(j, st0); for (const id of men) if (!HC.sheet(j).xi.includes(id)) HC.swap(HC.man(j, id).pos, id);
      HC.sheetSet(HC.sheet(j)); HC.sim(); HC.sheetOpen(); await cap('sheet-covered', ['s-coach-sheet', 'hz-note']);
      const own = JSON.stringify([j.sheet, j.away]); HC.auto(); HC.sheetOpen(); await cap('sheet-away', ['s-coach-sheet', 'hz-note']); [j.sheet, j.away] = JSON.parse(own);
      while (HC.ahead(j).round < st0 + 5) HC.sim(); HC.sheetOpen(); await cap('sheet-back', ['s-coach-sheet', 'hz-note']); HC.HC.knock = kn;
      j = two({ union:'CDN', county:null }); CL.hubOpen(); await cap('call-twelve', 's-club-call'); click(all('#cc-body [data-n]')[5]); await cap('call-twelve-pick', 's-club-call');
      CL.job = null; HC.set(null);
    },
    /* Head Coach v2, Stage 5, Watch (the owner's decisions of 21 Dec 2026): the team sheet's Play, Watch and Instant, the pitch from the
       stand with the battles and the numbers, the speed, Tactics with a change made and a third refused, a battle's players, paused, half time
       with the momentum line and the talk said, full time and the result's Full-Time Talk after it; then Kids, which has no Tactics */
    'head-coach-watch': async () => {
      const HC = T.coach, to = mode => { for (let i = 0; i < 4000 && HC.watchState() && HC.watchState().mode !== mode; i++) HC.watchFrame(0.5); };
      // the calls (26 Dec 2026; src/ui-coach-watch.js): a card of each kind, a try that came from one and full time naming one, in the first match that has it, every other question on the way answered
      st().calls = 2;
      const watched = async (f, name, o = {}) => { for (let seed = 4; seed < 60; seed++) { HC.end(); HC.start({ nat:'ENG', cat:o.cat || 'men', seed }); HC.announce(); HC.watchGo(); for (let i = 0; i < 9000; i++) { const W = HC.watchState(); if (f(W)) { for (let k = 0; k < 40 && W.call; k++) HC.watchFrame(0.05); await cap(name, ['s-coach-watch', o.on || 'hw-side']); return HC.watchState(); } if (W.mode === 'full') break; if (W.mode === 'half') HC.watchSecond(); else if (W.call) HC.watchCallTap(W.call.opts[W.at % W.call.opts.length].id); else HC.watchFrame(0.25); } HC.watchFinishTap(); } throw Error('no match had ' + name); };
      for (const kind of ['scrum', 'through', 'pen']) { const W = await watched(w => w.call && w.call.q === kind, { scrum:'scrum-call', through:'through-call', pen:'penalty-call' }[kind]); W.call = null; HC.watchFinishTap(); }
      { const W = await watched(w => { if (!(w.flash > 0 && /hw-fc/.test($('hw-flash').innerHTML))) return false; w.flash = 1e6; $('hw-flash').style.animation = 'none'; $('hw-side').style.visibility = 'hidden'; return true; }, 'try-flash-call', { on:'hw-flash' }); $('hw-side').style.visibility = ''; W.flash = 0.01; HC.watchFrame(0.1); HC.watchFinishTap(); }
      await watched(w => w.mode === 'full' && w.credit && w.credit.best, 'full-time-call', { cat:'women', on:'hw-go' }); HC.watchFinishTap(); HC.talkShut();
      st().calls = 0;   // the rest with nothing asked
      let seed = 5; for (; seed < 60; seed++) {          // a match with a try late in the first half, so one is still to come to flash (a fixed seed lost its try when the match model changed)
        HC.end(); HC.start({ nat:'ENG', cat:'men', seed }); HC.announce(); HC.watchGo(); const late = HC.watchState().m.events.some(e => e.k === 'try' && e.t > 0.38 && e.t < 0.48); HC.watchFinishTap(); if (late) break;
      }
      HC.end(); HC.start({ nat:'ENG', cat:'men', seed }); HC.announce(); HC.sheetOpen(); await cap('sheet', ['s-coach-sheet', 'hz-kick']); tab('team', 'formation'); await cap('sheet-formation', ['hz-form', 'hz-tac']); for (const [k, v] of [['shape', 'attack'], ['push', 'flanks'], ['style', 'kick']]) all(`#hz-tac [data-tac="${k}"][data-v="${v}"]`)[0].click(); await cap('sheet-tactics', 'hz-tac'); tab('team', 'scout'); await cap('sheet-scout', ['hz-scout', 'hz-plan']); tab('team', 'players');
      how('watch'); click('hz-kick'); for (let i = 0; i < 40; i++) HC.watchFrame(0.5); await cap('watching', ['s-coach-watch', 'hw-tac']);
      { const W = HC.watchState(), all3 = [...Object.values(HC.LIVE).flat().map(p => T.lang.T(p, 'New Zealand No. 5')), ...Object.values(HC.HINTS).flatMap(x => Object.values(x)).flat().map(p => T.lang.T(p, 'Moengangongo'))]; W.said = all3.reduce((a, b) => (b.length > a.length ? b : a)); $('hw-tick').textContent = W.said; await cap('live-longest', ['s-coach-watch', 'hw-tick']); }
      for (let i = 0; i < 4000 && !(HC.watchState().flash > 0); i++) HC.watchFrame(0.1); HC.watchState().flash = 1e6; $('hw-flash').style.animation = 'none'; $('hw-side').style.visibility = 'hidden'; await cap('try-flash', ['s-coach-watch', 'hw-flash']); $('hw-side').style.visibility = ''; HC.watchState().flash = 0.01; HC.watchFrame(0.1);
      HC.watchSpeed(); await cap('speed-normal', 'hw-speed'); HC.watchSpeed(); await cap('speed-fast', 'hw-speed'); HC.watchSpeed();
      click('hw-tac'); await cap('tactics', ['s-coach-watch', 'hw-back']);   // the tries before it are carries enough: whether they are working is said
      click(all('#hw-side [data-tac="push"][data-v="flanks"]')[0]); await cap('tactics-changed', 'hw-said');
      click('hw-back'); click(all('#hw-side [data-unit]')[1]); await cap('unit', ['s-coach-watch', 'hw-back']); click('hw-back');
      click('hw-pause'); await cap('paused', 'hw-pause'); click('hw-pause');
      to('half'); await cap('half-talk', ['m-talk', 'tk-side']);
      HC.talkTap('demand'); await cap('half-talk-said', ['m-talk', 'tk-go']); HC.talkDone(); await cap('half-time', ['s-coach-watch', 'hw-chart']);
      click('hw-tac'); await cap('half-tactics', ['s-coach-watch', 'hw-back']); click('hw-back');   // Tactics at the break: the break holds, Pause gone
      click('hw-go'); to('full'); await cap('full-time', ['s-coach-watch', 'hw-chart']);
      click('hw-go'); bare(); await cap('result', ['s-coach-result', 'hr-go']);
      HC.end(); st().kids = true; st().diff = 0; HC.start({ nat:'ENG', cat:'men', seed:5 }); HC.announce(); HC.sheetOpen(); how('watch'); click('hz-kick'); for (let i = 0; i < 40; i++) HC.watchFrame(0.5);
      await cap('kids-watching', 's-coach-watch'); to('half'); HC.talkDone(); await cap('kids-half-time', ['s-coach-watch', 'hw-go']);
      st().kids = false; st().diff = 1; st().calls = 1; HC.end();
    },
    /* Club money (Club 4, 22 Dec 2026) and contracts on their own page (25 Dec 2026): the Club page, Money and its help in Menu, a contract picked, one in its
       last year, its release asked and done, the red, the season's end with its money, the close season's tiles and its contracts (one run out, let go,
       one the wage limit refuses), the club's page with the money target, a season ended in the red, and Juniors' near-endless money */
    'club-money': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age; CL.Q.n = CL.Q.kids = 0;   // no dilemma before the hub: 'club-ask' has them
     
      P.age = 'adult'; CL.job = null; HC.set(null);
      CL.start({ union:'ENG', county:'SUR', seed:9, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); CL.mode = true;
      for (let g = 0; g < 3; g++) HC.sim();
      CL.hubOpen(); await cap('hub', 's-club');
      tab('fin'); await cap('money', 's-club-money'); await help('money-help'); tab('home');
      // the squad, a player's panel in its states, and the scout's report (26 Dec 2026)
      HC.squadOpen('view'); await cap('squad', 's-coach-squad'); for (const [m, n] of [[CL.job.pool.find(m => m.c === 1), 'ending'], [CL.job.pool.find(m => m.c > 1), 'under-contract']]) { HC.squadCard(m.id); await cap('squad-' + n, ['s-coach-squad', 'hq-side']); } CL.dealsAsk(); await cap('squad-release', ['s-coach-squad', 'hq-side']); CL.dealsKeep(); HC.squadShut();
      HC.sheetOpen(); HC.sheetView('scout'); await cap('scout', ['hz-scout', 'hz-plan']); HC.sheetView('players'); CL.hubOpen();
      const deal = id => click(all('#dl-list .dl-row').find(b => +b.dataset.id === id));
      { const j = CL.job, last = j.pool.find(m => m.c === 1), long = j.pool.find(m => m.c > 1); tab('squad', 'deals'); await cap('contracts', 's-club-deals'); deal(long.id); await cap('contract', 's-club-deals'); deal(last.id); await cap('last-year', 's-club-deals');
        click('dl-rel'); await cap('release', 's-club-deals'); CL.dealsKeep(); $('dl-list').scrollTop = 99999; await cap('contracts-end', 's-club-deals'); $('dl-list').scrollTop = 0;   // one list, those ending first: its other end
        // in the red: a release that saves more by the season's end than it costs, and one refused; then one done, with Undo
        const was = j.funds; j.funds = -100; const yes = j.pool.find(m => !CL.releaseWhy(j, m)), no = j.pool.find(m => CL.releaseWhy(j, m) === 'money'); deal(yes.id); CL.dealsAsk(); await cap('release-red', 's-club-deals'); if (no) { deal(no.id); await cap('release-red-refused', 's-club-deals'); } j.funds = was;
        const gap = T.debug.CONFIRM.gap; T.debug.CONFIRM.gap = -1; deal(yes.id); CL.dealsAsk(); CL.dealsRelease(); await cap('released', 's-club-deals'); CL.dealsUndo(); await cap('undone', 's-club-deals'); T.debug.CONFIRM.gap = gap; page('players'); await cap('squad-again', 's-coach-squad'); tab('home'); await cap('hub-again', 's-club'); }   // Players is beside Contracts in Squad's list; Club is the first tab
      click('cb-info'); await cap('info', 's-club-info'); tab('home');
      CL.N.stop = false; for (let q = 0; q < 3 && CL.job.stage === 'tests'; q++) { CL.skipGo('auto'); T.seasonRun.all(); for (let g = 0; CL.run() && g < 20; g++) { CL.askTap(1); T.seasonRun.all(); } } await cap('end', 's-club-end');
      click('cv-go'); await cap('paper', 's-club-paper'); click('cp-go'); await cap('close', 's-coach-close');
      { const j = CL.job, was = j.funds; j.funds = -1200; CL.hubOpen(); await cap('close-red', 's-coach-close'); j.funds = was; CL.hubOpen(); }
      click('hy-money'); await cap('close-money', 's-club-money'); click('cm-back'); click('hy-deals'); await cap('close-contracts', 's-club-deals');
      { const end = CL.ending(CL.job)[0], L = CL.job.last, was = { ...L }; if (end) { deal(end.id); await cap('run-out', 's-club-deals'); L.gate = 1e7; CL.dealsRenew(3); await cap('renewed', 's-club-deals'); CL.dealsRenew(0); await cap('let-go', 's-club-deals');
        L.gate = L.ads = L.prize = 0; CL.dealsRenew(2); await cap('renew-refused', 's-club-deals'); Object.assign(L, was); } }   // the wage limit refuses one let go: the panel says why (the review of Club 4)
      click('dl-back'); click('hy-go'); await cap('hub-2', 's-club');
      const j = CL.job; for (let g = 0; g < 60 && j.stage === 'tests'; g++) HC.sim(); j.funds = -9000; CL.hubOpen(); await cap('end-red', 's-club-end');
      P.age = 'junior'; CL.job = null; CL.start({ union:'ENG', county:'SUR', seed:10, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 10)[0] }); CL.mode = true;
      CL.hubOpen(); await cap('juniors-hub', 's-club'); tab('fin'); await cap('juniors-money', 's-club-money'); tab('home');
      P.age = age; CL.job = null;
    },
    /* Transfers (Club 5, 23 Dec 2026; a scouting page all season, 26 Dec 2026): in the season, Search and its three cards, one put on the Shortlist, where each on it stands, no bids
       yet; the close season with bids waiting, one beside your best, Sign asked and done, one who wants more to drop a level, abroad, every refusal,
       the bids accepted, asked up and declined, Contracts and the books after, the red, Skip Ahead's summary with those signed, and Juniors */
    'club-market': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age, row = id => all('#mk-list .mk-row').find(b => b.dataset.id === String(id)), pickOne = f => { for (let pos = 1; pos < 8; pos++) { const x = CL.search(CL.job, { pos }).find(f); if (x) { CL.marketLook({ pos, where:'local', age:'any' }); click(row(x.id)); return x; } } throw Error('nobody like that to pick'); };
      P.age = 'adult'; CL.job = null; HC.set(null);
      const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true;
      CL.hubOpen(); if (CL.askNow(j)) CL.askPick(1); CL.hubOpen(); tab('squad', 'market'); await cap('shut', 's-club-market');
      for (const k of ['pos', 'where', 'age']) { click(document.querySelector(`[data-ask="${k}"]`)); await cap('card-' + k, 'm-mkask'); click('mka-close'); }
      click(all('#mk-list .mk-row')[0]); await cap('shut-picked', 's-club-market'); click('mk-add'); await cap('shut-listed', 's-club-market'); for (let pos = 1; pos < 8; pos++) CL.shortAdd((CL.search(j, { pos })[1] || {}).id);
      { const L = CL.shortlist(j), O = j.others, to = j.chain[0].ids.filter(q => q !== j.id); O.mv = [[1, L[1].id, to[0], 500, 0]]; O.want = [[L[2].id, to[1], 0]]; click(document.querySelector('[data-view="short"]')); await cap('shortlist', 's-club-market'); for (const [i, n] of [[1, 'gone'], [2, 'wanted']]) { click(all('#mk-list .mk-row')[i]); await cap('shortlist-' + n, 's-club-market'); } click('mk-off'); await cap('taken-off', 's-club-market');
        for (const q of CL.shortlist(j)) CL.shortDrop(q.id); click(document.querySelector('[data-view="search"]')); click(document.querySelector('[data-view="short"]')); await cap('shortlist-none', 's-club-market'); delete O.mv; delete O.want; click(document.querySelector('[data-view="bids"]')); await cap('bids-shut', 's-club-market'); }
      await help('shut-help'); page('players'); tab('home');
      for (let y = 0; y < 12; y++) { while (j.stage === 'tests') HC.sim(); j.board.strikes = 0; CL.advance(); if (j.stage === 'sacked') { CL.take(j.offers[0]); continue; } if (CL.bids(j).length === 2) break; CL.newSeason(); }
      j.funds = Math.round(9*CL.unit(j)); j.last.gate = Math.round(j.last.gate*1.8);
      CL.paperGo(); await cap('close', 's-coach-close'); click('hy-market'); await cap('search', 's-club-market'); await help('help');
      pickOne(q => !q.why); await cap('picked', 's-club-market'); click('mk-go'); await cap('sign', 's-club-market'); click('mk-go'); await cap('signed', 's-club-market');
      { const S = j.staff, G = j.ground; j.staff = { ...S, sc:5 }; j.ground = { ...G, cap:4, pitch:5, train:5, med:5 }; CL.marketOpen(); click(document.querySelector('[data-ask="where"]')); await cap('card-open', 'm-mkask'); click(document.querySelector('#mka-list [data-pick="world"]')); await cap('world', 's-club-market'); click(all('#mk-list .mk-row')[0]); await cap('world-picked', 's-club-market'); j.staff = S; j.ground = G; CL.marketOpen(); }
      pickOne(q => q.drop && !q.why); await cap('drop', 's-club-market'); click('mk-go'); await cap('drop-sign', 's-club-market'); click('mk-go');
      click(document.querySelector('[data-view="bids"]')); await cap('bids', 's-club-market'); click(all('#mk-list .mk-row')[0]); await cap('bid', 's-club-market'); { const did = JSON.stringify(j.market || null), id = CL.marketState().pick; click('mk-ask'); await cap('asked', 's-club-market'); if (did === 'null') delete j.market; else j.market = JSON.parse(did); CL.marketOpen(); click(document.querySelector('[data-view="bids"]')); click(row(id)); } click('mk-go'); await cap('accept', 's-club-market'); click('mk-go'); await cap('sold', 's-club-market');
      click(all('#mk-list .mk-row')[0]); click('mk-no'); await cap('declined', 's-club-market'); click('mk-deals'); await cap('contracts', 's-club-deals'); click('dl-back');
      const L = j.last.gate, f = j.funds, refused = async name => { CL.marketOpen(); await cap(name, 's-club-market'); click(all('#mk-list .mk-row')[0]); await cap(name + '-picked', 's-club-market'); };
      { const did = j.market, pay = j.pool.map(m => m.w); delete j.market; j.from = j.year - 1; j.last.gate = 0; j.funds = 1; j.pool.forEach(m => { m.w *= 3; }); CL.marketOpen(); await cap('first', 's-club-market'); pickOne(q => !q.why); await cap('risk', ['s-club-market', 'mk-go']); if (!document.querySelector('.mk-risk')) throw Error('no warning'); click('mk-go'); await cap('risk-sign', 's-club-market'); CL.moneyShow('close'); await cap('first-money', 's-club-money'); j.pool.forEach((m, q) => { m.w = pay[q]; }); if (did) j.market = did; j.from = -1; j.funds = 1e7; }
      j.last.gate = 0; await refused('limit'); j.last.gate = 1e7; j.funds = 0; await refused('no-money'); j.funds = -900; await refused('red'); j.funds = 1e7; for (let g = 0; g < 4; g++) CL.sign(CL.market(j).free[0].id); await refused('most');
      j.last.gate = L; j.funds = f; CL.hubOpen(); await cap('close-signed', 's-coach-close');
      CL.newSeason(); CL.skippedCard({ ...CL.skip('season', { move:false, star:false, youth:false, deal:false, market:false }), signed:[HC.name(j.pool[0]), HC.name(j.pool[1])] }); for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== 's-coach-skipped'; await cap('skipped', 's-coach-skipped');
      P.age = 'junior'; CL.job = null; const k = CL.start({ union:'ENG', county:'SUR', seed:10, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 10)[0] }); CL.mode = true; while (k.stage === 'tests') HC.sim(); k.board.strikes = 0; CL.advance(); CL.marketOpen(); await cap('juniors', 's-club-market');
      P.age = age; CL.job = null;
    },
    /* The club's history (24 Dec 2026): the records and the Hall of Fame empty and full, the paper by its four headlines and every record, Kids with no fees */
    'club-history': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age, S = T.debug.settings();
      P.age = 'adult'; CL.job = null; HC.set(null); const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true;
      CL.infoOpen(); await cap('info', 's-club-info'); click('ci-history'); await cap('records-new', 's-club-history'); click('hl-hall'); await cap('hall-new', 's-club-history'); click('hl-back');
      while (j.stage === 'tests') HC.sim(); j.board.strikes = 0; CL.advance(); const h = CL.hist(j), who = ['Moengangongo', 'Featherstone', 'Rowbotham'];
      for (const k of ['games', 'tries', 'tackles', 'goals']) h.p[k] = { id:0, s:who[0], n:1204, y:12 }; h.win = { us:104, them:10, y:12 }; h.run = { now:0, n:21, y:12 }; h.fin = { ...h.fin, place:10, y:12 }; h.paid = { n:128400, y:9 }; h.got = { n:128400, y:9 }; h.hall = [1, 2, 3, 4, 5, 6, 7].flatMap(pos => who.map((s, i) => ({ s, pos, g:204 - i, v:900 - i })));
      CL.histOpen(); await cap('records', 's-club-history'); click('hl-hall'); await cap('hall', 's-club-history');
      const paper = async (name, say, of, rec) => { h.news = { year:12, place:10, n:11, say, top:{ s:who[0], pos:6, of, n:104 }, rec, left:{ s:who[0], g:204 } }; CL.hubOpen(); await cap(name, 's-club-paper'); };
      await paper('paper-champions', 'champ', 'tries', { k:'win', n:104, m:10 }); await paper('paper-up', 'up', 'goals', { k:'run', n:21 }); await paper('paper-down', 'down', 'tackles', { k:'paid', n:128400 }); await paper('paper-place', 'place', 'tackles', { k:'got', n:128400 });
      for (const k of ['games', 'tries', 'tackles', 'goals']) await paper('paper-' + k, 'place', 'tries', { k, n:1204 });
      const kids = S.kids, diff = S.diff; S.kids = true; S.diff = 0; CL.job = null; CL.start({ union:'ENG', county:'SUR', seed:10, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 10)[0] }); CL.mode = true; HC.sim(); CL.histOpen(); CL.histTab('rec'); await cap('kids', 's-club-history');
      S.kids = kids; S.diff = diff; P.age = age; CL.job = null;
    },
    /* The dilemmas (24 Dec 2026): each of the eight with the longest names it can hold, a star given the game off on the team sheet, and the books */
    'club-ask': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age; P.age = 'adult'; CL.job = null; HC.set(null);
      const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true; for (let g = 0; g < 8; g++) HC.sim();
      j.funds = 9000; const xi = HC.sheet(j).xi, who = HC.man(j, xi[5]), kid = j.pool.find(m => !xi.includes(m.id)), r = HC.ahead(j).round, was = [who.s, kid.s]; who.s = 'Featherstonehaugh'; kid.s = 'Weatherburn-Smith';
      j.tix = 2; who.c = 1; for (const d of CL.ASKS) { j.ask = { y:j.year, used:[], at:-1, now:{ r, id:d.id, who:d.who ? who.id : null, young:d.two ? kid.id : null } }; CL.hubOpen(); await cap(d.id, 's-club-ask'); }
      j.ask = { y:j.year, used:[], at:-1, now:{ r, id:'rest', who:who.id, young:null } }; CL.askPick(0); CL.hubOpen(); tab('team'); await cap('rested', 's-coach-sheet');
      Object.assign(j.ledger, { photo:1240, extras:1240 }); CL.moneyShow('hub'); await cap('books', 's-club-money'); [who.s, kid.s] = was; P.age = age; CL.job = null;
    },
    /* Partnerships (24 Dec 2026): both links on the team sheet, Settled and Trusted, the captain at 4 and at 5, the Key, and a release and a bid that would end each */
    'club-pairs': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age; CL.Q.n = CL.Q.kids = 0; P.age = 'adult'; CL.job = null; HC.set(null);
      const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true; for (let g = 0; g < 8; g++) HC.sim();
      const ids = (s, a) => a.map(n => s.xi[n - 1]).sort((x, y) => x - y), link = (h, f) => { const s = HC.sheet(j); j.pairs = { h:[[ids(s, [4, 5]), h]], f:[[ids(s, [1, 2, 3]), f]] }; return s; };
      link(8, 20); CL.hubOpen(); tab('team'); await cap('sheet', 's-coach-sheet'); link(20, 8);
      for (const n of [4, 5]) { HC.captain(HC.sheet(j).xi[n - 1]); HC.sheetOpen(); await cap('captain-' + n, 's-coach-sheet'); }
      helpUp(); await cap('key', 'm-hkey'); click('hk-keyclose');
      const xi = HC.sheet(j).xi.slice(); j.funds = 90000;
      for (const n of [4, 1]) { CL.dealsOpen(); CL.dealsPick(xi[n - 1]); CL.dealsAsk(); await cap('release-' + n, 's-club-deals'); }
      while (j.stage === 'tests') HC.sim(); j.board.strikes = 0; CL.advance(); CL.paperGo();
      for (let y = 0; y < 12 && !CL.bids(j).length; y++) { CL.newSeason(); while (j.stage === 'tests') HC.sim(); j.board.strikes = 0; CL.advance(); if (j.stage === 'sacked') CL.take(j.offers[0]); }
      { const b = CL.bids(j)[0], m = b.m, at = m.pos <= 3 ? [1, 2, 3] : [4, 5], k = m.pos <= 3 ? 'f' : 'h', mates = at.filter(q => q !== m.pos).map(q => j.pool.find(x => x.pos === q && x !== m)).filter(Boolean); if (mates.length === (k === 'f' ? 2 : 1)) j.pairs = { h:[], f:[], [k]:[[[m.id, ...mates.map(x => x.id)].sort((x, y) => x - y), 25]] }; else { const w = j.pool.find(x => x !== m); j.pairs = { h:[[[m.id, w.id].sort((x, y) => x - y), 25]], f:[] }; }
        CL.marketOpen(); click(all('#mk-bar [data-view]')[2]); click(all('#mk-list .mk-row').find(r => r.dataset.id === String(b.id ?? m.id)) || all('#mk-list .mk-row')[0]); await cap('bid', 's-club-market'); if (!$('mk-side').querySelector('.mk-pair')) throw Error('no warning on the bid'); click('mk-go'); await cap('bid-accept', 's-club-market'); }
      P.age = age; CL.job = null;
    },
    /* Staff and the ground (Club 6, 24 Dec 2026): shut in the season, each of the eight picked, a level up and down, a step asked, built and
       refused, the red's warning, the ground full, Juniors */
    'club-works': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age, pick = async (id, name = id) => { click(all('#wk-list .wk-row').find(b => b.dataset.id === id)); await cap(name, 's-club-works'); };
      P.age = 'adult'; CL.job = null; HC.set(null);
      const j = CL.start({ union:'ENG', county:'SUR', seed:5, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); CL.mode = true;
      CL.hubOpen(); if (CL.askNow(j)) CL.askPick(1); CL.hubOpen(); page('works'); await cap('shut', 's-club-works'); tab('home');
      for (let y = 0; y < 12; y++) { while (j.stage === 'tests') HC.sim(); j.board.strikes = 0; CL.advance(); if (j.stage === 'sacked') { CL.take(j.offers[0]); continue; } if (CL.bids(j).length === 2) break; CL.newSeason(); }
      j.funds = 125000; CL.paperGo(); await cap('close', 's-coach-close'); click('hy-works'); if (CL.worksState().pick !== 'cap') throw Error('not opened on Capacity'); await cap('wanted', 's-club-works'); $('wk-list').scrollTop = 99999; await cap('staff', 's-club-works'); await help('help');   // one list since 29 Dec 2026, opened on Capacity: its other end, the staff
      for (const id of ['md', 'me', 'co', 'sc']) await pick(id); click('wk-go'); await cap('up', 's-club-works'); click('wk-down'); await cap('back', 's-club-works'); j.staff = { sc:4, md:5, me:2, co:3 }; for (const id of ['sc', 'md', 'me', 'co']) await pick(id, id + '-high');
      for (const id of ['cap', 'pitch', 'train', 'med']) await pick(id); click('wk-go'); await cap('build', 's-club-works'); click('wk-go'); await cap('built', 's-club-works');
      j.ground = { ...j.ground, cap:4, pitch:5, train:4, med:5 }; for (const id of ['cap', 'pitch', 'train', 'med']) await pick(id, id + '-top');
      j.ground = { ...j.ground, cap:0, pitch:5, train:1 }; j.staff.me = 5; await pick('cap', 'full'); j.funds = 10; await pick('train', 'no-money'); j.funds = -900; await pick('train', 'red');
      { const pay = j.pool.map(m => m.w), g = j.last.gate; j.staff = { sc:1, md:1, me:1, co:1 }; delete j.works; j.funds = 1; j.pool.forEach(m => { m.w *= 3; }); await pick('sc', 'risk'); if (!document.querySelector('#s-club-works .mk-risk')) throw Error('no warning'); j.funds = 6000; j.ground = { ...j.ground, med:1 }; await pick('med', 'risk-ground'); click('wk-go'); await cap('risk-build', 's-club-works'); j.pool.forEach((m, q) => { m.w = pay[q]; }); j.last.gate = g; }
      CL.hubOpen(); click('hy-money'); click('cm-tix'); await cap('tickets', 's-club-works'); click(all('#wk-tix .wk-price')[2]); await cap('tickets-high', 's-club-works'); delete j.tix; CL.worksOpen();
      await pick('look'); { const T0 = j.trophies, G0 = j.ground; j.ground = { ...G0, cap:4, pitch:5, train:5, med:5 }; j.trophies = [2, 3, 5, 6, 7, 9, 10, 12, 14].map(year => ({ kind:'league', year, name:'Counties 1' })); j.works = { season:j.year, staff:j.staff, built:['cap', 'med'] }; CL.worksOpen(); await pick('look', 'look-full', 's-club-works'); j.trophies = T0; j.ground = G0; delete j.works; }
      P.age = 'junior'; CL.job = null; const k = CL.start({ union:'ENG', county:'SUR', seed:10, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 10)[0] }); CL.mode = true; while (k.stage === 'tests') HC.sim(); k.board.strikes = 0; CL.advance(); CL.worksOpen(); await cap('juniors', 's-club-works');
      st().coach = true; st().helped = []; CL.hubOpen(); CL.worksOpen(); H.later(900); await window.__turn.real(350); await cap('hint', ['s-club-works', 'ph-hint']); st().coach = false; CL.hubOpen();   // the one hint, a first time there
      P.age = age; CL.job = null;
    },
    /* Training (26 Dec 2026): each of the six, for a player and for the team, the squad to pick from, nobody with more to gain, and what a session brought */
    'club-train': async () => {
      const CL = T.club, HC = T.coach, R = T.train, P = T.profile.get(), age = P.age; P.age = 'adult'; CL.job = null; HC.set(null); const j = CL.start({ union:'ENG', county:'SUR', seed:8, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 8)[0] }); CL.mode = true; const W0 = CL.Q.n; CL.Q.n = 0; HC.sim(); j.pool.forEach(m => { m.pot = 60; m.sk = m.sk.map(v => Math.max(1, v - 8)); });
      HC.squadOpen('view'); page('train'); for (const g of R.list().map(x => x.id)) { R.pick(g, true); R.draw(); await cap(g, 's-club-train'); } await help('help');
      R.pick('tackle', true); R.draw(); click(all('#tn-side [data-w]')[1]); await cap('team', 's-club-train'); click(all('#tn-side [data-w]')[0]); j.pool[0].knock = true; j.pool[1].pot = 0; click('tn-change'); await cap('squad', 's-club-train'); click('tn-change'); { const pot = j.pool.map(m => m.pot); j.pool.forEach(m => { m.pot = 0; }); R.draw(); await cap('limit', 's-club-train'); j.pool.forEach((m, i) => { m.pot = pot[i]; }); R.draw(); }
      click('tn-coach'); await cap('done', 's-club-train'); click('tn-on'); await cap('team-page', 's-coach-sheet'); HC.sim(); R.take(j, 'rest'); R.open('squad'); await cap('rested', 's-club-train'); page('players'); await cap('squad-page', 's-coach-squad'); HC.sim(); R.take(j, 'pass', 'team'); R.open(); await cap('team-done', 's-club-train');
      CL.Q.n = W0; P.age = age; CL.job = null;
    },
    /* Sponsors, match-day ideas and fundraising (25 Dec 2026): each place's three offers, a yes, a no and one that walked away, signed; the ideas, one
       picked and one resting; the events, asked, held and to wait for; staff and building in the season; Money with it all */
    'club-sponsors': async () => {
      const CL = T.club, HC = T.coach, P = T.profile.get(), age = P.age; P.age = 'adult'; CL.job = null; HC.set(null); const j = CL.start({ union:'ENG', county:'SUR', seed:8, id:CL.offersAt(CL.floorFor({ union:'ENG', county:'SUR' }), 8)[0] }); CL.mode = true; const W0 = CL.Q.n; CL.Q.n = 0;
      CL.hubOpen(); await cap('hub', 's-club'); tab('fin'); page('sponsors'); for (const v of ['shirt', 'boards', 'ground']) { CL.sponsorsTab(v); for (const k of [0, 1, 2]) { CL.sponsorsPick(v + k); await cap(v + k, 's-club-sponsors'); } }
      const said = {}; for (const v of ['shirt', 'boards', 'ground']) for (const k of [0, 1, 2]) { CL.sponsorsTab(v); CL.sponsorsPick(v + k); CL.sponsorsAsk(k); const h = j.hag && j.hag[v + k]; if (h && !said[h[1]]) { said[h[1]] = 1; await cap('answer' + h[1], 's-club-sponsors'); } }
      CL.sponsorsTab('shirt'); const gap = T.debug.CONFIRM.gap; T.debug.CONFIRM.gap = -1; CL.sponsorsGo(); await cap('sign', 's-club-sponsors'); CL.sponsorsGo(); await cap('signed', 's-club-sponsors'); tab('home');
      const day = id => click(all('#wk-list .ev-row').find(b => b.dataset.id === id)); tab('fin'); page('tix'); await cap('tickets', 's-club-works'); page('day'); await cap('ideas', 's-club-works'); day('free'); await cap('idea-shown', 's-club-works'); click('ev-go'); await cap('idea', 's-club-works'); day('run'); await cap('events', 's-club-works'); click('ev-go'); await cap('event-ask', 's-club-works'); click('ev-go'); await cap('event-held', 's-club-works'); await help('day-help'); T.debug.CONFIRM.gap = gap;
      for (let g = 0; g < 3; g++) HC.sim(); CL.worksOpen('day'); day('free'); await cap('idea-rests', 's-club-works'); tab('home'); await cap('hub-season', 's-club'); await lists('list', ['home', 'squad', 'fin']); tab('fin'); await cap('money', 's-club-money'); page('tix'); await cap('money-tickets', 's-club-works'); page('money'); if ($('s-club-money').hidden) throw Error('Money is not beside the tickets'); page('sponsors'); await cap('season', 's-club-sponsors'); tab('home');
      j.funds = 60000; page('works'); CL.worksPick('sc'); CL.worksUp(); await cap('staff-now', 's-club-works'); HC.sim(); CL.worksOpen(); CL.worksPick('sc'); await cap('staff-settled', 's-club-works'); CL.worksPick('cap'); await cap('build-season', 's-club-works'); CL.build('cap'); CL.build('pitch'); CL.worksOpen(); CL.worksPick('cap'); await cap('building', 's-club-works'); tab('home'); await cap('hub-building', 's-club');
      for (let g = 0; g < 2; g++) HC.sim(); CL.hubOpen(); await cap('hub-finished', 's-club'); await lists('list-finished', ['home']); page('works'); if (CL.worksState().pick !== 'look') throw Error('not opened on what is finished'); await cap('finished', 's-club-works'); while (j.stage === 'tests') HC.sim(); CL.worksOpen(); CL.worksPick('sc'); await cap('done', 's-club-works'); CL.Q.n = W0; P.age = age; CL.job = null;
    },
    'career-hub': async () => {
      let cr = mk(); answered(cr); C.open(); await cap('start', 's-career'); rounds(cr, 2); answered(cr); C.open(); await cap('round-3', 's-career'); cr.trained = true; C.open(); await cap('trained', 's-career');
      // build 11: My Career and its four tabs (Position, Journal, Achievements, Scrapbook); Start Fresh moved to the Journal
      click('cr-player'); await cap('my-career', 's-seven'); for (const [i, n] of [[1, 'journal'], [2, 'achievements'], [3, 'scrapbook']]) { click($('seven-tabs').children[i]); await cap(n, 's-seven'); }
      click($('seven-tabs').children[1]); click('cr-reset'); await cap('start-fresh', 'cr-reset');
      const A = T.awards; A.event(cr, 'lead', cr.club.name); A.event(cr, 'trophy', cr.club.name); A.event(cr, 'call', nat('ENG').name); A.event(cr, 'move', team('FAR').name, team('FAR'));   // a story of each kind in the scrapbook
      C.open(); click('cr-player'); click($('seven-tabs').children[3]); await cap('scrapbook-stories', 's-seven'); const clips = all('#seven-list [data-clip]').length;
      for (let i = 0; i < clips; i++) { click(all('#seven-list [data-clip]')[i]); await cap('story-' + i, 's-seven'); }
      click(all('#seven-list .book-filter button')[1]); await cap('scrapbook-kept', 's-seven');
      cr = mk(); cr.year = 9; rounds(cr, 2); answered(cr); skills(cr, 99); cr.trophies = C.KINDS.flatMap(k => Array.from({ length:12 }, (_, i) => ({ kind:k, year:i + 1, name:'Bath' }))); C.open(); await cap('stars', 's-career');
      cr = mk({ name:'', pos:'F', num:2, cat:'women', proMode:true }); rounds(cr, 4); answered(cr); skills(cr, 20); cr.life = { ...cr.life, energy:5, morale:3, spirit:0 }; C.open(); await cap('low', 's-career');
      euro(); C.open(); await cap('euro', 's-career'); world(); C.open(); await cap('world', 's-career'); cr = world({ cat:'women' }); crCup(cr, 30, 0); crCup(cr, 30, 0); C.open(); await cap('world-knockout', 's-career');
      cr = tour(); crCup(cr, 20, 10); C.open(); await cap('tour', 's-career'); cr = mk(); cr.year = 3; skills(cr, 82); finish(cr, 2); C.advance('ENG'); rounds(cr, 1); answered(cr); C.open(); await cap('international', 's-career');
      cr = mk({ club:team('FAR'), league:'sur' }); finish(cr, 1); if (C.next(cr).phase === 'county') { C.advance(); C.open(); await cap('county', 's-career'); }
    },
    'dilemma': async () => {                                  // every one, and the hub after each answer
      const W = T.careerLife, left = new Set(W.DILEMMAS.map(d => d.id));
      for (const year of [1, 2, 3]) for (let n = 0; n < 400 && left.size; n++) {
        const cr = mk(); cr.year = year; cr.season.id = 'career-tour-' + year + '-' + n; const d = W.dilemma(cr); if (!d || !left.has(d.id)) continue; left.delete(d.id);
        C.open(); await cap(d.id, ['s-career', 'cr-dilemma']); for (const i of [0, 1]) { if (i) { const c2 = mk(); c2.year = year; c2.season.id = cr.season.id; C.open(); } click(all('#cr-dilemma [data-o]')[i]); await cap(d.id + '-' + (i + 1), ['s-career', 'cr-play']); }
      }
      if (left.size) throw Error('never came up: ' + [...left].join());
    },
    /* The career path's stories (src/career-path.js) on the full-screen dilemma card (20 Dec 2026, the owner: "Dilemma elements should be more
       obvious and larger with pictures reflecting the scenarios"): each kind once, its context line in the language, two choices or three
       (the calls at a French club, the dinners), the international story (first cap, back in camp), then the hub after an answer. Named
       career-story so --only career takes it too */
    'career-story': async () => {
      const W = T.careerLife, P = { bond:'mate', route:'club' };
      const at = (name, club, k, path, q, then) => { const cr = C.start({ name:'Alfie', pos:'B', num:7, club:team(club) }); Object.assign(cr.path, path); cr.totals.matches = k; if (then) then(cr); C.open();
        const d = W.dilemma(cr); if (!d || d.q !== q) throw Error(name + ': ' + (d ? d.q : 'no story') + ', not ' + q); return cr; };
      const lang = l => ({ calls:{ [l]:{ code:'lessons', due:0 } }, interviews:[l] });
      const S = [['bond', 'BTH', 0, {}, 'Who gets your time?'], ['interview', 'BTH', 2, { bond:'mate' }, 'The club interview'], ['clash', 'BTH', 4, { bond:'mate' }, 'A clash on Sunday'],
        ['lead', 'BTH', 8, { ...P, trust:2 }, 'Lead the side?'], ['chips', 'BTH', 5, P, 'Do you like fish and chips?'], ['translate', 'TLS', 5, P, 'Lost in translation'],
        ['paper', 'TLS', 5, { ...P, calls:{ fr:{ code:'lessons', due:0 } } }, 'The local paper calls'], ['snails', 'TLS', 5, { ...P, ...lang('fr') }, 'Do you like snails?'],
        ['sushi', 'TOK', 5, { ...P, ...lang('ja') }, 'A knife and fork for sushi?'], ['pizza', 'TRE', 5, { ...P, ...lang('it') }, 'Pineapple on pizza?'],
        ['trial', 'BTH', 3, { ...P, meals:['eng'], suggest:4 }, 'Try a new position?'], ['captain', 'BTH', 6, { ...P, captain:true, meals:['eng'] }, 'Captain’s call'],
        ['selectors', 'BTH', 9, { bond:'mate', route:'camp', meals:['eng'] }, 'Selectors are watching', cr => rounds(cr, 4)]];
      for (const [name, club, k, path, q, then] of S) { at(name, club, k, path, q, then); await cap(name, ['s-career', 'cr-dilemma']); }
      for (const [name, cat, caps, q] of [['first-cap', 'men', 0, 'Your first cap'], ['back-in-camp', 'women', 3, 'Back in camp']]) {   // the international story, in the national side's kit (20 Dec 2026, the review)
        const cr = C.start({ name:'Alfie', pos:'B', num:7, club:team('BTH'), cat }); Object.assign(cr.path, { ...P, meals:['eng'] }); cr.year = 3;
        for (const [sk] of C.skills()) cr.skills[sk] = 82;
        finish(cr, 2); C.advance('ENG'); cr.path.caps = caps; cr.path.choice = -1; C.open();
        const d = W.dilemma(cr); if (!d || d.q !== q) throw Error(name + ': ' + (d ? d.q : 'no story') + ', not ' + q);
        await cap(name, ['s-career', 'cr-dilemma']);
      }
      const cr = at('review', 'BTH', 3, { ...P, meals:['eng'], suggest:4 }, 'Try a new position?'); W.pick(0);   // Try Scrum-half, a match, then the review
      Object.assign(cr.path, { review:true, choice:-1, last:'Target met · 412 m · 9 passes · 6 tackles · 1 tries · 0 goals' }); C.open();
      if (W.dilemma(cr).q !== 'Keep the new shirt?') throw Error('review: ' + W.dilemma(cr).q);
      await cap('review', ['s-career', 'cr-dilemma']); click(all('#cr-dilemma [data-o]')[1]); await cap('review-answered', ['s-career', 'cr-play']);
    },
    'career-train': async () => { const cr = mk(); answered(cr); C.open(); click('cr-train'); await cap('adult', 's-career-train'); T.profile.set({ age:'junior', gender:null, look:null }); C.renderTrain(); await cap('junior', 's-career-train'); T.profile.set({ age:'mini', gender:null, look:null }); C.renderTrain(); await cap('mini', 's-career-train');
      T.profile.set({ age:null, gender:null, look:null }); C.open(); click('cr-train'); click(all('#ct-list [data-drill]')[0]); await cap('ready', 'm-practice'); click('pr-retry'); play(20); T.practice.finish(true, say('All Tags Kept'), 3); await cap('result', 'm-practice'); click('pr-select'); await cap('gained', 's-career'); },
    'career-table': async () => { const cr = mk(); answered(cr); C.open(); click('cr-table'); await cap('start', 's-career-table'); rounds(cr, 3); answered(cr); C.open(); click('cr-table'); await cap('round-4', 's-career-table'); $('s-career-table').scrollTop = 9999; await cap('results', 's-career-table'); },
    'career-draw': async () => {
      let cr = euro(); C.open(); click('cr-table'); await cap('euro', 's-career-draw'); crCup(cr, 20, 10); C.open(); click('cr-table'); await cap('euro-final', 's-career-draw'); cr = world(); crCup(cr, 30, 0); C.open(); click('cr-table'); await cap('world', 's-career-draw');
      cr = world(); crCup(cr, 30, 0); crCup(cr, 30, 0); crCup(cr, 24, 10); C.open(); click('cr-table'); await cap('world-knockout', 's-career-draw'); click('cd-pools'); await cap('world-pools', 's-career-draw'); cr = tour(); crCup(cr, 20, 10); crCup(cr, 10, 20); C.open(); click('cr-table'); await cap('tour', 's-career-draw');
    },
    'career-end': async () => {
      let cr; for (const p of [1, 2, 3, 6]) { cr = mk(); cr.year = 2; finish(cr, p); C.open(); await cap('league-' + p, 's-career-end'); }
      cr = mk(); finish(cr, 2); T.store.setTier('free'); C.open(); click('ce-new'); await cap('start-new', 'ce-new'); T.store.setTier('full');   // a free first season's end, the one screen with Start New Career on it since 26 Dec 2026
      cr = euro(); crCup(cr, 20, 10); crCup(cr, 20, 10); C.open(); await cap('euro-won', 's-career-end'); cr = euro({ cat:'women' }); crCup(cr, 20, 10); crCup(cr, 10, 20); C.open(); await cap('euro-lost', 's-career-end');
      cr = mk(); cr.year = 3; skills(cr, 82); finish(cr, 2); C.open(); await cap('called-up', 's-career-end'); cr = mk({ cat:'women' }); cr.year = 3; skills(cr, 82); finish(cr, 2); C.open(); await cap('called-up-women', 's-career-end');
      cr = mk(); cr.year = 3; skills(cr, 82); finish(cr, 2); C.advance('WAL'); const T6 = cr.season.teams, at = id => T6.findIndex(t => t.id === id); finishOrder(cr, [at('FRA'), 0, at('IRE'), at('ENG'), at('SCO'), at('ITA')]); C.open(); await cap('triple-crown', 's-career-end');
      cr = mk(); cr.year = 3; skills(cr, 82); finish(cr, 2); C.advance('ENG'); finish(cr, 1); C.open(); await cap('international-won', 's-career-end');
      cr = world(); for (let i = 0; i < 5 && C.ahead(cr); i++) crCup(cr, 30, 0); C.open(); await cap('world-won', 's-career-end'); cr = world(); for (let i = 0; i < 5 && C.ahead(cr); i++) crCup(cr, 0, 30); C.open(); await cap('world-lost', 's-career-end');
      cr = tour({ cat:'women' }); crCup(cr, 20, 10); crCup(cr, 10, 20); crCup(cr, 10, 20); C.open(); await cap('tour-lost', 's-career-end'); cr = tour(); for (let i = 0; i < 3 && C.ahead(cr); i++) crCup(cr, 20, 10); C.open(); await cap('tour-won', 's-career-end');
      cr = mk(); cr.year = 2; skills(cr, 55); finish(cr, 3); C.advance(); for (let i = 0; i < 40 && cr.offers.length < 3; i++) cr.offers = C.offers(cr); C.open(); await cap('transfer', 's-career-end');
      cr = mk({ cat:'women' }); cr.year = 2; skills(cr, 55); finish(cr, 3); C.advance(); cr.offers = ['Galway', 'Bloemfontein', 'Johannesburg'].map(n => named(n).id); C.open(); await cap('transfer-long', 's-career-end');
    },
    'career-full-time': async () => {
      let cr = mk(); answered(cr); C.open(); full('cr-play', 27, 10); await cap('league-won', 'm-break'); click('br-go'); await cap('hub-after', 's-career');
      cr = mk(); answered(cr); C.open(); full('cr-play', 10, 27); await cap('league-lost', 'm-break'); euro(); C.open(); full('cr-play', 17, 10); await cap('euro', 'm-break'); exit(); euro(); C.open(); full('cr-play', 10, 17); await cap('euro-lost', 'm-break'); exit();
      world(); C.open(); full('cr-play', 10, 10); await cap('world-draw', 'm-break'); exit(); tour(); C.open(); full('cr-play', 20, 13); await cap('tour', 'm-break');
    },

    /* ---------- the Locker, the Skills Duel, How to Play, 2 Players ---------- */
    'locker': async () => {
      const ALL = { n:Object.fromEntries(L.FEATS.filter(f => f.id !== 'star').map(f => [f.id, 12])), drills:T.drills.DRILLS.map(d => d.id) };
      for (const [name, v] of [['empty', {}], ['some', { n:{ hat:4, sharp:1, hit:2, clean:3 } }], ['all', ALL]]) { L.set(L.clean(v)); for (const t of [0, 1, 2, 3]) { L.open(t); await cap(name + '-' + ['medals', 'ball', 'boots', 'legends'][t], 's-locker'); } }
      st().cat = 'women'; L.open(3); await cap('legends-women', 's-locker');
      S.setNative(true); S.setStarted(true); S.setBought(['tryline.fan.farnham']); L.fanAward(); L.open(0); await cap('super-fan', 's-locker'); click(all('#s-locker [data-wall]')[0]); await cap('wall-check', 'm-gate'); for (const d of String(T.kids.gate().answer)) T.kids.type(d); await cap('wall-age', 'm-wall'); click('wl-yes'); await cap('wall-name', 'm-wall');
    },
    'duel': async () => {
      const N = T.sduel; N.open(null); await cap('set-up', 's-duel'); for (const i of [0, 1, 2, 3]) { T.kids.segSet(i); N.open(null); await cap('level-' + i, 'du-note'); } T.kids.segSet(2); N.open('tag'); await cap('one-game', 's-duel');
      N.open(null); $('du-n0').value = 'Fuck'; click('du-go'); await cap('name-no', 'du-note'); $('du-n0').value = 'Sam'; $('du-n1').value = 'Alexandra'; click('du-go'); await cap('pass', 'du-pass');
      const turn = async (n, stars) => { click('du-start'); if (n < 4) await cap('ready-' + n, 'm-practice'); H.start(); play(30); T.practice.finish(stars > 0, '', stars); if (n < 2) await cap('turn-' + n, 'm-practice'); click('pr-select'); };
      let n = 0; while (N.state() && N.state().view !== 'end' && n < 12) { await turn(n, n % 2 ? 1 : 3); n++; if (N.state().view === 'pass' && n < 8) await cap('pass-' + n, 'du-pass'); } await cap('result', 'du-end');
      N.fresh(['Sam', 'Alexandra'], 5, null); n = 0; while (N.state().view !== 'end' && n < 12) { click('du-start'); H.start(); play(30); T.practice.finish(true, '', n % 4 < 2 ? 3 : 1); click('pr-select'); n++; } await cap('result-5', 'du-end');
      N.fresh(['Sam', 'Alexandra'], 3, null); click('du-start'); click('pr-select'); await cap('leave', 'm-practice');
    },
    'duel-games': async () => { for (const d of T.drills.DRILLS) { T.sduel.fresh(['Sam', 'Alexandra'], 1, d.id); await cap('pass-' + d.id, 'du-pass'); click('du-start'); await cap('ready-' + d.id, 'm-practice'); T.practice.leave(); } },
    'help': async () => { home(); HM.open('drills'); click('b-help'); await cap('touch', 's-help'); D.setDesk && document.body.classList.add('desk'); await cap('desk', 's-help'); },
    'two-join': async () => { home(); D.openJoin(); await cap('join', 's-join'); D.swapPlayers(); D.renderJoin(); await cap('swapped', 's-join'); },

    /* ---------- the store and the checks before it ---------- */
    'store': async () => {
      const list = ['champ', 'career', 'create', 'hard', 'legends', 'teams', 'import'];
      native(); for (const f of list) { S.open({ mode:'unlock', feature:f }); await cap('app-' + f, 'm-store'); } S.open({ mode:'grown' }); await cap('grown', 'm-store');
      for (const [k, w] of Object.entries(S.MSG)) { S.ui().msg = w; S.cardRender(); await cap('msg-' + k, 'st-msg'); } S.ui().msg = ''; S.ui().busy = true; S.cardRender(); await cap('busy', 'm-store'); S.close();
      S.setPrices({}); S.open({ mode:'unlock', feature:'career' }); await cap('no-price', 'm-store'); S.close(); own('FAR'); native(); S.open({ mode:'unlock', feature:'champ' }); await cap('with-club', 'm-store'); S.close();
      const full = S.FULL.id || S.FULL; native([full]); S.open({ mode:'grown' }); await cap('owned', 'm-store'); S.close(); native([full, 'tryline.fan.farnham']); S.open({ mode:'grown' }); await cap('super-fan', 'm-store'); S.close(); native(['tryline.fan.farnham']); S.open({ mode:'grown' }); await cap('super-fan-only', 'm-store'); S.close();
      st().kidsR = 1; st().kids = true; S.open({ mode:'grown' }); await cap('minis-level', 'm-store'); S.close(); st().kidsTop = 9; st().kidsR = 9; S.open({ mode:'grown' }); await cap('move-up', 'm-store'); S.close();
      S.setNative(false); S.setBought([]); S.setTier('free'); for (const f of list) { S.open({ mode:'unlock', feature:f }); await cap('web-' + f, 'm-store'); }
    },
    'grown-up-check': async () => {
      home(); T.kids.parentGate(() => {}, () => {}); await cap('ask', 'm-gate'); T.kids.type('1'); await cap('typed', 'm-gate');
      const wrong = () => { const a = String(T.kids.gate().answer); T.kids.del && $('pg-ans').textContent && click('pg-del'); for (const c of a === '111' ? '222' : '111') T.kids.type(c); }; wrong(); await cap('wrong', 'm-gate'); wrong(); await cap('rest', 'm-gate'); T.kids.close(false);
      const seen = new Set(); for (let i = 0; i < 400 && seen.size < T.kids.KIDS_ASKS.length; i++) { T.kids.relaunch && T.kids.relaunch(); T.kids.parentGate(() => {}, () => {}); const q = T.kids.gate().answer + $('pg-q').textContent; if (!seen.has(q)) { seen.add(q); await cap('question-' + String(seen.size).padStart(2, '0'), 'pg-q'); } T.kids.close(false); }
    },
    'minis-link': async () => { home(); T.kids.minis.ask(() => {}, () => {}); await cap('leave-minis', 'm-minis'); T.kids.minis.close(false); own('WIM'); home(); HM.link.ask(team('FAR')); await cap('link', 'm-link'); HM.link.close(false); HM.link.ask(named('Bloemfontein')); await cap('link-long', 'm-link'); },

    /* ---------- the Skill Games: one scene a game ---------- */
    ...Object.fromEntries(['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'].flatMap(id => [
      ['game-' + id, async () => {
        T.practice.start(id); await cap('ready', 'm-practice'); click('pr-select'); home();
        if (!T.drills.barred || true) { T.profile.set({ age:'mini', gender:null, look:null }); T.practice.start(id); if (T.practice.state()) { await cap('ready-mini', 'm-practice'); T.practice.leave(); } T.profile.set({ age:null, gender:null, look:null }); }
        T.kids.segSet(0); T.practice.start(id); if (T.practice.state()) { await cap('ready-minis', 'm-practice'); H.start(); play(90); await cap('live-minis', 'controls'); T.practice.leave(); } T.kids.segSet(2);
        T.practice.start(id); H.start(); await cap('start', 'controls'); T.debug.pause(); await cap('paused', 'm-pause'); click('pz-quit'); await cap('leave', 'm-pause'); click('pz-resume');
        for (const s of [0, 1, 2, 3]) { T.practice.start(id); H.start(); play(40); T.practice.finish(s > 0, '', s); await cap('stars-' + s, 'm-practice'); }
      }],
      ['watch-' + id, async () => {                           // Watch How: every caption, to the end
        T.practice.start(id); if (!$('pr-roles').hidden || true) click('pr-watch'); must('drill-demo'); await H.watch('step', () => $('demo-step').textContent + '|' + $('demo-cap').textContent, () => !$('drill-demo').hidden, 'drill-demo', 60*60);
        await cap('after', 'm-practice');
      }],
      ['bot-' + id, async () => {                             // played by a thumb that knows nothing, and by nobody: every cue, verdict and reason it meets
        for (const [k, b] of [['idle', null], ['mash', 1], ['wander', 2]]) {
          T.practice.start(id); H.start(); const P0 = T.practice.state();
          await H.watch(k, () => $('pr-objective').textContent + '|' + $('pr-cue').textContent + '|' + (M() ? M().tags.map(t => t.text).join() : '') + '|' + $('banner').textContent, () => T.practice.state() === P0 && !P0.done && !P0.ready, null, 60*75, b, 14);
          await cap(k + '-result', 'm-practice');
        }
      }],
    ])),

    /* ---------- the match ---------- */
    'match': async () => {
      st().finished = 0; let m = match(); await cap('kick-off', ['hud', 'controls']); open(); hold(m, 0); D.updateHud(); await cap('your-ball', 'h-stat'); open(); hold(m, 1); D.updateHud(); await cap('stop-them', 'h-stat');
      open(); m.ball.state = 'loose'; m.ball.carrier = null; Object.assign(m.ball, { x:60, y:30, vx:0, vy:0, h:0 }); D.updateHud(); await cap('loose', 'h-stat'); open(100); hold(m, 0); D.updateHud(); await cap('near-the-line', 'controls');
      for (const x of [60, 80, 92]) { open(x); const p = hold(m, 0, 3); p.y = 35; run(12); await cap('kick-' + x, 'controls'); }
      m.half = 2; m.hooter = true; open(); hold(m, 0); D.updateHud(); await cap('last-play', 'h-sub'); m.hooter = false; m.phases = 7; D.updateHud(); await cap('phases', 'h-sub');
    },
    'match-restarts': async () => {                           // every stoppage by its own way in: its banner, its note and its card
      const N = T.contact, go = async (name, f, want = 'banner') => { st().finished = 9; match(); open(); hold(M(), 0); f(M()); D.updateHud(); await cap(name, want); exit(); };
      for (const t of [0, 1]) { await go('scrum-' + t, () => T.scrum(t, 60, 35, say('Knock-On'))); await go('lineout-' + t, () => T.lineout(t, 60, 0, say('Into Touch'))); }
      await go('golden-try', () => T.arcade.startGolden()); await go('try', m => T.arcade.scoreTry(m.players[1])); await go('try-them', m => T.arcade.scoreTry(m.players.find(p => p.team === 1)));
      await go('on-fire', m => { for (const w of ['try', 'duel', 'turnover', 'hit', 'break']) for (let i = 0; i < 9 && !T.arcade.onFire(0); i++) T.arcade.heat(0, w); play(4); }); await go('last-play', m => { m.hooter = false; m.clock = T.arcade.periodLen() - 0.05; play(12); });
      await go('penalty-them', () => D.penalty && D.openPenaltyFor(1, 60, 35, 30), null);
    },
    ...Object.fromEntries([['bot-match', {}], ['bot-match-kids', { kids:1 }], ['bot-match-pro', { pro:1 }], ['bot-match-two', { two:1 }], ['bot-match-hard', { hard:1 }]].map(([name, o]) => [name, async () => {
      // a whole match at the thumb's mercy, ten minutes of play: every label, status, banner, note, card and restart it meets, each the first time
      st().finished = 0; st().half = 0; st().coach = true; st().hints = true; if (o.kids) T.kids.segSet(0); if (o.hard) T.kids.segSet(3);
      if (o.pro) { const cr = mk({ proMode:true }); answered(cr); C.open(); click('cr-play'); } else if (o.two) { D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); } else match();
      must('hud'); await H.wholeMatch(60*60*(o.hard ? 12 : 9), o);
    }])),
    'duels': async () => {                                    // the close-ups: each card, each button, each verdict
      st().finished = 0; for (const t of [0, 1]) for (const k of ['past', 'pass', 'tackle', 'block']) {
        if (t) continue; match(); D.stage(k, t); H.forceDuel(k); if (!M().cut) throw Error('no close-up: ' + k); play(8); hud(); await cap(k, 'hc0');
        for (const [n, a] of [['late', null], ['early', 5], ['press', 30], ['other', 31]]) { match(); D.stage(k, t); H.forceDuel(k); await H.duel(k, n); await cap(k + '-' + n, 'hud'); }
        exit();
      }
    },
    'set-pieces': async () => {
      for (const t of [0, 1]) {
        match(); open(); T.scrum(t, 60, 35, ''); H.until(() => M().cut && M().cut.kind === 'scrum'); play(20); await cap('scrum-' + t, 'hc0'); for (let i = 0; i < 20; i++) { press('a'); play(8); if (i % 5 === 0) await cap(`scrum-${t}-push-${i}`, 'hud'); if (!M().cut) break; }
        match(); open(); T.lineout(t, 60, 0, ''); H.until(() => M().cut && M().cut.kind === 'lineout'); play(20); await cap('lineout-' + t, 'hc0'); for (let i = 0; i < 16; i++) { play(18); if (i === 3) press('a'); await cap(`lineout-${t}-${i}`, 'hud'); if (!M().cut) break; }
        H.maul(t); await cap('maul-' + t, 'hc0'); for (let i = 0; i < 14; i++) { if (i % 3) press('a'); play(24); await cap(`maul-${t}-${i}`, 'hud'); if (!M().cut) break; }
      }
      D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); open(); T.scrum(0, 60, 35, ''); H.until(() => M().cut); play(20); await cap('two-scrum', ['hc0', 'hc1']); press('a'); press('a', 1); play(20); await cap('two-scrum-early', 'hud');
      D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); open(); T.lineout(1, 60, 0, ''); H.until(() => M().cut); play(20); await cap('two-lineout', ['hc0', 'hc1']);
    },
    'goal-kicks': async () => {
      for (const [n, a] of [['conversion', [0, 98, 24, 'conversion']], ['penalty', [0, 80, 40, 'penalty']], ['far', [0, 55, 10, 'penalty']], ['theirs', [1, 30, 40, 'penalty']]]) {
        for (const how of n === 'conversion' ? ['gold', 'soft', 'hard', 'left', 'right'] : ['gold']) { match(); open(); D.goalKick(...a); H.until(() => M().cut && M().cut.kind === 'goal'); play(16); if (how === 'gold') await cap(n, 'hud'); await H.kick(how, x => cap(`${n}-${how}-${x}`, 'hud')); exit(); }
      }
      for (const how of ['gold', 'soft', 'hard', 'wait']) { match(); T.kick.stageDrop({ x:92, y:30 }, how === 'wait' ? [{ x:99, y:30, vx:-5 }] : []); H.until(() => { H.push(0, 1, 0); return M().dropOn[0]; }, 60); press('b'); T.inputs[0].bDown = true; H.until(() => M().cut && M().cut.kind === 'goal', 60); play(16); if (how === 'gold') await cap('drop', 'hc0'); await H.kick(how, x => cap(`drop-${how}-${x}`, 'hud'), 'b'); exit(); }
    },
    'hint-cards': async () => {                                // open play's own, each in turn, by touch, by key and by controller
      for (const dev of ['touch', 'kb', 'pad']) {
        match(); open(); hold(M(), 0); D.setDev(dev); hud();
        for (const id of D.OPEN_HINTS) { const h = D.hintOpen()[0]; h.cur = id; h.until = 1e9; D.updateHud(); await cap(dev + '-' + id, 'hc0'); }
        for (const k of ['past', 'pass', 'tackle', 'block']) { match(); D.setDev(dev); D.stage(k, 0); H.forceDuel(k); play(8); D.setDev(dev); hud(); await cap(dev + '-' + k, 'hc0'); }
      }
    },
    'hint-cards-two': async () => { D.setTwo(true); for (const t of [0, 1]) for (const k of ['past', 'pass', 'tackle', 'block']) { D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); D.stage(k, t); H.forceDuel(k, t); play(8); hud(); await cap(k + '-' + t, 'hud'); } },
    'tutorial': async () => {
      for (const [mode, dev] of [['one', 'touch'], ['one', 'kb'], ['one', 'pad'], ['two', 'kb'], ['kids', 'touch']]) for (const id of D.TUT_IDS) {
        if (mode === 'kids') { T.kids.segSet(0); } D.setTwo(mode === 'two'); D.startMatch(nat('ENG'), nat('FRA'), false, mode === 'two' ? { two:true, levels:[1, 1] } : undefined); open(); D.setDev(dev);
        const seat = mode === 'two' ? D.TUT_IDS.indexOf(id) % 2 : 0; H.tutorial(id, seat); await cap(`${mode}-${dev}-${id}-1`, 'm-tut'); D.tutAdvance(); await cap(`${mode}-${dev}-${id}-2`, 'm-tut'); M().tut = null; $('m-tut').hidden = true; exit();
      }
    },
    'coach': async () => { match(); open(); hold(M(), 0); for (const id of D.COACH_IDS) { T.clarity.say(say(D.COACH_LINE[id]), 'coach'); hud(); await cap(id, 'banner'); } },
    'penalty': async () => { for (const [n, x, d] of [['near', 98, 22], ['middle', 80, 40], ['far', 40, 79]]) { match(); open(); D.openPenalty(x, 35, d); await cap(n, 'm-pen'); exit(); } D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); open(); D.openPenaltyFor(1, 20, 35, 22); await cap('player-2', 'm-pen'); },
    'pause': async () => {
      match(); open(); D.pause(); await cap('match', 'm-pause'); click('pz-quit'); await cap('quit', 'm-pause'); exit(); match(nat('RSA', 'women'), nat('NZL', 'women')); D.stage('past', 0); H.forceDuel('past'); D.pause(); click(all('#pz-cam button')[2]); await cap('close-up', 'm-pause'); exit();
      D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); D.pause(); await cap('two', 'm-pause'); $('pz-seat').hidden = false; exit(); D.setTwo(false); champ(nat('ENG'), six('men').filter(t => t.id !== 'ENG'), ''); hub(); click('hub-play'); D.pause(); click('pz-quit'); await cap('championship', 'm-pause'); exit(); const cr = mk(); answered(cr); C.open(); click('cr-play'); D.pause(); click('pz-quit'); await cap('career', 'm-pause'); exit();
      T.coach.end(); T.coach.start({ nat:'ENG', cat:'men', seed:5 }); T.coach.announce(); T.coach.sheetOpen(); how('play'); click('hz-kick'); D.pause(); await cap('coach', 'm-pause'); click('pz-tac'); click(all('#pt-rows [data-v="flanks"]')[0]); await cap('tactics', 'm-tac'); click('pt-go'); D.resume(); D.pause(); click('pz-quit'); await cap('head-coach', 'm-pause'); T.coach.end();   // a Head Coach Test: the second tap finishes it without you (21 Dec 2026)
    },
    'breaks': async () => {
      const go = async (name, half, s, o) => { st().finished = 9; match(nat('ENG'), nat('FRA'), o); H.matchStats(M()); M().half = half; M().score = s.slice(); M().tries = s.map(v => Math.floor(v/6)); D.showBreak(half === 1 ? 'half' : 'full'); await cap(name, 'm-break'); exit(); };
      await go('half-time', 1, [12, 7]); await go('half-time-level', 1, [0, 0]); await go('won', 2, [31, 14]);
      // build 11's half-time review, as tools/half-review.mjs stages it: where the catches were, the tackles missed, no passes, and the line to stretch
      const catchAt = (x, y) => { const m = M(), p = m.players[1]; Object.assign(p, { x, y }); Object.assign(m.ball, { state:'air', f:{ kind:'pass', team:0, x0:x + 1, y0:y + 2 } }); T.chase.setCarrier(p); };
      const review = async (name, f) => { st().finished = 9; st().hints = true; match(); f(M()); M().phase = 'break'; D.showBreak('half'); await cap(name, 'br-analysis'); exit(); };
      await review('review-catches', () => { for (let i = 0; i < 16; i++) catchAt(55 + i, 8 + i % 5); }); await review('review-tackles', m => { for (let i = 0; i < 16; i++) catchAt(55 + i, 8 + i % 5); Object.assign(m.stats.tk, { made:[2, 0], att:[6, 0] }); });
      await review('review-no-passes', () => {}); await review('review-stretch', () => { for (let i = 0; i < 5; i++) catchAt(62 + i, 32); }); await go('lost', 2, [10, 24]); await go('draw', 2, [17, 17]);
      match(); H.matchStats(M()); M().half = 2; M().score = [10, 10]; M().tries = [2, 2]; T.arcade.startGolden(); await cap('golden-try-starts', 'hud'); M().score = [15, 10]; M().tries = [3, 2]; M().half = 3; T.arcade.endHalf(); await cap('golden-try-won', 'm-break'); exit();
      for (const [n, s, t] of [['points-won', [34, 10], [5, 1]], ['points-lost', [20, 24], [4, 3]], ['points-draw', [12, 12], [2, 2]], ['points-none', [3, 40], [0, 6]]]) { champ(nat('ENG'), six('men').filter(x => x.id !== 'ENG'), 'W'); hub(); click('hub-play'); H.matchStats(M()); whistle(s[0], s[1], t[0], t[1]); await cap(n, 'm-break'); exit(); }
      for (const id of ['euro', 'world', 'tour', 'county']) for (const [n, s] of [['won', [30, 6]], ['lost', [6, 30]]]) { const c = K.cupNew(id, { user:id === 'euro' ? team('BTH') : id === 'tour' ? K.cupTourSide('men') : id === 'county' ? team('FAR') : nat('ENG') }); K.set(c); cupShow(); click('cup-play'); whistle(s[0], s[1]); await cap(id + '-' + n, 'm-break'); exit(); }
      L.set(L.clean({})); match(); H.matchStats(M()); for (const f of L.FEATS) L.event(f.id); whistle(45, 3, 7, 0); await cap('medals', 'm-break'); exit();
      D.setTwo(true); for (const [n, s] of [['two-p1', [20, 10]], ['two-p2', [10, 20]], ['two-draw', [10, 10]]]) { D.twoSel().teams = [nat('ENG'), nat('FRA')]; D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); H.matchStats(M()); if (s[0] === s[1]) { Object.assign(M(), { half:3, score:s.slice(), tries:[1, 1] }); T.arcade.endHalf(); } else whistle(s[0], s[1]); await cap(n, 'm-break'); exit(); }
    },
    'banner': async () => {                                   // every word a banner can say, at its own size, for its fit
      const W = [['Golden Try', 'big'], ['Try', 'big'], ['Drop Goal', 'big'], ['On Fire', 'big fire'], ['Big Hit', 'big hit'], ['Last Play', ''], ['Maul Try', ''], ['Held Up', ''], ['Maul', ''], ['Pushover##a scrum shoved over the try line', ''], ['Against the Head', ''], ['Go-Forward Ball', ''], ['Lineout Steal', ''], ['Converted##the conversion kick went over', ''], ['Penalty Goal', ''], ['Drop Goal', ''], ['Wide Left', ''], ['Wide Right', ''], ['Short', ''], ['Off the Post', ''], ['Off the Bar', ''], ['Charged Down', ''], ['Smothered', ''], ['Line Break', ''], ['Draw and Pass', ''], ['Dummy', ''], ['Intercepted', ''], ['Knocked Down', ''], ['Stopped', ''], ['22 Drop-Out', ''], ['Drive Won', ''],
        ['Dropped', 'small'], ['Turnover', 'small'], ['Intercepted', 'small'], ['Stronger Side', 'small'], ['Use It', 'small'], ['No Support', 'small'], ['Scrum Won', 'small'], ['Lineout Won', 'small'], ['Overthrown##a lineout throw too long', 'small'], ['Early', 'small'], ['Good Timing', 'small'], ['Wrong Way', 'small'], ['Too Early', 'small'], ['Too Late', 'small'], ['Broken Tackle', 'small'], ['Covered##the receiver was marked', 'small'], ['Not Fooled', 'small'], ['Missed', 'small'], ['Home First', 'small'], ['Beat the Runner', 'small'], ['The Ball Won', 'small'], ['The Runner Won', 'small'], ['Pushed Back', 'small'], ['Held', 'small']];
      match(); open(); hold(M(), 0); for (const [w, s] of W) { T.clarity.say(say(w), s, 0, s === '' ? say('Perfect') : null); hud(); await cap((w.split('##')[0] + (s ? '-' + s : '')).toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'banner'); }
      T.clarity.say(say('Try'), 'big', 0, null, false, 'Smudge'); await cap('try-named', 'banner');
    },
    'pitch-notes': async () => {                              // the notes drawn on the pitch: the canvas alone
      match(); for (const w of ['Loose Ball', 'Offload', 'Fend', 'Tripped', 'Stopped', 'Big Hit', 'Ankle Tap', 'Pressure On', 'Knock-On', 'Maul', 'Use It', 'Held Up', 'Side Step', 'Dummy', 'Not Fooled', 'Turnover', 'Intercepted', 'Picked Up', ...T.traits.TRAITS.map(t => t.name)]) { open(); const p = hold(M(), 0); M().tags = []; T.contact.tag(say(w), p.x, p.y); hud(); await cap(w.toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'hud'); }
      for (const w of ['Turnover', 'Intercepted', 'Picked Up', 'Offload']) { open(); const p = hold(M(), 0); M().tags = []; T.calls.possCall(p, say(w), false); hud(); await cap('call-' + w.toLowerCase().replace(/ /g, '-'), 'hud'); }
    },
    /* ---------- the matchday: the intro, the pause card's audio, the replays, the booth's captions ---------- */
    // The merge with main (6d20a8b, the Farnham review) took build 11's Matchday panel away: each fixture picks its own ground and weather
    // (dayChooseWeather, src/matchday.js), and Sound and Commentary are switches on the home, in Settings and on the pause card. So the scene
    // walks the intro in each weather (set on the day's own state, as the fixture would have it) and the pause card's two switches
    'matchday': async () => {
      // the intro, the scorebug hidden and Skip Intro over the pitch, for each way into a match (its line under the names: src/ui-broadcast.js)
      st().presentation = true; const intro = async (name, go, weather) => { go(); must('md-skip'); if (weather) T.matchday.state().weather = weather; H.frames(30); await cap('intro-' + name, 'md-skip', true); exit(); };
      for (const w of ['day', 'night', 'rain']) await intro(w, () => D.startMatch(nat('ENG'), nat('FRA'), false), w);
      await intro('championship', () => { champ(nat('ENG'), six('men').filter(t => t.id !== 'ENG'), 'W'); hub(); click('hub-play'); }); X.setChamp(null);
      await intro('cup', () => { K.set(K.cupNew('world', { user:nat('ENG') })); cupShow(); click('cup-play'); }); K.set(null);
      await intro('career', () => { const cr = mk(); answered(cr); C.open(); click('cr-play'); }); C.set(null);
      await intro('two', () => { D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); }); D.setTwo(false);
      D.startMatch(nat('ENG'), nat('FRA'), false); click('md-skip'); await cap('skipped', ['hud', 'controls']);
      D.pause(); click('pz-commentary'); await cap('pause-commentary-on', 'pz-audio'); click('pz-sound'); await cap('pause-sound-off', 'pz-audio'); click('pz-sound'); click('pz-commentary'); exit();
      D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); click('md-skip'); D.pause(); await cap('pause-two', 'pz-audio');
    },
    'replays': async () => {                                  // the break's highlights and a replay on the screen, as tools/try-replay.mjs films them
      const A = T.matchday, m = match();
      const score = (team, half) => { open(); m.half = half; const c = m.players.filter(p => p.team === team)[3], dir = team ? -1 : 1, fin = team ? 9.6 : 110.4; Object.assign(c, { y:team ? 5 : 34, vx:8*dir, vy:0, fx:dir, fy:0, down:0 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null }); m.poss = team;
        for (let i = 290; i >= 1; i--) { m.stepN++; c.x = m.ball.x = fin - 8*dir*i*T.STEP; A.tick(T.STEP); } c.x = m.ball.x = fin; T.arcade.scoreTry(c); };
      score(0, 1); Object.assign(m, { phase:'break', cut:null }); D.showBreak('half'); await cap('half-time', 'br-replay');
      click('br-replay'); H.frames(40); await cap('watching', 'md-replay-close', true); click('md-replay-close'); await cap('back', 'm-break');
      click('br-go'); score(1, 2); score(0, 2); Object.assign(m, { phase:'break', cut:null, over:true }); D.showBreak('full'); await cap('full-time', ['br-replay', 'br-reel-all']);
      click('br-reel-prev'); await cap('full-time-before', 'br-replay'); click('br-reel-all'); H.frames(40); await cap('watching-all', 'md-replay-close', true);
    },
    'booth': async () => {                                    // every line the commentators say, as its caption shows it where no voice reads it out (dayCaption, src/matchday.js)
      match(); open(); hold(M(), 0); hud(); const el = $('md-caption'), E = nat('ENG'), F = nat('FRA'), side = t => (T.lang ? T.lang.side(t) : t.name);
      const fill = l => (/\{1\} to \{2\}/.test(l) ? [side(E), '12', '7'] : /\{0\} to \{1\}/.test(l) ? ['12', '7'] : /apiece/.test(l) ? ['7'] : [side(E), side(F)]);
      let i = 0;
      for (const [line, analyst] of H.booth) { const said = say(line, ...fill(line)); el.textContent = analyst ? say('Analyst · {0}', said) : said; el.hidden = false; await cap('line-' + String(i++).padStart(3, '0'), 'md-caption'); }
      if (!H.booth.length) await cap('none', 'hud');            // a game from before the booth
    },
    'rotate': async () => { home(); await size(H.h, H.w); await cap('upright', 'rotate'); await size(H.w, H.h); },
  };
}

/* ---------- the walk ---------- */
const LETTERS = /\p{L}/u;
const SAVE = { settings:{ tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop', 'maul'], tips:[], coach:false, played:5, finished:9, myClubLegacy:false, drillSeen:['egg', 'circle', 'cones', 'tackle', 'kick', 'scrum', 'defend', 'pass', 'tag', 'back'] } };
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.ogg':'audio/ogg', '.wav':'audio/wav' };

function playwright() {
  const require = createRequire(import.meta.url);
  for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) {
    try { return from().chromium; } catch (e) { /* not here */ }
  }
  return null;
}
function serve(dir) {
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;                  // the week's results.json: 404 unless RESULTS_FILE (tools/results-serve.mjs)
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/trylinerugby\/?/, ''); if (!rel || rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(dir, rel);
    if (!file.startsWith(dir + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control':'max-age=3600' }); fs.createReadStream(file).pipe(res);
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* ---------- two dumps ---------- */
const runKey = r => JSON.stringify([r.sel, r.text, r.box, r.size, !!r.spoken]), labelKey = l => JSON.stringify([l.sel, l.attr, l.text]);
function compare(a, b) {
  let n = 0; const out = line => { if (++n <= 400) console.log(line); };
  const [A, B] = [a, b].map(f => JSON.parse(fs.readFileSync(f, 'utf8')).moments);
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (!A[k] || !B[k]) { out(`${k}: only in ${A[k] ? a : b}`); continue; }
    for (const [what, key] of [['runs', runKey], ['labels', labelKey], ['canvas', String]]) {
      const count = list => list.reduce((m, v) => m.set(key(v), (m.get(key(v)) || 0) + 1), new Map()), x = count(A[k][what]), y = count(B[k][what]);
      for (const [v, c] of x) if ((y.get(v) || 0) < c) out(`${k}: - ${what === 'canvas' ? 'canvas ' : what === 'labels' ? 'label ' : ''}${v}`);
      for (const [v, c] of y) if ((x.get(v) || 0) < c) out(`${k}: + ${what === 'canvas' ? 'canvas ' : what === 'labels' ? 'label ' : ''}${v}`);
    }
    if (!n && JSON.stringify(A[k].runs) !== JSON.stringify(B[k].runs)) out(`${k}: the same words in another order`);
  }
  if (n > 400) console.log(`and ${n - 400} more`);
  console.log(n ? `${n} differences between ${a} and ${b}` : `The same: ${Object.keys(A).length} moments, every word, place, size, label and canvas string`);
  return n ? 1 : 0;
}

/* ---------- what is wrong ---------- */
const KINDS = { cut:'cut', spill:'spills', over:'overlaps', off:'off the screen', scroll:'now scrolls', small:'too small', gone:'gone' };
/* A moment's faults that English's same moment does not have: matched by kind and element, and by how far (English is cut there too, but by much
   less, is still a fault; a list that scrolls in English may scroll further). The canvas has no elements, so there it is the number of them that counts. */
function newFaults(mine, en) {
  const out = [], had = new Map(); for (const f of en.faults) { const k = f.kind + ' ' + f.sel; had.set(k, Math.max(had.get(k) || 0, f.by)); }
  const left = {}; for (const f of en.faults) if (f.sel === 'canvas') left[f.kind] = (left[f.kind] || 0) + 1;
  for (const f of mine.faults) { if (f.sel === 'canvas') { if (left[f.kind] > 0) { left[f.kind]--; continue; } out.push(f); continue; } const k = f.kind + ' ' + f.sel; if (!had.has(k) || (f.kind !== 'scroll' && f.by > had.get(k) + 12)) out.push(f); }
  // unlike: what a moment says it may lack, where its own language's union is meant to show another thing than England's (the scene says why)
  const here = new Set([...mine.here, ...(mine.unlike || [])]), named = s => /^#[\w-]+$/.test(s); for (const sel of en.here) if (named(sel) && !here.has(sel)) out.push({ kind:'gone', sel, text:'', by:0 });
  return out;
}
/* The words with no brackets round them. What is never translated is taken out first: the sides' names and codes, the names the scenes typed, the
   wordmark, a kit's code, a version, a single letter, an ordinary number with its unit. */
function bare(text, allow, open = 0) {
  let s = '⟦'.repeat(open) + text, was; s += '⟧'.repeat(Math.max(0, s.split('⟦').length - s.split('⟧').length)); do { was = s; s = s.replace(/⟦[^⟦⟧]*⟧/g, ' '); } while (s !== was);
  s = s.replace(/[⟦⟧]/g, ' '); if (!LETTERS.test(s)) return '';
  for (const re of allow) s = s.replace(re, ' ');
  return /\p{L}{2}/u.test(s) || /[\u3040-\u30ff\u4e00-\u9fff]/.test(s) ? s.replace(/\s+/g, ' ').trim() : '';
}
/* Translated twice: a pair of brackets with nothing in it but another pair. */
function twice(text) {
  const up = []; let found = false, last = null;
  for (let i = 0; i < text.length; i++) { if (text[i] === '⟦') up.push(i); else if (text[i] === '⟧' && up.length) { const a = up.pop(); if (last && last[0] === a + 1 && last[1] === i - 1) found = true; last = [a, i]; } }
  return found;
}
/* Read from the game as it runs: every side but the nations (clubs, Legends, the ones made here), its code, its league's own name, and these. */
const ALLOW = ['Try Line', 'TryLine', 'Alfie', 'Sam', 'Alexandra', 'Smith', 'Smudge', 'Fuck', 'https://', 'javascript:x', 'farn', 'farnham', 'lon', 'sco', 'regional', 'eng', 'zzz', 'Sevenoaks', 'Farnborough', 'Camberley', 'Bracknell RFC', 'Bracknell', 'Reading Abbey', 'Marlow', 'United Services, Portsmouth', 'Old Alleynians', 'SVQ', 'FBQ', 'CMQ', 'BKQ', 'RDQ', 'BRK', 'MYT'];
const WORDMARK = /(h1\.word>span\.(try|line)|\.mark\b)/;       // Try and Line in the wordmark alone: a Try banner is a word like any other
const pageNames = () => {
  const X = window.__tryline.teams, K = window.__tryline.cups, out = new Set(); const add = t => { for (const k of ['name', 'id', 'full', 'short', 'league']) if (t && typeof t[k] === 'string' && !(k !== 'id' && X.isNation(t))) out.add(t[k]); if (t && !X.isNation(t)) { out.add(X.listName(t)); for (const w of ['men', 'women', 'minis']) { const c = X.catTeam ? X.catTeam(t, w) : null; if (c && c.name) out.add(c.name); } } };
  for (const t of X.ALL_TEAMS) add(t); for (const t of X.NATIONAL.flat()) add(t); for (const t of window.__tryline.locker.LEGENDS || []) add(t);
  for (const c of window.__tryline.store.FAN_CLUBS || []) out.add(c.name);
  for (const pool of Object.values((window.__tryline.coach && window.__tryline.coach.POOLS) || {})) for (const n of pool) out.add(n);   // Head Coach's made-up surnames (src/coach-names.js): a name in every language, as a side's is
  for (const n of (window.__tryline.club && window.__tryline.club.BOARDS) || []) out.add(n);   // the ad boards' invented names (Club 4): names, never translated
  for (const w of ['men', 'women']) { const t = K.cupTourSide(w); if (t) out.add(t.id); }
  return [...out].filter(n => n && n.length > 1);
};

/* The commentators' lines, as the game marks them for translation (K_): the voice pack's (not the players' own calls, which are only heard),
   the recorded booth's (its second voice the analyst's), and the matchday's own sentences and the analyst's replies (src/matchday.js).
   [English, by the analyst]. None in a game from before build 11. */
function boothLines(dir) {
  const read = f => { try { return fs.readFileSync(path.join(dir, 'src', f), 'utf8'); } catch (e) { return ''; } };
  const marked = s => [...s.matchAll(/K_\((["'])((?:\\.|(?!\1).)*)\1\)/g)].map(m => m[2]);
  const pack = marked(read('voice-pack.js')).filter(l => !['Here!', 'I’m on!', 'I’m open!'].includes(l)).map(l => [l, false]);
  const B = read('booth-audio.js'), lines = (/const BOOTH_LINES = (\{.*?\});/.exec(B) || [])[1], booth = [];
  if (lines) for (const v of Object.values(JSON.parse(lines.replace(/K_\(("(?:\\.|[^"])*")\)/g, '$1')))) { if (v.n) booth.push([v.n, false]); if (v.p) booth.push([v.p, true]); }
  const md = read('matchday.js'), a = md.indexOf('function dayLine('), b = md.indexOf('function dayAnalysis('), c = md.indexOf('function dayReplyRoom(');
  const own = a < 0 || b < 0 || c < 0 ? [] : [...marked(md.slice(a, b)).map(l => [l, false]), ...marked(md.slice(b, c)).map(l => [l, true])];
  return [...pack, ...booth, ...own].filter((l, i, A) => A.findIndex(o => o[0] === l[0] && o[1] === l[1]) === i);   // a line in both the pack and the booth, once
}

/* --fit: the main buttons a page may have under its edge, and where. */
const FIT_OK = [
  ['bd-save', /./],                                          // Create Team is one long page, Save at its foot
  ['cw-go', / club\/own/],                                   // and so is Create Your Own Club
  ['j-go', / two-join\//],                                   // the join screen has no way in since 2026-11-09, kept with the mode
  ['im-go', /^568x320 import\//],                            // Add Your Team's twenty-four colours, 44px each, on the narrowest phone
];
async function main() {
  if (flag('compare')) { const i = argv.indexOf('--compare'); process.exit(compare(argv[i + 1], argv[i + 2])); }
  const only = list(value('only', '')), names = Object.keys(pageScenes());
  const wanted = names.filter(n => !only.length || only.some(o => n.startsWith(o.split('/')[0])));
  if (flag('list')) { console.log(wanted.join('\n')); console.log(`${wanted.length} scenes`); return 0; }
  if (!wanted.length) { console.log(`No scene called ${only.join(', ')} (--list names them)`); return 1; }
  const dir = path.resolve(value('game', fileURLToPath(new URL('../', import.meta.url))));
  if (!fs.existsSync(path.join(dir, 'index.html'))) { console.log(`No game in ${dir}`); return 1; }
  const sizes = list(value('size', '844x390,667x375,956x440')).map(s => s.split('x').map(Number));
  const chrome = playwright();
  if (!chrome) { console.log('Language screens: skipped, Playwright is not installed (npm i -g playwright && npx playwright install chromium). 0 checks passed'); return 0; }
  let browser;
  try { browser = await chrome.launch({ args:['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--font-render-hinting=none', '--disable-lcd-text'] }); } catch (e) { console.log('Language screens: skipped, Chromium would not start (' + e.message.split('\n')[0] + '). 0 checks passed'); return 0; }
  const began = Date.now(), server = await serve(dir), base = `http://127.0.0.1:${server.address().port}/trylinerugby/index.html`;
  const shots = value('shots', '') && path.resolve(value('shots', '')), results = JSON.parse(fs.readFileSync(new URL('./fixtures/results-game/results.json', import.meta.url), 'utf8'));
  const code = `${pageMeasure}\n${pageHelpers}\n${pageScenes}`, taken = {}, fails = [], booth = boothLines(dir);
  const pages = Math.max(1, +value('jobs', Math.min(6, Math.max(2, Math.floor(os.cpus().length/2)))));

  /* One scene, one size, one language, in a page of its own. */
  async function one(ctx, scene, [w, h], lang) {
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.dismiss().catch(() => {}));
    const where = `${w}x${h} ${lang} ${scene}`;
    try {
      const folder = shots && path.join(shots, `${w}x${h}`, lang); if (shots) fs.mkdirSync(folder, { recursive:true });
      await page.exposeFunction('__shot', name => page.screenshot({ path:path.join(folder, `${scene}--${name}.png`), scale:'css' }).then(() => true));
      await page.exposeFunction('__size', (ww, hh) => page.setViewportSize({ width:ww, height:hh }));
      await page.addInitScript(pageSetup, { save:{ ...SAVE, settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } }, seed:20261108 });
      await page.goto(base, { waitUntil:'load' });
      const moments = only.filter(o => o.includes('/') && scene.startsWith(o.split('/')[0])).map(o => o.split('/')[1]), whole = !moments.length || only.some(o => !o.includes('/') && scene.startsWith(o));
      const out = await Promise.race([page.evaluate(async ({ code, scene, lang, env, moments }) => {
        (0, eval)(code); await window.__turn.ready(); const T = window.__tryline; if (!T) return { error:'the game did not start' };
        if (T.lang) { if (T.lang.get() !== lang) T.lang.set(lang); if (T.lang.get() !== lang) return { error:`the game would not speak ${lang}` }; } else if (lang !== 'en') return { error:'this game has no languages' };
        if (moments.length) env.only = n => moments.some(m => n.startsWith(m));
        // Build 11 opens every match with the matchday intro, which hides the scorebug for its first seconds (src/matchday.js): a scene
        // starts its match at kick-off, as the game's own tools do (presentation off), and the 'matchday' scene walks the intro itself
        T.debug.settings().presentation = false;
        const H = pageHelpers(T, env); H.booth = env.booth; T.debug.setDev('touch'); T.debug.goHome(); window.__turn.tick(); window.__turn.seed(99); window.__turn.said.length = window.__turn.said.cover = 0; let error = '';
        try { await pageScenes(T, H)[scene](); } catch (e) { error = e && e.message ? e.message + ' ' + String(e.stack || '').split('\n').filter(l => /eval|<anonymous>/.test(l)).slice(0, 3).map(l => (/:(\d+):\d+\)?$/.exec(l) || [])[1]).join(',') : String(e); }
        return { error, taken:H.taken };
      }, { code, scene, lang, env:{ shots:!!shots, results, booth, fit:flag('fit') }, moments:whole ? [] : moments }), new Promise((_, no) => setTimeout(() => no(Error('it took over four minutes')), 240000))]);
      for (const m of out.taken || []) taken[`${w}x${h} ${lang} ${scene}/${m.name}`] = m;
      if (out.error) fails.push(`${where}, after ${(out.taken || []).length ? out.taken[out.taken.length - 1].name : 'no moment'}: ${out.error}`); else if (!(out.taken || []).length && whole) fails.push(`${where}: it took no moment`);
      for (const e of errors) fails.push(`${where}: an error in the page: ${e}`);
    } catch (e) { fails.push(`${where}: ${e.message.split('\n')[0]}`); } finally { await page.close().catch(() => {}); }
  }
  async function walk(lang, size) {
    const queue = wanted.slice().sort((a, b) => /^bot|^watch|^game/.test(b) - /^bot|^watch|^game/.test(a));   // the long ones first
    await Promise.all(Array.from({ length:Math.min(pages, queue.length) }, async () => {
      const ctx = await browser.newContext({ viewport:{ width:size[0], height:size[1] }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block', locale:'en-GB', timezoneId:'Europe/London', permissions:[] });
      for (let s = queue.shift(); s; s = queue.shift()) await one(ctx, s, size, lang);
      await ctx.close();
    }));
  }

  let langs = list(value('lang', flag('fit') ? 'en' : 'all')), allow = [], bad = 0;
  try {
    const probe = await browser.newPage(); await probe.addInitScript(pageSetup, { save:SAVE, seed:1 }); await probe.goto(base, { waitUntil:'load' });
    const has = await probe.evaluate(async () => { await window.__turn.ready(); const L = window.__tryline && window.__tryline.lang; return L ? L.LANGS.map(l => l[0]) : null; });
    allow = [...new Set([...ALLOW, ...await probe.evaluate(pageNames)])]; await probe.close();
    if (langs.includes('all')) langs = has || ['en'];
    if (!has && langs.some(l => l !== 'en')) { console.log(`The game in ${dir} has no languages (no __tryline.lang): English only`); langs = ['en']; }
    langs = ['en', ...langs.filter(l => l !== 'en')];
    for (const size of sizes) for (const lang of langs) { const t = Date.now(); await walk(lang, size); console.log(`${size.join('x')} ${lang}: ${Object.keys(taken).filter(k => k.startsWith(`${size.join('x')} ${lang} `)).length} moments in ${wanted.length} scenes, ${Math.round((Date.now() - t)/1000)}s`); }
  } finally { await browser.close(); server.close(); }

  if (flag('fit')) {
    const low = {}; for (const [key, m] of Object.entries(taken)) for (const [id, by] of m.low || []) { const [size, , ...at] = key.split(' '); if (!FIT_OK.some(([b, where]) => b === id && where.test(`${size} ${at.join(' ')}`))) (low[`${size} ${id}`] ||= []).push([by, at.join(' ')]); }
    const hid = {}; for (const [key, m] of Object.entries(taken)) for (const [id, by] of m.covered || []) { const [size, , ...at] = key.split(' '); (hid[`${size} ${id} under ${by}`] ||= []).push(at.join(' ')); }
    for (const [k, L] of Object.entries(hid)) console.log(`FAIL ${k}, so a tap on it presses that, at ${L[0]}${L.length > 1 ? `, and ${L.length - 1} more` : ''}`);
    for (const f of fails) console.log('FAIL ' + f); for (const [k, L] of Object.entries(low)) { L.sort((a, b) => b[0] - a[0]); console.log(`FAIL ${k}: ${L[0][0]}px under the edge at ${L[0][1]}${L.length > 1 ? `, and ${L.length - 1} more` : ''}`); }
    const n = fails.length + Object.keys(low).length + Object.keys(hid).length; console.log(`${wanted.length} scenes, ${Object.keys(taken).length} moments at ${sizes.map(q => q.join('x')).join(', ')}: ${n ? n + ' main buttons under the edge, buttons covered or scenes not staged' : 'every main button on the screen as its page opens, no button covered'}, ${Math.round((Date.now() - began)/1000)}s`);
    return n ? 1 : 0;
  }
  // the faults, each told once: the first place it shows, and how many more
  const told = new Map(), tell = (key, line, at) => { const t = told.get(key); if (t) t.at.push(at); else told.set(key, { line, at:[at] }); };
  // a name as it is written or in capitals; a code in capitals only, so Not or All in a line is never taken for one
  const words = [...new Set(allow.flatMap(n => [n, n.toUpperCase()]))].sort((a, b) => b.length - a.length).map(n => new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu'));
  for (const [key, m] of Object.entries(taken)) {
    const [size, lang, at] = [key.split(' ')[0], key.split(' ')[1], key.split(' ').slice(2).join(' ')]; if (lang === 'en') continue;
    const en = taken[`${size} en ${at}`];
    if (lang === 'xx') {
      const nest = (sel, text) => { if (twice(text)) tell(`twice ${sel} ${text}`, `translated twice: ${sel}  "${text}"`, `${size} ${at}`); else if (/⟦[^⟧]*⟦/.test(text)) tell(`nest ${text}`, `within: ${sel}  "${text}"`, `${size} ${at}`); };
      for (const r of m.runs) { nest(r.sel, r.text); if (WORDMARK.test(r.sel) || /^#lang-(now|list)\b/.test(r.sel)) continue;   // the languages by their own names
        const b = bare(r.text, words, r.open); if (b) tell(`xx ${r.sel} ${r.text}`, `not translated: ${r.sel}  "${r.text}"${b === r.text ? '' : `  (${b})`}`, `${size} ${at}`); }
      for (const l of m.labels) { nest(`${l.sel} ${l.attr}`, l.text); const b = bare(l.text, words); if (b) tell(`xx ${l.sel} ${l.attr} ${l.text}`, `not translated: ${l.sel} ${l.attr}  "${l.text}"`, `${size} ${at}`); }
      for (const c of m.canvas) { nest('canvas', c); const b = bare(c, words); if (b) tell(`xx canvas ${c}`, `not translated: canvas  "${c}"`, `${size} ${at}`); }
      continue;
    }
    if (!en) continue;
    for (const f of newFaults(m, en)) tell(`${size} ${lang} ${f.kind} ${f.sel} ${f.text}`, `${lang} ${size} ${KINDS[f.kind]}: ${f.sel}${f.text ? `  "${f.text}"` : ''}${f.by ? `  by ${f.by}px` : ''}`, at);
  }
  for (const f of fails) console.log('FAIL ' + f);
  const nested = [...told.values()].filter(t => t.line.startsWith('within: ')), real = [...told.values()].filter(t => !t.line.startsWith('within: '));
  for (const t of real) console.log(`${t.line}\n    ${flag('all') ? [...new Set(t.at)].join('\n    ') : t.at[0] + (t.at.length > 1 ? `, and ${t.at.length - 1} more` : '')}`);
  // a translated word filled into a translated line (a country in "{0} win"): right as a rule, so it is counted, listed with --all, and is no fault
  if (nested.length) { console.log(`A translated word inside a translated line: ${nested.length}${flag('all') ? '' : ' (--all lists them)'}`); if (flag('all')) for (const t of nested) console.log(`  ${t.line.slice(8)}  ${t.at[0]}`); }
  bad = fails.length + real.length;
  if (value('dump', '')) { const sorted = Object.fromEntries(Object.keys(taken).sort().map(k => [k, { runs:taken[k].runs, labels:taken[k].labels, canvas:taken[k].canvas, faults:taken[k].faults }])); fs.mkdirSync(path.dirname(path.resolve(value('dump'))), { recursive:true }); fs.writeFileSync(path.resolve(value('dump')), JSON.stringify({ moments:sorted }, null, 1)); }
  console.log(`${wanted.length} scenes, ${Object.keys(taken).length} moments, ${sizes.length} sizes, ${langs.join(' ')}: ${fails.length} failed to stage, ${real.length} faults, ${Math.round((Date.now() - began)/1000)}s`);
  return bad ? 1 : 0;
}
process.exit(await main());
