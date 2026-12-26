#!/usr/bin/env python3
"""The ground's steps and the career's and the talks' scenes in photos (the owner, 26 Dec 2026: "Make sure all images in the game are updated via gamma
including things like stadium upgrades"), cut from the contact sheets Gamma made them on.
   python3 tools/scene-photos.py <folder of sheets>   writes assets/ground/<part>.jpg, a strip of six 640x320 cells (the levels, then being built),
                                                      and assets/scenes/<choice>.jpg, one 640x320 cell a choice.
The rules are the club dilemmas' (tools/ask-photos.py, whose cleaning is used here): made-up people, nobody real, no face and no maker's mark; royal
blue with cyan piping is the club's kit and nothing else is blue. src/photo-strips.js reads them. The sheets are 2 by 3 and are not kept in the
repository. Look at every picture in a light and a dark kit after a change."""
import importlib.util, os, sys
import numpy as np
from PIL import Image, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('ask_photos', os.path.join(here, 'ask-photos.py')); ask = importlib.util.module_from_spec(spec); spec.loader.exec_module(ask)
W, H, ALL, box, oval = ask.W, ask.H, ask.ALL, ask.box, ask.oval
# where the photos sit on each sheet, in 1100ths: the two columns' left and right, the three rows' top and bottom
AT = {
  'cap1':((4, 545, 555, 1096), (4, 360, 370, 728, 738, 1096)), 'pitch':((77, 536, 564, 1023), (44, 361, 392, 709, 741, 1057)), 'train':((11, 544, 556, 1088), (12, 362, 374, 725, 738, 1088)),
  'med':((48, 530, 570, 1052), (48, 358, 389, 711, 742, 1051)), 'talk':((48, 541, 558, 1052), (30, 364, 382, 718, 736, 1069)), 'c1':((7, 547, 553, 1093), (7, 364, 371, 729, 736, 1093)),
  'c2':((12, 544, 556, 1088), (12, 361, 376, 725, 738, 1088)), 'c3':((0, 545, 555, 1100), (0, 364, 374, 726, 736, 1088)), 'c4':((24, 527, 572, 1075), (24, 357, 383, 717, 743, 1077)),
  'c5':((14, 541, 558, 1086), (14, 360, 377, 722, 740, 1085)), 'c6':((0, 543, 557, 1100), (0, 357, 372, 727, 742, 1100)), 'c7':((19, 541, 559, 1082), (19, 361, 378, 722, 739, 1081)),
  'c8':((10, 546, 554, 1090), (11, 362, 372, 728, 738, 1089)), 'c9':((20, 540, 560, 1080), (20, 359, 380, 719, 741, 1080)), 'r2':((15, 543, 557, 1085), (15, 361, 377, 723, 738, 1085)),
  'r3':((0, 547, 553, 1100), (0, 363, 370, 730, 736, 1100)), 'r4':((0, 547, 553, 1100), (0, 363, 370, 729, 736, 1100)), 'r5':((19, 541, 559, 1082), (19, 360, 379, 720, 739, 1081)),
  'r6':((7, 547, 553, 1093), (7, 364, 371, 729, 736, 1093)), 'r7':((0, 547, 553, 1100), (0, 363, 370, 730, 736, 1100)),
}
# each picture: (sheet, cell 1 to 6, how far down the cut sits 0 to 1, its width as a share of the cell, how far across 0 to 1)
GROUND = {
  'cap':[('cap1', n, .6) for n in range(1, 7)], 'pitch':[('pitch', n, .85) for n in range(1, 7)],
  'train':[('train', n, .3 if n == 4 else .45 if n == 6 else .6) for n in range(1, 7)], 'med':[('med', n, .6) for n in range(1, 7)],
}
SCENES = {
  'talk-keep':('talk', 1, .1), 'talk-lift':('talk', 2, .35), 'talk-demand':('talk', 3, .15), 'talk-praise':('talk', 4, .3), 'talk-push':('talk', 5, .3), 'talk-word':('talk', 6, .5), 'talk-flat':('r4', 6, .8),
  'pizza-0':('c1', 1, .8), 'pizza-1':('c1', 2, .6), 'captain-0':('c1', 3, .5), 'captain-1':('r5', 2, .4), 'videos-0':('r6', 1, .1), 'videos-1':('c1', 6, .4),
  'film-0':('r3', 1, .4), 'film-1':('r5', 6, .6), 'beach-0':('r7', 6, .6), 'beach-1':('c2', 4, .2), 'park-0':('r3', 2, .4), 'park-1':('r2', 1, .2),
  'party-0':('c3', 1, .8), 'party-1':('c3', 2, .6), 'gym-0':('c3', 3, .6), 'gym-1':('c3', 4, .3), 'minis-0':('c3', 5, .4), 'physio-0':('c3', 6, .6), 'physio-1':('c4', 1, .5),
  'school-0':('c4', 2, .5), 'school-1':('c4', 3, .1), 'swim-0':('c4', 4, .6), 'swim-1':('c4', 5, .7),
  'path-trial':('r7', 4, .1), 'path-return':('r2', 2, .5), 'path-keep-this-role':('r2', 3, .4), 'path-keep-my-place':('c5', 3, .1), 'path-lessons':('c5', 4, .7), 'path-ask-a-teammate':('r2', 4, .4),
  'path-give-it-a-go':('r6', 3, .4), 'path-bring-a-teammate':('c6', 1, .4), 'path-yes-salt-and-vinegar':('c6', 2, .8), 'path-get-a-round-of-chips':('c6', 3, .5), 'path-just-a-battered-sausage':('c6', 4, .6),
  'path-use-chopsticks':('c6', 5, .6), 'path-pick-up-the-nigiri':('c6', 6, .5), 'path-cut-it-into-seven':('c7', 1, .5), 'path-love-them':('c7', 2, .7), 'path-just-the-garlic-butter':('c7', 3, .6),
  'path-only-if-i-can-catch-them':('c7', 4, .6), 'path-margherita-please':('c7', 5, .5), 'path-only-on-the-away-kit':('c7', 6, .5), 'path-walk-them-through-it':('r3', 3, .2), 'path-rehearse-your-own-role':('c8', 2, .1),
  'path-help-the-newcomer':('c8', 3, .2), 'path-train-with-captain':('r3', 5, .1), 'path-share-the-credit':('c8', 5, .3), 'path-discuss-your-game':('r3', 6, .2), 'path-regional-camp':('r7', 1, .6),
  'path-take-the-armband':('c9', 2, .9), 'path-back-a-teammate':('c9', 3, 1, .88, .6), 'path-train-with-the-squad':('r2', 6, .6), 'path-stay-with-the-club':('r7', 2, .3), 'path-shorten-training':('c9', 6, .5), 'path-lead-the-drill':('c4', 6, .55),
}
# what a cut still shows that it should not, as FIX in tools/ask-photos.py, and three of this tool's own: warm, shirts the light has washed out or the
# sky has paled, their blue brought back (an outline round them; sun, the palest of those); flat, blue with no piping (a roof); blot, a mark painted over with what is round it.
FIX = {
  **{f'cap-{i}':{'flat':1} for i in range(6)}, **{f'train-{i}':{'flat':1} for i in range(6)}, **{f'med-{i}':{'none':1} for i in range(6)},
  'med-1':{'none':1, 'blot':[box(18, 126, 66, 148)]}, 'med-2':{'none':1, 'blot':[box(596, 140, 640, 164)]},
  'train-3':{'flat':1, 'grey':[[(92, 116), (437, 86), (497, 112), (497, 320), (92, 320)]]},
  'med-0':{'none':1, 'blot':[box(0, 120, 42, 144), box(382, 290, 428, 306)]}, 'pitch-5':{'blot':[box(196, 118, 232, 132)]},
  'gym-0':{'sun':[[(200, 125), (300, 130), (420, 235), (390, 290), (330, 285), (190, 200)]], 'warm':[[(190, 118), (300, 130), (420, 235), (390, 290), (330, 285), (180, 200)]]}, 'film-0':{'grey':[box(0, 0, 230, 160)]},
  'path-ask-a-teammate':{'warm':[ALL]}, 'path-train-with-the-squad':{'warm':[box(185, 62, 640, 160)], 'sun':[box(185, 62, 640, 160)]}, 'path-back-a-teammate':{'warm':[ALL]},
  'path-take-the-armband':{'warm':[ALL]}, 'path-return':{'warm':[ALL]}, 'path-shorten-training':{'warm':[box(0, 50, 640, 205)]}, 'path-train-with-captain':{'warm':[box(75, 40, 560, 190)]},
  'path-rehearse-your-own-role':{'warm':[box(180, 90, 390, 245)]}, 'party-1':{'warm':[box(290, 141, 610, 310)]}, 'park-1':{'warm':[ALL], 'dark':[oval(594, 52, 17, 26)]},
  'talk-lift':{'warm':[box(420, 170, 560, 320)]}, 'talk-keep':{'dark':[oval(88, 207, 17, 20), oval(580, 205, 17, 20)]}, 'beach-1':{'grey':[box(425, 0, 640, 320)], 'dark':[oval(443, 26, 26, 18)]},
  'path-discuss-your-game':{'grey':[box(288, 116, 332, 176), box(320, 255, 400, 320)], 'dark':[oval(395, 66, 14, 24)]}, 'path-walk-them-through-it':{'grey':[box(305, 100, 365, 175)]},
  'path-regional-camp':{'blot':[box(362, 226, 388, 246), box(376, 128, 408, 144)]}, 'minis-0':{'grey':[box(330, 40, 640, 320)]},
}
def neutral(a, fix):
    """tools/ask-photos.py's, but a shirt keeps its blue further into the dark and, inside warm, where the light has washed it out."""
    a = a.astype(np.float32); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    if 'none' in fix: return np.stack([R, G, np.where(B > R, np.minimum(B, np.maximum(G - 1, R)), B)], -1).clip(0, 255).astype(np.uint8)   # no kit in it at all: nothing left bluer than green
    warm = ask.area(fix['warm'], 2) if 'warm' in fix else np.zeros_like(R); sat = (B - R)/np.maximum(B, 1); sun = ask.area(fix['sun'], 2) if 'sun' in fix else 0
    keep = np.clip((sat - .42 + .27*warm + .1*sun)/(.14 - .04*warm), 0, 1)*np.clip((B - 24)/20, 0, 1)*np.clip((B - G + 2)/6, 0, 1)
    over = np.maximum(0, B - np.maximum(R, G) - 2)*(1 - keep); B2 = B - over
    R2 = np.where((B > R) & (keep < 1) & (B >= G - 6), R + (np.minimum(G, B2) - R)*(1 - keep)*.75, R)       # a green stays a green
    t = (G - R)/np.maximum(B - R, 1); R2 = R2 - keep*warm*np.maximum(0, R2 - .3*B2)
    lift = 1 + keep*(np.power(np.maximum(B, 1)/255, -.36) - 1); R3, B3 = R2*lift, B2*lift
    lo, hi = .56 + .14*warm, .68 + .14*warm; low = np.where(t < lo, np.minimum(t, .39), np.where(t < hi, .39 + (t - lo)/(hi - lo)*(hi - .39), t))
    if 'flat' in fix: low = np.minimum(t, .39)
    G3 = G*lift; G3 = G3 + (R3 + low*(B3 - R3) - G3)*keep
    return np.stack([R3, G3, B3], -1).clip(0, 255).astype(np.uint8)
