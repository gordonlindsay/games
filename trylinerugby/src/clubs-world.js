/* =========================================================
   The world's amateur leagues: written by tools/clubs-world.mjs from docs/clubs-world.json, the research (version 1, 2026-12-21).
   Never edited by hand: change the research and run node tools/clubs-world.mjs (its --check proves this file is what the research gives).
   The top amateur tiers of France, Spain, Italy, Japan and Argentina (the owner, 2026-12-18: roughly levels 2 to 4), and South Africa's
   clubs, universities and schools (the owner, 2026-12-21: Western Province's Super League A, the Gold Cup, the Varsity Cup and Shield, the
   schools' top 1st XVs), first XVs only, one list per league (named by its country and level, as England 2: France 2; Buenos Aires and
   Western Cape by their region; Universities and Schools plainly), a league's pools, groups or zones its leagues: France 52, Spain 34, Italy 46, Japan 34, Argentina 30, South Africa 99.
   - A club is written as data.js writes one: its kit and trim, how it plays (3 in each ability, one up and one down from its code: the
     game's own, not the club's), and its line (2025-26; Argentina's and South Africa's 2026; a school its 2025 rank alone, no line). Its rating comes from its league and place (localRated and
     WORLD_BAND, src/ratings.js), never from the abilities here.
   - A name is a place (a town, suburb, district or ground), in the web game and the iPhone game alike: never a company, a sponsor or a
     professional club, and in Argentina never the club's own name. The clubs' own names stay in the research, never in the game. South
     Africa's sides show their usual name here, the web game's (never a sponsor's or a company's), and their place in the iPhone game
     (app/scripts/standalone.mjs, CLUB_NAMES, from the research's name).
   - A kit marked a free choice has no source (or, trim, no source for its trim); every other is the club's colours as the research found
     them, with the source of each. Sourced kits that look alike stay as sourced, as England's do.
   - sizes: each league's table, second XVs and the sides counted but not listed here counted, for localRated. shorts: a league's name on the web's team screen where its own is too
     long (LEAGUE_SHORT, src/data.js). slugs: a pool's group key on the team screen.
   One function declaration, after data.js in src/manifest.json (data.js holds 'use strict'): hoisted, so data.js calls it.
   ========================================================= */
