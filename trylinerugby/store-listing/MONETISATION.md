# Monetisation: How the Game Makes Money, and Why Not Ads

Written 11 December 2026 for the owner. It records the pricing decisions and the case against ads, so they are not reopened by accident. The figures are estimates from published benchmarks, with sources at the end. Treat them as orders of magnitude, not forecasts.

## The Model

One free app with one-off unlocks. No ads, no subscriptions, no accounts, no currency and no loot boxes. `store/README.md` has the products and how they are set up.

| Tier | Price | What it adds |
|---|---|---|
| Free | free | Quick Match (your club, its league and the nations), every Skill Game, Kids, Easy and Normal, 2 Players, the Locker, and a career's first season |
| Full Game (`tryline.full`) | £1.99 | Career after its first season, Championship and International modes, Create Team with Name Your Squad, the Professional and International levels, the Legends sides, All Teams, and Add Your Team once it is switched on |
| Super Fan of a partner club (`tryline.fan.<club>`) | £3.99 | Everything in the Full Game, the club's colours and badge on the home, a gold Super Fan trophy, the Supporters' Wall. 50% of what we receive goes to the club |

**Changes of 17 December 2026 (the owner).** Two changes, for the version after 1.0:

- **Career's first season is free.** Career was locked from the first tap, so nobody could try the best reason to pay. Now a new player plays his first league season (five rounds) and sees how it ended; Continue on that screen opens the Unlock card, with the career saved. Start New Career gives another first season.
- **Add Your Team moved from Super Fan to the Full Game.** As part of Super Fan it reached only supporters of a partner club, whose club is in the game already, while the player whose club is missing would have had to buy another club's Super Fan to add his own. It ships switched off (`STORE_IMPORT`) until Pitchero's terms are settled and the privacy answers updated. Super Fan earns us about the same as the Full Game (the club takes half of what we receive), so moving it costs nothing per sale; Super Fan is for the clubs' word of mouth, not margin.

Once bought, it is owned: a non-consumable purchase, Restore Purchases on a new phone, and Family Sharing on.

**Why not a separate free app and paid app.** Apple treats near-identical apps as spam (guideline 4.3), purchases would not carry across from one to the other, and reviews and rankings would be split between two listings. A free download with an unlock does the same job in one app.

## Ads: Not Worth It at This Scale

The question was whether the free tier should carry ads, with the Full Game removing them.

**What ads would earn.** For a game with a real junior audience, the only safe route is non-personalised ads with child treatment on every request: no tracking prompt, no advertising ID, and General-rated ads only. Those sell for less than ordinary ads.

| Input | Planning figure | Range |
|---|---|---|
| UK iOS price per 1,000 ads, ordinary (personalised) | | interstitial $5 to $9, rewarded $7 to $11 |
| The cut for non-personalised, child-safe ads | | 30% to 50% less |
| Effective price per 1,000 ads asked for, after fill | about $3.50 | $1.75 to $6.30 |
| Days a player is active in year one | 3.5 | 2.5 to 5 |
| Ads seen per active day (gentle: one between matches at most every other match, none in Minis, optional rewarded) | 1.5 | 1 to 2.5 |

That comes to **about $180 per 10,000 installs in year one**, with a range of about $40 to $800.

**What the unlock already earns.** £1.99 less VAT and Apple's 15% leaves about £1.41 a sale. If 1% to 1.5% of players buy it, that is **about £140 to £210 per 10,000 installs**, before any Super Fan sales.

So ads would earn roughly what the Full Game already earns, not more. At the installs we expect (hundreds to low tens of thousands in year one), that is tens to a few hundred pounds. AdMob pays nothing until it owes £60, which takes about 4,000 to 5,000 installs.

**What ads would cost.**

