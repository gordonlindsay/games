# Privacy: Tryline Rugby Sevens

Your rugby profile, scores and saved games stay on your device. The game has no account, ads or analytics. The iPhone app sends nothing of its own over the internet. On the web, when the game checks for rugby results, its host records the internet address used for the request. A grown-up can also choose to email us.

Last updated 20 December 2026. This covers the app from the App Store, the Android app once it is on Google Play, and the game on the web.

## What the game keeps

Settings, the teams you make (and any names you give their players), your championship, your Trophy Cabinet, your career (including the optional first name you give your player, your player's look and whether the career is Men or Women), your profile (a first name or nickname for the player and the age group, Mini, Junior or Adult, if you give them when the game first starts or later, the look of your player, including whether the player is male or female, which sets whether you play Men's or Women's teams, and your club; earlier versions asked for a gender, Male, Female or Not Say, and a saved game keeps that answer until you change your player), any league you import and the unlocks you have bought are saved on this device: in the browser's storage under the name `tryline.v1`, or in the app's own storage. Anything you type, such as a team name, stays there too. If more than one person plays on the same device, each player's game is kept the same way, the one being played under `tryline.v1` and each of the others under `tryline.p.` and a short number, with the list of players under `tryline.players`; the first time a second player is added, a copy of the game as it was is kept under `tryline.v1.before-players`, as a safety copy of that first player's game. If a player's game cannot be read when the game starts, the unreadable copy is set aside under `tryline.v1.broken.` and that player's short number, and a list of players that cannot be read is set aside under `tryline.players.bad`. Removing a player in Manage Players deletes that player's game from the device, with the safety copy if it is theirs and anything set aside of theirs. If a union in another language is picked during the setup, the game keeps that union (not the name) in the browser tab's own session storage under `tryline.setup` while the page loads again in that language, until the setup ends or the tab is closed. The game never sends any of it anywhere, and we never receive it. On an iPhone, like any app's storage, it is part of the phone's own backup (iCloud, or a computer) if you use one, so it moves to a new iPhone with the rest. Deleting the app, or clearing the browser's data for the game's site, removes it from the device.

## What the game does not do

- No ads.
- No analytics, and no tracking of any kind.
- No accounts, no sign-in, no chat, and no way to contact other players.
- No subscriptions.
- It never asks for your location, camera, microphone or contacts.

## Purchases

The app is free to download. Full Game is a one-off unlock. Super Fan is only offered for clubs that have agreed to take part. Purchases go through the App Store (or Google Play, for the Android app). Apple or Google takes the payment under its own privacy policy: the game never sees your name, email, card or store account. The game keeps only a note of which unlocks you have, on the device. Restore Purchases asks the App Store or Google Play for them again.

Every purchase, and Restore Purchases, starts with the grown-up check. If your child's account needs your approval to buy (Ask to Buy on Apple, purchase approvals in Google Family Link), that still applies.

## Super Fan

Super Fan supports a partner club: before you buy, the game states the share of what we receive for each Super Fan unlock that goes to the club. We count each club's unlocks from the sales reports Apple and Google send us. Those reports say how many of each unlock sold and what we were paid for them, not who bought them. Neither we nor the club learn who you are.

## Supporters' Wall

A grown-up with Super Fan, aged 18 or over, can ask to have a name shown on their club's Supporters' Wall, on our Super Fan page. In the app, Join the Supporters' Wall comes after the grown-up check and a question that you are 18 or over. You type the name as you want it shown (a first name and a town, or a first name and an initial), and Continue opens your own email app with the request written out to support@signcheck.ai. The game sends nothing itself, and it keeps nothing you typed: the field is emptied when the card closes.

Requests to join the wall arrive by email. Sign Check Ltd checks each one by hand and keeps only the name and the club, to publish them on the Super Fan page; once the name is up, or we decide not to list it, we delete the email. We never list a child, or anything but a first name with a town or an initial. To have a name taken off, email support@signcheck.ai at any time and we will remove it from the page. The page is published from a public code repository on GitHub, so its earlier versions, with any name that was on them, can still be read in that repository's history after a name comes off the page.

## Going online

Once loaded, the game plays offline. When it is online it fetches only its own files, from the site it came from, to load and to update itself. The app has its files built in, and updates come through the App Store or Google Play.

The iPhone app uses the game's own team ratings and has no real results or rankings, so it reads neither of the two files below and makes no request of its own. Only buying or restoring an unlock goes online, through the App Store.

The web version also reads one small file, `ratings.json`, when it starts and is online. It holds the national teams' ratings. It comes only from the game's own site, and nothing about the player is sent with the request. Offline, the game uses the last copy kept on the device and sends nothing. If it is missing or looks wrong, the game uses the ratings it already carries. The game never contacts a rankings service or any other third party for ratings.

The web version also reads one file of real results, `results.json`, when it starts and is online. It holds each club's and country's latest result, its league place and the week's Form. It comes only from the game's own site, and nothing about the player is sent with the request: no cookies, no account, no device details. GitHub Pages records and stores the IP address used to request the file for security. We do not send your game profile or scores with it. GitHub also logs IP addresses when you visit the game's web pages. Offline, the game uses the last copy kept on the device and sends nothing. If it is missing or looks wrong, the game shows no results. The game never contacts Pitchero, Wikipedia, World Rugby or any other third party for results.

Its two typefaces come with the game, on the web and in the app. It never loads fonts from Google Fonts or any other site.

## Add Your Team

Add Your Team, the import of a club and its league, is not in the app yet; when it is, it comes with Full Game. A grown-up check comes first. In the app it fetches the club or tournament page you paste and, if it needs them, up to two pages that page links to on the same site (its table and fixtures). That site receives those requests and your device's internet address, as any website you visit does; nothing about you or your child is sent with them.

On the web, the link you paste is sent instead to the game's own import service, which fetches the page (and up to two pages it links to on the same site) and sends back only club and team names, shirt colours and table numbers, never the page itself. The service is hosted by Vercel and, like any website, receives your device's internet address (Vercel's own request logs may record that address for a short time, but never the link); nothing about you or your child is sent with the link, and nothing is stored or logged by the game: not the link, not your address.

It keeps only the team and competition details it needs, such as team names and fixtures, on your device. It never keeps any person's name, photo or contact details.

## The grown-up check

Anything that leaves the game or costs money first asks a grown-up to answer a multiplication written out in words: a purchase, Restore Purchases, Get the App, the privacy and support pages, installing the web version, Add Your Team and the Supporters' Wall. After two wrong answers in a row it waits before it takes another, so tapping at random does not get past it. In the app the wait is kept on the device, under `tryline.gate`, so closing the app does not skip it.

## Your information

Your player profile and game progress, and those of anyone else who plays on the same device, stay on your device and in any backup you choose to make. GitHub handles the web version's security logs described above. To remove everything it keeps, delete the app or clear the site's data in your browser. The one exception is a name on a Supporters' Wall, which you asked us to show: email support@signcheck.ai to see or change it, or to take it off the page (earlier versions of the page stay readable, as Supporters' Wall says).

## Contact

Tryline Rugby Sevens is made by Sign Check Ltd, a company registered in England and Wales, company number 17349625. Registered office: 6 Aveley Lane, Farnham, United Kingdom, GU9 8PN. Questions about privacy: support@signcheck.ai.
