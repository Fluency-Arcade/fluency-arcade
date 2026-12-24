import {
  builtSentence,
  builtSoFar,
} from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { type ReactNode, useState } from "react";
import {
  StyleSheet,
  type TextStyle,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelButton } from "@/components/ui/PixelButton";
import { WordBank } from "@/game/minigames/sentence-building/WordBank";
import { ChoiceControls } from "@/game/minigames/shared/ChoiceControls";
import { BORDER, colors, pixelShadow } from "@/theme/theme";

import { BUILD, pickFont, STRIP_PAD } from "./answerRoom";

/** The gap between two options. */
const GAP = 10;

/** A tablet's card is no wider than this inside its edges. */
const CARD_WIDTH = 700;

/** Narrower than this REPLAY, SLOWER and CHECK don't fit in one row, as on the web: CHECK goes under the tiles. */
const NARROW = 400;

interface DanceAnswerProps {
  round: Round;
  /** The round's number: a new one starts with nothing placed. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
  /** REPLAY and SLOWER, in the row above the answer. */
  replay: ReactNode;
}

/** The strip's inner width, whether it is a narrow phone's, and the phone's own text size. */
function useStrip() {
  const { width, fontScale } = useWindowDimensions();

  return {
    room: Math.min(width, CARD_WIDTH) - 2 * STRIP_PAD,
    narrow: width < NARROW,
    fontScale,
  };
}

/**
 * Dance-off's answer under the floor by the difficulty (#1251, the web's
 * `DanceAnswer`): a word's four meanings to pick from, or a sentence's
 * tiles to build it from. Before the first round it holds the same room
 * with nothing in it, so neither START nor stepping the difficulty moves
 * the floor.
 */
export function DanceAnswer(props: DanceAnswerProps) {
  const { round, phase, roundNo } = props;
  const waiting = phase === "idle" || phase === "countdown";

  return round.promptKind === "gap" ? (
    <DanceBuild
      key={waiting ? "ready" : roundNo}
      waiting={waiting}
      {...props}
    />
  ) : (
    <DancePicks {...props} />
  );
}

/** A word's four meanings, two by two, together as tall as BUILD's box, tiles and (on a narrow phone) CHECK. */
function DancePicks({
  round,
  phase,
  outcome,
  onSubmit,
  replay,
}: DanceAnswerProps) {
  const t = useTranslations();
  const { room, narrow, fontScale } = useStrip();
  const { box, tiles, foot } = BUILD;
  const rows =
    box + tiles.above + tiles.height + (narrow ? foot.above + foot.height : 0);
  const height = (rows - GAP) / 2;

  return (
    <>
      {replay}
      <View
        accessibilityLabel={t("listening.meaningPicksLabel")}
        style={styles.picks}
      >
        <ChoiceControls
          round={round}
          phase={phase}
          outcome={outcome}
          onSubmit={onSubmit}
          fit={{
            height,
            font: pickFont(round.options ?? [], {
              // Inside an option's padding (6) and edges.
              width: (room - GAP) / 2 - 2 * (6 + BORDER),
              height: height - 2 * BORDER,
              fontScale,
            }),
          }}
        />
      </View>
    </>
  );
}

/**
 * The sentence as built so far in its box, the shuffled tiles under it with
 * UNDO, which takes the last word back, and CHECK, which checks the order
 * once every tile is placed.
 */
