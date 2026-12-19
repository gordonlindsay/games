# App Store page in French, Spanish, Italian and Japanese

Drafts for the App Store listing to go with the version that adds the game's languages. Nothing here is uploaded: the live page stays en-GB until the owner says otherwise.

- **How they were made:** one writer per language from the live English page (`APP_STORE.md`) and the game's own words (`src/lang-*.js`), then a separate reviewer who checked every field against the English, measured every limit by script and corrected the file. Each language's notes say what the reviewer changed and what a native speaker should confirm.
- **Before upload:** a rugby-playing native speaker reads each one. The App Store locales would be French (France), Spanish (Spain) and Spanish (Mexico) with the same text, Italian and Japanese.
- **Limits:** name and subtitle 30 characters, promotional text 170, keywords 100 bytes, description 4,000, purchase name 30, purchase description 45.
- **Pages that stay English:** the privacy and support pages, unless the owner asks for them in other languages.


## French (France), fr

Tutoiement throughout, as the game speaks to the player; the parents section is impersonal. Spaces before : ; ! and inside « » are no-break spaces (U+00A0), as in the game.

### Name

```text
Tryline Rugby Sevens
```

Length: 20 characters

### Subtitle

```text
Joue et vibre pour ton club
```

Length: 27 characters

### Promotional text

```text
Joue avec ton club. Supporte ton club. Pour l’amour du rugby. Gratuit : Match rapide, tous les Mini-jeux et le niveau Minis. Débloque Championnat et Carrière.
```

Length: 158 characters

### Keywords

```text
plaquage,essai,carrière,arcade,minis,7,mêlée,touche,entraînement,championnat,hors ligne,tir,ruck
```

Length: 100 bytes (UTF-8)

### Description

```text
Tryline Rugby Sevens, c’est le rugby à sept sur ton téléphone. Sept contre sept sur un terrain entier, vu du dessus, avec un stick et trois boutons : Passer, Taper et Sprint. Plaquages, rucks, mêlées, touches et tirs au but : tout y est. Les grands moments passent en gros plan avec une consigne claire, pour qu’un nouveau joueur sache sur quoi appuyer, et quand.

Gratuit
- Match rapide contre l’ordinateur, en Minis, Juniors ou Adultes, avec ton club, les autres clubs de son championnat et les sélections nationales
- Mini-jeux : dix petits jeux, de « Chasse aux tags » et « Œuf sauteur » à « Plaquage » et « Jeu au pied », chacun noté sur trois étoiles
- Comment jouer, avec une aide aux commandes que tu peux masquer

Jeu complet (déblocage unique, sans abonnement)
- Carrière : un joueur, dans le club de ton choix, saison après saison, avec mercato, sélections et entraînement entre les matchs
- Championnat : ton équipe et cinq autres sur cinq journées, avec classement et points de bonus
- International : joue avec ton pays contre les autres nations, dans un championnat à six, une coupe du monde et une tournée
- Créer une équipe : jusqu’à quatre équipes à toi, avec maillot, nom court, qualités et noms des joueurs à ton choix
- Niveaux de difficulté Pro et International
- Toutes les équipes : tous les clubs du jeu en Match rapide, dans les deux camps

Les équipes
Douze sélections nationales, des équipes de ville issues des championnats d’Angleterre, de France, d’Irlande, d’Écosse, du pays de Galles, d’Italie, d’Afrique du Sud, d’Australie, de Nouvelle-Zélande et du Japon, les clubs écossais et des clubs locaux, chez les hommes, les femmes ou les minis. Les équipes pro portent le nom de leur ville, les clubs celui de leur commune, et toutes les notes sont propres au jeu.

Moments arcade
En feu ! Enchaîne trois belles actions et ton équipe s’illumine pendant quelques secondes. Un plaquage dominant, c’est un Tampon ! Un Match rapide à égalité se décide à l’Essai en or : prolongation, la première équipe qui marque gagne.

Pour les parents
- Ni publicité, ni suivi, ni compte, ni chat
- Le profil de joueur, les équipes, les noms des joueurs et la carrière restent sur l’appareil
- Une vérification par un adulte avant tout achat ou tout lien vers l’extérieur du jeu
- Le niveau Minis s’adapte au fil des parties
- Fonctionne hors ligne ; seul l’achat d’un déblocage demande une connexion
```

