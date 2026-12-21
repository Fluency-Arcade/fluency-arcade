import { WORDBIES } from "@fluency-arcade/core/config/game";
import { type WordbiesState } from "@fluency-arcade/core/features/wordbies/wordbies";
import { inDanger } from "@fluency-arcade/core/features/wordbies/wordbiesDanger";
import { waveSize } from "@fluency-arcade/core/features/wordbies/wordbiesWaves";
import { padScore } from "@fluency-arcade/core/game/duel";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { HeartRow } from "@/components/ui/HeartRow";
import { HudRow } from "@/features/duel/DuelFrame";
import { useTablet } from "@/lib/useTablet";
import { colors, fonts, PHONE_HEART_PX } from "@/theme/theme";

/**
 * Top of the Wordbies board (`Wd53AApp`), in the frame's HUD row between
 * BACK and sound: your hearts, the wave and an account's best over the
 * score, then the wave bar. A phone's is round 74's: no YOU, smaller
 * hearts and score, the wave over the best beside the score.
 */
export function WordbiesHud({ state }: { state: WordbiesState }) {
  const t = useTranslations();
  const tablet = useTablet();
  const { hearts, wave, knocked, best, score, hurtKey } = state;
  const size = waveSize(wave);

  return (
    <>
      <HudRow>
        {tablet && <Text style={styles.you}>{t("you")}</Text>}
        <HeartRow
          count={hearts}
          max={WORDBIES.hearts}
          px={tablet ? undefined : PHONE_HEART_PX}
          breakingIndex={hurtKey ? hearts : null}
          fxKey={hurtKey}
          pulseIndex={inDanger(state) ? hearts - 1 : null}
          label={t("heartsAria", {
            who: t("you"),
            n: hearts,
            max: WORDBIES.hearts,
          })}
        />
        <View style={[styles.scoreBox, !tablet && styles.phoneScoreBox]}>
          <View style={tablet ? styles.waveLine : styles.phoneWaveLine}>
            <Text style={[styles.wave, !tablet && styles.phoneLine]}>
              {t("wordbies.wave", { n: wave })}
            </Text>
            {best != null && (
              <Text style={[styles.best, !tablet && styles.phoneLine]}>
                {t("best", { score: padScore(best) })}
              </Text>
            )}
          </View>
          <Text
            accessibilityLabel={`${t("score")} ${score}`}
            style={[styles.score, !tablet && styles.phoneScore]}
          >
            {padScore(score)}
          </Text>
        </View>
      </HudRow>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t("wordbies.waveBarAria", {
          n: knocked,
          max: size,
        })}
        accessibilityValue={{ min: 0, max: size, now: knocked }}
        style={[styles.bar, !tablet && styles.phoneBar]}
      >
        {/* Index keys: the chunks are fixed while a wave is on. */}
        {Array.from({ length: size }, (_, i) => (
          <View key={i} style={[styles.chunk, i < knocked && styles.chunkOn]} />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  you: {
    fontFamily: fonts.pixelBold,
    fontSize: 18,
    letterSpacing: 1,
    color: colors.playerInk,
  },
  scoreBox: { alignItems: "flex-end", marginLeft: "auto" },
  waveLine: { flexDirection: "row", gap: 14 },
  phoneScoreBox: { flexDirection: "row", alignItems: "center", gap: 6 },
  phoneWaveLine: { alignItems: "flex-end" },
  phoneLine: { fontSize: 11, lineHeight: 12 },
  wave: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.ink,
  },
  // The account's best score, once read.
  best: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.muted,
  },
  score: {
    fontFamily: fonts.pixelBold,
    fontSize: 32,
    lineHeight: 34,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  // A phone's score (round 74's slider).
  phoneScore: { fontSize: 26, lineHeight: 28 },
  bar: { flexDirection: "row", gap: 4, height: 6 },
  // Under the row's hearts and score, clear of BACK and sound.
  phoneBar: { marginHorizontal: 10, marginBottom: 6 },
  chunk: { flex: 1, backgroundColor: colors.track },
  chunkOn: { backgroundColor: colors.accent },
});
