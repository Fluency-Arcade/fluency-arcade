import { langText, type Round } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { useSettledPress } from "@/lib/useSettledPress";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { levelStyles } from "./levelStyles";

/**
 * The quick check (board Lv59BPhone, third screen): one of the words tapped
 * at a time with four meanings two by two. An answer moves straight on,
 * with no right or wrong shown, ignoring a double tap's second press on
 * the next word.
 */
export function QuickStep({
  pack,
  state,
  onAnswer,
}: {
  pack: LanguagePack;
  /** A level or topic quick check (#1039): its rounds and how many are answered. */
  state: { rounds: readonly Round[]; answered: number };
  onAnswer: (option: string) => void;
}) {
  const t = useTranslations();
  const playSound = usePlaySound();
  const settled = useSettledPress(state.answered);
  const round = state.rounds.at(state.answered);
  const of = state.rounds.length;
  const counts = { n: state.answered + 1, of };

  return (
    <View style={levelStyles.panel}>
      <View style={levelStyles.panelHead}>
        <Text accessibilityRole="header" style={levelStyles.heading}>
          {t("levelCheck.quickHeading")}
        </Text>
        <Text style={styles.count}>{t("levelCheck.quickCount", counts)}</Text>
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("levelCheck.quickProgress", counts)}
        style={styles.steps}
      >
        {state.rounds.map((r, i) => (
          <View
            key={r.itemId}
            style={[
              styles.step,
              i < state.answered && styles.stepDone,
              i === state.answered && styles.stepNow,
            ]}
          />
        ))}
      </View>
      {round && (
        <View style={styles.word}>
          <LangText t={round.prompt} style={styles.target} />
          <Text style={styles.wordLine}>{t("levelCheck.quickLine")}</Text>
        </View>
      )}
      <View
        accessibilityLabel={t("levelCheck.meanings")}
        style={styles.meanings}
      >
        {(round?.options ?? []).map((option) => (
          <Pressable
            key={`${String(state.answered)}:${option}`}
            accessibilityRole="button"
            onPress={settled(() => {
              playSound("click");
              onAnswer(option);
            })}
            style={({ pressed }) => [styles.meaning, pressed && styles.pressed]}
          >
            <LangText
              t={langText(pack.meta.base, option)}
              numberOfLines={2}
              adjustsFontSizeToFit
              style={styles.meaningText}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 2,
    color: colors.ink,
  },
  steps: { flexDirection: "row", gap: 4, height: 8 },
  step: { flex: 1, backgroundColor: colors.track },
  stepDone: { backgroundColor: colors.player },
  stepNow: { backgroundColor: colors.accent },
  word: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 18,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  target: { fontSize: 48, lineHeight: 56, color: colors.ink },
  wordLine: { fontFamily: fonts.words, fontSize: 15, color: colors.softInk },
  meanings: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    // Room for the right column's shadow.
    paddingRight: 4,
  },
  meaning: {
    width: "46%",
    flexGrow: 1,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.ink),
  },
  // Pressed in: the tile moves onto its shadow.
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  meaningText: { fontSize: 19, color: colors.ink, textAlign: "center" },
});
