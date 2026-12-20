/* =========================================================
   Name Your Squad and the name check (1.11, the owner, 2026-12-11).
   - A made team (Create Team, Full Game) can give each of its seven shirts a surname and an optional nickname: names:[7 slots], each
     null or { s, k }, saved on the team only once one is set (cleanTeam), so a team without names saves as it always did. In a match a
     named man is named on his moment's banner (Try, then his name; the nickname wins) and on his plate. Names never leave the device:
     no request, no import, no export, nothing in a championship's copy of the team (champSide).
   - nameOk is a light check on what is typed: a team's name and short name, a squad's names, the career first name and the duel names.
     It is run only where a name is typed, never on a save as it loads, so an old save and an imported club are as they were.
     The list is short (strong swearing, sexual slang that is not also a common name, slurs, hate words), kept ROT13 so none of it is
     plain in the source or in game.js. A stem is matched from the start of a word with a short ending (so Hancock, Scunthorpe and
     Yamashita are fine); a word in EXACT only as itself or its plural (so Dick (never listed), Cockburn and Cumming are fine). Each letter may be
     repeated, and digits and symbols typed for letters are read as those letters, so a disguise is caught.
   ========================================================= */
const SQUAD_SIZE = 7, SQUAD_SURNAME = 12, SQUAD_NICK = 10;
const SQUAD_ROLES = [K_('Forward'), K_('Forward'), K_('Forward'), K_('Scrum-Half'), K_('Fly-Half'), K_('Centre##position'), K_('Wing##position')];   // shirts 1 to 7 (traits.js)
const NAME_SAY = K_("Let's try a different name.");
/* A name as kept: letters in any script, an apostrophe, a hyphen and single spaces, max characters at most (careerName's rule). */
function nameText(v, max) { return Array.from(String(v == null ? '' : v).normalize('NFC').replace(/[^\p{L}' -]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, max).join('').trim(); }

/* ---------- the check ---------- */
const NAME_ROT = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97));
const NAME_LIST = {
  stem:'shpx shx spx fuvg phag jnax gjng ovgpu onfgneq obyybpx cvff fyhg juber qvyqb avttre avttn cnxv puvax ergneq fcnfgvp fcnm snttbg sntbg anmv encr encvfg cbea gbffre wvmm',
  exact:'nefr nefrubyr nff nffubyr nffjvcr oryyraq ohyyfuvg pbpx pbpxfhpxre qvpxurnq xabournq xaboraq zbgureshpxre fuvgr gvgf gvggl obbof cravf intvan cevpx snt cbbs cbbsgre genaal ubzb pbba tbbx fcvp xvxr jbt enturnq gbjryurnq cvxrl tlccb abapr uvgyre xxx wvunqv pyhatr zvatr ohzubyr phz funt',
  code:'shx shp spx sxa pag xag xxx snt avt ate gjg jax nff qvx pbx phz gvg wvm fug cvf cff amv ecr',
};
const NAME_ALLOW = new Set(['twatt']);   // real surnames the patterns would otherwise catch (tools/names.mjs proves each is caught without it)
const NAME_ENDS = '(?:s|es|er|ers|ed|ing|in|y|ey|ie|ies|head|heads|face|hole|holes|bag|wit|wad|stick)';
const NAME_LEET = { '0':'o', '1':'i', '3':'e', '4':'a', '5':'s', '7':'t', '@':'a', '$':'s', '!':'i', '|':'i' };
const nameRun = w => [...w].map(c => c + '+').join('');   // each letter repeated: fuuuck is caught, and Bobby is not booby
let nameRules = null;
function nameRulesOf() {
  if (nameRules) return nameRules;
  const words = k => NAME_LIST[k].split(' ').map(NAME_ROT);
  nameRules = {
    stem:words('stem').map(w => new RegExp('^' + nameRun(w) + NAME_ENDS + '?$')),
    exact:words('exact').map(w => new RegExp('^' + nameRun(w) + '(?:s|es)?$')),
    code:new Set(words('code')),
  };
  return nameRules;
}
/* The words of what was typed, as the check reads them: accents off, lower case, digits and symbols read as letters, split on anything
   else. Three or more single letters in a row (f.u.c.k, s h i t) are read as one word too. */
function nameWords(raw) {
  const base = String(raw == null ? '' : raw).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase(), out = [];
  // read twice: every symbol as a letter (Sh!t), and symbols as gaps with digits still letters (a word then a ! or two)
  for (const s of [base.replace(/[0-9@$!|]/g, c => NAME_LEET[c]), base.replace(/[0-9]/g, c => NAME_LEET[c] || c)]) {
    const words = s.split(/[^a-z]+/).filter(Boolean);
    out.push(...words);
    for (let i = 0; i < words.length;) {
      let j = i; while (j < words.length && words[j].length === 1) j++;
      if (j - i >= 3) out.push(words.slice(i, j).join(''));
      i = j > i ? j : i + 1;
    }
  }
  return [...new Set(out)];
}
const nameBad = w => !NAME_ALLOW.has(w) && (nameRulesOf().stem.some(r => r.test(w)) || nameRulesOf().exact.some(r => r.test(w)));
/* true when what was typed may be kept. kind 'code': a three-letter short name, which is also held against the short list. */
function nameOk(raw, kind) {
  if (nameWords(raw).some(nameBad)) return false;
  if (kind === 'code') { const c = String(raw == null ? '' : raw).toLowerCase().replace(/[^a-z]/g, ''); if (nameRulesOf().code.has(c)) return false; }
  return true;
}

/* ---------- the squad ---------- */
/* One shirt as kept: { s } and/or { k }, each cleaned, or null. Run as a save loads, so it cleans but never checks the words. */
function squadEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const s = nameText(e.s, SQUAD_SURNAME), k = nameText(e.k, SQUAD_NICK);
  return s || k ? Object.assign(s ? { s } : {}, k ? { k } : {}) : null;
}
/* A team's names: seven slots, or null when none is set (so no field is saved). */
function squadClean(v) {
  if (!Array.isArray(v)) return null;
  const out = Array.from({ length:SQUAD_SIZE }, (_, i) => squadEntry(v[i]));
  return out.some(Boolean) ? out : null;
}
const squadCount = names => (Array.isArray(names) ? names.filter(Boolean).length : 0);
/* The name a man goes by this match: his nickname, else his surname, or '' for nobody. Only a made team's men, only where the Full Game
   is unlocked (names are kept, not shown, after a refund), never the career's own player, never AI v AI, the demo, a drill or a tool's
   headless match. Read live from custom by the team's key, which every copy a match plays keeps. */
function squadName(p) {
  if (!p || typeof M === 'undefined' || !M || M.demo || M.auto || M.headless || (typeof practice !== 'undefined' && practice)) return '';
  if (M.career && p === M.careerP) return '';
  if (M.hc) return p.team === 0 && typeof hcManName === 'function' ? hcManName(p.n) : '';   // a Head Coach Test: your seven by the names they go by (src/coach.js), on any tier; the other side has none
  if (typeof storeHas === 'function' && !storeHas('create')) return '';
  const side = M.nat && M.nat[p.team], key = side && side.key;
  if (!key || !Number.isInteger(p.n) || p.n < 1 || p.n > SQUAD_SIZE) return '';
  const team = custom.find(t => t.key === key), e = team && Array.isArray(team.names) ? team.names[p.n - 1] : null;
  return e ? e.k || e.s || '' : '';
}
let nameKick = null;   // the last man to kick from open play, for a drop goal's name (set where the kick leaves the boot, reset in newMatch)
