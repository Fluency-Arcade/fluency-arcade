import type { TopicCheckState } from "@fluency-arcade/core/features/level-check/topicCheck";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { colors, fonts, pixelShadow } from "@/theme/theme";

import { QuickRow, ResultRow, ResultRows } from "./BandRows";
import { levelStyles } from "./levelStyles";

/**
 * TOPICS YOU KNOW?'s end, in the result's style (#1039, the web's #996):
 * each topic band's score as the result lists the level bands, the topic
 * quick check's, the words saved, then START PLAYING, which saves them and
 * leaves.
 */
export function TopicResultStep({
  state,
  busy,
  onStart,
}: {
  state: Extract<TopicCheckState, { step: "result" }>;
  /** Saving and leaving: START PLAYING does nothing more. */
  busy: boolean;
  onStart: () => void;
}) {
  const t = useTranslations();

  return (
    <View style={[levelStyles.panel, styles.panel]}>
      <Text accessibilityRole="header" style={levelStyles.heading}>
        {t("levelCheck.topicsResultHeading")}
      </Text>
      <ResultRows>
        {state.checked.map((b, i) => {
          const counts = { n: b.known.length, of: b.real };

          return (
            <ResultRow
              key={b.topic}
              dot={b.passed ? colors.player : colors.white}
              name={t(`topics.names.${b.topic}`)}
              stat={
                b.passed
                  ? t("levelCheck.passedShort", counts)
                  : t("levelCheck.notPassed", counts)
              }
              first={i === 0}
            />
          );
        })}
        {state.quick && <QuickRow quick={state.quick} />}
      </ResultRows>
      <Text style={styles.saved}>
        {t("levelCheck.saved", { n: state.saved.length })}
      </Text>
      <PixelButton
        label={t("levelCheck.start")}
        disabled={busy}
        onPress={onStart}
        style={levelStyles.go}
        labelStyle={levelStyles.goLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 16,
    borderColor: colors.accent,
    boxShadow: pixelShadow(8, colors.accent),
  },
  saved: {
    fontFamily: fonts.pixelBold,
    fontSize: 22,
    letterSpacing: 3,
    color: colors.ink,
  },
});
