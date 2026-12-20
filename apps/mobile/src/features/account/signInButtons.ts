import {
  type ProviderId,
  PROVIDERS,
} from "@fluency-arcade/core/features/account/providers";

/** Providers with a native sheet on some device. */
export type NativeProvider = Extract<ProviderId, "apple" | "google">;

/**
 * Providers that sign in, and link on the account page, through their own
 * native sheet. Apple has no native
 * sign-in on Android, so it stays the browser sheet there; Google on iPhone
 * needs the iOS client id (`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`).
 */
export function nativeProviders(
  os: "ios" | "android",
  iosGoogleClient: boolean,
): NativeProvider[] {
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
    ...PROVIDERS.filter((p) => !native.some((n) => n === p)).map(
      (provider) => ({
        provider,
        native: false,
      }),
    ),
  ];
}
