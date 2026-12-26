#!/usr/bin/env python3
"""The club dilemmas' photos (the owner, 26 Dec 2026: photos, as the squad's portraits are), cut from the contact sheets they were made on.
   python3 tools/ask-photos.py <folder of sheets s1.jpg to s9.jpg>   writes assets/dilemmas/<card>.jpg, one strip a card: an answer a cell, 640x320.
The people are made up and nobody real: seen from behind, in hats and gloves, so a picture suits any player, men's or women's. The shirts are royal blue
with cyan piping, which the game recolours to the club (pressShirt, src/press-local.js). So every other blue (a dusk sky, a navy hat, trousers) is
made neutral here: only a shirt changes colour. The sheets are 3 by 3 and are not kept in the repository."""
import sys, os
import numpy as np
from PIL import Image, ImageOps
W, H = 640, 320
# card: an answer each: (sheet, cell 1 to 9, how far down the cut sits 0 to 1, its width as a share of the cell, how far across 0 to 1, mirrored)
CUTS = {
  'rest':[(7, 7, .6), (7, 6, .5)], 'photo':[(6, 1, .3), (9, 7, .5)], 'bus':[(6, 3, .5), (6, 4, .6)], 'school':[(9, 8, .4), (9, 9, .4)],
  'bog':[(6, 7, .2), (6, 8, .4)], 'dinner':[(9, 2, .5), (9, 4, .6)], 'mentor':[(7, 2, 1, .72, .95), (7, 3, .3)], 'extra':[(7, 4, .5), (7, 5, .6)],
  'start':[(1, 1, .7), (1, 2, .4), (1, 3, .3)], 'young':[(1, 9, .5), (2, 3, .2), (2, 4, .5)], 'deal':[(2, 5, .5), (2, 6, .6)],
  'retire':[(2, 9, .4), (8, 1, .5), (8, 2, .3)], 'late':[(8, 3, .4), (8, 4, .2), (8, 5, .5)], 'row':[(8, 8, .1), (8, 8, .1, .96, .5, 1), (8, 9, .5)],
  'home':[(4, 1, .1), (4, 2, .1), (9, 5, .1)], 'settle':[(4, 4, .3), (4, 6, .5), (9, 6, .5)], 'conf':[(9, 3, .5), (4, 8, .7), (4, 9, .4)],
  'losing':[(5, 1, .9), (5, 2, .4), (9, 1, .5)], 'prices':[(5, 4, .3), (5, 6, .5), (5, 5, .6)], 'host':[(5, 7, .7), (6, 6, .7)],
  'broken':[(1, 4, .4), (2, 1, .2), (2, 2, .2)], 'armband':[(1, 7, .5), (1, 8, .3)], 'bid':[(2, 7, .8, .8, .1), (2, 8, .3)], 'paper':[(8, 6, .7), (8, 7, .5)],
}
def neutral(a):
    """Blue that is no shirt made grey: a shirt is a strong blue, B far over R for how light it is; its soft edge keeps the piping and the folds."""
    a = a.astype(np.float32); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    sat = (B - R)/np.maximum(B, 1)
    keep = np.clip((sat - .42)/.14, 0, 1)*np.clip((B - 46)/26, 0, 1)
    over = np.maximum(0, B - np.maximum(R, G) - 2)*(1 - keep)
    B2 = B - over; R2 = np.where((B > R) & (keep < 1), R + (np.minimum(G, B2) - R)*(1 - keep)*.75, R)
    # the shirts themselves: lighter where the scene is dark, and their green low enough that a fold is never taken for the piping (over .41 of the way to cyan)
    lift = 1 + keep*(np.power(np.maximum(B, 1)/255, -.3) - 1); R3, G3, B3 = R2*lift, G*lift, B2*lift
    t = (G3 - R3)/np.maximum(B3 - R3, 1); low = np.where(t < .56, np.minimum(t, .39), np.where(t < .68, .39 + (t - .56)/.12*.29, t))
    G3 = G3 + (R3 + low*(B3 - R3) - G3)*keep
    return np.stack([R3, G3, B3], -1).clip(0, 255).astype(np.uint8)
def cut(src, n, down=.5, share=.96, across=.5, flip=0):
    w, h = src.width/3, src.height/3; x, y = (n - 1) % 3, (n - 1)//3
    x0, y0, cw, ch = x*w + w*.02, y*h + h*.025, w*.96, h*.95; pw = min(cw, w*share); ph = pw/2
    left, top = x0 + (cw - pw)*across, y0 + (ch - ph)*down
    im = src.crop((round(left), round(top), round(left + pw), round(top + ph))).resize((W, H), Image.LANCZOS)
    im = Image.fromarray(neutral(np.asarray(im)))
    return ImageOps.mirror(im) if flip else im
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../assets/dilemmas'); os.makedirs(out, exist_ok=True)
    sheets = {n:Image.open(os.path.join(sys.argv[1], f's{n}.jpg')).convert('RGB') for n in sorted({c[0] for v in CUTS.values() for c in v})}; total = 0
    for card, cells in CUTS.items():
        strip = Image.new('RGB', (W*len(cells), H))
        for i, (s, *how) in enumerate(cells): strip.paste(cut(sheets[s], *how), (W*i, 0))
        p = os.path.join(out, card + '.jpg'); strip.save(p, quality=74, optimize=True, progressive=True, subsampling=0); total += os.path.getsize(p)
    print(f'{len(CUTS)} cards, {sum(map(len, CUTS.values()))} pictures, {total//1024} KB')
