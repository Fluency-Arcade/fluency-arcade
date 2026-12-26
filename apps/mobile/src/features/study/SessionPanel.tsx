import type { StudyChoice } from "@fluency-arcade/core/features/study/studyBoard";
import {
  type DeckCounts,
  exerciseFirst,
} from "@fluency-arcade/core/features/study/studyExercises";
import { practiceMinutes } from "@fluency-arcade/core/features/wordbook/dueToday";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { PLAY_ROWS } from "./boardArt";
import { Preview } from "./Preview";

/** The summary's line height, and the lines it may wrap to. */
const META_LINE = 16;
const SUMMARY_LINES = 2;

/** START's height in round 72 option A. */
const START_HEIGHT = 60;

/**
 * YOUR SESSION (board round 72, option A, as the web's): on a tablet
 * (`panel`) the size in big numbers, DECK · TYPE · DIRECTION, the first
 * card's front, about how many minutes at the account's average answer
 * time (`answerMs`; null when unknown) and START as STUDY N; on a phone one
 * summary line over START, pinned to the bottom.
 */
export function SessionPanel({
  pack,
  choice,
  deck,
  direction,
  answerMs,
  busy,
  panel,
  onStart,
}: {
  pack: LanguagePack;
  choice: StudyChoice;
  /** Null while unknown (the shelf didn't load): START still deals. */
  deck: DeckCounts | null;
  /** DIRECTION as the board shows it. */
  direction: string;
  answerMs: number | null;
  busy: boolean;
  panel: boolean;
  onStart: () => void;
}) {
  const t = useTranslations();
  const empty = deck?.words === 0;
  const summary = t("study.board.summary", {
    deck: t(`study.sets.${choice.set}`),
    type: modeName(t, choice.type).toUpperCase(),
    direction,
  });
  const min =
    answerMs === null || empty ? null : practiceMinutes(choice.size, answerMs);
  const start = (
    <StartButton
      label={
        empty
          ? t("study.board.nothing")
          : t("study.studyCount", { n: choice.size })
      }
      off={empty || busy}
      play={!empty}
      onStart={onStart}
    />
  );

  if (!panel) {
    return (
      <PinnedStart
        line={
          min === null
            ? summary
            : t("study.board.summaryMinutes", { summary, min })
        }
      >
        {start}
      </PinnedStart>
    );
  }

  const first = deck ? exerciseFirst(choice.type, deck) : undefined;

  return (
    <SessionFrame>
      <Text accessibilityRole="header" style={styles.label}>
        {t("study.board.session")}
      </Text>
      <Text style={styles.big}>{empty ? "–" : choice.size}</Text>
      <Text style={[styles.meta, styles.metaOnBoard]}>{summary}</Text>
      <View style={styles.preview}>
        {first !== undefined && (
          <Preview pack={pack} id={first} choice={choice} />
        )}
      </View>
      <Text style={[styles.meta, styles.metaOnBoard]}>
        {min !== null && t("study.board.minutes", { min })}
      </Text>
      {start}
    </SessionFrame>
  );
}

/** A phone's summary line over START, pinned to the bottom; shared with the skeleton. It always takes the two lines a long summary wraps to on a 320dp phone, so nothing moves when the board replaces the skeleton. */
export function PinnedStart({
  line,
  children,
}: {
  line: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={styles.phone}>
      <Text numberOfLines={SUMMARY_LINES} style={[styles.meta, styles.summary]}>
        {line}
      </Text>
      {children}
    </View>
  );
}

/** YOUR SESSION's white panel with its gold edge on a tablet; shared with the skeleton. */
export function SessionFrame({ children }: { children: ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}

/** START, gold, compact and centred, 60 high, with the play mark; disabled while a deal is out or the deck is empty. */
export function StartButton({
  label,
  off,
  play,
  onStart,
}: {
  label: string;
  off: boolean;
  play: boolean;
  onStart: () => void;
}) {
  return (
    <PixelButton
      label={label}
      icon={play && <PixelArt rows={PLAY_ROWS} px={2} color={colors.ink} />}
      disabled={off}
      onPress={onStart}
      style={styles.start}
      labelStyle={styles.startLabel}
    />
  );
}

const styles = StyleSheet.create({
  phone: { gap: 10, paddingTop: 14 },
  panel: {
    flex: 1,
    minHeight: 420,
    gap: 10,
    padding: 16,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.accent,
    boxShadow: pixelShadow(8, colors.accent),
  },
  label: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.softInk,
  },
  big: {
    fontFamily: fonts.pixelBold,
    fontSize: 48,
    lineHeight: 52,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.line,
  },
  metaOnBoard: { color: colors.softInk },
  summary: { lineHeight: META_LINE, minHeight: META_LINE * SUMMARY_LINES },
  preview: {
    flex: 1,
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  // Not full-width: as wide as its label needs, at least the arcade START's width.
  start: {
    alignSelf: "center",
    minWidth: 180,
    minHeight: START_HEIGHT,
    gap: 10,
  },
  startLabel: { fontSize: 18, letterSpacing: 2 },
});
