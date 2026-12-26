#!/usr/bin/env python3
"""The club dilemmas' photos (the owner, 26 Dec 2026: photos, as the squad's portraits are), cut from the contact sheets they were made on.
   python3 tools/ask-photos.py <folder of sheets s1.jpg to s9.jpg>   writes assets/dilemmas/<card>.jpg, one strip a card: an answer a cell, 640x320.
The people are made up and nobody real: seen from behind, in hats and gloves, so a picture suits any player, men's or women's. The shirts are royal blue
with cyan piping, which the game recolours to the club (pressShirt, src/press-local.js). So every other blue (a dusk sky, a navy hat, trousers) is
made neutral here: only a shirt changes colour. No face, and no maker's mark: what a cut cannot leave out is put in shadow or painted over (FIX).
The sheets are 3 by 3 and are not kept in the repository. Look at every strip in a light and a dark kit after a change."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
W, H = 640, 320
# card: an answer each: (sheet, cell 1 to 9, how far down the cut sits 0 to 1, its width as a share of the cell, how far across 0 to 1, mirrored)
CUTS = {
  'rest':[(7, 7, .6), (7, 6, .5)], 'photo':[(6, 1, .3), (9, 7, .5)], 'bus':[(6, 3, .5), (6, 4, .6)], 'school':[(9, 8, .4), (9, 9, .4)],
  'bog':[(6, 7, .2), (6, 8, .4)], 'dinner':[(9, 2, .5), (9, 4, .6)], 'mentor':[(7, 2, 1, .495, .974), (7, 3, .3)], 'extra':[(7, 4, .5), (7, 5, .6)],
  'start':[(1, 1, .7), (1, 2, .4), (1, 3, .3)], 'young':[(1, 9, .5), (2, 3, .2), (2, 4, .5)], 'deal':[(2, 5, .5), (2, 6, .6)],
  'retire':[(2, 9, .4), (8, 1, .885, .624, .49), (8, 2, .3)], 'late':[(8, 3, .4), (8, 4, .2), (8, 5, .5)], 'row':[(8, 8, .1), (8, 8, .1, .96, .5, 1), (8, 9, .5)],
  'home':[(4, 1, .1), (4, 2, .1), (9, 5, .1)], 'settle':[(4, 4, .3), (4, 6, .5), (9, 6, .5)], 'conf':[(9, 3, .5), (4, 8, .7), (4, 9, .4)],
  'losing':[(5, 1, .97, .66, .5), (5, 2, .83, .57, .355), (9, 1, .5)], 'prices':[(5, 4, .3), (5, 6, .5), (5, 5, .91, .63, 0)], 'host':[(5, 7, .7), (6, 6, .7)],
  'broken':[(1, 4, .4), (2, 1, .2), (2, 2, .2)], 'armband':[(1, 7, .5), (1, 8, .3)], 'bid':[(2, 7, .8, .8, .1), (2, 8, .3)], 'paper':[(8, 6, .7), (8, 7, .5)],
}
# what a cut still shows that it should not, by card and answer (1 to 3), in the cell's own 640x320: grey, no blue kept (cloth that is no shirt);
# dark, skin put in shadow (a face; a bare hand, as a glove); plain and cloth, a mark painted over with the boot or the cloth round it; glove, the same on a hand once it is dark. Each a list of outlines.
ALL = [(0, 0), (640, 0), (640, 320), (0, 320)]
box = lambda x, y, x2, y2: [(x, y), (x2, y), (x2, y2), (x, y2)]
def oval(x, y, rx, ry): return [(x + rx*np.cos(t), y + ry*np.sin(t)) for t in np.linspace(0, 2*np.pi, 24, endpoint=False)]
FIX = {
  ('armband', 1):{'grey':[[(125, 100), (200, 88), (250, 90), (298, 112), (296, 140), (262, 150), (240, 190), (150, 215), (125, 180)],
                          [(378, 120), (395, 106), (412, 116), (422, 143), (470, 140), (478, 170), (472, 235), (440, 264), (425, 225), (350, 207), (362, 165), (382, 165)]]},
  ('armband', 2):{'grey':[box(425, 16, 510, 108), box(143, 14, 236, 104)]},
  ('host', 1):{'grey':[[(0, 0), (95, 0), (140, 80), (160, 140), (165, 180), (180, 200), (203, 217), (226, 230), (244, 240), (257, 248), (254, 282), (228, 286), (120, 235), (120, 320), (0, 320)], box(254, 34, 312, 94), box(424, 0, 502, 47)]},
  ('mentor', 1):{'dark':[box(282, 60, 430, 170)], 'glove':[box(306, 70, 346, 116)]},
  ('bus', 1):{'cloth':[box(370, 246, 422, 270), box(438, 274, 460, 292), box(470, 274, 496, 292)]},
  ('mentor', 2):{'grey':[box(392, 0, 640, 320), box(200, 18, 274, 100)]},
  ('prices', 1):{'grey':[ALL]}, ('conf', 3):{'grey':[ALL]},
  ('home', 2):{'grey':[box(284, 0, 358, 80), box(60, 138, 192, 192), box(450, 108, 550, 172), box(60, 190, 244, 320)]},
  ('broken', 1):{'grey':[[(192, 140), (225, 128), (262, 133), (262, 146), (205, 165), (192, 170)], [(262, 185), (300, 163), (332, 200), (300, 252), (262, 238)]], 'cloth':[box(327, 138, 357, 159)]},
  ('broken', 2):{'grey':[box(345, 10, 446, 114), [(180, 215), (290, 205), (390, 285), (460, 230), (460, 320), (180, 320)]], 'dark':[oval(378, 112, 40, 28), oval(410, 290, 34, 28)]},
  ('start', 1):{'grey':[[(265, 150), (328, 138), (343, 165), (350, 238), (268, 244)]]},
  ('start', 2):{'grey':[box(0, 0, 640, 86), box(0, 86, 336, 320)], 'dark':[oval(256, 52, 24, 24)]},
  ('extra', 2):{'plain':[[(252, 208), (300, 206), (300, 246), (252, 250)], [(268, 160), (314, 168), (312, 226), (292, 232), (272, 200)], [(168, 160), (218, 160), (216, 214), (186, 240), (168, 214)]], 'cloth':[box(240, 178, 260, 196)]},
  ('losing', 1):{'grey':[box(0, 0, 74, 74), box(272, 30, 354, 120), box(534, 0, 640, 78)], 'cloth':[box(516, 253, 552, 285)],
    'plain':[box(106, 129, 140, 156), box(156, 108, 206, 131), box(184, 90, 212, 114), box(214, 80, 250, 104), box(396, 90, 432, 108), box(432, 94, 460, 124), box(454, 104, 506, 130)]},
  ('retire', 2):{'plain':[box(516, 240, 554, 256), [(554, 300), (586, 296), (592, 306), (609, 302), (611, 320), (545, 320)], box(90, 301, 136, 320)]},
  ('late', 2):{'dark':[oval(268, 84, 22, 26)]},
  ('late', 3):{'cloth':[box(250, 238, 270, 252)]},
  ('retire', 3):{'dark':[oval(317, 132, 22, 24), oval(84, 118, 14, 24), oval(543, 124, 14, 24)]},
  ('paper', 2):{'dark':[[(267, 143), (289, 143), (293, 152), (289, 166), (270, 169)]]},
  ('settle', 2):{'cloth':[box(163, 217, 184, 236)]},
  ('prices', 2):{'grey':[box(200, 222, 242, 304), box(266, 234, 306, 304), box(384, 214, 448, 304)]},
  ('losing', 2):{'grey':[box(150, 36, 275, 214), box(515, 36, 640, 214)]},
  ('conf', 2):{'grey':[box(0, 60, 90, 230), box(380, 60, 640, 230)], 'dark':[oval(266, 32, 22, 22)]},
  ('bid', 1):{'dark':[[(348, 184), (370, 176), (442, 194), (428, 216), (416, 258), (384, 246), (358, 226), (352, 205)]]},
}
def area(outlines, soft):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for o in outlines: d.polygon([tuple(map(float, p)) for p in o], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)), np.float32)/255
def fixed(im, fix):
    a = np.asarray(im).astype(np.float32)
    if 'plain' in fix:                                 # the light mark brought down to the dark leather round it, its grain kept
        g = np.asarray(im.convert('L')); low = np.asarray(Image.fromarray(np.uint8(g)).filter(ImageFilter.MinFilter(15)).filter(ImageFilter.GaussianBlur(9)), np.float32) + 9
        fine = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(2)), np.float32); to = (low + np.clip(g - fine, -9, 9))[..., None]*np.array([1.06, .98, .86], np.float32)
        m = (area(fix['plain'], 3)*np.clip((g - low - 4)/12, 0, 1))[..., None]; a = a + (np.minimum(to, a) - a)*m
    def cloth(a, shapes):                              # a mark lighter than its cloth: the cloth's own colour, from round it
        im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); mid = np.asarray(im.filter(ImageFilter.MedianFilter(41)), np.float32); lum = lambda v: v @ np.array([.3, .5, .2], np.float32)
        off = np.asarray(Image.fromarray(np.uint8(np.clip((lum(a) - lum(mid) - 6)/8, 0, 1)*255)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)), np.float32)/255
        return a + (mid - a)*(area(shapes, 2)*off)[..., None]
    if 'cloth' in fix: a = cloth(a, fix['cloth'])
    if 'grey' in fix:
        m = area(fix['grey'], 1); lum = a @ np.array([.3, .5, .2], np.float32); blue = np.clip((a[..., 2] - a[..., 0] - 2)/6, 0, 1)*np.clip((a[..., 2] - a[..., 1] + 4)/6, 0, 1)*m   # never a green
        a = a + (np.minimum(lum, a[..., 2])[..., None]*np.array([.98, 1, 1.03], np.float32) - a)*blue[..., None]
    if 'dark' in fix:
        R, G, B = a[..., 0], a[..., 1], a[..., 2]; skin = np.clip(((R - B)/np.maximum(R, 1) - .2)/.12, 0, 1)*(R > G + 4)
        skin = np.asarray(Image.fromarray(np.uint8(skin*255)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)), np.float32)/255
        m = (area(fix['dark'], 2)*skin)[..., None]; lum = (a @ np.array([.3, .5, .2], np.float32))[..., None]
        a = a + ((14 + 34*(1 - np.exp(-lum/110)))*np.array([1.03, 1, .97], np.float32) - a)*m
    if 'glove' in fix: a = cloth(a, fix['glove'])      # what the glove just painted still shows
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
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
def cut(src, fix, n, down=.5, share=.96, across=.5, flip=0):
    w, h = src.width/3, src.height/3; x, y = (n - 1) % 3, (n - 1)//3
    x0, y0, cw, ch = x*w + w*.02, y*h + h*.025, w*.96, h*.95; pw = min(cw, w*share); ph = pw/2
    left, top = x0 + (cw - pw)*across, y0 + (ch - ph)*down
    im = src.crop((round(left), round(top), round(left + pw), round(top + ph))).resize((W, H), Image.LANCZOS)
    im = Image.fromarray(neutral(np.asarray(im)))
    im = fixed(im, fix)
    return ImageOps.mirror(im) if flip else im
if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../assets/dilemmas'); os.makedirs(out, exist_ok=True)
    sheets = {n:Image.open(os.path.join(sys.argv[1], f's{n}.jpg')).convert('RGB') for n in sorted({c[0] for v in CUTS.values() for c in v})}; total = 0
    for card, cells in CUTS.items():
        strip = Image.new('RGB', (W*len(cells), H))
        for i, (s, *how) in enumerate(cells): strip.paste(cut(sheets[s], FIX.get((card, i + 1), {}), *how), (W*i, 0))
        p = os.path.join(out, card + '.jpg'); strip.save(p, quality=74, optimize=True, progressive=True, subsampling=0); total += os.path.getsize(p)
    print(f'{len(CUTS)} cards, {sum(map(len, CUTS.values()))} pictures, {total//1024} KB')
