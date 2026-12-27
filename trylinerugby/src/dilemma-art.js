/* =========================================================
   Dilemma art: a picture for every choice on the dilemma card, drawn in code (20 Dec 2026).

   The owner (20 Dec 2026): "Dilemma elements should be more obvious and larger with pictures reflecting the scenarios". He chose
   pictures drawn in code, in the game's own colours, one per choice: nothing fetched, so the card works offline and in every
   language, and a picture holds no words, letters or numbers, because a picture is never translated.

   The rules, all of them here:
   - Every picture is one 200 x 100 scene (2:1), at the top of its choice's button. It is decorative (aria-hidden): the button's name
     says the choice. No defs, ids, gradients, filters, masks, images or text: two pictures share the card, and nothing of one may
     reach the other.
   - The scene is a soft panel with 10-unit round corners (dkOut, dkIn, dkNight, dkWater), drawn as two paths, so nothing needs a clip.
     Everything else stays at least 4 units inside its edges.
   - One outline: ink #0b130e, 1.6 units, round ends and joins, set once on the picture's group (DK_G). A background has none.
   - Only the colours in DK, the six skins of LOOK_SKIN and the hairs of LOOK_HAIR (src/looks.js), and the career's kit (--kit and
     --trim, as jersey() sets them). Flood yellow marks the one light or treat in a scene, the way it marks the player you control.
   - People are dkPlayer: one figure, about half the picture tall at s 1, a big friendly head, dot eyes and a smile, in the side's
     kit; never a number on a shirt, never a badge, flag or logo. dkYou is you, in your own look (cr.look) and your club's kit;
     dkMate a teammate in the same kit; a mixed squad in every scene, its skins set by the scene, never by chance.
   - At most three people and one group of things in a scene, the choice's subject at least two fifths of the picture tall:
     it must still read at 568x320, where a picture is about 240 px wide (and 155 px with three choices).
   ========================================================= */
const DK = { ink:'#0b130e', chalk:'#f1eee4', dim:'#a7b4a9', flood:'#ffcf3d', alert:'#ff8466', gold:'#dcab42',
  sky:'#2a5266', far:'#1d3a49', grass:'#2e7a44', stripe:'#358a4d', dusk:'#1c2846', room:'#46382b', roomLo:'#35291f',
  wood:'#8a5a32', woodHi:'#a8703f', water:'#2f8fb3', foam:'#8fd6ea', sand:'#dcc189', shorts:'#1f2c25', coach:'#3a5242',
  energy:'#c4e65a', morale:'#ff7eb6', spirit:'#3ad6c0' };   // the last three are the bars' own (CAREER_LIFE_COL): a picture's touch of the bar it moves
const DK_SKIN = LOOK_SKIN, DK_HAIR = LOOK_HAIR;   // src/looks.js, before this section in src/manifest.json
const DK_G = `<g stroke="${DK.ink}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">`;

/* ---------- the panel: a sky or a wall over the ground at y h, round at the corners ---------- */
const dkPanel = (top, low, h) => `<path stroke="none" fill="${top}" d="M0 ${h}V10a10 10 0 0 1 10-10h180a10 10 0 0 1 10 10V${h}z"/><path stroke="none" fill="${low}" d="M0 ${h}h200v${90 - h}a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z"/>`;
const dkOut = (h = 60) => dkPanel(DK.sky, DK.grass, h) + `<path stroke="none" fill="${DK.far}" d="M0 ${h}h200v-6H0z"/><path stroke="none" fill="${DK.stripe}" d="M0 ${h + 8}h200v9H0zM0 ${h + 26}h200v${Math.max(0, Math.min(9, 64 - h))}H0z"/>`;   // a far stand, then the pitch's mown stripes, none in the round corners
const dkIn = (h = 62) => dkPanel(DK.room, DK.wood, h) + `<path stroke="none" fill="${DK.roomLo}" d="M0 ${h - 4}h200v4H0z"/>`;   // a wall, its skirting, a wooden floor
const dkNight = (h = 64) => dkPanel(DK.dusk, DK.roomLo, h);
const dkWater = (h = 56) => dkPanel(DK.sky, DK.sand, h) + `<path stroke="none" fill="${DK.water}" d="M0 ${h - 16}h200v16H0z"/>`;

