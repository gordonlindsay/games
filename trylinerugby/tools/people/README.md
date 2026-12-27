# People proof

One realistic player against today's, still and moving. A proof only: the game does not load anything in this folder, and `src/` is untouched.

| File | What it does |
| --- | --- |
| `mh.py`, `kit.py`, `build.py` | The body from MakeHuman data, the kit cut and hung on it, and the file a phone would load (`out/`) |
| `people.js` | Loads that file and draws it with the game's own `r3PaintFrame`: same ground, light, shadow and camera |
| `pose.js`, `moves.js` | The skeleton and the moves |
| `old.js`, `show.js`, `film.mjs` | Today's players doing the same moves, and the side by side |
| `match_pictures.py`, `posed.js` | The new player through the match's eight-facing picture route |
| `measure.mjs` | What 14 people cost |
| `motion.mjs` | Takes the recorded run out of the npm package `ara3d`. The recording is not kept here: see `LICENCES.md` |

## Recorded or made by hand

- **Recorded:** the run. It carries the sprint (made longer, faster and lower than the recording, which is a 3.7 metres a second run) and the way into the sidestep, the tackle and the dive.
- **By hand:** standing, how the ball is held, the cut, the hit, the wrap, the fall and the dive.
- **Blended:** the feet are pinned where they are planted. In the tackle, the tackler's shoulder is held to the carrier's belt and his hands go round the back of him, for any two sizes.

## Measured here, 14 people sprinting, 844x390 at twice the pixels

| | Today | Proof |
| --- | --- | --- |
| Triangles a player, with short hair | about 4,800 | 8,116 |
| Triangles, 14 players | 67,256 | 113,624 |
| Download added | 0 | about 0.75 MB zipped, 6 bodies and 6 hair styles |
| Graphics memory added | 0 | about 15 MB, worked out from the sizes |
| Page's own work a frame, slowed 4x | 2.2 ms | 7.6 ms |
| Page's own work a frame, slowed 6x | 2.9 ms | 11.7 ms |
| Drawing a frame in software | 184 ms | 251 ms |

The last row is a computer with no graphics chip: only the ratio means anything. **No real iPhone was measured.**

## Known rough edges

- The shorts show gaps at the top of the thigh when a hip bends hard, and a sleeve can gape at the armpit.
- Bands wander a little on a twisted shirt. The stand has loose fingers. One face serves everyone in a build.
- The planted foot in the cut slides about 7 cm.
- Six hair meshes stand in for the game's twelve styles. There is no scrum cap or headband.

The pictures are in `pictures/`. The film is not kept here (10 MB); `film.mjs` and ffmpeg make it again.

## Making it again

```sh
python build.py <anny>/data/mpfb2 <ara3d-data>/assets <work> out shirt     # and shorts, and feet: side by side
python build.py <anny>/data/mpfb2 <ara3d-data>/assets <work> out man
node motion.mjs <ara3d>/dist/index.js <work>/recorded.json
RECORDED=<work>/recorded.json node film.mjs tackle <folder>
RECORDED=<work>/recorded.json node measure.mjs
```
