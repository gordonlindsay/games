/* =========================================================
   A player's photo (the owner, 25 Dec 2026: "show the squad with their headshots as well when picking the team"): head and shoulders from a
   sprite sheet, drawn on a small canvas, the hair and the shirt recoloured as the press's photos are (pressHair and pressShirt,
   src/press-local.js). Drawing only: nothing is saved and the match's random stream is never touched.
   - Which photo is decided by the player's own id and the job's seed alone, so the same player has the same face every time. A player with a
     look of their own has its skin and hair. Everyone else is dealt them as the match's figures are (lookOf, src/looks.js): every six players
     in the order they joined hold all six skin tones, so no tone belongs to a team or a country, and the next six take the next photo of each
     tone and another hair colour. Two of a seven share a photo only where the sheet has too few of a tone, and then not the hair where it can
     be helped.
   - The photos are adults: on Minis and Juniors (the Difficulty row or the age group) and the Kids level the player's shirt stands instead, as
     it does until the sheet has loaded.
   - A new sheet is this one table: the file (named in tools/build.mjs's shellAssets too, so it is there offline), its columns and rows, the
     part of each cell to show (shares of the cell, about square), and for men and for women the cells of each skin tone in LOOK_SKIN's order,
     the lightest first, any number of each (cell 0 is the top left, counted along the rows). Its hair and shirts are the same colour keys:
     magenta hair, a blue shirt with cyan piping. */
const SQUAD_SHEET = { src:'assets/squad-faces.jpg', cols:8, rows:6, crop:{ x:1/6, y:0, w:2/3, h:1 },   // tools/squad-sheet.py cuts it: 48 people made up for the game, nobody real
  men:[[0, 1, 2, 3], [8, 9, 10, 11, 17], [16, 18, 19], [24, 25, 26, 27], [32, 33, 34, 35], [40, 41, 42, 43]],
  women:[[4, 5, 6, 7], [12, 13, 14, 15], [20, 21, 22, 23], [28, 29, 30, 31], [36, 37, 38, 39], [44, 45, 46, 47]], pitch:true };   // pitch: the photos on the pitch's seven too, not the list alone
const SQUAD_HAIR = [[0, 2, 4, 1, 5, 3], [1, 3, 0, 2, 5, 4], [0, 2, 1, 3], [0, 1, 2], [0, 1], [0, 1]];   // the hair each tone is dealt, by LOOK_HAIR
const SQUAD_FACE_PX = 112, SQUAD_FACE_BIG = 192;        // a photo's side in the cache: sharp at 56px on a phone's screen; on a squad card, all the sheet has
const squadArt = new Map();                             // photo, hair and kit: the recoloured picture, made once, so a list of 17 scrolls smoothly
const SQUAD_ART_MAX = 96;
let squadSheet = null, squadSheetOk = false;
/* Adults alone: never on the Kids level or Minis, nor on Juniors (clubMoneyBase, src/club-money.js: the age group, or with none given the
   Difficulty row). */
const squadFacesOn = () => clubMoneyBase() === 'full';
/* Who a player is on the sheet: { cell, hair }. */
function squadFaceOf(m, hc) {
  const own = cleanLook(m.look), seed = (hc.seed >>> 0) || 1, i = Math.max(0, (m.id | 0) - 1), round = Math.floor(i/6);
  const deck = [0, 1, 2, 3, 4, 5], r = lookRng(seed);
  for (let k = 5; k > 0; k--) { const j = Math.floor(r()*(k + 1)), t = deck[k]; deck[k] = deck[j]; deck[j] = t; }
  const tone = own.skin ?? deck[i % 6], cells = SQUAD_SHEET[(own.g ?? (hcCat(hc) === 'women' ? 1 : 0)) ? 'women' : 'men'][tone], at = round + seed % 97 + tone;
  return { cell:cells[at % cells.length], hair:own.hair ?? SQUAD_HAIR[tone][at % SQUAD_HAIR[tone].length] };
}
/* The photo as a card or a row holds it: the shirt (side: the team, n: the number on it) until the canvas over it is drawn (squadFaces). */
function squadFace(m, side, n, cls = '', px = SQUAD_FACE_PX) {
  const hc = hcJob(), on = squadFacesOn() && hc && kitHex(side.kit) && kitHex(side.trim), f = on ? squadFaceOf(m, hc) : null;
  return `<span class="sq-face ${cls}" aria-hidden="true">${careerShirt(side, n)}${f ? `<canvas width="${px}" height="${px}" data-face="${f.cell}|${f.hair}|${side.kit}|${side.trim}|${px}" hidden></canvas>` : ''}</span>`;
}
/* The picture for a key, from the cache or made now; null while the sheet is not there. */
function squadFaceArt(key) {
  let art = squadArt.get(key);
  if (art) return art;
  if (!squadSheetOk) return null;
  const [cell, hair, kit, trim, px] = key.split('|'), S = SQUAD_SHEET, w = squadSheet.naturalWidth/S.cols, h = squadSheet.naturalHeight/S.rows, P = +px || SQUAD_FACE_PX;
  art = document.createElement('canvas'); art.width = art.height = P;
  const g = art.getContext('2d', { willReadFrequently:true });
  g.drawImage(squadSheet, (cell % S.cols + S.crop.x)*w, (Math.floor(cell/S.cols) + S.crop.y)*h, S.crop.w*w, S.crop.h*h, 0, 0, P, P);
  const pic = g.getImageData(0, 0, P, P);
  pressHair(pic.data, +hair); pressShirt(pic.data, kit, trim);
  g.putImageData(pic, 0, 0);
  if (squadArt.size >= SQUAD_ART_MAX) squadArt.clear();
  squadArt.set(key, art);
  return art;
}
/* Every photo waiting under root drawn; the sheet asked for the first time one is, and drawn on all there are as it arrives. */
function squadFaces(root) {
  if (!root || !root.querySelectorAll || typeof Image === 'undefined') return;
  const all = [...root.querySelectorAll('canvas[data-face]')].filter(cv => cv.hidden); if (!all.length) return;
  if (!squadSheet) {
    squadSheet = new Image();
    squadSheet.addEventListener('load', () => { squadSheetOk = true; squadFaces(document); }, { once:true });
    squadSheet.addEventListener('error', () => { squadSheet = null; }, { once:true });   // not there: the shirts stay, and the next draw asks again
    squadSheet.src = SQUAD_SHEET.src;
  }
  squadFacesDraw(all);
}
/* As many as a frame has room for, the rest in the next: two dozen large ones made at once held the page for half a second on an old phone. Made
   before, they all come at once. */
const SQUAD_FACE_MS = 10;
function squadFacesDraw(all) {
  for (const t0 = performance.now(); all.length;) {
    const cv = all.shift(), art = cv.isConnected === false ? null : squadFaceArt(cv.dataset.face);
    if (art) { cv.getContext('2d').drawImage(art, 0, 0); cv.hidden = false; }
    if (performance.now() - t0 > SQUAD_FACE_MS && all.length) { requestAnimationFrame(() => squadFacesDraw(all)); return; }
  }
}