/* ---------- things ---------- */
const dkBall = (x, y, r = -30, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="7.2" ry="4.6" fill="${DK.chalk}"/><path d="M-3.4 0h6.8M-1.7-1.5v3M0-1.5v3M1.7-1.5v3" fill="none" stroke-width="1.1"/></g>`;
const dkPosts = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${DK.chalk}"><path d="M-12 0V-44h3V0zM9 0V-44h3V0zM-9-17h18v3h-18z"/></g>`;   // far away: small, chalk, no pads
const dkCone = (x, y) => `<path fill="${DK.alert}" d="M${x - 5} ${y}l5-11 5 11z"/><path fill="none" stroke="${DK.chalk}" stroke-width="1.4" d="M${x - 2.6} ${y - 5}h5.2"/>`;
const dkLight = (x, y) => `<path stroke="none" fill="${DK.flood}" fill-opacity=".14" d="M${x - 8} ${y + 4}L${x - 30} 60h76z"/><path fill="none" stroke="${DK.dim}" stroke-width="2" d="M${x} ${y + 6}V60"/><rect x="${x - 9}" y="${y - 4}" width="18" height="9" rx="1.5" fill="${DK.coach}"/><path stroke="none" fill="${DK.flood}" d="M${x - 6} ${y - 1.5}h4v4h-4zM${x - 1.5} ${y - 1.5}h3v4h-3zM${x + 2} ${y - 1.5}h4v4h-4z"/>`;   // a floodlight: its lamps flood yellow, a faint beam
const dkDrop = (x, y) => `<path fill="${DK.foam}" stroke-width="1" d="M${x} ${y - 4}q3 3.6 0 5q-3-1.4 0-5z"/>`;   // sweat: a hard choice costs Energy
const dkSpark = (x, y, c = DK.flood, s = 1) => `<path stroke="none" fill="${c}" transform="translate(${x} ${y}) scale(${s})" d="M0-5l1.3 3.7L5 0l-3.7 1.3L0 5l-1.3-3.7L-5 0l3.7-1.3z"/>`;
const dkHeart = (x, y, c = DK.morale, s = 1) => `<path fill="${c}" stroke-width="1" transform="translate(${x} ${y}) scale(${s})" d="M0 3.6C-4.6.6-5 -2.6-2.6-3.4-1.4-3.8-.4-3 0-2c.4-1 1.4-1.8 2.6-1.4C5-2.6 4.6.6 0 3.6z"/>`;
const dkBunting = (y, n = 9) => { let s = `<path fill="none" stroke="${DK.dim}" stroke-width="1" d="M6 ${y}Q100 ${y + 10} 194 ${y}"/>`;   // party flags on a string, in the three bars' colours
  for (let i = 0; i < n; i++) { const x = 14 + i*(172/(n - 1)), t = (x - 100)/94, yy = y + 5*(1 - t*t); s += `<path stroke-width="1" fill="${[DK.spirit, DK.morale, DK.energy][i % 3]}" d="M${(x - 5).toFixed(1)} ${yy.toFixed(1)}h10l-5 8z"/>`; }
  return s; };
const dkTable = y => `<path fill="${DK.roomLo}" stroke="none" d="M0 ${y + 6}h200v${84 - y}a10 10 0 0 1-10 10H10a10 10 0 0 1-10-10z"/><path fill="${DK.woodHi}" d="M2 ${y}h196v6H2z"/>`;   // the team's long table, its top at y, across the whole picture: people behind it are cut
const dkPizza = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="36" ry="8.5" fill="${DK.gold}"/><ellipse cy="-.6" rx="30.5" ry="6.4" fill="${DK.flood}" stroke="none"/><path fill="none" stroke="${DK.gold}" stroke-width="1" d="M0-7v13M-30-.6h61M-21-5l42 9M-21 4l42-9"/><g fill="${DK.alert}" stroke-width="1"><circle cx="-15" cy="-2" r="2.4"/><circle cx="4" cy="-4" r="2.4"/><circle cx="16" cy="1" r="2.4"/><circle cx="-7" cy="3" r="2.2"/></g></g>`;   // one big pizza on the table, cut in eight

const dkSeat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${DK.coach}" d="M-9-11h24v5H-9z"/><path fill="none" stroke-width="2" d="M-6-6V0M12-6V0"/></g>`;   // a bench under a sitting figure on (x, y) at the same s: its top 11 units up, reaching forward under his knees
/* ---------- people ----------
   dkPlayer(x, y, o): a figure standing on (x, y), 50 units tall at s 1, facing right (f -1 faces left: the whole figure is mirrored).
   o: pose (DK_POSE), s, f, skin and hair (an index or a colour), style ('short', 'big', 'cap', 'tied'), shirt, trim, shorts, socks,
   hold(x, y): a thing drawn over the front hand, mouth ('smile', 'open', 'flat'), eyes ('shut' to sleep), rot (degrees about his feet), and cut (no legs: nothing is drawn that cannot be seen). Limbs are two strokes, ink under colour, so they keep the
   one outline; a sleeve is the shirt to the elbow. Back arm and legs first, then shorts, shirt, head and the front arm. */
const DK_POSE = {   // [elbow, hand] of the back and front arms, [knee, foot] of the back and front legs, in the figure's own units
  stand:{ ab:[[-9, -24], [-10, -16]], af:[[9, -24], [10, -16]], lb:[[-4, -9], [-4, -2]], lf:[[4, -9], [4, -2]] },
  run:{ ab:[[-11, -26], [-15, -20]], af:[[11, -28], [15, -33]], lb:[[-6, -8], [-13, -4]], lf:[[9, -12], [10, -3]] },
  carry:{ ab:[[-11, -26], [-15, -20]], af:[[11, -21], [6, -24]], lb:[[-6, -8], [-13, -4]], lf:[[9, -12], [10, -3]] },
  cheer:{ ab:[[-13, -36], [-17, -44]], af:[[13, -36], [17, -44]], lb:[[-5, -9], [-6, -2]], lf:[[5, -9], [6, -2]] },
  hold:{ ab:[[-9, -24], [-10, -16]], af:[[12, -30], [13, -39]], lb:[[-4, -9], [-4, -2]], lf:[[4, -9], [4, -2]] },
  eat:{ ab:[[-9, -24], [-10, -16]], af:[[11, -27], [11, -36]], lb:[[-4, -9], [-4, -2]], lf:[[4, -9], [4, -2]] },
  point:{ ab:[[-9, -24], [-10, -16]], af:[[12, -31], [19, -34]], lb:[[-4, -9], [-4, -2]], lf:[[4, -9], [4, -2]] },
  kick:{ ab:[[-12, -31], [-17, -35]], af:[[10, -24], [13, -18]], lb:[[-3, -9], [-4, -2]], lf:[[11, -14], [19, -20]] },
  sit:{ ab:[[-8, -23], [-3, -16]], af:[[10, -22], [13, -14]], lb:[[9, -11], [9, -1]], lf:[[13, -11], [13, -1]] },   // on a seat 11 units up (dkSeat), drawn before him
};
const dkCol = (v, list, or) => (Number.isInteger(v) ? list[v] || or : v || or);
const dkLimb = (p, top, bottom, cut) => {   // shoulder or hip p, then elbow or knee, then hand or foot: the top colour to the joint, the bottom after
  const [a, b, c] = p, m = [b[0] + (c[0] - b[0])*cut, b[1] + (c[1] - b[1])*cut], d = q => q.map(v => +v.toFixed(1)).join(' ');
  return `<path fill="none" stroke-width="6.4" d="M${d(a)}L${d(b)}L${d(c)}"/><path fill="none" stroke="${top}" stroke-width="3.2" d="M${d(a)}L${d(b)}${cut ? 'L' + d(m) : ''}"/><path fill="none" stroke="${bottom}" stroke-width="3.2" d="M${d(cut ? m : b)}L${d(c)}"/>`;
};
function dkPlayer(x, y, o = {}) {
  const P = DK_POSE[o.pose] || DK_POSE.stand, skin = dkCol(o.skin, DK_SKIN, DK_SKIN[2]), hair = dkCol(o.hair, DK_HAIR, DK_HAIR[1]);
  const shirt = o.shirt || 'var(--kit,#2f6fd6)', trim = o.trim || 'var(--trim,#f1eee4)', shorts = o.shorts || DK.shorts, socks = o.socks || shirt, st = o.style || 'short';
  const arm = (sx, q) => dkLimb([[sx, -30], ...q], shirt, skin, 0), leg = (hx, q) => dkLimb([[hx, -12], ...q], skin, socks, 0.45);
  const boot = q => `<ellipse cx="${q[0] + 1}" cy="${q[1] + 0.4}" rx="3.3" ry="2" fill="${DK.ink}"/>`;
  const hand = q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.4" fill="${skin}" stroke-width="1.4"/>`;
  let s = `<g transform="translate(${x} ${y})${o.rot ? ` rotate(${o.rot})` : ''} scale(${(o.s || 1)*(o.f || 1)} ${o.s || 1})">`;   // rot turns him about his feet: -90 lies him down, head to the left
  if (st === 'big') s += `<circle cx="-1" cy="-43" r="11" fill="${hair}"/>`;                                     // big hair, behind the head
  if (st === 'tied') s += `<path fill="${hair}" d="M-7-46q-9 1-8 9q4-2 6-5z"/>`;                                   // a ponytail at the back
  s += arm(-6.5, P.ab) + hand(P.ab[1]) + (o.cut ? '' : leg(-3.5, P.lb) + boot(P.lb[1]) + leg(3.5, P.lf) + boot(P.lf[1]));   // cut: no legs, behind a table or in the water
  s += `<path fill="${shorts}" d="M-8.5-18H8.5L9-10H1L0-12-1-10H-9z"/><path fill="${shirt}" d="M-7.5-32Q0-34.5 7.5-32L8.5-17H-8.5z"/><path fill="none" stroke="${trim}" stroke-width="1.6" d="M-3-32.6L0-29.6L3-32.6"/>`;
  s += `<circle cx="0" cy="-41" r="8.5" fill="${skin}"/>`;
  if (st === 'cap') s += `<path fill="${shorts}" d="M-9-40a9 9 0 0 1 18 0q-3-4-9-4.5q-6 .5-9 4.5z"/><path fill="none" stroke-width="1.2" d="M-8.4-38.5q1 6 6 8.5"/>`;   // a scrum cap and its strap
  else if (st !== 'big') s += `<path fill="${hair}" d="M-8.6-42a8.6 8.6 0 0 1 17.2 0q-4-3.6-9.5-2.6q-4.5 .6-7.7 2.6z"/>`;   // short hair, the fringe swept the way he faces
  else s += `<path fill="${hair}" stroke="none" d="M-8-44a8.4 8.4 0 0 1 16 1q-5-3-10-2z"/>`;
  s += o.eyes === 'shut' ? `<path fill="none" stroke-width="1.1" d="M.2-41.4q1.2 1.1 2.4 0M4.2-41.4q1.2 1.1 2.4 0"/>`   // asleep, never a Zzz: a picture has no letters
    : `<g stroke="none" fill="${DK.ink}"><circle cx="1.4" cy="-41.6" r="1.25"/><circle cx="5.4" cy="-41.6" r="1.25"/></g>`;   // dot eyes, looking the way he faces
  s += o.mouth === 'open' ? `<path fill="${DK.ink}" stroke-width="1" d="M1.8-37.4h3.4q-.4 3-1.7 3t-1.7-3z"/>` : `<path fill="none" stroke-width="1.2" d="${o.mouth === 'flat' ? 'M1.7-36.9h3.6' : 'M1.6-37.4q1.9 1.7 3.8 0'}"/>`;
  s += arm(6.5, P.af) + hand(P.af[1]) + (o.hold ? o.hold(P.af[1][0], P.af[1][1]) : '');   // what he holds goes over his hand
  return s + '</g>';
}
/* You, in your own look and your club's kit (the card sets --kit and --trim, as jersey() does); a teammate in the same kit. */
const DK_STYLE = ['short', 'short', 'big', 'cap', 'short', 'tied', 'tied', 'tied', 'tied', 'tied', 'tied', 'tied'];   // LOOK_STYLES' twelve, as this figure draws them
let dkLook = { skin:2, hair:1, style:0 };                                          // set from cr.look before a card is drawn
/* A style past the art's twelve (the picker's nine: afro, dreadlocks, long straight and the rest) is drawn as the match art draws it,
   through lookArtStyle (src/looks.js) (20 Dec 2026): read straight, all nine came out short, so a child who picked an afro saw it in a
   match and short hair on every dilemma card. */
const dkYou = (x, y, o = {}) => dkPlayer(x, y, { skin:dkLook.skin, hair:dkLook.hair, style:DK_STYLE[lookArtStyle(dkLook.style)] || 'short', ...o });
const dkMate = dkPlayer;
function dkSlice(x, y, r) { return `<g transform="translate(${x} ${y}) rotate(${r}) scale(.8)"><path fill="${DK.flood}" d="M-6.5-2h13L0 14z"/><path fill="${DK.gold}" d="M-7.5-5h15v4h-15z"/><g fill="${DK.alert}" stroke-width=".8"><circle cx="-1.5" cy="2.5" r="1.7"/><circle cx="1.5" cy="7.5" r="1.4"/></g></g>`; }   // a slice: crust at his hand, its point away
/* ---------- more things, shared by every picture: a sofa, a screen, a window, a pad, a tee, a clipboard ---------- */
const dkMix = (k = 3) => ((Number.isInteger(dkLook.skin) ? dkLook.skin : 2) + k) % 6;   // a teammate's skin k places from yours: two-person scenes stay mixed whatever your look
const dkSofaBack = (x1, x2, y) => `<path fill="${DK.coach}" d="M${x1} ${y}V${y - 20}q0-5 5-5h${x2 - x1 - 10}q5 0 5 5V${y}z"/>`;   // a sofa seen from the front: its back, top at y - 25, drawn before the people on it
const dkSofaSeat = (x1, x2, y) => `<path fill="${DK.coach}" d="M${x1 + 8} ${y}h${x2 - x1 - 16}v12h${16 - x2 + x1}z"/><path fill="${DK.coach}" d="M${x1} ${y + 14}V${y - 8}q0-4 4-4h5q4 0 4 4V${y + 14}zM${x2 - 13} ${y + 14}V${y - 8}q0-4 4-4h5q4 0 4 4V${y + 14}z"/><path fill="none" stroke-width="2.6" d="M${x1 + 5} ${y + 14}v3M${x2 - 5} ${y + 14}v3"/>`;   // its seat at y and its arms, drawn after: they hide the legs (cut) of anyone sat on it
const dkScreen = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${DK.ink}"/><rect stroke="none" x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="${c}"/>`;   // a screen: an ink bezel round a picture of colour c; what it shows is drawn after
const dkWindow = (x, y, w, h, c, view = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>${view}<path fill="none" stroke="${DK.woodHi}" stroke-width="2.4" d="M${x + w/2} ${y + 1.5}v${h - 3}M${x + 1.5} ${y + h/2}h${w - 3}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none"/>`;   // a window with its bars, the view (sun, moon) behind them
const dkPad = (x, y) => `<path fill="${DK.dim}" d="M${x - 8} ${y - 3}h16q3.5 0 3.5 4q0 4.5-3.5 4.5l-3-2h-10l-3 2q-3.5 0-3.5-4.5q0-4 3.5-4z"/><path fill="none" stroke-width="1" d="M${x - 7} ${y + .6}h4M${x - 5} ${y - 1.4}v4"/><circle stroke="none" cx="${x + 4.5}" cy="${y - .4}" r="1.2" fill="${DK.morale}"/><circle stroke="none" cx="${x + 7}" cy="${y + 1.8}" r="1.2" fill="${DK.spirit}"/>`;   // a game pad: a plain shape, no maker's
const dkBowl = (x, y) => `<path fill="${DK.chalk}" d="M${x - 9} ${y - 2}a3.4 3.4 0 0 1 4-4.6a3.6 3.6 0 0 1 6.5-1.4a3.4 3.4 0 0 1 5.5 1.8a3.2 3.2 0 0 1 2 4.2z"/><path fill="${DK.gold}" d="M${x - 11} ${y - 2}h22l-3 9h-16z"/>`;   // a bowl of popcorn
const dkTee = (x, y) => `<path fill="${DK.alert}" d="M${x - 5} ${y}l2-4.5h6l2 4.5z"/>`;   // a kicking tee, cone orange
const dkClip = (x, y) => `<rect x="${x - 5}" y="${y - 9}" width="11" height="14" rx="1.5" fill="${DK.woodHi}"/><path fill="${DK.chalk}" stroke-width="1" d="M${x - 3} ${y - 6}h7v9h-7z"/><path fill="none" stroke-width=".9" d="M${x - 1.6} ${y - 3}h4.2M${x - 1.6} ${y}h4.2"/>`;   // a coach's clipboard, lines and no words
DK_POSE.reach = { ...DK_POSE.run, af:[[11, -30], [20, -31]] };
/* (20 Dec 2026) the review: the battered sausage, held upright from its wrapper, read as a baguette or a torch (and too like the garlic bread);
   it lies flat in its open chip paper now, held out in front at the chest */
DK_POSE.tray = { ...DK_POSE.stand, af:[[11, -23], [14, -27]] };   // running, the front arm straight out: a touch in touch rugby
const dkSun = (x, y, r = 7) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i*Math.PI/4, c = Math.cos(a), s = Math.sin(a); d += `M${(x + c*(r + 3)).toFixed(1)} ${(y + s*(r + 3)).toFixed(1)}l${(c*3.5).toFixed(1)} ${(s*3.5).toFixed(1)}`; }
  return `<path fill="none" stroke="${DK.flood}" stroke-width="2" d="${d}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${DK.flood}"/>`; };   // the sun: the scene's one light
const dkTree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${DK.wood}" d="M-2.5 0v-17h5V0z"/><path fill="${DK.stripe}" d="M-12-15a7 7 0 0 1 2-12a10 10 0 0 1 20 0a7 7 0 0 1 2 12z"/></g>`;   // a tree on the horizon
const dkBalloons = (x, y) => { const B = [[-8, -30, DK.morale], [1, -37, DK.spirit], [9, -28, DK.energy]];   // three balloons on strings held at (x, y)
  return B.map(([a, b]) => `<path fill="none" stroke-width="1" d="M${x} ${y}L${x + a} ${y + b + 7}"/>`).join('') + B.map(([a, b, c]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="6" ry="7" fill="${c}"/>`).join(''); };
const dkHat = c => `<path fill="${c}" d="M-7-47.5L-1-62 6-47.5z"/><circle cx="-1" cy="-62.5" r="2" fill="${DK.chalk}" stroke-width="1"/>`;   // a party hat, in a figure's own units: pass it as hold
const dkBar = (x, y, w, h) => `<path fill="none" stroke-width="2.4" d="M${x - w} ${y}h${2*w}"/><path fill="${DK.coach}" d="M${x - w} ${y - h}h5v${2*h}h-5zM${x + w - 5} ${y - h}h5v${2*h}h-5z"/>`;   // a barbell or a dumbbell: a bar, a weight at each end
const dkRing = (x, y, c = DK.chalk) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="4.5" fill="none" stroke="${c}" stroke-width="2.4"/>`;   // a place on the pitch: chalk is yours, flood a new one
const dkRun = (d, c = DK.chalk) => `<path fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 4" d="${d}"/>`;   // a dashed run or a ball's flight
const dkTip = (x, y, r, c = DK.chalk) => `<path fill="${c}" stroke-width="1" transform="translate(${x} ${y}) rotate(${r})" d="M2 0l-8-5v10z"/>`;   // an arrowhead at the end of a run, pointing along r
const dkBeam = x => `<path stroke="none" fill="${DK.flood}" fill-opacity=".16" d="M${x - 9} 0h18l9 92h-36z"/>`;   // a spotlight from the top edge: the new place, or the one who gets the credit
const dkBubble = (x, y, w, h, t) => `<path fill="${DK.chalk}" d="M${x + 5} ${y}h${w - 10}a5 5 0 0 1 5 5v${h - 10}a5 5 0 0 1-5 5H${t + 6}l-6 7v-7H${x + 5}a5 5 0 0 1-5-5V${y + 5}a5 5 0 0 1 5-5z"/>`;   // a speech bubble, its tail down at x t
const dkTalk = (x, y, c = DK.ink) => `<path fill="none" stroke="${c}" stroke-width="1.4" d="M${x} ${y}q2.5-3 5 0t5 0t5 0t5 0M${x} ${y + 7}q2.5-3 5 0t5 0t5 0"/>`;   // words, as waves: a picture has no letters
const dkMic = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path fill="${DK.coach}" d="M-1.8 0h3.6l-.8 11h-2z"/><circle cy="-3" r="4" fill="${DK.dim}"/></g>`;   // its head up at r 0
const dkBoard = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${DK.woodHi}"/><rect stroke="none" x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="${DK.coach}"/>`;   // a chalkboard on the wall
const dkTent = (x, y, c) => `<path fill="${c}" d="M${x - 13} ${y}L${x} ${y - 17}L${x + 13} ${y}z"/><path fill="${DK.ink}" d="M${x} ${y - 9}L${x - 4} ${y}h8z"/>`;   // a camp's tent on the horizon
/* (20 Dec 2026) the review: the armband was a thin gold stripe along the arm, about 4 px at card size, and the one held up read as a ring or a
   halo. It is a band round the arm now, wider than the arm and outlined, and the one held up a gold cuff */
const dkBand = (x, y, o = {}) => { const e = (DK_POSE[o.pose] || DK_POSE.stand).af[0], s = o.s || 1, p = t => (6.5 + (e[0] - 6.5)*t).toFixed(1) + ' ' + (-30 + (e[1] + 30)*t).toFixed(1);   // the captain's armband: plain gold, on the front arm of
  return `<g fill="none" stroke-linecap="butt" transform="translate(${x} ${y}) scale(${s*(o.f || 1)} ${s})"><path stroke="${DK.ink}" stroke-width="9.6" d="M${p(.18)}L${p(.92)}"/><path stroke="${DK.gold}" stroke-width="7" d="M${p(.26)}L${p(.84)}"/></g>`; };   // the figure drawn with the same x, y and o
const dkArmband = (x, y) => `<g transform="translate(${x} ${y}) rotate(-12)"><path fill="${DK.gold}" d="M-7.5-2.5v5.5a7.5 2.8 0 0 0 15 0v-5.5z"/><ellipse cy="-2.5" rx="7.5" ry="2.8" fill="${DK.gold}"/><ellipse cy="-2.5" rx="5.2" ry="1.6" fill="${DK.ink}" stroke="none"/></g>`;   // the armband held up: a gold cuff
DK_POSE.ride = { ab:[[5, -24], [13, -21]], af:[[9, -25], [16, -22]], lb:[[7, -6], [1, 1]], lf:[[10, -12], [8, -3]] };   // on a bike (dkBike): hands on the bars, feet on the pedals
const dkBike = (x, y, s = 1) => { const d = 'M-17-9.5H0L-3-21L12-24L19-9.5M-17-9.5L-3-21M0-9.5L12-24L13-31M10-31h5';   // a plain bike on the ground at y; its rider is dkPlayer(x - 3s, y - 9s, { pose:'ride', s })
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none"><circle cx="-17" cy="-9.5" r="9.5" stroke-width="2.8"/><circle cx="19" cy="-9.5" r="9.5" stroke-width="2.8"/><path stroke-width="4.4" d="${d}"/><path stroke="${DK.gold}" stroke-width="2" d="${d}"/><path fill="${DK.ink}" d="M-7-23h8v3h-8z"/></g>`; };
const dkWatch = (x, y, r = 11) => `<path fill="${DK.gold}" d="M${x - 3} ${y - r - 7}h6v6h-6z"/><circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="${DK.gold}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${DK.chalk}" stroke-width="1"/><path fill="none" stroke-width="2" d="M${x} ${y}l${r*.5} ${-r*.6}"/>`;   // a stopwatch with a hand, no figures
const dkBottle = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-3.2" y="-12" width="6.4" height="13" rx="1.8" fill="${DK.foam}"/><path fill="${DK.chalk}" d="M-1.8-12v-3h3.6v3z"/></g>`;
const dkSurf = y => `<path stroke="none" fill="${DK.water}" d="M0 ${y}q12.5-4 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V90a10 10 0 0 1-10 10H10A10 10 0 0 1 0 90z"/><path fill="none" stroke="${DK.foam}" stroke-width="1.6" d="M4 ${y - 1.4}q10.5-3.4 21 0t25 0t25 0t25 0t25 0t25 0t25 0t21 0"/>`;   // the water in front of swimmers, cut at the chest
const dkChips = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${DK.flood}" stroke-width="1" d="M-8-6l-2-9h3.4l1.4 9zM-3-6l1-12h3.4l-1 12zM2.5-6l3-10h3.4l-3 10z"/><path fill="${DK.chalk}" d="M-11-8h22l-4 10h-14z"/></g>`;   // chips in a paper tray
const dkParcel = (x, y) => `<rect x="${x - 11}" y="${y - 8}" width="22" height="8" rx="2" fill="${DK.chalk}"/><path fill="none" stroke-width="1" d="M${x - 3} ${y - 8}v8"/>`;   // chips wrapped in paper
const dkNigiri = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-7" y="-2.5" width="14" height="6" rx="3" fill="${DK.chalk}"/><path fill="${DK.alert}" d="M-8.4-1q8.4-6.4 16.8 0q-8.4 2.6-16.8 0z"/><path fill="none" stroke="${DK.chalk}" stroke-width=".8" d="M-3-3.6l1.6 2.4M1.4-4l1.6 2.6"/></g>`;   // salmon on rice
const dkSnail = (x, y, s = 1, walk) => `<g transform="translate(${x} ${y}) scale(${s})">${walk ? `<path fill="${DK.sand}" d="M-10 0q0-3 5-3h11q2-7 5-7q3 0 3 4v6z"/><path fill="none" stroke-width="1" d="M12-9l-1-5M15-9l2-4"/>` : ''}<circle cy="-7" r="6" fill="${DK.woodHi}"/><path fill="none" stroke-width="1" d="M0-7m-3 0a3 3 0 1 1 3 3a1.5 1.5 0 0 1-1.4-2.4"/></g>`;   // a shell; walk: on its way
const dkPlate = (x, y, rx = 22) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="4.6" fill="${DK.chalk}"/>`;
/* (20 Dec 2026) the review: the chip-shop pictures sat on a bare dusk, emptier than the rest. A chip shop's front behind them now, from x1 to
   x2: a striped awning, its lit window (the scene's warm light) and its counter. No sign: a picture has no letters */
const dkShop = (x1, x2) => { const w = x2 - x1; let a = ''; for (let x = x1, k = 0; x < x2; x += 8, k++) a += `<path stroke="none" fill="${k % 2 ? DK.chalk : DK.alert}" d="M${x} 10h${Math.min(8, x2 - x)}v9h-${Math.min(8, x2 - x)}z"/>`;
  return `<path fill="${DK.room}" d="M${x1 + 2} 19h${w - 4}v45h-${w - 4}z"/><rect x="${x1 + 7}" y="25" width="${w - 14}" height="27" rx="2" fill="${DK.flood}" fill-opacity=".3"/><path fill="${DK.woodHi}" d="M${x1 + 7} 46h${w - 14}v6h-${w - 14}z"/>`
    + a + `<path fill="none" d="M${x1} 10h${w}v9h-${w}z"/>`; };
const dkShirt = (x, y, s, c, t) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" d="M-6-10l-8 4 3 7 5-2v13h12V-1l5 2 3-7-8-4q-6 4-12 0z"/><path fill="none" stroke="${t}" stroke-width="1.4" d="M-4-9.6l4 4 4-4"/></g>`;   // a shirt held up, plain
const dkPine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${DK.grass}" d="M0-9l-4-7 3 2 1-5 1 5 3-2z"/><ellipse cy="-2" rx="5" ry="7" fill="${DK.gold}"/><path fill="none" stroke-width=".8" d="M-4-6l7 7M-3.6 1l3.6 3.6M-1-8.6l5 5M4-6l-7 7M3.6 1L0 4.6M1-8.6l-5 5"/></g>`;   // a pineapple
const dkHouse = (x, y, w) => `<path fill="${DK.wood}" d="M${x} ${y}v-22h${w}v22z"/><path fill="${DK.coach}" d="M${x - 5} ${y - 22}l${w/2 + 5}-14l${w/2 + 5} 14z"/><rect x="${x + 7}" y="${y - 16}" width="14" height="9" fill="${DK.flood}" stroke-width="1.2"/><path fill="${DK.ink}" d="M${x + w - 18} ${y}v-14h9v14z"/>`;   // the clubhouse, its window lit
const dkBook = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${DK.chalk}" d="M0-2q-5-3-11-1v12q6-2 11 1q5-3 11-1V-3q-6-2-11 1z"/><path fill="none" stroke-width="1" d="M0-2v12"/></g>`;   // an open book
const dkBinos = (x, y) => `<rect x="${x - 7}" y="${y - 8.5}" width="11" height="6" rx="1.5" fill="${DK.ink}"/><circle cx="${x + 4}" cy="${y - 5.5}" r="2.4" fill="${DK.dim}" stroke-width="1"/>`;   // binoculars at the eye, for a hold over the 'eat' hand

/* ---------- the pictures: one per choice, keyed by the dilemma's id and the choice's place, or a career story's choice (dilemmaArtKey) ---------- */
const DILEMMA_ART = {
  'pizza.0':() => dkOut(60) + dkLight(26, 10) + dkPosts(170, 60, 0.7)                                          // Extra Training: in the lights after the others have gone
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" stroke-dasharray="3 4" d="M24 92Q52 64 80 80T140 76"/>`
    + dkCone(46, 82) + dkCone(80, 73) + dkCone(62, 94) + dkCone(152, 88)
    + dkYou(114, 93, { pose:'carry', s:1.2, mouth:'open', hold:(x, y) => dkBall(x + 2, y - 1, -20) }) + dkDrop(99, 40) + dkDrop(93, 49),
  'pizza.1':() => dkIn(60) + dkBunting(7, 7)                                                                    // Team Pizza Night: the squad round one big pizza
    + dkMate(50, 105, { cut:1, pose:'cheer', s:1.2, skin:4, hair:0, style:'big', mouth:'open' })
    + dkMate(150, 105, { cut:1, pose:'eat', s:1.2, f:-1, skin:0, hair:5, style:'tied', hold:(x, y) => dkSlice(x, y, 100) })
    + dkYou(100, 104, { cut:1, pose:'hold', s:1.25, mouth:'open', hold:(x, y) => dkSlice(x, y, 180) })
    + dkTable(80) + dkPizza(100, 80)
    + dkHeart(24, 36, DK.morale, 1.2) + dkSpark(178, 34, DK.spirit),
  'captain.0':() => dkOut(60) + dkPosts(160, 66, 1.05)                                                         // Kicking Practice: your kick sails over, the captain points the way
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" stroke-dasharray="3 4" d="M94 86Q116 4 152 28"/>` + dkBall(159, 31, -40, 1.1)
    + dkMate(24, 92, { pose:'point', s:1.05, skin:dkMix(3), hair:4, style:'cap' }) + dkBand(24, 92, { pose:'point', s:1.05 })
    + dkTee(90, 94) + dkYou(74, 94, { pose:'kick', s:1.2, mouth:'open' }) + dkDrop(60, 38),
  'captain.1':() => dkIn(62) + dkWindow(134, 10, 44, 32, DK.sky, `<circle cx="167" cy="20" r="6" fill="${DK.flood}"/>`)   // Rest: flat out on the sofa on a sunny afternoon (minis.1 too)
    + dkSofaBack(16, 120, 76) + dkSofaSeat(16, 120, 76) + `<ellipse cx="36" cy="64" rx="12" ry="6" fill="${DK.chalk}"/>`
    + dkYou(97, 59, { rot:-88, s:1.35, eyes:'shut' }) + dkSpark(60, 26, DK.energy, 1.2),
  'videos.0':() => dkIn(62) + dkScreen(86, 8, 100, 56, DK.grass)                                                // Match Videos: the coach's clipboard, you point out the move on the big screen
    + `<path stroke="none" fill="${DK.stripe}" d="M89 24h94v10H89zM89 44h94v10H89z"/><path fill="none" stroke="${DK.chalk}" stroke-width="1.2" d="M170 11v50M128 11v50"/>`
    + `<g fill="var(--kit,#2f6fd6)" stroke-width="1.2"><circle cx="104" cy="40" r="3.4"/><circle cx="120" cy="22" r="3.4"/><circle cx="114" cy="52" r="3.4"/></g><g fill="${DK.chalk}" stroke-width="1.2"><circle cx="142" cy="30" r="3.4"/><circle cx="150" cy="48" r="3.4"/></g>`
    + `<path fill="none" stroke="${DK.flood}" stroke-width="1.6" stroke-dasharray="3 3" d="M107 38Q136 36 162 26"/><path fill="${DK.flood}" stroke-width="1" d="M166 24l-7-1 3 6z"/>`
    + dkMate(26, 92, { pose:'hold', s:1.05, skin:dkMix(3), hair:0, shirt:DK.coach, trim:DK.chalk, socks:DK.coach, hold:(x, y) => dkClip(x + 1, y + 3) })
    + dkYou(64, 94, { pose:'point', s:1.2 }),
  'videos.1':() => dkIn(62) + `<path fill="${DK.woodHi}" d="M138 92V60h44v32z"/>` + dkScreen(128, 12, 62, 46, DK.dusk)   // Video Games: you and a mate on the sofa, pads up, a game on the screen
    + `<path fill="${DK.energy}" stroke-width="1.2" d="M131 46h56v9h-56zM156 31h17v5h-17z"/><circle cx="145" cy="39" r="5.5" fill="${DK.morale}" stroke-width="1.2"/><circle stroke="none" cx="147" cy="38" r="1.3" fill="${DK.ink}"/>` + dkSpark(176, 23, DK.flood, 1.3)
    + dkSofaBack(14, 118, 80) + dkMate(40, 101, { cut:1, pose:'carry', s:1.1, skin:dkMix(3), hair:4, style:'tied', mouth:'open', hold:(x, y) => dkPad(x, y) })
    + dkYou(82, 101, { cut:1, pose:'carry', s:1.2, mouth:'open', hold:(x, y) => dkPad(x + 1, y) }) + dkSofaSeat(14, 118, 80) + dkHeart(22, 30, DK.morale, 1.2),
  'film.0':() => dkNight(64) + dkWindow(140, 10, 44, 34, DK.far, `<path fill="${DK.flood}" stroke-width="1.2" d="M171.4 11.2A7 7 0 1 0 179.8 19.6A6 6 0 0 1 171.4 11.2z"/>` + dkSpark(150, 18, DK.chalk, .6) + dkSpark(152, 36, DK.chalk, .5))   // Early Night: tucked up under the duvet, the moon out
    + `<path fill="${DK.woodHi}" d="M14 94V40q0-5 5-5h6q5 0 5 5v54zM166 94V62q0-4 4-4h4q4 0 4 4v32z"/><ellipse cx="44" cy="66" rx="13" ry="6.5" fill="${DK.chalk}"/>`
    + dkYou(98, 76, { rot:-72, s:1.3, eyes:'shut' })
    + `<path fill="${DK.dim}" d="M58 78Q55 50 74 48L150 52Q166 54 166 78z"/><path fill="${DK.chalk}" d="M58 78Q55 50 74 48l2 30z"/><path fill="${DK.wood}" d="M30 76h136v12H30z"/>`,
  'film.1':() => dkNight(64) + `<path stroke="none" fill="${DK.flood}" fill-opacity=".14" d="M30 18L150 10V56z"/>`   // Team Film Night: the squad on the sofa, popcorn, the film on the big screen
    + `<rect x="12" y="13" width="16" height="10" rx="2" fill="${DK.coach}"/><circle cx="29" cy="18" r="3" fill="${DK.flood}"/><path fill="${DK.coach}" d="M144 7h48v4h-48z"/><path fill="${DK.chalk}" d="M147 11h42v44h-42z"/><path fill="${DK.sky}" stroke="none" d="M148 54l12-14 7 7 10-13 11 14v6z"/>`
    + dkSofaBack(14, 134, 82)
    + dkMate(38, 103, { cut:1, pose:'eat', s:1.05, skin:0, hair:5, style:'tied', hold:(x, y) => `<circle cx="${x + 1}" cy="${y - 2}" r="2.8" fill="${DK.chalk}" stroke-width="1"/>` })
    + dkMate(110, 103, { cut:1, s:1.05, skin:4, hair:0, style:'big', mouth:'open' })
    + dkYou(74, 103, { cut:1, pose:'carry', s:1.2, hold:(x, y) => dkBowl(x + 2, y) }) + dkSofaSeat(14, 134, 82) + dkSpark(98, 30, DK.spirit),
  'beach.0':() => dkWater(58) + dkSun(168, 19)                                                                 // Team Beach Day: the squad by the sea in the sun
    + dkMate(42, 64, { cut:1, pose:'cheer', skin:5, hair:0, style:'big', mouth:'open' }) + `<path stroke="none" fill="${DK.water}" d="M24 49h38v9H24z"/>`
    + `<path fill="none" stroke="${DK.foam}" stroke-width="1.4" d="M26 50q4-3 8 0t8 0t8 0t8 0M130 50q5-3 10 0t10 0"/>`
    + dkMate(152, 94, { pose:'hold', s:1.05, f:-1, skin:0, hair:5, style:'tied', hold:(x, y) => dkBall(x, y - 3, 60) })
    + dkYou(98, 95, { pose:'cheer', s:1.2, mouth:'open' }) + dkSpark(70, 30, DK.spirit),
  'beach.1':() => dkOut(60) + dkCone(30, 80) + dkCone(176, 84)                                                  // Tackle Drills: you drive into the coach's pad
    + dkMate(128, 94, { pose:'hold', s:1.1, f:-1, skin:5, hair:0, shirt:DK.coach, trim:DK.dim, hold:() => `<rect x="9" y="-50" width="13" height="42" rx="5" fill="${DK.gold}"/>` })
    + dkYou(82, 92, { pose:'run', rot:22, s:1.2, mouth:'open' })
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" d="M44 52h12M40 60h14M46 68h10"/>` + dkDrop(84, 36) + dkDrop(77, 44),
  'park.0':() => dkIn(62) + `<rect x="126" y="12" width="48" height="32" rx="2" fill="${DK.sky}"/>` + dkSun(150, 28, 6)   // Lie In: still in bed, the sun up outside
    + `<path fill="${DK.wood}" d="M20 94V46h9v48zM124 94V62h9v32zM28 82h97v7H28z"/><ellipse cx="38" cy="78" rx="14" ry="6" fill="${DK.chalk}"/>`
    + dkYou(90, 70, { rot:-90, s:1.2, cut:1, eyes:'shut' })
    + `<path fill="var(--kit,#2f6fd6)" d="M54 89V63q0-6 7-6h55q8 0 8 8v24z"/><path fill="${DK.chalk}" d="M54 89V63q0-6 7-6h3v32z"/>` + dkSpark(40, 50, DK.energy),
  'park.1':() => dkOut(60) + dkTree(24, 60) + dkTree(180, 60)                                                   // Touch Rugby: a game in the park, a hand on your back
    + dkMate(160, 94, { pose:'cheer', s:0.95, f:-1, skin:0, hair:4, style:'tied', mouth:'open' })
    + dkMate(78, 94, { pose:'reach', s:1.1, skin:5, hair:0, style:'big', shirt:DK.chalk, trim:DK.dim, mouth:'open' })
    + dkYou(116, 94, { pose:'carry', s:1.2, mouth:'open', hold:(x, y) => dkBall(x + 2, y - 1, -20) }) + dkSpark(130, 20, DK.spirit),
  'party.0':() => dkIn(62) + dkBalloons(60, 54)                                                                 // Birthday Party: a cake with candles, hats and balloons
    + dkMate(46, 94, { pose:'hold', s:1.05, skin:0, hair:3, hold:() => dkHat(DK.morale) })
    + `<path fill="${DK.wood}" d="M120 94V78h4v16zM156 94V78h4v16z"/><path fill="${DK.woodHi}" d="M114 74h52v5h-52z"/><path fill="${DK.chalk}" d="M124 74V60h32v14z"/><path fill="${DK.morale}" d="M131 60v-9h18v9z"/>`
    + [135, 140, 145].map(x => `<path fill="none" stroke-width="2.2" d="M${x} 51v-6"/><path stroke="none" fill="${DK.flood}" d="M${x} 44q-2-3 0-6q2 3 0 6z"/>`).join('')
    + dkYou(96, 94, { pose:'cheer', s:1.2, mouth:'open', hold:() => dkHat(DK.spirit) }) + dkHeart(180, 30, DK.morale, 1.2),
  'party.1':() => dkOut(60) + dkPosts(152, 92, 1.2)                                                             // Goal Kicking: you kick it between the posts
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" stroke-dasharray="3 4" d="M86 84Q118 8 150 46"/><path fill="${DK.alert}" d="M80 93l2-5h5l2 5z"/>`
    + dkBall(152, 50, 40, 1.1) + dkYou(62, 94, { pose:'kick', s:1.2, mouth:'open' }) + dkDrop(50, 40),
  'gym.0':() => dkOut(60) + dkSun(100, 18) + dkTree(24, 88, 1.5) + dkTree(176, 88, 1.5)                        // Rest Day: asleep in a hammock in the sun
    + `<path fill="none" stroke-width="1.2" d="M27 66L40 72M173 66L160 72"/>` + dkYou(152, 75, { rot:-90, s:1.25, eyes:'shut' })
    + `<path fill="${DK.gold}" d="M40 72Q100 120 160 72Q100 96 40 72z"/>` + dkSpark(66, 42, DK.energy, 1.2),
  'gym.1':() => dkIn(62) + `<path fill="none" stroke="${DK.wood}" stroke-width="3" d="M160 12V60M184 12V60"/><path fill="none" stroke="${DK.woodHi}" stroke-width="2" d="M160 20h24M160 30h24M160 40h24M160 50h24"/>`   // Gym Session: you lift the bar overhead
    + `<path fill="${DK.coach}" d="M60 92h80v5H60z"/>` + dkMate(40, 94, { pose:'hold', skin:5, hair:0, style:'cap', hold:(x, y) => dkBar(x, y, 8, 4) })
    + dkYou(100, 94, { pose:'cheer', s:1.2, mouth:'open', hold:(x, y) => dkBar(0, y, 27, 9) }) + dkDrop(84, 40) + dkDrop(118, 42),
  'minis.0':() => dkOut(58) + dkCone(22, 92) + dkCone(180, 90) + dkRun('M94 50Q114 28 126 42')                  // Help Coach: you pass to the minis, who reach for it
    + dkYou(68, 95, { pose:'point', s:1.2, mouth:'open' })
    + dkMate(132, 94, { pose:'cheer', s:0.7, f:-1, skin:5, hair:0, style:'big', shirt:DK.gold, mouth:'open' })
    + dkMate(162, 94, { pose:'cheer', s:0.7, f:-1, skin:0, hair:4, style:'tied', shirt:DK.water })
    + dkBall(132, 48, 30) + dkHeart(150, 34, DK.morale, 1.2) + dkSpark(32, 30, DK.spirit),
  'minis.1':() => DILEMMA_ART['captain.1'](),                                                         // Rest: the same choice as the captain's
  'physio.0':() => dkIn(62) + `<path fill="none" stroke-width="2.6" d="M50 76v16M124 76v16"/><rect x="40" y="69" width="94" height="7" rx="2" fill="${DK.coach}"/>`   // Physio Session: on the table, the physio stretching your foot
    + `<ellipse cx="66" cy="67" rx="10" ry="4" fill="${DK.chalk}"/>` + dkYou(122, 58.4, { rot:-90, s:1.25 })
    + dkMate(142, 94, { pose:'point', f:-1, s:1.1, skin:5, hair:0, shirt:DK.coach }) + dkSpark(96, 26, DK.energy, 1.3),
  'physio.1':() => dkOut(56) + `<circle cx="168" cy="22" r="10" fill="${DK.flood}"/><path stroke="none" fill="${DK.sand}" d="M0 80h200v8H0z"/>`   // Bike Ride: out on the lanes, legs going
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.6" d="M30 46h18M24 58h22M32 70h14"/>`
    + dkBike(104, 86, 1.2) + dkYou(100.4, 75.2, { pose:'ride', s:1.2, mouth:'open' }) + dkDrop(86, 22) + dkDrop(80, 32),
  'school.0':() => dkIn(62) + `<path fill="none" stroke-width="4.4" d="M14 8v50M42 8v50M14 18h28M14 30h28M14 42h28"/><path fill="none" stroke="${DK.woodHi}" stroke-width="2" d="M14 8v50M42 8v50M14 18h28M14 30h28M14 42h28"/>`   // Sign Autographs: on a fan's ball, in the school hall
    + dkMate(172, 94, { pose:'cheer', f:-1, s:0.75, skin:0, hair:5, style:'tied', shirt:DK.water, mouth:'open' })
    + dkMate(144, 94, { pose:'hold', f:-1, s:0.75, skin:4, hair:0, shirt:DK.gold, hold:(x, y) => dkBall(x + 9, y - 6, 20, 1.9) })
    + `<path fill="none" stroke-width="1.6" d="M121 62q2-4 3.5 0t3.5 0t3.5-1.5"/>`   // (20 Dec 2026) the review: the pen merged into the arm's outline, so the picture read as
    + dkYou(88, 94, { pose:'point', s:1.2, hold:(x, y) => `<path stroke-width="4" d="M${x - 1} ${y + 1}l8.5 2.6"/><path stroke="${DK.alert}" stroke-width="2.2" d="M${x - 1} ${y + 1}l7 2.1"/>` }) + dkHeart(150, 26, DK.morale, 1.3),   // handing over a ball: a coloured pen now, and a bolder signature on the ball
  'school.1':() => dkOut(58) + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" d="M8 74h184M8 90h184M24 66v28M176 66v28"/>`   // Extra Sprints: flat out, against the watch
    + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.6" d="M48 46h18M40 57h22M48 68h14"/>`
    + dkYou(104, 92, { pose:'run', s:1.25, mouth:'open' }) + dkWatch(166, 26) + dkDrop(88, 30) + dkDrop(82, 40),
  'swim.0':() => dkWater(76) + dkMate(48, 102, { cut:1, pose:'run', s:1.1, skin:4, hair:0, style:'cap', mouth:'open' })   // Team Swim: the squad splashing in the sea
    + dkMate(154, 102, { cut:1, pose:'hold', f:-1, s:1.1, skin:0, hair:3, style:'tied' }) + dkYou(100, 104, { cut:1, pose:'cheer', s:1.2, mouth:'open' })
    + dkSurf(74) + dkDrop(78, 36) + dkDrop(124, 32) + dkDrop(170, 44) + dkSpark(176, 16, DK.spirit),
  'swim.1':() => dkOut(54) + `<path stroke="none" fill="${DK.stripe}" d="M0 54q36-22 72 0q44-26 92 0q20-10 36 0z"/><circle cx="150" cy="40" r="8" fill="${DK.flood}"/>`   // Long Run: a long road to the hills
    + `<path stroke="none" fill="${DK.sand}" d="M50 100Q96 78 136 70T150 54h3Q148 64 160 72T126 100z"/>`
    + dkYou(92, 94, { pose:'run', s:1.15, mouth:'open' }) + dkDrop(76, 34),
  'path.trial':() => dkOut(58) + dkBeam(160) + dkRing(40, 90) + dkRing(160, 84, DK.flood) + dkRun('M54 88Q100 64 140 80')   // Try a position: off to a new place on the pitch
    + dkTip(144, 82, 25) + dkYou(98, 92, { pose:'run', s:1.15, mouth:'open' }),
  'path.return':() => dkOut(58) + dkRing(164, 84, DK.flood) + dkRing(58, 90) + dkRun('M150 80Q108 62 74 86') + dkTip(70, 88, 150)   // Back to your position: home to your old place, a teammate waiting
    + dkMate(30, 92, { pose:'cheer', s:1.05, skin:5, hair:0, style:'big', mouth:'open' }) + dkYou(110, 92, { pose:'run', f:-1, s:1.15, mouth:'open' }),
  'path.keep-this-role':() => dkOut(58) + dkBeam(104) + dkRing(34, 88) + dkRing(104, 92, DK.flood)   // Keep this role: you shine in the new place
    + dkYou(104, 94, { pose:'cheer', s:1.2, mouth:'open' }) + dkSpark(66, 30, DK.flood, 1.4) + dkSpark(146, 22, DK.flood),
  'path.keep-my-place':() => dkOut(58) + dkRing(100, 94)                                                      // Keep my place: you stay put, your teammates either side
    + dkMate(60, 92, { pose:'point', s:1.05, skin:0, hair:5, style:'tied' }) + dkMate(140, 92, { pose:'point', f:-1, s:1.05, skin:5, hair:0, style:'cap' })
    + dkYou(100, 95, { s:1.2, mouth:'open' }),
  'path.lessons':() => dkIn(62) + dkBoard(12, 10, 72, 44) + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" d="M20 18h26v14H30l-5 5v-5h-5zM50 28h26v14h-5v5l-5-5H50z"/>`   // language lessons: a book and two ways of saying it, no flags
    + dkTalk(24, 24, DK.chalk) + dkTalk(54, 34, DK.chalk)
    + dkYou(124, 94, { pose:'point', f:-1, s:1.2, mouth:'open', hold:(x, y) => dkBook(x + 7, y + 3, 1.1) }) + dkSpark(170, 30, DK.spirit, 1.2),
  'path.extra-training':() => DILEMMA_ART['pizza.0'](),                                                       // the same choice as the season's Extra Training
  'path.ask-a-teammate':() => dkOut(58) + dkBubble(94, 6, 46, 26, 124) + dkBall(110, 20, -20) + `<path fill="none" stroke-width="1.6" d="M128 27V12m-3.5 3.5L128 12l3.5 3.5"/>`   // Ask a teammate: they tell you the call
    + dkYou(82, 94, { s:1.2 }) + dkMate(138, 93, { pose:'point', f:-1, s:1.1, skin:5, hair:0, mouth:'open' }) + dkHeart(40, 36, DK.morale, 1.2),
  'path.give-it-a-go':() => dkOut(58) + dkBubble(96, 6, 46, 24, 102) + dkTalk(106, 15)                     // Give it a go: you answer the reporter yourself
    + dkYou(84, 94, { s:1.2, mouth:'open' }) + dkMate(152, 93, { pose:'point', f:-1, s:1.05, skin:1, hair:3, style:'tied', shirt:DK.gold, hold:(x, y) => dkMic(x + 2, y, 75) })
    + dkHeart(40, 36, DK.morale, 1.2),
  'path.bring-a-teammate':() => dkIn(62) + dkYou(76, 104, { cut:1, pose:'cheer', s:1.2, mouth:'open' })      // Bring a teammate: two of you at the press table, laughing
    + dkMate(134, 104, { cut:1, s:1.15, f:-1, skin:0, hair:4, style:'tied', mouth:'open' }) + dkTable(80)
    + `<path fill="none" stroke-width="2" d="M98 80V69M110 80V69"/>` + dkMic(98, 66, -35) + dkMic(110, 66, 35) + dkSpark(30, 26, DK.spirit) + dkSpark(176, 30, DK.spirit),
  'path.yes-salt-and-vinegar':() => dkNight(64) + dkShop(8, 74) + dkYou(96, 94, { pose:'hold', s:1.25, mouth:'open', hold:(x, y) => dkChips(x + 9, y + 1) })   // Salt and vinegar: a shake over your chips
    + `<g transform="translate(132 20) rotate(150)"><rect x="-4" y="-7" width="8" height="12" rx="2" fill="${DK.chalk}"/><path fill="${DK.dim}" d="M-4-7h8v-3h-8z"/></g><g stroke="none" fill="${DK.chalk}"><circle cx="128" cy="30" r="1"/><circle cx="124" cy="33" r="1"/><circle cx="129" cy="35" r="1"/></g>`
    + dkHeart(172, 44, DK.morale, 1.3),
  'path.get-a-round-of-chips':() => dkNight(64) + dkShop(62, 138) + dkMate(40, 92, { pose:'cheer', s:1.05, skin:0, hair:5, style:'tied', mouth:'open' })   // a round of chips: a stack of them for the whole bus
    + dkMate(162, 92, { pose:'cheer', f:-1, s:1.05, skin:5, hair:0, style:'big', mouth:'open' }) + dkYou(100, 94, { pose:'carry', s:1.2 })
    + dkParcel(116, 78) + dkParcel(116, 70) + dkParcel(116, 62) + dkChips(116, 58) + dkSpark(180, 22, DK.spirit, 1.2),
  'path.just-a-battered-sausage':() => dkNight(64) + dkShop(8, 74) + dkSpark(150, 30, DK.energy, 1.4)                        // a battered sausage, lying in its open chip paper, held out flat
    + dkYou(94, 94, { pose:'tray', s:1.25, mouth:'open', hold:(x, y) => `<g transform="translate(${x + 11} ${y + 5}) scale(1.05)"><rect x="-15" y="-9.5" width="30" height="8" rx="4" fill="${DK.gold}"/><path fill="none" stroke="${DK.woodHi}" stroke-width="1" d="M-9-7.5l2 4M-3-7.5l2 4M3-7.5l2 4M9-7.5l2 4"/><path fill="${DK.chalk}" d="M-19-4h38l-4 7h-30z"/></g>` }),
  'path.use-chopsticks':() => dkIn(60) + dkYou(96, 104, { cut:1, pose:'hold', s:1.25, mouth:'open', hold:(x, y) => `<path stroke-width="3.4" d="M${x - 4} ${y + 3}l20-11M${x - 3} ${y + 6}l20-9"/><path stroke="${DK.woodHi}" stroke-width="1.4" d="M${x - 4} ${y + 3}l20-11M${x - 3} ${y + 6}l20-9"/>` + dkNigiri(x + 19, y - 9, .8, -20) })   // Use chopsticks: a careful first go
    + dkTable(80) + `<ellipse cx="54" cy="80" rx="10" ry="3.4" fill="${DK.ink}"/>` + dkPlate(150, 80) + dkNigiri(140, 77) + dkNigiri(160, 77) + dkHeart(44, 32, DK.morale, 1.2),
  'path.pick-up-the-nigiri':() => dkIn(60) + dkYou(100, 104, { cut:1, pose:'eat', s:1.25, mouth:'open', hold:(x, y) => dkNigiri(x + 2, y - 1, 1.1, -25) })   // Pick up the nigiri: in the fingers, safe hands
    + dkTable(80) + dkPlate(152, 80) + dkNigiri(142, 77) + dkNigiri(162, 77) + `<path stroke-width="2.6" d="M40 82l24-4M42 85l24-3"/>` + dkSpark(56, 34, DK.energy, 1.3),
  'path.cut-it-into-seven':() => dkIn(60) + dkMate(42, 104, { cut:1, pose:'cheer', s:1.05, skin:0, hair:5, style:'tied', mouth:'open' })   // Cut it into seven: a piece for each of the seven
    + dkMate(158, 104, { cut:1, pose:'cheer', f:-1, s:1.05, skin:5, hair:0, style:'big', mouth:'open' }) + dkYou(100, 104, { cut:1, pose:'point', s:1.2, mouth:'open' })
    + dkTable(80) + dkPlate(100, 81, 58) + [61, 74, 87, 100, 113, 126, 139].map(x => dkNigiri(x, 79, .72)).join('') + dkSpark(176, 22, DK.spirit),
  'path.love-them':() => dkIn(60) + dkYou(96, 104, { cut:1, pose:'eat', s:1.25, mouth:'open', hold:(x, y) => dkSnail(x + 3, y + 2, .9) })   // Love them: snails, and seconds
    + dkTable(80) + dkPlate(150, 80) + dkSnail(138, 81, .8) + dkSnail(150, 79, .8) + dkSnail(162, 81, .8) + dkHeart(44, 32, DK.morale, 1.4),
  'path.just-the-garlic-butter':() => dkIn(60) + dkYou(96, 104, { cut:1, pose:'hold', s:1.25, mouth:'open', hold:(x, y) => `<g transform="translate(${x + 2} ${y - 2}) rotate(-35)"><rect x="-4" y="-20" width="8" height="34" rx="4" fill="${DK.gold}"/><path fill="none" stroke-width="1" d="M-2-13l4-3M-2-5l4-3M-2 3l4-3"/></g>` })   // just the garlic butter: bread, and the snails left on the side
    + dkTable(80) + dkPlate(54, 80, 14) + `<rect x="47" y="73" width="14" height="6" rx="1.5" fill="${DK.flood}"/>` + dkPlate(162, 80, 16) + dkSnail(156, 80, .6) + dkSnail(168, 80, .6) + dkSpark(150, 28, DK.energy, 1.3),
  'path.only-if-i-can-catch-them':() => dkOut(60) + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.2" d="M108 86h-8M132 80h-8M156 88h-8"/>`   // only if you can catch them: the snails make a run for it
    + dkSnail(124, 90, 1.3, 1) + dkSnail(148, 84, 1.3, 1) + dkSnail(172, 92, 1.3, 1) + dkYou(70, 94, { pose:'run', s:1.15, mouth:'open' }) + dkSpark(176, 30, DK.spirit, 1.2),
  'path.margherita-please':() => dkIn(60) + dkYou(100, 104, { cut:1, pose:'hold', s:1.25, mouth:'open', hold:(x, y) => dkSlice(x, y, 180) })   // Margherita: cheese, tomato and basil, no pineapple
    + dkTable(80) + `<g transform="translate(100 80)"><ellipse rx="36" ry="8.5" fill="${DK.gold}"/><ellipse cy="-.6" rx="30.5" ry="6.4" fill="${DK.flood}" stroke="none"/><g fill="${DK.grass}" stroke-width="1"><ellipse cx="-15" cy="-1" rx="4.5" ry="2"/><ellipse cx="4" cy="-3" rx="4.5" ry="2"/><ellipse cx="17" cy="1" rx="4.5" ry="2"/></g></g>`
    + dkSpark(40, 30, DK.energy, 1.3),
  'path.only-on-the-away-kit':() => dkIn(62) + dkYou(74, 94, { pose:'hold', s:1.2, mouth:'open' })              // only on the away kit: a pineapple shirt
    + dkShirt(126, 46, 2, DK.chalk, 'var(--kit,#2f6fd6)') + dkPine(118, 44, .5) + dkPine(134, 44, .5) + dkPine(126, 62, .5) + dkSpark(170, 24, DK.spirit, 1.3),
  'path.walk-them-through-it':() => dkIn(62) + dkBoard(12, 10, 72, 46) + dkRun('M26 44Q30 24 50 22M50 46Q62 36 72 22')   // Walk them through it: the moves on the board for the new player
    + `<g fill="${DK.chalk}" stroke="none"><circle cx="26" cy="46" r="3"/><circle cx="50" cy="48" r="3"/><circle cx="66" cy="18" r="3"/></g>`
    + dkMate(154, 93, { f:-1, s:1.05, skin:5, hair:0, style:'cap', mouth:'open' }) + dkYou(106, 94, { pose:'point', f:-1, s:1.2 }) + dkSpark(178, 26, DK.spirit),
  'path.rehearse-your-own-role':() => dkOut(58) + dkPosts(36, 58, .6) + dkRun('M14 40Q60 -4 98 28') + dkCone(150, 92) + dkCone(176, 84)   // Rehearse your own role: the lineout catch, again
    + dkYou(106, 94, { pose:'cheer', s:1.2, mouth:'open', hold:(x, y) => dkBall(x - 15, y - 5, 10, 1.2) }),
  'path.help-the-newcomer':() => dkOut(58) + dkCone(24, 90) + dkRun('M90 52Q116 24 140 36')                    // Help the newcomer: passing with the new player after training
    + dkYou(64, 94, { pose:'point', s:1.2, mouth:'open' }) + dkMate(150, 93, { pose:'cheer', f:-1, s:1.05, skin:5, hair:0, style:'cap', mouth:'open' })
    + dkBall(150, 36, 20) + dkSpark(30, 28, DK.spirit, 1.2),
  'path.train-with-captain':() => dkOut(58) + dkCone(26, 92) + dkCone(184, 88)                               // Train with captain: one to one, side by side
    + dkMate(62, 91, { pose:'run', s:1.1, skin:0, hair:5, mouth:'open' }) + dkBand(62, 91, { pose:'run', s:1.1 })
    + dkYou(120, 94, { pose:'run', s:1.2, mouth:'open' }) + dkDrop(104, 38) + dkDrop(98, 47),
  'path.share-the-credit':() => dkIn(62) + dkBeam(148) + dkYou(70, 94, { pose:'point', s:1.2, mouth:'open' })   // Share the credit: you point to the one who did the work
    + dkMate(148, 93, { pose:'cheer', f:-1, s:1.1, skin:5, hair:0, style:'big', mouth:'open' }) + dkSpark(148, 18, DK.flood, 2.2) + dkSpark(30, 30, DK.spirit),
  'path.discuss-your-game':() => dkIn(62) + dkBubble(108, 6, 64, 32, 114) + dkBall(124, 24, -20, .9) + dkRun('M134 26Q148 10 160 20', DK.ink) + dkTip(162, 22, 40, DK.ink)   // Discuss your game: you explain your move
    + dkYou(84, 94, { pose:'hold', s:1.2, mouth:'open', hold:(x, y) => dkMic(x - 2, y + 2, -50) }) + dkHeart(36, 32, DK.morale, 1.3),
  'path.regional-camp':() => dkOut(58) + dkTent(36, 58, DK.gold) + dkTent(62, 58, DK.water) + dkTent(164, 58, DK.gold)   // Regional camp: training at the camp's tents
    + dkCone(30, 90) + dkCone(176, 92) + dkYou(104, 94, { pose:'carry', s:1.2, mouth:'open', hold:(x, y) => dkBall(x + 2, y - 1, -20) }) + dkDrop(88, 38) + dkDrop(82, 47),
  'path.coach-the-juniors':() => DILEMMA_ART['minis.0'](),                                                   // the same choice as Help Coach
  'path.take-the-armband':() => dkOut(58) + dkYou(94, 94, { pose:'hold', s:1.2, mouth:'open', hold:(x, y) => dkArmband(x + 4, y - 5) })   // Take the armband: you hold it up
    + dkMate(152, 93, { pose:'cheer', f:-1, s:1.05, skin:0, hair:4, style:'tied', mouth:'open' }) + dkSpark(130, 18, DK.flood, 1.3) + dkSpark(88, 14, DK.flood) + dkHeart(40, 34, DK.morale, 1.3),
  'path.back-a-teammate':() => dkOut(58) + dkMate(140, 93, { pose:'hold', f:-1, s:1.1, skin:5, hair:0, mouth:'open' }) + dkBand(140, 93, { pose:'hold', f:-1, s:1.1 })   // Back a teammate: they take the armband, you cheer them on
    + dkYou(80, 94, { pose:'cheer', s:1.2, mouth:'open' }) + dkSpark(30, 28, DK.spirit, 1.2) + dkSpark(176, 24, DK.spirit),
  'path.train-with-the-squad':() => dkOut(58) + dkCone(26, 90) + dkCone(60, 84)                              // Train with the squad: hard work, the selectors watching
    + dkMate(164, 92, { pose:'eat', f:-1, s:1.05, skin:4, hair:0, shirt:DK.coach, hold:dkBinos })
    + dkYou(100, 94, { pose:'carry', s:1.2, mouth:'open', hold:(x, y) => dkBall(x + 2, y - 1, -20) }) + dkDrop(84, 38) + dkDrop(78, 47),
  'path.stay-with-the-club':() => dkOut(58) + dkHouse(118, 58, 60)                                            // Stay with the club: at home, with your club
    + dkMate(160, 92, { pose:'cheer', f:-1, s:1.05, skin:5, hair:0, style:'big', mouth:'open' }) + dkYou(90, 94, { pose:'cheer', s:1.2, mouth:'open' }) + dkSpark(36, 28, DK.spirit, 1.3),
  'path.shorten-training':() => dkOut(58) + dkSeat(36, 92, 1.05) + dkMate(36, 92, { pose:'sit', s:1.05, skin:5, hair:0, style:'big', hold:(x, y) => dkBottle(x, y + 1) })   // Shorten training: a breather on the bench
    + dkSeat(157.7, 92, 1.05) + dkMate(164, 92, { pose:'sit', f:-1, s:1.05, skin:0, hair:5, style:'tied' })
    + dkYou(100, 94, { pose:'eat', s:1.2, hold:(x, y) => dkBottle(x, y + 2, -50) }) + dkBand(100, 94, { pose:'eat', s:1.2 }) + dkSpark(70, 22, DK.energy, 1.3),
  'path.lead-the-drill':() => dkOut(58) + `<path fill="none" stroke="${DK.chalk}" stroke-width="1.4" d="M8 92h184"/>` + dkRun('M150 80h22') + dkTip(176, 80, 0)   // Lead the drill: out in front of the line
    + dkMate(40, 90, { pose:'run', s:.95, skin:0, hair:3, style:'cap', mouth:'open' }) + dkMate(76, 91, { pose:'run', s:1.05, skin:5, hair:0, mouth:'open' })
    + dkYou(120, 94, { pose:'point', s:1.2, mouth:'open' }) + dkBand(120, 94, { pose:'point', s:1.2 }) + dkSpark(178, 26, DK.spirit),
};
/* The key of choice i of dilemma d: a season dilemma's id and place (pizza.0); a career path story's choice by its code where its name
   changes (path.trial: "Try {0}"), otherwise by its English name (path.help-the-newcomer): rename a choice and its picture goes with
   the old name (tools/career-life.mjs checks every choice of every dilemma and story has one). No picture: the button without one. */
function dilemmaArtKey(d, i) {
  if (d.id) return d.id + '.' + i;                     // a team talk's choice (id 'talk') by its own name: talk.keep (src/ui-coach-talk.js)
  const o = d.opts[i];
  if (['trial', 'return', 'lessons'].includes(o.code)) return 'path.' + o.code;
  return 'path.' + String(o.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
/* side: the kit its photo is put in, where it has one to show (dilemmaPhotoSide): the drawing then waits behind it (src/photo-strips.js). */
const SCENE_SAME = { 'minis.1':'captain.1', 'path.extra-training':'pizza.0', 'path.coach-the-juniors':'minis.0' };   // the choices that share a photo, as they share a drawing
const dilemmaPhotoSide = side => (squadFacesOn() ? side : null);   // adults alone, as the squad's photos are
function dilemmaArt(d, i, look, side) {
  const k = dilemmaArtKey(d, i), f = DILEMMA_ART[k];
  if (!f) return '';
  if (look) dkLook = { skin:look.skin, hair:look.hair, style:look.style };
  return `<svg class="dk-art" viewBox="0 0 200 100" aria-hidden="true" focusable="false"${side ? photoTag('scenes/' + (SCENE_SAME[k] || k).replace('.', '-'), 0, side) : ''}>${DK_G}${f()}</g></svg>`;
}
