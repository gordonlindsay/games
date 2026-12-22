# Games

Gordon's games, one folder each, served by GitHub Pages from `main`.

| Game | Folder | Play |
|---|---|---|
| Farnham Fighters | `farnhamfighters/` | https://gordonlindsay.github.io/games/farnhamfighters/ |
| Farnham Fighters: Rugby Rush | `rugbyrush/` | https://gordonlindsay.github.io/games/rugbyrush/ |
| The Wedding Crashers | `weddingcrashers/` | https://gordonlindsay.github.io/games/weddingcrashers/ |
| Try Line Rugby | `trylinerugby/` | https://gordonlindsay.github.io/games/trylinerugby/ |

The front page, https://gordonlindsay.github.io/games/, lists them all.

`tryline/` is not a game: it is Tryline Rugby Sevens' showcase page, https://gordonlindsay.github.io/games/tryline/, to share
with testers. It shows the game and the Head Coach update, and its feedback form sends what people tick and write on
WhatsApp (a `wa.me` link with no number, so the sender picks the chat). It stores nothing.

`app/` is not a game: it wraps Try Line Rugby as the iPhone app, Tryline Rugby Sevens, with Android to follow
in phase 2 (see `app/README.md`).

The original three games came from their own repos (`gordonlindsay/farnhamfighters`, `weddingcrashers`, `trylinerugby`), brought in
with `git subtree` so its history is kept. Those repos were archived on 2026-10-12 and are read-only. Their pages
forward here, so old links and home-screen shortcuts still work.

## Preview

Run `python3 -m http.server 3060` here and open http://localhost:3060/. Each game is at `/<folder>/`.

## Release

Push to `main`. Pages redeploys in about a minute.

## New game

Add a folder named like the others (lowercase, no hyphens), with the game in a complete `index.html`, add it to the
table above and to `index.html`, then push.
