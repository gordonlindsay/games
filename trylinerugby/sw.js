// Generated as sw.js by tools/build.mjs; keep this source out of the game bundle.
'use strict';
const VERSION = 'aff29786e174fc51594670ab';
const ASSETS = ["index.html","game.js","styles.css","practice.css","manifest.webmanifest","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/apple-touch-icon.png","assets/press.jpg","assets/press-grounds.jpg","assets/press-players.jpg","assets/squad-faces.jpg","assets/dilemmas/armband.jpg","assets/dilemmas/bid.jpg","assets/dilemmas/bog.jpg","assets/dilemmas/broken.jpg","assets/dilemmas/bus.jpg","assets/dilemmas/conf.jpg","assets/dilemmas/deal.jpg","assets/dilemmas/dinner.jpg","assets/dilemmas/extra.jpg","assets/dilemmas/home.jpg","assets/dilemmas/host.jpg","assets/dilemmas/late.jpg","assets/dilemmas/losing.jpg","assets/dilemmas/mentor.jpg","assets/dilemmas/paper.jpg","assets/dilemmas/photo.jpg","assets/dilemmas/prices.jpg","assets/dilemmas/rest.jpg","assets/dilemmas/retire.jpg","assets/dilemmas/row.jpg","assets/dilemmas/school.jpg","assets/dilemmas/settle.jpg","assets/dilemmas/start.jpg","assets/dilemmas/young.jpg","assets/media/blog1.jpg","assets/media/blog2.jpg","assets/media/paper1.jpg","assets/media/paper2.jpg","assets/media/pod1.jpg","assets/media/pod2.jpg","assets/media/tv1.jpg","assets/media/tv2.jpg","assets/players/players-0.cd4825db31.webp","assets/players/players-1.36905aae7b.webp","assets/players/players-2.36d2507ae7.webp","assets/players/players-3.da342ce000.webp","assets/players/players.json","assets/sounds/applause-0.c3c5e9423c.m4a","assets/sounds/applause-1.613545be8f.m4a","assets/sounds/bed-0.b941174b4f.m4a","assets/sounds/bounce-0.c8f19a6d27.m4a","assets/sounds/bounce-1.bb9ee801f9.m4a","assets/sounds/bounce-2.cc6b8ddeb1.m4a","assets/sounds/catch-0.346604bd67.m4a","assets/sounds/catch-1.5eccddc419.m4a","assets/sounds/catch-2.c43b8d2ef3.m4a","assets/sounds/cheer-0.76aed0cb0d.m4a","assets/sounds/cheer-1.2d866df7b6.m4a","assets/sounds/fulltime-0.da955762dc.m4a","assets/sounds/fulltime-1.ae57c858da.m4a","assets/sounds/fumble-0.f004113141.m4a","assets/sounds/fumble-1.f7b3380943.m4a","assets/sounds/groan-0.0193c6ee97.m4a","assets/sounds/groan-1.ce07fc81c5.m4a","assets/sounds/hit-0.f8d1db3a62.m4a","assets/sounds/hit-1.3c01e0fe72.m4a","assets/sounds/hit-2.adc29b1ccc.m4a","assets/sounds/horn-0.5e853d6325.m4a","assets/sounds/horn-1.7645b61949.m4a","assets/sounds/kick-0.9a118871ed.m4a","assets/sounds/kick-1.706e4e8a8c.m4a","assets/sounds/kick-2.47e47014a3.m4a","assets/sounds/long-0.1240b940b6.m4a","assets/sounds/long-1.9cf7028420.m4a","assets/sounds/magnet-0.e54654ff90.m4a","assets/sounds/magnet-1.f5df56e12d.m4a","assets/sounds/message-0.b82f0cfab5.m4a","assets/sounds/pass-0.eda535ea0d.m4a","assets/sounds/pass-1.7d682e84aa.m4a","assets/sounds/pass-2.db65b252be.m4a","assets/sounds/penalty-0.585a4775cb.m4a","assets/sounds/penalty-1.41d3f63118.m4a","assets/sounds/penalty-2.f75c3ec07d.m4a","assets/sounds/post-0.533a9c8f66.m4a","assets/sounds/post-1.fc3534fe13.m4a","assets/sounds/press-0.35774eb4d6.m4a","assets/sounds/roar-0.ae5bd64390.m4a","assets/sounds/roar-1.b456386e7f.m4a","assets/sounds/rouse-0.3ea284e6c9.m4a","assets/sounds/strike-0.ef07d6d4dc.m4a","assets/sounds/strike-1.4335da66d0.m4a","assets/sounds/tackle-0.94ebd990d0.m4a","assets/sounds/tackle-1.bbbd884213.m4a","assets/sounds/tackle-2.b310d80a3d.m4a","assets/sounds/teamsheet-0.daae1652a9.m4a","assets/sounds/trip-0.3dc5215935.m4a","assets/sounds/trip-1.e895eb10ec.m4a","assets/sounds/whiff-0.4a9624762e.m4a","assets/sounds/whiff-1.654ebb1e1e.m4a","assets/sounds/whistle-0.67c69302ac.m4a","assets/sounds/whistle-1.53bace36f8.m4a","assets/sounds/whistle-2.8f8bd798fb.m4a","assets/sounds/whoosh-0.95de910210.m4a","assets/sounds/whoosh-1.a734fa8a5b.m4a","assets/sounds/whoosh-2.ff9a60a1b9.m4a","fonts/fonts.css","fonts/atkinson-hyperlegible-latin-ext-400-normal.woff2","fonts/atkinson-hyperlegible-latin-400-normal.woff2","fonts/atkinson-hyperlegible-latin-ext-700-normal.woff2","fonts/atkinson-hyperlegible-latin-700-normal.woff2","fonts/big-shoulders-display-vietnamese-wght-normal.woff2","fonts/big-shoulders-display-latin-ext-wght-normal.woff2","fonts/big-shoulders-display-latin-wght-normal.woff2"];
const DIGESTS = {"index.html":"a47baae9ffb3d9c1f91bd124328f0ca979544bc574c6662bb9eb8070af71fb71","game.js":"90be9ffd283134858e68870cc00fbe1769cd42a49c243ebd1d15ff366f68ce1b","styles.css":"8bbb9875c4dcf4db9ae498708f9fb4f1c40611ae747b4f0d44d2817a29aa1bd4","practice.css":"d3d226d6b8193f079e777f38625e0d9ebae0ea86e06db743fd7d7fdde6b14d25","manifest.webmanifest":"b0b30b90335b484d0d7dd76b5aa89da997627ca40ab32e1296f151325340629b","icons/icon.svg":"cf70ae48fbc2c3a06b1a38da75fbf59aaec4afcad9561177d8a5229173770359","icons/icon-192.png":"3f08faaf205f4123cf5b081e912aee51513327198cf25b7fdf7e9927597d645b","icons/icon-512.png":"2564980f92eead7610185ef93fb39a5812bbff390e6205acd931848da6fd7cb9","icons/maskable-512.png":"2564980f92eead7610185ef93fb39a5812bbff390e6205acd931848da6fd7cb9","icons/apple-touch-icon.png":"b83e2b4fc37db89a3f5702a140f1ef9f2e3a00bbb40baae7bda2b1aaadf53d78","assets/press.jpg":"4333efe91f1e0dc2099680ec4ae7afce46d2bec31c3827274a4133fa5a40f41a","assets/press-grounds.jpg":"b8236ca36e8a913f87229e03671a6e4874998f806a8ea95df2a0c2aca77bd5c9","assets/press-players.jpg":"5b7c650baf1d6fcc983c3c79f99e6bd6a02a62c95e309f4573d14a7a3cef34d4","assets/squad-faces.jpg":"c362f3e0bdb333ba051725a5fb0aae64d02eca1b056df25d00de28ed2df72989","assets/dilemmas/armband.jpg":"0161c34466df717956fa7bb404330707cb25c6c2d4dca7753390fd83d9c82630","assets/dilemmas/bid.jpg":"e906f230e076e5143bce51e132754a071502e2f4664d741a66f1c21938648103","assets/dilemmas/bog.jpg":"2cb3ba2392ffbf0b2183f6b5b5c35c8fc5f904c0f3fc730b366c8c07900a00d9","assets/dilemmas/broken.jpg":"e462ff0570c10012c4b35ff85930ea5309daabfe4a35fca11254af7a699a7060","assets/dilemmas/bus.jpg":"580bcb404e133d43a54bc834f05bd2225bc047afdd0ef12a90d1894305cddf59","assets/dilemmas/conf.jpg":"dcaf36b554964a1c0ad17f183aba8a0797ef5a2d2b116844cbb4ad500a526ceb","assets/dilemmas/deal.jpg":"991d365a4c67675b28d14278e7d3a4c72de3d610f61ad0a6de763dab59100aee","assets/dilemmas/dinner.jpg":"81a24aa9121f48c0b9d743dc6f9dbe94c27275849127a6aeb66f29493c065e87","assets/dilemmas/extra.jpg":"0fbbfff1889bf27f90a87f5a7349c1e8b14a698d494f06dd21290feb3b1db686","assets/dilemmas/home.jpg":"1ae8188fc089250ab487fc6366dd7bd81a5e8c0a5e34ae4b5fc15bfd2fd25978","assets/dilemmas/host.jpg":"37d89895b627c4dbb905d2f9cfb02b76868363ef433e07293d68d187c800a0b7","assets/dilemmas/late.jpg":"163a4a206f268bf96cf96fb66a13c47c242f3f8c1ff4333ffd3277b4f01f90c7","assets/dilemmas/losing.jpg":"6c311bb51cfae85fb419af0ddc11d4e52a073a5131c93c8d0f1c8ba51bfeb8b5","assets/dilemmas/mentor.jpg":"e177a5812bcd637a2a9646f990105e649afd5e71965c5ca53c45caba0d617947","assets/dilemmas/paper.jpg":"b42d879951e21edcd316ef286da7bccf7a0bfa4606e7836fd3785647e3dee881","assets/dilemmas/photo.jpg":"8bdef94b26c17f50b33197a58a5cfc4bd40e7a998280755bf0af8abef8ba1563","assets/dilemmas/prices.jpg":"c46a12b1a5cbeead9c8d010abd5928b6c8b3432dde003eb4fd6746a096e03bb2","assets/dilemmas/rest.jpg":"ea14837ed7e87d2c6b1919d1c870a5b78f47f12d7946e228dd335ac7315ae20d","assets/dilemmas/retire.jpg":"c43c2086a6cdc9896f6687cd0f4049624afa00918be9cc6546031fbda428f4f7","assets/dilemmas/row.jpg":"d2f5f1a131ec157dde6c9df5626b31c1993e48b32ccaf3bf6bd788e6bbeb6a6c","assets/dilemmas/school.jpg":"8ca148f7acbeaedc8e34316354ea4e56fcdc5087adc656b9942768ee66c27ebb","assets/dilemmas/settle.jpg":"a7353e97deaa0ed8190e6cd0540d3d4ebbebe5ba183678f1b31e5a7b4d1486b6","assets/dilemmas/start.jpg":"abac90fc5dfefdb79c640f6ad6d6205edbf7bab352236de9ea7c48c210af2b0e","assets/dilemmas/young.jpg":"38f7ad4bb48209f7ba0a2ae4e7cafe8121dbec67a61aa7ed6c521a0dce4b13ab","assets/media/blog1.jpg":"30676c4482533ab5eef7eabc1e1463cb6e3461f6f612becd17f002c2b87ae50b","assets/media/blog2.jpg":"5bf46225d37404b0b36162970d84217ac66a1f6aff11a415380e49c2d9306129","assets/media/paper1.jpg":"b733a864feaf8963c372ffebc0281fc482a9fc20b5f589953dd0a40f3635e80a","assets/media/paper2.jpg":"aeb1c3dfec2b3d98361e90d02b711423f57ab305e00387ae58f4279da0e1f03c","assets/media/pod1.jpg":"c77a04d5c5e0e4bbe5fb52f52b8bf4407db7ee134a027304888e0f105f1942d3","assets/media/pod2.jpg":"f17115d06c129a3ad06d17d83c68c64125b273935e97192fba9e67c84708e28e","assets/media/tv1.jpg":"006b182584f9e5641a807af66e5b3fafc502c7c6e5e8d08a56eb38bb84371405","assets/media/tv2.jpg":"6e54ff06d73fba2164c5ef141cc120a09ebe72b1dec6fec5f3359580c2a6d2c8","assets/players/players-0.cd4825db31.webp":"cd4825db3179042a1692888a056b7adc481a5be0774bf7763075f60670097492","assets/players/players-1.36905aae7b.webp":"36905aae7bd89360af5979451e2ae131755580e28078682cbf3538105035fa7a","assets/players/players-2.36d2507ae7.webp":"36d2507ae703998e751a9512949bfa9508626f8ecf9773cc7a4bb1d53cd0b524","assets/players/players-3.da342ce000.webp":"da342ce0005055bae8d5be733cedeb7767d910ed16788a33260a6fea38aafe59","assets/players/players.json":"c53d205c0feb0791e282860c2136d9f4af32e12c053d30ca4ad972f6b55cb5c4","assets/sounds/applause-0.c3c5e9423c.m4a":"c3c5e9423c90369205711b86d2566a31daca1f691e431dcc6a1c699c2af6ae97","assets/sounds/applause-1.613545be8f.m4a":"613545be8fd828e2b0ae27ee39471f1f895c75613fcc0fae0d771438afd169d1","assets/sounds/bed-0.b941174b4f.m4a":"b941174b4f6b23a7df2b60f45094cdd08859f9da3c15e2e840620ae505a6e883","assets/sounds/bounce-0.c8f19a6d27.m4a":"c8f19a6d27a53ac89f1f92c91d2f286a407f9c37690f3fb9d35566a534405fd3","assets/sounds/bounce-1.bb9ee801f9.m4a":"bb9ee801f99b4ae8b7693e9e9f171161c0407e5edb66efd5f1ead561b10b95c2","assets/sounds/bounce-2.cc6b8ddeb1.m4a":"cc6b8ddeb1ba39b7d85fab842b3752138b9230fa27982435be022c3d6db0e467","assets/sounds/catch-0.346604bd67.m4a":"346604bd67a27b6946cc0248c6c102eac61c66d74f86bb7f37dcc42738de2957","assets/sounds/catch-1.5eccddc419.m4a":"5eccddc4194899457892b3ec370587762cc1cda2ad678f653323bb2335ac2530","assets/sounds/catch-2.c43b8d2ef3.m4a":"c43b8d2ef3ada52a06b79742232cdc58d0bf62d9d52a02aa835b382402a1ec46","assets/sounds/cheer-0.76aed0cb0d.m4a":"76aed0cb0d46e84ccfa932b002b639e756a87381bef81fd3cde8da3c1d117f33","assets/sounds/cheer-1.2d866df7b6.m4a":"2d866df7b63776fec4444dbd11f32ad57116d653a61164b66910990e4bc1ebd3","assets/sounds/fulltime-0.da955762dc.m4a":"da955762dc514fa30732522d1760d912b67e74cd177fa75b7855c87472ded391","assets/sounds/fulltime-1.ae57c858da.m4a":"ae57c858da1c24127ba1cd3ab98ab866b013740d159dd246a60dd9a778493c50","assets/sounds/fumble-0.f004113141.m4a":"f0041131411b6be5bb3e5479ab7903ad91a3706876e9991ee775a31a00f29d4b","assets/sounds/fumble-1.f7b3380943.m4a":"f7b3380943dc06d0099eadb82b88ca5bf9feb36b7c237eed82e25c5d59c767a3","assets/sounds/groan-0.0193c6ee97.m4a":"0193c6ee97b076439207a704529d0437ad681090f937f5271c2052fc5a6ba316","assets/sounds/groan-1.ce07fc81c5.m4a":"ce07fc81c55049ae738020b3d745c960a19bc09d15bc4ff6392642c9a085bbaf","assets/sounds/hit-0.f8d1db3a62.m4a":"f8d1db3a6217280385e6d086bf61a2c2d4c0f06083d8ffe8342c8d563ce60ff6","assets/sounds/hit-1.3c01e0fe72.m4a":"3c01e0fe72efdadb83d9c3c30492447133095da1a9d98372e1a8a88cf3222c68","assets/sounds/hit-2.adc29b1ccc.m4a":"adc29b1ccca073ed55647c6ef4c37c83a4fdd7233b86718fcdd66e40d7c0fb85","assets/sounds/horn-0.5e853d6325.m4a":"5e853d6325bb6b9cdc7c84e792391784bf0887dd05934f5f4a8faa56d2cfd0b2","assets/sounds/horn-1.7645b61949.m4a":"7645b61949fb157f9f234927fd1b9f51a3dce07ca679e9a1358fba41d0aa0298","assets/sounds/kick-0.9a118871ed.m4a":"9a118871ed8b6f154058deeab55c1847ce08d94ce50584d1e738f0ea3d6bd445","assets/sounds/kick-1.706e4e8a8c.m4a":"706e4e8a8c34301c40163fc7ac1e4da73467c8018abb191a4d81ff096e0ac2ce","assets/sounds/kick-2.47e47014a3.m4a":"47e47014a320d7343d13845fa888ce1e90aba49c1f067be13af11b39a83824d0","assets/sounds/long-0.1240b940b6.m4a":"1240b940b6d1ee9d9290a2c7c6f103ade200b2571c6ac00270c9d501e448804e","assets/sounds/long-1.9cf7028420.m4a":"9cf702842090965c13b8105a19613884d64074a6efa593ae41ebf52e37ed9cf0","assets/sounds/magnet-0.e54654ff90.m4a":"e54654ff9050a3f6d2ff06ab1441a7661e29461e3c6e30bb7a5ed6293e8741af","assets/sounds/magnet-1.f5df56e12d.m4a":"f5df56e12d53c633632826a0a7af3dfad0ed4597a2448439e9b39fccc9d20ca0","assets/sounds/message-0.b82f0cfab5.m4a":"b82f0cfab596bdd4afd3781274f1a746e2b4856bd4294f3b16f1f15f5bb5559c","assets/sounds/pass-0.eda535ea0d.m4a":"eda535ea0dcd64e6189b3a4b5077c5469cf151546273b9fa1fb609dd7537de25","assets/sounds/pass-1.7d682e84aa.m4a":"7d682e84aa0284ffc601dbc29feac806d479e786384c45050be2a452b8c6de17","assets/sounds/pass-2.db65b252be.m4a":"db65b252be4cbe567e7f7d338694987d71726046364e86cf05bc8acfd5c0bacc","assets/sounds/penalty-0.585a4775cb.m4a":"585a4775cb7118ba4bb8241d119627e3adf319c1c364e25d71bfbd06fb9cacf5","assets/sounds/penalty-1.41d3f63118.m4a":"41d3f6311886cf6561537b1bb7631e25eb84b91dcef77711f2b6e5ae71141240","assets/sounds/penalty-2.f75c3ec07d.m4a":"f75c3ec07d586ce684eef91e1ea865232808b755a20cf39f6c48756ad7105e66","assets/sounds/post-0.533a9c8f66.m4a":"533a9c8f6639d824fd589828dc380d2ac36549b6d8543e0b273c2e3929780b62","assets/sounds/post-1.fc3534fe13.m4a":"fc3534fe13ab3ca33863f0982b2176f128c998d04b70f5cb4a0d2c591552c036","assets/sounds/press-0.35774eb4d6.m4a":"35774eb4d6131dfbb88d9197ae9bbd425064d4fe6e59b4bc4528c0dacb4713e7","assets/sounds/roar-0.ae5bd64390.m4a":"ae5bd6439099ab7dcb0ca5393bfe3bb7c56e617665941e73a874e7a2a518964a","assets/sounds/roar-1.b456386e7f.m4a":"b456386e7f77840a43dcd576f2a7933db9c115100a05fd3556f7375791322577","assets/sounds/rouse-0.3ea284e6c9.m4a":"3ea284e6c95699d7b8ca63cc821ae25d219ed62de29d594120edd94c4f5fc385","assets/sounds/strike-0.ef07d6d4dc.m4a":"ef07d6d4dc4a07b5b9310ad08753d625d607cb5421d4c56d141251ce9a91fac3","assets/sounds/strike-1.4335da66d0.m4a":"4335da66d00a5e0b0f0cea0258da3ba588869f2dfb8f87488761c399182f4e45","assets/sounds/tackle-0.94ebd990d0.m4a":"94ebd990d09a51d868c1978fe4cde6224ccec4dfd0a7391dc22277fe36e9a54e","assets/sounds/tackle-1.bbbd884213.m4a":"bbbd8842132993cbddb67f2f4e51e92dc93dd4a185cead636e6ca9066419d0b8","assets/sounds/tackle-2.b310d80a3d.m4a":"b310d80a3d04382bd2bcc10de769ddc62f7c88031805ba80ac427802cd3b9947","assets/sounds/teamsheet-0.daae1652a9.m4a":"daae1652a91253dd27bba248c4ec1db9db247df33a0431c8270b597c459438c8","assets/sounds/trip-0.3dc5215935.m4a":"3dc521593501f8cd5715b494f0ad2f7743265f6698b2e51d8dbf226a6682f0e2","assets/sounds/trip-1.e895eb10ec.m4a":"e895eb10ec767adc9f843b99e27acc91055fd317b2feb3664ebcd21e4151b449","assets/sounds/whiff-0.4a9624762e.m4a":"4a9624762e3dc53ae07e82d68c32405d4bcce117b9cbe8cd70e3758395802210","assets/sounds/whiff-1.654ebb1e1e.m4a":"654ebb1e1e66421231c09494dfdaae91f9f764f9f22f1077c30bfae76a19beec","assets/sounds/whistle-0.67c69302ac.m4a":"67c69302ac166437dee11526a796b03208549de0fb5025abd3786d7ea5fe0f2d","assets/sounds/whistle-1.53bace36f8.m4a":"53bace36f879ef7ac35fc4aa252c01f79a231d2dbee2d6dff37a7b56d4113a86","assets/sounds/whistle-2.8f8bd798fb.m4a":"8f8bd798fbc7c6dc4000d3a2705be27a64bdd4bf40025b058de2065f6e1609cf","assets/sounds/whoosh-0.95de910210.m4a":"95de9102108e083d64abdd593e6c0cd187cbfdbd46270b5d3889cdaa0cc4c164","assets/sounds/whoosh-1.a734fa8a5b.m4a":"a734fa8a5b4b71899ba48a524daa5ea0a6a001eb3ed94fbf05805b911e3e507a","assets/sounds/whoosh-2.ff9a60a1b9.m4a":"ff9a60a1b9b2474dd0586e505afe918d9783a85ec7989768e599297646067042","fonts/fonts.css":"8982e03c9ed2d2d762cde2cf3093cfa914d37550efb8c3d548eba94bdd7473a1","fonts/atkinson-hyperlegible-latin-ext-400-normal.woff2":"61eeb0eb8b881a84d069e67be1723f5b353b0b9b866ad8e7ad9dba66cdc4dabd","fonts/atkinson-hyperlegible-latin-400-normal.woff2":"d64ba838ef5472bba248620ec4fd8b5aa7cf0db2908e0bb230600caf279ba7bc","fonts/atkinson-hyperlegible-latin-ext-700-normal.woff2":"840ced16f975d8abc2594b436d0206649e0c2a7327e36750ff849d3d37c3c02e","fonts/atkinson-hyperlegible-latin-700-normal.woff2":"140e2bd25a7315c8a062508391426b0d8c3297400c947b8d847be28f73a199f0","fonts/big-shoulders-display-vietnamese-wght-normal.woff2":"de12a95e68bdf3c0d4d33cbc79d458af8d9db3d405372ceb523846df5ca609ce","fonts/big-shoulders-display-latin-ext-wght-normal.woff2":"4671cb6e9e9036e92a4a4e8c9506c6bcfbfb4a10687f0033fae3c2abc37ad916","fonts/big-shoulders-display-latin-wght-normal.woff2":"075292b13a638821b34726b33e49b3b711c4b9bee9b42f2bb68fa3b6ec888f2b"};
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = 'tryline-shell-' + encodeURIComponent(SCOPE.pathname) + '-';
const CACHE_NAME = CACHE_PREFIX + VERSION;
const URLS = ASSETS.map(asset => new URL(asset, SCOPE).href);
const ALLOWED = new Set(URLS);
const INDEX = new URL('index.html', SCOPE).href;
// The ratings file is data, not shell: never precached or checked against a digest, and it outlives every shell generation.
const RATINGS = new URL('ratings.json', SCOPE).href;
const RATINGS_CACHE = 'tryline-ratings-' + encodeURIComponent(SCOPE.pathname);
// A host's fallback page, or a broken publish, can answer 200: only something shaped like the file may replace a good copy. The page checks it fully (ratingsClean).
async function ratingsShaped(response) {
  if (/html/i.test(response.headers.get('content-type') || '')) return false;
  try {
    const v = await response.clone().json(), table = t => !!t && typeof t === 'object' && !Array.isArray(t) && Object.keys(t).length > 0 && Object.values(t).every(o => Number.isInteger(o) && o >= 40 && o <= 99);
    return !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.date === 'string' && table(v.men) && table(v.women);
  } catch (_) { return false; }
}
async function ratingsResponse() {
  const cache = await caches.open(RATINGS_CACHE);
  try {
    const response = await fetch(new Request(RATINGS, { cache: 'no-cache', credentials: 'same-origin' }));
    if (response.ok && !response.redirected && await ratingsShaped(response)) {
      try { await cache.put(RATINGS, response.clone()); } catch (_) { /* Still usable online when storage is full. */ }
      return response;
    }
  } catch (_) { /* Offline: the copy below, if there is one. */ }
  return (await cache.match(RATINGS)) || Response.error();
}
// The results file (src/results.js) is data too, with a cache of its own on the same terms: network first, the last good copy offline,
// kept only when the response is shaped like the file (the page checks every entry: resultsClean).
const RESULTS = new URL('results.json', SCOPE).href;
const RESULTS_CACHE = 'tryline-results-' + encodeURIComponent(SCOPE.pathname);
async function resultsShaped(response) {
  if (/html/i.test(response.headers.get('content-type') || '')) return false;
  try {
    const v = await response.clone().json(), table = t => !!t && typeof t === 'object' && !Array.isArray(t);
    return !!v && typeof v === 'object' && !Array.isArray(v) && v.v === 1 && typeof v.generated === 'string' && table(v.clubs) && table(v.men) && table(v.women);
  } catch (_) { return false; }
}
async function resultsResponse() {
  const cache = await caches.open(RESULTS_CACHE);
  try {
    const response = await fetch(new Request(RESULTS, { cache: 'no-cache', credentials: 'same-origin' }));
    if (response.ok && !response.redirected && await resultsShaped(response)) {
      try { await cache.put(RESULTS, response.clone()); } catch (_) { /* Still usable online when storage is full. */ }
      return response;
    }
  } catch (_) { /* Offline: the copy below, if there is one. */ }
  return (await cache.match(RESULTS)) || Response.error();
}
async function verifiedResponse(url, asset) {
  const response = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
  if (!response.ok || response.redirected || (response.type && !['basic', 'default'].includes(response.type))) throw new Error('Shell asset unavailable: ' + url);
  if (await digestOf(response) !== DIGESTS[asset]) throw new Error('Shell version mismatch: ' + url);
  return response;
}
async function digestOf(response) {
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
// A file an older generation of this game holds, byte for byte the one this generation needs: its digest is checked as a download's is. An
// update then fetches what changed and not the whole game, 17.7 MB of it on 26 Dec 2026, which left a phone on the old version for as long.
async function heldResponse(url, asset, older) {
  for (const cache of older) {
    try {
      const response = await cache.match(url);
      if (response && await digestOf(response) === DIGESTS[asset]) return response;
    } catch (_) { /* Unreadable: the network has it. */ }
  }
  return null;
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const names = await caches.keys(), existed = names.includes(CACHE_NAME);
    try {
      const older = await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.open(name)));
      // Have the whole generation in hand before exposing any of it to a fetch handler.
      const responses = await Promise.all(URLS.map(async (url, index) => (await heldResponse(url, ASSETS[index], older)) || verifiedResponse(url, ASSETS[index])));
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(URLS.map((url, index) => cache.put(url, responses[index])));
    } catch (error) {
      if (!existed) await caches.delete(CACHE_NAME);
      throw error;
    }
  })());
});
// The game's own page, wherever a window has it open (the scope or index.html, with any query or hash). The folder's other
// pages (privacy, support) run no game and take only the typefaces and the icon from a worker, so a switch can't break them.
const GAME_PAGES = new Set([SCOPE.pathname, new URL('index.html', SCOPE).pathname]);
async function gameWindows() {
  const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  return all.filter(client => { try { const url = new URL(client.url); return url.origin === SCOPE.origin && GAME_PAGES.has(url.pathname); } catch (_) { return false; } });
}
self.addEventListener('activate', event => {
  // Activation happens once old clients close, when the game's only window asks from its quiet home menu (offline-client.js),
  // or after a tap on an older page's Update Game. Do not claim clients: first installation must not interrupt a running match.
  event.waitUntil((async () => {
    // An older page's Update Game can switch a second game window still playing under the previous worker: retain its
    // generation then. With one game window at most (the one switching, which reloads into this generation) it goes.
    if ((await gameWindows()).length > 1) return;
    for (const name of await caches.keys()) {
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) await caches.delete(name);
    }
  })());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'OFFLINE_STATUS' && event.ports && event.ports[0]) {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      const ready = (await Promise.all(URLS.map(url => cache.match(url)))).every(Boolean);
      event.ports[0].postMessage({ type: 'OFFLINE_READY', ready });
    })());
  }
  // The home menu's two steps (offline-client.js), which every later worker must keep answering, as pages already open send them:
  // GAME_WINDOWS wakes this worker and counts the game's windows, switching nothing; SKIP_WAITING with alone, sent once the home
  // is still quiet, counts again and takes over only for the game's only window, so no window in a match has its files switched
  // under it, and answers whether it did. A page from before asks SKIP_WAITING without alone, after a tap on Update Game.
  const port = event.ports && event.ports[0];
  if (event.data && event.data.type === 'GAME_WINDOWS' && port) {
    event.waitUntil((async () => { port.postMessage({ type: 'GAME_WINDOWS', count: (await gameWindows()).length }); })());
  }
  if (event.data && event.data.type === 'SKIP_WAITING') {
    if (!event.data.alone) event.waitUntil(self.skipWaiting());
    else if (port) event.waitUntil((async () => {
      const applied = (await gameWindows()).length <= 1;
      port.postMessage({ type: 'SKIP_WAITING', applied });
      if (applied) await self.skipWaiting();
    })());
  }
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate') url.hash = '';   // a team link (1.10, README's Team Links): the page itself, from the cache offline; the fragment is the page's own to read (a browser gives a navigation's request its fragment)
  if (url.origin !== SCOPE.origin || url.search || url.hash) return;
  if (url.href === RATINGS) { event.respondWith(ratingsResponse()); return; }
  if (url.href === RESULTS) { event.respondWith(resultsResponse()); return; }
  const ownNavigation = event.request.mode === 'navigate' && (url.href === SCOPE.href || url.href === INDEX);
  if (!ownNavigation && !ALLOWED.has(url.href)) return;
  // A generation always serves its own HTML and scripts, even while online.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const target = ownNavigation ? INDEX : url.href;
    const cached = await cache.match(target);
    if (cached) return cached;
    // Storage may be evicted independently of the worker. Recover only exact
    // bytes belonging to this generation; never mix a newer server deployment.
    try {
      const response = await verifiedResponse(target, ASSETS[URLS.indexOf(target)]);
      try { await cache.put(target, response.clone()); } catch (_) { /* Still usable online when storage is full. */ }
      return response;
    } catch (_) { return Response.error(); }
  })());
});