- The promise to parents in the listing: "No ads, no tracking, no accounts and no chat".
- The privacy answers. Apple's label would gain Google's data types (device ID, advertising data, product interaction, diagnostics) in place of today's one hosting entry, and Google Play's "No data collected" would go.
- A data protection impact assessment under the ICO's Children's Code, with profiling off by default, and a consent flow for the UK and EU. The ICO put ten popular mobile games under review in December 2025 over children's data and ads.
- Apple's ad rules (2.5.18): ads suited to the 4+ rating, a visible close button, the targeting information shown in the app, and a way to report an ad.
- Engineering: an ad SDK, its privacy manifest, and a native patch, because the Capacitor AdMob plugin does not yet expose AdMob's current age-treatment setting.
- A risk to the unlock. There is no good evidence either way on whether ads push people to buy the unlock or put them off. A plausible range is 20% fewer to 10% more buyers.

**Verdict: no ads.** Look again only if installs pass about 50,000 a year and most players turn out to be adults.

## Launch Order

1. Launch with the Full Game alone if Farnham RUFC has not confirmed its 50% in writing by then (`agreed:false`). LISTING.md has the description for that build.
2. Super Fan goes on sale in the update that sets `agreed:true`, with the "with Super Fan" description.

## Growing Without Ads

- **More partner clubs.** Each is its own Super Fan product, so each club's sales are counted separately. The clubs are also the game's word of mouth.
- **Name Your Squad** (in the Full Game from 1.11): players name the seven shirts of a team they made, and tries and big moments name the player. It gives the £1.99 a reason that is personal to the player.
- **Later, one-off packs** (not built, the owner's call): for example a sevens tournament pack or more Legends, each a non-consumable. Never consumables, a currency or random rewards.

## Owner Calls Still Open

- **An upgrade from Full Game to Super Fan.** Today a Full Game owner pays £3.99 more for Super Fan, £5.98 in all. Apple has no upgrade pricing; the way round it is a second product per club at about £1.99, sold only to Full Game owners. That changes what the club's share is a share of, so it needs the club's agreement too.
- **Prices abroad.** Apple sets every other country's price from the UK one unless changed. Check the US price ($1.99 and $3.99 or near) when the products are made.

## Sources

Ad prices and engagement (retrieved 11 December 2026):

- Mistplay, mobile ad eCPMs (Appodeal Q4 2024 data): https://business.mistplay.com/resources/mobile-ads-ecpm/
- Playio, mobile game eCPM benchmarks 2026: https://blog.playio.co/mobile-game-ecpm-benchmarks-2026
- Usercentrics, consent and revenue in mobile apps (Kraft et al. 2024; Laub et al. 2024): https://usercentrics.com/resources/consent-revenue-mobile-apps-report/
- Adjust, Gaming App Insights Report 2026 (tracking opt-in by genre): https://a.storyblok.com/f/47007/x/20551740ee/gaming-app-insights-report-2026.pdf
- GameAnalytics 2025 retention benchmarks: https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game
- Unity on rewarded ad engagement (2023): https://www.pocketgamer.biz/unity-global-rewarded-ad-engagement-rose-by-32-in-2023/
- Unity on ad quality and churn (2025): https://www.pocketgamer.biz/what-our-data-reveals-about-ad-quality-and-player-churn-in-mobile-games/
- RevenueCat, State of Subscription Apps 2026, gaming: https://www.revenuecat.com/state-of-subscription-apps-2026-gaming
- AdMob payment thresholds: https://support.google.com/admob/answer/2772208

Rules:

- Apple App Review Guidelines (1.3, 2.5.18, 3.1.1, 4.3, 5.1): https://developer.apple.com/app-store/review/guidelines/
- AdMob targeting and age treatment: https://developers.google.com/admob/ios/targeting
- ICO Children's Code, standard 12 (profiling): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/12-profiling/
- ICO on children's privacy in mobile games (December 2025): https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/12/children-s-online-privacy-in-mobile-games-under-spotlight
- App Store Small Business Program: https://developer.apple.com/app-store/small-business-program/
