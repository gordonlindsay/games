/* ---------- each union's For Grown-Ups ----------
   The union (Settings, src/lang.js) shows its own rules on For Grown-Ups: when contact starts, the heading over the contact Skill Games and
   what to do after a knock to the head. Each line is in the union's own language and comes from that union's own published guidance (the
   sources are in docs/union-advice.json, each checked by a second reader); a union with no line here shows the England text, in its language. The game's own levels are the
   same for every union: these lines say what the union's rugby does, never what the game does. */
const UNION_ADVICE = {                                 // England's is the page's own text (index.html)
  SCO:{ starts:"Contact starts at under-9 (P4), tackling at the waist or below. Under-9s have no scrums and pass or place the ball back when tackled, so Driving goes further than they play.",
    label:"Contact Games (U9/P4 and Up)",
    knocks:"if anyone may have concussion, they stop playing straight away and see a doctor or call NHS 24 on 111 within a day. No sport for at least 24 hours, no match for at least 21 days, and a phased return in between." },
  WAL:{ starts:"Contact starts at under-9, tackling at the waist (the line of the shorts) or lower. Under-9 scrums are not pushed and there are no mauls, so Driving goes beyond under-9 play.",
    label:"Contact Games (U9 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor or call NHS 111 Wales. No rugby until seen by a doctor. Full rest for 24 hours, then a phased return; no match before day 21." },
  IRE:{ starts:"Contact starts at under-8, with tackles no higher than the waist. Under-8s have no scrums or lineouts and only one-on-one rucks, so Driving goes further than under-8s play.",
    label:"Contact Games (U8 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor (GP) as soon as possible. No sport until a phased return is done, and no match for at least 23 days if under 20, 21 if older." },
  FRA:{ starts:"Le plaquage commence en janvier chez les moins de 8 ans (M8), après une phase de toucher. Pas de mêlée, et le joueur plaqué passe ou lâche aussitôt le ballon : Poussée et la pose du ballon dans Libérer le ballon vont plus loin que le jeu des M8.",
    label:"Jeux de contact (dès les M8)",
    knocks:"au moindre doute de commotion, on arrête de jouer immédiatement et on consulte un médecin, si possible sous 3 heures. Repos strict de 48 h, sans sport ni effort intellectuel, puis reprise par paliers, contact sur avis médical. Pas de match avant le 23e jour (moins de 19 ans) ou le 21e (adultes)." },
  ITA:{ starts:"Per la FIR in Under 8 (circa 6-7 anni) si placca già, sotto il petto e sopra le ginocchia. In Under 8 e Under 10 non ci sono mischie, quindi Spinta va oltre il loro gioco.",
    label:"Giochi di contatto (da U8)",
    knocks:"chiunque possa avere una commozione cerebrale smette subito di giocare e va da un medico. Il Medico federale della FIR decide la sospensione, di norma 21 giorni, e per tornare a giocare serve il suo nulla osta." },
  ESP:{ starts:"El tackle, entre la cintura y los pies, empieza en M8 (menores de 8 años) desde enero. En M8 no hay scrums y quien recibe un tackle suelta la pelota al momento o la deja hacia atrás, así que solo Empuje va más allá de lo que se juega en M8.",
    label:"Juegos de contacto (desde M8)",
    knocks:"si alguien puede tener una conmoción cerebral, deja de jugar de inmediato y tiene que verlo un médico cuanto antes. Ningún partido durante al menos 12 días (adultos) o 24 días (menores de 19 años), con vuelta gradual y el alta médica antes de volver a jugar." },
  ARG:{ starts:"El contacto empieza en M8 (los que cumplen 8 en el año), con tackle de la cintura hacia abajo o sosteniendo tres segundos a quien lleva la pelota, que tiene que pasarla. En M8 no hay ruck, así que dejar la pelota en Pelota atrás va más allá de lo que se juega en M8.",
    label:"Juegos de contacto (desde M8)",
    knocks:"si alguien puede tener una conmoción cerebral, tiene que dejar de jugar de inmediato, sin volver ese día, y lo tiene que ver un médico. Reposo físico y mental las primeras 24 horas, nada de práctica antes de 21 días, y una vuelta gradual con el alta médica." },
  JPN:{ starts:"試合でのコンタクトは小学3年生（U10）からです。1・2年生（U8）はタグラグビーで、タックルはありません。U10のスクラムは3人で組み、押し合いません。そのため「スクラム押し」は、U10の内容より先に進んだものです。",
    label:"コンタクトゲーム（小学3年生以上）",
    knocks:"脳しんとうの疑いがあるときは、すぐにプレーをやめ、医師の診察を受けてください。中学生以下は、けがをした日から14日間スポーツをせず、試合は早くて23日後からです。その間は段階的に復帰し、フルコンタクト練習の前と試合の前に医師の許可を受けます。" },
  NZL:{ starts:"Contact starts at under-8 (Year 3), with tackles below the breastbone. Scrums start at under-11 with no pushing, so Driving goes further than under-11s play.",
    label:"Contact Games (U8 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor or call Healthline on 0800 611 116 (111 in an emergency). Rest for two days, then a phased return: no match for at least 21 days." },
  AUS:{ starts:"Contact starts at under-8, and every tackle must be below the base of the breastbone. Under-8s have no scrums or mauls, so Driving goes further than under-8s play.",
    label:"Contact Games (U8 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor within 1-2 days (healthdirect 1800 022 222; 13 HEALTH in Qld). A doctor clears the return, at least 21 days on (adults 12)." },
  RSA:{ starts:"Tackling starts at under-9, after SA Rugby's six-session Contact Programme. Under-9 scrums are uncontested, with no hit or push, so Driving goes further than under-9s play.",
    label:"Contact Games (U9 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor. Rest for 24 to 48 hours, no contact rugby for at least 14 days, no match before day 21, and a phased return a doctor clears." },
  FIJ:{ starts:"Fiji's primary schools play tag at under-9 and under-10, and full contact 15s from under-13. For tackling, Driving and Ball Back, follow your club's and union's rules.",
    label:"Contact Games (After Tag)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor (911 in an emergency). Fiji's 2025 secondary-schools trial set 21 days off training and matches, with a phased return." },
  TGA:{ starts:"Tonga Rugby offers tag as a non-contact game for beginners but has not yet published its age grades. For tackling, Driving and Ball Back, follow your club's and union's rules.",
    label:"Contact Games (Club Rules)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor (933 in an emergency). Tonga Rugby points to World Rugby: no match for at least 21 days, with a phased return." },
  SAM:{ starts:"Samoa's union offers QuickRip, with rips instead of tackles, but names no age for it or for tackling. For tackling, Driving and Ball Back, follow your club's and union's rules.",
    label:"Contact Games (Club Rules)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor (911 in an emergency). Samoa publishes no rule of its own; World Rugby sets no match for at least 21 days, with a phased return." },
  CDN:{ starts:"Contact starts at under-11; under-7s to under-10s play flag rugby. Under-11s tackle below the waist, with no push in scrums and no mauls, so Driving goes further than they play.",
    label:"Contact Games (U11 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor before playing again (811 for a nurse in most provinces). A six-step return of at least a week, medically cleared before contact." },
  USA:{ starts:"In US youth rugby, contact comes in step by step from under-10 to under-14, and full contact is open from under-14. Formats vary by state, so ask your club when tackling starts.",
    label:"Contact Games (U10 and Up)",
    knocks:"if anyone may have a concussion, they stop playing straight away and see a doctor (911 for danger signs). Rest at least 14 days (adults 7), then a 5-day phased return once symptom-free, and a doctor's clearance." },
};
const unionSays = (key, said) => (UNION_ADVICE[unionId] || {})[key] || said;   // said: the England line, already in the page's language
function unionPage() {                                   // the union's lines into For Grown-Ups and the Skill Games' heading
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  const a = UNION_ADVICE[unionId]; if (!a) return;
  for (const [id, k] of [['gu-starts', 'starts'], ['gu-knocks', 'knocks'], ['pr-cg-l', 'label']]) { const el = document.getElementById(id); if (el && a[k]) el.textContent = a[k]; }
}
