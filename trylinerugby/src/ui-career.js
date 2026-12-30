/* =========================================================
   Career screens: the new player and his club, the hub, training, the table, and the screen between phases (a season's or a
   cup's end, the call-up, the transfer window). The rules are in src/career.js; nothing here draws a random number except
   through it.
   ========================================================= */
const CAREER_COL = { pace:'#5fb8ff', power:'#ff6b5a', handling:'#5fd38a', kicking:'#ff9f43', stamina:'#c58cff' };   // a colour per skill, always beside its name
/* The trophy row on the player card: a trophy per kind he has won, in its kind's shape and metal (TROPHY_SHAPE and TROPHY_METAL,
   src/cups.js: a shield, a tankard (a county cup), a cup with big handles, a cup with a ball on top, a plate, a crown; gold or silver, as in the Trophy Cabinet),
   and how many, in CAREER_KINDS order; each trophy's own label names its kind. */
const CAREER_KIND_NAME = { league:K_('League'), county:K_('County Cup'), euro:K_('European Cup'), world:K_('World Cup'), tour:K_('Home Nations Tour'), triple:K_('Triple Crown') };
let careerDraft = null, careerRestartArmed = false;
const careerPosWord = pos => (pos === 'F' ? T_('Forward') : T_('Back##position'));
function careerShirt(t, num, cls) {                  // the kit with his number on it
  return `<span class="cr-shirt${cls ? ' ' + cls : ''}">${jersey(t)}<b>${num}</b></span>`;
}
/* A name too long for its box steps down in size until its longest word fits, as fitNames does on the team cards. Run once the screen shows.
   A label (Forward · No. 1 on the player card at 667 wide) gives up most of its letter spacing first, and may go down to 10px; so may the
   trophy row, whose five kinds in two figures need 11px beside the overall at 667x375 (six, with a county cup, 10px and the row's tight spacing). One marked data-fit="wrap" (a transfer offer's
   league) that is still too wide at its smallest goes on two lines or more at its own size instead, a word never broken. A side's name
   in the fixture also steps down while it runs to three lines (South Africa Women, London North Women at 667x375, and the hub would
   scroll), to 16px at most: three lines there are no taller than two at the hub's 24px. A transfer offer's league still too wide on its
   lines (a word of it wider than its column: Championship, the United Rugby Championship's, beside a shirt in a quarter of 667) takes the
   card's whole width under the shirt, on every card of the window alike (.cr-offers.wide). */
function careerFit(root) {
  const offers = root.classList && root.classList.contains('cr-offers') ? [root] : [...root.querySelectorAll('.cr-offers')];
  for (const o of offers) o.classList.remove('wide');
  careerFitEach(root);
  for (const o of offers) if ([...o.querySelectorAll('.lbl')].some(e => e.scrollWidth > e.clientWidth + 0.5)) { o.classList.add('wide'); careerFitEach(o); }
}
function careerFitEach(root) {
  for (const el of root.querySelectorAll('[data-fit]')) {
    el.style.fontSize = ''; el.style.letterSpacing = ''; el.style.whiteSpace = ''; el.style.overflowWrap = '';
    const whole = el.getAttribute('data-fit') === 'whole', lbl = el.classList.contains('lbl') || el.classList.contains('eyebrow');
    const over = () => (whole ? fitOver(el) : el.scrollWidth > el.clientWidth + 0.5);
    if (lbl && over()) el.style.letterSpacing = '.04em';
    let px = parseFloat(getComputedStyle(el).fontSize) || 20;
    const floor = lbl && el.closest && el.closest('.cr-yours, .wk-rep') ? 11 : lbl || el.classList.contains('cr-cab') ? 10 : el.closest && el.closest('.cn-club') ? 11 : 12;   // a starting club's card: Leamingtonians at 667 wide had 2px of its card to spare
    while (over() && px > floor) { px -= 1; el.style.fontSize = px + 'px'; }
    if (el.classList.contains('cr-cab')) el.classList.toggle('tight', over());   // six kinds in two figures (a county cup's too) at 667x375: closer together, still one line at 10px
    if (over() && el.getAttribute('data-fit') === 'wrap') {
      el.style.whiteSpace = 'normal'; el.style.fontSize = ''; el.style.letterSpacing = ''; px = parseFloat(getComputedStyle(el).fontSize) || 20;
      while (over() && px > floor) { px -= 1; el.style.fontSize = px + 'px'; }
      if (over() && el.closest && el.closest('#s-club, .hk-nat')) el.style.overflowWrap = 'anywhere';   // one word too wide even at its smallest, on the club's hub (a club named by you) and the nations (Japanese): broken, never over its neighbour
    }
    if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('fx-team')) while (careerLines(el) > 2 && px > 16) { px -= 1; el.style.fontSize = px + 'px'; }
  }
}
/* data-fit="whole" (a player's name on Who's Playing?, 20 Dec 2026, the owner: "Shrink names to fit"): the text itself measured, not the
   whole pixels scrollWidth gives. Chromium rounds scrollWidth, so a name up to 0.75px too wide read as fitting and still showed its
   ellipsis (MMMMMMMMMMMM at 17px at 736x414, the review). Too wide by more than a hundredth of a pixel is too wide. */
function fitOver(el) {
  if (el.scrollWidth > el.clientWidth + 0.5) return true;
  if (typeof document === 'undefined' || !document.createRange || !el.getBoundingClientRect || !el.firstChild) return false;   // the tools' stand-in page
  const r = document.createRange(); r.selectNodeContents(el);
  const k = getComputedStyle(el), side = n => parseFloat(k[n]) || 0;
  const room = el.getBoundingClientRect().width - side('paddingLeft') - side('paddingRight') - side('borderLeftWidth') - side('borderRightWidth');
  return r.getBoundingClientRect().width > room + 0.01;
}
function careerLines(el) {                           // the lines a name takes: its height against one line's (1 with no layout, as in the tools' DOM)
  const h = el.getBoundingClientRect().height;
  if (!h) return 1;
  const ws = el.style.whiteSpace; el.style.whiteSpace = 'nowrap'; const one = el.getBoundingClientRect().height; el.style.whiteSpace = ws;
  return one ? Math.round(h/one) : 1;
}
function careerShow(id) { showScreen(id); const s = $(id); s.scrollTop = 0; careerFit(s); }
/* The side he plays for in this phase: his club, his country, or the cup's side for him (the touring side on tour). */
function careerTeamNow(cr) {
  if (cr.season) return cr.season.teams[cr.season.user];
  if (cr.cup && Array.isArray(cr.cup.teams) && cr.cup.teams[careerCupUser(cr.cup)]) return cr.cup.teams[careerCupUser(cr.cup)];
  return careerTeamFor(cr);
}
/* Full time in a career cup match, its result in the cup: the full-time card reads the cup's own line (Through to the Final, Test Won ·
   Series 1 – 0: cupBreakLine, src/ui-cups.js) in place of table points, as a cup match in Championship mode does. */
function careerCupCard() { if (M) M.cupResultDone = true; }
/* The eyebrow over the hub, the table and the screen between phases: Bath · Year 2, England · International,
   European Cup · Semi-Final, World Cup · Pool B, Home Nations Tour · Test 2 of 3 (a finished cup: its year). */
