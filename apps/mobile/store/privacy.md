# Privacy, Data safety and age rating

Drafts of the answers for App Store Connect's **App Privacy** and **Age Rating** and Google Play Console's **Data safety**, **Content rating** and **Target audience**, for the app as it is now: sign-in required, crash reporting and SEND FEEDBACK (Sentry), content updates (Expo Updates), no ads, no tracking, no purchases. They follow the Privacy Policy (https://www.fluencyarcade.com/privacy), which lists every piece of data and its processor.

**Redo these answers when anything new reaches the app**: ads, analytics, purchases, a new sign-in provider, a new processor, chat or anything players send each other. A store's answers must match the app it reviews. When an SDK is added or updated, read the collected data types in its privacy manifest too, not only its required-reason APIs. The delete-account URL must keep working for a visitor who isn't signed in: Google's reviewer opens it signed out.

## Apple: App Privacy

**Do you or your third-party partners collect data from this app?** Yes.

**Tracking:** No. The app doesn't link its data with other companies' data for advertising, and doesn't share it with data brokers.

Apple asks once per data type, for everything the app and its SDKs collect. Each row merges the game's own collection with what the SDKs in the app declare in their privacy manifests (`NSPrivacyCollectedDataTypes`): Google Sign-In for iOS 10.1.0 (the native Google sheet), Sentry and Expo Updates. A type is linked when any of them links it, and lists every purpose any of them gives.

| Data type | Who collects it | Linked to the user | Used for tracking | Purposes |
| --- | --- | --- | --- | --- |
| Contact Info › Name | The game (from Apple or Google at sign-in); Google Sign-In | Yes | No | App Functionality |
| Contact Info › Email Address | The game; Google Sign-In | Yes | No | App Functionality |
| Contact Info › Phone Number | Google Sign-In (the game never receives it) | Yes | No | App Functionality |
| Location › Coarse Location | Google Sign-In (estimated from the IP address, for fraud prevention) | Yes | No | App Functionality |
| Identifiers › User ID | The game (the account id); Google Sign-In | Yes | No | App Functionality, Analytics |
| Identifiers › Device ID | Google Sign-In (linked); Expo Updates' random install id (not linked) | Yes | No | App Functionality, Analytics |
| Usage Data › Product Interaction | The game (games played, rounds, scores) | Yes | No | App Functionality |
| Usage Data › Other Usage Data | Google Sign-In | Yes | No | Analytics |
| User Content › Customer Support | The game (the message sent from the account menu's SEND FEEDBACK, to Sentry with the account id) | Yes | No | App Functionality |
| Diagnostics › Crash Data | Sentry, with the account id (linked); Expo Updates, a failed launch's error (not linked) | Yes | No | App Functionality |
| Diagnostics › Other Diagnostic Data | Sentry's error reports: app version, device model and system | Yes | No | App Functionality |
| Other Data › Other Data Types | The game (word history: answers, times, study ratings); Google Sign-In | Yes | No | App Functionality, Analytics |

The Analytics purposes are Google Sign-In's own (Google's analytics of its SDK); the game itself runs no analytics. Sentry's manifest also declares Performance Data, but the app turns on no tracing (`Sentry.init` sets no `tracesSampleRate`), so it sends none and the label leaves it out. Expo's own answers for Expo Updates are on https://docs.expo.dev/regulatory-compliance/data-and-privacy-protection/; Google's for its SDK on https://developers.google.com/identity/sign-in/ios/app-privacy.

Not collected: precise location, contacts, photos, audio (the app never asks for the microphone), health, financial info, browsing or search history, purchases, sensitive info. Speech is the device's own voices on the device; nothing is sent.

**Check these against Xcode's privacy report** at the first TestFlight archive (`docs/mobile-release.md`, iOS step 4): it merges every SDK's `NSPrivacyCollectedDataTypes`, so a type or purpose in the report that isn't in this table means an SDK was added or updated. When an SDK is added or updated, read its manifest's collected data types, not only its required-reason APIs.

## Google Play: Data safety

**Does your app collect or share any of the required user data types?** Yes.
On Android, Google sign-in goes through Google Play services and Credential Manager (`@react-native-google-signin/google-signin`), not the iOS SDK. Before submitting, check its entry in Google's Play SDK Index (or Google's Data safety guidance for Google Play services) and add any data it says apps must declare; the rows below are the game's own, Sentry's and Expo's.

**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS only).
**Do you provide a way for users to request that their data is deleted?** Yes: in the app (account menu › ACCOUNT › DELETE ACCOUNT) and on the web.
**Delete account URL:** https://www.fluencyarcade.com/privacy#deleting-your-data (the Privacy Policy's **Keeping and deleting your data**, which names the app and gives the steps: in the app, on the website's account page, or by email; `/account` itself sends a signed-out visitor to the hub)

| Data type | Collected | Shared | Optional | Purpose |
| --- | --- | --- | --- | --- |
| Personal info › Name | Yes | No | Yes (only from Apple or Google sign-in; an email account is named Player) | App functionality, Account management |
| Personal info › Email address | Yes | No | No | App functionality, Account management |
| Personal info › User IDs | Yes | No | No | App functionality, Account management |
| App activity › App interactions | Yes (games, rounds, scores) | No | No | App functionality |
| App activity › Other user-generated content | Yes (answers typed in games; SEND FEEDBACK's message, to Sentry) | No | No | App functionality |
| App info and performance › Crash logs | Yes (Sentry, Expo Updates) | No | No | App functionality |
| App info and performance › Diagnostics | Yes (Sentry's error reports) | No | No | App functionality |
| Device or other IDs | Yes (Expo Updates' install id) | No | No | App functionality |

"Shared" is No for all: Sentry, Expo, Neon, Vercel and Resend process the data for the game as service providers, which Google doesn't count as sharing. No data is collected for advertising or analytics.

## Age rating

What the app shows: no ads, no chat or user-to-user contact, no user-generated content shown to others, no purchases, no gambling, no location sharing, no unrestricted web access (the browser sheet opens only the game's own Credits, Privacy Policy and Terms). One game has mild cartoon violence and a spooky setting: in **Wordbies**, pixel-art cartoon zombies (grey skin, red mouths) walk through a graveyard at night, among tombstones and a cross, towards Stik, the game's little joystick robot. A typed answer knocks a Wordbie out (no blood or gore); one that reaches Stik breaks one of the player's hearts.

- **Apple (Age Rating):** Cartoon or Fantasy Violence: **Infrequent/Mild**; Horror/Fear Themes: **Infrequent/Mild**; every other content question None; Unrestricted Web Access No; Gambling No; Contests No; Made for Kids No. Expected rating **9+**.
- **Google Play (IARC questionnaire, category Reference, News or Educational):** violence: yes, fantasy or cartoon violence against non-human characters, mild, no blood; scary or horror content: yes, mild (cartoon zombies in a graveyard); sexuality, language, controlled substances, gambling: no; users interact or exchange content: no; shares location: no; digital purchases: no. Expected ratings: **PEGI 7**, **ESRB Everyone** (Mild Fantasy Violence), **USK 6**; the questionnaire gives the final ones.
- **Google Play (Target audience):** 13 and over (13–15, 16–17, 18+). The Privacy Policy says the game isn't directed at children under 13, so leave the under-13 groups unticked; that keeps the app out of the Designed for Families programme. **Appeals to children:** No.
