/* =========================================================
   The profile: who is playing (the owner, 2026-11-11: "Profile setup for a new user? Allows them to create the avatar, gender
   (male/female/na), club and set age group (mini, junior, adult)"). Kept on this device, in the save's own profile field
   (cleanProfile): the age group, the gender and the player's look. The club is My Team's, as ever (settings.myClub and myNat). No name
   and nothing else is asked. The gender is no question of its own (the owner, 2026-12-17: "when the player sets their character, they set
   the sex then, and it's done then, rather than upfront upon registration"): Your Look's Body row, Male | Female, sets it, on the setup
   and from My Profile alike (profileLookPicked, profileSetupEnd), and nothing else does.

   First launch only (profileFirst: no save at all, never a save that exists, the demo, the tools or the app's copy of a save put back):
   a short setup before the home, one step a screen, each with Skip and Back (none on the first, which has nothing before it), and Done
   at the end: Age Group, Difficulty (1.10: Kids | Easy | Normal | Hard, the age group's level marked), Club (the team screen in its
   one-side mode, pickMode 'setup': the whole ladder, My Clubs and Favourites, clubs only, opened on its Filter at the top with nothing
   chosen, or on a team link's club: 1.10) and Your Look (New Player's builder: src/ui-career.js, lookFor 'setup'). Nothing is set until it
   ends or the player takes Play a Quick Match, on Difficulty. On the full setup route, a step skipped, or every step, keeps the game's own defaults, and a Club skipped is no club (1.10). Everyone else, and anyone later, reaches the same answers on My
   Profile, from Change on Team and Settings' Team tab (My Team's row): the age group as a row, Change Look (the Body row in it), and My
   Team's Change, its old job, one press on.

   What an answer sets (profileCat, profileLevel), once, when it is given: nothing locks, and the level and My Team stay changeable as
   ever without rewriting the age group or the gender. Once the two decide the category (profileDecides) the team screen has no Men |
   Women | Minis but on 2 Players (the owner, 2026-11-11: "don't include on the team selection page the filter for age"). Before a player is
   made there is no gender: the game plays Men, its own default, and the switch is there to play Women or Minis.
   - Mini: the Kids level (as the Kids button does) and Minis, the mixed side. Junior: Easy, the Kids level off. Adult: Normal, off.
     Junior and Adult play Men for Male, Women for Female. Not Say is no longer offered, but a save from when it was keeps it until Male or
     Female is picked on Your Look: mixed wherever the game is (Minis, through MIXED_THROUGH), otherwise Men. An answer left blank keeps the side as it is (profileCat): a gender alone never moves a side off
     Minis, an age group alone never moves one between Men and Women. Leaving the Kids level from here asks no grown-up check (2026-11-14);
     a Mini leaving Mini is asked Leave Minis? first, as on the Difficulty row (minisAsk, kids.js). A row already chosen, pressed again on My Profile, sets nothing again.
   - Club: My Team's club, and My Team's country from the club's where the ladder knows it (an England club, England), else as it was.
   - Gender: Career's New Player starts on Men or Women by it (none, or an old Not Say, follows the category), on the profile's look.
   - The look: the body, build, skin, hair colour and hair style. It stands in My
     Team's box on the home in My Team's kit (profileHomePic), and in every match you play, Quick Match, Championship and the cups,
     one man of your side wears it (profileYou: the fly-half, No. 5). A career keeps its own player. Never AI v AI, the demo, Two
     Player or a tool's match. Drawing only (lookOf, src/looks.js): no random number and nothing in a match moves for it. His face,
     skin and hair always; his body follows the side, so a men's side never draws a female body nor a women's side a male one, bar
     the mixed Minis, where it is his own.
   ========================================================= */
const PROFILE_AGES = [{ id:'mini', name:K_('Mini'), get line() { return T_('Up to {0}##ages', MIXED_THROUGH); }, k:'#5fd38a', h:0.66 }, { id:'junior', name:K_('Junior'), get line() { return T_('{0} to 17##ages', MIXED_THROUGH + 1); }, k:'#5fb8ff', h:0.83 }, { id:'adult', name:K_('Adult'), get line() { return T_('18 and Over'); }, k:'#ff9f43', h:1 }];   // the Mini band is the mixed one (MIXED_THROUGH, data.js), so the two never part
const PROFILE_GENDERS = ['male', 'female', 'na'];           // what a save may hold: na is the Not Say of a save from when it was asked (to 2026-12-17), kept as it was and no longer offered
const PROFILE_BODIES = [K_('Male'), K_('Female')];                 // Your Look's Body row: look.g 0 or 1, and the gender with it (profileSexOf)
const profileSexOf = look => PROFILE_GENDERS[look && look.g === 1 ? 1 : 0];
const PROFILE_NUM = 5;                                      // the shirt that wears your look in a match: the fly-half, at the heart of the play (traits.js names the sevens shirts)
/* Your Union and Your Name first (20 Dec 2026, the owner's choice for several players: "Player name" and "Language and union" steps, so
   each player's setup starts in their own language and the picker can tell them apart). Your Union is Settings' Union card's words and
   jerseys; a union in another language loads the page again there and goes on at Your Name (profileDraft). */
const PROFILE_STEPS = [{ id:'union', title:K_('Your Union##the rugby union the player plays under') }, { id:'name', title:K_('Your Name') }, { id:'age', title:K_('Age Group') }, { id:'level', title:K_('Difficulty') }, { id:'club', title:K_('Pick Your Club') }, { id:'look', title:K_('Your Look') }];
const profileAt = id => PROFILE_STEPS.findIndex(s => s.id === id);   // a step's place by its name, so Back, Skip and the dots follow the order
/* The setup's Difficulty (1.10, the owner, 2026-11-16: "Difficulty level needs setting at the start too"; on the mock-ups, Build With Hard):
   Kids | Easy | Normal | Hard, the Difficulty row's four in its order (kidsSegSet's index), in equal quarters. Every level on one ground
   (the pitch's --rule-hi) with chalk balls, so no level reads as an age group's card: the count of balls carries the level, one to four.
   Hard carries the game's lock on the free tier and opens the Unlock card (storeGate('hard')), as the Difficulty row's Hard does. */