Length: 2412 characters

### Full Game purchase name

```text
Jeu complet
```

Length: 11 characters

### Full Game purchase description

```text
Modes Carrière, Championnat et International
```

Length: 44 characters

### Unsure of
- Subtitle « Joue et vibre pour ton club » (reviewer’s change): the draft « Joue et supporte ton club » had both verbs share one object, and in French sport talk « jouer ton club » means playing against it. « Jouer pour » is playing for your club, and « vibrer pour » is how a fan says they back it. The promo keeps « Joue avec ton club. Supporte ton club. »
- Promo « Pour l’amour du rugby »: « du jeu » would read as the app, so rugby stands in for « the game ».
- Promo and description put « Mini-jeux » and « Minis » near each other (the glossary warns of the mix-up); both are the game's own names, so they stay.
- The Kick button is « Taper » in the game, while the glossary lists « Botter ». The page follows the game.
- The Kicking Skill Game shows as « Jeu au pied » in the game (same key as the ability). The page follows the game.
- Keywords: « sport » and « junior » were dropped from the English list to fit 100 bytes, and kicking is « tir ». « 7 » is there for « rugby à 7 » searches.
- « Moments arcade » as the section heading, and « déblocage en une seule fois » for « a one-off unlock »: please confirm they read naturally.
- Career « un joueur »: generic masculine, as the game's « Mon joueur ».

### Game terms the game might change
- « Taper » (Kick button) against the glossary's « Botter »: one should win, in the game and the glossary alike.
- « Jeu au pied » is both the Kicking ability and the Kicking Skill Game; the glossary gives « Tirs au but » for the drill (it is five kicks at goal), which would read more clearly in the Skill Games list.


## Spanish (es)

Neutral Spanish for Spain and Argentina. The page follows the game: infinitives and impersonal forms, never a tú, vos or usted verb. Every mode, level and button name is the one in src/lang-es.js.

### Name

```text
Tryline Rugby Sevens
```

Length: 20 characters of 30.

### Subtitle

```text
Jugar con tu club y apoyarlo
```

Length: 28 characters of 30.

### Promotional text

```text
Jugar con tu club. Apoyar a tu club. Por amor al juego. Gratis: Partido rápido, todas las Destrezas y el nivel Infantil. Para desbloquear: Campeonato y Carrera.
```

Length: 160 characters of 170.

### Keywords

```text
tackle,try,carrera,arcade,deporte,infantil,juvenil,7,scrum,lineout,entrenar,liga,offline,patada,ruck
```

Length: 100 bytes (UTF-8) of 100.

### Description

