/* =========================================================
   Loop and boot
   ========================================================= */
let last = performance.now(), acc = 0, gapOwed = 0, demoOwed = 0, pauseKey = '', pauseDraws = 0;
const DEMO_FRAME = 1/31;                                    // the demo behind the menus draws at about 30 a second: it is dim, and a phone on a menu has no need to run flat out
const PAUSE_DRAWS = 20;                                     // a change under the pause card: enough frames for the men's pictures to tint (ART_BAKES a frame)
document.addEventListener('visibilitychange', () => { pauseKey = ''; });   // a phone may drop a hidden page's canvas: draw it again when it comes back
/* A step is always 1/60 of a simulated second, so below pace 1 a 60Hz screen gets a frame with no step about one time in eight (at 0.75, one in four) and the world would hitch.
   The picture blends the last step instead, a step behind the sim. Drawing only: every position goes back before anything else reads it, so the sim never sees this. A close-up draws from its clocks, so those blend the same way: what is judged reads them after they have gone back. */
const PACE_KEEP = { M:null, was:[], now:[], cut:null, cutWas:[], cutNow:[] }, PACE_JUMP = 1.5;   // PACE_JUMP: metres in one step that can only be a teleport (a restart, a set piece): that man is drawn where he is
const PACE_CUT = ['t', 'acc', 'exit', 'pos', 'fwd', 'lat', 'ang'], PACE_KICK = ['st', 'm', 'aim'], PACE_LEAP = 0.2;   // what a close-up's picture moves with: the scene clock and its slow-motion fraction, the slide out, the scrum's shove, the maul's metres, slide and wheel; a kick's run-up, meter and aim. PACE_LEAP: a change in one step that can only be a new stage: drawn as it is
function paceKeep() {                                       // the world before the step about to run
  if (matchPace() === 1) { PACE_KEEP.M = null; return; }
  const K = PACE_KEEP, w = K.was, b = M.ball, c = M.cut; let i = 0;
  for (const p of M.players) { w[i++] = p.x; w[i++] = p.y; }
  w[i++] = b.x; w[i++] = b.y; w[i] = b.z;
  K.M = M; K.cut = c;
  if (c) { i = 0; for (const k of PACE_CUT) K.cutWas[i++] = c[k]; if (c.g) for (const k of PACE_KICK) K.cutWas[i++] = c.g[k]; }
}
function renderCutPaced(dt) {
  const K = PACE_KEEP, c = M.cut, g = c.g, u = clamp(acc/STEP, 0, 1), was = K.cutWas, now = K.cutNow;
  let i = 0;
  const blend = (o, keys) => { for (const k of keys) { const a = was[i], v = o[k]; now[i++] = v; if (typeof a === 'number' && typeof v === 'number' && Math.abs(v - a) < PACE_LEAP) o[k] = a + (v - a)*u; } };
  const back = (o, keys) => { for (const k of keys) { const v = now[i++]; if (typeof v === 'number') o[k] = v; } };
  blend(c, PACE_CUT); if (g) blend(g, PACE_KICK);
  try { render(dt); }
  finally { i = 0; back(c, PACE_CUT); if (g) back(g, PACE_KICK); }
}
function renderPaced(dt) {
  const K = PACE_KEEP;
  if (K.M !== M || M.stop > 0 || M.paused || M.phase === 'break' || M.phase === 'menu') { render(dt); return; }
  if (M.cut) { if (K.cut === M.cut) renderCutPaced(dt); else render(dt); return; }   // the frame a close-up opens has nothing to blend from
  const u = clamp(acc/STEP, 0, 1), w = K.was, n = K.now, P = M.players, b = M.ball;
  let i = 0;
  for (const p of P) {
    n[i] = p.x; n[i + 1] = p.y;
    if (hyp(p.x - w[i], p.y - w[i + 1]) < PACE_JUMP) { p.x = w[i] + (p.x - w[i])*u; p.y = w[i + 1] + (p.y - w[i + 1])*u; }
    i += 2;
  }
  const bx = b.x, by = b.y, bz = b.z;
  if (hyp(bx - w[i], by - w[i + 1]) < PACE_JUMP) { b.x = w[i] + (bx - w[i])*u; b.y = w[i + 1] + (by - w[i + 1])*u; b.z = w[i + 2] + (bz - w[i + 2])*u; }
  try { render(dt); }
  finally {
    i = 0;
    for (const p of P) { p.x = n[i]; p.y = n[i + 1]; i += 2; }
    b.x = bx; b.y = by; b.z = bz;
  }
}
function frameDraw(dt, sized) {
  if (M && M.demo) {
    demoOwed += dt;
    if (demoOwed < DEMO_FRAME && !sized) return;             // a resize has just blanked the canvas, so that frame always draws
    const d = demoOwed; demoOwed = 0;
    renderPaced(d*matchPace());                              // its strides and fading tags at the pace of its play; DEMO_FRAME above stays real time
    return;
  }
  demoOwed = 0;
  if (M && M.paused && !$('m-pause').hidden) {               // behind the pause card nothing moves: the picture stands until the camera, the size or the art changes it
    const key = V.W + 'x' + V.H + 'x' + V.dpr + 'x' + settings.cam + ART.state;
    if (sized || key !== pauseKey) { pauseKey = key; pauseDraws = PAUSE_DRAWS; }
    if (pauseDraws <= 0) return;
    pauseDraws--;
  } else pauseKey = '';
  renderPaced(dt*(practice ? drillRate() : matchPace()));    // the strides, the camera and the fading tags keep the pace of the play
}
const matchBedWanted = () => dayWatching() || hcWatchBed() || !!(playing() && !M.headless && !practice && !M.paused && !M.over && !M.tut && M.phase !== 'break' && M.phase !== 'menu');   // the crowd under a match you are playing: not the demo, a drill, the pause card, a tutorial card, half time or full time
function frame(now) {
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  soundFrame(matchBedWanted());
  pollPads();
  let sized = false;
  if (window.innerWidth !== V.W || window.innerHeight !== V.H || Math.min(dprMax(), window.devicePixelRatio || 1) !== V.dpr) { resize(); sized = true; if (input.stickId === null) restStick(); }
  if (dayWatching()) { dayWatchFrame(dt); requestAnimationFrame(frame); return; }
  if (hwShown()) { hcWatchFrame(dt); requestAnimationFrame(frame); return; }   // Head Coach's Watch (src/ui-coach-watch.js): its own pitch, its own clock
  if (M && M.demo && uprightPhone.matches) { acc = 0; updateHud(); requestAnimationFrame(frame); return; }   // under Turn Your Phone Sideways nobody can see the demo: it waits
  if (dayIntroOn()) acc = 0;
  else if (M && !M.paused && M.phase !== 'break' && M.phase !== 'menu') {
    if (M.stop > 0) { M.stop -= dt; acc = 0; }               // your Big Hit's hit-stop: the world holds for a few frames, in real time
    else {
      const pace = matchPace();
      acc += dt*pace; gapOwed += dt; let n = 0;              // the one place the pace meets the sim: STEP and update() don't change
      while (acc >= STEP && n < 5) { paceKeep(); if (pace < 1) { stepGap = gapOwed; gapOwed = 0; } update(STEP); acc -= STEP; n++; }   // stepGap: how long the thumb has really had since the last step, for the Side Step's window
      stepGap = STEP; if (pace === 1) gapOwed = 0;
      if (n >= 5) acc = 0;
    }
  }
  matchdayFrame(dt);
  if (dayIntroOn()) drawMatchdayIntro();        // its own camera, no live renderer clock or movement
  else frameDraw(dt, sized);
  updateHud();
  requestAnimationFrame(frame);
}