const PROFILE_LEVELS = [{ id:'kids', name:K_('Minis'), n:1, k:'var(--rule-hi)' }, { id:'easy', name:K_('Juniors'), n:2, k:'var(--rule-hi)' }, { id:'normal', name:K_('Adults'), n:3, k:'var(--rule-hi)' }, { id:'hard', name:K_('Professional'), n:4, k:'var(--rule-hi)' }, { id:'international', name:K_('International'), n:5, k:'var(--rule-hi)' }];
/* The level an age group suggests, marked and focused as the step opens until one is picked: Mini Kids, Junior Easy, Adult (or no age
   group) Normal. Skip keeps it: the age group sets it as ever (profileSet). */
const profileSuggest = age => PROFILE_LEVELS[profileLevel(age) ?? 2].id;
const profileKnows = (list, v) => list.some(o => o.id === v);
/* A look as the profile keeps it: careerLook's (src/career.js) fields and checks, the body by the gender (an old Not Say, or none: its own,
   Male unless it says Female). */
function profileLookClean(l, gender) {
  const c = l && typeof l === 'object' && !Array.isArray(l) ? cleanLook(l) : {};
  const g = gender === 'female' ? 1 : gender === 'male' ? 0 : c.g === 1 ? 1 : 0;
  return { ...careerLook(l, g ? 'women' : 'men'), g };
}
/* The save's profile field, read back: each answer one the game knows or null, the look checked; anything else dropped. */
function cleanProfile(p) {
  const out = { age:null, gender:null, look:null };
  if (!p || typeof p !== 'object' || Array.isArray(p)) return out;
  if (profileKnows(PROFILE_AGES, p.age)) out.age = p.age;
  if (PROFILE_GENDERS.includes(p.gender)) out.gender = p.gender;
  if (p.look && typeof p.look === 'object' && !Array.isArray(p.look)) out.look = profileLookClean(p.look, out.gender);
  const name = typeof p.name === 'string' && typeof nameText === 'function' ? nameText(p.name, PLAYER_NAME) : '';
  if (name) out.name = name;                                 // the player's first name or nickname (20 Dec 2026, several players): only where one was given, so a profile without one reads as it did
  return out;
}
const profileSaved = () => {                                 // saved only once something is set; the name only once there is one, so a save without one writes as it did
  if (!(profile.age || profile.gender || profile.look || profile.name)) return undefined;
  const out = { age:profile.age, gender:profile.gender, look:profile.look ? { ...profile.look } : null };
  if (profile.name) out.name = profile.name;
  return out;
};
/* The category an answer gives: Minis for a Mini (mixed, whoever plays), else Women for Female and Men for Male and Not Say; null with
   neither known. An answer missing keeps the side the player is on (cur, settings.cat), so a category picked is never overwritten by a
   question left blank: with no age group, Minis stays Minis (they are mixed, so a gender alone never moves a side off them, nor brings
   Contact Games back); with no gender, a Junior or an Adult keeps Men or Women, and only Minis moves (to Men). A first launch starts on
   Men, so there a step skipped plays Men, as the table in README's Profile says. */
function profileCat(age, gender, cur) {
  if (age === 'mini') return 'minis';
  if (!age && !gender) return null;
  if (!age && cur === 'minis') return 'minis';
  if (gender) return gender === 'female' ? 'women' : 'men';
  return cur === 'women' ? 'women' : 'men';
}
/* The category the profile decides, or null while it decides none: Minis for a Mini, else Men or Women by the gender (Not Say Men), once
   both are given. With an answer missing (a setup skipped, a save from before the profile) the team screen keeps Men | Women | Minis and
   the category picked there (pickCatFixed, src/ui-menus.js). */
function profileDecides() { return profile.age === 'mini' || (profile.age && profile.gender) ? profileCat(profile.age, profile.gender, settings.cat) : null; }
const profileLevel = age => (age === 'mini' ? 0 : age === 'junior' ? 1 : age === 'adult' ? 2 : null);   // the Difficulty row's button: Kids | Easy | Normal (kidsSegSet, kids.js)
/* An age group and a gender given: the level and the category they set, then then(). It switches at once, with no grown-up check (the
   owner, 2026-11-14: kids.js); only a Mini leaving Mini is asked Leave Minis? first (minisAsk), and Keep Minis sets nothing. */
function profileSet(age, gender, o) {
  const lvl = o && o.level === false ? null : o && typeof o.level === 'number' ? o.level : profileLevel(age), cat = profileCat(age, gender, settings.cat);
  const go = () => {
    if (lvl != null) kidsSegSet(lvl);
    if (cat) settings.cat = cat;
    profile.age = age; profile.gender = gender;
    if (profile.look) profile.look = profileLookClean(profile.look, gender);   // the body follows a gender given
    save();
    if (o && o.then) o.then(true);
  };
  if (minisOn() && age !== 'mini') minisAsk(go, () => { if (o && o.then) o.then(false); });
  else go();
}
/* The club's country, where the ladder knows it: its group's (pickHome), else its list's. null for a team you made, My League's sides and
   anything else, which leave My Team's country as it was. */
function profileNatOf(t, group) {
  if (!t || t.custom || isNation(t)) return null;
  const at = group && group.home && NATIONS.some(n => n.id === group.home) ? group.home : null;
  if (at) return at;
  const l = TEAM_LISTS.find(x => x.tier > 0 && x.teams.includes(t)), id = l ? pickHome(l.key, t) : null;
  return id && NATIONS.some(n => n.id === id) ? id : null;
}
/* A look to start from where there is none: the default, on the gender's body, a Long Bob on a female one (it reads as hers from the front,
   where Short would not). */