```text
Tryline Rugby Sevens es rugby seven en tu teléfono. Siete contra siete en una cancha completa, vista desde arriba, con un stick y tres botones: Pasar, Patear y Sprint. Hay tackles, rucks, scrums, lineouts y patadas a los palos. Los grandes momentos pasan a un primer plano con una indicación clara, para que quien juega por primera vez sepa qué tocar y cuándo.

Gratis
- Partido rápido contra la máquina, en nivel Infantil, Juvenil o Adulto, con tu club, los demás clubes de su liga y las selecciones nacionales
- Destrezas: diez juegos cortos, de Caza de tags y Huevo saltarín a Tackle y Patadas, cada uno con hasta tres estrellas
- Cómo jugar, con pistas de controles que se pueden ocultar

Juego completo (un único desbloqueo, sin suscripción)
- Carrera: un jugador en cualquier club, temporada a temporada, con el mercado, las convocatorias y el entrenamiento entre partidos
- Campeonato: tu equipo y otros cinco en cinco rondas, con tabla de posiciones y puntos bonus
- Internacional: jugar con tu país contra las demás selecciones, en un campeonato de seis, un mundial y una gira
- Crear equipo: hasta cuatro equipos propios, con tu camiseta, nombre corto, habilidades y los nombres de tus jugadores
- Niveles de dificultad Profesional e Internacional
- Todos los equipos: todos los clubes del juego en Partido rápido, tanto para tu equipo como para el rival

Los equipos
Doce selecciones nacionales, equipos de ciudad de las ligas de Inglaterra, Francia, Irlanda, Escocia, Gales e Italia, Sudáfrica, Australia, Nueva Zelanda y Japón, los clubes de Escocia y clubes locales, en categoría masculina, femenina o infantil. Los equipos profesionales llevan el nombre de su ciudad, los clubes el de su localidad, y todas las valoraciones son propias del juego.

Momentos arcade
En llamas: tres buenas jugadas seguidas y tu equipo se enciende durante unos segundos. Un tackle dominante es un Tacklazo. Un Partido rápido empatado se decide con un Try de oro: tiempo extra con muerte súbita.

Para las familias
- Sin anuncios, sin seguimiento, sin cuentas y sin chat
- Tu perfil de jugador, tus equipos, los nombres de tus jugadores y tu carrera quedan en tu dispositivo
- Un adulto confirma antes de cualquier compra o enlace fuera del juego
- El nivel Infantil se adapta durante el juego
- Funciona sin conexión; solo hace falta conexión para comprar un desbloqueo
```

Length: 2364 characters of 4000.

### Full Game purchase name

```text
Juego completo
```

Length: 14 characters of 30.

### Full Game purchase description

```text
Modos Carrera, Campeonato e Internacional
```

Length: 41 characters of 45.

### Unsure of
- Subtitle: "Jugar con tu club y apoyarlo" keeps the game's "Jugar con" and avoids tú or vos. A warmer fan line such as "Tu club, en la cancha y en la tribuna" runs past 30 characters.
- Big Hit is "Tacklazo" in the game, while the glossary says "Tackle duro". The page follows the game.
- Career: "con el mercado" uses the game's own label (Transfers and Transfer Window are both "Mercado"). "Mercado de pases" (Argentina) and "de fichajes" (Spain) each read as local, and "pase" is also the pass button.
- "rugby seven" in the first line: Argentina says seven, Spain often says rugby a 7. Both understand "rugby seven".
- "contra la máquina" for "against the computer", because computadora (Argentina) and ordenador (Spain) each read as local.
- "en categoría masculina, femenina o infantil" turns the game's labels (Masculino, Femenino, Infantil) into agreeing adjectives so the sentence reads naturally.
- Promotional text: "Para desbloquear: Campeonato y Carrera." stands in for the English imperative "Unlock Championship and Career", to avoid a tú or vos verb.
- Keywords: "7" stands in for the English "7s" (Spain searches "rugby 7"; rugby is already in the name), "entrenar" for training and "patada" for kicking, to fit 100 bytes. No Spain-only synonyms (ensayo, melé, placaje) were added: the glossary keeps them out and the English set has none.
- "Para las familias" for "For Parents" matches the game's "Familias" for Grown-Ups.

### Game terms the game might change
- Big Hit: the game says "Tacklazo", the glossary "Tackle duro". Tacklazo is lively and clear in both countries; the glossary or the game should change so the two agree.
- Ball Back: the game says "Pelota atrás", the glossary "Presentar la pelota". Not on this page, but the two should agree.
- Pace: the game says "Rapidez", the glossary "Velocidad". Not on this page.

