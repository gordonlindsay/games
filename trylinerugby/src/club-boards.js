/* =========================================================
   Club mode, Club 4: the ad boards round a club's ground (the plan's PR 9 in docs/head-coach/, as the owner's answers of 21 and 22 Dec
   2026 amend it: "ad boards, made-up brands only"). Every name here is invented for the game: a made-up word and a plain trade, never a
   real company, product or sponsor, never a club's or a place's name, never a word a name check refuses. tools/club-money.mjs reads each
   one against HC_NAME_SPONSOR (src/coach-names.js), tools/teams.mjs's MARKS, its own list of real brands, every club, league and ground
   the game has, and nameOk (src/names.js). They are the sponsors a club signs (clubSponsorOffers, src/club-sponsors.js), drawn by its seed and the season.
   ========================================================= */
const CLUB_BOARDS = [
  'Drizzlebrush Paints', 'Snugfold Blankets', 'Tumblewash Laundry', 'Quillory Print', 'Bramblejar Preserves', 'Fizzlop Drinks',
  'Gristlewood Timber', 'Ploddle Garden Centre', 'Crumblecrust Pies', 'Zingleberry Juice', 'Spindlecap Hardware', 'Thimblewort Flowers',
  'Glimmerpane Windows', 'Grippletread Tyres', 'Pebblecart Removals', 'Fernquill Stationery', 'Brisklet Couriers', 'Whiskerpot Pet Care',
  'Cobblenook Shoes', 'Grumbleweed Landscapes', 'Kipperlark Fish Bar', 'Picklefern Deli', 'Tidyhob Kitchens', 'Jollyspan Roofing',
];
