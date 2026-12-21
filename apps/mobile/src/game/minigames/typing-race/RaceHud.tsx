import { CLOCK_ROWS } from "@fluency-arcade/core/config/pixelArt";
import {
  clockText,
  raceScore,
  type RaceState,
} from "@fluency-arcade/core/game/minigames/typing-race/race";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { HudRow } from "@/features/duel/DuelFrame";
import { useTablet } from "@/lib/useTablet";
import { colors, fonts } from "@/theme/theme";

/** The run's HUD, between BACK and sound: time left, WPM and accuracy, smaller on a phone (round 74's score, 26). An account's best shows at game over. */
export function RaceHud({
  state,
  secondsLeft,
}: {
  state: RaceState;
  secondsLeft: number;
}) {
  const t = useTranslations();
  const tablet = useTablet();
  const { wpm, accuracy } = raceScore(state);
  const value = tablet ? styles.value : [styles.value, styles.phoneValue];

  return (
    <HudRow>
      <View style={styles.stats}>
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={t("race.timeLeftAria", { n: secondsLeft })}
          style={styles.stat}
        >
          <PixelArt rows={CLOCK_ROWS} px={2} color={colors.ink} />
          <Text style={value}>{clockText(secondsLeft)}</Text>
        </View>
        <View
          accessible
          accessibilityLabel={t("race.wpmAria", { n: wpm })}
          style={styles.stat}
        >
          <Text style={value}>{wpm}</Text>
          <Text style={styles.unit}>{t("race.wpm")}</Text>
        </View>
        <Text
          accessibilityLabel={t("race.accuracyAria", { n: accuracy })}
          style={[value, tablet ? styles.accuracy : styles.phoneAccuracy]}
        >
          {t("race.accuracy", { n: accuracy })}
        </Text>
      </View>
    </HudRow>
  );
}

const styles = StyleSheet.create({
  stats: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  stat: { flexDirection: "row", alignItems: "center", gap: 8 },
  value: {
    fontFamily: fonts.pixelBold,
    fontSize: 30,
    lineHeight: 34,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  unit: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.muted,
  },
  phoneValue: { fontSize: 22, lineHeight: 26 },
  // As wide as 100%, so the row doesn't move as the accuracy changes.
  accuracy: { minWidth: 76, textAlign: "right" },
  phoneAccuracy: { minWidth: 56, textAlign: "right" },
});
