/* =========================================================
   Head Coach's surnames (Stage 1, the owner, 2026-12-20: "Start with international only. Slightly different approach with squad management
   rather than financial transfer"). Plain data, read by src/coach-squad.js.
   - A squad's men are made up: a surname each, drawn from its nation's pools by the job's seed, never a first name, never translated (a
     surname is a name, not a phrase), and renamable under Name Your Squad's rules (src/names.js). The surname drawn is kept on the man in
     the save, so a later change to these lists never renames anyone.
   - HC_NAME_POOLS: surnames by language or region. HC_NAME_FROM: each nation's mix of pools, by weight. A nation's squad is mostly its own
     pool, with the mix its rugby really has (New Zealand's Pacific and English names beside its Maori ones, South Africa's Afrikaans,
     English and Nguni names).
   - HC_NAME_DENY: surnames of current and recent internationals (men's and women's, about 2019 to 2026), so no made-up man shares a name
     with a real player of the side he plays for, or of any other. A pool name on this list is never drawn (hcNameOk), and the gate's check
     (tools/coach-names.mjs) fails while one is listed in a pool at all. Every pool name also passes nameOk. Japanese and Pacific names
     collide most easily: a native speaker checks these lists before launch (the plan's Risks).
   - No list here names a club, a competition, a sponsor or a union: surnames only (the iPhone rules, 2026-12-16). A surname that is also
     the company behind a professional club (Kubota, Shimizu: Japan's League One) is on HC_NAME_SPONSOR, never drawn, as the deny-list.
   Append to a pool freely; never reorder one (a seed's draw would change for a new job, never for a saved one). A name found on a list
   is replaced where it stands, so no other draw moves (the review, 2026-12-20: Morse, Wessels, Nkosi, Halafihi, Fa'amausili, Holloway,
   Hohaia, Pomare and Waaka, then Dunbar, Fujita, Noguchi, Dreyer and Vaa'i; Kubota and Shimizu as sponsors).
   ========================================================= */
