# Tryline Rugby Sevens: the iPhone app

This folder wraps the game in `../trylinerugby` as a native app with [Capacitor](https://capacitorjs.com) 8. The game
itself is unchanged: the app carries the same files the website serves, and the few things it does differently inside
the app live in `trylinerugby/src/native.js`.

The App Store comes first. Android and Google Play are **phase 2**, after the iPhone launch: the Android steps below are
kept for then, and the iPhone path never needs them.

| File | What it is |
|---|---|
| `package.json`, `package-lock.json` | Capacitor and its plugins, every version pinned |
| `capacitor.config.json` | App id (`ai.signcheck.tryline`), name, and the web view's settings |
| `scripts/copy-www.mjs` | Copies the game's shipping files into `www/` (never `sw.js`, `src/`, `tools/` or the docs) |
| `scripts/native-config.mjs` | Sets landscape, no status bar, export compliance and the privacy manifest in the native projects |
| `scripts/make-assets.mjs` | Draws `assets/` from `trylinerugby/icons/icon.svg` (run again only if the icon changes) |
| `assets/` | Icon and launch screen sources for `npm run assets` |
| `native/PrivacyInfo.xcprivacy` | App privacy manifest for the results host and local Preferences |

`www/`, `node_modules/` and signing keys are never committed. The iPhone Xcode project is in `ios/`. The Android project is generated in phase 2.

## Before the first build

**Settled**

- **Seller: Sign Check Ltd.** The app is published by Sign Check Ltd, which already has an Apple Developer account:
  sign with that existing team (step 4), and App Store Connect shows Sign Check Ltd as the seller.
- **App id: `ai.signcheck.tryline`** (signcheck.ai reversed), in `capacitor.config.json`. It is the Bundle ID in Xcode
  and App Store Connect (and the Play Console's package name in phase 2), and it cannot change once the app is published.
- **Store name: Tryline Rugby Sevens.** The listing's own field in App Store Connect; the name under the icon is below.

The first release targets iPhone in landscape. The icon reads **Tryline Rugby**. The Xcode project uses the Sign Check Ltd team `WX6JV5W54X`, automatic signing and In-App Purchase. The launch build sells the non-consumable `tryline.full` at the proposed UK price of £1.99. The club products stay off sale until a partnership is agreed in writing.

## 1. Install the tools on the Mac (once)

1. **Node.js 22 or later.** From https://nodejs.org (the LTS installer). Check in Terminal: `node -v`.
2. **Xcode.** From the Mac App Store. Open it once and let it install its components. Keep it up to date: Apple only
   accepts uploads built with a recent Xcode.
3. **Android Studio (phase 2).** From https://developer.android.com/studio. Open it once and accept the SDK setup. It brings
   the Android SDK and the Java version Capacitor needs.

## 2. Get the project

```sh
git clone https://github.com/gordonlindsay/games.git
cd games/app
npm ci
```

`npm ci` installs exactly the versions in `package-lock.json`. The first Capacitor command may ask whether to send
anonymous usage data about the build tools to Capacitor's makers. It is about your Mac, never the players; answer
No, or run `npx cap telemetry off`.

## 3. Prepare the iPhone project

```sh
npm run sync:ios
```

This stages the iPhone game in `www/` and syncs it, with the pinned Capacitor packages, into the checked-in Xcode project. The iPhone game is the standalone build (`scripts/standalone.mjs`): the web game with the game's own generated ratings, no last-season places or records, and no results or rankings requests. `scripts/check-standalone.mjs` checks it in `www/` and again in `ios/App/App/public/`, and the sync stops if either check fails. `npm run sync:ios:web` copies the web game unchanged, for comparing the two on a simulator; never archive that for the App Store. Swift Package Manager resolves the iOS dependencies when Xcode opens the project. If the icon or splash changes, update the sources in `assets/` and run `npm run assets`. Run `npm run native-config` after changing the privacy manifest.

To check a Release archive without an Apple login, run this from `app/` on a Mac with Xcode 26 or later and the iOS 26 SDK or later:

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath /tmp/Tryline.xcarchive \
  CODE_SIGNING_ALLOWED=NO archive
```

## 4. iPhone: run, then TestFlight

```sh
npx cap open ios
```

In Xcode, select the **App** project, then the **App** target:

1. **Signing & Capabilities** should show the Sign Check Ltd team, bundle ID `ai.signcheck.tryline`, automatic signing and In-App Purchase.
2. **General** should show iPhone, Version 1.0 and Build 1 for the first upload. Check App Store Connect for any previously uploaded builds before selecting a build number.
3. Plug in an iPhone, pick it as the run destination, and press Run. The first time, the phone asks for Developer
   Mode: turn it on in Settings, Privacy & Security, Developer Mode, and let it restart.
4. Check on the phone: it opens sideways, with no status bar; a tackle buzzes; Install Game and Update Game never show;
   a championship survives closing the app from the app switcher; airplane mode still plays.

To upload a build:

1. In App Store Connect, signed in to Sign Check Ltd's account, create the app (My Apps, +, New App): name Tryline
   Rugby Sevens, Bundle ID `ai.signcheck.tryline` (Xcode registers it the first time it signs the app for a phone).
   The answers for the listing, age rating and privacy are in `trylinerugby/store-listing/`.
2. In Xcode, set the run destination to **Any iOS Device (arm64)**, then Product, Archive.
3. When the Organizer opens: Distribute App, App Store Connect, Upload. Keep the defaults.
4. After processing (often 10 to 30 minutes), the build appears in App Store Connect under TestFlight. Add yourself
   and testers under Internal Testing; they install it with Apple's TestFlight app.

Each later upload needs a higher Build number.

### From a phone, with no Mac

The workflow **Tryline to TestFlight** (`.github/workflows/tryline-testflight.yml`) builds the app on GitHub's own Mac, waits for the owner's
approval, then signs it with Apple's cloud-managed certificate and uploads it. Apple picks the next free build number. The testers' build has
the Full Game open and is marked for internal testing only, so it cannot reach the App Store.

Once, by the owner (nobody else should see the key, so never paste it into a chat, an issue or a commit). If Safari hides a menu, tap
Request Desktop Website.

1. App Store Connect, Users and Access, Integrations, App Store Connect API, Team Keys, Generate API Key: any name, access **Admin** (cloud
   signing needs it). The first time, the Account Holder presses Request Access there first. Note the Key ID and the Issuer ID, and download
   the `.p8` file, which Apple gives once.
2. The text of that file: in Files, Downloads, hold it, Rename, change `.p8` to `.txt`, open it, Select All, Copy.
3. This repository on github.com, Settings, Environments, New environment, named `testflight`:
   - Required reviewers: tick it and add your own name. Leave Prevent self-review off, as you start each run yourself. Press **Save protection
     rules**.
   - Deployment branches and tags: Selected branches and tags, Add deployment branch or tag rule, `main`, Add rule.
   - Environment secrets, Add environment secret, three times: `ASC_KEY_ID`, `ASC_ISSUER_ID`, and `ASC_KEY_P8`, the text copied in step 2.
4. Delete the file, and again from Recently Deleted.

Each time: Actions, Tryline to TestFlight, Run workflow (from `main`; testers or release; Version left empty). When the build is made, GitHub
asks for the approval: Review deployments, tick testflight, Approve and deploy. The build shows in TestFlight once Apple has processed it. If it
does not reach your phone, open the app in App Store Connect, TestFlight, your internal group, Add Builds.

- Approve within a day: the archive is kept no longer. After that, open the run, Cancel workflow, and start a new one; Re-run cannot bring it back.
- Once Apple has approved a version it takes no more builds of it, and the run says so. Run it again with Version set higher, such as `1.1`, then
  raise `MARKETING_VERSION` in the Xcode project, in both places, so the next run needs nothing typed.
- For that day anyone signed in to GitHub can download the unsigned archive from the run's page. It holds nothing this public repository does not.

To take the access away, revoke the key in App Store Connect.

## 5. Android (phase 2): run, then internal testing

Not part of the iPhone launch. When phase 2 starts, create the Android project once, then open it:

```sh
npx cap add android
npm run native-config
npm run assets-android
npx cap sync
npx cap open android
```

Commit the new `android/` folder. Then:

1. Let Android Studio finish its Gradle sync (the first one downloads a lot).
2. Plug in an Android phone with USB debugging on (Settings, About phone, tap Build number seven times, then
   Developer options, USB debugging), pick it, and press Run. Check the same things as on the iPhone, and that Back
   pauses a match and closes cards.
3. For Google Play: Build, Generate Signed App Bundle or APK, Android App Bundle. Create an upload key when asked and
   keep the `.jks` file and its passwords somewhere safe outside this repository (`.gitignore` keeps keys out).
4. In the Play Console, create the app, then Testing, Internal testing, Create new release, and upload the `.aab` from
   `android/app/release/`. Let Google manage the app signing key (Play App Signing).

Each later upload needs a higher `versionCode` in `android/app/build.gradle` (and usually a new `versionName`). The Play
Console answers (target audience, Families policy, Data safety) are in `trylinerugby/store-listing/`.

## Every update after that

```sh
cd games && git pull
cd app && npm ci && npm run sync:ios
```

`npm run sync:ios` stages the current game's standalone build in `www/` and the iPhone project, and checks it in both. Then raise the build number and
upload as in step 4 (and step 5 once Android is out).

## What the app does differently

All in `trylinerugby/src/native.js` (the landscape and the backup setting in `scripts/native-config.mjs`), and none of
it runs in a browser:

- No service worker, and no Install Game, Update Game or Offline Ready: the app carries its files. How to Play is the
  same picture of the controls as on the website.
- Landscape only, either way up, and no status bar (Android's navigation bar hides too, and comes back with a swipe).
  The native projects set the landscape, so the game turns with the phone; nothing locks one side at run time. Matches
  skip the website's fullscreen request.
- Haptics through the phone's own engine, as WKWebView has no vibration: light, medium or heavy by the moment.
- The save (`tryline.v1`) is copied into the app's own storage (Preferences) after every save and put back at start if
  the web view's storage was cleared, which iOS can do when the phone runs short of space. On Android (phase 2) it is
  kept out of Google's cloud backup.
- Android's Back pauses and resumes a match, works each card's and screen's Back, and on the home menu puts the app
  in the background.
- The typefaces come with the game (`trylinerugby/fonts/`, Open Font License), so nothing is fetched from Google, on
  the web or in the app.
- Safe areas: the game's CSS keeps clear of the notch and the home indicator, and Capacitor's SystemBars (in
  `capacitor.config.json`) passes Android's insets through.

`node tools/native.mjs` in `trylinerugby/` checks all of this with a stand-in for Capacitor, and that the web build is
unchanged; `node tools/check.mjs` runs it with the rest.

## If something goes wrong

- `npx cap doctor` reports version mismatches.
- Xcode cannot find packages: File, Packages, Reset Package Caches.
- A change to the game does not show: run `npm run sync` again.
- After changing Capacitor's version in `package.json`, run `npx cap sync`, then `npm run native-config`, and replace
  the fixtures in `trylinerugby/tools/fixtures/native/` (their README says how).