function profileLookStart(gender) { const g = gender === 'female' ? 1 : 0; return { ...CAREER_LOOK, g, style:g ? 11 : CAREER_LOOK.style }; }
/* Career's New Player starts here, on the profile's look with the career's body: Men or Women by the gender. With none (no player made yet),
   or an old save's Not Say, it follows the category: Women only where it is Women. My Profile's first look starts on it too. */
function profileCareerCat() {
  const g = profile.gender;
  return g === 'female' || (g !== 'male' && settings.cat === 'women') ? 'women' : 'men';
}
function profileCareerLook(cat) { return { ...(profile.look ? careerLook(profile.look, cat) : CAREER_LOOK), g:cat === 'women' ? 1 : 0 }; }

/* ---------- your player in a match ---------- */
/* startMatch asks this once the match is made (src/ui-match.js): the man of your side who wears your look, or null. A match you play
   against the computer only (never Two Player, AI v AI, the demo, a drill or a tool's match, which never come through startMatch with a
   human side), and never a career's, whose side brings its own player (its squad). His face, skin and hair are yours; the body is the
   side's: 0 on a men's side, 1 on a women's, yours on a mixed one (Minis). Read by lookOf (src/looks.js) only, so it is drawing and
   nothing else. */
function profileYou() {
  if (!M || !profile.look || M.two || M.auto || M.demo || practice) return null;
  const t = M.side.findIndex(s => s.human), nat = t >= 0 ? M.nat[t] : null;
  if (!nat || Array.isArray(nat.squad)) return null;
  const side = teamSide(nat), L = profile.look;
  return { team:t, n:PROFILE_NUM, look:{ skin:L.skin, hair:L.hair, style:L.style, b:L.b, g:side === 'mixed' ? L.g : side === 1 ? 1 : 0 } };
}

/* ---------- the pictures ---------- */
/* A figure for an age group's card, in the card's colour: a player at its height. */
function profileFigure(x, s) {
  return `<g transform="translate(${x} 64) scale(${s})"><circle cx="0" cy="-52" r="7"/><path d="M-7 -54 Q-6 -62 0 -62 Q6 -62 7 -54 Q3 -57 0 -57 Q-3 -57 -7 -54Z"/><path d="M-10 -42 Q0 -45 10 -42 L18 -33 L13 -28 L9 -32 L9 -19 L-9 -19 L-9 -32 L-13 -28 L-18 -33Z"/><path d="M-9 -20 H9 L10 -11 H2 L0 -14 L-2 -11 H-10Z"/><path d="M-8 -12 h5 v11 h-5z M3 -12 h5 v11 h-5z"/></g>`;
}
/* A level's picture: a real pile of the game's ball (its -35 degree lie, the laces in the ground's colour), each ball as wide as a figure:
   one; two side by side; two with one on top; and Hard's, one more on top of that. The bottom row sits on the figures' foot line (y 63).
   Every level's picture has the one viewBox, tall enough for Hard's pile, so a ball is the same size on all four cards. */
const PROFILE_BALL_AT = { 1:[[24, 48]], 2:[[7, 48], [41, 48]], 3:[[7, 48], [41, 48], [24, 24]], 4:[[7, 48], [41, 48], [24, 24], [24, 0]], 5:[[7, 48], [41, 48], [7, 24], [41, 24], [24, 0]] };
function profileBalls(n) {
  return PROFILE_BALL_AT[n].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-35)"><ellipse rx="20" ry="11.8" stroke="var(--k)" stroke-width="2.5"/><path d="M-9 0h18M-4.5 -3.8v7.6M0 -3.8v7.6M4.5 -3.8v7.6" fill="none" stroke="var(--k)" stroke-width="2.6" stroke-linecap="round"/></g>`).join('');
}
function profilePic(kind, o) {
  if (kind === 'level') return `<svg viewBox="-13 -16 74 82" aria-hidden="true">${profileBalls(o.n)}</svg>`;
  return `<svg viewBox="0 0 48 66" aria-hidden="true">${profileFigure(24, o.h)}</svg>`;
}
/* Your player standing in kit t (the art's picture, artPreview), into canvas cv; false while the art is not in, or with no look. */
function profileDraw(cv, t, look) {
  if (!cv || !look || !t || typeof artPreview !== 'function' || typeof cv.getContext !== 'function') return false;
  try { return !!artPreview(cv, t, look); } catch (e) { return false; }
}
/* My Team's box on the home (myHome, src/ui-menus.js): your player in My Team's kit in place of its shirt, once there is a look and the
   art is in; the shirt as before otherwise. */
function profileHomePic(c) {
  const sh = $('my-shirt'), ready = !!profile.look && typeof artReady === 'function' && artReady();
  let drawn = false;
  if (ready) {                                             // the picture in the shirt's own tile, so it reads on any kit as the shirt does
    sh.innerHTML = '<canvas class="my-pic" width="68" height="148" aria-hidden="true"></canvas>';   // the art's standing player, cropped close (the preview's 126x158 holds him in 37 to 88 across and 27 to 157 down, a High Ponytail a little higher)
    drawn = profileDraw(sh.querySelector ? sh.querySelector('canvas') : null, c, profile.look);
    if (!drawn) sh.innerHTML = jersey(c);
  }
  sh.classList.toggle('me', drawn);
  return drawn;
}
/* The art came in (artInstall, src/render-art.js): the pictures waiting for it. */
function profileArtIn() {
  if (typeof playersArtIn === 'function') playersArtIn();   // Who's Playing?'s cards, any player's look, the one playing now's or not (src/ui-players.js)
  if (!profile.look) return;
  if (!$('s-home').hidden && typeof myHome === 'function') myHome();
  if (!$('s-profile').hidden) profileRender();
}

