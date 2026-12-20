import {
  type ProviderId,
  PROVIDERS,
} from "@fluency-arcade/core/features/account/providers";

/** Providers that sign in through their own native sheet on each platform. */
const NATIVE: Record<"ios" | "android", readonly ProviderId[]> = {
  // Apple has no native sign-in on Android, so it stays the browser sheet.
  ios: ["apple", "google"],
  android: ["google"],
};

/**
 * The sign-in screen's provider buttons, in order: the native ones first,
 * in `NATIVE`'s order, then the rest in `PROVIDERS`' order, which open the
 * provider's page in the browser sheet.
 */
export function signInButtons(os: "ios" | "android") {
  const native = NATIVE[os];

  return [
    ...native.map((provider) => ({ provider, native: true })),
    ...PROVIDERS.filter((p) => !native.includes(p)).map((provider) => ({
      provider,
      native: false,
    })),
  ];
}