function careerEyebrow(cr) {
  const team = careerTeamNow(cr);
  if (cr.phase === 'transfer' || (cr.season && cr.phase === 'league')) return sideName(team) + ' · ' + T_('Year {0}', cr.year);
  if (cr.season) return sideName(team) + ' · ' + T_('International##season');
  const f = careerAhead(cr);
  return (cr.cup && cr.cup.id === 'county' && cr.cup.name ? T_(cr.cup.name) : T_(CAREER_CUP_NAME[careerCupKind(cr)])) + ' · ' + (f && f.label ? cupSay(f.label) : T_('Year {0}', cr.year));   // a county cup by its own name: Surrey Shield · Semi-Final
}
/* A finished phase in a word or two: the championship's own (Champions, Runners-Up, Triple Crown), or a cup's: Winners, or how far he
   went (the cups engine's cupFinish: Runners-Up, Semi-Finalists, Quarter-Finalists, Pool Stage), Knocked Out where a build has no such word. */
function careerResult(cr, out) {
  if (!out) return T_('Season Over');
  if (cr.season) return T_(chaseTitle(cr.season, standings(cr.season)));
  if (out.kind === 'tour') return out.won ? T_('Series Won') : T_('Series Lost');
  const K = careerCups();
  return out.won ? T_('Winners') : K && K.cupFinish && cr.cup ? T_(K.cupFinish(cr.cup)) : T_('Knocked Out');
}
/* A cup has no table: the hub's Table button shows the cup's own draw instead (src/ui-cups.js: the last round's card, then the pools,
   the knockouts or the Tests), named for what it shows. Only with the cups' screens in the build: without them Train takes the row. */
const careerDrawOn = cr => !!(cr && !cr.season && cr.cup && careerCups() && careerCups().cupDrawHtml);
const careerDrawName = c => (c.id === 'tour' ? T_('Series') : c.id === 'world' && c.round < 3 ? T_('Pools') : T_('Knockouts'));
/* The line under a cup's title on the hub and at its end: the cups' own (Win to Reach the Final, 2nd in Pool B · top two go through,
   Bath win the European Cup), as Championship mode's cup hub has it; nothing without the cups' screens. */
function careerCupLine(cr) { const K = careerCups(); return cr.cup && K && K.cupLine ? K.cupLine(cr.cup) : ''; }
/* The home's Career tile: Career, and while a career is saved (1.10: always, the home's Continue having gone), Continue · and its fixture
   (Round 2 v Bath, Transfer Window: homeCareerFix, src/ui-menus.js) on one line, fitted as Game's is (homeNotesFit). My Team's box already
   names the club. */
function renderCareerHome() {
  const note = $('career-note');
  if (typeof homeNoteSet === 'function') homeNoteSet(note, career ? homeCareerFix(career) : null, '');
  else note.hidden = !career;
  homeSay($('b-career'), 'Label', career ? T_('Career, Continue · {0}', homeCareerFix(career)) : T_('Career'));   // set only when it changes (src/ui-menus.js)
}