/* ---------- the setup, on a first launch ---------- */
let profileRun = null;                                     // the setup under way: its step (PROFILE_STEPS) and the answers so far, none set until it ends
const profileAuto = () => {                                // a person's first launch: a real page (not the tools' stand-in DOM, which has no body) that no automation drives (navigator.webdriver: Playwright)
  try { return !!(document.body && !(typeof navigator !== 'undefined' && navigator.webdriver)); } catch (e) { return false; }
};
/* boot.js asks this as the game starts: the setup, only with no save at all and only for a person. */
function profileBoot() {
  const d = profileDraftTake();
  if (d && profileAuto()) { profileSetupOpen(d); return; }  // the setup under way, loaded again in its union's language: on at Your Name
  if (profileFirst && profileAuto()) profileSetupOpen();
}
function profileSetupOpen(d) {
  profileRun = { step:0, union:d ? d.union : null, unionLive:!!d, name:null, age:null, gender:null, level:null, club:null, nat:null, link:typeof linkPending !== 'undefined' ? linkPending : null, lookDraft:null, lookBegun:false };   // link: a team link's club (linkBoot, src/ui-menus.js), the Club step's card until a club is picked. unionLive: the page is in the union picked, not yet kept
  if (typeof linkPending !== 'undefined') linkPending = null;
  profileFirst = false;                                    // the one time is spent: a link after this (hashchange, same tab) is asked as after any setup (linkBoot)
  profileStep(d ? profileAt('name') : 0);
}
/* Your Union in another language (20 Dec 2026): the setup is not kept anywhere but here, so before the page loads again in that language a
   draft of it goes into this tab's sessionStorage (tryline.setup: whose setup, the step to go on at, the union), never into the save. The
   next start takes it once (profileDraftTake); boot.js reads its union first (profileDraftUnion), so the page is in that language from the
   start. Nothing is kept of a setup left for the home (profileAbandon). With no sessionStorage the union is kept to the setup's end. */
const PROFILE_DRAFT = 'tryline.setup';
function profileDraftRead() {
  const raw = typeof playersSession === 'function' ? playersSession(PROFILE_DRAFT) : null;
  let d = null; try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
  const who = typeof playersOn === 'function' ? playersOn() || null : null;
  return d && typeof d === 'object' && unionOf(d.union) && (d.who || null) === who ? { union:d.union } : null;   // another player's draft (a change since) is no draft
}
const profileDraftUnion = () => { const d = profileDraftRead(); return d ? d.union : null; };
function profileDraftTake() {
  const d = profileDraftRead();
  if (typeof playersSession === 'function') playersSession(PROFILE_DRAFT, null);
  return d;
}
function profileDraftWrite(union) {
  if (typeof playersSession !== 'function') return false;
  const who = typeof playersOn === 'function' ? playersOn() || null : null;
  const text = JSON.stringify({ who, step:'name', union });
  return playersSession(PROFILE_DRAFT, text) === text && playersSession(PROFILE_DRAFT) === text;   // read back: a full or refused sessionStorage is none
}
/* The setup left for the home with its union's language on the page but not kept: the page loads again in the save's own (quietly). */
function profileAbandon() {
  if (typeof playersSession === 'function') playersSession(PROFILE_DRAFT, null);
  if (typeof playersQuiet === 'function') playersQuiet();
  langReload();
}
const profileSetupCat = () => (profileRun ? profileCat(profileRun.age, profileRun.gender, settings.cat) || settings.cat : settings.cat);   // the team screen's category while it is the setup's Club
/* The setup's Club opens on the club picked (coming back to it), else a team link's (#club=farnham: linkBoot, src/ui-menus.js), on its card
   with Pick Farnham; else on nothing: the Filter at its top (1.10: no club is ever offered by default). */
const profileSetupClub = () => (profileRun ? profileRun.club || profileRun.link : null) || null;
function profileStep(i, focus) {
  const R = profileRun; if (!R) return;
  R.step = clamp(i, 0, PROFILE_STEPS.length - 1);
  const st = PROFILE_STEPS[R.step];
  if (st.id === 'club') {
    openTeams('setup');
    if (profileSetupClub()) { profileFocus(null, pickEl(0, 'pick')); return; }   // from the keyboard on the card, so the arrow keys step the clubs and Enter picks (the team screen's own keys)
    pickFilter(0, '', { dev:profileDev(), from:'sheet', top:true });   // nothing to open on: the Filter at its top, in the step (Search Clubs, then Area | Country | League | Clubs)
    return;
  }
  if (st.id === 'look') {
    if (!R.lookDraft) { R.lookDraft = profileLookStart(R.gender); profileStyleOwn = false; }
    careerLookOpen('setup');
    return;
  }
  profileHead(R);
  if (st.id === 'union' || st.id === 'name') { profileStepWords(R, st.id, focus); return; }
  $('su-why').hidden = true; $('su-opts').classList.remove('su-unions', 'su-named');
  const opts = st.id === 'age' ? PROFILE_AGES : PROFILE_LEVELS, now = st.id === 'level' ? R.level || profileSuggest(R.age) : R[st.id];   // the level the age group suggests is the card marked, until one is picked
  $('su-opts').classList.toggle('su-lvl', st.id === 'level');   // the levels: four quarters, chalk balls
  $('su-opts').innerHTML = opts.map(o => `<button class="btn su-opt" data-v="${o.id}" aria-pressed="${o.id === now}" style="--k:${o.k}"><span class="su-pic">${profilePic(st.id, o)}</span><span class="su-word">${esc(T_(o.name))}</span>${o.line ? `<span class="su-line">${esc(o.line)}</span>` : ''}</button>`).join('');
  for (const b of $('su-opts').querySelectorAll('[data-v]')) { b.addEventListener('click', () => profileAnswer(b.dataset.v)); if (['hard', 'international'].includes(b.dataset.v) && typeof storeMark === 'function') storeMark(b, 'hard'); }   // Hard: the game's lock on the free tier
  showScreen('s-setup'); $('s-setup').scrollTop = 0;
  profileFocus($('s-setup'), focus || DEFAULT_FOCUS['s-setup']());
}
/* The setup's top, on every step drawn here: where it is, the title, Back (none before the first step; for a player just added, Cancel there,
   which puts back the player who added them: playersCancel, src/players.js), and Skip (Next once a name is typed). */
