# Tryline: how it should look

Read this before changing a screen or a page. The README has the detail and
the history; where the two differ, the README wins. The outside reference is
Apple's Human Interface Guidelines, its page on games included:
https://developer.apple.com/design/human-interface-guidelines/designing-for-games

## The game keeps its own look

Night green, chalk white, one floodlight yellow, big condensed capitals. These
belong to the game and are not clutter to tidy away:

- Capitals in the display type: the wordmark, titles and the main button.
- Mown stripes, hoops and kit colours.
- The coloured edge on a match call, a banner, or your own row in a table. It
  says whose ball it is or which row is yours.
- Glow and shadow on the pitch, where they show the ball, a player or a power.

## Menus

- Yellow is for the main button and what is picked. One main button a screen.
- Every target is 44px or more. Two choices side by side are equal halves. In a
  page's head Back keeps its own width, so it is the same size on every page.
- New text is 11px or more, Apple's minimum on a phone.
- Colour never says something alone: add a word or a shape.
- Labels are Title Case. No arrow characters; the team screen's drawn chevrons
  are the one exception.
- Nothing scrolls at 844x390, 844x340, 667x375, 667x320 or 568x320, except the
  screens the README says do.
- English first while the game is being made (the owner, 25 Dec 2026): settle a width on the longest English words. The other four languages are
  written and checked in one pass before a release (`tools/langs.mjs`).
- Say a thing in one place. No line under a title that only repeats it.
- Manage says less (the owner, 27 Dec 2026: "Take out the subheaders and
  superfluous text. Make the UI cleaner"; look A, with look B's Club page, chosen
  from pictures). No small line above a title. No line under a name that only
  explains it. A box has one label and one figure, and a second line only when
  something there needs the player. An empty panel is not drawn. What leaves a
  page is one tap away.
- A page says what is: numbers, names, news, what a choice does, and on a button
  that cannot be pressed why not or when, in a few words (`phOff`). It never says
  how it works: that is Help with This Page, in Menu (`PAGE_HELP`, `src/page-help.js`), and
  one hint of it comes up the first time (the owner, 26 Dec 2026: "otherwise it's
  clutter"). An empty panel says what to do in three words at most: "Tap a
  Player". `tools/page-help.mjs` holds every page of Manage to this.
- Manage has one menu (the owner, 29 Dec 2026, chosen from a wireframe): Club, Squad,
  Tactics, Finances and a cog in one line along the top, each section's pages in a list
  under its tab (`src/ui-manage-nav.js`), and a house at its left, Home, on every page. A new page is a page of one of them. No second
  row or bar, no title, Back, ? or way across on a page, and nothing in two places.
- A new control copies one that exists. Do not add a third style of label or
  selected state. (Manage's bar has its own, the page you are on lit along its
  foot: the owner chose it from a picture, 26 Dec 2026. Nothing else uses it.)

## Web pages

This covers `privacy.html`, `support.html`, `superfan.html` and the showcase
page in `../tryline/`.

- Flat night background. No colour fade behind a title, no blurred shapes, no
  shadow under a screenshot.
- The game's capitals stay on `h1` and `h2`. Small labels and table headings
  are plain bold text at 14px or more, with no wide spacing.
- A coloured edge, a pill or an icon has to tell the reader something. If it
  is only decoration, leave it out.
- Say a feature is coming only while that is true.

## Before a pull request

- Show the owner a new layout, or a moved one, before building it.
- Screenshot at 375px wide and, for the game, at 844x390 and 568x320.
- Put `GAME_VERSION` (`src/data.js`) up by one if the game itself changed.
- Run `node tools/check.mjs`. If you edited `src/`, run `node tools/build.mjs`
  first and commit what it writes.
