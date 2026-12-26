/* =========================================================
   The picture of a club's ground (Club 6; the owner, 24 Dec 2026: "For stadium and facility upgrades we need a representative picture to show
   progress / status. Players like to see their world evolve with trophy cabinets etc"). One drawing, flat shapes only, from what the club has:
   clubGroundArt(o) is the whole of it, clubGroundPart(o, k) a close look at one part (CLUB_ART_VIEW), so now and next can stand side by side.
   - o: { cap 0 to 4, pitch, train, med 1 to 5, boards, fill (0 to 1: how full), kit, trim, works:[parts built this summer: scaffolding on them] }.
   - The stands: a bank and a rope; a small stand; a long one with a roof; two tiers with ends and floodlights; the whole bowl with a screen.
     The pitch: mud; patches; green; striped; mown both ways and watered. Training: a shed and cones; a hut with tackle bags; a hall; a centre; the centre
     with its own lit pitch. Medical: a tent; a hut; a cabin; a clinic; the clinic with a wing and an ambulance.
   - No crest, no country's flag, no real place: the colours are the club's kit's, its flags' too. Draws no chance of the game's: the crowd's places are worked out.
   HTML for a screen, so never through esc(); it says nothing itself (aria-hidden), the words beside it do.
   ========================================================= */
const CLUB_ART_VIEW = { all:'0 0 640 270', cap:'130 20 380 150', pitch:'150 130 340 134', train:'0 122 174 84', med:'490 124 150 84' };
const clubArtN = (n, m) => { let h = Math.imul(n + 17, 0x9E3779B1) ^ Math.imul(m + 31, 0x85EBCA6B); h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); return ((h ^ (h >>> 13)) >>> 0)/4294967296; };   // a fixed scatter: the same every time
/* Which photo of a part it is (assets/ground, src/photo-strips.js): its level, or the last of the strip while it is being built. */
const clubGroundCell = (o, k) => ((o.works || []).includes(k) ? 5 : k === 'cap' ? o.cap : o[k] - 1);
function clubGroundArt(o, view = 'all', photo = false) {
  const kit = /^#[0-9a-f]{3,8}$/i.test(o.kit) ? o.kit : '#2050b0', trim = /^#[0-9a-f]{3,8}$/i.test(o.trim) ? o.trim : '#f2efe6', works = o.works || [];
  const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${more}/>`, p = (d, f, more = '') => `<path d="${d}" fill="${f}"${more}/>`;
  const line = (d, c, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const skin = ['#f0c8a0', '#c98f62', '#8a5a3a', '#e2b088'];
  // a block of seats, its rows filled as far as the crowd goes, in the club's colours among others
  const seats = (x, y, w, h, salt, slope = 0) => {
    let s = p(`M${x} ${y}h${w}l${slope} ${h}h${-w - 2*slope}z`, '#39443f'); const step = 5.2, rows = Math.max(1, Math.floor(h/6)), full = Math.round(100*(o.fill ?? 0.6));
    for (let j = 0; j < rows; j++) { const ex = slope*(j + 0.5)/rows, n = Math.floor((w + 2*ex - 4)/step); for (let i = 0; i < n; i++) { const q = clubArtN(i + 1 + salt*31, j + 3 + salt); if (q*100 >= full) continue;
      const cx = (x - ex + 4 + i*step).toFixed(1), cy = (y + 3.4 + j*(h - 3)/rows).toFixed(1), c = q < 0.3 ? kit : q < 0.45 ? trim : q < 0.6 ? '#6c7b8a' : '#a34b3c'; s += `<path d="M${cx} ${cy}v2.6" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${cx}" cy="${(cy - 2.2).toFixed(1)}" r="1.35" fill="${skin[Math.floor(q*997) % 4]}"/>`; } }
    return s;
  };
  const light = (x, top, foot) => line(`M${x} ${foot}V${top}`, '#8d9a96', 2.6) + r(x - 10, top - 9, 20, 10, '#59656a', ' rx="1.5"') + [0, 1, 2, 3].map(i => r(x - 8.5 + i*4.5, top - 7.5, 3.4, 3, '#fff6cf') + r(x - 8.5 + i*4.5, top - 3.5, 3.4, 3, '#fff6cf')).join('');
  const tree = (x, y, s) => r(x - 1.5*s, y - 6*s, 3*s, 8*s, '#4d3b2a') + `<circle cx="${x}" cy="${y - 13*s}" r="${9*s}" fill="#2e5a3a"/><circle cx="${x + 6*s}" cy="${y - 9*s}" r="${6*s}" fill="#376846"/>`;
  const wave = (x, y, k, a, b) => line(`M${x} ${y}V${y - 24*k}`, '#dfe4e0', 1.4) + p(`M${x} ${y - 24*k}q${5*k} ${-3*k} ${9*k} 0t${9*k} 0v${5.5*k}q${-5*k} ${3*k} ${-9*k} 0t${-9*k} 0z`, a) + p(`M${x} ${y - 18.5*k}q${5*k} ${-3*k} ${9*k} 0t${9*k} 0v${5.5*k}q${-5*k} ${3*k} ${-9*k} 0t${-9*k} 0z`, b);   // a club flag, plain halves of its two colours (the owner, 24 Dec 2026): never a crest or a country's
  const frame = (x, y, w, h) => { let d = ''; for (let i = 0; i <= Math.round(w/16); i++) d += `M${(x + i*w/Math.round(w/16)).toFixed(1)} ${y}v${h}`; for (let j = 0; j <= Math.round(h/12); j++) d += `M${x} ${(y + j*h/Math.round(h/12)).toFixed(1)}h${w}`; return line(d, '#ffcf3d', 1.4); };   // scaffolding, up the summer it is built
  let s = r(0, 0, 640, 270, '#9fc6d8') + r(0, 62, 640, 60, '#b9d6dd') + p('M0 112q80 -34 170 -16t190 -6t160 4t120 -4v60H0z', '#7fa88c');
  s += p('M0 122h640v148H0z', '#5d9152');
  // the stands, from the back
  const back = 128;                                    // where the stands meet the ground
  if (o.cap < 3) s += [30, 66, 112, 528, 566, 612].map((x, i) => tree(x, 124 + (i % 2)*3, 1.25 + (i % 3)*0.2)).join('');
  if (o.cap === 0) {
    s += p('M150 128q170 -34 340 0z', '#6da05f') + line('M150 134H490', '#e9e2cf', 1.4) + Array.from({ length:12 }, (_, i) => line(`M${156 + i*30} 127v9`, '#8b6a45', 2)).join('');
    for (let i = 0; i < Math.round(34*(o.fill ?? 0.6)); i++) { const x = 172 + 296*clubArtN(i + 2, 5), y = 127 - 9*Math.sin(Math.PI*(x - 150)/340)*clubArtN(i + 9, 11), c = i % 3 ? (i % 3 === 1 ? '#6c7b8a' : trim) : kit; s += `<path d="M${x.toFixed(1)} ${(y - 3).toFixed(1)}v6" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${(y - 7.4).toFixed(1)}" r="2" fill="${skin[i % 4]}"/>`; }
  } else if (o.cap === 1) {
    s += r(228, 92, 184, 36, '#6b5138') + seats(234, 96, 172, 30, 1) + p('M220 84l200 0l6 9h-212z', kit) + r(220, 82, 200, 3, trim) + [230, 290, 350, 410].map(x => r(x - 1.5, 92, 3, 36, '#d9d2c0')).join('') + line('M150 134H228M412 134H490', '#e9e2cf', 1.4);
  } else if (o.cap === 2) {
    s += r(164, 80, 312, 48, '#4b5752') + seats(170, 85, 300, 41, 2) + p('M152 66h336l8 13H144z', kit) + r(152, 63, 336, 4, trim) + [170, 232, 294, 356, 418, 470].map(x => r(x - 1.5, 78, 3, 50, '#dfe4e0')).join('') + light(138, 52, 128) + light(502, 52, 128);
  } else {
    const big = o.cap === 4, top = big ? 30 : 48;
    s += light(118, big ? 26 : 34, 130) + light(522, big ? 26 : 34, 130);
    // the ends, then the main stand's two tiers
    s += p(`M96 ${top + 30}L176 ${top + 18}V128L96 146z`, '#414c47') + p(`M544 ${top + 30}L464 ${top + 18}V128L544 146z`, '#414c47');
    const end = (dir, salt) => { let q = ''; for (let j = 0; j < (big ? 9 : 6); j++) for (let i = 0; i < 11; i++) { const u = clubArtN(i + 3 + salt, j + 7); if (u >= (o.fill ?? 0.6)) continue; const k = (i + 0.5)/11, x = dir < 0 ? 98 + k*76 : 542 - k*76, y = top + 38 - 12*k + (j + 0.5)*(128 - top - 24 - (1 - k)*2)/(big ? 9 : 6); if (y > 126) continue; q += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="${u < 0.3 ? kit : u < 0.45 ? trim : u < 0.55 ? '#a34b3c' : '#6c7b8a'}"/>`; } return q; };
    s += end(-1, 2) + end(1, 40) + p(`M88 ${top + 24}L176 ${top + 8}v9L88 ${top + 34}z`, kit) + p(`M552 ${top + 24}L464 ${top + 8}v9L552 ${top + 34}z`, kit);
    s += r(176, top + 10, 288, 118 - top, '#4b5752') + seats(182, top + 14, 276, big ? 38 : 28, 3) + r(176, big ? 86 : 94, 288, 7, trim) + seats(182, big ? 95 : 103, 276, big ? 31 : 24, 4) + p(`M164 ${top - 4}h312l8 14H156z`, kit) + r(164, top - 7, 312, 4, trim);
    if (big) s += r(286, 8, 68, 30, '#1d2624', ' rx="2"') + r(289.5, 11, 61, 24, '#0f3a2a') + r(296, 16, 18, 13, kit) + r(326, 16, 18, 13, trim) + r(317, 21, 6, 3, '#ffcf3d') + r(300, 38, 3, 6, '#59656a') + r(337, 38, 3, 6, '#59656a');
  }
  s += o.cap === 0 ? wave(150, 128, 0.9, kit, trim) + wave(490, 128, 0.9, kit, trim) : o.cap === 1 ? wave(222, 82, 0.8, kit, trim) + wave(418, 82, 0.8, kit, trim) : o.cap === 2 ? [170, 270, 370, 470].map(x => wave(x, 63, 0.75, kit, trim)).join('') : [172, 226, 414, 468].map(x => wave(x, o.cap === 4 ? 23 : 41, 0.7, kit, trim)).join('');
  if (works.includes('cap')) s += o.cap < 2 ? frame(222, 80, 196, 48) : o.cap === 2 ? frame(150, 62, 340, 66) : frame(170, 40, 300, 88);
  // the ad boards along the touchline: one for each the club has
  const n = clamp(o.boards || 6, 1, 16), bw = 344/n; for (let i = 0; i < n; i++) s += r((148 + i*bw + 1).toFixed(1), 137, (bw - 2).toFixed(1), 10, [kit, '#f2efe6', '#d2433a', '#2b6cb0', '#ffcf3d', '#2f855a'][i % 6]) + r((148 + i*bw + bw*0.25).toFixed(1), 140.5, (bw*0.5).toFixed(1), 3, i % 6 === 1 || i % 6 === 4 ? '#39443f' : '#ffffffb0');
  // the pitch
  const P = y => { const k = (y - 150)/114; return [148 - 118*k, 492 + 118*k]; }, band = (a, b, f) => { const [l, m] = P(a), [q, t] = P(b); return p(`M${l.toFixed(1)} ${a}H${m.toFixed(1)}L${t.toFixed(1)} ${b}H${q.toFixed(1)}z`, f); };
  s += band(150, 264, o.pitch === 1 ? '#7f9a55' : o.pitch === 2 ? '#669a4c' : '#4f9a45');
  if (o.pitch <= 2) for (const [x, y, w, h] of [[250, 176, 46, 8], [318, 212, 74, 13], [404, 246, 40, 8], [372, 170, 34, 6], [190, 226, 40, 9], [452, 218, 46, 10], [268, 247, 52, 9]].slice(0, o.pitch === 1 ? 7 : 3).map(q => (o.pitch === 1 ? q : [q[0], q[1], q[2]*0.62, q[3]*0.62]))) s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#8a7448"/><ellipse cx="${x + 5}" cy="${y + 1}" rx="${w*0.5}" ry="${h*0.5}" fill="#6f5b37"/>`;
  if (o.pitch >= 4) for (let i = 0; i < 12; i += 2) { const x = (y, k) => { const [l, m] = P(y); return (l + (m - l)*k/12).toFixed(1); }; s += p(`M${x(150, i)} 150H${x(150, i + 1)}L${x(264, i + 1)} 264H${x(264, i)}z`, '#62b155'); }
  if (o.pitch === 5) { for (const [a, b] of [[150, 160], [171, 184], [199, 216], [236, 264]]) s += band(a, b, '#ffffff1c'); for (const [x, y, d] of [[150, 158, 1], [490, 158, -1], [52, 250, 1], [588, 250, -1]]) s += r(x - 1.5, y - 5, 3, 6, '#59656a') + [0, 1, 2].map(i => line(`M${x} ${y - 5}q${d*(8 + i*7)} ${-12 - i*3} ${d*(18 + i*13)} ${-1 + i*2}`, '#e4f4fb', 1.1)).join(''); }
  const chalk = o.pitch === 1 ? '#e9e6d6a0' : '#ffffff', row = k => `M${(148 + 344*k).toFixed(1)} 150L${(30 + 580*k).toFixed(1)} 264`; s += line('M148 150H492L610 264H30z', chalk, 2) + line(row(0.5), chalk, 1.8) + line(row(0.12) + row(0.88), chalk, 1.6) + `<g stroke-dasharray="6 6">${line(row(0.32) + row(0.68), chalk, 1.4)}</g>`;
  const post = (x, y, k) => line(`M${x - 9*k} ${y}v${-52*k}M${x + 9*k} ${y}v${-52*k}M${x - 9*k} ${y - 19*k}h${18*k}`, '#ffffff', 2.4) + r(x - 9*k - 2.5, y - 11*k, 5, 11*k, kit, ' rx="1.5"') + r(x + 9*k - 2.5, y - 11*k, 5, 11*k, kit, ' rx="1.5"');
  if (works.includes('pitch')) s += r(296, 196, 34, 13, '#ffcf3d', ' rx="2"') + r(322, 186, 13, 14, '#ffcf3d', ' rx="1.5"') + r(324.5, 188.5, 7, 6, '#9fc6d8') + '<circle cx="302" cy="211" r="6" fill="#2b312f"/><circle cx="326" cy="211" r="6" fill="#2b312f"/>' + r(270, 206, 22, 8, '#59656a', ' rx="4"') + line('M292 208h6', '#59656a', 2.4);   // the roller
  // training, on the left
  if (o.train === 1) s += r(34, 160, 56, 30, '#8b6a45') + p('M28 160l34 -17l34 17z', '#5e4630') + r(54, 170, 15, 20, '#46341f') + [104, 118, 132].map(x => p(`M${x} 194l4 -9l4 9z`, '#ef7d32')).join('');
  else if (o.train === 2) s += r(20, 156, 84, 35, '#a4784c') + p('M14 156l12 -14h72l12 14z', '#5e4630') + [30, 50].map(x => r(x, 164, 13, 10, '#7fb2c4')).join('') + r(76, 166, 16, 25, '#46341f') + [116, 128, 140].map((x, i) => r(x, 178, 8, 17, i % 2 ? trim : kit, ' rx="3"')).join('');   // tackle bags
  else if (o.train === 3) s += r(14, 146, 100, 46, '#d8dcd6') + p('M10 146q54 -26 108 0z', kit) + [22, 44, 66].map(x => r(x, 158, 17, 13, '#7fb2c4')).join('') + r(90, 164, 16, 28, '#39443f') + r(14, 186, 76, 6, '#aab3ac') + [124, 136].map(x => p(`M${x} 196l4 -9l4 9z`, '#ef7d32')).join('');
  else s += r(8, 132, 112, 60, '#e7ebe6') + r(8, 126, 112, 8, kit) + r(8, 123, 112, 3, trim) + [14, 34, 54, 74].map(x => r(x, 140, 17, 14, '#7fb2c4') + r(x, 160, 17, 14, '#7fb2c4')).join('') + r(96, 158, 18, 34, '#39443f') + r(8, 182, 88, 10, '#aab3ac')  + (o.train === 5 ? p('M122 186h32l16 18h-54z', '#62b155') + line('M122 186h32l16 18h-54z', '#ffffff', 1.2) + light(148, 146, 188) : [128, 140].map(x => p(`M${x} 197l4 -9l4 9z`, '#ef7d32')).join(''));
  s += post(129, 205, 1.05) + post(511, 205, 1.05);
  if (works.includes('train')) s += frame(o.train >= 4 ? 6 : 12, o.train >= 4 ? 122 : 134, o.train >= 4 ? 116 : 104, o.train >= 4 ? 70 : 58);
  // medical, on the right
  const cross = (x, y, q) => r(x - q, y - q*3, q*2, q*6, '#2f9e6a') + r(x - q*3, y - q, q*6, q*2, '#2f9e6a');   // green, the usual sign for first aid
  if (o.med === 1) s += p('M548 190l28 -36l28 36z', '#f2efe6') + p('M570 190l6 -20l6 20z', '#39443f') + cross(588, 181, 1.5);
  else if (o.med === 2) s += r(552, 160, 52, 30, '#e3ddcb') + p('M546 160l8 -10h48l8 10z', '#5f7d6c') + r(560, 167, 12, 10, '#7fb2c4') + r(586, 168, 12, 22, '#39443f') + cross(579, 172, 1.6);
  else if (o.med === 3) s += r(538, 154, 76, 36, '#f2efe6') + r(532, 148, 88, 7, '#8d9a96') + r(546, 162, 18, 13, '#7fb2c4') + r(592, 164, 14, 26, '#39443f') + cross(578, 170, 2.2);
  else s += r(524, 134, 106, 58, '#f2f4f0') + r(524, 128, 106, 7, '#2f9e6a') + [530, 600].map(x => r(x, 142, 22, 12, '#7fb2c4') + r(x, 160, 22, 12, '#7fb2c4')).join('') + r(566, 164, 22, 28, '#39443f') + r(560, 160, 34, 4, '#8d9a96') + cross(577, 149, 3) + (o.med === 5 ? r(500, 150, 26, 42, '#dfe6e1') + r(500, 145, 26, 6, '#2f9e6a') + r(505, 157, 15, 10, '#7fb2c4') + r(586, 188, 34, 14, '#ffffff', ' rx="2"') + p('M620 191h9l6 6v5h-15z', '#ffffff') + r(622, 192.5, 7, 4.5, '#7fb2c4') + r(586, 196, 49, 2.4, '#2f9e6a') + cross(601, 193, 1) + '<circle cx="596" cy="203" r="3.6" fill="#2b312f"/><circle cx="625" cy="203" r="3.6" fill="#2b312f"/>' + r(612, 185.5, 5, 3, '#2b6cb0') : '');
  if (works.includes('med')) s += frame(o.med === 5 ? 498 : o.med === 4 ? 522 : 532, o.med >= 4 ? 126 : 142, o.med === 5 ? 134 : o.med === 4 ? 110 : 88, o.med >= 4 ? 66 : 48);
  return `<svg class="wk-art" viewBox="${CLUB_ART_VIEW[view] || CLUB_ART_VIEW.all}" preserveAspectRatio="${view === 'all' ? 'xMidYMax meet' : view === 'train' || view === 'med' ? 'xMidYMax slice' : 'xMidYMid slice'}" aria-hidden="true" focusable="false"${photo ? photoTag('ground/' + view, clubGroundCell(o, view), { kit, trim }) : ''}>${s}</svg>`;   // the whole never loses its sides: the sky goes on above it (.wk-pic)
}
/* The trophy cabinet: two shelves of a lit case, a gold cup for each title, the latest first, an empty place for each still to win. at: the most
   it holds; the seasons under them. Its words are beside it. */
function clubCabinetArt(years, at = 8) {
  const show = years.slice(-at).reverse(), per = at/2, cup = (x, y) => `<path d="M${x - 9} ${y - 27}h18c0 11 -3 16 -7 17v4h4v5h-12v-5h4v-4c-4 -1 -7 -6 -7 -17z" fill="#ffcf3d"/><path d="M${x - 9} ${y - 24}c-7 0 -6 9 2 10M${x + 9} ${y - 24}c7 0 6 9 -2 10" fill="none" stroke="#ffcf3d" stroke-width="2"/><path d="M${x - 5} ${y - 25}c0 6 1 9 3 11" fill="none" stroke="#fff3c4" stroke-width="1.6" stroke-linecap="round"/>`;
  let s = '<rect width="240" height="118" rx="5" fill="#5e4630"/><rect x="6" y="6" width="228" height="106" rx="2" fill="#241b12"/><path d="M6 6h228l-26 14H32z" fill="#ffe9a326"/>';
  for (let j = 0; j < 2; j++) { const y = 48 + j*52; s += `<rect x="6" y="${y}" width="228" height="9" fill="#8b6a45"/>`; for (let i = 0; i < per; i++) { const k = j*per + i, x = 6 + 228*(i + 0.5)/per; s += k < show.length ? cup(x, y - 1) + `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="8" font-weight="800" fill="#241b12">${show[k]}</text>` : `<path d="M${x - 7} ${y}h14" stroke="#4d3b2a" stroke-width="3" stroke-linecap="round"/>`; } }
  return `<svg class="wk-cab" viewBox="0 0 240 118" aria-hidden="true" focusable="false">${s}<path d="M120 6v106" stroke="#8b6a45" stroke-width="3"/></svg>`;
}