function profileHead(R) {
  const st = PROFILE_STEPS[R.step], fresh = typeof playersFresh === 'function' && playersFresh();
  $('su-step').innerHTML = profileDots(R.step);
  $('su-title').textContent = T_(st.title);
  $('su-quick').hidden = st.id !== 'level';
  $('su-back').disabled = !R.step && !fresh;               // nothing before the first step: its slot kept empty (the title stands where it does on every step), and Skip the one way on
  $('su-back').textContent = !R.step && fresh ? T_('Cancel') : T_('Back');
  $('su-skip').textContent = st.id === 'name' && R.name ? T_('Next') : T_('Skip');
}
/* A player's name as typed, cleaned (nameText), and whether it may be kept: the name check Career's First Name has (nameOk, src/names.js).
   20 Dec 2026, the review: with none here, a name Career refuses was kept, shown on Who's Playing? and the Team tab, and then put in
   Career's First Name only for Start Career to refuse it. A name refused says Let's try a different name. where Kept on This Phone (or
   Kept on This Device: profileKept) was, as Career's does, and is not kept. */
/* Where the name is kept, the line under Your Name's box and My Profile's Name (20 Dec 2026, the owner: "Say Kept on This Phone". The
   save goes into the phone's own backup, iCloud or a computer, with everything else on it, so the old Kept on This Device Only was
   untrue). In the iPhone app (nativeOn, src/native.js) it is the phone; on the web, where it may be a computer, the device. */
function profileKept() { return typeof nativeOn === 'function' && nativeOn() ? T_('Kept on This Phone') : T_('Kept on This Device'); }
function profileNameOf(v) { const n = nameText(v, PLAYER_NAME); return { n, ok:!n || typeof nameOk !== 'function' || nameOk(n) }; }
/* Your Union: the unions as Settings' card has them, each in its own shirt and its own name (never a crest or a flag), the one the game is
   in marked. Your Name: one box for a first name or a nickname, kept on this phone or device (profileKept), and nothing else asked. */
function profileStepWords(R, id, focus) {
  const o = $('su-opts');
  o.classList.remove('su-lvl'); o.classList.toggle('su-unions', id === 'union'); o.classList.toggle('su-named', id === 'name');
  $('su-why').hidden = false;
  if (id === 'union') {
    const now = R.union || unionId;
    $('su-why').textContent = T_('Sets the game\'s language, the wind in miles or kilometres, and the advice in For Grown-Ups.');   // Settings' Union card's own line (index.html .lang-why)
    o.innerHTML = UNIONS.map(u => `<button class="btn su-opt su-union" data-v="${u.id}" lang="${u.lang}" translate="no" aria-pressed="${u.id === now}">${jersey(unionKit(u))}<span>${esc(u.name)}</span></button>`).join('');
    for (const b of o.querySelectorAll('[data-v]')) b.addEventListener('click', () => { if (!confirmSoon()) profileAnswer(b.dataset.v); });
  } else {
    $('su-why').textContent = profileKept();
    o.innerHTML = `<input id="su-name" class="inp" type="text" maxlength="12" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-labelledby="su-title" aria-describedby="su-why" placeholder="${esc(T_('First Name or Nickname'))}">`;
    const inp = $('su-name');
    inp.value = R.name || (typeof profile !== 'undefined' && profile.name) || '';
    const keep = () => { if (profileRun !== R) return true; const k = profileNameTake(R); profileHead(R); return k; };
    inp.addEventListener('input', () => { if (!inp.isComposing) { $('su-skip').textContent = inp.value.trim() ? T_('Next') : T_('Skip'); $('su-why').textContent = profileKept(); } });
    inp.addEventListener('change', keep);
    inp.addEventListener('compositionend', keep);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (keep() && profileRun === R) profileStep(R.step + 1); } });
  }
  showScreen('s-setup'); $('s-setup').scrollTop = 0;
  profileFocus($('s-setup'), focus || DEFAULT_FOCUS['s-setup']());
}
/* Your Name's box read into the setup: true when the name may be kept (none is fine), else the note in place of Kept on This Phone,
   the box focused, and no name kept. */
function profileNameTake(R) {
  const inp = $('su-name'); if (!inp) return true;
  const { n, ok } = profileNameOf(inp.value);
  R.name = ok ? n || null : null;
  if (!ok) { $('su-why').textContent = T_(NAME_SAY); if (inp.focus) inp.focus(); }
  return ok;
}
/* Where the setup is: a short bar a step, the steps done dimmer, this one bright, the rest faint; read out as 2 of 4. A picture, not the
   words of a lesson (the game's own rule for what a child reads: tools/training.mjs). */
function profileDots(i) {
  return `<span class="su-dots" role="img" aria-label="${T_('{0} of {1}', i + 1, PROFILE_STEPS.length)}">${PROFILE_STEPS.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</span>`;
}
/* The device the setup answers to: a controller where it was the last ('pad'), the keyboard where it was ('kb'), or where the last press was
   a key, as the team screen's own Filter reads it (pickFilter); else a finger. 20 Dec 2026, the review: Enter and Tab are no game keys, so
   someone using only Enter left the hints on touch (lastDev, src/input-touch.js), each step's focus went to the screen, not its first choice,
   and the setup's Club opened the Filter for a finger, not with the cursor in Search Clubs. As on main, and more often with a union in
   another language, whose page loads again (lastDev starts at touch) */