const HC_NAME_POOLS = {
  eng:['Ashdown', 'Pemberton', 'Whitlock', 'Hargreaves', 'Ellery', 'Fairbank', 'Thornley', 'Ridgeway', 'Calloway', 'Haddon', 'Brackley', 'Oakes',
    'Penhale', 'Rushby', 'Stannard', 'Tolley', 'Billingham', 'Dunmore', 'Fenwick', 'Gresley', 'Hollinshead', 'Iveson', 'Jessop', 'Kemble', 'Mayhew',
    'Netherwood', 'Ormerod', 'Pilbeam', 'Rendell', 'Sherwin', 'Tatham', 'Upton', 'Wakelin', 'Yardley', 'Aldridge', 'Bramall', 'Coldwell', 'Danby',
    'Eastwood', 'Fothergill', 'Garside', 'Hebden', 'Kirkby', 'Lambden', 'Midgley', 'Norbury', 'Pickersgill', 'Rowbotham', 'Tranter', 'Walmsley'],
  wal:['Bebb', 'Cadwallader', 'Dafis', 'Eynon', 'Ffoulkes', 'Gwilym', 'Gwynne', 'Haddock', 'Hopkin', 'Howells', 'Iorwerth', 'Jenkyn', 'Leyshon',
    'Llywelyn', 'Maddox', 'Meredith', 'Mabbett', 'Penry', 'Prothero', 'Probert', 'Prosser', 'Pugh', 'Rhydderch', 'Rosser', 'Tudor', 'Upjohn', 'Vaughan',
    'Gittins', 'Pritchard', 'Mostyn', 'Bowden', 'Cadogan', 'Gethin', 'Kemeys', 'Lougher', 'Nicholl', 'Parfitt', 'Rumsey', 'Treharne', 'Wigley'],
  sco:['Abernethy', 'Buchanan', 'Cairncross', 'Craigie', 'Drummond', 'Dunnett', 'Fordyce', 'Galbraith', 'Guthrie', 'Haldane', 'Inglis', 'Kinnaird',
    'Lennox', 'Lockhart', 'Macaulay', 'MacInnes', 'Mackintosh', 'Moncrieff', 'Munro', 'Ogilvie', 'Rattray', 'Sinclair', 'Strachan',
    'Tennant', 'Urquhart', 'Wardlaw', 'Balfour', 'Colquhoun', 'Farquhar', 'Gillies', 'Lumsden', 'Pringle', 'Sangster', 'Baillie', 'Dalgleish',
    'Erskine', 'Kilgour', 'Rennie'],
  iri:['Ahearne', 'Brosnan', 'Cahill', 'Costigan', 'Cullinane', 'Delaney', 'Dunphy', 'Fennessy', 'Finnegan', 'Flanagan', 'Gilhooly', 'Hanlon',
    'Hennessy', 'Keogh', 'Mangan', 'Moran', 'Mulcahy', 'Rafferty', 'Scanlon', 'Shanahan', 'Sheridan', 'Toomey', 'Twomey', 'Brannigan', 'Coughlan',
    'Durcan', 'Garvey', 'Lalor', 'Meagher', 'Phelan', 'Spillane', 'Tuohy', 'Cregan', 'Mackey', 'Dolan', 'Fogarty', 'Hegarty', 'Lenahan', 'Mulvihill',
    'Tobin'],
  fra:['Babin', 'Bascoul', 'Bellocq', 'Bergès', 'Bonnefous', 'Cazenave', 'Darrieux', 'Delpech', 'Dufourcq', 'Escudé', 'Fabre', 'Garrigues',
    'Hourcade', 'Labarthe', 'Lacombe', 'Laffargue', 'Larrouy', 'Lassalle', 'Mirande', 'Navarrot', 'Pujol', 'Sarrazin', 'Soubie', 'Taillandier',
    'Teyssier', 'Vergès', 'Bourdieu', 'Capdeville', 'Duprat', 'Estève', 'Gaillard', 'Lagarde', 'Montaut', 'Peyrot', 'Arrieu', 'Casteran', 'Lartigue',
    'Massabie', 'Poublan', 'Tarbès'],
  ita:['Benedetti', 'Castellani', 'Colombo', 'Dalla Torre', 'De Santis', 'Galli', 'Lombardi', 'Marchetti', 'Mazzoleni', 'Montanari', 'Moretti',
    'Orlandi', 'Pagani', 'Pellegrini', 'Rinaldi', 'Rossetti', 'Sartori', 'Serafini', 'Testa', 'Valenti', 'Vianello', 'Zanetti', 'Benetti', 'Caruso',
    'Cattaneo', 'Ferraris', 'Greco', 'Leone', 'Mancuso', 'Negroni', 'Piras', 'Russo', 'Tosi', 'Villa', 'Bassi', 'Brambilla', 'Cortese', 'Fumagalli',
    'Mariani', 'Spadoni'],
  arg:['Arrieta', 'Aguirre', 'Cabrera', 'Castaño', 'Echeverría', 'Ferreyra', 'Funes', 'Garay', 'Ibarra', 'Iturralde', 'Lacunza', 'Larralde',
    'Lucero', 'Olmedo', 'Otero', 'Peralta', 'Quiroga', 'Rivarola', 'Salaberry', 'Sosa', 'Urquiza', 'Villafañe', 'Zabala', 'Acuña',
    'Barrionuevo', 'Centurión', 'Domínguez', 'Figueroa', 'Godoy', 'Miranda', 'Navarro', 'Paz', 'Toledo', 'Vega', 'Bustamante',
    'Saravia'],
  jpn:['Aoki', 'Endo', 'Fujimura', 'Hasegawa', 'Hayashi', 'Ikeda', 'Imai', 'Kikuchi', 'Kondo', 'Maeda', 'Murakami', 'Nishimura', 'Nozaki',
    'Ogawa', 'Okada', 'Sakamoto', 'Shiraishi', 'Takeda', 'Ueda', 'Yamaguchi', 'Yoshida', 'Arai', 'Hirano', 'Ishikawa', 'Kurokawa', 'Miura',
    'Nakano', 'Otsuka', 'Sugawara', 'Tanabe', 'Uchida', 'Wada', 'Yokoyama', 'Hamada', 'Kawaguchi', 'Morita', 'Nomura', 'Sekiguchi'],
  nzl:['Tamihana', 'Hetaraka', 'Kereama', 'Paewai', 'Rewiti', 'Tahuri', 'Tawhiri', 'Whatuira', 'Hapimana', 'Karaka', 'Manihera', 'Potaka', 'Rapana',
    'Tipene', 'Turei', 'Horomona', 'Ruatapu', 'Pohatu', 'Takerei', 'Te Huia', 'Ashby', 'Batchelor', 'Dowling', 'Gillanders', 'Mitchinson',
    'Perrott', 'Te Kani', 'Wihongi', 'Harawira', 'Kawhia', 'Maihi', 'Ngarimu', 'Paraone', 'Ratapu', 'Tautahi', 'Whaanga', 'Arbuckle',
    'Duthie', 'Kingsbury'],
  saf:['Brink', 'Delport', 'Engelbrecht', 'Grobler', 'Heunis', 'Lategan', 'Scholtz', 'Theron', 'Uys', 'Vorster', 'Welgemoed', 'Zeelie', 'Blignaut',
    'Cilliers', 'Danhauser', 'Geldenhuys', 'Hattingh', 'Kotze', 'Lubbe', 'Meintjies', 'Rademeyer', 'Visagie', 'Wolmarans', 'Mokoena',
    'Ndlovu', 'Khumalo', 'Mthembu', 'Nzimande', 'Mahlangu', 'Ntuli', 'Mabaso', 'Gumede', 'Mngadi', 'Zungu', 'Majola', 'Shezi', 'Bezuidenhout',
    'Strydom'],
  fij:['Bainivalu', 'Cakau', 'Koroi', 'Lagilagi', 'Lutumailagi', 'Qalovaki', 'Raikadroka', 'Savu', 'Seruvatu', 'Tabua', 'Tamani',
    'Tikoisuva', 'Tuivaga', 'Vakaloloma', 'Vakarau', 'Vosailagi', 'Waqavesi', 'Yavala', 'Bulivou', 'Drauna', 'Kubuabola', 'Lesuma', 'Raikuna',
    'Taleniwesi', 'Uluibau', 'Vatubua', 'Waqaliti', 'Baleiverata', 'Delairewa', 'Kaloumaira', 'Nakaunicina', 'Rokotuiwai',
    'Seniloli', 'Tuilevuka', 'Tora', 'Qaranivalu', 'Ravulo', 'Nasilasila', 'Bogidrau', 'Senibulu'],   // the last six: Stage 6a (a job holds 32)
  tga:['Afeaki', 'Fusimalohi', 'Hufanga', 'Mahe', 'Paea', 'Pongi', 'Taione', "Tuku'aho", 'Vea', "Fe'ao", 'Mateaki', 'Kioa', 'Lavaka', 'Maka',
    'Moengangongo', 'Pahulu', 'Taufa', "Tu'akalau", 'Ulufonua', 'Vaka', 'Hingano', 'Kauvaka', 'Lolo', "Ma'ake", 'Niukapu', 'Otai', 'Palelei',
    'Sikalu', 'Vakameilalo', 'Fakaosi', 'Havea', 'Kaufana', 'Lisiate', 'Helu', 'Kupu', 'Fotu', 'Veikune', 'Tukuafu', 'Naufahu'],   // the last six: Stage 6a
  sam:['Aiono', "Fa'alogo", 'Fuimaono', 'Pouono', 'Seiuli', 'Tapusoa', 'Tupuola', 'Vaifale', 'Faleolo', 'Galuvao', 'Lemalu', 'Masoe', 'Pele',
    'Ulugia', 'Afamasaga', 'Lealaiauloto', 'Moefaauo', "Pa'u", 'Soliai', 'Tuiasosopo', 'Tuiloma', 'Laulu', 'Alapati', 'Leavai',
    'Matagi', 'Pulotu', 'Sefo', 'Taito', 'Vaega', 'Lefiti', 'Tauese', 'Tafili', 'Mauga', 'Siaosi', 'Tuitama', 'Salanoa', 'Maiava',
    'Tanuvasa', 'Fetu', 'Vaai'],   // the last ten: Stage 6a (a job holds 32: a full pool of 24 and a full Under-20s of 8)
};
/* Each nation's pools by weight: its own, then the names its rugby really has beside them. Canada and the USA (the women's twelve) draw
   from the English-speaking pools; Tonga and Samoa from their own. */
