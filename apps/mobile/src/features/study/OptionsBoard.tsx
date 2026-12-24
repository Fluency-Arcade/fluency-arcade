import { DIFFICULTIES } from "@fluency-arcade/core/config/game";
import { deckLine } from "@fluency-arcade/core/features/study/deckLine";
import type { BoardRow } from "@fluency-arcade/core/features/study/studyBoard";
import { STUDY_EXERCISES } from "@fluency-arcade/core/features/study/studyExercises";
import {
  sizeMin,
  STUDY_DIRECTIONS,
} from "@fluency-arcade/core/features/study/studyOptions";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { BOARD_SIZES } from "./boardArt";
import { CycleRow, type RowProps } from "./BoardRows";
import { SizeRow } from "./SizeRow";
import type { Board, LinkedSet } from "./useStudyBoard";

/**
 * The options board (board round 72, option A, as the web's): DECK, TOPIC
 * (#1245; none in a pack with no topics), LEVEL, DIRECTION, SIZE and TYPE,
 * one row each, TOPIC a ◂ value ▸ row like the others where the web has a
 * native menu, the ▶ cursor on the row last
 * touched. The app has no guests (ADR 0008), so no row is ever locked.
 */
export function OptionsBoard({
  board,
  linked,
  played,
  direction,
  failed,
  wide,
}: {
  board: Board;
  linked: LinkedSet | null;
  /** Whether the account has played a game, so LAST GAME has one (false too when the shelf didn't load). */
  played: boolean;
  /** DIRECTION's value as shown: KO → EN, or BOTH. */
  direction: string;
  /** The shelf or the last deal didn't load (offline, signed out elsewhere). */
  failed: boolean;
  /** A tablet: the labels beside the rows. */
  wide: boolean;
}) {
  const t = useTranslations();
  const { choice, open, count, sets } = board;
  const row = (r: BoardRow) => ({
    current: board.row === r,
    off: false,
    wide,
    onStep: (d: 1 | -1) => board.step(r, d),
  });

  return (
    <BoardFrame label={t("study.board.title")}>
      {failed && (
        <Text accessibilityRole="alert" style={styles.failed}>
          {t("study.loadFailed")}
        </Text>
      )}
      <CycleRow
        {...row("deck")}
        label={t("study.board.deck")}
        value={t(`study.sets.${choice.set}`)}
        count={count ?? undefined}
        line={deckLine(t, choice.set, board.deck, linked, played)}
        missed={choice.set === "missed"}
        at={sets.indexOf(choice.set)}
        of={sets.length}
        skipped={(i) => !open.deck(sets[i])}
      />
      <TopicRow board={board} {...row("topic")} />
      <CycleRow
        {...row("level")}
        label={t("study.board.level")}
        off={!open.row("level")}
        value={t(`difficulty.names.${board.difficulty}`)}
        at={DIFFICULTIES.indexOf(board.difficulty)}
        of={DIFFICULTIES.length}
      />
      <CycleRow
        {...row("direction")}
        label={t("study.board.direction")}
        value={direction}
        at={STUDY_DIRECTIONS.indexOf(choice.direction)}
        of={STUDY_DIRECTIONS.length}
        skipped={(i) => !open.direction(STUDY_DIRECTIONS[i])}
      />
      <SizeRow
        {...row("size")}
        label={t("study.board.size")}
        size={choice.size}
        min={sizeMin(choice.type, count ?? 0)}
        count={count}
        onSize={board.setSize}
      />
      <CycleRow
        {...row("type")}
        label={t("study.board.type")}
        value={modeName(t, choice.type).toUpperCase()}
        at={STUDY_EXERCISES.indexOf(choice.type)}
        of={STUDY_EXERCISES.length}
        skipped={(i) => !open.type(STUDY_EXERCISES[i])}
      />
    </BoardFrame>
  );
}

/** TOPIC (#1245): ALL, then the topics the pack offers; none in a pack with none. */
function TopicRow({
  board,
  ...row
}: Omit<RowProps, "label"> & {
  board: Board;
  onStep: (delta: 1 | -1) => void;
}) {
  const t = useTranslations();
  const { topic, topicValues } = board;

  return board.open.row("topic") ? (
    <CycleRow
      {...row}
      label={t("study.board.topic")}
      value={topic === "all" ? t("topics.all") : t(`topics.names.${topic}`)}
      at={topicValues.indexOf(topic)}
      of={topicValues.length}
    />
  ) : null;
}

/** The board's white panel with its teal edge, the rows inside; shared with the skeleton. */
export function BoardFrame({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <View accessibilityLabel={label} style={styles.board}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    gap: BOARD_SIZES.gap,
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 10,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.player,
    boxShadow: pixelShadow(8, colors.player),
  },
  failed: { fontFamily: fonts.words, fontSize: 15, color: colors.rivalInk },
});
