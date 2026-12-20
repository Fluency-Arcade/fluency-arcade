import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";

import { envText } from "@/lib/envText";

import { authClient } from "./authClient";

/**
 * Google's iOS client id, empty until one is set up; without it, Google on
 * iPhone stays the browser sheet (`signInButtons`).
 */
export const GOOGLE_IOS_CLIENT_ID = envText(
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  "",
);

// Client ids are public; Google issues the app's ID tokens for the web
// client, which the server already checks them against (ADR 0006).
GoogleSignin.configure({
  webClientId: envText(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID, ""),
  iosClientId: GOOGLE_IOS_CLIENT_ID,
});

/**
 * Apple's native sheet, with the name and email scopes and a nonce Apple puts
 * in the identity token hashed (SHA-256), which the server checks against the
 * raw one. Resolves true when sign-in failed; closing the sheet is no error.
 */
export async function signInWithApple(): Promise<boolean> {
  const nonce = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    nonce,
  );

  let credential: AppleAuthentication.AppleAuthenticationCredential;

  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashed,
    });
  } catch (e) {
    if (
      e instanceof Error &&
      "code" in e &&
      e.code === "ERR_REQUEST_CANCELED"
    ) {
      return false;
    }

    throw e;
  }

  if (credential.identityToken == null) {
    return true;
  }

  // Apple gives the name only here, at the first sign-in, never in the token.
  const { givenName, familyName } = credential.fullName ?? {};
  const { error } = await authClient.signIn.social({
    provider: "apple",
    idToken: {
      token: credential.identityToken,
      nonce,
      user: {
        name: {
          firstName: givenName ?? undefined,
          lastName: familyName ?? undefined,
        },
      },
    },
  });

  return error != null;
}

/**
 * Google's native account picker. Resolves true when sign-in failed; closing
 * the picker is no error.
 */
export async function signInWithGoogle(): Promise<boolean> {
  await GoogleSignin.hasPlayServices();

  const response = await GoogleSignin.signIn();

  if (response.type === "cancelled") {
    return false;
  }

  // The app keeps its own session, never Google's: forgetting the account
  // now makes the next sign-in open the picker again, even after this one
  // fails or the session ends without SIGN OUT.
  await signOutOfGoogle();

  if (response.data.idToken == null) {
    return true;
  }

  const { error } = await authClient.signIn.social({
    provider: "google",
    idToken: { token: response.data.idToken },
  });

  return error != null;
}

/**
 * Forgets the Google account the picker chose, so the next sign-in opens the
 * picker again instead of signing straight back in to it.
 */
async function signOutOfGoogle() {
  try {
    await GoogleSignin.signOut();
  } catch {
    // Nothing to forget; at worst the next sign-in skips the picker.
  }
}