function profileDev() {
  const dev = typeof lastDev !== 'undefined' ? lastDev : 'touch';
  return dev === 'pad' ? 'pad' : dev === 'kb' || (typeof lastPress !== 'undefined' && lastPress === 'key') ? 'kb' : 'touch';
}
/* A screen of the profile's shown: the keyboard's focus on its first choice where the keyboard was used last (a controller's ring too, where
   it was the controller), else on the screen itself, so the arrow keys work from the start and nothing looks chosen for a finger. */
function profileFocus(scr, to) {
  const dev = profileDev();
  if (to && dev !== 'touch' && typeof to.focus === 'function') { to.focus({ preventScroll:true }); if (dev === 'pad') setFocus(to); return; }
  if (scr && typeof scr.focus === 'function') scr.focus({ preventScroll:true });
}
DEFAULT_FOCUS['s-setup'] = () => ($('su-opts').querySelector && ($('su-opts').querySelector('[aria-pressed="true"]') || $('su-opts').querySelector('[data-v]') || $('su-opts').querySelector('#su-name'))) || $('su-skip');
function profileAnswer(v) {
  const R = profileRun; if (!R) return;
  const st = PROFILE_STEPS[R.step];
  if (st.id === 'union') { profileUnion(R, v); return; }
  if (st.id === 'age' && profileKnows(PROFILE_AGES, v)) { if (R.age !== v) R.level = null; R.age = v; }   // a new age group: its own level suggested again, a level picked for the old one cleared
  else if (st.id === 'level' && profileKnows(PROFILE_LEVELS, v)) {
    const go = () => { if (profileRun !== R) return; R.level = v; profileStep(R.step + 1); };
    if (['hard', 'international'].includes(v) && !storeGate('hard', () => profileAnswer(v))) return;   // Hard is in the Full Game: the Unlock card, and the step as it was
    if (R.age === 'mini' && v !== 'kids') { minisAsk(go); return; }   // a Mini off Kids is asked Leave Minis?, as on the Difficulty row; Keep Minis: the step as it was, Kids marked
    go(); return;
  }
  else return;
  profileStep(R.step + 1);
}
/* A union picked on Your Union: the one the game is in, or another in the same language, goes on at once (unionSet: the wind's units and
   the advice with it, the words the same); one in another language loads the page again in it, on at Your Name (profileDraft). */
function profileUnion(R, v) {
  const u = unionOf(v); if (!u) return;
  if (v === unionId || u.lang === union().lang) { R.union = v; if (v !== unionId) unionSet(v); profileStep(R.step + 1); return; }
  R.union = v;
  if (profileDraftWrite(v)) { if (typeof playersQuiet === 'function') playersQuiet(); profileRun = null; langReload(); return; }
  profileStep(R.step + 1);                                 // no sessionStorage: kept to the setup's end, and the page loads again in it then
}
function profileSkip() {                                   // this step left unanswered: what it would set stays as it was
  const R = profileRun; if (!R) return;
  const st = PROFILE_STEPS[R.step];
  if (st.id === 'look') { profileSetupEnd(!!R.lookBegun); return; }   // a look begun is never thrown away (Skip is not shown once it is: profileLookPicked)
  if (st.id === 'club') { R.club = null; R.nat = null; }
  else if (st.id === 'name') { if (!profileNameTake(R)) { profileHead(R); return; } }   // Next with a name typed, Skip with none; a name refused stays, saying so
  else if (st.id === 'union') { R.union = R.union || null; }   // Skip: the union the game is in, kept as no choice
  else R[st.id] = null;
  profileStep(R.step + 1);
}
function profileBack() {                                   // the step before, its answer kept; none before the first, but Cancel for a player just added
  const R = profileRun; if (!R) return;
  if (!R.step) { if (typeof playersFresh === 'function' && playersFresh() && playersCancel()) { profileRun = null; playersSession(PROFILE_DRAFT, null); } return; }   // refused (playersSay says so): the setup stays
  if (PROFILE_STEPS[R.step].id === 'name') { const inp = $('su-name'); if (inp) { const { n, ok } = profileNameOf(inp.value); R.name = ok ? n || null : null; } }   // a name refused is not kept going back
  profileStep(R.step - 1, null);
}
/* The setup's Club (the team screen, pickMode 'setup'): the club picked, its country with it where the ladder knows it, then Your Look. */
function profileClubPick(t, group) {
  const R = profileRun; if (!R || !t || t.act) return;
  R.club = t; R.nat = profileNatOf(t, group);
  profileStep(profileAt('look'));
}
/* The setup's answers set, then then(): every one given, the player made with them (withLook), whose sex is the gender. With no player
   made there is no gender, so the side stays as it was: Men, or Minis for a Mini. */
function profileSetupSet(R, withLook, then, stay) {
  profileRun = null;
  if (R.name) profile.name = R.name;                       // Your Name: kept on this device (the save), never asked again
  let reload = false;
  if (R.union && unionOf(R.union)) {                       // Your Union, as Settings' card keeps it: the device's own is no choice at all
    if (R.union === unionDevice()) delete settings.union; else settings.union = R.union;
    reload = !stay && unionOf(R.union).lang !== langCode;  // another language not yet on the page (no sessionStorage): the page loads again in it at the end
  }
  if (typeof playersSetupDone === 'function') playersSetupDone();   // a player just added is set up now: Cancel is gone, the picker names them
  if (reload) { const go = then; then = () => { go(); if (typeof playersQuiet === 'function') playersQuiet(); langReload(); }; }
  if (R.club) { settings.myClub = keyOf(R.club); if (R.nat) settings.myNat = R.nat; }
  const made = !!(withLook && R.lookDraft), gender = made ? profileSexOf(R.lookDraft) : null;
  profile.look = made ? profileLookClean(R.lookDraft, gender) : null;
  const lvl = R.level ? PROFILE_LEVELS.findIndex(o => o.id === R.level) : null;   // the level picked (the Difficulty row's index), else the age group's (Skip)
  if (R.age || gender) profileSet(R.age, gender, { level:lvl, then });
  else { if (lvl != null) kidsSegSet(lvl); profile.age = profile.gender = null; save(); then(); }
}
/* Done (withLook) or Skip on Your Look: the answers set, then the home. */
function profileSetupEnd(withLook) { if (profileRun) profileSetupSet(profileRun, withLook, () => goHome()); }
/* Play a Quick Match, on Difficulty: straight into a match on what has been answered so far, the level marked and, for a player who has
   come back from further on, the club and the player made there. */
