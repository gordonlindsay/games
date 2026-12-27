#!/usr/bin/env python3
"""The interviews' photos (the owner, 26 Dec 2026: "have an image or a few different ones for media, journos, bloggers etc"), cut from the contact sheet they were made on.
   python3 tools/media-photos.py <sheet.jpg>   writes assets/media/<face>.jpg, 456x608 each: two for TV, the local paper, fan bloggers and podcasters.
The people are made up and nobody real. No maker's mark and no writing: what the sheet had of either is blurred here (BLUR). Nothing is recoloured to a club.
The sheet is 4 across by 2 down with black gaps, 2752x1536, and is not kept in the repository. Look at every one after a change."""
import sys, os
from PIL import Image, ImageFilter
W, H, K = 456, 608, 2752/1600
ACROSS, DOWN = [(5, 394), (405, 795), (805, 1195), (1205, 1596)], [(0, 443), (450, 893)]       # the cells, in a 1600 wide copy
FACES = {'tv1':(0, 0, .60), 'tv2':(1, 0, .5), 'paper1':(2, 0, .5), 'paper2':(3, 0, .52), 'blog1':(0, 1, .5), 'blog2':(1, 1, .52), 'pod1':(2, 1, .5), 'pod2':(3, 1, .5)}   # cell across, down; where the face is across it
BLUR = {'blog2':[(352, 118, 422, 178)], 'pod1':[(196, 454, 262, 486)]}   # in the cut picture's own pixels
def main(sheet):
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/media'); os.makedirs(out, exist_ok=True)
    im = Image.open(sheet).convert('RGB')
    for name, (cx, cy, at) in FACES.items():
        x0, x1 = (v*K for v in ACROSS[cx]); y0, y1 = (v*K for v in DOWN[cy]); x0 += 4; x1 -= 4; y0 += 4; y1 -= 4
        w = (y1 - y0)*W/H; a = min(max(x0 + (x1 - x0)*at - w/2, x0), x1 - w)
        cut = im.crop((round(a), round(y0), round(a + w), round(y1))).resize((W, H), Image.LANCZOS)
        for box in BLUR.get(name, []): cut.paste(cut.crop(box).filter(ImageFilter.GaussianBlur(5)), box)
        cut.save(os.path.join(out, name + '.jpg'), quality=82, optimize=True, progressive=True)
if __name__ == '__main__': main(sys.argv[1])