/* ---------- the new player, and his club ---------- */
/* Your Club is picked on the team screen, in its Career mode (careerClubOpen, below). */
const careerSame = (a, b) => !!a && !!b && keyOf(a) === keyOf(b) && !a.custom === !b.custom;
function careerNewOpen() {
  const home = myPool() || 'sur', pool = poolTier(home) > 0 ? home : 'sur';
  const cat = typeof profileCareerCat === 'function' ? profileCareerCat() : 'men';   // the profile's gender (src/profile.js): Women for Female, Men for Male, none following the category
  const mine = myClubTeam();
  careerDraft = { club:careerHomeFits(mine) ? mine : null, league:pool, pool, nat:poolTier(pool) === 1 ? pool : 'eng', pos:'B', num:CAREER_POS.B[0], numsFor:null, cat, proMode:false, look:typeof profileCareerLook === 'function' ? profileCareerLook(cat) : { ...CAREER_LOOK } };   // My Team's club (the Super Fan's until one is picked; none at all since 1.10, until one is picked here: Pick Your Club, the Filter at its top), changed with Change Club; Men first and picked unless the profile says Women; Whole Team first and picked: Pro Mode is the harder way; the profile's look (else the default) on the career's body, changed with Change Look
  $('cn-name').value = careerName(profile.name && nameOk(profile.name) ? profile.name : ''); $('cn-note').hidden = true;   // the player's own name (Your Name, src/profile.js, 20 Dec 2026) as the career's First Name, there to change
  renderCareerNew(); careerShow('s-career-new');
  const pending = ART.state === 'idle' ? artLoad() : ART.state === 'loading' ? ART.promise : null;
  if (pending) pending.then(() => {
    if (careerDraft && !$('s-career-new').hidden) renderCareerNew();
  });
}
/* The picks change in place, so a controller's ring stays on the button it pressed; the numbers are redrawn only for a new position. */
function renderCareerNew() {
  const d = careerDraft;
  const preview = $('cn-preview');
  preview.hidden = !artPreview(preview, d.club || MY_PLAIN, d.look);
  const badge = preview.hidden ? careerShirt(d.club || MY_PLAIN, d.num) : '';
  if (d.club) $('cn-mine').innerHTML = `${badge}<span class="cr-mine"><b data-fit>${esc(listName(d.club))}</b><span class="lbl" data-fit="wrap">${esc(T_(careerLeagueName(careerLeagueKey(d.league, d.club))))}</span></span>`;   // the league, stepped down, then on two lines (United Rugby Championship)
  else $('cn-mine').innerHTML = `${badge}<span class="cr-mine"><b data-fit>${T_('My Team')}</b></span>`;   // no club yet (1.10): a plain kit, and Pick Your Club beside it
  $('cn-change').textContent = d.club ? T_('Change Club') : T_('Pick Your Club');
  [...$('cn-cat').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (d.cat === 'women'))));
  [...$('cn-pos').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === (d.pos === 'F'))));
  [...$('cn-mode').children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === d.proMode)));
  if (d.numsFor !== d.pos) {
    d.numsFor = d.pos;
    $('cn-num').innerHTML = CAREER_POS[d.pos].map(n => `<button data-n="${n}"><small>${n}</small> ${esc(T_(SEVEN[n][0]))}</button>`).join('');
    for (const b of $('cn-num').querySelectorAll('[data-n]')) b.addEventListener('click', () => { careerDraft.num = +b.dataset.n; renderCareerNew(); });
  }
  for (const b of $('cn-num').querySelectorAll('[data-n]')) b.setAttribute('aria-pressed', String(+b.dataset.n === d.num));
  if (!$('s-career-new').hidden) careerFit($('cn-mine'));   // a pick on the screen redraws Your Player: its name steps down again (Bloemfontein at 667x375)
}
function careerCatPick(i) { careerDraft.cat = i === 1 ? 'women' : 'men'; careerDraft.look.g = i === 1 ? 1 : 0; renderCareerNew(); }   // Men | Women: the career's teams are named for it, and it is his body too, PR #14's Male | Female as one control (career.js)
[...$('cn-cat').children].forEach((b, i) => b.addEventListener('click', () => careerCatPick(i)));
[...$('cn-pos').children].forEach((b, i) => b.addEventListener('click', () => {
  const pos = i === 0 ? 'F' : 'B';
  if (careerDraft.pos !== pos) { careerDraft.pos = pos; careerDraft.num = CAREER_POS[pos][0]; }
  renderCareerNew();
}));
function careerModePick(i) { careerDraft.proMode = i === 1; renderCareerNew(); }   // Play as Whole Team (0) or My Player (1): Pro Mode (career-pro.js)
[...$('cn-mode').children].forEach((b, i) => b.addEventListener('click', () => careerModePick(i)));
$('cn-name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
$('cn-name').addEventListener('input', () => { $('cn-note').hidden = true; });
function careerNewGo() {                            // Start Career: the player as picked, his look included; with no club yet, the club first (Pick Your Club)
  const d = careerDraft;
  if (!d.club) { careerClubOpen(); return false; }
  if (!nameOk($('cn-name').value)) { $('cn-note').textContent = T_(NAME_SAY); $('cn-note').hidden = false; if ($('cn-name').focus) $('cn-name').focus(); return false; }   // the name check (src/names.js)
  $('cn-note').hidden = true;
  if (!careerStart({ name:$('cn-name').value, pos:d.pos, num:d.num, club:d.club, league:d.league, cat:d.cat, proMode:d.proMode, look:d.look })) return false;
  careerOpen(true);
  return true;
}
$('cn-go').addEventListener('click', careerNewGo);
$('cn-back').addEventListener('click', () => goHome($('b-career')));   // back on Career, the box that opened it (a bare goHome took the click for the focus: the page's body had it)
$('cn-change').addEventListener('click', () => careerClubOpen());
$('cn-look-go').addEventListener('click', () => careerLookOpen());

/* ---------- his look (PR #14's player builder) ----------
   Change Look opens Your Look, New Player's second step: his picture on the left, standing three-quarters on in his club's kit (the
   rendered art, artPreview; his shirt with his number stands in while the art is not in, or if it never comes), with the style and colour
   picked named under it, and the pickers: Build (Small | Medium | Big, the art's three bodies) under the picture, and beside it three tabs,
   Hair Style | Hair Colour | Skin, one grid at a time (2026-12-19, the owner: "Have more hair colour and styles with improved graphics when
   selecting even if not fully realised within the actual game"). Hair Style is all twenty-one, for either body, each a head and shoulders in
   the colour, skin and kit picked (lookPortrait, src/looks.js); Hair Colour the twelve as locks of hair with a sheen; Skin the six as faces
   with the hair picked. Each option is named for a screen reader by its row and its name (Hair Style: Afro), and in a tooltip.
   Male or Female is not here: it is New Player's Team, Men | Women, one control. A pick changes the picture at once, and Back to New
   Player keeps it; Start Career saves it with the career (careerLook validates it).
   The profile (src/profile.js) uses the same screen for its look (lookFor): 'setup', the first launch's last step, with Back and Skip
   along the top and Done, and 'profile', from My Profile, with Back to Profile, each pick kept at once. There a Body row (Male | Female)
   over Build sets the player's sex, and with it the teams played, Men or Women. New Player's own ('career') is as it was. */
let lookFor = 'career';
const lookDraft = () => (lookFor === 'career' ? careerDraft && careerDraft.look : typeof profileLookDraft === 'function' ? profileLookDraft() : null);
const lookClub = () => (lookFor === 'career' ? careerDraft.club : profileLookClub()) || MY_PLAIN;   // no club (1.10): the look in a plain kit
function lookHead() {                                // the screen's words and buttons for whose look it is
  const pro = lookFor !== 'career', setup = lookFor === 'setup', eb = document.querySelector ? document.querySelector('#s-career-look .eyebrow') : null;
  if (eb) { if (setup) eb.innerHTML = profileDots(profileAt('look')); else eb.textContent = pro ? T_('My Profile') : T_('New Player'); }   // the setup's place, by its step's name (src/profile.js)
  $('ck-back').hidden = setup; $('ck-back').textContent = pro ? T_('Back to Profile') : T_('Back to New Player');
  $('ck-pback').hidden = $('ck-skip').hidden = $('ck-done').hidden = !setup;
  if (setup && typeof profileLookBegun === 'function' && profileLookBegun()) $('ck-skip').hidden = true;   // a look begun: Done or Back, never Skip (src/profile.js)
  $('ck-body-f').hidden = !pro;                       // New Player's Team, Men | Women, is its body
  $('s-career-look').classList.toggle('ck-pro', pro); $('s-career-look').classList.toggle('ck-setup', setup);
}
const CAREER_SKIN_NAMES = [K_('Skin 1'), K_('Skin 2'), K_('Skin 3'), K_('Skin 4'), K_('Skin 5'), K_('Skin 6')];   // lightest to darkest; a swatch's name, for a screen reader
const CAREER_HAIR_NAMES = [K_('Black##hair'), K_('Dark Brown##hair'), K_('Brown##hair'), K_('Light Brown##hair'), K_('Blonde##hair'), K_('Red##hair'),   // red hair is another word than a red shirt in French and Italian: ##hair keeps the keys apart
  K_('Auburn##hair'), K_('Strawberry Blonde##hair'), K_('Platinum##hair'), K_('Grey##hair'), K_('White##hair'), K_('Dyed Blue##hair')];   // LOOK_HAIR's order (src/looks.js)
const CAREER_STYLE_NAMES = [K_('Short'), K_('Shaved'), K_('Big Hair'), K_('Scrum Cap'), K_('Headband'), K_('Bun'), K_('Ponytail'), K_('Plait'), K_('Long Plait'), K_('Bunches'), K_('High Ponytail'), K_('Long Bob'),
  K_('Curly Top'), K_('Afro'), K_('Cornrows'), K_('Dreadlocks'), K_('Mohawk'), K_('Braids'), K_('Long Straight'), K_('Long Curly'), K_('Bald')];   // look.style's order: the art's twelve, then the picker's nine (LOOK_ART_STYLE)
/* The grids' order, which is not the save's: Hair Style in three rows of seven, short and close to the head, then tied up or with volume, then
   long; Hair Colour dark to light in two rows of six, the dyed blue last; Skin lightest to darkest. Each button holds its look value in data-i. */
const CAREER_STYLE_ORDER = [0, 1, 20, 12, 14, 16, 3, 2, 13, 4, 5, 6, 10, 9, 7, 8, 17, 15, 11, 18, 19];
const CAREER_HAIR_ORDER = [0, 1, 2, 6, 3, 5, 7, 4, 8, 9, 10, 11];
const CAREER_LOOK_TABS = [['style', 'ck-style'], ['hair', 'ck-hair'], ['skin', 'ck-skin']];
let lookTab = 'style';                               // the grid shown: Hair Style first, each time Your Look opens
function careerLookOpen(mode) {
  lookFor = mode === 'setup' || mode === 'profile' ? mode : 'career';
  lookTab = 'style';
  lookHead(); renderCareerLook(); careerShow('s-career-look');
  const art = ART.state === 'idle' ? artLoad() : ART.state === 'loading' ? ART.promise : null;   // the real sprite when it can be had
  if (art && art.then) art.then(() => { if (lookDraft() && !$('s-career-look').hidden) careerLookShow(); });
  if (lookFor !== 'career') profileFocus($('s-career-look'), $('ck-build').querySelector && $('ck-build').querySelector('[aria-pressed="true"]'));   // the arrow keys and Escape from the start (src/profile.js)
}
function careerLookSet(key, v) { const L = lookDraft(); if (!L) return; L[key] = v; if (lookFor !== 'career' && typeof profileLookPicked === 'function') profileLookPicked(key); renderCareerLook(); }
function careerLookShow() {                          // the picture: the art when it is in, his shirt when not
  const L = lookDraft(), club = lookClub(), cv = $('ck-pic'), drawn = artPreview(cv, club, L);
  cv.hidden = !drawn; $('ck-shirt').hidden = drawn;
  if (!drawn) $('ck-shirt').innerHTML = careerShirt(club, lookFor === 'career' ? careerDraft.num : PROFILE_NUM, 'big');
  $('ck-name').textContent = T_(CAREER_STYLE_NAMES[L.style] || CAREER_STYLE_NAMES[0]) + ' · ' + T_(CAREER_HAIR_NAMES[L.hair] || CAREER_HAIR_NAMES[0]);   // what the picture shows, in words
}
function renderCareerLook() {                        // the picks change in place, so a controller's ring stays on the button it pressed
  const L = lookDraft(), press = (id, on) => [...$(id).children].forEach((b, i) => b.setAttribute('aria-pressed', String(on(i))));
  press('ck-build', i => CAREER_BUILDS[i] === L.b);
  if (lookFor !== 'career') press('ck-body', i => i === (L.g === 1 ? 1 : 0));
  for (const [tab, id] of CAREER_LOOK_TABS) { const on = tab === lookTab, b = $('ck-tab-' + tab); b.setAttribute('aria-selected', String(on)); $(id).hidden = !on; }
  renderCareerPicks(L);
  careerLookShow();
}
/* The three grids, drawn for the look as it now is: a style's portrait in the hair colour, skin and kit picked; a skin's face with the hair
   picked. Each button's name says its row and itself, in the language now set. Nothing here where the page has no canvas (the tools' stand-in). */
function renderCareerPicks(L) {
  const club = lookClub(), kit = { shirt:club.kit, trim:club.trim };
  const heads = [];
  const each = (id, key, names, row, draw) => [...$(id).children].forEach(b => {
    const v = Number(b.dataset.i), name = T_(names[v]), label = row ? T_(row, name) : name;
    b.setAttribute('aria-pressed', String(v === L[key])); b.setAttribute('aria-label', label); b.title = name;
    const cv = draw && b.querySelector && b.querySelector('canvas'), g = cv && cv.getContext && cv.getContext('2d');
    if (g && !$(id).hidden) { heads.push({ cv, look:{ ...L, [key]:v }, was:() => { cv.tag = ''; g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate((cv.width - cv.height)/2, 0); draw(g, cv.height, v); g.restore(); } }); }
  });
  each('ck-style', 'style', CAREER_STYLE_NAMES, K_('Hair Style: {0}'), (g, w, v) => lookPortrait(g, w, { ...L, style:v }, kit));
  each('ck-hair', 'hair', CAREER_HAIR_NAMES, K_('Hair Colour: {0}'), null);
  each('ck-skin', 'skin', CAREER_SKIN_NAMES, null, (g, w, v) => lookPortrait(g, w, { ...L, skin:v }, kit));   // Skin 1 to Skin 6 name their row already
  if (heads.length && !personHeads(heads, club, lookNumber(), () => { if (lookDraft() && !$('s-career-look').hidden) renderCareerLook(); })) for (const h of heads) h.was();   // heads of the match's own people (src/person-3d.js), or the drawn faces
}
const lookNumber = () => (lookFor === 'career' && careerDraft ? careerDraft.num : PROFILE_NUM);
const careerLock = h => `--k:${h};--hi:${artMix(h, luma(h) < 0.16 ? '#a08468' : '#ffffff', luma(h) < 0.16 ? 0.34 : 0.38)};--lo:${artMix(h, '#0b0806', 0.4)}`;   // a lock of hair: its colour, its sheen and its shade (styles.css, .ck-lock)
$('ck-style').innerHTML = CAREER_STYLE_ORDER.map(i => `<button class="ck-tile" data-i="${i}"><canvas width="480" height="240" aria-hidden="true"></canvas></button>`).join('');
$('ck-hair').innerHTML = CAREER_HAIR_ORDER.map(i => `<button class="ck-tile ck-lock" data-i="${i}" style="${careerLock(LOOK_HAIR[i])}"></button>`).join('');
$('ck-skin').innerHTML = LOOK_SKIN.map((h, i) => `<button class="ck-tile" data-i="${i}" style="--k:${h}"><canvas width="480" height="240" aria-hidden="true"></canvas></button>`).join('');
$('ck-body').innerHTML = PROFILE_BODIES.map(n => `<button>${n}</button>`).join('');   // the profile's Body row: built here, as the grids are
for (const [id, key, of] of [['ck-build', 'b', i => CAREER_BUILDS[i]], ['ck-body', 'g', i => i]])
  [...$(id).children].forEach((b, i) => b.addEventListener('click', () => careerLookSet(key, of(i))));
for (const [id, key] of [['ck-style', 'style'], ['ck-hair', 'hair'], ['ck-skin', 'skin']])
  [...$(id).children].forEach(b => b.addEventListener('click', () => careerLookSet(key, Number(b.dataset.i))));
for (const [tab] of CAREER_LOOK_TABS) $('ck-tab-' + tab).addEventListener('click', () => { lookTab = tab; renderCareerLook(); });
$('ck-back').addEventListener('click', () => {
  if (lookFor === 'profile') { lookFor = 'career'; profileOpen($('pf-look')); return; }   // My Profile's: the picks already kept
  renderCareerNew(); careerShow('s-career-new');
});
$('ck-pback').addEventListener('click', () => profileStep(profileAt('club')));   // the setup's: back to its Club, the look kept for coming back
$('ck-skip').addEventListener('click', () => profileSkip());           // the setup ends with no look (shown only while nothing has been picked)
$('ck-done').addEventListener('click', () => profileSetupEnd(true));    // the setup ends with this look
/* The club: the team screen in its Career mode (openTeams('career'), src/ui-menus.js), one side, centred: the ladder's clubs only (no nation,
   no Legend), Made Teams and My League, the Super Fan's club first in its group, opening on his club. Pick takes it, with the group's list
   as its league (Dublin plays the URC), and goes back to New Player; a team you made keeps the league it had. No category there: Men |
   Women is New Player's. */
function careerClubOpen() { openTeams('career'); }
function careerClubPick(t, list) {                   // a club picked: his, with its group's list as its league; back to New Player
  const d = careerDraft; if (!t || !d || !careerHomeFits(t)) return;   // a club of the union's country to start (careerHomeFits): the team screen shows no other
  d.club = t;
  if (list === IMPORT_POOL ? !!importLeague : TEAM_LISTS.some(l => l.key === list && l.tier > 0)) d.league = list;
  else if (!t.custom) d.league = careerLeagueKey(d.league, t);
  d.pool = d.league;
  renderCareerNew(); careerShow('s-career-new');
}
/* ---------- the hub ---------- */
/* (21 Dec 2026, the review of T1 and T2) careerOpen's screens come up where the last screen's button was: full time's Continue after the last
   round brings the season's end, whose Start New Career, there at a free first season's end alone since 26 Dec 2026, sits under it (a mash
   armed it, then wiped the career), Back to Menu or Continue;
   and the season's end's Continue brings the hub, whose Training, Draw or Play Match took the second tap. Every button careerOpen puts up
   holds a pointer's or a controller's press for CAREER_PICK_HOLD, and a mash for as long as it goes on (careerTapEarly, src/career-life.js). */
let careerOpenAt = -Infinity;
const careerHeld = e => careerTapEarly(e, careerOpenAt);
// A new player, a finished match or a change of phase can bring news. Back buttons also call this, with a click event.
function careerOpen(advanced = false) {
  if (!storeSeasonFree() && !storeGate('career', careerOpen)) return;   // the first season is free, the rest of Career the Full Game's (src/store.js); a career under way stays saved
  if (!career) { careerNewOpen(); return; }
  if (careerRepair(career)) save();                        // a season or a window's offers dropped on load: drawn again now
  let decision;
  careerOpenAt = performance.now();                        // the hub or the screen between phases, just up: the tap that brought it, read twice, presses nothing (careerTapEarly)
  if (!careerAhead(career)) {
    decision = renderCareerEnd(); careerShow('s-career-end');
  } else {
    renderCareer(); careerShow('s-career');
    decision = !$('cr-dilemma').hidden;
    if (decision) careerAskAt = performance.now();   // the card, just up: the tap that brought it, read twice, answers nothing (careerTapEarly, src/career-life.js)
  }
  if (advanced !== true) return;
  if (careerLast?.kind === 'match' && career.phase === 'intl' && career.path?.caps === 1) menuSound('applause', 0);
  else if (decision) menuSound('message');
}
function careerCardHtml(cr, team) {
  const ovr = careerOverall(cr.skills), g = (careerLast && careerLast.gains) || {};
  return `<div class="cr-id">${careerShirt(team, cr.num)}
      <div class="cr-who"><p class="eyebrow" data-fit>${T_(SEVEN[cr.num][0])} · ${T_('No. {0}##shirt', cr.num)}</p><h3 data-fit>${esc(cr.name || sideName(team))}</h3>${careerCabinetHtml(cr)}</div>
      <span class="cr-ovr" aria-label="${T_('Overall {0}', ovr)}"><b>${ovr}</b><span>${T_('Overall')}</span></span></div>
    <div class="cr-skills">${careerSkills().map(([k, l]) => {
      const v = cr.skills[k];
      return `<div class="cr-sk" style="--k:${CAREER_COL[k] || 'var(--chalk)'}"><span class="lbl">${T_(l)}</span><span class="bar" aria-hidden="true"><i style="width:${v}%"></i></span><b>${v}</b>${g[k] ? `<em>+${g[k]}</em>` : '<em></em>'}</div>`;
    }).join('')}</div>
    ${cr.path?sevenBrief(cr):'<div class="cr-traits">'+careerTraitChips(cr)+'</div>'}`;
}
/* His trophies, counted by kind under his name: the kind's trophy (its shape and metal, by data-kind and data-metal) and the number, only the kinds he has won, each named in words
   for a screen reader (the cup's own label, as an image: European Cup, 1) and a pointer (its title), in a group named Trophies. */
function careerCabinetHtml(cr) {
  const n = k => (cr.trophies || []).filter(t => t.kind === k).length, have = CAREER_KINDS.filter(n);
  if (!have.length) return '';
  return `<p class="cr-cab" data-fit role="group" aria-label="${T_('Trophies')}">${have.map(k => `<span class="cr-cup" data-kind="${k}" data-metal="${trophyMetal(k)}" role="img" aria-label="${T_(CAREER_KIND_NAME[k])}, ${n(k)}" title="${T_(CAREER_KIND_NAME[k])}"><i></i><b>${n(k)}</b></span>`).join('')}</p>`;
}
/* His star traits (src/traits.js), in TRAITS order: one he has in its skill's colour; a locked one dimmed, with the skill and the number it needs. */
function careerTraitChips(cr) {
  const label = Object.fromEntries(careerSkills()), have = careerTraitIds(cr);
  return TRAITS.map(tr => {
    const on = have.includes(tr.id), need = T_(label[tr.skill] || tr.skill) + ' ' + tr.unlock;
    return `<span class="cr-trait${on ? '' : ' off'}" style="--k:${CAREER_COL[tr.skill] || 'var(--chalk)'}"${on ? '' : ` aria-label="${T_(tr.name)}, ${need}"`}><b data-fit>${T_(tr.name)}</b>${on ? '' : `<span>${tr.unlock}</span>`}</span>`;   // locked: the name, dimmed, and the number its skill (the chip's colour) must reach; the label says both
  }).join('');
}
function careerFixtureHtml(f) {
  const T = f.teams, h = f.home, a = f.away;
  return `<div class="fixture"><span class="fx-team">${jersey(T[h])}<span data-fit>${esc(sideName(T[h]))}</span></span><span class="fx-v">${T_('V##fixture')}</span><span class="fx-team r"><span data-fit>${esc(sideName(T[a]))}</span>${jersey(T[a])}</span></div>`;
}
const careerLine = cr => (cr.season && cr.season.round ? ordinal(careerPlace(cr.season)) : '');   // his place in the table, once a round is played
function careerGainText(g) { return careerSkills().filter(([k]) => g[k]).map(([k, l]) => '+' + g[k] + ' ' + T_(l)).join(' · '); }
function renderCareer() {
  const cr = career, f = careerAhead(cr), team = f.teams[f.user], cup = !cr.season;
  $('cr-card').innerHTML = careerCardHtml(cr, team);
  $('cr-eyebrow').textContent = careerEyebrow(cr);
  $('cr-title').textContent = cup ? T_('Year {0}', cr.year) : T_('Round {0} of 5', cr.season.round + 1);
  $('cr-line').textContent = cup ? careerCupLine(cr) : careerLine(cr); $('cr-line').hidden = !$('cr-line').textContent;
  const gain = careerLast?.reply ? T_(careerLast.reply) : careerLast ? careerGainText(careerLast.gains) : '';   // a dilemma's reply, kept in English (src/career-path.js)
  $('cr-gain').textContent = gain; $('cr-gain').hidden = !gain;
  $('cr-next').innerHTML = careerFixtureHtml(f);
  const can = careerCanTrain(cr) && careerDrills(cr).length > 0;
  $('cr-train').textContent = cr.trained ? T_('Trained') : T_('Train##verb'); $('cr-train').disabled = !can;
  const draw = careerDrawOn(cr);                     // a cup's Table is its draw; without the cups' screens, Train takes the row
  $('cr-table').textContent = draw ? careerDrawName(cr.cup) : T_('Table##league');
  $('cr-table').hidden = cup && !draw; $('cr-trow').classList.toggle('one', cup && !draw);
  careerRestartOff();
  careerLifeRender(cr);
  $('cr-player').textContent=cr.path?.trial ? T_('Position Trial') : T_('My Career');                              // the bars on the card, and this round's dilemma (src/career-life.js)
}
$('b-career').addEventListener('click', () => { ac(); careerOpen(); });
$('cr-play').addEventListener('click', e => { if (careerLifeFresh() || careerHeld(e)) return; careerLast = null; careerPlay(); });   // not the second tap of an answer (src/career-life.js), nor of the button that opened the hub
$('cr-play').addEventListener('keydown', e => { if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.preventDefault) e.preventDefault(); });   // nor Enter held on from a choice
$('cr-train').addEventListener('click', e => { if (!careerHeld(e) && careerCanTrain(career)) { renderCareerTrain(); careerShow('s-career-train'); } });
$('cr-table').addEventListener('click', e => {
  if (careerHeld(e)) return;
  if (careerDrawOn(career)) { renderCareerDraw(); careerShow('s-career-draw'); return; }   // a cup's Table is its draw
  if (!career.season) return; renderCareerTable(); careerShow('s-career-table');
});
$('cr-back').addEventListener('click', e => { if (!careerHeld(e)) goHome($('b-career')); });   // back on Career, as New's Back