### Reviewer notes (second pass)
Checked line by line against en-live.txt, the game's lines in src/lang-es.js and the glossary. Lengths re-measured by script after the edits. Changes:
- Promotional text: "Desbloqueables:" became "Para desbloquear:". As a noun, desbloqueables reads as unlockable extras (skins, items), not modes behind a purchase; "Para desbloquear" pairs plainly with "Gratis:".
- Description, Full Game heading: "un desbloqueo único" became "un único desbloqueo". After the noun, único can read as "unique"; before it, it means "one, single", which is what "one-off" says.
- Description, Career: "con mercado, convocatorias y entrenamiento" became "con el mercado, las convocatorias y el entrenamiento". "Con mercado" without the article does not read as Spanish; "el mercado" is how the sports press in both countries names the transfer market, and the game's label "Mercado" is kept.
- Description, Arcade Moments: "se define con un Try de oro" became "se decide con". Definir a match is Argentine usage; in Spain definir is what a striker does in front of goal. Decidir is neutral.
- Keywords: "infantil" stays, because it is the game's name for the Minis level and mirrors the English "minis". Out of context, though, it also reads as "children's" in a search. Apple reserves "for kids" wording for the Kids category, so the owner should confirm this keyword or swap it.



## Italian (it)

### Name

```text
Tryline Rugby Sevens
```

Length: 20 characters (limit 30)

### Subtitle

```text
Gioca e tifa per il tuo club
```

Length: 28 characters (limit 30)

### Promotional text

```text
Gioca con il tuo club. Tifa per il tuo club. Per amore del gioco. Gratis: Partita veloce, tutti i Minigiochi e il livello Mini. Sblocca Campionato e Carriera.
```

Length: 158 characters (limit 170)

### Keywords

```text
placcaggio,meta,carriera,arcade,mini,junior,mischia,touche,allenamento,campionato,offline,calci,ruck
```

Length: 100 bytes (limit 100 bytes)

### Description

```text
Tryline Rugby Sevens è il rugby a 7 sul tuo telefono. Sette contro sette su un campo intero, visto dall’alto, con una levetta e tre tasti: Passa, Calcia e Sprint. Ci sono placcaggi, ruck, mischie, touche e calci ai pali. Nei momenti chiave la visuale passa a un primo piano, con un segnale chiaro, così chi inizia sa cosa premere e quando.

Gratis
- Partita veloce contro il computer, a livello Mini, Junior o Adulti, con il tuo club, gli altri club del suo campionato e le nazionali
- Minigiochi: dieci giochi brevi, da Caccia al tag e Uovo matto a Placcaggio e Calci, ognuno con un punteggio fino a tre stelle
- Come si gioca, con aiuti sui comandi che puoi disattivare

Gioco completo (sblocco una tantum, nessun abbonamento)
- Carriera: un giocatore in qualsiasi club, stagione dopo stagione, con mercato, convocazioni in nazionale e allenamenti tra una partita e l’altra
- Campionato: la tua squadra e altre cinque in cinque turni, con classifica e punti bonus
- Internazionale: gioca con il tuo Paese contro le altre nazioni, in un torneo a sei, una coppa del mondo e un tour
- Crea squadra: fino a quattro squadre tutte tue, con divisa, sigla, abilità e i nomi dei tuoi giocatori
- Livelli di difficoltà Professionisti e Internazionale
- Tutte le squadre: ogni club del gioco in Partita veloce, da entrambe le parti

Le squadre
Dodici nazionali, squadre cittadine dai campionati di Inghilterra, Francia, Irlanda, Scozia, Galles e Italia, Sudafrica, Australia, Nuova Zelanda e Giappone, le squadre di club scozzesi e i club locali, in versione maschile, femminile o Mini. Le squadre professionistiche portano il nome della loro città, i club quello della loro località, e ogni valore è stabilito dal gioco.

Momenti arcade
In fiamme! Metti in fila tre belle giocate e la tua squadra si accende per qualche secondo. Un placcaggio dominante? Che botta! Una Partita veloce finita in parità va alla Meta d’oro: supplementari a oltranza, vince chi segna per primo.

Per i genitori
- Niente pubblicità, niente tracciamento, niente account e niente chat
- Profilo del giocatore, squadre, nomi dei giocatori e carriera restano sul tuo dispositivo
- La verifica di un adulto prima di qualsiasi acquisto o link che porta fuori dal gioco
- Il livello Mini si adatta mentre giochi
- Si gioca offline: serve una connessione solo per acquistare uno sblocco
```

