// The languages the checks draw the game in: English alone while it is being made, all five with ALL_LANGS=1.
// The owner, 25 Dec 2026: "For game development focus on English. We can run heavy rebuild for other languages once the game is fully ready as
// it's slowing progress". So a new phrase may wait for its French, Spanish, Italian and Japanese lines (it shows in English there), and
// .github/workflows/tryline-languages.yml, run by hand, sets ALL_LANGS and walks every screen in every language.
//   langs(['en', 'fr', 'ja'])  ->  ['en']        langs([['ENG', 'Bench'], ['FRA', 'Banc']])  ->  [['ENG', 'Bench']]
//   langs({ en:'ENG', fr:'FRA' })  ->  { en:'ENG' }        langs(['fr', 'es', 'it', 'ja'])  ->  []
export const ALL_LANGS = !!process.env.ALL_LANGS;
const english = k => k === 'en' || k === 'ENG';
let said = false;
export function langs(all) {
  if (ALL_LANGS) return all;
  if (!said) { said = true; console.log('In English only (ALL_LANGS=1 for every language)'); }
  return Array.isArray(all) ? all.filter(x => english(Array.isArray(x) ? x[0] : x)) : Object.fromEntries(Object.entries(all).filter(([k]) => english(k)));
}

/* A long suite dealt out to more than one machine (.github/workflows/tryline-browser.yml): SUITE_PART=1/2 takes every other of a list, and what
   is not in a list runs in the first part alone. None given, all of it. */
const [at, of] = /^[1-9]\/[1-9]$/.test(process.env.SUITE_PART || '') ? process.env.SUITE_PART.split('/').map(Number) : [1, 1];
export const mine = list => list.filter((x, i) => i % of === at - 1);
export const firstPart = at === 1;
