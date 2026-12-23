// Head Coach's names (src/coach-names.js, hcNameOk and hcNameDraw in src/coach-squad.js): the iPhone build's rules for made-up men (the
// owner, 2026-12-16 and 2026-12-20): surnames only, from seeded pools, each passing the game's name check (nameOk, src/names.js), never a
// current or recent international's surname (the deny-list, every nation's men and women), never translated, renamable.
// It checks the lists as written (each pool name: letters only, 12 at most, kept as it is by the save's cleaner, nameOk and hcNameOk, on no
// deny-list as a whole or by any word, not a side's name, not twice in its pool; the deny-list in its key form, every nation's own); the
// check itself (every listed surname refused as typed, in capitals, accented and inside a double-barrelled name); then every name the game
// draws: every nation, Men and Women, over SEEDS seeds of a new pool, ten years of Under-20s and academy intakes on a dozen jobs, and a nation
// drawing 32 at once (a full pool and a full Under-20s), each a name that passes, from its nation's own pools and mostly its first; the names the same in every language; and a rename
// (Name Your Squad's rules, saved and read back, refused names kept off). Headless, a few seconds. Exits 1 on any failure.
// node tools/coach-names.mjs        (SEEDS=200 unless set; VERBOSE=1 lists every check)
process.env.SEED ??= '11';
const { T } = await import('./harness.mjs');
const H = T.coach, X = T.teams, N = T.names, L = T.lang;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
{ let now = Date.UTC(2026, 11, 20); Date.now = () => (now += 997); }
const SEEDS = Math.max(1, +(process.env.SEEDS || 200));
const deny = H.deny(), key = H.nameKey;
const onDeny = n => deny.has(key(n)) || key(n).split(/[ -]/).some(w => deny.has(w));
const NATIONS = ['men', 'women'].flatMap(cat => H.nations(cat).map(nat => ({ cat, nat })));
const sides = new Set(X.NATIONAL.flat().concat(X.CLUBS).flatMap(t => [t.name, t.short, t.id]).filter(Boolean).map(s => key(s)));
const LISTED = N.LIST.exact.split(' ').map(N.ROT);   // the words nameOk turns away as themselves (src/names.js keeps them ROT13)
const title = w => w.replace(/(^|[ '-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// 1. the pools as written
{
  const bad = [];
  for (const [k, pool] of Object.entries(H.POOLS)) {
    ok(pool.length >= 30, `pool ${k}: ${pool.length} names, enough for a pool of ${H.HC.max} and ten years of academy players`);
    // (Stage 6a) a job holds a full pool and a full Under-20s at once, 32 names; a nation drawing from this pool alone (Fiji, Tonga, Samoa)
    // needs that many and some to spare, or its last names come from another nation's pools
    const alone = Object.entries(H.FROM).filter(([, from]) => from.length === 1 && from[0][0] === k).map(([id]) => id);
    if (alone.length) ok(pool.length >= H.HC.max + H.HC.u20.max + 4, `pool ${k}: ${pool.length} names, the only pool of ${alone.join(', ')}: a full pool and Under-20s (${H.HC.max + H.HC.u20.max}) and four to spare`);
    ok(new Set(pool.map(key)).size === pool.length, `pool ${k}: no name twice`);
    for (const n of pool) {
      const why = [];
      if (!/^\p{L}[\p{L}' -]*\p{L}$/u.test(n)) why.push('not letters');
      if ([...n].length > 12) why.push('over 12 letters');
      if (N.text(n, 12) !== n) why.push('changed by the save\'s cleaner');
      if (!N.ok(n)) why.push('refused by nameOk');
      if (!H.nameOk(n)) why.push('refused by hcNameOk');
      if (onDeny(n)) why.push('on the deny-list');
      if (sides.has(key(n))) why.push('a side\'s name');
      if (why.length) bad.push(`${k} ${n} (${why.join(', ')})`);
    }
  }
  ok(!bad.length, `every pool name: letters only, 12 at most, kept by the save, passes nameOk and hcNameOk, on no deny-list, no side's name${bad.length ? ': ' + bad.join('; ') : ''}`);
  for (const { nat } of NATIONS) {
    const from = H.FROM[nat.id];
    ok(Array.isArray(from) && from.length && from.every(([k, w]) => H.POOLS[k] && w > 0), `${nat.id}: its mix of pools exists`);
  }
  ok(Object.keys(H.FROM).every(id => NATIONS.some(x => x.nat.id === id)), 'every mix is a nation\'s that has a job');
}

// 2. the deny-list as written
{
  const words = Object.entries(H.DENY).flatMap(([id, s]) => s.split(/\s+/).filter(Boolean).map(w => [id, w]));
  const odd = words.filter(([, w]) => !/^[a-z][a-z'_-]*[a-z]$/.test(w)).map(([id, w]) => id + ' ' + w);
  ok(!odd.length, `the deny-list is written as keys (lower case, no accents, _ for a space)${odd.length ? ': ' + odd.join(', ') : ''}`);
  for (const { nat } of NATIONS) ok((H.DENY[nat.id] || '').split(/\s+/).filter(Boolean).length >= 15, `${nat.id}: its own list of internationals`);
  ok(deny.size >= 600, `the deny-list: ${deny.size} surnames`);
  const bad = [];
  for (const [, w] of words) {
    const n = title(w.replace(/_/g, ' '));
    for (const v of [n, n.toUpperCase(), w.replace(/_/g, ' '), 'Ashdown-' + n, n + '-Ashdown']) if (H.nameOk(v)) bad.push(v);
  }
  ok(!bad.length, `every listed surname refused as typed, in capitals, in lower case and double-barrelled${bad.length ? ': ' + bad.slice(0, 20).join(', ') : ''}`);
  ok(!H.nameOk('Médard') && !H.nameOk('MÉDARD') && !H.nameOk("O'Mahony") && !H.nameOk('Van Der Merwe'), 'accents, apostrophes and spaces read as the list has them');
  ok(H.nameOk('Ashdown') && !H.nameOk('') && LISTED.length > 20 && LISTED.every(w => !H.nameOk(title(w))), 'hcNameOk is nameOk too: a plain surname passes, nothing and every word nameOk turns away are refused');
  const spons = H.SPONSOR.split(/\s+/).filter(Boolean), pooled = new Set(Object.values(H.POOLS).flat().map(key));
  ok(spons.includes('kubota') && spons.includes('shimizu') && spons.every(w => !H.nameOk(title(w)) && !pooled.has(w)), `the companies behind professional clubs (${spons.join(', ')}): never drawn, in no pool`);
  const found = ['morse', 'wessels', 'nkosi', 'halafihi', "fa'amausili", 'holloway', 'hohaia', 'pomare', 'waaka', 'dunbar', 'fujita', 'noguchi', 'dreyer', "vaa'i"];   // the review, 2026-12-20
  ok(found.every(w => deny.has(w) && !pooled.has(w) && !H.nameOk(title(w))), 'the internationals the review found in the pools: on the deny-list, out of the pools, refused');
}

// 3. every name the game draws
{
  let men = 0, academy = 0;
  const bad = new Set(), notOwn = new Set(), byPool = {};
  const check = (nat, m, where) => {
    const pools = H.FROM[nat.id].map(([k]) => k), at = pools.find(k => H.POOLS[k].includes(m.s));
    if (!H.nameOk(m.s) || !N.ok(m.s) || onDeny(m.s) || N.text(m.s, 12) !== m.s) bad.add(`${where}: ${m.s}`);
    if (!at) notOwn.add(`${nat.id} ${m.s}`);
    else { const c = byPool[nat.id] ||= {}; c[at] = (c[at] || 0) + 1; }
  };
  for (const { cat, nat } of NATIONS) for (let seed = 1; seed <= SEEDS; seed++) {
    const p = H.poolNew(nat, seed * 7919 + 13);
    if (new Set(p.men.map(m => key(m.s))).size !== p.men.length) bad.add(`${cat} ${nat.id} seed ${seed}: a name twice`);
    for (const m of p.men) { check(nat, m, `${cat} ${nat.id} seed ${seed}`); men++; }
  }
  ok(men === NATIONS.length * SEEDS * H.HC.pool, `${men} men drawn: every nation, Men and Women, ${SEEDS} seeds`);
  const jobs = NATIONS.filter((x, i) => i % 2 === 0).slice(0, 12);
  for (const [j, { cat, nat }] of jobs.entries()) {
    const hc = H.create({ nat:nat.id, cat, seed:j + 1 });
    for (let y = 0; y < 10; y++) {
      H.yearEnd(hc);
      // (Stage 6a) the Under-20s' intake at the close season, the academy at Start Year where the pool is short; the pool and the list
      // together never a name twice
      for (const id of hc.report.fresh) { check(nat, H.youthMan(hc, id), `${cat} ${nat.id} year ${hc.year}'s Under-20s`); academy++; }
      H.youthAuto(hc); const on = H.youthOn(hc);
      for (const m of on.academy) { check(nat, m, `${cat} ${nat.id} year ${hc.year}'s academy`); academy++; }
      const all = hc.pool.concat(hc.youth);
      if (new Set(all.map(m => key(m.s))).size !== all.length) bad.add(`${cat} ${nat.id} year ${hc.year}: a name twice in the pool and the Under-20s`);
      hc.year++;
    }
  }
  ok(academy >= jobs.length * 10 * 2, `${academy} new players (the Under-20s' intakes and the academy) over ten years on ${jobs.length} jobs`);
  for (const { nat } of NATIONS) {
    const R = H.rng(nat.id.charCodeAt(0) * 31 + 7), used = new Set(), got = [];
    // 32 at once: the most a job holds, a full pool (HC.max, 24) and a full Under-20s (8, Stage 6a)
    const most = H.HC.max + H.HC.u20.max;
    for (let i = 0; i < most; i++) got.push(H.nameDraw(R, nat.id, used));
    if (got.includes('Player') || new Set(got.map(key)).size !== most) bad.add(`${nat.id}: ${most} at once, each a name of its own`);
    for (const s of got) check(nat, { s }, `${nat.id} ${most} at once`);
  }
  ok(!bad.size, `every name drawn passes nameOk and hcNameOk, is on no deny-list, is kept by the save and is never twice in a pool${bad.size ? ': ' + [...bad].slice(0, 20).join('; ') : ''}`);
  ok(!notOwn.size, `every name drawn is from its nation's own pools${notOwn.size ? ': ' + [...notOwn].slice(0, 20).join(', ') : ''}`);
  const off = [];                                   // each pool's share of a nation's men near its weight in the mix (the draw by weight, src/coach-squad.js)
  for (const { cat, nat } of NATIONS) {
    const c = byPool[nat.id] || {}, all = Object.values(c).reduce((a, b) => a + b, 0), from = H.FROM[nat.id], total = from.reduce((a, [, w]) => a + w, 0);
    for (const [k, w] of from) if (Math.abs((c[k] || 0)/all - w/total) > 0.05) off.push(`${cat} ${nat.id} ${k}: ${Math.round(100*(c[k] || 0)/all)}% for ${Math.round(100*w/total)}%`);
  }
  ok(!off.length, `every nation's men drawn from its pools by their weights, within 5 points${off.length ? ': ' + off.join(', ') : ''}`);
  const a = H.poolNew(NATIONS[0].nat, 77).men.map(m => m.s).join(), b = H.poolNew(NATIONS[0].nat, 77).men.map(m => m.s).join();
  ok(a === b && a !== H.poolNew(NATIONS[0].nat, 78).men.map(m => m.s).join(), 'a seed is always the same names, another seed others');
}

// 4. never translated: a surname is a name, not a phrase, in every language
{
  const was = L.get(), names = Object.values(H.POOLS).flat(), hc = H.create({ nat:'FRA', cat:'men', seed:3 });
  for (const [code] of L.LANGS) {
    L.set(code);
    const moved = names.filter(n => L.T(n) !== n);
    ok(!moved.length && hc.pool.every(m => H.name(m) === m.s), `${code}: every surname as written${moved.length ? ': ' + moved.slice(0, 10).join(', ') : ''}`);
  }
  L.set(was);
}

// 5. renamable, under Name Your Squad's rules, and kept by the save
{
  const hc = H.start({ nat:'SCO', cat:'men', seed:8 }), m = hc.pool[0], s0 = m.s;
  ok(H.rename(m.id, 'Ashdown', 'Ash') && H.name(m) === 'Ash' && m.r === 'Ashdown' && m.s === s0, 'a rename and a nickname: the nickname shown, the surname drawn kept');
  X.save(); H.set(null); X.restore(JSON.parse(memory['tryline.v1']));
  const back = H.man(H.get(), m.id);
  ok(back && back.r === 'Ashdown' && back.k === 'Ash' && back.s === s0, 'the rename comes back from the save');
  ok(!H.rename(m.id, title(LISTED[0]), '') && H.name(H.man(H.get(), m.id)) === 'Ash', 'a refused surname is not taken, the old name kept');
  ok(!H.rename(m.id, 'Ashdown', title(LISTED[1])) && H.name(H.man(H.get(), m.id)) === 'Ash', 'a refused nickname is not taken');
  ok(H.rename(m.id, 'Pemberton-Whitlock', '') && H.man(H.get(), m.id).r === 'Pemberton-Wh' && H.name(H.man(H.get(), m.id)) === 'Pemberton-Wh', 'a long surname cut to 12 letters, the nickname taken off');
  ok(H.rename(m.id, '', '') && H.name(H.man(H.get(), m.id)) === s0 && !('r' in H.man(H.get(), m.id)) && !('k' in H.man(H.get(), m.id)), 'both cleared: the surname drawn again');
  H.end();
}

console.log(`Head Coach names: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