/* ---------- training ---------- */
function careerChips(keys) {
  const label = Object.fromEntries(careerSkills());
  return keys.map(k => `<span class="cr-chip" style="--k:${CAREER_COL[k] || 'var(--chalk)'}">${T_(label[k] || k)}</span>`).join('');
}
/* Train: the Skill Games as the home shows them, each its picture and name with the skill it trains: the open games in rows
   of four, then Contact Games (U9 and Up) with the coach line (PRACTICE_COACH, src/practice.js) and its three, two for a Junior (no
   Driving). The youngest never see the contact games (careerDrills), so for them there is no group and no coach line. */
function renderCareerTrain() {
  const list = careerDrills(career), hard = list.filter(d => d.contact);
  const tiles = ds => `<div class="cr-drills">${ds.map(d => `<button class="btn cr-drill" data-drill="${d.id}"><span class="dc-icon" aria-hidden="true">${drillIconSvg(d.id)}</span><span class="nm">${esc(T_(d.name)).replace(/\S*-\S*/g, w => `<span class="nw">${w}</span>`)}</span><span class="cr-chips">${careerChips(d.skills)}</span></button>`).join('')}</div>`;
  $('ct-list').innerHTML = tiles(list.filter(d => !d.contact))
    + (hard.length ? `<div class="ct-contact"><p class="pr-cg"><span class="pr-group">${unionSays('label', T_('Contact Games (U9 and Up)'))}</span> <span class="pr-coach">${T_(PRACTICE_COACH)}</span></p>${tiles(hard)}</div>` : '');
  for (const b of $('ct-list').querySelectorAll('[data-drill]')) b.addEventListener('click', () => careerTrain(b.dataset.drill));
}
$('ct-back').addEventListener('click', careerOpen);

