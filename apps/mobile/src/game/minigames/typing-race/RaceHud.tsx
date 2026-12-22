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

/**
 * The run's HUD, between BACK and sound (board Av61A): time survived (#923),
 * WPM so far and accuracy, then the account's best; smaller on a phone
 * (round 74's score, 26), with the best under the accuracy, as a 320-wide
 * row has no room for it beside.
 */
export function RaceHud({
  state,
  now,
  secondsSurvived,
}: {
  state: RaceState;
  /** The clock's last tick, for the WPM over the run so far. */
  now: number;
  secondsSurvived: number;
}) {
  const t = useTranslations();
  const tablet = useTablet();
  const { wpm, accuracy } = raceScore(state, now);
  const value = tablet ? styles.value : [styles.value, styles.phoneValue];
  const best = state.best != null && (
    <Text style={styles.best}>{t("race.best", { n: state.best })}</Text>
  );

  return (
    <HudRow>
      <View style={styles.stats}>
        <View
          accessible
          accessibilityRole="timer"
          accessibilityLabel={t("race.timeSurvivedAria", {
            n: secondsSurvived,
          })}
          style={styles.stat}
        >
          <PixelArt rows={CLOCK_ROWS} px={2} color={colors.ink} />
          <Text style={value}>{clockText(secondsSurvived)}</Text>
        </View>
        <View
          accessible
          accessibilityLabel={t("race.wpmAria", { n: wpm })}
          style={styles.stat}
        >
          <Text style={value}>{wpm}</Text>
          <Text style={styles.unit}>{t("race.wpm")}</Text>
        </View>
        <View style={styles.right}>
          <Text
            accessibilityLabel={t("race.accuracyAria", { n: accuracy })}
            style={[value, tablet ? styles.accuracy : styles.phoneAccuracy]}
          >
            {t("race.accuracy", { n: accuracy })}
          </Text>
          {!tablet && best}
        </View>
      </View>
      {tablet && best}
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
  right: { alignItems: "flex-end" },
  best: {
    fontFamily: fonts.pixel,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.muted,
  },
  phoneValue: { fontSize: 22, lineHeight: 26 },
  // As wide as 100%, so the row doesn't move as the accuracy changes.
  accuracy: { minWidth: 76, textAlign: "right" },
  phoneAccuracy: { minWidth: 56, textAlign: "right" },
});
