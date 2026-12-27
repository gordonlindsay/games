/* =========================================================
   The game's photos, drawn on a card (the owner, 26 Dec 2026: "Make sure all images in the game are updated via gamma including things like
   stadium upgrades"). One reader for all of them: the club's dilemmas (assets/dilemmas, tools/ask-photos.py), the steps of the ground
   (assets/ground: a strip a part, a cell a level and a last one while it is built), and the career's dilemmas, its stories and the team
   talks (assets/scenes: a photo a choice), the last two cut by tools/scene-photos.py. Each cell is 640 x 320.
   - The people are made up and nobody real, seen from behind. The shirts and the ground's roofs are a colour key, royal blue with cyan piping,
     put in the club's own colours here (pressShirt, src/press-local.js).
   - A picture that has a photo carries data-photo="strip|cell|kit|trim". A canvas is drawn on; a drawing (an svg) is kept out of sight and
     gives its place to the photo as it arrives, or shows itself if the photo never does.
   - The photos are of adults: on Kids, Minis and Juniors the drawings stay, as the squad's shirts do (squadFacesOn, src/squad-face.js). The
     ground's show buildings, with nobody's face, so they are for everyone who has a ground.
   Drawing only: nothing is saved and the match's random stream is never touched.
   ========================================================= */
const PHOTO_CELL = [640, 320], PHOTO_KEEP = 8, photoStrips = new Map(), photoArt = new Map();   // the strips as they load; the last few cells in a kit's colours
const photoTag = (strip, cell, side) => (side && HEX.test(side.kit) && HEX.test(side.trim) ? ` data-photo="${strip}|${cell}|${side.kit}|${side.trim}"` : '');
/* Every photo waiting under root drawn, now or as its strip arrives. */
function photosDraw(root) {
  if (typeof Image === 'undefined' || !root || !root.querySelectorAll) return;
  for (const el of root.querySelectorAll('[data-photo]')) {
    const key = el.dataset.photo, [strip, cell, kit, trim] = key.split('|'), [w, h] = PHOTO_CELL; let im = photoStrips.get(strip);
    if (!im) {
      im = new Image(); photoStrips.set(strip, im);
      im.addEventListener('load', () => { im.ok = true; photosDraw(document); }, { once:true });
      im.addEventListener('error', () => { photoStrips.delete(strip); for (const e of document.querySelectorAll(`svg[data-photo^="${strip}|"]`)) e.removeAttribute('data-photo'); }, { once:true });   // not there: the drawing, and the next card asks again
      im.src = `assets/${strip}.jpg`;
    }
    if (!im.ok) continue;
    let art = photoArt.get(key);
    if (!art) {
      art = document.createElement('canvas'); art.width = w; art.height = h;
      const g = art.getContext('2d', { willReadFrequently:true }); g.drawImage(im, cell*w, 0, w, h, 0, 0, w, h);
      if (HEX.test(kit) && HEX.test(trim)) { const px = g.getImageData(0, 0, w, h); pressShirt(px.data, kit, trim); g.putImageData(px, 0, 0); }
      if (photoArt.size >= PHOTO_KEEP) photoArt.clear();
      photoArt.set(key, art);
    }
    let cv = el;
    if (el.tagName.toLowerCase() !== 'canvas') {
      cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.setAttribute('class', el.getAttribute('class') + ' cq-photo'); cv.setAttribute('aria-hidden', 'true');
      el.replaceWith(cv);
    }
    cv.getContext('2d').drawImage(art, 0, 0); cv.removeAttribute('data-photo');
  }
}