function DanceBuild({
  round,
  phase,
  outcome,
  onSubmit,
  replay,
  waiting,
}: DanceAnswerProps & { waiting: boolean }) {
  const t = useTranslations();
  const { narrow } = useStrip();
  const live = phase === "playing";
  /** Tile indices in the order the player placed them. */
  const [placed, setPlaced] = useState<number[]>([]);
  const complete = placed.length === (round.options?.length ?? 0);
  // Before the first round the whole strip is faded already.
  const whole = waiting && styles.whole;

  const check = (
    <PixelButton
      label={t("sentence.check")}
      disabled={!live || !complete}
      onPress={() => onSubmit(builtSentence(round, placed))}
      style={[styles.check, whole]}
      labelStyle={styles.checkLabel}
    />
  );
  const undo = (
    <PixelButton
      label={t("listening.undo")}
      accessibilityLabel={t("listening.undoAria")}
      disabled={!live || placed.length === 0}
      onPress={() => setPlaced(placed.slice(0, -1))}
      style={[styles.undo, whole]}
      labelStyle={styles.undoLabel}
    />
  );

  return (
    <>
      <View style={styles.row}>
        <View style={styles.grow}>{replay}</View>
        {!narrow && check}
      </View>
      <BuiltBox
        round={round}
        text={builtSoFar(round, placed)}
        outcome={outcome}
        waiting={waiting}
      />
      <View style={styles.tiles}>
        <View style={styles.grow}>
          {!waiting && (
            <WordBank
              round={round}
              placed={placed}
              live={live}
              onPlace={(tile) => setPlaced([...placed, tile])}
              tight
            />
          )}
        </View>
        {!narrow && undo}
      </View>
      {narrow && (
        <View style={styles.foot}>
          {undo}
          {check}
        </View>
      )}
    </>
  );
}

/** The sentence built so far: teal when right, pink and struck through when missed, and left grey when late, as it was never sent. */
function BuiltBox({
  round,
  text,
  outcome,
  waiting,
}: {
  round: Round;
  text: string;
  outcome: Outcome | null;
  waiting: boolean;
}) {
  const t = useTranslations();
  const { code, dir } = round.answerLang;
  const late = outcome?.reason === "timeout";
  const right = outcome?.loser === "rival";
  const ink: TextStyle | null | false =
    outcome &&
    (right ? styles.rightInk : late ? styles.lateInk : styles.struck);

  return (
    <View
      accessible
      accessibilityLabel={t("listening.builtLabel")}
      accessibilityValue={{ text }}
      style={[
        styles.box,
        outcome && (right ? styles.boxRight : styles.boxMissed),
      ]}
    >
      {!waiting && (
        // The whole sentence unseen, so the box is its height from the round's start and placing a tile never moves the ones under it.
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.unseen}
        >
          <LangText
            t={{ text: round.reveal.text, lang: code, dir }}
            style={styles.built}
          />
        </View>
      )}
      <View style={[StyleSheet.absoluteFill, styles.over]}>
        <LangText
          // Mounted afresh as the round ends: Android doesn't add the strike to a text already drawn.
          key={outcome ? "over" : "live"}
          t={{ text, lang: code, dir }}
          style={[styles.built, ink]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  picks: { marginTop: GAP },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  grow: { flex: 1 },
  check: { minHeight: BUILD.foot.height, paddingHorizontal: 10 },
  checkLabel: { fontSize: 14 },
  box: {
    justifyContent: "center",
    minHeight: BUILD.box,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  boxRight: {
    backgroundColor: colors.playerPale,
    borderColor: colors.playerInk,
  },
  boxMissed: {
    backgroundColor: colors.wrongPale,
    borderColor: colors.wrongInk,
  },
  unseen: { opacity: 0 },
  // As wide as the unseen sentence, so both wrap alike.
  over: { justifyContent: "center", paddingHorizontal: 10 },
  built: { fontSize: 20, lineHeight: 24, color: colors.ink },
  rightInk: { color: colors.playerInk },
  struck: { color: colors.wrongInk, textDecorationLine: "line-through" },
  lateInk: { color: colors.muted },
  // One row of tiles' room, so START doesn't move the strip.
  tiles: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: BUILD.tiles.height,
    marginTop: BUILD.tiles.above,
  },
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: BUILD.foot.above,
  },
  undo: {
    minHeight: BUILD.foot.height,
    paddingHorizontal: 10,
    backgroundColor: colors.board,
    boxShadow: pixelShadow(4, colors.ink),
  },
  undoLabel: { fontSize: 14 },
  whole: { opacity: 1 },
});
