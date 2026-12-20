import type { ConfigContext, ExpoConfig } from "expo/config";

const GOOGLE_SIGN_IN = "@react-native-google-signin/google-signin";

/** Google's iOS client id (`.env.development`, `.env.production`); public. */
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "";

/**
 * `app.json`, plus the Google sign-in plugin: `app.json` can't read the env
 * files, and the plugin's iOS URL scheme is the iOS client id reversed
 * (`com.googleusercontent.apps.<id>`). Without the id the plugin needs no
 * options and iPhone signs in to Google in the browser sheet.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? "Fluency Arcade",
  slug: config.slug ?? "fluency-arcade",
  plugins: [
    ...(config.plugins ?? []),
    iosClientId === ""
      ? GOOGLE_SIGN_IN
      : [
          GOOGLE_SIGN_IN,
          {
            iosUrlScheme: `com.googleusercontent.apps.${iosClientId.replace(".apps.googleusercontent.com", "")}`,
          },
        ],
  ],
});
