# Mobile app release

How the mobile app (`apps/mobile`) gets to TestFlight, Google Play and the public stores, and how a content update reaches installed apps. Release builds are made locally on the Mac with Expo's "build locally" steps: no EAS Build, no fastlane, no extra scripts. The store text, screenshots and drafts to paste in live in `apps/mobile/store/`:

| File | What it holds |
| --- | --- |
| `listing.md` | Name, subtitle, descriptions, keywords, categories, URLs, contact email |
| `screenshots/` | `ios/` (6.9" iPhone, 1320×2868), `android/` (phone, 1080×2400) and `feature-graphic.png` (Google Play, 1024×500) |
| `privacy.md` | Apple's App Privacy answers, Google's Data safety, the age-rating and target-audience answers |
| `review-notes.md` | The notes and demo account line for App Review and Play's App access |

Nothing secret is ever committed: signing keys, certificates, passwords and tokens each live where the step that makes them says.

## The order

1. **One-off setup** (below), once.
2. **TestFlight** (internal testing) and **Play internal testing**: the first builds, tried on your own phones.
3. **Play closed test**: a new personal Play account must run a closed test with at least 12 testers opted in for 14 days in a row before it can apply for production. TestFlight external testing can run alongside it (its first build goes through a short Beta App Review).
4. **Public release**: submit for App Review in App Store Connect; in Play Console apply for production access, then roll out a production release.

## One-off setup

### Store accounts (as an individual, in your name)

- **Apple Developer Program** ($99 a year): enrol at [developer.apple.com/programs](https://developer.apple.com/programs/enroll/) as an individual. The App ID `com.fluencyarcade.app` with Sign in with Apple is already made for the web's Apple sign-in (README: Accounts › Sign in with Apple); if not, make it as that section says.
- **Google Play Console** ($25 once): sign up at [play.google.com/console](https://play.google.com/console/signup) as a **personal** account and verify your identity. Personal accounts made after November 2023 need the closed test in **The order**, step 3.

### App records

- **App Store Connect → Apps → +**: platform iOS, name Fluency Arcade, primary language English (U.K.), bundle id `com.fluencyarcade.app`, SKU `fluency-arcade`. Paste `listing.md`, `privacy.md` (App Privacy and Age Rating) and `review-notes.md` (App Review Information) into it. Pricing: Free. Availability: all countries.
- **Play Console → Create app**: name Fluency Arcade, default language English (United Kingdom), App, Free. Fill every item on the dashboard's **Set up your app** list from the same files: App access (`review-notes.md`), Ads (no), Content rating, Target audience and Data safety (`privacy.md`), the store listing (`listing.md`, the screenshots and the feature graphic) and the privacy policy URL. Leave **Play App Signing** on (the default): Google keeps the app signing key and you sign uploads with your own upload key.

### Google sign-in

- **Publish the consent screen**: in Google Cloud Console → Google Auth Platform → Audience, press **Publish app** so any Google account can sign in, not only the test users. The game asks only for the basic scopes (email, profile, openid), so publishing needs no verification.
- **Android clients**: Google lets the Android app sign in only when its package and signing certificate match an Android OAuth client in the same Google Cloud project. Once Play has the app (after the first upload), add two **Android** clients under **Clients → Create client**, package `com.fluencyarcade.app`, one with each SHA-1 from Play Console → **Test and release → App integrity → App signing**: the **app signing key certificate** (installs from Play) and the **upload key certificate** (a release build you install yourself). No id goes into the app.

### Sign in with Apple on the web

The app's native Apple sheet needs no secret, but Apple sign-in on the web and on Android goes through the web's Apple keys: `APPLE_CLIENT_ID` and `APPLE_CLIENT_SECRET` in Vercel's Production environment, made as README: Accounts › Sign in with Apple says. The client secret is a JWT Apple accepts for at most 6 months: set a calendar reminder to make a new one and redeploy before it runs out, or Apple sign-in stops working on the web and on Android.

### Support mailbox

`hello@fluencyarcade.com` is the contact email in both stores and the review notes, so its inbox must be read: Apple and Google write to it about reviews, and players about support.

### Reviewer demo account

Both stores need an account to review a sign-in-only app. On the live site (www.fluencyarcade.com), sign up with email and password as `review@fluencyarcade.com` (username FluencyReview), confirm the email, and play a few games so the Wordbook and study mode have words in them. Type its password into App Store Connect's **Sign-in information** and Play's **App access** only, never into a file.

### Upload key (Android)

Make it once, outside the repo, and back up the file and its passwords (a lost upload key can be reset through Play support, but it takes days):

```sh
mkdir -p ~/keys
keytool -genkeypair -v -keystore ~/keys/fluency-arcade-upload.keystore -alias fluency-arcade-upload -keyalg RSA -keysize 2048 -validity 10000
```

Then add its location and passwords to `~/.gradle/gradle.properties` (your home folder's, never the project's):

```properties
MYAPP_UPLOAD_STORE_FILE=/Users/<you>/keys/fluency-arcade-upload.keystore
MYAPP_UPLOAD_KEY_ALIAS=fluency-arcade-upload
MYAPP_UPLOAD_STORE_PASSWORD=<password>
MYAPP_UPLOAD_KEY_PASSWORD=<password>
```

### Sentry token

A Release build uploads its source maps and debug files to Sentry so crash reports have readable stack traces (README: Mobile app › Crash reports). Make a token in Sentry's **Settings → Auth Tokens** (an organization token for `fluency-arcade`), keep it in your password manager, and export it in the shell that builds: `export SENTRY_AUTH_TOKEN=<token>`. Never put it in a committed file. Without it the build fails at the upload step; `SENTRY_DISABLE_AUTO_UPLOAD=true` builds without uploading, for a local try only.

## Each release

### Version numbers

Set in `apps/mobile/app.json` and committed with the release:

- `ios.buildNumber` and `android.versionCode`: bump both for **every upload**, even a rebuild of the same version (`"2"` and `2`, and so on); a store refuses a number it has seen.
- `version`: bump for **every native change** (a new native library, a config plugin, a native setting such as icons, permissions or the splash screen). It is also the runtime version, so updates published from the new `version` reach only builds with it (see **Content updates**).

### Make the native projects

From `apps/mobile`, on an up-to-date `main` with the version bump committed:

```sh
npx expo prebuild --clean
```

It remakes `ios/` and `android/` from `app.json` (they are not committed). Check that updates are on: `ios/FluencyArcade/Supporting/Expo.plist` has `EXUpdatesEnabled` true and the `u.expo.dev` URL, and `android/app/src/main/AndroidManifest.xml` has `expo.modules.updates.EXPO_UPDATE_URL`.

### iOS: TestFlight

1. Quit Xcode, then from the shell where `SENTRY_AUTH_TOKEN` is exported run `xed ios`: Xcode opens the workspace with the token in its environment, which the build's Sentry step reads.
2. Select the **FluencyArcade** target → **Signing & Capabilities** → **Team**: your paid team (not the Personal Team). Xcode makes the certificate and profile.
3. Pick **Any iOS Device (arm64)** as the run destination, then **Product → Archive** (Archive always builds Release).
4. The first time only, in the Organizer's **Archives**, right-click the archive → **Generate Privacy Report** and compare it with **Privacy manifest** below: every required-reason API category in it should have a reason. If one doesn't, or Apple's email after an upload names a missing reason, add it to `ios.privacyManifests` in `app.json` as Expo's [privacy manifests guide](https://docs.expo.dev/guides/apple-privacy/) shows.
5. **Distribute App → App Store Connect → Distribute**. The build shows in App Store Connect's TestFlight tab after processing (about 15 minutes). The export-compliance question is already answered (`usesNonExemptEncryption: false`: the app uses only HTTPS).
6. In TestFlight, add yourself to an internal group and install with the TestFlight app.

### Privacy manifest

Checked on 21 December 2026 (#507) with an unsigned Release archive of version 1.0.0 (`xcodebuild … archive CODE_SIGNING_ALLOWED=NO`): the archived app holds 22 privacy manifests, its own (React Native's aggregation of the statically linked libraries) and one per library bundle or framework. Between them they declare UserDefaults (CA92.1, C56D.1), FileTimestamp (C617.1, 0A2A.1, 3B52.1), SystemBootTime (35F9.1) and DiskSpace (E174.1, 85F4.1). The required-reason APIs each binary calls: the app binary (with Sentry, expo-updates and the other static libraries) FileTimestamp, SystemBootTime and UserDefaults, all in the app's own manifest; React FileTimestamp, SystemBootTime and UserDefaults, in its own; ExpoFileSystem FileTimestamp, in its own; ReactNativeDependencies and Hermes FileTimestamp, under C617.1. None is undeclared, so `app.json` has no `ios.privacyManifests`. The same manifests' collected data types (`NSPrivacyCollectedDataTypes`: Google Sign-In's eight and Sentry's three) are on Apple's label in `apps/mobile/store/privacy.md`; after adding or updating an SDK, read both parts of its manifest. Xcode's Organizer report, which only the Xcode window makes, wasn't generated; step 4 compares it with this on the first upload.

### Android: Play internal testing

1. Add the release signing to `android/app/build.gradle` (prebuild remakes the file, so do this after every `prebuild --clean`). Inside `signingConfigs`, after `debug { … }`:

   ```groovy
   release {
       if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
           storeFile file(MYAPP_UPLOAD_STORE_FILE)
           storePassword MYAPP_UPLOAD_STORE_PASSWORD
           keyAlias MYAPP_UPLOAD_KEY_ALIAS
           keyPassword MYAPP_UPLOAD_KEY_PASSWORD
       }
   }
   ```

   and in `buildTypes { release { … } }` change `signingConfig signingConfigs.debug` to `signingConfig signingConfigs.release`.

2. Build the bundle, with `SENTRY_AUTH_TOKEN` exported and `ANDROID_HOME` pointing at Android Studio's SDK (`export ANDROID_HOME=~/Library/Android/sdk`):

   ```sh
   cd android
   ./gradlew app:bundleRelease
   ```

   The bundle is `android/app/build/outputs/bundle/release/app-release.aab`.

3. Play Console → **Test and release → Testing → Internal testing → Create new release**, upload the `.aab`, name the release after `version` (build `versionCode`), and roll it out. Add your Google account to the testers list and install from the opt-in link.

### Closed test and production

- **Play closed test**: **Testing → Closed testing → Create track**, promote the internal release to it, add at least 12 testers (an email list or a Google Group) and send them the opt-in link. After 14 days with 12 opted in, **Apply for production** on the dashboard answers a few questions about the test; once granted, promote the release to **Production**.
- **App Store**: on the app's version page, pick the TestFlight build, check the listing and **Add for Review**, then **Submit**. Choose to release it by hand or automatically once approved.

## Content updates

Pack content and other JavaScript-only changes reach installed apps through Expo Updates (`expo-updates` with EAS Update, Expo's free plan), without a store release. A Release build asks for an update on the `production` channel at launch and, when one is there, downloads it and runs it from the next launch (Expo's default: no prompt). `app.json` sets this up: `updates.url` and `extra.eas.projectId` (the Expo project `@malton108/fluency-arcade`), the channel in `updates.requestHeaders`, and `runtimeVersion` with the `appVersion` policy, so an update only reaches builds with the same `version`. A development build always runs Metro's bundle.

Once, already done: the Expo account and project, `npx eas-cli login`, `npx eas-cli update:configure` and `npx eas-cli channel:create production`, all from `apps/mobile`.

Updates publish themselves: every merge to `main` runs the **Mobile app update** workflow (`.github/workflows/mobile-update.yml`), which runs `eas update --channel production --environment production` from `apps/mobile` with the commit subject as its message, so phones match the site with no step from Matt. It runs on every merge, not only content ones; the `appVersion` policy keeps each update to builds of the same `version`. A failed run shows as a failed run on `main` and is not retried; the next merge publishes again. Merges close together publish one after another, and each run publishes `main` as it is when the run starts, so an older update never lands after a newer one.

The workflow signs in to Expo with the `EXPO_TOKEN` repository secret. To make it again (a new token, or after revoking one): create an access token at expo.dev under **Account settings → Access tokens**, then `gh secret set EXPO_TOKEN` from the repo and paste it.

To roll back, list the updates and republish an earlier one, from `apps/mobile`:

```sh
npx eas-cli update:list --branch production
npx eas-cli update:republish --group <group id> --message "Roll back to <commit subject>"
```

Phones download the republished update on their next launch and run it from the launch after. The next merge publishes over it, so revert the bad change on `main` too.

The update's bundle reads its `EXPO_PUBLIC_` values (the API URL, the Google client ids and the Sentry DSN) from the Expo project's `production` environment, not from `.env.production`: with `--environment`, `eas update` ignores the `.env` files. That environment holds a copy of `.env.production`; after changing that file, copy it again with `npx eas-cli env:push production --path .env.production --force`, and check it with `npx eas-cli env:list production`. `env:push` only adds and overwrites: a key removed from `.env.production` also needs `npx eas-cli env:delete production --variable-name <NAME>`.

A Release build only gets updates when its native project was made from the current `app.json`: `expo run` makes `apps/mobile/ios` and `apps/mobile/android` only when they are missing, and a folder made before updates were on keeps them off with no warning. So after any change to `app.json`, run `npx expo prebuild --clean` from `apps/mobile` before the next Release build, then check `Expo.plist` and `AndroidManifest.xml` as **Make the native projects** says.

A native change needs a new store build instead of an update: a new native library, a config plugin, or a native setting in `app.json` (icons, permissions, the splash screen). Each of those bumps `version` in `app.json` (see **Version numbers**), which also cuts updates off from builds with the old version: from that merge on, the published updates reach only builds of the new `version`.

## When the app changes

Check every claim in `apps/mobile/store/listing.md` against the mobile app, not the website, and redo it when the app gets a new course, interface language or game. Redo the store answers in `apps/mobile/store/privacy.md` when anything new reaches the app that collects, shares or shows data (ads, analytics, purchases, a new sign-in provider or processor, chat), and the screenshots when a screen in them changes a lot.
