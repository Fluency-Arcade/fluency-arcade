import type { LangText as LangTextValue } from "@fluency-arcade/core/game/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { ListenIcon } from "./ListenIcon";

/**
 * REPLAY, which says it again (yellow while Boom calls), beside SLOWER,
 * which says it again slower, in a compact row of their own above the
 * answer box (round 66, option A, boards Ar66A*Phone). With no voice for
 * the language, the prompt is written across the row in their place, so
 * the round can still be played. `live`: they work only while it runs.
 */
export function ListeningReplay({
  prompt,
  speaking,
  voiceless,
  live,
  say,
  saySlower,
}: {
  prompt: LangTextValue;
  speaking: boolean;
  voiceless: boolean;
  live: boolean;
  say: () => void;
  saySlower: () => void;
}) {
  const t = useTranslations();
  const canSay = live && !voiceless;

  if (voiceless) {
    return (
      <View style={[styles.row, styles.button, styles.voiceless]}>
        <LangText t={prompt} numberOfLines={2} style={styles.writtenPrompt} />
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("listening.replayAria")}
        accessibilityState={{ disabled: !canSay }}
        disabled={!canSay}
        onPress={say}
        style={({ pressed }) => [
          styles.button,
          speaking && styles.saying,
          pressed && styles.pressed,
        ]}
      >
        <ListenIcon saying={speaking} px={1} color={colors.ink} />
        <Text style={styles.label}>{t("listening.replay")}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("listening.slowerAria")}
        accessibilityState={{ disabled: !canSay }}
        disabled={!canSay}
        onPress={saySlower}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.label}>{t("listening.slower")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, marginTop: 10 },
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
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  label: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 1.3,
    color: colors.ink,
  },
  voiceless: { alignSelf: "stretch" },
  // Across the row, wrapping: no fit-to-size in a box sized to its text (#1118).
  writtenPrompt: {
    flex: 1,
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
    textAlign: "center",
  },
});
