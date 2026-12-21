import { missedStudyIds } from "@fluency-arcade/core/features/study/studySets";
import { type DuelState, missesOf } from "@fluency-arcade/core/game/duel";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { StudyMissedButton } from "@/features/study/StudyMissedButton";
import { useAnnounce } from "@/lib/useAnnounce";
import { BORDER, colors, fonts } from "@/theme/theme";

import { type DailyLoad, DailyResult } from "./DailyResult";
import { DailyReview } from "./DailyReview";
import { DailyTile } from "./DailyTile";

/**
 * A daily challenge's end, DAILY DONE (design canvas round 69, option A
 * with C's motion, board Dd69FinalPhone, as the web app builds it): on the
 * white board under the light rule, the title with BACK at the right of the
 * same row (under it where the row is too narrow) and STUDY MISSED beside
 * it after a run with misses (round 70 option A, board Sm70A-DdPhone), the
 * scoreboard and the streak card, then TO REVIEW (round 46), or a line
 * saying all were right. No answer strip and no Stik coach row.
 */
export function DailyDone({
  state,
  pack,
  load,
  onBack,
}: {
  state: DuelState;
  pack: LanguagePack;
  /** Undefined while the run is being sent; its `status` is null offline. */
  load: DailyLoad | undefined;
  onBack: () => void;
}) {
  const t = useTranslations();
  const misses = missesOf(state.rounds);
  const right = state.rounds.length - misses.length;

  useAnnounce(
    `${t("daily.done")}. ${t("daily.rightAria", { n: right, total: state.rounds.length })}`,
  );

  return (
    <ScrollView
      accessibilityLiveRegion="polite"
      style={styles.rule}
      contentContainerStyle={styles.panel}
    >
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {t("daily.done")}
        </Text>
        <View style={styles.actions}>
          <PixelButton
            variant="quiet"
            label={`< ${t("nav.back")}`}
            accessibilityLabel={t("menuAria")}
            onPress={onBack}
            style={styles.back}
            labelStyle={styles.backLabel}
          />
          <StudyMissedButton
            missed={{
              itemIds: missedStudyIds(
                pack,
                misses.map((m) => m.round.itemId),
              ),
              from: "daily",
            }}
            style={styles.studyMissed}
          />
        </View>
      </View>
      <DailyResult state={state} load={load} />
      {misses.length > 0 ? (
        <DailyReview misses={misses} />
      ) : (
        <View style={styles.perfect}>
          <DailyTile right px={2} style={styles.perfectTile} />
          <Text style={styles.perfectText}>
            {t("daily.allRight", { n: state.rounds.length })}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rule: { borderTopWidth: BORDER, borderColor: colors.strip },
  panel: { gap: 20, paddingHorizontal: 16, paddingVertical: 18 },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 30,
    lineHeight: 30,
    letterSpacing: 3,
    color: colors.ink,
  },
  // Outlined in ink on the white board.
  back: { minHeight: 48, borderColor: colors.ink },
  backLabel: { color: colors.ink },
  // At BACK's height.
  studyMissed: { minHeight: 48 },
  // All right: a light teal line in TO REVIEW's place.
  perfect: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.playerPale,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  perfectTile: { width: 28, height: 28 },
  perfectText: {
    flexShrink: 1,
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 1,
    color: colors.ink,
  },
});