/* Headless AI-vs-AI runs, used to balance the engine. */
function simulate(n, half, diff) {
  const keep = M, out = [];
  for (let i = 0; i < n; i++) {
    const a = i % 6, b = (i + 1 + (i % 5)) % 6 === a ? (a + 1) % 6 : (i + 1 + (i % 5)) % 6;
    newMatch(a, b, { halfLen:half || 240, diff:diff == null ? 1 : diff, auto:true, headless:true });
    let steps = 0;
    while (!M.over && steps < 400000) { update(STEP); steps++; }
    out.push({ teams:[NATIONS[a].id, NATIONS[b].id], score:M.score.slice(), tries:M.tries.slice(), stats:M.stats, steps });
  }
  M = keep;
  return out;
}
window.__tryline = { practice:{ start:practiceStart, choose:practiceChoose, leave:practiceLeave, state:() => practice, finish:practiceFinish }, simulate, newMatch, update, input, inputs, STEP, scrum, lineout, forceDuel, pollPads, onKey, keyRoute, navMove, navPress, navBack,
  sides:{ side:sideOf, isHuman, inputOf, ctrlOf, setCtrl, isCtrl:ringed, levelOf, seatOfTeam, anyCharging, ourBall, userActive, humanSlots },
  debug:{ pr, stage:stageDuel, startDuel, duelGate, applyDuel, settings:() => settings, endSprint, collide, view:(W, H) => { V.W = W; V.H = H; V.dpr = 1; }, drawCut, goalKick, openPenalty:(x, y, dP) => openPenalty(0, x, y, dP), openPenaltyFor:openPenalty, penalty, resume, interactive, setRM:v => { RM = !!v; },
    duelCam, duelPose, camAt, startMatch, exitMatch, pickOwner,
    render, updateHud, setMode:v => { mode = v; }, keyDown:e => onKey(e, true), keyUp:e => onKey(e, false), frameStep:dt => { if (M.stop > 0) { M.stop -= dt; return 0; } update(STEP); return 1; },
    setTwo, two:() => two, seatScheme, twoClaim, twoRelease, twoSwap, resetSeats, pads:() => PADS, padsOn:() => padsOn, padConnected, padGone, releaseAll, setDev, lastDev:() => lastDev, focus:() => focusEl, pause, paused:() => !!(M && M.paused),
    openJoin, renderJoin, seatDev, legendHtml, seatKey, swapPlayers, useKeyboard, navLog, navLayer, twoSel:() => twoSel, series:() => series, startTwo, openTeams, renderTeams, renderHub, pickTeam, pickMode:() => pickMode, showBreak, breakKind:() => breakKind, navOnly:() => navOnly, navOwner, cueOf, cutCues, DUEL_LOCK, TWO, SCRUM_LEVEL, LINE_LEVEL, SCRUM_DOM, SCRUM_HEAD, SCRUM_TIE, scrumAhead, scrumBar, scrumShown, goHome, careerShow, exitMatch, setDesk, isDesk, CONFIRM,
    DUEL_SLOW, TDUEL, cutRate, CUT_IN, hintFor, hintShown:() => hintShown, hintOpen:() => HO, hintsOn, setHints, syncHints, hintDev, chipHtml, keycapsFor, renderHintSwitches, tutCards, tutHtml, tutStart, tutAdvance, tutPlay, tut:() => (M ? M.tut : null), tutSeen, tutMark, tutReset, tutMoment, tutSeatOf, TUT_IDS, OPEN_HINTS, placeStick, platesFloor, safeInsets, stickRest, tagBox, nearestAct, releaseTouch, phoneUpright, coachTick, coachClear, coachLast:() => coachLast, COACH_IDS, COACH_LINE },
  contact:{ matchMild, CONTACT, RUCK, RUCKPICK, startSet, playFrom, SPRINT, commitTackle, resolveContact, contactStep, releaseBind, joinTackle, tackle, resolveRuck, tackleChecks, userTackle, canDive, canOffload, offload, looseInContact, collide, moveAll, wrongFoot, tackleChance,
    maxSpeed, sprintLevel, sprintable, sprintPress, sprintPick, sprintOn, sprintTick, bestChaser, cpuSprintWant, cleanThrough, ahead, gapAhead, offloadTarget, switchTarget, switchUseful, switchPlayer, computeTargets, commitPoint, COVER, drawPos, tag, isHuman, ctrlOf, levelOf, ruckBox, ruckSpot, ruckSet, ruckPlace, ruckJob,
    LONG, PASS_LEN, passLenOn, passReach, passLine, passPlan, passFill, passMax, passSpeedLen, passRoll, ART_ARMS, pickReceiver, pickLong, passAim, shownPass, dummyTo, passOrBlock, doPass, blockSpec, RUNON, PASS_FLIGHT, SUPPORT, openShoulder, shoulderPoint, holdShoulder, runOn, leadPass, runOnTarget, passPace, passSpeed, handleUser, userStep,
    MOVES, setBoost, gestureStep, sideStep, dummyPass, pressure },
  kick:{ KICK, CAM, toFrame, toWorld, frameVec, makeGoal, goalOf, windNow, makeWind, kickWind, launchOf, posAt, velAt, crossOf, judgeCross, scores, curlOf, clearPower, aimFor, aimAt, bandOf, strikeGoal, cpuKickInputs, gradeOf, verdictOf, layoutOf, kickCam, kickPose, ballAt, kickView, verdictLow, pr, cutTitle, goalLabels,
    dropZone, projectHold, holdSteps, holdLead, kickLabel, rushersOf, rushAt, blockedBy, startDropCut, applyDrop, stopSpot, stageDrop, cpuDrop, cpuDropStrike, cpuDropOffer, kickBall, kickScene, arrowShow },
  sidesOf:{ teamSide, sidesMeet, MIXED_THROUGH, careerNewOpen, careerNewGo, careerLookSet, careerLookOpen, careerLook, CAREER_LOOK, CAREER_BUILDS, CAREER_STYLE_NAMES, CAREER_HAIR_NAMES, CAREER_STYLE_ORDER, CAREER_HAIR_ORDER, lookTab:() => lookTab, navTabStep, renderCareerEnd, draft:() => careerDraft, teamList:() => teamList, quickPick:() => quickPick, artPreview, deleteTeam:() => $('bd-del').click(), saveBuilder:() => $('bd-save').click() },
  ratings:{ BUNDLED:RATINGS_BUNDLED, CLUB_RATED, starsOfOverall, starsOf, starsWords, starsHtml, TEAM_LEVELS, teamLevelOf, teamBudget, abilitiesFor, sumOfOverall, sumOfRated, PART_SUM, clean:ratingsClean, sync:ratingsSync, fetch:ratingsFetch, boot:ratingsBoot, line:ratingsLine, now:() => ratingsNow, waiting:() => ratingsWaiting, reset:() => { ratingsNow = RATINGS_BUNDLED; ratingsWaiting = null; } },
  real:{ RESULTS, SITE:RESULTS_SITE, KEPT:RESULTS_KEPT, clean:resultsClean, entry:realEntry, news:realNews, delta:realDelta, side:realSide, base:realBase, open:realOpen, today:realToday, london:londonDate, day:realDay, add:realAdd, form:realForm, said:realFormSaid, line:realLine, opp:realOpp,
    sync:resultsSync, fetch:resultsFetch, boot:resultsBoot, now:() => realNow, waiting:() => realWaiting, set:(table, now) => { RESULTS.now = now || null; realWaiting = null; realNow = table == null ? null : resultsClean(table, realClock(), null); return realNow; } },
  names:{ LIST:NAME_LIST, ROT:NAME_ROT, ALLOW:NAME_ALLOW, SAY:NAME_SAY, SIZE:SQUAD_SIZE, ROLES:SQUAD_ROLES, ok:nameOk, words:nameWords, text:nameText, entry:squadEntry, clean:squadClean, count:squadCount, name:squadName, kick:() => nameKick, champSide, open:squadOpen, go:squadGo, close:squadClose, at:() => squadAt, keep:squadKeep, builderOk:builderNamesOk, careerGo:careerNewGo, autoCode, setKick:p => { nameKick = p; } },   // Name Your Squad and the name check (src/names.js)
  yourTeam:{ teamList:() => teamList, IMPORT_POOL, poolTeams, openBuilder, finishBuilder:() => $('bd-save').click(), delTeam:() => $('bd-del').click(), commitImport:importCommit, importUi:() => importUi, careerDraft:() => careerDraft },
  teams:{ overallOf, NATIONS, NAT_MEN, NAT_WOMEN, SIX_NATIONS, NAT_MORE, natList, natMore, natPlays, natGroup, catTeam, isNation, listName, CLUBS, FRANCE, AUSTRALIA, SOUTH_AFRICA, ENGLAND, ENGLAND_TWO, CELTIC, SCOTLAND, NEW_ZEALAND, JAPAN, COUNTIES, NATIONAL, TEAM_TIERS, TEAM_LISTS, TEAM_CATS, POOL_OLD, poolKey, catOf, catSide, teamPool, poolTier, poolTeams, catPick, ALL_TEAMS, POOLS, BUDGET, KIT_COLOURS, EARLY, DIFF, INTERNATIONAL_DIFF, rateOf, outmatched, awayKit, colorDist, cleanTeam, cleanSide, cleanChamp, sidesMeet, allNations, codeFor, autoCode, showCol, shuffle, restore, newChamp, standings, honours, simMatch,
    recordChampResult, chaseLine, fixtureStake, chaseTitle, champNote, renderHub, renderHome, champ:() => champ, custom:() => custom, setChamp:c => { champ = c; }, load, save },
  comp:{ COMP_LEAGUES, CLUB_LEVEL, CLUB_COUNTY, COUNTY_CUPS, COUNTY_CUP_NAMES, levelOf:compLevelOf, ownLevel:compOwnLevel, countyOf:compCountyOf, cupFor:compCupFor, rivals:compCupRivals, local:compLocal },
  kits:{ KITS, KIT_DESIGNS, KIT_DESIGN_NAMES, KIT_ASYM, KIT_TRIM_HALF, designOf:kitDesignOf, thirdOf:kitThirdOf, edgeOf:kitEdgeOf, paint:kitPaint, css:kitCss, accent:kitAccent, flash:kitFlash, painted:kitPainted, sleeve:kitSleeve, paintBox:kitPaintBox, clean:kitClean, jersey, awayKit, kitOf, fig, figFB, paintMan, frame:artDesignFrame, edgeFrame:artEdgeFrame, geom:artDesignGeom, palette:artPaletteOf, blit:artBlit, scratch:artScratch, sprite:artSprite, body:artBody, asym:artAsym, cell:artCell, lookOf, preview:artPreview, ART:() => ART, M:() => M, setCtx:g => { const k = ctx; ctx = g; return k; } },   // kit designs and a third colour (src/kit-design.js; tools/kits.mjs)
  local:{ LOCAL, LOCAL_DATA, LOCAL_NEW, LOCAL_VIEW, listPlays, LOCAL_BAND, LOCAL_RATED, localRated, WORLD, WORLD_DATA, WORLD_NEW, WORLD_BAND, COUNTRY_ONLY, localKey, listHomeOf, myCounty, pickLevel, pickLocalOrder, FL_CAP, champCounty:() => champCounty },   // the county clubs (src/data.js, src/clubs-local.js)
  cups:{ CUPS, cupTitle, CUP_TRIPLE, CUP_POOL, TROPHY_METAL, trophyMetal, TROPHY_SHAPE, trophyShape, trophyMask, trophyShapeCss, shapesOn:trophyShapesOn, cupNew, cupFixture, cupRecord, cupDone, cupWinner, cupUserOut, cupLabel, cupFinish, cleanCup, cleanCupEntry, cupTriple, cupTripleAfter, cupTourSide, cupTourHost, cupListOf, cupTwelve, cupSeries, cupPoolRows, cupNext, cupKO, cupStage, cupRecordOf, get:() => cup, set:c => { cup = c; }, turn:() => cupTurn, setTurn:n => { cupTurn = n; }, history:() => champHistory, setHistory:h => { champHistory = h; }, cabinetKind, cabinetTrim, cabinetClean, savedHonours, renderCabinet, comp:() => champComp, compSet:cupCompSet, euroLeague:cupEuroLeague, poolsOn:() => cupPoolsOn, teamsView:cupTeamsView, begin:cupBegin, euroOn:cupEuroOn, euroStart:cupEuroStart, euroSkip:() => cupEuroSkip, recordMatch:cupRecordMatch, play:cupPlay, retain:cupRetain, render:renderCup, fixtureHtml:cupFixtureHtml, winHtml:cupWinHtml, note:cupNote, verdict:cupVerdict, breakLine:cupBreakLine, line:cupLine },
  arcade:{ ARCADE, heat, fireOut, onFire, fireTick, startGolden, goldenOn, periodLen, endHalf, scoreTry, dropGoal, maxSpeed },
  press:{ PRESSURE, pressJolt, pressTackle, pressTick, pressReset, knockOn, knockBeat, eggStart, eggLead, eggChaser, hopMove, hopBounce, updateLoose, pickUp, surge },   // pressure, the spill and the egg's hop (src/contact.js, src/ball.js)
  stamina:{ STAMINA, ABILITIES, BUDGET, staminaOf, abilityOf, staminaLasts, staminaFade, staminaPace, powerOf, staminaOn, cleanSide, startScrum, autoScrum, openBuilder, renderBuilder, builderLevel, levelChoosing:() => levelChoosing, levelNote:() => levelNote, draft:() => draft },
  career:{ UNION:CAREER_UNION, homeFits:careerHomeFits, clubHome, callUps:careerCallUps, create:careerCreate, start:careerStart, clean:cleanCareer, get:() => career, set:c => { career = c; }, newSeason:careerNewSeason, ahead:careerAhead, outcome:careerOutcome, next:careerNext, advance:careerAdvance, sign:careerSign, offers:careerOffers, target:careerTarget, repair:careerRepair, league:careerLeague, leagueKey:careerLeagueKey, nations:careerNations, end:careerEnd, trainDone:careerTrainDone, train:careerTrain, drills:careerDrills, play:careerPlay, matchOpts:careerMatchOpts, arm:careerArm, record:careerRecordResult, natOf:careerNatOf, ability:careerAbility, natFor:careerNatFor, overall:careerOverall, skills:careerSkills, teamFor:careerTeamFor, opponents:careerOpponents, deedGains:careerDeedGains, fade:careerFade, sprintDrain:careerSprintDrain, open:careerOpen, newOpen:careerNewOpen, newGo:careerNewGo, lookOpen:careerLookOpen, lookSet:careerLookSet, look:careerLook, LOOK:CAREER_LOOK, BUILDS:CAREER_BUILDS, clubOpen:careerClubOpen, clubPick:careerClubPick, render:renderCareer, renderEnd:renderCareerEnd, restart:careerRestart, catPick:careerCatPick, draft:() => careerDraft, cat:careerCat, eyebrow:careerEyebrow, renderTrain:renderCareerTrain, renderTable:renderCareerTable, renderHome:renderCareerHome, last:() => careerLast, drillIds:() => PRACTICE_DRILLS.map(d => d.id), scoreGoal, mark:careerMark, cups:careerCups, setCups:v => { careerCupsHook = v; }, PHASES:CAREER_PHASES, CALL:CAREER_CALL, MOVE:CAREER_MOVE, EURO:CAREER_EURO, HOME:CAREER_HOME, KINDS:CAREER_KINDS, CUP_NAME:CAREER_CUP_NAME, START:CAREER_START, TRAIN:CAREER_TRAIN, DRILL_SKILL:CAREER_DRILL_SKILL, DEED_CAP:CAREER_DEED_CAP, POS:CAREER_POS, SHADE:CAREER_SHADE, DIFF, diffOf },
  seven:{migrate:sevenMigrate,assessment:sevenAssessment,roles:SEVEN,change:sevenChange,decide:sevenDecide,ready:sevenReady,story:sevenStory,open:sevenOpen,status:sevenStatus},
  careerPro:{ PRO, pinned:proPinned, run:proRun, spirit:proSpirit, open:proOpen, pass:proPass, carrier:proCarrier, canCall:proCanCall, call:proCall, calling:proCalling, skip:proSkip, mark:proMark, modePick:careerModePick, draft:() => careerDraft },
  careerLife:{ ART:DILEMMA_ART, art:dilemmaArt, artKey:dilemmaArtKey, LIFE:CAREER_LIFE, KEYS:CAREER_LIFE_KEYS, COL:CAREER_LIFE_COL, DILEMMAS:CAREER_DILEMMAS, PLANS:CAREER_DILEMMA_PLANS, fresh:careerLifeNew, clean:careerLifeClean, spirit:careerSpirit, morale:careerMorale, energy:careerEnergy, tired:careerLifeTired, plan:careerDilemmaPlan, dilemma:careerDilemma, key:careerDilemmaKey, choose:careerLifeChoose, pick:careerLifePick, settle:() => { careerPickAt = careerAskAt = careerHeldAt = careerOpenAt = -Infinity; if (careerUpAt !== Infinity) careerUpAt = careerDownAt = -Infinity; tapShown.clear(); }, hold:CAREER_PICK_HOLD, train:careerLifeTrain, round:careerLifeRound, arm:careerLifeArm, hands:careerLifeHands, pass:careerLifePass, support:careerLifeSupport, chip:careerLifeChip, barsHtml:careerLifeBarsHtml, dilemmaHtml:careerDilemmaHtml, render:careerLifeRender, hash:careerLifeHash },
  traits:{ TRAITS, TRAIT, teamStars, teamTraitNames, careerTraitIds, arm:traitsArm, on:traitOn, call:traitCall, marks:traitMarks, kicker:traitKicker, band:traitBand, hash:traitHash, chips:careerTraitChips, doKick, penChoice, catchBall, updateBallAir, goalKick, steer },
  importer:{ levelFrom:importLevelFrom, level:importLevel, top:importTop, levelStep:importLevelStep, url:importUrl, parse:importParse, read:importRead, fetch:importRequest, fetchWith:importFetch, service:importService, cleanWeb:importClean, body:importBody, nav:importNav, SERVICE:IMPORT_SERVICE, WEB:IMPORT_WEB, serviceUrl:() => importServiceUrl, setService:u => { importServiceUrl = typeof u === 'string' && u ? u : IMPORT_SERVICE; }, doc:importDoc, fit:importFit, focusEl:importFocusEl, ABILITIES, name:importName, personal:importPersonal, short:importShort, same:importSame, sides:importSides, save:importSave, clean:cleanImportLeague, others:importOthers, teams:importTeams, shown:importShown, open:importOpen, go:importGo, run:importRun, alt:importAlt, render:importRender, state:() => importUi, league:() => importLeague, setLeague:v => { importLeague = v; }, http:importHttp, gate:importGate, setGate:f => { importGateHook = f; }, POOL:IMPORT_POOL, MAX_REQUESTS:IMPORT_MAX_REQUESTS, MAX_SIDES:IMPORT_MAX_SIDES, UA:IMPORT_UA, SOURCES:IMPORT_SOURCES, MSG:IMPORT_MSG },
  sduel:{ SDUEL, state:() => sduel, open:sduelOpen, begin:sduelBegin, fresh:sduelFresh, turn:sduelTurn, leave:sduelLeave, rematch:sduelRematch, back:sduelBack, view:sduelView, pool:sduelPool, draw:sduelDraw, beat:sduelBeat, points:sduelPoints, state2:sduelState, winner:sduelWinner, who:sduelWho, name:sduelName, stream:sduelStream, hash:sduelHash, deal:sduelDeal, measure:sduelMeasure, half:sduelHalf, rnd:() => rnd, RND_BASE, len:() => sduelLen, tap:v => { sduelTap = v; } },   // the Skills Duel (src/duel.js)
  drills:{ DV, DV_VIEW, dvOn, dvTurn, dvCovered, dvCamera, PACE:DRILL_PACE, rate:drillRate, DEMO, demoStart, demoSkip, demoStop, demoLast:() => demoLast, DRILL_IDS, DRILLS:PRACTICE_DRILLS, KIT:DRILL_KIT, start:practiceStart, state:() => practice, result:practiceResult, starsOf:drillStarsOf, RUN:DRILL_RUN, EGG:DRILL_EGG, CIRCLE:DRILL_CIRCLE, CONES:DRILL_CONES, TACKLE:DRILL_TACKLE, KICKS:DRILL_KICKS, DRIVE:DRILL_DRIVE, ROUNDS:DRILL_ROUNDS, GAP:DRILL_GAP, DEFEND:DRILL_DEFEND, gapMark, gapRestage, defendRestage, TAG:DRILL_TAG, BACK:DRILL_BACK, COACH:PRACTICE_COACH, barred:practiceBarred, nextId:practiceNextId, groups:practiceGroups, tackleVerdict, tackleWhy:TACKLE_WHY, backVerdict, tagCanPull, tagLevel, tagLevers, drillName, drillMark, drillCanPull, practiceYoung, circleStartE, circleChestBox, driveGaugeBox, circleLap, circleRadius, circleRunAt, circleSpot, eggThrow, eggRing, tackleMeterBox, tackleRunScale, labels:drillLabels, hudSync:drillHudSync, icons:DRILL_ICONS },
  kids:{ KIDS, KIDS_SCALE, KIDS_ADAPT, KIDS_EASY, ready:kidsReady, tune:kidsTune, derby:kidsDerby, step:kidsStep, next:kidsNext, adapt:kidsAdapt, KIDS_WORDS, KIDS_GATE, KIDS_ASKS, kidsLevel, segIndex:kidsSegIndex, segSet:kidsSegSet, parentGate, minis:{ ask:minisAsk, open:() => minisCard, close:minisClose, on:minisOn }, gate:() => kidsGate, type:kidsGateType, del:kidsGateDelete, close:kidsGateClose, rest:() => kidsGateRest, wake:kidsGateWake, GATE_KEY:KIDS_GATE_KEY, relaunch:() => { kidsGateMiss = 0; kidsGateRests = 0; kidsGateRest = null; kidsGateLoad(); }, strike:kidsStrike, diffOf, catchBall, steerAim, startScrum, startLineout, kidsSwitch, kidsChase },
  native:{ on:nativeOn, plugin:nativePlugin, call:nativeCall, boot:nativeBoot, start:nativeStart, webOnly:nativeWebOnly, bars:nativeBars, saved:nativeSaved, mirror:nativeMirror, late:nativeLate, putBack:nativePutBack, isSave:nativeIsSave, buzz:nativeBuzz, back:nativeBack, state:() => nativeApp },
  store:{ has:storeHas, teamFree:storeTeamFree, freeKeys:storeFreeKeys, FREE_LEAGUE:STORE_FREE_LEAGUE, fan:storeFan, fanClub:storeFanClub, gate:storeGate, live:storeLive, native:storeNative, tier:storeTier, setNative:v => { storeNativeHook = v; }, setTier:v => { storeTierHook = v; }, setBackend:b => { storeUse = b; }, backend:storeBackend, stub:storeStub, api:storeApi, plugin:storePlugin, valid:storeValid, offers:storeOffers, offered:storeOffered, seasonFree:storeSeasonFree, importOn:storeImportOn, setImport:v => { storeImportHook = v; }, grant:storeGrant, clean:cleanStore, bought:() => storeBought, setBought:v => { storeBought = v; }, prices:() => storePrices, setPrices:v => { storePrices = v; }, setAsked:v => { storeAsked = !!v; }, unpriced:storeUnpriced, revoke:storeRevoke, keep:storeKeep, why:storeWhy, start:storeStart, started:() => storeStarted, setStarted:v => { storeStarted = v; }, first:storeFirst, homeTeam:storeHomeTeam, homePool:storeHomePool, teamOf:storeTeamOf, shareLine:storeShareLine, ids:storeIds, render:storeRender, teamsRender:storeTeamsRender, mark:storeMark, refresh:storeRefresh, open:storeOpen, close:storeClose, back:storeBack, ui:() => storeUi, cardRender:storeCardRender, buyAsk:storeBuyAsk, buy:storeBuy, restoreAsk:storeRestoreAsk, restore:storeRestore, leave:storeLeave, openUrl:storeOpenUrl, appLink:storeAppLink, fanOwned:storeFanOwned, crest:storeCrest, shield:storeShield, theme:storeTheme, contrast:storeContrast, wallName:storeWallName, wallMail:storeWallMail, wallAsk:storeWallAsk, wallStep:storeWallStep, wallGo:storeWallGo, wallClose:storeWallClose, wall:() => storeWallUi, MAIL:STORE_MAIL, FAN_CLUBS, FULL:STORE_FULL, FULL_HAS:STORE_FULL_HAS, LINKS:STORE_LINKS, WEB_TIER:STORE_WEB_TIER, IMPORT:STORE_IMPORT, MSG:STORE_MSG, NAMES:STORE_NAMES, LINE:STORE_LINE },
  awards:{pressFace,pressHair,pressShirt,collect:collectPress,bookmark:bookmarkStory,event:pressEvent,credit:pressCredit,press:careerPress,html:pressHTML,text:pressText,say:pressSay,all:ACH,read:readRecords,values:()=>records,match:matchBests,carry:measureCarry,career:careerBests,panel:awardPanel},
  locker:{ heard:lockerHeard, FEATS:LOCKER_FEATS, TIERS:LOCKER_TIERS, MEDALS:LOCKER_MEDALS, EVENTS:LOCKER_EVENTS, BALLS:LOCKER_BALLS, BOOTS:LOCKER_BOOTS, RAINBOW:LOCKER_RAINBOW, LEGENDS, state:() => locker, set:v => { locker = v; }, fresh:lockerFresh, clean:cleanLocker, saved:lockerSaved, tier:lockerTier, tiers:lockerTiers, count:lockerCount, next:lockerNext, golds:lockerGolds, has:lockerHas, source:lockerSource, legends:lockerLegends, event:lockerEvent, match:lockerMatch, drill:lockerDrill, flush:lockerFlush, dirty:() => lockerDirty, tally:lockerTally, half:lockerHalf, counts:lockerCounts, side:lockerSide, news:lockerNews, isNew:lockerNew, seen:lockerSeen, markSeen:lockerMarkSeen, pick:lockerPick, ball:lockerBall, boots:lockerBoots, ballFill:lockerBallFill, feet:lockerFeet, open:lockerOpen, render:renderLocker, setTab:lockerSetTab, tab:() => lockerTab, home:lockerHome, card:lockerCard, swatch:lockerSwatch, kit:kitOf, finishMatch, showBreak, fanAward:lockerFanAward, fanDrop:lockerFanDrop, fanHeld:lockerFanHeld, fanClubs:lockerFanClubs, fanHtml:lockerFanHtml, fanCabinet:lockerFanCabinet, cup:lockerCup },
  home:{ STEPS:HOME_STEPS, step:() => homeStep, open:homeOpen, back:homeBack, show:homeShow, first:homeFirst, render:renderHome, under:homeUnder, contLine:homeContinueLine, careerFix:homeCareerFix, line:homeLine, chunks:homeChunks, cabinet:homeCabinet, fit:homeFit, notesFit:homeNotesFit, noteSet:homeNoteSet, game:homeGame, tab:() => homeTab, tabPick:homeTabPick, tabOf:homeTabOf, panel:homePanel, boxGo:homeBoxGo, my:myHome, myOpen:myClubOpen, PLAIN:MY_PLAIN,
    link:{ find:linkFind, read:linkRead, boot:linkBoot, ask:linkAsk, close:linkClose, card:() => linkCard, pending:() => linkPending, setPending:v => { linkPending = v; } },
    form:{ KEEP:FORM_KEEP, LAST:FORM_LAST, MAX:FORM_MAX, of:formOf, key:formKey, clean:cleanForm, match:formMatch, get:() => formRec, set:v => { formRec = v; } }, fanMine:storeFanMine, champ:champHome, champPick, comps:champComps, tier:() => homeTier, setTier:v => { homeTier = v; }, myClub:myClubTeam, myNat:myNatTeam, leagueLine:myLeagueLine, recordLine:myRecordLine, ratedStars, myFind:myClubFind, myPool, myIs, myPick, teamDefault, importHome, importOffer, importShown, importCommit, ring:setFocus },
  behind:{ menuDemo, BV_DEMO_AT, BV_DEMO_CAM, BV_DEMO_IN, frameDraw, BV, BV_CELL, ART, ART_STEP, artReady, artInstall, artOff, artLoad, artClear, artFree, artStepped, artPose, artSprite, artSlot, artClass, artLut, artHairOf, behindOn, stickTurn, keyFwd, dprMax, toS, lookOf, cleanLook, paintMan, dirKeyHeld, ringCol, C, BV_STAR, bvStack, artPalette, artPaletteOf, LOOK_SKIN, LOOK_HAIR, LOOK_STYLES, LOOK_STYLES_ALL, LOOK_ART_STYLE, lookArtStyle, lookPortrait, LOOK_LONG, LOOK_FEMALE, paintState:() => ({ ctx, SKIN, HAIR }) },
  sound:{ SOUND, NAMES:SOUND_NAMES, SND, FILES:SOUND_FILES, SYNTH:SOUND_SYNTH, SAMPLE, takes:soundTakes, load:sndLoad, ac, sfx, play:soundPlay, frame:() => soundFrame(matchBedWanted()), wanted:matchBedWanted, bedSync, bedOn:() => !!BED, live:soundLive, voices:() => VOICES, hidden:soundHidden, shown:soundShown, unlock:soundUnlock, off:soundOff, quiet:soundQuiet, ctx:() => AC,
    crowd:{ state:() => CROWD_MOOD, excitement:crowdExcitement, target:crowdTarget, step:crowdStep, home:crowdHome, near:crowdNear, tone:crowdTone, level:crowdLevel, rouse:crowdRouse, reset:crowdReset } },   // the crowd's excitement (src/sound.js)
  clarity:{ MATCH_PACE, matchPace, HALF_SECONDS, fmtClock, paceKeep, renderPaced, PACE_KEEP, BALL_STATUS, STATUS_MATCHES, statusOf, statusWanted, statusSync, careerCaption, CAREER_CAP, careerCol, careerEdgeCol, bvStack, BV_CARRY, BV_TAG, BV_LOOSE, edgeTag, edgeTagAt, say, finishMatch },
  edge:{ EDGE, on:edgeOn, man:edgeMan, carry:edgeCarry, line:edgeLine, broke:edgeBroke, lag:edgeLag, hold:edgeHold, fireNeed, fireSecs, heat, onFire, maxSpeed, tackleChance, dummyPass, matchTargets, matchMild },   // src/edge.js
  space:{ SPACE, on:spaceOn, held:spaceHeld },   // src/space.js
  chase:{ CHASE, CHASE_OFF, lv:chaseLv, start:chaseStart, mul:chaseMul, late:chaseLate, tick:chaseTick, maxSpeed, matchTargets, computeTargets, kickBall, doKick, aiKick, setCarrier, placeBall, restart, edgeHold },   // src/chase.js: the kick chase and the paths tools/chase.mjs stages it through
  knock:{ KNOCK, KNOCK_OFF, lv:knockLv, catchBall, knockOn, commitTackle, resolveContact, updateBallAir, resolvePass, pressure, tag, isHuman, ARCADE },   // src/knock.js: the knock-on levers and the paths they touch
  calls:{ CALLS, CALLS_OFF, lv:callsLv, possCall, callWon, callLate, canPlay, offsideMan, offMark, releaseOk, kickRing, callInk, bannerInk, contrastOf, CALL_PLATE, fireSay, fireShowing, fireFold, fireOpen, bannerLife, callsTick, callFlash, drawCalls, callPlace, callSpot, bannerBox, catchBall, pickUp, updateBallAir, updateLoose, resolvePass, resolveRuck, offload, looseInContact, doPass, kickBall, tag, heat, edgeLine, matchTargets, say, render, matchMild, scoreTry, restartKick, settleGoal, setRM:v => { RM = !!v; }, rm:() => RM },   // src/calls.js: the possession calls, the interception rules and the paths they touch
  maul:{ MAUL, mate:maulMate, open:maulOpen, can:maulCan, press:maulPress, cpuRate:maulCpuRate, call:maulCall, step:maulStep, form:maulForm, fresh:maulNew, drive:maulDrive, steer:maulSteer, over:maulOver, update:updateMaul, result:maulResult, cues:maulCues, hint:maulHint, geom:maulGeom, draw:drawMaul, forward:maulForward },   // src/maul.js and src/render-maul.js
  picker:{ PICK, paid:pickPaid, PICK_HEMI, PICK_HEMI_SHORT, ladder:pickLadder, ladderOf:pickLadderOf, countries:pickCountries, clubGroups:pickClubGroups, homeLine:pickHomeLine, find:pickFind, state:() => pick, view:s => pickView[s], build:pickBuild, step:pickStep, at:pickAt, group:pickGroupStep, country:pickCountry, set:pickSet, go:pickGo, primary:pickPrimary, ready:pickReady, kickOff:pickKickOff, fav:pickFav, nav:pickNav, press:pickPress, back:pickBack, shoulder:pickShoulder, lift:pickLift, lifted:pickLifted, hint:pickHint, hintState:pickHintState, first:() => DEFAULT_FOCUS['s-teams'](), key:pickKeyDown,
    filter:pickFilter, filterHow:pickFilterHow, lastPress:() => lastPress, touchFirst, fieldMayFocus, filterClose:pickFilterClose, filterShut:pickFilterShut, filterPick:pickFilterPick, filterTap:pickFilterTap, filterSel, filterType:pickFilterType, filterStep, filterNav:pickFilterNav, filterRoot, filterSearch, filterKb:pickFilterKb, filterable:pickFilterable, findWord:pickFindWord, filterState:() => FL, filterFirst:() => DEFAULT_FOCUS['m-filter'](), resize:pickResize, click:pickClick, one:pickOne, who:pickWho, where:pickWhere, panel:pickPanel, fit:pickFit, made:pickMade, league:pickLeague, HEMI:NATION_HEMI, LIST_HOME, URC_HOME, LIST_LOCAL, LEAGUE_SHORT, LIST_GROUP, PICK_RECENT, PICK_FAV, PICK_KEY, PICK_GROUP },   // the team screen (src/ui-menus.js)
  profile:{ AGES:PROFILE_AGES, GENDERS:PROFILE_GENDERS, LEVELS:PROFILE_LEVELS, at:profileAt, suggest:profileSuggest, setupClub:profileSetupClub, lookClub:profileLookClub, BODIES:PROFILE_BODIES, NUM:PROFILE_NUM, STEPS:PROFILE_STEPS, get:() => profile, set:v => { profile = v; }, clean:cleanProfile, saved:profileSaved, lookClean:profileLookClean, cat:profileCat, level:profileLevel, apply:profileSet, natOf:profileNatOf, careerCat:profileCareerCat, careerLook:profileCareerLook, you:profileYou,
    first:() => profileFirst, setFirst:v => { profileFirst = !!v; }, auto:profileAuto, boot:profileBoot, open:profileSetupOpen, draftUnion:profileDraftUnion, draftTake:profileDraftTake, draftWrite:profileDraftWrite, abandon:profileAbandon, nameSet:profileNameSet, union:profileUnion, run:() => profileRun, step:profileStep, answer:profileAnswer, skip:profileSkip, back:profileBack, clubPick:profileClubPick, end:profileSetupEnd, setupCat:profileSetupCat,
    profileOpen, render:profileRender, age:profileAge, gender:profileGender, settings:profileSettings, decides:profileDecides, catFixed:() => pickCatFixed(), homePic:profileHomePic, draw:profileDraw, artIn:profileArtIn, lookFor:() => lookFor, lookDraft, lookOpen:careerLookOpen, lookSet:careerLookSet },
  lang:{ LANGS, UNIONS, ADVICE:UNION_ADVICE, says:unionSays, union:() => unionId, setUnion:unionSet, unionDevice, mph:windMph, WORDS:LANG_WORDS, set:langSet, get:() => langCode, device:langDevice, page:langPage, T:T_, TN:TN_, side:sideName, num:langNum, listen:v => { langMissed = v; }, missed:() => langMissed, open:langOpen, close:langClose, choose:langChoose, card:() => langCard, setReload:f => { langReload = f; }, watching:() => !!langWatching },   // src/lang.js
  opposition:{ plan:cpuPlan, identity:cpuIdentity, choice:cpuPlanChoice, styles:CPU_PLANS },
  replay3d:{ cfg:REPLAY3D, state:R3, draw:r3Draw, scene:r3Scene, shot:r3Shot, clock:r3Clock, camera:r3Camera, pace:r3Pace, body:r3Body, bodyMesh:r3BodyMesh, hairMesh:r3HairMesh, clips:r3Clips, gait:r3Gait, stride:r3Stride, solve:r3Solve, builds:R3_BUILDS, styles:R3_STYLES, bones:R3_B, stride0:R3_STRIDE, pose:R3_POSE, close:r3Close },
  matchday:{ state:() => dayState, begin:matchdayBegin, end:matchdayEnd,
    venue:dayVenue, groundFor:dayGroundFor, mood:dayGroundMood,
    event:matchdayEvent, candidate:dayReceiver, conditions:matchConditions, tick:matchdayFrame, draw:drawMatchdayIntro,
    record:dayRecord, scoreReplay:dayScoreReplay, replayReady:dayReplayReady, replayDuration:dayReplayDuration, drawReplay:dayDrawReplay,
    watch:dayStartReplay, watching:dayWatching, stop:dayStopReplay, watchFrame:dayWatchFrame,
    skip:daySkipIntro, cue:dayCue, tuning:DAY_TUNE },
  coach:{ HC, W:HC_W, KEYS:HC_KEYS, PROFILE:HC_PROFILE, ALT:HC_ALT, FIT_NAMES:HC_FIT_NAMES, WINDOWS:HC_WINDOWS, STAGES:HC_STAGES, SUMMER:HC_SUMMER, TARGET:HC_TARGET, NEWS:HC_NEWS_LINES, EVERY:HC_EVERY,
    POOLS:HC_NAME_POOLS, FROM:HC_NAME_FROM, DENY:HC_NAME_DENY, SPONSOR:HC_NAME_SPONSOR, nameOk:hcNameOk, nameKey:hcNameKey, deny:hcDeny, nameDraw:hcNameDraw, name:hcName, rng:hcRng, row:hcRow, pts:hcPts, cap:hcCap,
    poolNew:hcPoolNew, calibrate:hcCalibrate, firstSeven:hcFirstSeven, blendOf:hcBlendOf, manAbility:hcManAbility, rating:hcRating, overall:hcOverall, pickSeven:hcPickSeven, pickSquad:hcPickSquad, starsOf:hcStarsOf, develop:hcDevelop, academy:hcAcademy, fitness:hcFitness, formPlayed:hcFormPlayed, kickers:hcKickers, pickKicker:hcPickKicker, calTarget:hcCalTarget, careerKicker, careerGoalNat,
    get:() => headCoach, set:v => { headCoach = v; }, clean:cleanCoach, nations:hcNations, nation:hcNation, defaultNation:hcDefaultNation, calendar:hcCalendar, create:hcNew, start:hcStart, end:hcEnd, open:hcOpen, locked:hcLocked, free:storeCoachFree,
    ahead:hcAhead, man:hcMan, squadMen:hcSquadMen, squadPick:hcSquadPick, squadSet:hcSquadSet, announce:hcAnnounce, sheet:hcSheet, sheetOk:hcSheetOk, sheetSet:hcSheetSet, pickForMe:hcPickForMe, auto:hcAuto, kids:hcKids, swap:hcSwap, captain:hcCaptainSet, kicker:hcKickerSet, recordAs:hcRecord, openWindow:hcOpenWindow,
    shirtOptions:hcShirtOptions, mood:hcMood, blend:hcBlend, sideFor:hcSideFor, play:hcPlay, arm:hcArm, sim:hcSim, record:hcRecordResult, last:() => hcLast, outcome:hcOutcome, target:hcTargetFor, targetLine:hcTargetLine, targetText:hcTargetText,
    advance:hcAdvance, yearEnd:hcYearEnd, newYear:hcNewYear, repair:hcRepair, rename:hcRename, back:hcBack, teamStars:hcTeamStars, manName:hcManName,
    LAYERS:HC_LAYERS, SKIP_TO:HC_SKIP_TO, STOPS:HC_STOPS, STOP_LINES:HC_STOP_LINES, seedFor:hcSeedFor, seeded:hcSeeded, liveMark:hcLiveMark, liveTick:hcLiveTick, LAST_PLAY:HC_LAST_PLAY, resolveLive:hcResolveLive, liveLoad:hcLiveLoad, liveClean:hcLiveClean, skip:hcSkip, skipClean:hcSkipClean, starIds:hcStarIds,
    skipOpen:hcSkipOpen, skipGo:hcSkipGo, skipState:() => hkSkip, skipped:() => hkSkipped, leftNew:() => hcLeftNew, first:id => DEFAULT_FOCUS[id](),
    hub:hcHubOpen, newOpen:hcNewOpen, draft:() => hkDraft, newGo:hcNewGo, homeNote:renderManageHome, fix:hcFix,
    squadOpen:hcSquadOpen, squadTap:hcSquadTap, sel:() => hkSel, manOpen:hcManOpen, manSave:hcManSave, sheetOpen:hcSheetOpen, shirtTap:n => { hkShirt = n; renderHcSheet(); }, playGo:hcPlayGo, simGo:hcSimGo,
    afterMatch:hcAfterMatch, on:hcOn, yearGo:hcYearGo, tableOpen:hcTableOpen, setLast:v => { hcLast = v; },
    breakdown:hcBreakdown, reasons:hcReasons, traitsOf:hcTraitsOf, stageOf:hcStageOf, shirtLean:hcShirtLean, sevenSide:hcSevenSide, manBack:hcManBack, manCaptain:hcManCaptain, renameShow:hcRenameShow, keyOpen:hcKeyOpen, keyClose:hcKeyClose, manFrom:() => hkManFrom,
    HALF:HC_HALF, SAY:HC_SAY, TALK:HC_TALK, TALK_LINES:HC_TALK_LINES, talkClean:hcTalkClean, talkV:hcTalkV, talkFit:hcTalkFit, talkDraw:hcTalkDraw, halfTalkOn:hcHalfTalkOn, halfTalk:hcHalfTalk, halfTalkShow, commentOn:hcCommentOn, comment:hcComment, talkLines:hcTalkLines,
    model:modelMatch, modelTally, modelSide:hcmSide, modelPom:hcmPom, HCM, PLANS:HCM_PLANS, KINDS:HCM_KINDS, modelShare:hcmShare, goldShare:GOLD_SHARE,
    WATCH_PLANS:HC_WATCH_PLANS, WATCH_UNITS:HC_WATCH_UNITS, WATCH_STATES:HC_WATCH_STATES, watchStart:hcWatchStart, watchMatch:hcWatchMatch, watchLevers:hcWatchLevers, watchPlan:hcWatchPlan, watchPlanNow:hcWatchPlanNow, watchLeft:hcWatchLeft, watchHalfOf:hcWatchHalfOf,
    watchTalk:hcWatchTalk, watchTalkOn:hcWatchTalkOn, watchMark:hcWatchMark, watchResolve:hcWatchResolve, watchFinish:hcWatchFinish, watchClean:hcWatchClean, watchView:hcWatchView, watchRating:hcWatchRating, watchClock:hcWatchClock, watchKey:hcWatchKey, watchLive:hcWatchLive,
    watchGo:hcWatchGo, watchState:() => hkW, watchFrame:hcWatchFrame, watchShown:hwShown, watchBed:hcWatchBed, watchPanel:hwPanelSet, watchPlanTap:hwPlan, watchTalkTap:hwTalk, watchSecond:hwSecondHalf, watchPause:hwPauseTap, watchSpeed:hwSpeedTap, watchFinishTap:hwFinish, watchPlace:hwPlace, HW, HW_SPEEDS, HW_LINES, watchLine:hwLine,
    growth:hcGrowth, grow:hcGrow, deeds:hcDeeds, moodNow:hcMoodNow, manNew:hcManNew, manClean:hcManClean, talkTap:hcTalkTap, talkWord:hcTalkWord, talkWordClose:hcTalkWordClose, talkRender:renderHcTalk, talkWordOpen:() => hkWord, yearChange:hkYearChange, coaching:hkCoaching, delta:hkDelta,
    youthIntake, youthPromote, retireRoll, retireOdds:hcRetireOdds, peakOf:hcPeakOf, yearSeed:hcYearSeed, youthStars:hcYouthStars, youthMan:hcYouthMan, youthCan:hcYouthCan, youthPick:hcYouthPick, youthAuto:hcYouthAuto, youthOn:hcYouthOn, youthSeason:hcYouthSeason, youthStart:hcYouthStart, U20_GAMES:HC_U20_GAMES, promoteTap:hcPromoteTap, closeRender:renderHcClose, potOf:hkPotOf,
    youthRoom:hcYouthRoom, releasable:hcReleasable, releaseAuto:hcReleaseAuto, upClean:hcUpClean, swapOpen:hcSwapOpen, swapPick:hcSwapPick, swapClose:hcSwapClose, swapFor:() => hkSwapFor },   // the swap (22 Dec 2026)   // Head Coach (src/coach.js, coach-squad.js, coach-names.js)
  club:{ CLUB, UNION:CLUB_UNION, PYRAMID:CLUB_PYRAMID, DRIFT, driftRow, leagueName:clubLeagueName, world:clubWorld, div:clubDiv, norm:clubNorm, divName:clubDivName, pyramidOf:clubPyramidOf, floors:clubFloors, startOk:clubStartOk, floorOf:clubFloorOf, floorFor:clubFloorFor, chainKeys:clubChainKeys, offers:clubOffers, create:clubWorldNew, code:clubCode, rowOf:clubRowOf, academy:clubAcademy, seedFor:clubSeedFor, rounds:clubRounds, fixtures:clubFixtures, your:clubYour, result:clubResult, record:clubRecord, table:clubTable, pool:clubPool, seasonEnd:clubSeasonEnd, clean:clubWorldClean,
    J:CLUBJ, get job() { return clubJob; }, set job(v) { clubJob = v; }, get mode() { return hcClubMode; }, set mode(v) { hcClubMode = !!v; }, jobOf:hcJob, isClub:hcIsClub, jobNew:clubNew, start:clubStart, end:clubEnd, cleanJob:cleanClub, side:clubSide, team:clubTeam,
    sevenSide:clubSevenSide, ceiling:clubCeiling, devRow:clubDevRow, offersAt:clubOffersAt, ahead:clubAhead, games:clubGames, fitness:clubFitness, due:clubDue, pickSeven:clubPickSeven, targetFor:clubTargetFor,
    mood:clubMood, own:clubOwn, placeNow:clubPlaceNow, lastRound:clubLastRound, outcome:clubOutcome, advance:clubAdvance, sackOffers:clubSackOffers, take:clubTake, yearEnd:clubYearEnd, newSeason:clubNewSeason, fix:clubFix,
    star3:clubStar3, skip:clubSkip, skipClean:clubSkipClean, SKIP_TO:CLUB_SKIP_TO, STOPS:CLUB_STOPS, liveLoad:clubLiveLoad, open:clubOpen, locked:clubLocked, free:storeClubFree, TARGET:CLUB_TARGET, MOOD:CLUB_MOOD, VERDICT:CLUB_VERDICT,
    manageOpen, renderManage, newOpen:clubNewOpen, newGo:clubNewGo, draft:() => cnDraft, union:cnUnion, league:cnLeague, hubOpen:clubHubOpen, tableOpen:clubTableOpen, infoOpen:clubInfoOpen, onGo:clubOnGo, seasonGo:clubSeasonGo, skipGo:clubSkipGo },   // club mode's league engine (src/club-world.js, club-pyramid.js, drift.js; Club 1)
  players:{ KEY:PLAYERS_KEY, BAK:PLAYERS_BAK, BAD:PLAYERS_BAD, BROKEN:PLAYERS_BROKEN, saveKey:playersSaveKey, MAX:PLAYERS_MAX, NAME:PLAYER_NAME, PHONE:PLAYERS_PHONE, COLOURS:PLAYERS_COLOURS, INK:PLAYERS_INK, BUDGET:PLAYERS_BUDGET,
    boot:playersBoot, ensure:playersEnsure, add:playersAdd, switch:playersSwitch, cancel:playersCancel, remove:playersRemove, setupDone:playersSetupDone, list:() => players, saves:playersSaves, clean:cleanPlayers, carry:playersCarry, room:playersRoom, rebuild:playersRebuild,
    on:playersOn, fresh:playersFresh, ready:playersReady, quiet:playersQuiet, quietTaken:playersQuietTaken, initial:playerInitial, badge:playerBadge, setReload:f => { playersReload = f; }, leaving:() => playersLeaving,
    reset:() => { players = null; playersLeaving = false; playersShown = false; playersSeen = ''; }, setSay:f => { playersSay = f; }, stale:playersStale, gone:playersGone, storage:playersStorage,
    open:playersOpen, close:playersClose, manage:playersManage, removeAsk:playersRemoveAsk, removeClose:playersRemoveClose, home:playersHome, start:playersStart, ask:playersAsk, from:() => playersFrom, removing:() => playersRmCard },   // several players on one phone (src/players.js, src/ui-players.js)
  GAME_VERSION,
  get M() { return M; } };