/* ---------- the table ---------- */
function careerTableRows(cr) {
  const c = cr.season, T = c.teams;
  return standings(c).map((r, n) => `
    <tr class="${r.i === c.user ? 'me' : ''}">
      <td class="rk">${c.round ? n + 1 : '–'}</td>
      <td class="t"><span class="chip" style="--k:${HEX.test(T[r.i].kit) ? T[r.i].kit : '#888888'}"></span>${esc(sideName(T[r.i]))}</td>
      <td>${r.P}</td><td>${r.W}</td><td>${r.D}</td><td>${r.L}</td><td>${r.PD > 0 ? '+' : ''}${r.PD}</td><td>${r.BP}</td><td class="pts">${r.Pts}</td>
    </tr>`).join('');
}
function renderCareerTable() {
  const cr = career, c = cr.season, T = c.teams;
  $('cl-eyebrow').textContent = careerEyebrow(cr);
  $('cl-table').innerHTML = careerTableRows(cr);
  $('cl-results').innerHTML = c.results.map((rd, k) => ({ rd, k })).reverse().map(({ rd, k }) => `<div class="rd"><p class="eyebrow">${T_('Round {0}', k + 1)}</p>${rd.map(r => {
    const mine = r.h === c.user || r.a === c.user;
    return `<div class="res${mine ? ' me' : ''}"><span class="h">${esc(sideName(T[r.h]))}</span><span class="sc">${r.hs} – ${r.as}</span><span>${esc(sideName(T[r.a]))}</span></div>`;
  }).join('')}</div>`).join('');
}
$('cl-back').addEventListener('click', careerOpen);
/* A cup's draw, laid out as Championship mode's cup hub (src/ui-cups.js): the stage, its line and the last round's card on the left with
   Back to Career, the pools, the knockouts or the Tests on the right. */
