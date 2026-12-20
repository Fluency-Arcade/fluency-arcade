import { missedStudyIds } from "@fluency-arcade/core/features/study/studySets";
import {
  raceScore,
  type RaceState,
} from "@fluency-arcade/core/game/minigames/typing-race/race";
import {
  raceMisses,
  raceRounds,
} from "@fluency-arcade/core/game/minigames/typing-race/raceRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { GameOverCoach } from "@/features/coach/GameOverCoach";
import { GameOverStart } from "@/features/duel/GameOverStart";
import { ScoreRow } from "@/features/duel/ScoreRow";
import { LevelNudge } from "@/features/level-check/LevelNudge";
import { useAnnounce } from "@/lib/useAnnounce";
import { colors, fonts } from "@/theme/theme";

import { RaceReview } from "./RaceReview";

/**
 * A run's game over, in the board's place: TIME'S UP with the WPM and
 * accuracy (with NEW BEST for an account that beat its best), the words
 * typed and the account's best, START with STUDY MISSED under it, the level check's nudge,
 * Stik's tip, then the mistyped
 * words to review.
 */
export function RaceGameOver({
  state,
  pack,
  onStart,
}: {
  state: RaceState;
  pack: LanguagePack;
  onStart: () => void;
}) {
  const t = useTranslations();
  const { wpm, accuracy, finished } = raceScore(state);
  const misses = raceMisses(state);
  const rounds = raceRounds(state);
  const result = t("race.result", { wpm, accuracy });

  useAnnounce(
    `${t("race.timesUp")}. ${result}${state.newBest ? `. ${t("newBest")}` : ""}`,
  );

  return (
    <ScrollView
      accessibilityLiveRegion="polite"
      contentContainerStyle={styles.panel}
    >
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {t("race.timesUp")}
        </Text>
        <ScoreRow score={result} newBest={state.newBest} />
        <Text style={styles.words}>
          {finished === 1
            ? t("race.oneWord")
            : t("race.words", { n: finished })}
          {state.best != null &&
            !state.newBest &&
            ` · ${t("race.best", { n: state.best })}`}
        </Text>
        <GameOverStart
          missed={{
            itemIds: missedStudyIds(
              pack,
              misses.map((m) => m.piece.itemId),
            ),
            from: "typing-race",
          }}
          onStart={onStart}
        />
      </View>
      <LevelNudge
        game="typing-race"
        rounds={rounds.length}
        right={rounds.filter((r) => r.right).length}
      />
      <GameOverCoach
        game={{
          minigame: "typing-race",
          startedAt: state.startedAt,
          rounds,
          newBest: state.newBest,
        }}
        pack={pack}
      />
      {misses.length > 0 && <RaceReview misses={misses} pack={pack} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 22, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  // Centred, as the web's game over is on a phone; the review list under it stays left-aligned.
  header: { alignItems: "center", gap: 6 },
  title: {
    fontFamily: fonts.pixelBold,
    fontSize: 40,
    letterSpacing: 3,
    color: colors.ink,
    textAlign: "center",
  },
  words: {
    fontFamily: fonts.pixel,
    fontSize: 15,
    letterSpacing: 1,
    color: colors.muted,
  },
});
