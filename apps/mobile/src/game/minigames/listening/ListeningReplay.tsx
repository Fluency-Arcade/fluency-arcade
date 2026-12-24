import type { LangText as LangTextValue } from "@fluency-arcade/core/game/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { ListenIcon } from "./ListenIcon";
import { SlowerIcon } from "./SlowerIcon";

/**
 * REPLAY, which says it again (yellow while Boom calls), beside SLOWER,
 * which says it again slower, in a compact row above the answer (round 66,
 * option A, boards Ar66A*Phone); at HARD (`saidOnce`, #1250) both stay in
 * place, greyed, and do nothing. With no voice for
 * the language, the prompt is written across the row in their place, so
 * the round can still be played. `live`: they work only while it runs.
 * `folded` (Ticket office with the keyboard up, round 74): two square icon buttons beside the
 * answer box, the written prompt on a line of its own over it. `replayAria` names
 * what REPLAY says again, the word unless told.
 */
export function ListeningReplay({
  prompt,
  speaking,
  voiceless,
  live,
  saidOnce = false,
  say,
  saySlower,
  folded = false,
  replayAria,
}: {
  prompt: LangTextValue;
  speaking: boolean;
  voiceless: boolean;
  live: boolean;
  saidOnce?: boolean;
  say: () => void;
  saySlower: () => void;
  folded?: boolean;
  replayAria?: string;
}) {
  const t = useTranslations();
  const canSay = live && !voiceless && !saidOnce;

  if (voiceless) {
    return (
      <View
        style={[
          !folded && styles.row,
          styles.button,
          folded ? styles.ownLine : styles.voiceless,
        ]}
      >
        <LangText t={prompt} numberOfLines={2} style={styles.writtenPrompt} />
      </View>
    );
  }

  return (
    <View style={folded ? styles.foldedRow : styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={replayAria ?? t("listening.replayAria")}
        accessibilityState={{ disabled: !canSay }}
        disabled={!canSay}
        onPress={say}
        style={({ pressed }) => [
          styles.button,
          folded && styles.square,
          speaking && !saidOnce && styles.saying,
          saidOnce && styles.saidOnce,
          pressed && styles.pressed,
        ]}
      >
        <ListenIcon saying={speaking} px={folded ? 2 : 1} color={colors.ink} />
        {!folded && <Text style={styles.label}>{t("listening.replay")}</Text>}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("listening.slowerAria")}
        accessibilityState={{ disabled: !canSay }}
        disabled={!canSay}
        onPress={saySlower}
        style={({ pressed }) => [
          styles.button,
          folded && styles.square,
          saidOnce && styles.saidOnce,
          pressed && styles.pressed,
        ]}
      >
        {folded ? (
          <SlowerIcon px={2} color={colors.ink} />
        ) : (
          <Text style={styles.label}>{t("listening.slower")}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginTop: 10 },
  foldedRow: { flexDirection: "row", gap: 8 },
  // An icon alone, folded beside the box.
  square: { width: 44, paddingHorizontal: 0 },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.ink),
  },
  // While Boom calls.
  saying: { backgroundColor: colors.accent },
  // HARD: as faded as the controls before the first round.
  saidOnce: { opacity: 0.45 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 1.3,
    color: colors.ink,
  },
  voiceless: { alignSelf: "stretch" },
  // Folded, the written prompt takes the whole line over the box.
  ownLine: { width: "100%" },
  // Across the row, wrapping: no fit-to-size in a box sized to its text (#1118).
  writtenPrompt: {
    flex: 1,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
    textAlign: "center",
  },
});
