#!/usr/bin/env python3
"""The team sheet's photos: four generated sheets, each four across and three down, made into one (assets/squad-faces.jpg).

    python3 tools/squad-sheet.py <men light> <men dark> <women light> <women dark> [--out assets/squad-faces.jpg]

The people were made up by Gamma's image tool (25 Dec 2026): nobody real, nobody named. Each row of a source sheet is one skin tone, the
lightest first; the hair is magenta and the shirt blue with cyan piping, which the game recolours (pressHair and pressShirt,
src/press-local.js). Every head is found by the collar under it and stands in the middle of a picture three wide and two high (the season's paper
shows all of it, the team sheet the square round the head), a skin tone a row: four men, then four women. SQUAD_SHEET in src/squad-face.js says
the same. Needs Pillow and numpy."""
import argparse
import numpy as np
from PIL import Image

W, H, COLS, ROWS = 288, 192, 4, 3

def collar(cell):
    """The middle of the cyan collar, in pixels across the cell."""
    a = np.asarray(cell.convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (b > 140) & (g > 110) & (r < 110) & (b - r > 70); m[:int(cell.height*0.6)] = False
    cols = np.nonzero(m.sum(0) > 2)[0]
    if len(cols) < cell.width*0.1: raise SystemExit('no cyan collar found in a cell')
    return (np.percentile(cols, 4) + np.percentile(cols, 96))/2

def main():
    p = argparse.ArgumentParser(); p.add_argument('src', nargs=4); p.add_argument('--out', default='assets/squad-faces.jpg'); p.add_argument('--high', type=float, default=0.86); a = p.parse_args()
    sheet = Image.new('RGB', (W*8, H*6))
    for s, f in enumerate(a.src):
        im = Image.open(f).convert('RGB'); w, h = im.width/COLS, im.height/ROWS
        for i in range(COLS*ROWS):
            c, r = i % COLS, i//COLS; cell = im.crop((round(c*w) + 3, round(r*h) + 3, round((c + 1)*w) - 3, round((r + 1)*h) - 3))   # 3px in from the rules between the pictures
            high = cell.height*a.high; wide = high*W/H; left = min(max(0, collar(cell) - wide/2), cell.width - wide)
            face = cell.crop((round(left), 0, round(left + wide), round(high))).resize((W, H), Image.LANCZOS)
            sheet.paste(face, ((c + 4*(s//2))*W, (r + 3*(s % 2))*H))
    sheet.save(a.out, quality=82, optimize=True, progressive=True); print(a.out, sheet.size)

if __name__ == '__main__': main()
