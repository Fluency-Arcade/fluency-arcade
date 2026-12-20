import { type ProviderId } from "@fluency-arcade/core/features/account/providers";
import { GoogleSigninButton } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from "expo-apple-authentication";
import { openBrowserAsync } from "expo-web-browser";
import { type ReactNode, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { BORDER, colors, fonts } from "@/theme/theme";

import { API_URL, authClient } from "./authClient";
import { EmailSignIn } from "./EmailSignIn";
import { GOOGLE_IOS_CLIENT_ID, signInNatively } from "./nativeSignIn";
import { signInButtons } from "./signInButtons";

const BUTTONS = signInButtons(
  Platform.OS === "ios" ? "ios" : "android",
  GOOGLE_IOS_CLIENT_ID !== "",
);

/** A provider's page in the system browser sheet; resolves true when it failed. */
async function signInInBrowser(provider: ProviderId) {
  const { error } = await authClient.signIn.social({
    provider,
    callbackURL: "/",
  });

  // Closing the browser sheet is no error: the player stays here.
  return error != null;
}

/** One of the consent line's links, which opens the web app's page in the browser sheet. */
const legalLink = (path: "/terms" | "/privacy") =>
  function LegalLink(chunks: ReactNode) {
    return (
      <Text
        accessibilityRole="link"
        onPress={() => void openBrowserAsync(`${API_URL}${path}`)}
        style={styles.link}
      >
        {chunks}
      </Text>
    );
  };

/** The consent line under the providers, with the Terms and the Privacy Policy linked. */
function Consent() {
  const t = useTranslations();

  return (
    <Text style={styles.consent}>
      {t.rich("legal.consent", {
        terms: legalLink("/terms"),
        privacy: legalLink("/privacy"),
      })}
    </Text>
  );
}

/**
 * One provider's button: Apple's or Google's own where it signs in natively,
 * a pixel button that opens the browser sheet otherwise.
 */
function ProviderButton({
  provider,
  native,
  disabled,
  onChoose,
}: {
  provider: ProviderId;
  native: boolean;
  disabled: boolean;
  onChoose: (signIn: () => Promise<boolean>) => void;
}) {
  const t = useTranslations();

  if (native && provider === "apple") {
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
        cornerRadius={0}
        style={styles.apple}
        onPress={() => onChoose(() => signInNatively("apple"))}
      />
    );
  }

  if (native && provider === "google") {
    return (
      <GoogleSigninButton
        size={GoogleSigninButton.Size.Wide}
        color="dark"
        disabled={disabled}
        style={styles.google}
        onPress={() => onChoose(() => signInNatively("google"))}
      />
    );
  }

  return (
    <PixelButton
      label={t("account.continueWith", {
        provider: t(`account.providers.${provider}`),
      }).toUpperCase()}
      disabled={disabled}
      onPress={() => onChoose(() => signInInBrowser(provider))}
      labelStyle={styles.providerLabel}
    />
  );
}

/**
 * Sign-in, the only screen a signed-out player reaches (the app has no
 * guests): one button per OAuth provider (`signInButtons`), a thin "or" line, the email and
 * password form (`EmailSignIn`) and the consent line. Apple shows
 * here even where the web hides it (`shownProviders`): the release app talks
 * to the live server, which has Apple set up, and a dev build against a local
 * server without Apple's keys shows a button that fails (accepted on #660).
 * Apple on iPhone and Google (on iPhone once it has its iOS client id) sign
 * in through their own native sheets and
 * buttons, which their brand rules keep unaltered, so they are the screen's
 * only controls not in pixel style; Apple on Android, and Google on iPhone
 * without its client id, open the provider's page in the system browser
 * sheet. Once the session is in, the protected routes open the
 * first screen.
 */
export function SignIn() {
  const t = useTranslations();
  const [busy, setBusy] = useState<ProviderId | null>(null);
  const [failed, setFailed] = useState(false);

  const choose = async (
    provider: ProviderId,
    signIn: () => Promise<boolean>,
  ) => {
    // Apple's button has no disabled state, so a second tap ends here.
    if (busy != null) {
      return;
    }

    setBusy(provider);
    setFailed(false);

    try {
      setFailed(await signIn());
    } catch {
      // Offline, or the server can't be reached.
      setFailed(true);
    }

    setBusy(null);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.panel}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text accessibilityRole="header" style={styles.title}>
          {t("account.panelTitle")}
        </Text>
        <Text style={styles.body}>{t("account.appPanelBody")}</Text>
        <View style={styles.providers}>
          {BUTTONS.map(({ provider, native }) => (
            <ProviderButton
              key={provider}
              provider={provider}
              native={native}
              disabled={busy != null}
              onChoose={(signIn) => void choose(provider, signIn)}
            />
          ))}
        </View>
        {failed && (
          <Text accessibilityRole="alert" style={styles.error}>
            {t("account.signInFailed")}
          </Text>
        )}
        <View style={styles.or}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>{t("account.email.or")}</Text>
          <View style={styles.orLine} />
        </View>
        <EmailSignIn />
        <Consent />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Room for the buttons' shadows.
  panel: { gap: 18, paddingTop: 28, paddingRight: 8, paddingBottom: 24 },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 34,
    letterSpacing: 3,
    color: colors.board,
  },
  body: { fontFamily: fonts.words, fontSize: 17, color: colors.board },
  providers: { gap: 14 },
  providerLabel: { fontSize: 18, letterSpacing: 1 },
  // Each as wide as a pixel button's face inside its dark border, and as tall
  // as the button (Apple asks for at least 30). Google's button has that
  // inset of its own.
  apple: { height: 48, marginHorizontal: BORDER },
  google: { width: "100%", height: 48 },
  error: { fontFamily: fonts.words, fontSize: 16, color: colors.accent },
  or: { flexDirection: "row", alignItems: "center", gap: 12 },
  orLine: { flex: 1, height: 2, backgroundColor: colors.muted },
  orText: { fontFamily: fonts.pixel, fontSize: 14, color: colors.line },
  consent: { fontFamily: fonts.words, fontSize: 14, color: colors.line },
  link: { color: colors.player, textDecorationLine: "underline" },
});