function renderCareerDraw() {
  const cr = career, K = careerCups(), c = cr.cup;
  $('cd-eyebrow').textContent = careerEyebrow(cr);
  $('cd-title').textContent = careerDrawName(c);
  $('cd-line').textContent = careerCupLine(cr); $('cd-line').hidden = !$('cd-line').textContent;
  $('cd-last').innerHTML = K.cupLastHtml(c); $('cd-last').hidden = !$('cd-last').innerHTML;
  $('cd-draw').innerHTML = K.cupDrawHtml(c, 'cd');
  if (K.cupDrawBind) K.cupDrawBind(c, 'cd', 'cd-draw');   // a World Cup's knockouts: its own Pools | Bracket swap
}
$('cd-back').addEventListener('click', careerOpen);

/* ---------- between phases: a season's or a cup's end, the call-up, the transfer window ---------- */
function careerTile(label, value, extra) { return `<div class="cr-tile"><span class="lbl" data-fit>${label}</span>${extra || ''}<b data-fit>${value}</b></div>`; }
const careerNextName = (next, cr) => (next.phase === 'county' ? (cr && typeof compCupFor === 'function' ? T_(compCupFor(cr.club).name) : T_('County Cup')) : next.phase === 'cup' ? T_('European Cup') : next.phase === 'tour' ? T_('Home Nations Tour') : next.phase === 'transfer' ? T_('Transfers') : next.kind === 'world' ? T_('World Cup') : T_('International##season'));
function careerNextTile(cr, next) {                  // what comes next, with the side he plays it for where it is known
  const side = next.phase === 'cup' || next.phase === 'county' ? careerTeamFor(cr, 'league') : next.phase === 'intl' && cr.country ? careerTeamFor(cr, 'intl') : null;
  return careerTile(T_('Next##phase'), careerNextName(next, cr), side ? `<span class="cr-next">${jersey(side)}<span data-fit>${esc(sideName(side))}</span></span>` : '');
}
/* On from the screen between phases (Continue, or the country at a first call-up): past the free first season it is the Full Game's, so
   the Unlock card opens over the screen, saying the career is saved, and a purchase carries straight on. */