Length: 2348 characters (limit 4000)

### Full Game purchase name

```text
Gioco completo
```

Length: 14 characters (limit 30)

### Full Game purchase description

```text
Modalità Carriera, Campionato, Internazionale
```

Length: 45 characters (limit 45)

### Reviewer changes
- Description, first paragraph: "l’azione passa al primo piano" became "la visuale passa a un primo piano". With the definite article, "passa al primo piano" can also read as "goes up to the first floor"; "la visuale" is the game’s own word for the camera.
- Description, Arcade Moments: the Big Hit sentence (see below).

### Unsure of
- Big Hit: the game shows "Che botta!". The draft had "Un placcaggio dominante diventa un Che botta!", which reads oddly with a banner name inside the sentence; the reviewer changed it to "Un placcaggio dominante? Che botta!", which keeps the on-screen words. A native speaker should confirm.
- "In fiamme!" opens the Arcade Moments paragraph as its own exclamation, in place of the English "On Fire:" label, so the on-screen word keeps its "!".
- "League" is "campionato" in the game too, so "gli altri club del suo campionato" and "dai campionati di..." sit next to the mode name Campionato. Lower case keeps them apart; confirm it reads clearly.
- "da entrambe le parti" for "on both sides" (your side or the opponent in Quick Match).
- Keywords: "sport" and "7s" were dropped to fit 100 bytes; the name already carries "Rugby Sevens".
- Golden Try explained as "supplementari a oltranza, vince chi segna per primo" for "sudden-death extra time".
- "championship of six" and "world cup" kept generic and lower case: "un torneo a sei", "una coppa del mondo".

### Game terms to consider changing
- "Kicking" (Skill Game) is "Calci" in lang-it.js. The glossary gives "Calci ai pali" and warns that calcio alone reads as football. The store page uses "Calci" to match the screen.
- "League" and "Championship" are both "Campionato" in lang-it.js, so a league name and the game mode read the same.


## Japanese (ja)

### Name

```text
Tryline Rugby Sevens
```

Length: 20 characters (limit 30)

### Subtitle

```text
自分のクラブでプレーして応援しよう
```

Length: 17 characters (limit 30)

### Promotional text

```text
自分のクラブでプレー。自分のクラブを応援。ラグビーへの愛をこめて。無料：クイック対戦、すべてのスキルゲーム、ミニのレベル。選手権とキャリアはロック解除で遊べます。
```

Length: 81 characters (limit 170)

### Keywords

```text
ラグビー,7人制,タックル,トライ,スクラム,キャリア,スポーツ,オフライン
```

Length: 98 bytes (limit 100)

### Description

