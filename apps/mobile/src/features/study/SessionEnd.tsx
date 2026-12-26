import {
  firstRatings,
  type StudySession,
} from "@fluency-arcade/core/features/study/flashcards";
import { RATINGS } from "@fluency-arcade/core/game/fsrs/cardOf";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { RATING_COLORS } from "./Ratings";

/**
 * The session end (board St58APhone): the cards studied, how many were
 * first rated each way (a bar and four tallies), when the AGAIN ones and
 * tomorrow's cards come back, then STUDY MORE (the next batch from the
 * same set and direction, once this one is sent) and BACK (to the options
 * board), side by side where both fit.
 */
export function SessionEnd({
  session,
  setName,
  tomorrow,
  busy,
  onMore,
  onBack,
}: {
  session: StudySession;
  setName: string;
  tomorrow: number;
  busy: boolean;
  onMore: () => void;
  onBack: () => void;
}) {
  const t = useTranslations();
  const counts = firstRatings(session);
  const studied = RATINGS.reduce((sum, r) => sum + counts[r], 0);
  const line = [
    t("study.end.again", { n: counts.again }),
    t("study.end.tomorrow", { n: tomorrow }),
  ]
    .filter((l) => l !== "")
    .join(" ");

  return (
    <View style={styles.end}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("study.end.title", { set: setName })}
      </Text>
      <View style={styles.count}>
        <Text style={styles.countNumber}>{studied}</Text>
        <Text style={styles.words}>
          {t("study.end.studied", { n: studied })}
        </Text>
      </View>
      <View
        accessible
        accessibilityLabel={t("study.end.barAria", counts)}
        style={styles.bar}
      >
        {RATINGS.filter((r) => counts[r] > 0).map((r) => (
          <View
            key={r}
            style={{ flex: counts[r], backgroundColor: RATING_COLORS[r] }}
          />
        ))}
      </View>
      <View style={styles.tallies}>
        {RATINGS.map((r) => (
          <View key={r} style={styles.tally}>
            <View style={styles.tallyName}>
              <View
                style={[styles.swatch, { backgroundColor: RATING_COLORS[r] }]}
              />
              <Text style={styles.tallyText}>{t(`study.ratings.${r}`)}</Text>
            </View>
            <Text style={styles.tallyCount}>{counts[r]}</Text>
          </View>
        ))}
      </View>
      {line !== "" && <Text style={styles.line}>{line}</Text>}
      <View style={styles.actions}>
        <PixelButton
          label={t("study.end.more")}
          disabled={busy}
          onPress={onMore}
          labelStyle={styles.actionLabel}
        />
        <PixelButton
          label={t("study.end.back")}
          onPress={onBack}
          style={styles.outlined}
          labelStyle={styles.actionLabel}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  end: {
    gap: 16,
    padding: 18,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.accent,
    boxShadow: pixelShadow(8, colors.accent),
  },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 3,
    color: colors.ink,
  },
  bar: {
    flexDirection: "row",
    height: 24,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  tallies: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tally: {
    flexBasis: "45%",
    flexGrow: 1,
    gap: 6,
    padding: 10,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  tallyName: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 10, height: 10, borderWidth: 1, borderColor: colors.ink },
  tallyText: {
    flexShrink: 1,
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.ink,
  },
  tallyCount: { fontFamily: fonts.pixelBold, fontSize: 22, color: colors.ink },
  line: { fontFamily: fonts.words, fontSize: 16, color: colors.ink },
  count: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: 12,
    minHeight: 48,
  },
  countNumber: {
    fontFamily: fonts.pixelBold,
    fontSize: 44,
    lineHeight: 48,
    color: colors.ink,
  },
  words: {
    flexShrink: 1,
    fontFamily: fonts.words,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  // STUDY N's size, so both fit side by side on a 411dp phone in every interface language.
  actionLabel: { fontSize: 18 },
  /** BACK, outlined in ink on the board beside STUDY MORE. */
  outlined: { backgroundColor: colors.white, borderColor: colors.ink },
});