def blot(im, outlines):
    a, b = np.asarray(im, np.float32), np.asarray(im.filter(ImageFilter.MedianFilter(31)), np.float32)
    return Image.fromarray((a + (b - a)*ask.area(outlines, 2)[..., None]).clip(0, 255).astype(np.uint8))
def cut(src, at, fix, n, down=.5, share=1, across=.5):
    k = src.width/1100; (xs, ys) = at; c, r = (n - 1) % 2, (n - 1)//2; e = 3
    x0, x1, y0, y1 = [v*k for v in (xs[2*c] + e, xs[2*c + 1] - e, ys[2*r] + e, ys[2*r + 1] - e)]; pw = min((x1 - x0)*share, (y1 - y0)*2); ph = pw/2
    left, top = x0 + (x1 - x0 - pw)*across, y0 + (y1 - y0 - ph)*down
    im = src.crop((round(left), round(top), round(left + pw), round(top + ph))).resize((W, H), Image.LANCZOS)
    im = ask.fixed(Image.fromarray(neutral(np.asarray(im), fix)), fix)
    return blot(im, fix['blot']) if 'blot' in fix else im
def pictures(folder):
    sheets = {}
    def one(name, s, *how):
        if s not in sheets: sheets[s] = Image.open(os.path.join(folder, s + '.jpg')).convert('RGB')
        return cut(sheets[s], AT[s], FIX.get(name, {}), *how)
    for part, cells in GROUND.items(): yield 'ground/' + part, [one(f'{part}-{i}', *c) for i, c in enumerate(cells)]
    for name, c in SCENES.items(): yield 'scenes/' + name, [one(name, *c)]
if __name__ == '__main__':
    total = count = 0
    for name, cells in pictures(sys.argv[1]):
        p = os.path.join(here, '../assets', name + '.jpg'); os.makedirs(os.path.dirname(p), exist_ok=True)
        strip = Image.new('RGB', (W*len(cells), H))
        for i, im in enumerate(cells): strip.paste(im, (W*i, 0))
        strip.save(p, quality=74, optimize=True, progressive=True, subsampling=0); total += os.path.getsize(p); count += len(cells)
    print(f'{count} pictures, {total//1024} KB')