```text
Tryline Rugby Sevensは、スマートフォンで遊ぶ7人制ラグビーです。フルサイズのグラウンドで7対7、上から見下ろす視点でプレーします。操作はスティック1本と3つのボタン（パス、キック、ダッシュ）だけです。タックル、ラック、スクラム、ラインアウト、ゴールキックもすべて入っています。大事な場面ではアップに切り替わり、わかりやすい合図が出るので、初めての人でも、どのボタンをいつ押せばいいかがわかります。

無料で遊べる内容
・クイック対戦：コンピューターと対戦します。難易度はミニ、ジュニア、大人から、チームは自分のクラブ、同じリーグのほかのクラブ、各国の代表チームから選べます。
・スキルゲーム：タグおにごっこやはずむたまごから、タックル、キックまで、短いゲームが10種類あります。どれも星3つが満点です。
・遊び方：操作のヒントつきです。ヒントはオフにもできます。

完全版（1回きりのロック解除、サブスクリプションなし）
・キャリア：好きなクラブで1人の選手になり、シーズンを重ねます。移籍、代表入り、試合の合間の練習もあります。
・選手権：自分のチームとほかの5チームで全5節を戦います。順位表とボーナスポイントがあります。
・国際大会：自分の国の代表チームでプレーして、ほかの国と戦います。6か国の選手権、ワールドカップ、遠征があります。
・チームを作る：自分のチームを4つまで作れます。ジャージ、略称、能力、選手の名前も自分で決められます。
・難易度「プロ」と「世界」で遊べます。
・全チーム：ゲームに登場するすべてのクラブを、クイック対戦で自分側にも相手側にも選べます。

チーム
代表チームは12あります。ほかに、イングランド、フランス、アイルランド、スコットランド、ウェールズ、イタリア、南アフリカ、オーストラリア、ニュージーランド、日本のリーグの都市チーム、スコットランドのクラブチーム、地元のクラブがあり、男子、女子、ミニのチームで登場します。プロのチームは都市の名前で、クラブチームは町の名前で登場します。評価はすべてこのゲーム独自のものです。

アーケードの見せ場
絶好調：いいプレーを3つ続けると、自分のチームが数秒間光ります。相手を圧倒するタックルは「ビッグタックル」になります。クイック対戦で引き分けると、サドンデス方式の延長戦「ゴールデントライ」に進みます。

保護者の方へ
・広告、トラッキング、アカウント、チャットはありません。
・プレーヤーのプロフィール、チーム、選手の名前、キャリアは、お使いの端末にだけ保存されます。
・購入の前と、ゲームの外へのリンクを開く前には、保護者の確認があります。
・ミニのレベルは、プレーに合わせて変わります。
・オフラインで遊べます。インターネット接続が必要なのは、ロック解除を購入するときだけです。
```

Length: 1194 characters (limit 4000)

### Full Game purchase name

```text
完全版
```

Length: 3 characters (limit 30)

### Full Game purchase description

```text
「キャリア」「選手権」「国際大会」の各モード
```

Length: 22 characters (limit 45)

### Unsure of

- Keywords include ラグビー and 7人制. They translate words in the name (Rugby, Sevens), but Japanese players search in katakana and kanji, and the Latin name does not match those searches. Drop them if the rule is read strictly as "no translated repeats either".
- International mode is called 国際大会, the word the game's own unlock card uses (ui-store.js). Elsewhere on screen the International team tier reads 世界, which is also the International difficulty level. The page keeps 世界 for the level only.
- Subtitle 自分のクラブでプレーして応援しよう: a native rugby fan should confirm it reads naturally. 応援するクラブでプレーしよう is a shorter alternative.
- "For the love of the game" is ラグビーへの愛をこめて. Confirm the tone.
- "Arcade Moments" heading is アーケードの見せ場. The game has no term for it.
- "Full pitch" is フルサイズのグラウンド; Japanese rugby says グラウンド more than ピッチ.
- Bonus points are ボーナスポイント (the glossary term). The game itself shows only トライボーナス and 惜敗ボーナス, no general label.

### Game terms the game might change

- "Quick Match" is クイック対戦 in the game; the glossary has クイックマッチ. The page follows the game, but glossary and game should agree.
- "International" as a team tier (data.js, Championship picker) shows 世界, the same word as the International difficulty level, while the unlock card sells the mode as 国際大会. A player looking for the mode the store sells may not connect 世界 to it. Consider 代表 (the glossary's word for the tier) or 国際大会 for the tier label.

### Reviewer changes

- Golden Try: removed 先にトライしたほうが勝つ. It was not in the English, and it is wrong: any score in extra time wins (arcade.js goldenScored, also called for drop goals and penalty goals).
- International bullet: 自分の国でプレーして read as "play in your own country"; now 自分の国の代表チームでプレーして ("play as your country").
- 星3個 to 星3つ, the usual way to count stars in a Japanese game.
- Parents bullet: 購入やゲームの外へのリンクの前には was awkward; now 購入の前と、ゲームの外へのリンクを開く前には.


