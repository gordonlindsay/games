# TryLine achievements

Run `node scripts/achievement-catalogue.mjs` from app to list the 23 definitions. Each tier is a separate standard achievement. Mark the four secrets hidden in both consoles. All progress stays in the game save. The sync button reports completed IDs to the current account only when tapped. Retrying includes all earned IDs.

## iOS
Create the identifiers in App Store Connect and enable Game Center on the app identifier and Xcode target. Refresh signing profiles. Set the boolean TryAwardsEnabled in the target Info.plist only once the catalogue is configured. Test reporting and cancellation with a sandbox account.

## Android
Link the signing certificate and application ID in Play Console. Export the Play Games XML strings into app/src/main/res/values using the googleResource names and the actual console IDs. Add com.google.android.gms.games.APP_ID metadata referencing the exported project ID string inside the application element. Verify authentication, cancellation, offline retry and unlock on a Play Games tester account. No store identifiers are fabricated in this checkout.