function profileQuickMatch() {
  const R = profileRun;
  if (!R || R.step !== profileAt('level')) return;
  profileSetupSet(R, R.lookBegun, () => {
    // With no club picked, a club link selects a side for this fixture only: My Team stays available to choose later.
    const weybridge = CLUBS.find(team => team.id === 'WEY');
    const cobham = CLUBS.find(team => team.id === 'COB');
    const picked = R.club || R.link;
    const home = picked && !picked.legend && !isNation(picked) ? picked : weybridge;
    const away = keyOf(home) === keyOf(cobham) ? weybridge : cobham;
    startMatch(catTeam(home, settings.cat), catTeam(away, settings.cat), false);
  }, true);                                                // never a reload into a match: a union in another language is in the page from its next start
}
$('su-quick').addEventListener('click', profileQuickMatch);
$('su-back').addEventListener('click', profileBack);
$('su-skip').addEventListener('click', profileSkip);

/* ---------- My Profile: the same answers, changed one at a time ---------- */
let profileLook = null;                                    // the look Your Look is editing from My Profile, kept as each pick is made
const profileLookDraft = () => (profileRun ? profileRun.lookDraft : profileLook);   // Your Look's look, in its setup and profile modes (src/ui-career.js)
const profileLookClub = () => (profileRun ? profileRun.club : myClubTeam()) || null;   // the club the look stands in: the setup's picked club (never a link's not picked), or My Team's; none, a plain kit (lookClub, src/ui-career.js)
/* A pick on Your Look (src/ui-career.js): on My Profile it is kept at once, as Settings' rows are. In the setup the look is begun, so
   Skip goes from the top and Done (or Back) is the way on: a child who has picked a hair style and then taps Skip keeps it. */
const profileLookBegun = () => !!(profileRun && profileRun.lookBegun);
/* The Body row (key 'g') sets the gender, so it decides the teams played, Men or Women: at once on My Profile, at the end of the setup
   (kept on the way, so the Club gone back to shows the same side). A first player made without touching the row is the one on the screen.
   Any other pick leaves the gender alone, so an old save's Not Say, and a side picked with no gender, stay until Male or Female is pressed.
   A new player's hair follows the body until a hair style is picked: the start each has (profileLookStart). */
let profileStyleOwn = false;
function profileLookPicked(key) {
  const L = profileLookDraft(); if (!L) return;
  const sex = profileSexOf(L);
  if (key === 'style') profileStyleOwn = true;
  if (key === 'g' && !profileStyleOwn) L.style = profileLookStart(sex).style;
  if (profileRun) {
    profileRun.lookBegun = true; $('ck-skip').hidden = true;
    if (key === 'g') profileRun.gender = sex;
    return;
  }
  const sets = key === 'g' || (!profile.look && !profile.gender);
  profile.look = profileLookClean(L, sets ? sex : profile.gender);
  if (sets) profileGender(sex);
  save();
}
function profileOpen(focus) {
  profileRun = null;
  profileRender();
  showScreen('s-profile'); $('s-profile').scrollTop = 0;
  profileFocus($('s-profile'), focus && !focus.hidden ? focus : DEFAULT_FOCUS['s-profile']());
}
DEFAULT_FOCUS['s-profile'] = () => ($('pf-age').querySelector && $('pf-age').querySelector('[aria-pressed="true"]')) || $('pf-back');
function profileRender() {
  const club = myClubTeam(), c = club || MY_PLAIN, n = myNatTeam(null);   // no club (1.10): the row reads Pick Your Club, the look in a plain kit
  if (document.activeElement !== $('pf-name')) { $('pf-name').value = profile.name || ''; $('pf-name-why').textContent = profileKept(); }   // never under a thumb that is typing
  profileSeg('pf-age', true);
  $('pf-club').innerHTML = `${jersey(c)}<span class="pf-names"><b>${esc(club ? listName(c) : T_('My Team'))}</b><span>${esc(listName(n))}</span></span>`;
  $('pf-team').textContent = club ? T_('Change') : T_('Pick Your Club');   // no club: My Team, and Pick Your Club, as on the home's box
  $('pf-team').setAttribute('aria-label', club ? T_('Change My Team: {0}, {1}', listName(c), listName(n)) : T_('Pick Your Club'));
  const drawn = profileDraw($('pf-cv'), c, profile.look);
  $('pf-cv').hidden = !drawn; $('pf-shirt').hidden = drawn;
  if (!drawn) $('pf-shirt').innerHTML = jersey(c, 'big');
  $('pf-look').textContent = profile.look ? T_('Change Look') : T_('Make Your Look');
  if (!drawn && profile.look && typeof ART !== 'undefined' && ART.state === 'idle' && typeof artLoad === 'function') artLoad();   // the picture once the art is in (profileArtIn)
}
/* The age group's row, built once and pressed as the profile stands (none where it has no answer): My Profile's, each age group with its
   ages (lines), and Settings', the names alone as its other rows are. A press is profileAge's wherever the row is, so the two screens set
   the same things and show the same answer. */
