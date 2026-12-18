#!/usr/bin/env node
// A private, single-page browser build. Run tools/build.mjs first, then
//   node tools/preview-matchday.mjs /path/outside/the/checkout/TryLine-Matchday.html
// Keep all preview-only adaptations here. No writes to the web or app bundles.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { assertBundleCurrent, shellAssets } from './build.mjs';
import { standalone } from '../../app/scripts/standalone.mjs';
import { wwwFiles, localRefs } from '../../app/scripts/copy-www.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file));
const text = file => read(file).toString('utf8');
const mime = {
  '.woff2':'font/woff2', '.json':'application/json', '.webp':'image/webp', '.png':'image/png',
  '.svg':'image/svg+xml', '.m4a':'audio/mp4', '.mp3':'audio/mpeg', '.wav':'audio/wav',
};
function data(file) {
  const type = mime[path.extname(file)];
  assert(type && shellAssets.includes(file), 'Missing or unknown shipping asset: ' + file);
  return 'data:' + type + ';base64,' + read(file).toString('base64');
}

// The game fetches only its atlas description and recordings. Resolve those
// from bytes here, including on file://, opaque and offline origins. Shadow
// fetch only inside the game, without altering APIs outside the closure.
function previewFiles(files, base) {
  const table = new Map();
  for (const [key, value] of Object.entries(files)) {
    table.set(key, value);
    table.set('./' + key, value);
    try { table.set(new URL(key, base).href, value); } catch {} // data: or about:srcdoc
  }
  const uri = input => {
    const key = String(input?.url ?? input).split(/[?#]/, 1)[0];
    const item = table.get(key);
    if (!item) throw Error('No such preview file');
    return item;
  };
  async function fetch(input, options) {
    if ((options?.method ?? input?.method ?? 'GET') !== 'GET') throw Error('Offline preview');
    const item = uri(input), split = item.indexOf(',');
    const binary = atob(item.slice(split + 1)), bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Response(bytes, { headers: { 'Content-Type': item.slice(5, item.indexOf(';')) } });
  }
  return { uri, fetch };
}

function gameSource() {
  let js = standalone(); // generated abilities, generic league names, no live feeds, shipping store checks
  function change(pattern, replacement) {
    assert(pattern.test(js), 'Source layout changed: ' + pattern);
    js = js.replace(pattern, () => replacement);
  }
  change(/im\.src = base \+ name;/, 'im.src = uri(base + name);');
  change(/const STORE = 'tryline\.v1';/, "const STORE = 'tryline.matchday.v1';");
  change(/const KIDS_GATE_KEY = 'tryline\.gate';/, "const KIDS_GATE_KEY = 'tryline.matchday.gate';");
  change(/const RESULTS_KEPT = 'tryline\.results';/, "const RESULTS_KEPT = 'tryline.matchday.results';");
  change(/const importShown = [^\n]+/, 'const importShown = () => false;');
  change(/function storeOpenUrl\(url\) \{[^]*?\n\}/, 'function storeOpenUrl() { return false; }');
  change(/\n  offlineStart\(\);/, '');
  // A preview embedded in a WebView must not reach an enclosing app's bridges or hot saves.
  js = js.replaceAll('window.Capacitor', 'undefined').replaceAll('window.claude', 'undefined');
  assert(!/\bwindow\.(?:open|fetch|Capacitor|claude)\b/.test(js));
  return js;
}

function css(file) {
  assert(shellAssets.includes(file), 'Stylesheet outside the shell');
  const source = text(file);
  assert(!/@import\b|<\/style/i.test(source), 'Unexpected stylesheet dependency');
  return source.replace(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/g, (original, a, b, c) => {
    const ref = a || b || c;
    if (/^(data:|#)/i.test(ref)) return original;
    return 'url("' + data(path.posix.join(path.posix.dirname(file), ref)) + '")';
  });
}

async function build() {
  assertBundleCurrent();
  const files = wwwFiles();
  for (const ref of localRefs()) assert(files.includes(ref), 'Unknown game dependency: ' + ref);
  const assets = Object.fromEntries(shellAssets.filter(f => f.startsWith('assets/')).map(f => [f, data(f)]));
  // Verify the resolver, not just the byte map, before writing a playable file.
  const base = 'file:///preview%20test/match.html', archive = previewFiles(assets, base);
  for (const key of Object.keys(assets)) {
    const response = await archive.fetch(new URL(key, base));
    assert(Buffer.from(await response.arrayBuffer()).equals(read(key)), key + ' differs');
  }
  const atlas = await (await archive.fetch('assets/players/players.json')).json();
  for (const page of atlas.pages) assert(archive.uri('assets/players/' + page).startsWith('data:image/'));
  await assert.rejects(archive.fetch('https://invalid.example/assets/players/players.json'));
  const script = [
    'window.TRYLINE_PREVIEW = true;',
    '(() => {',
    'const { fetch, uri } = (' + previewFiles.toString() + ')(' + JSON.stringify(assets) + ', document.baseURI);',
    gameSource(),
    '})();',
  ].join('\n').replace(/\r\n?/g, '\n').replace(/<(?=\/?script\b|!--)/gi, '\\x3c');
  new vm.Script(script, { filename: 'matchday-preview.js' });
  const hash = createHash('sha256').update(script).digest('base64');
  const csp = "default-src 'none'; script-src 'sha256-" + hash + "'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  const licences = files.filter(f => /\.txt$/.test(f)).map(text).join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const page = text('index.html')
    .replace('<meta charset="utf-8">', tag => tag + '\n<meta http-equiv="Content-Security-Policy" content="' + csp + '">')
    .replace('<title>Try Line Rugby</title>', '<title>TryLine Rugby · Matchday</title>')
    .replace('<link rel="manifest" href="manifest.webmanifest">', () => '<link rel="icon" href="' + data('icons/icon.svg') + '">')
    .replace('href="icons/apple-touch-icon.png"', () => 'href="' + data('icons/apple-touch-icon.png') + '"')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => '<style>' + css(file) + '</style>')
    .replace('<script src="game.js"></script>', () => '<template id="font-licences"><pre>' + licences + '</pre></template>\n<script>' + script + '</script>');
  assert(page.includes('http-equiv="Content-Security-Policy"') && page.includes('<script>' + script + '</script>'));
  assert(!/<(?:link|script|img|audio)\b[^>]*\b(?:src|href)="(?!data:)/i.test(page.split('<script>')[0]), 'External page resource');
  return page;
}

const [dest, ...extra] = process.argv.slice(2);
if (!dest || extra.length || !/\.html$/i.test(dest)) throw Error('Usage: node tools/preview-matchday.mjs <new-file.html>');
const output = path.join(fs.realpathSync(path.dirname(dest)), path.basename(dest));
const repo = fs.realpathSync(path.resolve(root, '..'));
assert(!output.startsWith(repo + path.sep), 'Choose a preview location outside the checkout');
const page = await build();
fs.writeFileSync(output, page, { flag:'wx', mode:0o600 });
console.log('Preview saved to ' + output + ' (' + Buffer.byteLength(page) + ' bytes).');