const HC_NAME_FROM = {
  ENG:[['eng', 8], ['iri', 1], ['sco', 1]], WAL:[['wal', 8], ['eng', 2]], SCO:[['sco', 8], ['eng', 1], ['iri', 1]], IRE:[['iri', 9], ['sco', 1]],
  FRA:[['fra', 9], ['fij', 1]], ITA:[['ita', 9], ['arg', 1]], ARG:[['arg', 8], ['ita', 2]], JPN:[['jpn', 8], ['tga', 1], ['nzl', 1]],
  NZL:[['nzl', 6], ['sam', 2], ['tga', 1], ['eng', 1]], RSA:[['saf', 10]], AUS:[['eng', 4], ['iri', 3], ['sco', 1], ['fij', 1], ['tga', 1]],
  FIJ:[['fij', 10]], TGA:[['tga', 10]], SAM:[['sam', 10]], CDN:[['eng', 5], ['sco', 3], ['iri', 2]], USA:[['eng', 5], ['iri', 3], ['ita', 2]],
};
/* Current and recent internationals' surnames, every nation's men and women together, as lower case with no accents (hcNameKey), a name of more than one word
   joined by _ (van_der_merwe). Kept as one string a nation, so the list reads as the squads it comes from. */
const HC_NAME_DENY = {
  ENG:'smith farrell ford itoje lawes curry underhill earl sinckler genge marler cowan-dickie george mercer ludlam chessum martin coles '
    + 'ribbans hill isiekwe willis van_poortvliet mitchell randall care spencer slade marchant tuilagi daly freeman feyi-waboso watson steward '
    + 'furbank ojomoh lawrence manu vunipola heyes stuart cole hartley haskell youngs may nowell joseph malins dombrandt dingwall '
    + 'roebuck atkinson cunningham-south pollock carpenter obano opoku-fordjour baxter blamire kildunne dow breach scarratt packer '
    + 'kabeya matthews aitchison ward bern cokayne botterman talling rowland atkin-davies clifford cleall hunt feaunati heard harrison galligan '
    + 'muir jones sanderson macdonald infante leah hipwood perry adeoye mckenna burnfield bourne thompson jaques millard wright aldcroft cornborough',
  WAL:'jones williams davies evans thomas lewis lydiate biggar halfpenny north adams tompkins faletau wainwright rees-zammit dyer morgan tipuric lake '
    + 'elias owens francis beard rowlands jenkins basham reffell botham plumtree carre assiratti hawkins grady costelow cuthbert winnett mee llewellyn '
    + 'murray dee lloyd hardy edwards bevington anscombe watkin hook priestland tshiunza sheedy kelly mann lynn hamer-webb roberts webb morse '
    + 'navidi shingler hale kift callender neumann harries rose snowsill bevan lane keight powell hughes',
  SCO:'russell hogg gray kinghorn graham van_der_merwe tuipulotu jones harris ritchie darge watson fagerson schoeman sutherland turner ashman cherry '
    + 'gilchrist skinner cummings christie crosbie price white horne dempsey steyn mcdowall redpath hutchison bradbury kebble hepburn sykes rowe '
    + 'steele bayliss fife lang mcinally brown barclay laidlaw seymour maitland hastings mcconnell rollie konkel bonar nelson orr mclachlan '
    + 'gallagher rettie thomson wassell smith wilson musgrove law sharp orr malcolm gregor costelloe mcmillan dunbar',
  IRE:'sexton murray ringrose aki henshaw lowe keenan hansen o\'mahony van_der_flier doris furlong porter sheehan kelleher herring beirne ryan baird '
    + 'henderson conan gibson-park crowley prendergast byrne healy bealham mccarthy stockdale earls kearney larmour o\'brien frawley osborne nash '
    + 'mccloskey timoney treadwell connors casey hume gavin clarkson molony kenny best toner stander heaslip zebo mcgrath ruddock o\'connell '
    + 'djougang parsons moloney fryday wafer monaghan dalton murphy hogan breen mulhall o\'dowd higgins mcnulty corrigan lane o\'connor',
  FRA:'dupont ntamack jalibert ramos penaud bielle-biarrey fickou moefana danty alldritt ollivon cros jelonch flament woki willemse atonio baille '
    + 'marchand mauvaka gros le_garrec lucu barassi gailleton boudehent meafou tuilagi attissogbe villiere thomas dumortier jaminet macalou rattez '
    + 'vakatawa chat dulin fofana serin bamba haouas taofifenua aldegheri wardi colombe jegou depoortere hocquet brennan cretin montagne guillard '
    + 'gazzotti nouchi tolofua picamoles guirado parra machenaud medard huget lopez boujard drouin menager fall joyeux sochat bourdon arbez ferer '
    + 'feleu chambon grisez banet sansus jacquet vernier escudero',
  ITA:'garbisi capuozzo brex menoncello ioane lamaro cannone negri fischetti nicotera ferrari riccioni zilocchi ruzza varney allan polledri '
    + 'zuliani page-relo mori odiase lucchesi faiva spagnolo bigi vintcent gesi marin pani trulla lynagh pettinelli favretto quaglio parisse '
    + 'bergamasco barbieri ghiraldini castrogiovanni minozzi padovani bellini canna steyn sisi bortolami zanon franco sillari rigoni d\'inca turani '
    + 'fedrighi madia ostuni_minuzzi muzzo gai vecchini stefan seye magatti halafihi',
  ARG:'montoya kremer matera isa sclavi gallo creevy cubelli bertranou sanchez carreras moroni chocobares cordero mallia boffelli imhoff moyano delguy '
    + 'petti lavanini rubiolo alemanno oviedo gonzalez grondona bruni ruiz gomez_kodela ledesma bazan_velez leguizamon lavanini tetaz chaparro '
    + 'medrano urdapilleta albornoz de_la_fuente orlando senatore figallo agulla tuculet herrera garcia botta pagadizabal',
  JPN:'himeno lemeki leitch matsushima nakamura tamura nagare saito inagaki horie sakate ishida fukui matsuda labuschagne fukuoka yamanaka kubo '
    + 'ishii dearns gunter takeuchi sakai iwamura watanabe yamamoto takahashi kimura ono koga hiroyama tupou tatafu moore lafaele nakajima '
    + 'mori kato tanaka suzuki nagata sugimoto komaki ise ito sato yamazawa fukui sasaki fujita noguchi',
  NZL:'barrett savea ioane jordan mo\'unga smith retallick whitelock cane frizell papali\'i taylor taukei\'aho lomax tu\'ungafasi laulala clarke '
    + 'proctor reece telea mckenzie perenara roigard christie ratima jacobson kirifi narawa tele\'a aumua de_groot williams tuipulotu darry lord '
    + 'parata love holland read carter mccaw crotty havili lienert-brown tuivasa-sheck fainga\'anuku sititi tavatavanawai woodman fluhler demant '
    + 'holmes tui ponsonby bremner rule ngata-aerengamate blyde natua murphy tuilagi hirini kaipo wickliffe roberts brazier hohaia waaka '
    + 'fa\'amausili vaa\'i',
  RSA:'kolisi etzebeth de_klerk pollard kolbe arendse am de_allende libbok willemse le_roux kitshoff nche malherbe marx mbonambi mostert snyman '
    + 'du_toit smith wiese vermeulen kriel moodie reinach hendrikse mapimpi fassi steyn nortje de_jager louw koch moerat van_staden williams '
    + 'feinberg-mngomezulu gans esterhuizen kleyn lombard coetzee jantjies nyakane notshe mvovo fourie joubert kruger pretorius rossouw steenkamp '
    + 'venter erasmus jacobs potgieter swanepoel du_preez habana matfield burger bekker cronje odendaal van_der_merwe dweba ntsila nel mohapi '
    + 'nyembezi sithole wessels nkosi dreyer',
  AUS:'wright kerevi ikitau koroibete jorgensen valetini skelton hooper wilson salakaia-loto leota frost arnold porecki slipper alaalatoa tupou bell '
    + 'nonggorr gordon mcdermott white lonergan donaldson lolesio o\'connor beale kellaway petaia hodge paisami swinton gleeson gamble williams '
    + 'bowen cale foketi suaalii mcreight fines-leleiwasa tizzano hunter pocock genia folau foley kuridrani haylett-petty uelese caslick '
    + 'chancellor tafuna halloran holloway fa\'amausili pomare',
  FIJ:'radradra botia nayacalevu tuisova habosi mata kuruvoli tagitagivalu ravai mawi tuqiri murimurivalu volavola muntz matavesi nakarawa kunatani '
    + 'lomani veitokani wainiqolo waqanibau nadolo goneva masirewa naqelevuki vakatawa yato kalounivale mocenacagi ratu tuwai turaga dolokoto '
    + 'kuruvoli derenalagi tamanivalu doge drasavuli',
  TGA:'piutau fifita fonua pulu halaholo moala lolohea kata taumoepeau fa\'anunu takulua havili tu\'ipulotu ma\'afu halaleva talitui kautai tupou '
    + 'faleafa lokotui funaki fakatava kaufusi latu tonga\'uiha vaipulu folau mafi vainikolo kapeli tu\'inukuafe',
  SAM:'lam leiataua ioane seuteni matu\'u tuala leavasa paia\'aua fonotia lalomilo fusitu\'a taetuna alofa leota mata\'utia nanai salave\'a sapolu '
    + 'toleafoa sopoaga taavao mulipola tuilagi faleafaga sapolu-tiatia faasalele pesamino',
  CDN:'kaljuvee tessier ardron hamilton macphee svoboda rolheiser tuttle mckenna corrigan kaljuvee senft phillips mckinnon asselin furlotte '
    + 'menzies kirkpatrick lee',
  USA:'kelter rosa sedrick rios asahina kemmner tauai cantorna mcbride sullivan peterson brache thompson iosefo quill lamositele helt perry '
    + 'tafua nicholson',
};
/* Surnames that are also the companies behind professional clubs (Japan's League One sides carry their owners' names: Kubota Spears,
   Shimizu's Blue Sharks, Toyota, Honda, Yamaha, Kurita, Mazda, Hino): never drawn, as the deny-list (hcDeny), though no international's. */
const HC_NAME_SPONSOR = 'kubota shimizu toyota honda yamaha kurita mazda hino ricoh suntory toshiba kobelco';
