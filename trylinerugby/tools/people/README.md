# The 3D replay's people

What makes `assets/people/people.<hash>.bin`, which `src/people-3d.js` loads. The game does not need anything in this folder to run or to build.

| File | What it does |
| --- | --- |
| `mh.py` | Reads the MakeHuman body, its shapes, bones and weights. Adult shapes only |
| `kit.py` | Cuts the kit from MakeHuman's body suit and hangs it with Blender's cloth |
| `build.py` | Reduces it for a phone, bakes the folds, fits twelve hair styles, makes six builds, writes the one file |
| `stage.mjs`, `look.js`, `film.mjs` | The game's own scenes with the men of before and the new people side by side |
| `as-1.31.js` | The people as 1.31 drew them, frozen: `tools/look-people.mjs` holds the cheap setting to it |
| `LICENCES.md` | Where each thing is from and what its licence says |

```sh
python build.py <anny>/data/mpfb2 <ara3d-data>/assets <work> ../../assets/people shirt     # and shorts, and feet: side by side, about a minute
python build.py <anny>/data/mpfb2 <ara3d-data>/assets <work> ../../assets/people man       # about a minute
```

Then put the new file's name in `PEOPLE3D.file` (`src/people-3d.js`) and run `node tools/build.mjs`, which fails if the two differ. `node tools/people-3d.mjs` checks it.

Python needs `bpy` 5.3, `numpy` and `pillow`. `anny` 0.6.2 is on PyPI and `ara3d-data` 1.4.0 on npm; unpack them, there is nothing to install or run.
