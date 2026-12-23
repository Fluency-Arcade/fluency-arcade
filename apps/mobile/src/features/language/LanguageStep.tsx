import { coursesFor, getPackShell } from "@fluency-arcade/core/packs/index";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { PixelButton } from "@/components/ui/PixelButton";
import { authClient } from "@/features/account/authClient";
import { PlayerLangButton } from "@/features/account/PlayerLang";
import { useSettings } from "@/features/settings/SettingsProvider";
import { InterfaceText } from "@/i18n/InterfaceText";
import { goBack } from "@/lib/goBack";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { LogoRise } from "./LogoRise";
import { PackFlag } from "./PackFlag";
import { usePlayerLang } from "./usePlayerLang";

const COLUMNS = 3;
const GAP = 12;
/** The screen's side padding (`Screen`) on both sides. */
const SIDES = 32;
/** The picked tile's offset shadow. */
const LIFT = 6;

/**
 * The language step: the first screen until a language is chosen, and the
 * only place to choose another one (from the hub, with `< BACK`). One flag
 * tile per course for the player language, in its words whatever the
 * chosen course's language (ADR 0037); one course is one tile, centred.
 * A signed-in player changes that language here with I SPEAK, in the
 * corner opposite BACK (#1219).
 */
export function LanguageStep({ withBack = false }: { withBack?: boolean }) {
  const lang = usePlayerLang();

  return (
    <InterfaceText lang={lang}>
      <Step
        withBack={withBack}
        courses={coursesFor(lang).map((pack) => pack.id)}
      />
    </InterfaceText>
  );
}

/**
 * The step's screen: the chosen course picked at first if it is one of
 * `courses`, else the first; CONTINUE remembers the picked pack on the
 * device and opens the hub.
 */
function Step({ withBack, courses }: { withBack: boolean; courses: string[] }) {
  const t = useTranslations();
  const router = useRouter();
  const { packId, choosePack } = useSettings();
  const signedIn = authClient.useSession().data != null;
  // Only the player's own pick is state; until then the chosen pack is
  // picked if it is one of the courses, else the first. A pick from another
  // player language's courses (I SPEAK saved) is dropped.
  const [picked, setPicked] = useState<string | null>(null);
  const kept = picked != null && courses.includes(picked) ? picked : null;
  const value =
    kept ??
    (packId != null && courses.includes(packId) ? packId : courses.at(0));
  const { width } = useWindowDimensions();
  const tileWidth = Math.floor(
    (width - SIDES - LIFT - GAP * (COLUMNS - 1)) / COLUMNS,
  );

  const go = () => {
    if (value == null) {
      return;
    }

    choosePack(value);
    router.dismissTo("/");
  };

  return (
    <Screen>
      {(withBack || signedIn) && (
        <View style={styles.top}>
          {withBack && (
            <PixelButton
              variant="quiet"
              label="<"
              accessibilityLabel={t("nav.backAria")}
              onPress={() => goBack(router, "/")}
              style={styles.back}
            />
          )}
          {signedIn && <PlayerLangButton style={styles.playerLang} />}
        </View>
      )}
      <View style={styles.step}>
        <LogoRise />
        <Text accessibilityRole="header" style={styles.title}>
          {t("nav.languageHeading")}
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("nav.languagesLabel")}
          style={styles.tiles}
        >
          {courses.map((id) => (
            <PackTile
              key={id}
              id={id}
              width={tileWidth}
              on={id === value}
              onPick={setPicked}
            />
          ))}
        </View>
        <PixelButton
          label={t("nav.continue")}
          disabled={value == null}
          onPress={go}
          style={styles.continue}
        />
      </View>
    </Screen>
  );
}

/**
 * One pack's tile: its flag on top, dimmed unless picked; under it a plate
 * with the target language's own name, in its own words, and its name in English.
 */
function PackTile({
  id,
  width,
  on,
  onPick,
}: {
  id: string;
  width: number;
  on: boolean;
  onPick: (id: string) => void;
}) {
  const { target, flag } = getPackShell(id).meta;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={target.name}
      onPress={() => onPick(id)}
      style={[styles.tile, { width }, on && styles.tileOn]}
    >
      <View style={[styles.flag, !on && styles.flagDim]}>
        <PackFlag flag={flag} width={width - 2 * BORDER} />
      </View>
      <Text
        accessibilityLanguage={target.code}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.native,
          { writingDirection: target.dir },
          on && styles.inkText,
        ]}
      >
        {target.nativeName}
      </Text>
      <Text style={[styles.name, on && styles.inkText]}>
        {target.name.toUpperCase()}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row" },
  back: { paddingHorizontal: 12 },
  playerLang: { marginStart: "auto" },
  step: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20 },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 3,
    color: colors.board,
    textAlign: "center",
  },
  tiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    // Room for the picked tile's shadow.
    paddingRight: LIFT,
    paddingBottom: LIFT,
  },
  tile: {
    alignItems: "center",
    paddingBottom: 6,
    backgroundColor: colors.tile,
    borderWidth: BORDER,
    borderColor: colors.muted,
  },
  tileOn: {
    backgroundColor: colors.board,
    borderColor: colors.accent,
    boxShadow: pixelShadow(LIFT, colors.accent),
  },
  flag: { marginBottom: 6 },
  flagDim: { opacity: 0.65 },
  native: {
    paddingHorizontal: 4,
    fontFamily: fonts.words,
    fontSize: 19,
    color: colors.board,
  },
  name: {
    fontFamily: fonts.pixel,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.board,
  },
  inkText: { color: colors.ink },
  continue: { minWidth: 200, marginTop: 8 },
});
