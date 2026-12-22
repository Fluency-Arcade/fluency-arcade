import {
  INTERFACE_LANG_CODES,
  type InterfaceLang,
  interfaceLangInfo,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelDialog } from "@/components/ui/PixelDialog";
import { ToggleRow } from "@/components/ui/ToggleRow";
import { usePlayerLang } from "@/features/language/usePlayerLang";
import { unlessBusy } from "@/lib/unlessBusy";
import { useInFlight } from "@/lib/useInFlight";
import { colors, fonts } from "@/theme/theme";

import { accountStyles } from "./accountStyles";
import { api } from "./api";
import { authClient } from "./authClient";
import { MenuRow } from "./MenuRows";
import { menuStyles } from "./menuStyles";

/** The web's `SpeakingIcon`: a pixel head in profile, and its speech in gold. */
const HEAD_ROWS = [
  "01110000",
  "11111000",
  "11111000",
  "11110000",
  "11111000",
  "01111000",
  "01100000",
] as const;
const SPEECH_ROWS = [
  "00000000",
  "00000001",
  "00000010",
  "00000000",
  "00000010",
  "00000001",
] as const;

/** Saves the account's player language through the server's I SPEAK route: whether it was saved. */
async function changePlayerLang(lang: InterfaceLang): Promise<boolean> {
  try {
    const response = await api("/api/account/player-lang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang }),
    });
    const answer: unknown = await response.json();

    return (
      answer != null &&
      typeof answer === "object" &&
      "saved" in answer &&
      answer.saved === true
    );
  } catch {
    // Offline, or signed out.
    return false;
  }
}

/**
 * I SPEAK's dialog (the web's `PlayerLangDialog`): the player languages,
 * each in its own words, and SAVE. A saved language is read back into the
 * session, then `onSaved` closes the menu.
 */
function PlayerLangDialog({
  lang,
  onSaved,
  onClose,
}: {
  lang: InterfaceLang;
  onSaved: (lang: InterfaceLang) => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const [picked, setPicked] = useState(lang);
  const { busy: saving, start, stop } = useInFlight<true>();
  const [failed, setFailed] = useState(false);
  const { refetch } = authClient.useSession();

  const save = async () => {
    if (!start(true)) {
      return;
    }

    if (!(await changePlayerLang(picked))) {
      setFailed(true);
      stop();

      return;
    }

    // The session's cookie keeps the account for a few minutes: read it afresh.
    await refetch({ query: { disableCookieCache: true } });
    onSaved(picked);
  };

  return (
    <PixelDialog
      title={t("account.playerLang.title")}
      // Open until the save answers: it may then open the language step.
      onClose={unlessBusy(saving != null, onClose)}
    >
      <View style={styles.body}>
        <ToggleRow
          label={t("account.playerLang.label")}
          options={INTERFACE_LANG_CODES.map((code) => ({
            value: code,
            label: interfaceLangInfo(code).ownName,
            lang: code,
          }))}
          value={picked}
          onChange={setPicked}
          onBoard
          cols={2}
        />
        {failed && (
          <Text accessibilityRole="alert" style={styles.failed}>
            {t("account.playerLang.failed")}
          </Text>
        )}
        <View style={accountStyles.actions}>
          <PixelButton
            variant="quiet"
            label={t("account.playerLang.cancel")}
            disabled={saving != null}
            onPress={onClose}
            style={accountStyles.outlined}
            labelStyle={accountStyles.outlinedLabel}
          />
          <PixelButton
            label={
              saving != null
                ? t("account.playerLang.saving")
                : t("account.playerLang.save")
            }
            disabled={saving != null}
            onPress={() => void save()}
            labelStyle={styles.saveLabel}
          />
        </View>
      </View>
    </PixelDialog>
  );
}

/**
 * I SPEAK and the player language in its own words (the web's
 * `PlayerLangRow`), opening its dialog over the menu.
 */
export function PlayerLangRow({
  onSaved,
}: {
  onSaved: (lang: InterfaceLang) => void;
}) {
  const t = useTranslations();
  const lang = usePlayerLang();
  const [open, setOpen] = useState(false);
  const { ownName } = interfaceLangInfo(lang);

  return (
    <>
      <MenuRow
        mark={
          <View>
            <PixelArt rows={HEAD_ROWS} px={2} color={colors.ink} />
            <View style={styles.speech}>
              <PixelArt rows={SPEECH_ROWS} px={2} color={colors.accent} />
            </View>
          </View>
        }
        name={t("account.menu.playerLang")}
        value={
          <Text
            accessibilityLanguage={lang}
            numberOfLines={1}
            style={menuStyles.langValue}
          >
            {ownName}
          </Text>
        }
        label={t("account.menu.playerLangAria", { language: ownName })}
        onPress={() => setOpen(true)}
      />
      {open && (
        <PlayerLangDialog
          lang={lang}
          onSaved={(saved) => {
            setOpen(false);
            onSaved(saved);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  speech: { position: "absolute", top: 0, left: 0 },
  body: { gap: 14, padding: 16 },
  failed: { fontFamily: fonts.words, fontSize: 15, color: colors.rivalInk },
  saveLabel: { fontSize: 16 },
});
