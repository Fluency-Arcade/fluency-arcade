import { RULES } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { StyleSheet, Text } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { colors, fonts } from "@/theme/theme";

/**
 * The line under the answer box (the web's `DanceNote`): blank until the
 * round is answered, so the row never moves, then RIGHT with its points
 * (times the combo), or MISS (LATE when the note got there first) with the
 * right answer.
 */
export function DanceNote({ state }: { state: DuelState }) {
  const t = useTranslations();
  const { phase, outcome, round, combo } = state;

  if (phase !== "resolving" || !outcome) {
    return <Text style={styles.note}>{"\u00A0"}</Text>;
  }

  if (outcome.loser === "rival") {
    return (
      <Text accessibilityLiveRegion="polite" style={styles.note}>
        <Text style={[styles.label, styles.right]}>{t("danceOff.right")}</Text>
        {" · "}
        {t("danceOff.points", {
          base: RULES.pointsPerHit * round.tier,
          combo: Math.min(combo, RULES.comboCap),
        })}
      </Text>
    );
  }

  return (
    <Text accessibilityLiveRegion="polite" style={styles.note}>
      <Text style={[styles.label, styles.miss]}>
        {outcome.reason === "timeout" ? t("danceOff.late") : t("danceOff.miss")}
      </Text>
      {" · "}
      {t("danceOff.itWas")} <LangText t={round.reveal} style={styles.right} />
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: 8,
    fontFamily: fonts.words,
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },
  label: { fontFamily: fonts.pixelBold, letterSpacing: 0.8 },
  right: { color: colors.playerInk },
  miss: { color: colors.wrongInk },
});
