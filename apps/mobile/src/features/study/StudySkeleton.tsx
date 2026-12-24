import { DIFFICULTIES, STUDY } from "@fluency-arcade/core/config/game";
import { boardSets } from "@fluency-arcade/core/features/study/studyBoard";
import { STUDY_EXERCISES } from "@fluency-arcade/core/features/study/studyExercises";
import { STUDY_DIRECTIONS } from "@fluency-arcade/core/features/study/studyOptions";
import { TOPICS } from "@fluency-arcade/core/packs/topics";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { colors } from "@/theme/theme";

import { CycleRow } from "./BoardRows";
import { BoardScreen } from "./BoardScreen";
import { BoardFrame } from "./OptionsBoard";
import { PinnedStart, SessionFrame, StartButton } from "./SessionPanel";
import { SizeRow } from "./SizeRow";

/** A value not known yet: a flat block the size of `text`, which it hides. */
function Block({ text }: { text: string }) {
  return <Text style={styles.block}>{text}</Text>;
}

const still = () => undefined;

/**
 * The study screen while the shelf is read: the options board's rows,
 * built from the same row parts with their labels in place and their
 * values flat blocks, and YOUR SESSION's frame (START on a phone), so
 * nothing moves when the board arrives. Screen readers hear only LOADING.
 */
export function StudySkeleton({
  wide,
  beside,
}: {
  wide: boolean;
  beside: boolean;
}) {
  const t = useTranslations();
  const start = (
    <StartButton label={t("study.study")} off play={false} onStart={still} />
  );

  return (
    <BoardScreen
      beside={beside}
      panel={
        wide && (
          <SessionFrame>
            <View style={styles.fill} />
            {start}
          </SessionFrame>
        )
      }
      pinned={
        !wide && (
          <PinnedStart line={<Block text={t("study.sets.due")} />}>
            {start}
          </PinnedStart>
        )
      }
    >
      <View
        accessible
        accessibilityLabel={t("nav.loading")}
        accessibilityState={{ busy: true }}
      >
        <View
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
        >
          <SkeletonRows wide={wide} />
        </View>
      </View>
    </BoardScreen>
  );
}

/** The board's rows, their values flat blocks. */
function SkeletonRows({ wide }: { wide: boolean }) {
  const t = useTranslations();
  const row = { current: false, off: false, wide };
  const cycle = { ...row, onStep: still, at: -1 };

  return (
    <BoardFrame>
      <CycleRow
        {...cycle}
        label={t("study.board.deck")}
        value={<Block text={t("study.sets.due")} />}
        line={<Block text={t("study.board.lines.due")} />}
        of={boardSets(null).length}
      />
      {/* TOPIC: every pack offers topics today. */}
      <CycleRow
        {...cycle}
        label={t("study.board.topic")}
        value={<Block text={t("topics.all")} />}
        of={TOPICS.length + 1}
      />
      <CycleRow
        {...cycle}
        label={t("study.board.level")}
        value={<Block text={t("difficulty.names.normal")} />}
        of={DIFFICULTIES.length}
      />
      <CycleRow
        {...cycle}
        label={t("study.board.direction")}
        value={<Block text={t("study.board.both")} />}
        of={STUDY_DIRECTIONS.length}
      />
      <SizeRow
        {...row}
        label={t("study.board.size")}
        size={STUDY.size}
        min={1}
        count={null}
        onSize={still}
      />
      <CycleRow
        {...cycle}
        label={t("study.board.type")}
        value={<Block text={t("study.flashcards").toUpperCase()} />}
        of={STUDY_EXERCISES.length}
      />
    </BoardFrame>
  );
}

const styles = StyleSheet.create({
  block: { color: "transparent", backgroundColor: colors.skeletonInk },
  fill: { flex: 1 },
});
