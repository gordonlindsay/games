# The 3D replay's people: what everything is and what its licence says

Read on 27 Dec 2026 from the files inside each package. This is what the files say, not legal advice.

## Used, in `assets/people`

**Body, skeleton, skin weights, body suit and eyes.** MakeHuman / MPFB2 data, from the PyPI package `anny` 0.6.2.

- Its `data/mpfb2/LICENSE.md` is "Creative Commons CC0 1.0 Universal". It gives up the rights "for any purpose whatsoever, including without limitation commercial, advertising or promotional purposes".
- Its README says the MakeHuman assets "are licensed under the CC0 1.0 Universal License".
- The `anny` code is Apache 2.0. None of it is used or copied: `mh.py` reads the data files.
- `anny` can also fetch an SMPL-X shape "for non-commercial use only". It was not fetched.

**Skin, hair and eyebrow pictures and meshes.** MakeHuman system assets, from the npm package `ara3d-data` 1.4.0.

- Its `assets/LICENSE.txt` says they "were explicitly released under CC0 1.0 Universal (public domain dedication) in September 2020 by: Data Collection AB, Joel Palmius, Jonas Hauquier".
- Used: skin `young_caucasian_male` (marks only, the colour is the game's), hair `short02`, `short04`, `afro01`, `ponytail01`, `braid01`, `bob02`, brows `eyebrow002`.
- The same file says some hair comes "from MakeHuman community asset packs (suits01, dress01 and hair01), also released under CC0 1.0", by Elvaerwyn and RehmanPolanski among others. Used from those: `elvs_double_mh_braid`, `elvs_french_braid_variation`, `rehmanpolanski_hair_bun_brown`.
- The scrum cap and the headband are ours.

**The kit.** Cut from MakeHuman's own plain body suit and hung with Blender's cloth. Ours, on CC0 data.

**Blender** 5.3.1 (`bpy` on PyPI): GPL 3. A development tool. Nothing of it is in the game.

## Looked at, not used

- **Recorded movement.** None is in the game: every move is made by hand. The proof before it used one recorded run from the Carnegie Mellon University Graphics Lab, by way of the npm package `ara3d` 0.34.0. `ara3d-data`'s licence file says of it: "CMU's terms: the data is free to use, including in commercially sold products, but may not be resold directly, even in converted form", with a credit to mocap.cs.cmu.edu and NSF EIA-0196217. Those are that package's words. CMU's own page could not be read from here, so somebody should read it before a recording goes in.
- `humanforge` 0.9.0 (npm): code MIT, human assets CC0 by its `LICENSE.ASSETS.md`. The same MakeHuman body, no movement.
- `makehuman-data` 0.0.2 (npm): its licence is only a link to makehuman.org. Not relied on.
- `makehuman` 1.3.2 (PyPI): holds no plain licence for its data. Not relied on.
- `jp.keijiro.cmu-mocap` 1.0.1 (npm): "basically free to use for commercial and non-commercial purposes", six CMU clips, dance and martial arts. Nothing for rugby.
- Mixamo: Adobe's own terms could not be opened from here. Left out.
- Quaternius Universal Animation Library: search results say CC0. The page could not be opened from here, so not checked and not used.