function careerOn(country) {
  if (!storeHas('career')) { storeOpen({ mode:'unlock', feature:'career', then:() => careerOn(country), msg:STORE_MSG.season, backTo:'Career' }); return; }
  const advanced = careerAdvance(country);
  careerOpen(advanced);
}
/* What a season, a cup or a window has just put in the cabinet, beside the shirt on its last screen, here and at a club's and a nation's: a cup won
   said so in one word and showed nothing (played through, 26 Dec 2026). kinds: TROPHY_SHAPE's, a falsy one left out. */
const trophyMarks = kinds => (typeof trophyMetal === 'function' ? kinds.filter(Boolean).map(k => `<span class="cup-trophy" data-kind="${k}" data-metal="${trophyMetal(k)}" aria-hidden="true"></span>`).join('') : '');
function renderCareerEnd() {
  const cr = career, title = $('ce-title'), body = $('ce-body'), act = $('ce-act');
  careerRestartOff();
  careerEndLock();
  if (cr.phase === 'transfer') { renderCareerMove(); return; }
  const out = careerOutcome(cr), team = careerTeamNow(cr);
  if (!out) return;                                  // careerOpen puts right a phase with nothing to show before it gets here
  const next = out.next, first = next.phase === 'intl' && next.first;
  $('ce-shirt').innerHTML = trophyMarks(first ? [] : [out.won && (cr.season ? 'league' : out.kind), out.triple && 'triple']) + careerShirt(team, cr.num, 'big');   // as careerBank keeps them
  $('ce-eyebrow').textContent = careerEyebrow(cr);
  title.textContent = first ? T_('Called Up') : careerResult(cr, out);
  title.classList.toggle('gold', first || out.won || out.triple);
  $('ce-line').textContent = out.place ? T_('{0} finish {1}', sideName(team), ordinal(out.place)) : careerCupLine(cr);   // a cup's: who won it (Bath win the European Cup)
  const tiles = (out.place ? careerTile(T_('Place##table'), ordinal(out.place)) : '') + careerTile(T_('Overall'), out.ovr) + careerNextTile(cr, next);
  body.innerHTML = first ? '' : `<div class="cr-tiles" style="--n:${out.place ? 3 : 2}">${tiles}</div>`;
  if (first) {                                       // his first call-up: the country is the choice, and the choice starts the window (no tiles: Called Up and the twelve fill the screen)
    const calls = careerCallUps(cr);
    body.innerHTML += `<p class="lbl cr-pick">${calls.length > 1 ? T_('Pick Your Country') : T_('Your Country')}</p>
      <div class="cr-nations">${calls.map(t => `<button class="team cr-club" data-n="${t.id}">${jersey(t)}<span class="tid"><span class="tname" data-fit>${esc(listName(t))}</span>${ratedStars(t)}</span></button>`).join('')}</div>`;
    for (const b of body.querySelectorAll('[data-n]')) { storeMark(b, 'career'); b.addEventListener('click', e => { if (!careerHeld(e)) careerOn(b.dataset.n); }); }
    act.innerHTML = calls.length > 1 ? '' : `<button class="btn primary" id="ce-go">${T_('Play for {0}', esc(listName(calls[0])))}</button>`;   // one country is no choice: the main button takes it
    if (calls.length === 1) { storeMark($('ce-go'), 'career'); $('ce-go').addEventListener('click', e => { if (!careerHeld(e)) careerOn(calls[0].id); }); }
    return true;   // the first call-up asks the player to pick a country
  }
  act.innerHTML = `<button class="btn primary" id="ce-go">${T_('Continue')}</button>`;
  storeMark($('ce-go'), 'career');
  $('ce-go').addEventListener('click', e => { if (!careerHeld(e)) careerOn(); });
}
/* The transfer window: each offer a club's card (its kit, name, rating, stars and league), and his own club's card to Stay, in equal parts. */
function careerOfferHtml(t, id, lbl) {
  return `<button class="team cr-offer${id ? '' : ' stay'}" data-sign="${id}">${jerseyRated(t)}<span class="tname" data-fit>${esc(listName(t))}</span>${ratedStars(t)}<span class="lbl" data-fit="wrap">${esc(lbl)}</span></button>`;
}
function renderCareerMove() {
  const cr = career, team = careerTeamFor(cr, 'league'), cat = careerCat(cr), body = $('ce-body');
  $('ce-shirt').innerHTML = careerShirt(team, cr.num, 'big');
  $('ce-eyebrow').textContent = careerEyebrow(cr);
  $('ce-title').textContent = T_('Transfer Window'); $('ce-title').classList.remove('gold');
  $('ce-line').textContent = T_('Overall {0}', careerOverall(cr.skills)) + ' · ' + T_('Pick Your Club for Year {0}', cr.year + 1);
  const offers = (cr.offers || []).map(careerClubById).filter(Boolean);
  body.innerHTML = `<div class="cr-offers" style="--n:${offers.length + 1}">${offers.map(t => careerOfferHtml(catSide(t, cat), t.id, T_(careerLeagueName(careerListOf(t).key)))).join('')}${careerOfferHtml(team, '', T_('Stay'))}</div>`;
  let armed = null;                                  // the offer tapped once: a new club takes a second tap, as Start New Career does (there is no way back from it). Stay is one tap
  for (const b of body.querySelectorAll('[data-sign]')) b.addEventListener('click', e => {
    if (careerHeld(e)) return;
    if (b.dataset.sign && armed !== b) {
      if (armed) { armed.classList.remove('ask'); armed.lastElementChild.textContent = armed.dataset.lbl; }
      armed = b; b.classList.add('ask'); b.dataset.lbl = b.lastElementChild.textContent; b.lastElementChild.textContent = T_('Tap Again to Sign'); careerFit(body); confirmArm();
      return;
    }
    if (b.dataset.sign && confirmSoon()) return;
    careerOpen(careerSign(b.dataset.sign));
  });
  $('ce-act').innerHTML = '';
}
/* Start New Career wipes the career and its trophies, so it takes a second tap, as Start Fresh does. It is in My Career, under the Journal, and
   not on the screens between phases (the owner, 26 Dec 2026: "Strange place to have it constantly able to quit"), but for the one where
   Continue is locked: the end of a free first season, where another first season is the only free way on (storeSeasonFree, src/store.js). */
function careerEndLock() { const locked = !storeHas('career'); $('ce-new').hidden = !locked; $('ce-row').classList.toggle('one', !locked); }   // and as the Full Game arrives, or goes, with that screen up (storeRefresh)
function careerRestartOff() { careerRestartArmed = false; $('cr-reset').textContent = $('ce-new').textContent = T_('Start New Career'); }
function careerRestart(b = $('ce-new')) {
  if (!careerRestartArmed) { careerRestartArmed = true; confirmArm(); b.textContent = T_('Tap Again to Start New Career'); return false; }
  if (confirmSoon()) return false;                         // a quick double tap only asks (CONFIRM, ui-menus.js)
  careerRestartArmed = false; careerEnd(); careerNewOpen();
  return true;
}
for (const id of ['cr-reset', 'ce-new']) $(id).addEventListener('click', e => { if (careerHeld(e)) careerRestartOff(); else careerRestart($(id)); });   // a held press never leaves it armed
$('ce-back').addEventListener('click', e => { if (!careerHeld(e)) goHome(); });