function start(data) {
  load();
  if (data && ('champ' in data || data.settings || data.custom || 'champHistory' in data || 'seasonSerial' in data || 'career' in data || 'importLeague' in data || 'store' in data || 'cup' in data || 'locker' in data || 'profile' in data || 'form' in data)) restore(data);
  if (typeof hcLiveLoad === 'function') hcLiveLoad();   // a Head Coach Test left when the app closed or crashed: finished without you now (src/coach.js)
  if (typeof clubLiveLoad === 'function') clubLiveLoad();   // and a club's game likewise (src/club.js)
  unionSet((typeof profileDraftUnion === 'function' ? profileDraftUnion() : null) ?? settings.union);   // before anything is drawn: the save's union and its language, or the device's (src/lang.js); a setup under way loaded again in the union it picked, that one (src/profile.js, 20 Dec 2026)
  if(career&&!career.path)sevenMigrate(career);
  resize(); setDesk();
  setTimeout(artLoad, 0);                                   // in every case: the demo behind the menu uses them, whatever camera is saved. In the background: an empty pitch or the code-drawn men until they are in, or if they never come
  window.addEventListener('resize', () => { resize(); if (input.stickId === null) restStick(); pickResize(); if (!$('s-cup').hidden) cupFit($('s-cup')); homeFit(); });
  window.addEventListener('orientationchange', () => { unzoom(); setTimeout(() => { resize(); if (input.stickId === null) restStick(); }, 300); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', unzoom);
  startDemo();
  goHome();
  if (window.TRYLINE_PREVIEW) {if(!settings.camPick){settings.cam=4;settings.camPick=true;}}
  else if (!(data && Object.keys(data).length)) playersStart();   // a first launch (no save at all): the profile's setup over the home (src/profile.js). Never with a save, the hot reload's included. With two players or more, Who's Playing? first at a cold launch (src/ui-players.js, 20 Dec 2026)
  linkBoot();                                               // a team link (#club=farnham): the setup's Club on that club, or Make Farnham My Team? (src/ui-menus.js)
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => homeFit()); } catch (e) { /* no font loading API */ }   // My Team's names fitted again in the game's own typeface
  offlineStart();
  ratingsBoot();
  resultsBoot();                                            // results.json, after the home is drawn (src/results.js)
  restStick();
  requestAnimationFrame(frame);
}
try { window.claude?.hot?.snapshot?.(() => ({ champ, settings, custom, champHistory, seasonSerial, career, importLeague, cup, cupTurn, store:{ owned:storeBought }, locker:lockerSaved(), profile:profileSaved(), form:formRec })); } catch (e) { /* not in a viewer */ }
nativeBoot(() => { if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {}); });   // a browser starts at once; the app first puts back a save the web view lost (native.js)
