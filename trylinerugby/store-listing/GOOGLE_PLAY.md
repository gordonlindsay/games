# Google Play Console: Answers (Phase 2)

> **Phase 2: after the App Store launch.** The owner chose iPhone first (8 November 2026): the App Store only at launch, Google Play after. This file is kept ready for then; nothing in it blocks the App Store launch.

What to enter in Play Console for Tryline Rugby Sevens, and why. Written on 8 November 2026. Google's help pages could not be read from the session that wrote this (support.google.com was outside its network), so every answer here is from the game's behaviour and Google's policies as generally published: read each question as it stands on the day, and check the answer still fits. **[OWNER: ...]** marks what the owner fills in or decides.

The owner's decisions this follows (2026-11-08): the target audience **includes children under 13**, so Google Play's **Families policy applies**, and the app is designed for it; a free download with one-off unlocks, no subscriptions and no ads; the developer is **Sign Check Ltd**, so the Play developer account is an **organisation** account in the company's name; the app id is `ai.signcheck.tryline`, as on the App Store.

## Store Settings

| Field | Answer |
|---|---|
| App or game | Game |
| Category | Sports |
| Tags | Sports, Rugby (if offered), Casual, Offline (choose from Google's list) |
| Contact email | support@signcheck.ai (shown on the store page) |
| Website | https://gordonlindsay.github.io/games/trylinerugby/ |
| Privacy policy | https://gordonlindsay.github.io/games/trylinerugby/privacy.html |
| Default language | English (United Kingdom), en-GB |
| Package name | `ai.signcheck.tryline`, the same as the App Store's bundle id. It can never change once published; the native project's `appId` (`app/capacitor.config.json`) must say it before the first upload. |

## Store Listing

Copy is in LISTING.md (app name, short description, full description). Graphics:

| Asset | File | Rule |
|---|---|---|
| App icon | the native project's 512x512 icon (from `icons/icon-512.png`) | 512x512 PNG, up to 1 MB. Google shapes and shadows it. |
| Feature graphic | `screenshots/play-feature-graphic.png` | 1024x500, no alpha. Required. |
| Phone screenshots | `screenshots/play-phone/` (8, 1920x1080) | 2 to 8; 16:9 at 1080p or more helps the listing be featured. |
| 7-inch tablet | `screenshots/play-tablet/` (8, 2560x1440) | Optional; the same set works for both tablet sizes. |
| 10-inch tablet | `screenshots/play-tablet/` | Optional. |

## App Content

### Target Audience and Content

| Question | Answer | Why |
|---|---|---|
| Target age groups | 6 to 8, 9 to 12, 13 to 15, 16 to 17, 18 and over | The Minis level is for the Mini age group (up to 11), and the rest of the game is for anyone. **Not** "5 and under": the game asks for reading (the hints, the cues) and the controls are not made for that age. Ticking any group under 13 puts the app under the Families policy, which is the owner's decision. |
| Could the store listing unintentionally appeal to children? | Not asked once a children's age group is ticked | The app does target children. |
| Appeals to children (where asked) | Yes | |

Because the audience includes children and adults, Google treats it as a **mixed audience** app. A mixed audience app that collects data from children needs a neutral age screen; Tryline Rugby Sevens collects nothing from anyone, so no age screen is needed. The grown-up check is not an age screen and is not offered as one.

### Families Policy: What Applies and How the App Meets It

| Requirement | How the app meets it |
|---|---|
| Content suitable for children | Cartoon sport. No blood, no injury, no bad language, no scary or sexual content. |
| Ads | None at all. Declare **No** under Ads. No ad SDK is in the app, so the rule that only Families self-certified ad SDKs may serve ads to children does not arise. |
| No identifiers from children or users of unknown age (advertising ID, SIM serial, build serial, BSSID, MAC, SSID, IMEI, IMSI) | The game never reads any of them. **[OWNER: check the built Android app's merged manifest has no `com.google.android.gms.permission.AD_ID` permission and no Google Play services ads, Firebase or analytics library. Play Console's App bundle explorer shows the permissions.]** |
| No precise location from children | The game asks for no location. |
| Permissions kept to what the app needs | Internet (Import's fetch, and the store), vibration (the haptics) and `com.android.vending.BILLING`, which the in-app purchase plugin brings in for Play Billing (`trylinerugby/store/README.md`): all three are expected. Nothing else: no camera, microphone, contacts, storage or location, and no `AD_ID`. **[OWNER: confirm against the built app's permission list.]** |
| SDKs approved for children's apps | None beyond Capacitor's own plugins and the in-app purchase plugin, which talk only to Google Play Billing on the device. No third-party service (so not RevenueCat or similar). |
| Privacy policy that covers children | privacy.html: it says plainly that nothing is collected from anyone, children included, and what stays on the device. |
| Data practices follow children's privacy law (COPPA in the US, the UK GDPR and the ICO's Children's Code, the GDPR) | Nothing is collected, so there is nothing to get consent for, keep secure or delete. The Children's Code's defaults are met by design: no profiling, no location, no nudging towards sharing, no data used for anything. |
| Links out of the app and purchases kept away from children | The grown-up check (`parentGate`) stands in front of every purchase, Restore Purchases, Get the App, the privacy and support pages and Import. |
| In-app purchases are clear and not pushed on children | Two fixed, one-off unlocks, each stated with what it includes before the grown-up check; no timers, no "limited offer", no currency, no random rewards. Purchases by a child's supervised Google account still need the parent's approval in Family Link. |
| No augmented reality, no Speech API recognition, no web view of open web | None of these is in the game. |
| Accurate target audience and listing | The listing describes the game as it is; the screenshots are the game itself. |

**Teacher Approved** is a separate, optional programme Google may pick children's apps for; nothing to apply for.

### Ads

**No, my app does not contain ads.**

### App Access

**All functionality is available without special access.** No login. The paid modes need a purchase: say in the notes that Google's reviewers can unlock with a test card, and, once Add Your Team is switched on, that it (at the top of the home screen) needs a club link to read (**[OWNER: a public club page link for testing]**).

### Content Rating (IARC Questionnaire)

Category: **Game**. Answers, with the reason for each:

| Topic | Answer | Reason |
|---|---|---|
| Violence | No | Tackling, rucks and scrums are sporting contact within the laws of the game: no blood, no injuries, nobody harmed, no weapons, no fighting. |
| Fear | No | Nothing frightening. |
| Sexuality | No | |
| Gambling | No | No real or simulated gambling, no betting, no loot boxes or random paid rewards. |
| Language | No | No swearing or crude language. |
| Controlled substances (drugs, alcohol, tobacco) | No | |
| Crude humour | No | |
| Users can interact or exchange content | No | No chat, no sharing, no online play. |
| Shares the user's current physical location | No | |
| Digital purchases | Yes | Full Game and Super Fan, one-off in-app purchases. |
| Unrestricted internet access (a browser or search) | No | Import reads one pasted page and shows none of it. |
| Randomised paid items | No | |

Expected result, to check against what IARC returns: **PEGI 3, ESRB Everyone, USK 0, ClassInd L (Livre)**, with the interactive element **In-Game Purchases**. If any comes back higher, read the question that caused it before changing an answer: answers must stay true to the game.

### Data Safety

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** |

Answering No ends the form; the store page then reads **No data collected** and **No data shared with third parties**. The reasons, against Google's terms:

- **Collection** means data sent off the device. Everything the game keeps (settings, teams and any names given to their players, championship, career with its optional first name and the player's look, the optional first name or nickname that tells players on one device apart, each player's own save where several play on one device, an imported league, the list of unlocks) stays on the device. Google says data processed only on the device need not be declared.
- **Purchases** go through Google Play Billing. The game keeps only which products the account owns, on the device, and sends no purchase data anywhere: no server of ours, no third-party purchase service. Google Play's own handling of the payment is Google's, under its policy.
- **Super Fan sales** are counted from Google's per-product earnings reports. The game sends nothing to count them.
- **Import** fetches the page the player chose, from the device. Nothing about the player is sent with it and nothing reaches us; the site gets an ordinary web request, as from a browser.
- **The Supporters' Wall** (Super Fan only) opens the grown-up's own email app, by an intent, with a request to us written out: a name for the club's wall on superfan.html, from someone who has confirmed they are 18 or over. The person sends it from their own email account, outside the app; the app sends nothing and keeps no name. Google counts data as collected when the app transmits it, which this does not. Check Google's wording on the day; if it reads otherwise, the type to declare is Personal info, Name, optional, for App functionality.
- **Fonts** are built into the app, so there is no request to Google Fonts. **[OWNER: confirm in the build being submitted.]**
- **No SDKs** that collect anything: no analytics, crash reporting, ads or attribution.

Security practices (encryption in transit, deletion requests) are asked only of apps that collect data, so they do not appear. Any library added later means answering this again.

### Other Declarations

| Declaration | Answer |
|---|---|
| News app | No |
| COVID-19 contact tracing or status | No |
| Government app | No |
| Financial features | No |
| Health | No |
| Data deletion (account deletion URL) | Not asked: the app has no accounts. |
| Advertising ID | No, the app does not use an advertising ID. |

## In-App Products

Under Monetise, Products, **One-time products**. Ids must match the game's (src/store.js and `trylinerugby/store/README.md`).

| Product ID | Name | Price | Notes |
|---|---|---|---|
| `tryline.full` | Full Game | £1.99 | |
| `tryline.fan.farnham` | Super Fan: Farnham RUFC | £3.99 | Activate only once the club has confirmed its 50% in writing. |
| `tryline.fan.<club>` | Super Fan: (club name) | £3.99 | One per partner club. No generic `tryline.fan`. |

<!-- copy:google.iap.full.name -->
```text
Full Game
```

<!-- copy:google.iap.full.description -->
```text
Play as and support your club: Career, Championship and International modes, Create Team, the Professional and International levels, the Legends sides and all teams. A one-off unlock.
```

The owner's wording (145 of 200), 9 November 2026.

<!-- copy:google.iap.fan.name -->
```text
Super Fan: Farnham RUFC
```

<!-- copy:google.iap.fan.description -->
```text
Everything in Full Game, with your club's colours and a gold Super Fan trophy. Supports Farnham RUFC: the game states the club's share before you buy.
```

A Google Play merchant account (Monetise setup) and a payments profile must be in place before paid products can be made.

## Testing Before Production

See LAUNCH_CHECKLIST.md. In short: an **internal test** track first (up to 100 testers by email, live in minutes), then production. Sign Check Ltd's account is an organisation account, so the rule that a personal account made after November 2023 must run a closed test with at least 12 testers for 14 days before production does not apply. If Play Console asks for one anyway when the account is made, follow what it says: Google has changed these rules before.

## Release

- Use **managed publishing**, so the release goes live when the owner says. On that day, add the Play address to `STORE_LINKS.android` in src/store.js, so the web's Get the App offers it too.
- Countries: **all countries** (owner, 2026-11-08, as on the App Store). As on the App Store, selling in the EU needs a trader declaration with contact details shown on the store page.