/* the first controller press lands on the screen's main action: his own club on the club screen, Stay in the transfer window (a
   mashed button never signs him anywhere), the first country at a call-up */
Object.assign(DEFAULT_FOCUS, { 's-career-draw':() => $('cd-back'), 's-career-new':() => $('cn-go'), 's-career':() => $('cr-play'), 's-career-train':() => $('ct-list').querySelector('.btn'), 's-career-end':() => $('ce-go') || $('ce-body').querySelector('.stay') || $('ce-body').querySelector('.team') });

function sevenBrief(cr){
  const a=cr.path,n=cr.num;
  return '<div class="seven-brief"><span class="lbl" data-fit>'+esc(sevenAssessment(cr)?T_('National trial today'):a.trial?(a.review?T_('Trial complete'):T_('One-match trial')):a.captain&&careerWhere(cr)==='league'?T_('Club captain'):sevenStatus(cr))+
    ' · '+esc(T_('{0}/5 form',sevenHits(a)))+'</span><b>'+esc(T_(SEVEN[n][2]))+'</b></div>';
}
function sevenOpen(journal=false,pick=0){
  const cr=career;if(!cr||!careerAhead(cr))return;
  if(!cr.path){sevenMigrate(cr);save();}
  const a=cr.path,box=$('seven-detail'),list=$('seven-list'),n=pick||cr.num,t=cr.totals;
  careerRestartOff();
  $('cr-reset').hidden=Number(journal)!==1;
  $('seven-head').textContent=(cr.name||cr.club.name)+' · '+T_(SEVEN[cr.num][0])+' · '+T_('Year {0}',cr.year);
  [...$('seven-tabs').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===Number(journal))));
  const split=list.closest?.('.seven-split');
  split?.classList.toggle('awards-open',journal===2||journal===3);
  split?.classList.toggle('reading',journal===3);
  if(journal===3){
    const story=scrapbook(cr,list);box.innerHTML='';careerShow('s-seven');openCutting(a,story);return;
  }
  if(journal===2){
    awardPanel(list);box.innerHTML='';careerShow('s-seven');return;
  }
  if(journal){
    list.innerHTML='<div class="seven-log">'+(a.log.length?a.log.slice().reverse().map(v=>'<p>'+esc(sevenLogText(v))+'</p>').join(''):'<p>'+esc(T_('Your first match and decisions will appear here.'))+'</p>')+'</div>';
    const said=[a.form.length?T_('{0} targets met in {1} recent games.',sevenHits(a),a.form.length):T_('No appearances yet.'),a.captain&&T_('Club captain.'),
      a.route==='camp'?T_('Regional camp.'):a.route==='club'&&T_('Club pathway.')].filter(Boolean);   // each sentence and its space, as it always was
    box.innerHTML='<p class="eyebrow">'+esc(sevenStatus(cr))+'</p><h3>'+esc(TN_(t.matches,'{0} match','{0} matches'))+' · '+esc(TN_(a.caps,'{0} cap','{0} caps'))+'</h3>'+
      '<p>'+esc(T_('{0} tries · {1} tackles · {2} goals',t.tries,t.tackles,t.goals))+'</p>'+
      '<p>'+esc(said.map(v=>v+' ').join(''))+'</p>'+
      '<p>'+esc(T_('Earn a call-up at 80 overall or pass a trial in the final league round from match 10. You need 68 overall, that match’s target and {0} targets met in the last 5. Regional camp lowers this to 3. A tour needs 5 caps and 88 overall.',a.route==='camp'?'3':'4'))+'</p>'+
      '<div class="cr-traits">'+careerTraitChips(cr)+'</div>';
  }else{
    const button=(id,v)=>'<button class="btn" id="'+id+'">'+esc(v)+'</button>';
    list.innerHTML='<div class="seven-roles">'+SEVEN.slice(1).map(([name],i)=>'<button class="btn" data-shirt="'+(i+1)+'" aria-pressed="'+(i+1===n)+'">'+(i+1)+' · '+esc(T_(name))+(cr.num===i+1?' ✓':'')+'</button>').join('')+'</div>';
    for(const el of list.querySelectorAll('[data-shirt]'))el.addEventListener('click',()=>sevenOpen(false,+el.dataset.shirt));
    const r=SEVEN[n], games=a.games[n-1];
    const skill=(careerSkills().find(([k])=>k===r[3])||[r[3],r[3]])[1];   // the skill's own name, in lower case: power
    box.innerHTML='<p class="eyebrow">'+esc(n===cr.num?T_('Current position'):n===a.second?T_('Secondary position'):T_('Position##playing position'))+' · '+esc(T_('{0} played##matches in a position',games))+'</p><h3>'+esc(T_(r[0]))+'</h3>'+
      '<p>'+esc(T_('{0}. Meeting your target earns up to +2 {1}.##a position’s target, then a skill in lower case',T_(r[2]),T_(skill).toLowerCase()))+'</p>'+
      (a.last?'<p class="seven-last">'+esc(sevenLastText(a.last))+'</p>':'')+
      (a.trial?'<p>'+esc(T_('{0} to {1}##from one position to another',T_(SEVEN[a.trial][0]),T_(SEVEN[cr.num][0])))+'</p>'+
        (a.review?button('seven-keep',T_('Keep {0}##a position',T_(SEVEN[cr.num][0]))):'')+button('seven-return',a.review?T_('Return to {0}##a position',T_(SEVEN[a.trial][0])):T_('Cancel trial')):
      n===cr.num?'<p>'+esc(T_('Pick a different shirt to try it for a match or switch permanently. You keep all your skills.'))+'</p>':
      button('seven-test',T_('Try for one match'))+button('seven-switch',T_('Switch position')));
    function bind(id,fn){
      const el=$(id);if(el)el.addEventListener('click',()=>{fn();careerOpen();});
    }
    if(a.trial){
      if(a.review)bind('seven-keep',()=>sevenDecide(cr,true));
      bind('seven-return',()=>sevenDecide(cr,false));
    }else if(n!==cr.num){
      bind('seven-test',()=>sevenChange(cr,n,true));
      bind('seven-switch',()=>sevenChange(cr,n));
    }
  }
  careerShow('s-seven');
  if(pick){const target=list.querySelector('[aria-pressed="true"]');if(target)setFocus(target);}
}
$('cr-player').addEventListener('click',e=>{if(!careerHeld(e))sevenOpen();});
$('seven-back').addEventListener('click',careerOpen);
[...$('seven-tabs').children].forEach((el,i)=>el.addEventListener('click',()=>sevenOpen(i)));
DEFAULT_FOCUS['s-seven']=()=>$('seven-list').querySelector('[aria-pressed="true"]')||$('seven-back');
