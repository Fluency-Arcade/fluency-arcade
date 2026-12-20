import {
  type ProviderId,
  PROVIDERS,
} from "@fluency-arcade/core/features/account/providers";

/**
 * Providers that sign in through their own native sheet. Apple has no native
 * sign-in on Android, so it stays the browser sheet there; Google on iPhone
 * needs the iOS client id (`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`).
 */
function nativeProviders(
  os: "ios" | "android",
  iosGoogleClient: boolean,
): ProviderId[] {
  if (os === "android") {
    return ["google"];
  }

  return iosGoogleClient ? ["apple", "google"] : ["apple"];
}

/**
 * The sign-in screen's provider buttons, in order: the native ones first,
 * then the rest in `PROVIDERS`' order, which open the provider's page in the
 * browser sheet.
 */
export function signInButtons(os: "ios" | "android", iosGoogleClient: boolean) {
  const native = nativeProviders(os, iosGoogleClient);

  return [
    ...native.map((provider) => ({ provider, native: true })),
    ...PROVIDERS.filter((p) => !native.includes(p)).map((provider) => ({
      provider,
      native: false,
    })),
  ];
}