function profileSeg(id, lines) {
  const el = $(id), all = () => (el.querySelectorAll ? [...el.querySelectorAll('[data-v]')] : []);
  if (!el.dataset.built) {
    el.dataset.built = '1';
    el.innerHTML = PROFILE_AGES.map(o => `<button data-v="${o.id}">${lines ? `<b>${esc(T_(o.name))}</b><span>${esc(o.line)}</span>` : esc(T_(o.name))}</button>`).join('');
    for (const b of all()) b.addEventListener('click', () => profileAge(b.dataset.v));
  }
  for (const b of all()) b.setAttribute('aria-pressed', String(b.dataset.v === profile.age));
}
/* Settings' Age Group, under Difficulty (the home's Settings step: renderHome draws it). */
function profileSettings() { profileSeg('set-age', false); }
/* An answer set from My Profile or Settings: whichever shows, drawn again, and the home with it (the Difficulty row, Settings' rows). */
function profileShown() {
  if (!$('s-profile').hidden) profileRender();
  renderHome();
}
function profileAge(v) {
  if (!profileKnows(PROFILE_AGES, v) || v === profile.age) return;   // the row already chosen: nothing set again (a level or side moved since stays as it is)
  profileSet(v, profile.gender, { then:profileShown });
}
/* The gender Your Look's Body row sets (profileLookPicked). */
function profileGender(v) {
  if (!PROFILE_GENDERS.includes(v) || v === profile.gender) return;
  profileSet(profile.age, v, { level:false, then:profileShown });   // the gender moves the category, never the level
}
/* My Profile's Name (20 Dec 2026): a first name or nickname, cleaned as Career's First Name is (nameText: letters, spaces, hyphens and
   apostrophes, twelve at most), kept as it is left (a change, Enter, the end of a Japanese word being composed); none is no name. */
function profileNameSet(v) {
  const { n, ok } = profileNameOf(v);
  if (!ok) { $('pf-name').value = profile.name || ''; $('pf-name-why').textContent = T_(NAME_SAY); return; }   // the name check, as Career's: the name as it was, and the note
  $('pf-name-why').textContent = profileKept();
  if ((profile.name || '') === n) { $('pf-name').value = n; return; }
  if (n) profile.name = n; else delete profile.name;
  $('pf-name').value = n;
  save();
  if (typeof playersHome === 'function') playersHome();     // the badge and the Team tab's row say the new name
}
$('pf-name').addEventListener('change', () => profileNameSet($('pf-name').value));
$('pf-name').addEventListener('input', () => { $('pf-name-why').textContent = profileKept(); });
$('pf-name').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); profileNameSet($('pf-name').value); if (e.target.blur) e.target.blur(); } });
$('pf-back').addEventListener('click', () => goHome($('b-my')));
$('pf-team').addEventListener('click', () => openTeams('my', null, { from:$('pf-team') }));   // My Team's picker, its old job: the club, then the country; back here after
$('pf-look').addEventListener('click', () => {
  profileLook = profile.look ? profileLookClean(profile.look, profile.gender) : profileLookStart(profileCareerCat() === 'women' ? 'female' : 'male');   // a first look starts on the side being played, so making it moves nobody off Women
  profileStyleOwn = !!profile.look;
  careerLookOpen('profile');
});

/* The arrow keys on the setup and My Profile move the focus to the nearest button that way, as a controller's ring does (navNearest);
   Escape is the screen's Back. Your Look's own, in its setup and profile modes, the same. */
function profileKeys(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target && e.target.tagName === 'INPUT')) return;
  if (typeof kidsGate !== 'undefined' && kidsGate) return;   // the grown-up check takes every key while it is open (kids.js)
  const layer = e.currentTarget;
  if (e.key === 'Escape') {
    const back = [...(layer.querySelectorAll ? layer.querySelectorAll('[data-back]') : [])].find(b => !b.hidden && !(b.closest && b.closest('[hidden]')));
    if (back) { if (e.preventDefault) e.preventDefault(); back.click(); }
    return;
  }
  const d = { ArrowUp:[0, -1], ArrowDown:[0, 1], ArrowLeft:[-1, 0], ArrowRight:[1, 0] }[e.key];
  if (!d) return;
  const cands = navCands(layer), at = document.activeElement;
  let to = cands.includes(at) ? (navTabStep(at, d[0], d[1]) || profileNav(cands, at, d[0], d[1])) : (DEFAULT_FOCUS[layer.id] && DEFAULT_FOCUS[layer.id]()) || cands[0];   // along Your Look's tabs first (src/input-devices.js)
  if (e.preventDefault) e.preventDefault();
  if (to && typeof to.focus === 'function') { to.focus(); if (focusEl) setFocus(to); }
}
/* The nearest button that way (navNearest); failing one, the nearest anywhere on that side, so Up from the middle card still reaches the
   top row's Back or Skip. The keys and a controller's ring alike (navMove asks it on these screens, src/input-devices.js). */
function profileNav(cands, el, dx, dy) {
  const best = navNearest(cands, el, dx, dy);
  if (best) return best;
  const r0 = el.getBoundingClientRect(), cx = r0.left + r0.width/2, cy = r0.top + r0.height/2;
  let near = null, nd = 1e9;
  for (const c of cands) {
    if (c === el) continue;
    const r = c.getBoundingClientRect(), ex = r.left + r.width/2 - cx, ey = r.top + r.height/2 - cy;
    if (ex*dx + ey*dy <= 8) continue;
    const dd = Math.hypot(ex, ey);
    if (dd < nd) { nd = dd; near = c; }
  }
  return near;
}
for (const id of ['s-setup', 's-profile']) $(id).addEventListener('keydown', profileKeys);
/* The setup's Club is the team screen, which leaves Escape to the browser for one player (input-devices.js): there Escape is its Back,
   to Difficulty, as on the setup's other steps. Never past a card over it (the team screen's Filter takes Escape first, and closes; the grown-up
   check; the store), nor while a name is typed. */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || !profileRun || pickMode !== 'setup' || $('s-teams').hidden || navLayer() !== $('s-teams')) return;
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target && e.target.tagName === 'INPUT')) return;
  if (e.preventDefault) e.preventDefault();
  $('t-sback').click();
});
$('s-career-look').addEventListener('keydown', e => { if (lookFor !== 'career') profileKeys(e); });   // New Player's own Your Look keeps Tab, as ever