function worldLeagues() {
  return {
    sizes:{
      'Pro D2':16,
      'Nationale':12,
      'Nationale 2 Pool 1':12,
      'Nationale 2 Pool 2':12,
      'División de Honor':11,
      'División de Honor B Grupo A':8,
      'División de Honor B Grupo B':8,
      'División de Honor B Grupo C':8,
      'Serie A Elite':9,
      'Serie A Girone 1':10,
      'Serie A Girone 2':9,
      'Serie A Girone 3':10,
      'Serie A Girone 4':10,
      'League One Division 2':8,
      'League One Division 3':6,
      'Top East League A':5,
      'Top West A League':7,
      'Top Kyushu League':8,
      'URBA Top 14':14,
      'Torneo del Interior A Zona 1':4,
      'Torneo del Interior A Zona 2':4,
      'Torneo del Interior A Zona 3':4,
      'Torneo del Interior A Zona 4':4,
      'Super League A':16,
      'Gold Cup':32,
      'Varsity Cup':8,
      'Varsity Shield':8,
      'South Africa Schools':50,
    },
    shorts:{
      'División de Honor B Grupo A':'DHB Grupo A',
      'División de Honor B Grupo B':'DHB Grupo B',
      'División de Honor B Grupo C':'DHB Grupo C',
      'Torneo del Interior A Zona 1':'Interior A Zona 1',
      'Torneo del Interior A Zona 2':'Interior A Zona 2',
      'Torneo del Interior A Zona 3':'Interior A Zona 3',
      'Torneo del Interior A Zona 4':'Interior A Zona 4',
      'Super League A':'Super League',
      'South Africa Schools':'Schools',
    },
    lists:[
      { key:'fr2', name:K_('France 2'), home:'FRA', level:2, slugs:null, clubs:[
        { id:'VAN', name:'Vannes', kit:'#18116e', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Pro D2', place:1, w:24, d:1, l:5, pf:1092, pa:543 },
        { id:'CLM', name:'Colomiers', kit:'#00137f', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Pro D2', place:2, w:21, d:0, l:9, pf:847, pa:522 },
        { id:'AIX', name:'Aix-en-Provence', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Pro D2', place:3, w:19, d:0, l:11, pf:905, pa:726 },
        { id:'OYO', name:'Oyonnax', kit:'#1c1c1c', trim:'#ed2c2c', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Pro D2', place:4, w:17, d:0, l:13, pf:953, pa:659 },
        { id:'VRO', name:'Valence Romans', kit:'#f2efe6', trim:'#1c1c1c', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Pro D2', place:5, w:19, d:0, l:11, pf:803, pa:760 },
        { id:'BRV', name:'Brive', kit:'#f2efe6', trim:'#1c1c1c', hoops:true, pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Pro D2', place:6, w:17, d:1, l:12, pf:906, pa:642 },
        { id:'AGE', name:'Agen', kit:'#000b4c', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Pro D2', place:7, w:15, d:0, l:15, pf:796, pa:750 },
        { id:'GRE', name:'Grenoble', kit:'#0000ff', trim:'#ff0000', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Pro D2', place:8, w:14, d:0, l:16, pf:739, pa:829 },
        { id:'SAX', name:'Soyaux Angoulême', kit:'#59084e', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Pro D2', place:9, w:13, d:0, l:17, pf:576, pa:770 },
        { id:'BIA', name:'Biarritz', kit:'#ff1100', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Pro D2', place:10, w:12, d:1, l:17, pf:762, pa:879 },
        { id:'DAX', name:'Dax', kit:'#e2001a', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Pro D2', place:11, w:14, d:0, l:16, pf:706, pa:742 },
        { id:'BEZ', name:'Béziers', kit:'#e2001a', trim:'#22427c', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Pro D2', place:12, w:12, d:0, l:18, pf:657, pa:804 },
        { id:'NEV', name:'Nevers', kit:'#ffdb00', trim:'#1b2d52', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Pro D2', place:13, w:11, d:1, l:18, pf:760, pa:1024 },
        { id:'AUR', name:'Aurillac', kit:'#be082e', trim:'#1b2747', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Pro D2', place:14, w:11, d:0, l:19, pf:718, pa:908 },
        { id:'MDM', name:'Mont-de-Marsan', kit:'#ffe600', trim:'#1c1c1c', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Pro D2', place:15, w:11, d:1, l:18, pf:701, pa:950 },
        { id:'CCS', name:'Carcassonne', kit:'#ffff00', trim:'#1c1c1c', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Pro D2', place:16, w:7, d:1, l:22, pf:572, pa:985 },
      ] },
      { key:'fr3', name:K_('France 3'), home:'FRA', level:3, slugs:null, clubs:[
        { id:'ALB', name:'Albi', kit:'#f7e400', trim:'#1c1c1c', hoops:true, pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Nationale', place:1, w:21, d:0, l:5, pf:641, pa:391 },
        { id:'NIC', name:'Nice', kit:'#eb1d26', trim:'#1c1c1c', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Nationale', place:2, w:19, d:0, l:7, pf:736, pa:451 },
        { id:'CHB', name:'Chambéry', kit:'#1c1c1c', trim:'#ffde00', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Nationale', place:3, w:18, d:0, l:8, pf:652, pa:393 },
        { id:'MAS', name:'Massy', kit:'#56a5ec', trim:'#1c1c1c', hoops:true, pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Nationale', place:4, w:20, d:0, l:6, pf:638, pa:438 },
        { id:'NAR', name:'Narbonne', kit:'#ff6300', trim:'#1c1c1c', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Nationale', place:5, w:17, d:1, l:8, pf:701, pa:456 },
        { id:'PER', name:'Périgueux', kit:'#4169e1', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Nationale', place:6, w:18, d:0, l:8, pf:625, pa:443 },
        { id:'RNN', name:'Rouen', kit:'#1c1c1c', trim:'#d01f2e', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Nationale', place:7, w:12, d:1, l:13, pf:552, pa:458 },
        { id:'BBR', name:'Bourg-en-Bresse', kit:'#640064', trim:'#f2efe6', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Nationale', place:8, w:10, d:3, l:13, pf:502, pa:539 },
        { id:'BGJ', name:'Bourgoin-Jallieu', kit:'#a9dcf7', trim:'#7a003c', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Nationale', place:9, w:12, d:0, l:14, pf:496, pa:540 },
        { id:'SRS', name:'Suresnes', kit:'#0c6a31', trim:'#1c1c1c', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Nationale', place:10, w:11, d:2, l:13, pf:534, pa:512 },
        { id:'REN', name:'Rennes', kit:'#1c1c1c', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Nationale', place:11, w:10, d:1, l:15, pf:437, pa:528 },
        { id:'MCQ', name:'Marcq-en-Barœul', kit:'#f6e100', trim:'#0a263d', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Nationale', place:12, w:8, d:0, l:18, pf:473, pa:638 },
      ] },
      { key:'fr4', name:K_('France 4'), home:'FRA', level:4, slugs:{ 'Nationale 2 Pool 1':'pool-1', 'Nationale 2 Pool 2':'pool-2' }, clubs:[
        { id:'ORL', name:'Orléans', kit:'#1c1c1c', trim:'#fff000', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Nationale 2 Pool 1', place:1, w:15, d:0, l:7, pf:661, pa:395 },
        { id:'LGN', name:'Langon', kit:'#e31613', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Nationale 2 Pool 1', place:2, w:15, d:0, l:7, pf:523, pa:411 },
        { id:'SLS', name:'Salles', kit:'#e2001a', trim:'#f2efe6', hoops:true, pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Nationale 2 Pool 1', place:3, w:14, d:1, l:7, pf:541, pa:511 },
        { id:'TYR', name:'Tyrosse', kit:'#e62418', trim:'#16304f', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Nationale 2 Pool 1', place:4, w:12, d:0, l:10, pf:541, pa:442 },
        { id:'NTS', name:'Nantes', kit:'#f2efe6', trim:'#00703c', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Nationale 2 Pool 1', place:5, w:12, d:0, l:10, pf:521, pa:488 },
        { id:'VDA', name:'Valence-d\'Agen', kit:'#72c0dc', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'Nationale 2 Pool 1', place:6, w:12, d:0, l:10, pf:522, pa:544 },
        { id:'SJL', name:'St-Jean-de-Luz', kit:'#009900', trim:'#ff0000', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Nationale 2 Pool 1', place:7, w:11, d:0, l:11, pf:448, pa:481 },
        { id:'MLN', name:'Mauléon', kit:'#ff0000', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:3, stamina:2, league:'Nationale 2 Pool 1', place:8, w:10, d:2, l:10, pf:371, pa:441 },
        { id:'GRL', name:'Graulhet', kit:'#1c1c1c', trim:'#df002b', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Nationale 2 Pool 1', place:9, w:8, d:1, l:13, pf:449, pa:522 },
        { id:'DSD', name:'Drancy St-Denis', kit:'#0000ff', trim:'#f5c400', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Nationale 2 Pool 1', place:10, w:10, d:0, l:12, pf:481, pa:523 },
        { id:'MMD', name:'Marmande', kit:'#0064a6', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Nationale 2 Pool 1', place:11, w:6, d:0, l:16, pf:486, pa:537 },
        { id:'ANG', name:'Anglet', kit:'#0219b9', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Nationale 2 Pool 1', place:12, w:5, d:0, l:17, pf:372, pa:621 },
        { id:'VIE', name:'Vienne', kit:'#87ceeb', trim:'#f2efe6', hoops:true, pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Nationale 2 Pool 2', place:1, w:14, d:0, l:8, pf:533, pa:395 },
        { id:'MCN', name:'Mâcon', kit:'#4169e1', trim:'#d01f2e', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Nationale 2 Pool 2', place:2, w:14, d:0, l:7, pf:563, pa:429 },
        { id:'AUC', name:'Auch', kit:'#f70007', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Nationale 2 Pool 2', place:3, w:12, d:2, l:8, pf:585, pa:405 },
        { id:'RUM', name:'Rumilly', kit:'#ff0800', trim:'#1c1c1c', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Nationale 2 Pool 2', place:4, w:12, d:0, l:10, pf:556, pa:421 },
        { id:'AUB', name:'Aubenas', kit:'#ffff00', trim:'#255aa6', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Nationale 2 Pool 2', place:5, w:12, d:0, l:10, pf:546, pa:487 },
        { id:'GEN', name:'Geneva', kit:'#6e0b14', trim:'#f2efe6', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'Nationale 2 Pool 2', place:6, w:12, d:0, l:10, pf:471, pa:480 },
        { id:'FLE', name:'Fleurance', kit:'#87ceeb', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Nationale 2 Pool 2', place:7, w:12, d:0, l:10, pf:478, pa:521 },
        { id:'NIM', name:'Nîmes', kit:'#008000', trim:'#d01f2e', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Nationale 2 Pool 2', place:8, w:10, d:1, l:11, pf:523, pa:499 },
        { id:'VIL', name:'Villeurbanne', kit:'#74acdf', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Nationale 2 Pool 2', place:9, w:10, d:0, l:12, pf:456, pa:517 },
        { id:'LSY', name:'La Seyne-sur-Mer', kit:'#c50011', trim:'#1b2747', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Nationale 2 Pool 2', place:10, w:7, d:1, l:13, pf:397, pa:543 },
        { id:'TRI', name:'Tricastin', kit:'#f0d000', trim:'#0000ff', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Nationale 2 Pool 2', place:11, w:7, d:0, l:15, pf:451, pa:613 },
        { id:'LMZ', name:'Lannemezan', kit:'#ff0000', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Nationale 2 Pool 2', place:12, w:7, d:0, l:15, pf:361, pa:610 },
      ] },
      { key:'es1', name:K_('Spain'), home:'ESP', level:1, slugs:null, clubs:[
        { id:'VLD', name:'Valladolid', kit:'#000080', trim:'#ffffff', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'División de Honor', place:1, w:12, d:0, l:3, pf:493, pa:301 },
        { id:'BGS', name:'Burgos', kit:'#eecc00', trim:'#000000', hoops:true, pace:3, power:4, handling:3, kicking:2, stamina:3, league:'División de Honor', place:2, w:9, d:2, l:4, pf:540, pa:334 },
        { id:'ACB', name:'Alcobendas', kit:'#800000', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'División de Honor', place:3, w:10, d:1, l:4, pf:430, pa:368 },   // trim a free choice
        { id:'MCA', name:'Moncloa-Aravaca', kit:'#c2dfff', trim:'#0000ff', hoops:true, pace:2, power:3, handling:3, kicking:3, stamina:4, league:'División de Honor', place:4, w:7, d:1, l:7, pf:447, pa:390 },
        { id:'HZA', name:'Hortaleza', kit:'#ffffff', trim:'#0000cd', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'División de Honor', place:5, w:8, d:0, l:7, pf:423, pa:426 },
        { id:'LVJ', name:'La Vila Joiosa', kit:'#3349ff', trim:'#ffffff', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'División de Honor', place:6, w:5, d:0, l:10, pf:390, pa:547 },
        { id:'ORZ', name:'Ordizia', kit:'#00008b', trim:'#ff0000', hoops:true, pace:2, power:4, handling:3, kicking:3, stamina:3, league:'División de Honor', place:7, w:6, d:1, l:7, pf:340, pa:362 },
        { id:'ESL', name:'El Salvador', kit:'#ffffff', trim:'#000000', hoops:true, pace:3, power:2, handling:4, kicking:3, stamina:3, league:'División de Honor', place:8, w:7, d:0, l:7, pf:324, pa:339 },
        { id:'SBO', name:'Sant Boi', kit:'#007eff', trim:'#ffffff', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'División de Honor', place:9, w:5, d:0, l:9, pf:313, pa:332 },
        { id:'SVL', name:'Sevilla', kit:'#0000a5', trim:'#ffffff', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'División de Honor', place:10, w:5, d:1, l:8, pf:336, pa:461 },
        { id:'HGU', name:'Horta-Guinardó', kit:'#00009f', trim:'#bf0030', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'División de Honor', place:11, w:3, d:0, l:11, pf:231, pa:407 },
      ] },
      { key:'es3', name:K_('Spain 3'), home:'ESP', level:3, slugs:{ 'División de Honor B Grupo A':'grupo-a', 'División de Honor B Grupo B':'grupo-b', 'División de Honor B Grupo C':'grupo-c' }, clubs:[
        { id:'GTX', name:'Getxo', kit:'#ffff00', trim:'#000000', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'División de Honor B Grupo A', place:1, w:14, d:0, l:0, pf:719, pa:98 },
        { id:'ZRZ', name:'Zarautz', kit:'#000000', trim:'#ff5d8c', pace:3, power:4, handling:3, kicking:3, stamina:2, league:'División de Honor B Grupo A', place:2, w:12, d:0, l:2, pf:498, pa:207 },
        { id:'BLB', name:'Bilbao', kit:'#ffffff', trim:'#ff0000', hoops:true, pace:3, power:4, handling:3, kicking:2, stamina:3, league:'División de Honor B Grupo A', place:3, w:10, d:0, l:4, pf:420, pa:243 },
        { id:'VIT', name:'Vitoria-Gasteiz', kit:'#000000', trim:'#ff0000', hoops:true, pace:3, power:2, handling:4, kicking:3, stamina:3, league:'División de Honor B Grupo A', place:4, w:6, d:0, l:8, pf:338, pa:415 },
        { id:'STD', name:'Santander', kit:'#6fb7e6', trim:'#1b2747', pace:3, power:4, handling:3, kicking:3, stamina:2, league:'División de Honor B Grupo A', place:5, w:6, d:0, l:8, pf:296, pa:394 },   // colours a free choice
        { id:'ARN', name:'Aranda de Duero', kit:'#f2efe6', trim:'#2050b0', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'División de Honor B Grupo A', place:6, w:4, d:0, l:10, pf:230, pa:477 },   // colours a free choice
        { id:'PMP', name:'Pamplona', kit:'#006633', trim:'#ffffff', hoops:true, pace:3, power:3, handling:4, kicking:2, stamina:3, league:'División de Honor B Grupo A', place:7, w:3, d:0, l:11, pf:244, pa:432 },
        { id:'OVI', name:'Oviedo', kit:'#0033cc', trim:'#ffffff', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'División de Honor B Grupo A', place:8, w:1, d:0, l:13, pf:173, pa:652 },
        { id:'VLC', name:'Valencia', kit:'#000000', trim:'#ff0000', hoops:true, pace:4, power:3, handling:3, kicking:2, stamina:3, league:'División de Honor B Grupo B', place:1, w:13, d:0, l:1, pf:487, pa:178 },
        { id:'AND', name:'Andorra la Vella', kit:'#0000ff', trim:'#ffff00', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'División de Honor B Grupo B', place:2, w:12, d:0, l:2, pf:532, pa:225 },
        { id:'PBN', name:'Poblenou', kit:'#2050b0', trim:'#f2b01e', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'División de Honor B Grupo B', place:3, w:10, d:0, l:4, pf:521, pa:251 },   // colours a free choice
        { id:'MJC', name:'Montjuïc', kit:'#000000', trim:'#ffffff', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'División de Honor B Grupo B', place:4, w:9, d:0, l:5, pf:447, pa:338 },
        { id:'CVI', name:'Calvià', kit:'#000000', trim:'#ffffff', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'División de Honor B Grupo B', place:5, w:4, d:0, l:10, pf:308, pa:386 },
        { id:'SIT', name:'Sitges', kit:'#02a724', trim:'#01008a', hoops:true, pace:2, power:4, handling:3, kicking:3, stamina:3, league:'División de Honor B Grupo B', place:6, w:3, d:0, l:11, pf:292, pa:529 },
        { id:'PLM', name:'Palma', kit:'#008f39', trim:'#ffffff', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'División de Honor B Grupo B', place:7, w:3, d:0, l:11, pf:182, pa:535 },
        { id:'LHO', name:'L\'Hospitalet', kit:'#ff7f00', trim:'#000080', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'División de Honor B Grupo B', place:8, w:2, d:0, l:12, pf:232, pa:559 },
        { id:'SDR', name:'Soto del Real', kit:'#008000', trim:'#ffffff', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'División de Honor B Grupo C', place:1, w:12, d:0, l:2, pf:530, pa:216 },
        { id:'SPB', name:'San Pablo', kit:'#b30000', trim:'#013220', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'División de Honor B Grupo C', place:2, w:11, d:0, l:3, pf:515, pa:236 },
        { id:'ALH', name:'Alcalá', kit:'#ff0000', trim:'#ffffff', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'División de Honor B Grupo C', place:3, w:11, d:0, l:3, pf:425, pa:237 },
        { id:'VKS', name:'Vallecas', kit:'#ffffff', trim:'#ff0000', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'División de Honor B Grupo C', place:4, w:8, d:0, l:6, pf:414, pa:405 },
        { id:'JAE', name:'Jaén', kit:'#013220', trim:'#008000', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'División de Honor B Grupo C', place:6, w:5, d:0, l:9, pf:337, pa:422 },
        { id:'MAJ', name:'Majadahonda', kit:'#000067', trim:'#ff0000', hoops:true, pace:4, power:2, handling:3, kicking:3, stamina:3, league:'División de Honor B Grupo C', place:7, w:4, d:0, l:10, pf:312, pa:366 },
        { id:'MAG', name:'Málaga', kit:'#2d572c', trim:'#ff69b4', hoops:true, pace:3, power:3, handling:2, kicking:3, stamina:4, league:'División de Honor B Grupo C', place:8, w:0, d:0, l:14, pf:116, pa:809 },
      ] },
      { key:'it2', name:K_('Italy 2'), home:'ITA', level:2, slugs:null, clubs:[
        { id:'REM', name:'Reggio Emilia', kit:'#960018', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Elite', place:1, w:14, d:0, l:2, pf:518, pa:209 },
        { id:'ROV', name:'Rovigo', kit:'#026ce4', trim:'#ff2832', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Serie A Elite', place:2, w:12, d:1, l:3, pf:568, pa:210 },
        { id:'PDV', name:'Padova', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Elite', place:3, w:12, d:0, l:4, pf:507, pa:269 },
        { id:'VIA', name:'Viadana', kit:'#f8ea1b', trim:'#1c1c1c', pace:3, power:4, handling:3, kicking:3, stamina:2, league:'Serie A Elite', place:4, w:11, d:0, l:5, pf:456, pa:310 },
        { id:'PGA', name:'Ponte Galeria', kit:'#990066', trim:'#6fb7e6', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Serie A Elite', place:5, w:8, d:1, l:7, pf:485, pa:399 },
        { id:'MOG', name:'Mogliano', kit:'#003366', trim:'#f2efe6', hoops:true, pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Serie A Elite', place:6, w:6, d:0, l:10, pf:339, pa:393 },
        { id:'VIC', name:'Vicenza', kit:'#dd0000', trim:'#f2efe6', hoops:true, pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Serie A Elite', place:7, w:3, d:0, l:13, pf:336, pa:516 },
        { id:'PCZ', name:'Piacenza', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Serie A Elite', place:8, w:4, d:0, l:12, pf:231, pa:610 },
        { id:'BLL', name:'Biella', kit:'#47a868', trim:'#ffc926', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Serie A Elite', place:9, w:1, d:0, l:15, pf:309, pa:833 },
      ] },
      { key:'it3', name:K_('Italy 3'), home:'ITA', level:3, slugs:{ 'Serie A Girone 1':'girone-1', 'Serie A Girone 2':'girone-2', 'Serie A Girone 3':'girone-3', 'Serie A Girone 4':'girone-4' }, clubs:[
        { id:'PBG', name:'Parabiago', kit:'#0000aa', trim:'#ff0000', hoops:true, pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Serie A Girone 1', place:1, w:14, d:0, l:4, pf:516, pa:294 },
        { id:'CAV', name:'Calvisano', kit:'#1c1c1c', trim:'#f5c400', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Serie A Girone 1', place:2, w:13, d:1, l:4, pf:483, pa:358 },
        { id:'GRU', name:'Grugliasco', kit:'#0434b1', trim:'#f2efe6', hoops:true, pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Serie A Girone 1', place:3, w:12, d:0, l:6, pf:535, pa:389 },
        { id:'VER', name:'Verona', kit:'#555555', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 1', place:4, w:10, d:0, l:8, pf:491, pa:402 },
        { id:'AVZ', name:'Avezzano', kit:'#f9f608', trim:'#1c1c1c', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Serie A Girone 1', place:5, w:10, d:0, l:8, pf:431, pa:433 },
        { id:'FLA', name:'Flaminio', kit:'#00002f', trim:'#820004', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Serie A Girone 1', place:6, w:8, d:1, l:9, pf:440, pa:490 },
        { id:'LIV', name:'Livorno', kit:'#f2efe6', trim:'#20b010', hoops:true, pace:3, power:4, handling:3, kicking:3, stamina:2, league:'Serie A Girone 1', place:7, w:6, d:0, l:12, pf:426, pa:480 },
        { id:'ALT', name:'Altichiero', kit:'#55aaff', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Serie A Girone 1', place:8, w:7, d:0, l:11, pf:435, pa:574 },
        { id:'SET', name:'Settimo Torinese', kit:'#f6cb00', trim:'#2050b0', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 1', place:10, w:4, d:0, l:14, pf:372, pa:591 },
        { id:'MON', name:'Montanara', kit:'#1e3c94', trim:'#ffff00', hoops:true, pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Serie A Girone 2', place:1, w:14, d:1, l:1, pf:593, pa:354 },
        { id:'PZA', name:'Beltrametti', kit:'#ff0000', trim:'#f2efe6', hoops:true, pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Serie A Girone 2', place:2, w:13, d:1, l:2, pf:548, pa:332 },
        { id:'CSL', name:'Città Studi', kit:'#014da2', trim:'#01915c', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Serie A Girone 2', place:3, w:12, d:1, l:3, pf:485, pa:324 },
        { id:'SEG', name:'Segrate', kit:'#f2efe6', trim:'#ff0000', hoops:true, pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 2', place:4, w:7, d:2, l:7, pf:463, pa:433 },
        { id:'ALG', name:'Alghero', kit:'#ffff00', trim:'#1c1c1c', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Serie A Girone 2', place:5, w:8, d:0, l:8, pf:472, pa:409 },
        { id:'AMU', name:'Milano', kit:'#1c1c1c', trim:'#f9dc29', hoops:true, pace:3, power:4, handling:3, kicking:3, stamina:2, league:'Serie A Girone 2', place:6, w:5, d:1, l:10, pf:392, pa:479 },
        { id:'MOD', name:'Modena', kit:'#008000', trim:'#000080', hoops:true, pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Serie A Girone 2', place:7, w:4, d:1, l:11, pf:387, pa:442 },
        { id:'LEC', name:'Lecco', kit:'#1699f3', trim:'#192464', hoops:true, pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Serie A Girone 2', place:8, w:4, d:0, l:12, pf:314, pa:489 },
        { id:'AOS', name:'Aosta', kit:'#f5c400', trim:'#1c1c1c', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Serie A Girone 2', place:9, w:1, d:1, l:14, pf:279, pa:671 },
        { id:'PAE', name:'Paese', kit:'#0434b1', trim:'#ff221a', hoops:true, pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 3', place:1, w:17, d:0, l:1, pf:529, pa:306 },
        { id:'CSS', name:'Casale sul Sile', kit:'#ff0000', trim:'#f2efe6', hoops:true, pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 3', place:2, w:14, d:0, l:4, pf:509, pa:339 },
        { id:'PES', name:'Pesaro', kit:'#f2b01e', trim:'#c8102e', hoops:true, pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Serie A Girone 3', place:3, w:13, d:1, l:4, pf:429, pa:361 },
        { id:'SGI', name:'San Giuseppe', kit:'#e31818', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'Serie A Girone 3', place:4, w:8, d:0, l:10, pf:456, pa:456 },
        { id:'VAL', name:'Valpolicella', kit:'#1c1c1c', trim:'#dd0000', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 3', place:5, w:8, d:0, l:10, pf:467, pa:426 },
        { id:'VLL', name:'Villorba', kit:'#f5c400', trim:'#2050b0', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Serie A Girone 3', place:6, w:7, d:0, l:11, pf:424, pa:434 },
        { id:'RAV', name:'Ravenna', kit:'#bb0000', trim:'#1c1c1c', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Serie A Girone 3', place:8, w:5, d:0, l:13, pf:440, pa:501 },
        { id:'BDP', name:'Badia Polesine', kit:'#01b7e6', trim:'#f2efe6', hoops:true, pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 3', place:9, w:6, d:0, l:12, pf:414, pa:495 },
        { id:'FLT', name:'Feltre', kit:'#7b1c20', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Serie A Girone 3', place:10, w:4, d:1, l:13, pf:364, pa:573 },
        { id:'CVV', name:'Civitavecchia', kit:'#f2efe6', trim:'#ff0000', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Serie A Girone 4', place:1, w:17, d:0, l:1, pf:791, pa:373 },
        { id:'PRS', name:'Prato Sesto', kit:'#1c1c1c', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 4', place:2, w:17, d:0, l:1, pf:766, pa:349 },
        { id:'SBT', name:'San Benedetto', kit:'#ff0000', trim:'#0e3091', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 4', place:3, w:11, d:0, l:7, pf:576, pa:382 },
        { id:'LAQ', name:'L\'Aquila', kit:'#006600', trim:'#1c1c1c', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Serie A Girone 4', place:4, w:9, d:1, l:8, pf:469, pa:485 },
        { id:'TPG', name:'Tor Pagnotta', kit:'#f2efe6', trim:'#1c1c1c', hoops:true, pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Serie A Girone 4', place:5, w:8, d:2, l:8, pf:361, pa:399 },
        { id:'FIR', name:'Firenze', kit:'#f2efe6', trim:'#5b2a86', hoops:true, pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 4', place:6, w:9, d:0, l:9, pf:415, pa:370 },
        { id:'PGC', name:'Paganica', kit:'#c8102e', trim:'#1c1c1c', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 4', place:7, w:6, d:2, l:10, pf:352, pa:443 },
        { id:'NAF', name:'Napoli Afragola', kit:'#2050b0', trim:'#c8102e', hoops:true, pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 4', place:8, w:5, d:0, l:13, pf:374, pa:591 },
        { id:'ACQ', name:'Acqua Acetosa', kit:'#6bc7f9', trim:'#f2efe6', hoops:true, pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Serie A Girone 4', place:9, w:3, d:1, l:14, pf:348, pa:549 },
        { id:'ROM', name:'Roma', kit:'#f5c400', trim:'#2050b0', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Serie A Girone 4', place:10, w:2, d:0, l:16, pf:266, pa:777 },
      ] },
      { key:'jp2', name:K_('Japan 2'), home:'JPN', level:2, slugs:null, clubs:[
        { id:'KRY', name:'Kariya', kit:'#0ea8e5', trim:'#ef7b00', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'League One Division 2', place:1, w:11, d:0, l:3, pf:667, pa:340 },
        { id:'KOT', name:'Koto', kit:'#0c306b', trim:'#f2efe6', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'League One Division 2', place:2, w:10, d:0, l:4, pf:379, pa:339 },   // trim a free choice
        { id:'HGO', name:'Higashiosaka', kit:'#a02939', trim:'#233b6c', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'League One Division 2', place:3, w:10, d:0, l:4, pf:552, pa:423 },
        { id:'TKT', name:'Tokatsu', kit:'#008000', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'League One Division 2', place:4, w:8, d:0, l:6, pf:430, pa:336 },   // trim a free choice
        { id:'FKO', name:'Fukuoka', kit:'#8c243c', trim:'#f5c400', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'League One Division 2', place:5, w:7, d:0, l:7, pf:385, pa:417 },
        { id:'OSK', name:'Osaka', kit:'#ed1a3d', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'League One Division 2', place:6, w:6, d:0, l:8, pf:322, pa:454 },   // trim a free choice
        { id:'KMI', name:'Kamaishi', kit:'#d3030c', trim:'#7f0a13', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'League One Division 2', place:7, w:3, d:0, l:11, pf:344, pa:485 },
        { id:'HNO', name:'Shinmachi', kit:'#bf012a', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'League One Division 2', place:8, w:1, d:0, l:13, pf:290, pa:575 },   // trim a free choice
      ] },
      { key:'jp3', name:K_('Japan 3'), home:'JPN', level:3, slugs:null, clubs:[
        { id:'HIR', name:'Hiroshima', kit:'#ff0000', trim:'#1c1c1c', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'League One Division 3', place:1, w:14, d:0, l:1, pf:658, pa:350 },
        { id:'SYM', name:'Sayama', kit:'#023793', trim:'#f2efe6', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'League One Division 3', place:2, w:12, d:1, l:2, pf:712, pa:246 },
        { id:'AKS', name:'Akishima', kit:'#89c4e2', trim:'#002c75', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'League One Division 3', place:3, w:6, d:0, l:9, pf:426, pa:546 },
        { id:'CKG', name:'Chikugo', kit:'#2a5caa', trim:'#f2efe6', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'League One Division 3', place:4, w:5, d:2, l:8, pf:377, pa:513 },   // trim a free choice
        { id:'SKA', name:'Saka', kit:'#ea0015', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'League One Division 3', place:5, w:3, d:1, l:11, pf:327, pa:572 },
        { id:'TDA', name:'Toda', kit:'#1b3162', trim:'#ffd700', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'League One Division 3', place:6, w:3, d:0, l:12, pf:263, pa:536 },
      ] },
      { key:'jp4', name:K_('Japan 4'), home:'JPN', level:4, slugs:{ 'Top East League A':'east', 'Top West A League':'west', 'Top Kyushu League':'kyushu' }, clubs:[
        { id:'KSW', name:'Kashiwa', kit:'#f2efe6', trim:'#2050b0', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Top East League A', place:1, w:8, d:0, l:0, pf:394, pa:113 },   // colours a free choice
        { id:'OMR', name:'Omori', kit:'#0000ff', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'Top East League A', place:2, w:6, d:0, l:2, pf:297, pa:124 },   // trim a free choice
        { id:'YMN', name:'Yamanashi', kit:'#470a22', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Top East League A', place:3, w:3, d:0, l:5, pf:119, pa:322 },   // trim a free choice
        { id:'HCJ', name:'Hachioji', kit:'#6fb7e6', trim:'#1b2747', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'Top East League A', place:4, w:2, d:0, l:6, pf:170, pa:323 },   // colours a free choice
        { id:'IBK', name:'Ibaraki', kit:'#ff710a', trim:'#f2efe6', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Top East League A', place:5, w:1, d:0, l:7, pf:126, pa:224 },   // trim a free choice
        { id:'NSN', name:'Nisshin', kit:'#e8731c', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Top West A League', place:1, w:5, d:0, l:1, pf:215, pa:109 },   // trim a free choice
        { id:'OSC', name:'Osaka City', kit:'#f2b01e', trim:'#1b2747', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Top West A League', place:2, w:5, d:0, l:1, pf:208, pa:115 },   // colours a free choice
        { id:'OSP', name:'Osaka Police', kit:'#1c1c1c', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Top West A League', place:3, w:4, d:0, l:2, pf:242, pa:126 },   // trim a free choice
        { id:'SUM', name:'Suma', kit:'#0a3890', trim:'#1c1c1c', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Top West A League', place:4, w:3, d:0, l:3, pf:141, pa:130 },
        { id:'KYO', name:'Kyoto', kit:'#fc0391', trim:'#1c1c1c', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Top West A League', place:5, w:2, d:0, l:4, pf:152, pa:137 },
        { id:'NKG', name:'Nakagyo', kit:'#c2185b', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Top West A League', place:6, w:2, d:0, l:4, pf:165, pa:192 },   // colours a free choice
        { id:'FJO', name:'Fujioka', kit:'#102040', trim:'#2050a0', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Top West A League', place:7, w:0, d:0, l:6, pf:44, pa:358 },
        { id:'YWT', name:'Yawata', kit:'#2050b0', trim:'#e8731c', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Top Kyushu League', place:1, w:4, d:0, l:1, pf:342, pa:99 },
        { id:'KKY', name:'Kitakyushu', kit:'#109a52', trim:'#1c1c1c', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Top Kyushu League', place:2, w:4, d:0, l:1, pf:328, pa:96 },   // colours a free choice
        { id:'MNK', name:'Munakata', kit:'#ed1a3d', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Top Kyushu League', place:3, w:4, d:0, l:1, pf:292, pa:96 },   // trim a free choice
        { id:'KGA', name:'Koga', kit:'#5e2a84', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Top Kyushu League', place:4, w:2, d:0, l:3, pf:205, pa:188 },   // colours a free choice
        { id:'NGS', name:'Nagasaki', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Top Kyushu League', place:5, w:3, d:0, l:2, pf:199, pa:148 },   // trim a free choice
        { id:'KGS', name:'Kagoshima', kit:'#1b2747', trim:'#6fb7e6', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Top Kyushu League', place:6, w:2, d:0, l:3, pf:109, pa:243 },   // colours a free choice
        { id:'HKT', name:'Hakata', kit:'#e8731c', trim:'#1c1c1c', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Top Kyushu League', place:7, w:1, d:0, l:4, pf:65, pa:318 },   // colours a free choice
        { id:'STM', name:'Satsuma', kit:'#0f5a32', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Top Kyushu League', place:8, w:0, d:0, l:5, pf:43, pa:395 },   // colours a free choice
      ] },
      { key:'ar1', name:K_('Buenos Aires'), home:'ARG', level:2, slugs:null, clubs:[
        { id:'BNV', name:'Benavídez', kit:'#7d1222', trim:'#ff8000', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'URBA Top 14', place:1, w:24, d:1, l:1, pf:938, pa:563 },
        { id:'SIS', name:'Acassuso', kit:'#1c1c1c', trim:'#ffffff', hoops:true, pace:2, power:3, handling:3, kicking:3, stamina:4, league:'URBA Top 14', place:2, w:20, d:0, l:6, pf:868, pa:620 },
        { id:'DTO', name:'Don Torcuato', kit:'#0199e4', trim:'#ffcc00', hoops:true, pace:3, power:3, handling:3, kicking:2, stamina:4, league:'URBA Top 14', place:3, w:19, d:0, l:7, pf:951, pa:678 },
        { id:'TTG', name:'Tortuguitas', kit:'#ffffff', trim:'#ff0000', hoops:true, pace:3, power:2, handling:3, kicking:4, stamina:3, league:'URBA Top 14', place:4, w:17, d:0, l:9, pf:946, pa:608 },
        { id:'BOL', name:'Boulogne', kit:'#ffffff', trim:'#6fb7e6', hoops:true, pace:2, power:3, handling:4, kicking:3, stamina:3, league:'URBA Top 14', place:5, w:18, d:0, l:8, pf:925, pa:654 },
        { id:'TOL', name:'Tolosa', kit:'#009900', trim:'#ffd700', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'URBA Top 14', place:6, w:15, d:1, l:10, pf:773, pa:781 },
        { id:'BLG', name:'Virrey del Pino', kit:'#601b27', trim:'#ffcc00', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'URBA Top 14', place:7, w:11, d:1, l:14, pf:804, pa:808 },
        { id:'BVI', name:'Bella Vista', kit:'#ffcc00', trim:'#000080', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'URBA Top 14', place:8, w:11, d:0, l:15, pf:648, pa:656 },
        { id:'VDM', name:'Villa de Mayo', kit:'#0099ff', trim:'#1c1c1c', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'URBA Top 14', place:9, w:9, d:1, l:16, pf:858, pa:844 },
        { id:'RSR', name:'Plaza Jewell', kit:'#af003d', trim:'#87cefa', hoops:true, pace:4, power:2, handling:3, kicking:3, stamina:3, league:'URBA Top 14', place:10, w:9, d:0, l:17, pf:777, pa:983 },
        { id:'GNT', name:'Manuel B. Gonnet', kit:'#ffdd00', trim:'#000066', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'URBA Top 14', place:11, w:8, d:0, l:18, pf:632, pa:826 },
        { id:'VCT', name:'Victoria', kit:'#1a2d69', trim:'#ffffff', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'URBA Top 14', place:12, w:8, d:0, l:18, pf:637, pa:852 },
        { id:'MRN', name:'Morón', kit:'#ffffff', trim:'#ff0000', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'URBA Top 14', place:13, w:8, d:0, l:18, pf:656, pa:1038 },
        { id:'PLR', name:'Pilar', kit:'#043464', trim:'#ffffff', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'URBA Top 14', place:14, w:3, d:0, l:23, pf:493, pa:995 },
      ] },
      { key:'ar2', name:K_('Argentina Interior'), home:'ARG', level:2, slugs:{ 'Torneo del Interior A Zona 1':'zona-1', 'Torneo del Interior A Zona 2':'zona-2', 'Torneo del Interior A Zona 3':'zona-3', 'Torneo del Interior A Zona 4':'zona-4' }, clubs:[
        { id:'YBU', name:'Yerba Buena', kit:'#008000', trim:'#1c1c1c', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'Torneo del Interior A Zona 1', place:1, w:5, d:0, l:1, pf:189, pa:112 },
        { id:'LDC', name:'Luján de Cuyo', kit:'#ffffff', trim:'#00008b', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Torneo del Interior A Zona 1', place:2, w:3, d:0, l:3, pf:151, pa:127 },
        { id:'RCE', name:'Rosario Centro', kit:'#000099', trim:'#ffff00', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Torneo del Interior A Zona 1', place:3, w:3, d:0, l:3, pf:147, pa:159 },
        { id:'EBE', name:'El Bermejo', kit:'#ffffff', trim:'#1c1c1c', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Torneo del Interior A Zona 1', place:4, w:1, d:0, l:5, pf:94, pa:183 },   // trim a free choice
        { id:'VWA', name:'Villa Warcalde', kit:'#ffffff', trim:'#1c1c1c', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Torneo del Interior A Zona 2', place:1, w:6, d:0, l:0, pf:299, pa:68 },
        { id:'PNA', name:'Paraná', kit:'#ffffff', trim:'#1c1c1c', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Torneo del Interior A Zona 2', place:2, w:4, d:0, l:2, pf:198, pa:83 },
        { id:'RCU', name:'Río Cuarto', kit:'#a9a9a9', trim:'#000080', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'Torneo del Interior A Zona 2', place:3, w:1, d:0, l:5, pf:113, pa:206 },
        { id:'RES', name:'Resistencia', kit:'#f2b01e', trim:'#1c1c1c', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Torneo del Interior A Zona 2', place:4, w:1, d:0, l:5, pf:44, pa:297 },   // colours a free choice
        { id:'FIS', name:'Fisherton', kit:'#337700', trim:'#ffffff', hoops:true, pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Torneo del Interior A Zona 3', place:1, w:5, d:0, l:1, pf:232, pa:148 },
        { id:'SVJ', name:'Sauce Viejo', kit:'#ffffff', trim:'#063871', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Torneo del Interior A Zona 3', place:2, w:3, d:0, l:3, pf:192, pa:200 },
        { id:'JSP', name:'Jardín Espinosa', kit:'#ff0000', trim:'#1c1c1c', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Torneo del Interior A Zona 3', place:3, w:2, d:0, l:4, pf:156, pa:194 },
        { id:'AAL', name:'Alto Alberdi', kit:'#ffffff', trim:'#e31c2e', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Torneo del Interior A Zona 3', place:4, w:2, d:0, l:4, pf:169, pa:207 },
        { id:'BJA', name:'Barrio Jardín', kit:'#ffffff', trim:'#ad0312', hoops:true, pace:3, power:4, handling:3, kicking:3, stamina:2, league:'Torneo del Interior A Zona 4', place:1, w:6, d:0, l:0, pf:211, pa:123 },
        { id:'LDE', name:'Las Delicias', kit:'#339900', trim:'#1c1c1c', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Torneo del Interior A Zona 4', place:2, w:4, d:0, l:2, pf:187, pa:112 },
        { id:'ROE', name:'Rosario Oeste', kit:'#ffffff', trim:'#ff0000', hoops:true, pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Torneo del Interior A Zona 4', place:3, w:1, d:0, l:5, pf:153, pa:265 },
        { id:'EBO', name:'El Bosque', kit:'#ee0000', trim:'#000066', hoops:true, pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Torneo del Interior A Zona 4', place:4, w:1, d:0, l:5, pf:129, pa:180 },
      ] },
      { key:'za1', name:K_('Western Cape'), home:'RSA', level:3, slugs:null, clubs:[
        { id:'VLG', name:'Villager', kit:'#f2efe6', trim:'#1c1c1c', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Super League A', place:1, w:14, d:0, l:1, pf:658, pa:253 },
        { id:'DBV', name:'Durbell', kit:'#1d4fa0', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Super League A', place:2, w:13, d:0, l:2, pf:655, pa:288 },   // colours a free choice
        { id:'HSP', name:'Hamiltons', kit:'#c8102e', trim:'#f08a24', hoops:true, pace:3, power:3, handling:2, kicking:3, stamina:4, league:'Super League A', place:3, w:12, d:0, l:3, pf:626, pa:373 },
        { id:'HLD', name:'Helderberg', kit:'#0f5a32', trim:'#f2b01e', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Super League A', place:4, w:11, d:1, l:3, pf:701, pa:361 },   // colours a free choice
        { id:'SKW', name:'SK Walmers', kit:'#7c1431', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Super League A', place:5, w:11, d:1, l:3, pf:591, pa:365 },   // colours a free choice
        { id:'TYG', name:'Tygerberg', kit:'#14235a', trim:'#d8a823', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'Super League A', place:6, w:10, d:1, l:4, pf:475, pa:399 },   // colours a free choice
        { id:'FBY', name:'False Bay', kit:'#e8731c', trim:'#1c1c1c', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Super League A', place:7, w:8, d:0, l:7, pf:621, pa:424 },   // colours a free choice
        { id:'KRV', name:'Kuils River', kit:'#5e2a84', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'Super League A', place:9, w:8, d:0, l:7, pf:485, pa:479 },   // colours a free choice
        { id:'BRF', name:'Brackenfell', kit:'#6fb7e6', trim:'#1b2747', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Super League A', place:11, w:6, d:0, l:9, pf:504, pa:392 },   // colours a free choice
        { id:'PMR', name:'Primrose', kit:'#1c1c1c', trim:'#f2b01e', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Super League A', place:12, w:4, d:1, l:10, pf:505, pa:573 },   // colours a free choice
        { id:'FHK', name:'Franschhoek', kit:'#109a52', trim:'#1c1c1c', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Super League A', place:14, w:3, d:0, l:12, pf:289, pa:570 },   // colours a free choice
        { id:'UML', name:'Union Milnerton', kit:'#c2185b', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Super League A', place:15, w:1, d:0, l:14, pf:280, pa:794 },   // colours a free choice
      ] },
      { key:'za2', name:K_('South Africa 3'), home:'RSA', level:3, slugs:null, clubs:[
        { id:'NRH', name:'Setaria', kit:'#1d4fa0', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Gold Cup', place:1, w:5, d:0, l:0, pf:220, pa:106 },   // colours a free choice
        { id:'CRV', name:'College Rovers', kit:'#0f5a32', trim:'#f2b01e', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Gold Cup', place:2, w:4, d:0, l:1, pf:265, pa:43 },   // colours a free choice
        { id:'BKP', name:'Brakpan', kit:'#7c1431', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Gold Cup', place:5, w:2, d:0, l:1, pf:144, pa:69 },   // colours a free choice
        { id:'GDS', name:'Gardens', kit:'#14235a', trim:'#d8a823', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Gold Cup', place:6, w:2, d:0, l:1, pf:98, pa:84 },   // colours a free choice
        { id:'RDF', name:'Randfontein', kit:'#e8731c', trim:'#1c1c1c', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Gold Cup', place:8, w:2, d:0, l:1, pf:111, pa:117 },   // colours a free choice
        { id:'VRN', name:'Vereeniging', kit:'#5e2a84', trim:'#f2efe6', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Gold Cup', place:9, w:1, d:0, l:1, pf:152, pa:51 },   // colours a free choice
        { id:'CEN', name:'Centurion', kit:'#6fb7e6', trim:'#1b2747', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Gold Cup', place:11, w:1, d:0, l:1, pf:94, pa:67 },   // colours a free choice
        { id:'NWV', name:'Hartbeespoort', kit:'#c8102e', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Gold Cup', place:12, w:1, d:0, l:1, pf:68, pa:59 },   // colours a free choice
        { id:'SDH', name:'Saldanha', kit:'#1c1c1c', trim:'#f2b01e', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Gold Cup', place:13, w:1, d:0, l:1, pf:49, pa:52 },   // colours a free choice
        { id:'NWC', name:'Crusaders', kit:'#f2efe6', trim:'#2050b0', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Gold Cup', place:15, w:1, d:0, l:1, pf:20, pa:58 },   // colours a free choice
        { id:'WRV', name:'White River', kit:'#109a52', trim:'#1c1c1c', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Gold Cup', place:16, w:1, d:0, l:1, pf:49, pa:125 },   // colours a free choice
        { id:'SBN', name:'Rustenburg', kit:'#c2185b', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'Gold Cup', place:17, w:0, d:0, l:1, pf:25, pa:26 },   // colours a free choice
        { id:'KTH', name:'Kathu', kit:'#f2b01e', trim:'#1b2747', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Gold Cup', place:18, w:0, d:0, l:1, pf:14, pa:15 },   // colours a free choice
        { id:'PEV', name:'Evergreens', kit:'#2050b0', trim:'#f2b01e', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'Gold Cup', place:19, w:0, d:0, l:1, pf:30, pa:32 },   // colours a free choice
        { id:'LTR', name:'Louis Trichardt', kit:'#1b2747', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Gold Cup', place:20, w:0, d:0, l:1, pf:39, pa:42 },   // colours a free choice
        { id:'PEH', name:'PE Harlequins', kit:'#00827f', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Gold Cup', place:21, w:0, d:0, l:1, pf:14, pa:17 },   // colours a free choice
        { id:'GRZ', name:'Grizzlies', kit:'#5a5f66', trim:'#f2b01e', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'Gold Cup', place:23, w:0, d:0, l:1, pf:16, pa:25 },   // colours a free choice
        { id:'GBR', name:'Groot-Brakrivier', kit:'#6b3e1f', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Gold Cup', place:25, w:0, d:0, l:1, pf:21, pa:48 },   // colours a free choice
        { id:'PIR', name:'Pirates', kit:'#a3c93a', trim:'#1c1c1c', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Gold Cup', place:26, w:0, d:0, l:1, pf:17, pa:44 },   // colours a free choice
        { id:'WKM', name:'Welkom', kit:'#1d4fa0', trim:'#f2efe6', hoops:true, pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Gold Cup', place:27, w:0, d:0, l:1, pf:21, pa:49 },   // colours a free choice
        { id:'YLP', name:'Young Leopards', kit:'#0f5a32', trim:'#f2b01e', hoops:true, pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Gold Cup', place:28, w:0, d:0, l:1, pf:18, pa:66 },   // colours a free choice
        { id:'NLS', name:'Nelspruit', kit:'#7c1431', trim:'#f2efe6', hoops:true, pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Gold Cup', place:29, w:0, d:0, l:1, pf:7, pa:62 },   // colours a free choice
        { id:'BOS', name:'Bethlehem', kit:'#14235a', trim:'#d8a823', hoops:true, pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Gold Cup', place:32, w:0, d:0, l:1, pf:3, pa:105 },   // colours a free choice
      ] },
      { key:'za3', name:K_('Universities'), home:'RSA', level:3, slugs:null, clubs:[
        { id:'HTF', name:'Tuks', kit:'#16166b', trim:'#f5af00', hoops:true, pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Varsity Cup', place:1, w:6, d:0, l:1, pf:287, pa:154 },   // colours a free choice
        { id:'PCH', name:'NWU Eagles', kit:'#6c3d91', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'Varsity Cup', place:2, w:5, d:0, l:2, pf:308, pa:228 },
        { id:'STB', name:'Maties', kit:'#660000', trim:'#f2b01e', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'Varsity Cup', place:3, w:5, d:0, l:2, pf:252, pa:178 },
        { id:'APK', name:'UJ', kit:'#f26522', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Varsity Cup', place:4, w:4, d:0, l:3, pf:223, pa:278 },
        { id:'RON', name:'UCT Ikey Tigers', kit:'#0000cc', trim:'#f2efe6', hoops:true, pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Varsity Cup', place:5, w:3, d:0, l:4, pf:318, pa:240 },
        { id:'SHP', name:'UFS Shimlas', kit:'#1f4fa8', trim:'#f2efe6', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'Varsity Cup', place:6, w:3, d:0, l:4, pf:250, pa:244 },
        { id:'DNO', name:'Durban North', kit:'#005062', trim:'#bed630', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'Varsity Cup', place:7, w:2, d:0, l:5, pf:177, pa:281 },   // colours a free choice
        { id:'BTC', name:'CUT Ixias', kit:'#00457c', trim:'#ffca05', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Varsity Cup', place:8, w:0, d:0, l:7, pf:172, pa:384 },   // colours a free choice
      ] },
      { key:'za4', name:K_('Universities 2'), home:'RSA', level:4, slugs:null, clubs:[
        { id:'BRA', name:'Wits', kit:'#1d4fa0', trim:'#f2b01e', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'Varsity Shield', place:1, w:6, d:1, l:0, pf:397, pa:82 },
        { id:'BUF', name:'Walter Sisulu', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'Varsity Shield', place:2, w:5, d:1, l:1, pf:212, pa:154 },
        { id:'BVL', name:'UWC', kit:'#14235a', trim:'#f2b01e', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'Varsity Shield', place:3, w:5, d:0, l:2, pf:210, pa:178 },   // colours a free choice
        { id:'GQE', name:'NMU Madibaz', kit:'#14235a', trim:'#f2efe6', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'Varsity Shield', place:4, w:4, d:0, l:3, pf:265, pa:236 },   // colours a free choice
        { id:'PMB', name:'UKZN Impi', kit:'#1c1c1c', trim:'#e30613', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'Varsity Shield', place:5, w:3, d:0, l:4, pf:177, pa:211 },   // colours a free choice
        { id:'CTT', name:'CPUT', kit:'#1f4fa8', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'Varsity Shield', place:6, w:2, d:0, l:5, pf:208, pa:278 },   // colours a free choice
        { id:'ALI', name:'UFH Blues', kit:'#14235a', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'Varsity Shield', place:7, w:2, d:0, l:5, pf:148, pa:229 },
        { id:'KVS', name:'SPU', kit:'#d27b27', trim:'#ba003b', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'Varsity Shield', place:8, w:0, d:0, l:7, pf:156, pa:405 },   // colours a free choice
      ] },
      { key:'za5', name:K_('Schools'), home:'RSA', level:5, slugs:null, clubs:[
        { id:'PBH', name:'Paarl Boys\' High', kit:'#14235a', trim:'#6cace4', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'South Africa Schools', place:1 },   // colours a free choice
        { id:'PGM', name:'Paarl Gimnasium', kit:'#d8a823', trim:'#1f5a32', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'South Africa Schools', place:2 },   // colours a free choice
        { id:'GRC', name:'Grey College', kit:'#d8a823', trim:'#14235a', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'South Africa Schools', place:3 },   // colours a free choice
        { id:'AHS', name:'Affies', kit:'#af2600', trim:'#355832', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:4 },   // colours a free choice
        { id:'PRG', name:'Paul Roos', kit:'#6d1a2a', trim:'#d8a823', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:5 },   // colours a free choice
        { id:'DHS', name:'Durban High', kit:'#14235a', trim:'#d8a823', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'South Africa Schools', place:6 },   // colours a free choice
        { id:'WBH', name:'Westville', kit:'#b01c2e', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'South Africa Schools', place:7 },   // colours a free choice
        { id:'OAK', name:'Oakdale', kit:'#f2efe6', trim:'#0f5a32', pace:2, power:3, handling:4, kicking:3, stamina:3, league:'South Africa Schools', place:8 },   // colours a free choice
        { id:'GAR', name:'Garsfontein', kit:'#1fa3a3', trim:'#14235a', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:9 },   // colours a free choice
        { id:'HLC', name:'Hilton College', kit:'#1c1c1c', trim:'#f2efe6', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:10 },   // colours a free choice
        { id:'RBH', name:'Rondebosch', kit:'#00008b', trim:'#d8a823', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'South Africa Schools', place:11 },   // colours a free choice
        { id:'WYN', name:'Wynberg', kit:'#14235a', trim:'#f2efe6', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'South Africa Schools', place:12 },   // colours a free choice
        { id:'SBG', name:'Stellenberg', kit:'#000080', trim:'#00a86b', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'South Africa Schools', place:13 },   // colours a free choice
        { id:'HMK', name:'Helpmekaar', kit:'#592728', trim:'#f5c501', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'South Africa Schools', place:14 },   // colours a free choice
        { id:'GHS', name:'Grey High School', kit:'#6cace4', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'South Africa Schools', place:15 },   // colours a free choice
        { id:'NDH', name:'Noordheuwel', kit:'#6cace4', trim:'#14235a', pace:2, power:3, handling:3, kicking:3, stamina:4, league:'South Africa Schools', place:16 },   // colours a free choice
        { id:'NWD', name:'Northwood', kit:'#0f5a32', trim:'#f2b01e', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'South Africa Schools', place:17 },   // colours a free choice
        { id:'QCO', name:'Queen\'s College', kit:'#1c1c1c', trim:'#d8a823', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'South Africa Schools', place:18 },   // colours a free choice
        { id:'BLD', name:'Boland Landbou', kit:'#2c4a22', trim:'#978529', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'South Africa Schools', place:19 },   // colours a free choice
        { id:'JEP', name:'Jeppe', kit:'#1c1c1c', trim:'#d8a823', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:20 },   // colours a free choice
        { id:'SAC', name:'St Andrew\'s', kit:'#6cace4', trim:'#14235a', pace:2, power:3, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:21 },   // colours a free choice
        { id:'MBC', name:'Maritzburg', kit:'#c8102e', trim:'#1c1c1c', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:22 },   // colours a free choice
        { id:'OTQ', name:'Outeniqua', kit:'#7c1431', trim:'#f2efe6', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:23 },   // colours a free choice
        { id:'GRM', name:'Graeme College', kit:'#d8a823', trim:'#14235a', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'South Africa Schools', place:24 },   // colours a free choice
        { id:'SCS', name:'SACS', kit:'#00174d', trim:'#d9ad2b', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'South Africa Schools', place:25 },   // colours a free choice
        { id:'MHO', name:'Michaelhouse', kit:'#c8102e', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:3, stamina:2, league:'South Africa Schools', place:26 },   // colours a free choice
        { id:'MLP', name:'Menlopark', kit:'#14235a', trim:'#c8102e', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'South Africa Schools', place:27 },   // colours a free choice
        { id:'HDR', name:'HTS Drostdy', kit:'#e8731c', trim:'#1c1c1c', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'South Africa Schools', place:29 },   // colours a free choice
        { id:'DVH', name:'Durbanville', kit:'#c8102e', trim:'#f2c500', pace:4, power:3, handling:3, kicking:2, stamina:3, league:'South Africa Schools', place:30 },   // colours a free choice
        { id:'SSC', name:'St Stithians', kit:'#6cace4', trim:'#14235a', pace:3, power:3, handling:3, kicking:4, stamina:2, league:'South Africa Schools', place:31 },   // colours a free choice
        { id:'PBY', name:'PBHS', kit:'#c8102e', trim:'#f2efe6', pace:3, power:2, handling:3, kicking:3, stamina:4, league:'South Africa Schools', place:32 },   // colours a free choice
        { id:'MNM', name:'Monument', kit:'#14235a', trim:'#d8a823', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'South Africa Schools', place:33 },   // colours a free choice
        { id:'KEV', name:'KES', kit:'#c8102e', trim:'#1f5a32', pace:3, power:3, handling:2, kicking:3, stamina:4, league:'South Africa Schools', place:34 },   // colours a free choice
        { id:'WKF', name:'Waterkloof', kit:'#1d4fa0', trim:'#d8a823', pace:3, power:2, handling:3, kicking:4, stamina:3, league:'South Africa Schools', place:35 },   // colours a free choice
        { id:'SBC', name:'Selborne College', kit:'#1c1c1c', trim:'#f2efe6', pace:3, power:2, handling:4, kicking:3, stamina:3, league:'South Africa Schools', place:36 },   // colours a free choice
        { id:'MLT', name:'Milnerton', kit:'#14235a', trim:'#d8a823', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:37 },   // colours a free choice
        { id:'GLW', name:'Glenwood', kit:'#c8102e', trim:'#d8a823', pace:3, power:4, handling:3, kicking:2, stamina:3, league:'South Africa Schools', place:38 },   // colours a free choice
        { id:'TRV', name:'Transvalia', kit:'#5e2a84', trim:'#f2efe6', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'South Africa Schools', place:39 },   // colours a free choice
        { id:'DMV', name:'Diamantveld', kit:'#1d4fa0', trim:'#f2efe6', pace:3, power:4, handling:2, kicking:3, stamina:3, league:'South Africa Schools', place:40 },   // colours a free choice
        { id:'KRC', name:'Kearsney College', kit:'#14235a', trim:'#6d1a2a', pace:3, power:4, handling:3, kicking:3, stamina:2, league:'South Africa Schools', place:41 },   // colours a free choice
        { id:'HTM', name:'HTS Middelburg', kit:'#14235a', trim:'#c8102e', pace:3, power:3, handling:2, kicking:4, stamina:3, league:'South Africa Schools', place:42 },   // colours a free choice
        { id:'PHS', name:'Pearson', kit:'#6fb7e6', trim:'#1b2747', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:43 },   // colours a free choice
        { id:'RTB', name:'Rustenburg High', kit:'#109a52', trim:'#1c1c1c', pace:4, power:2, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:44 },   // colours a free choice
        { id:'MDB', name:'Middelburg', kit:'#c2185b', trim:'#f2efe6', pace:3, power:3, handling:4, kicking:2, stamina:3, league:'South Africa Schools', place:45 },   // colours a free choice
        { id:'EGJ', name:'EG Jansen', kit:'#f2b01e', trim:'#1b2747', pace:3, power:3, handling:3, kicking:2, stamina:4, league:'South Africa Schools', place:46 },   // colours a free choice
        { id:'BSH', name:'Bishops', kit:'#6cace4', trim:'#14235a', pace:4, power:3, handling:3, kicking:3, stamina:2, league:'South Africa Schools', place:48 },   // colours a free choice
        { id:'KWC', name:'Kingswood', kit:'#c8102e', trim:'#1c1c1c', pace:4, power:3, handling:2, kicking:3, stamina:3, league:'South Africa Schools', place:49 },   // colours a free choice
        { id:'NHS', name:'Nelspruit High', kit:'#216819', trim:'#e8e429', pace:2, power:4, handling:3, kicking:3, stamina:3, league:'South Africa Schools', place:50 },   // colours a free choice
      ] },
    ],
  };
}
