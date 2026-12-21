import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useEffect, useEffectEvent, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Countdown } from "@/features/duel/Countdown";
import type { PlayAreaProps } from "@/game/controlsProps";
import { useKeyboardUp } from "@/lib/useKeyboardUp";
import { colors } from "@/theme/theme";

import { DanceNote } from "./DanceNote";
import { DanceScene } from "./DanceScene";
import { ListeningAnswer } from "./ListeningAnswer";
import { ListeningReplay } from "./ListeningReplay";
import { useBeatLoop } from "./useBeatLoop";
import { useSpokenWord } from "./useSpokenWord";

/**
 * Listening, played as Dance-off (#1118, the web's #827; round 62 option A,
 * boards Dn62F*Phone, with round 66's phone answer row): the disco floor
 * over REPLAY and SLOWER, the answer box and the line under it, with the
 * drum loop on while a round runs. The floor also holds the countdown. On
 * the ready screen and in the countdown the row is already there, faded and
 * shut (round 64), so nothing moves on START; from the first round to the
 * last the box stays mounted, so the keyboard stays up between rounds.
 * While the keyboard is up REPLAY and SLOWER fold to icons beside the box
 * (round 74), so the floor keeps the room the keyboard leaves.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, pack, fuseLit, onSubmit, onSpoken } = props;
  const { phase, rounds, outcome, round } = state;
  const live = phase === "playing" || phase === "resolving";
  // The round's number, so each round is said afresh and its box starts empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);
  // Boom calls the word: the beat pauses under the call.
  const [calling, setCalling] = useState(false);
  // With the keyboard up, REPLAY and SLOWER fold beside the box, so the floor keeps its room (round 74).
  const folded = useKeyboardUp() && live;

  useBeatLoop(phase === "playing" && !calling, state.fuseMs);

  return (
    <View style={[styles.floor, folded && styles.foldedFloor]}>
      <DanceScene
        key={live ? roundNo : "ready"}
        state={state}
        calling={live && calling}
        fuseLit={live ? fuseLit : undefined}
        overlay={phase === "countdown" && <CountdownOverlay state={state} />}
      />
      <View style={[styles.strip, folded && styles.folded]}>
        {live ? (
          <RoundReplay
            key={roundNo}
            state={state}
            pack={pack}
            folded={folded}
            onSpoken={onSpoken}
            onCalling={setCalling}
          />
        ) : (
          <View style={styles.faded}>
            <ListeningReplay
              prompt={round.prompt}
              speaking={false}
              voiceless={false}
              live={false}
              say={silent}
              saySlower={silent}
            />
          </View>
        )}
        <View
          style={[folded ? styles.grow : styles.answer, !live && styles.faded]}
        >
          <ListeningAnswer
            // Shut until the first round, then opened afresh, so it takes focus.
            key={live ? "rounds" : "ready"}
            ready={!live}
            round={round}
            roundNo={roundNo}
            phase={phase}
            outcome={outcome}
            onSubmit={onSubmit}
            folded={folded}
          />
        </View>
      </View>
      <View style={[styles.strip, !live && styles.faded]}>
        <DanceNote state={state} />
      </View>
    </View>
  );
}

/** Nothing is said before the first round. */
const silent = () => undefined;

/** One round's REPLAY and SLOWER: Boom calls the word (they call it again). Mounted once per round. */
function RoundReplay({
  state,
  pack,
  folded,
  onSpoken,
  onCalling,
}: Pick<PlayAreaProps, "state" | "pack" | "onSpoken"> & {
  folded: boolean;
  /** Boom starts or stops calling: the floor shows it and the beat pauses. */
  onCalling: (calling: boolean) => void;
}) {
  const { round, phase } = state;
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    pack.meta.target.voices,
    onSpoken,
  );
  const callingFromEffect = useEffectEvent(onCalling);

  useEffect(() => callingFromEffect(speaking), [speaking]);

  return (
    <ListeningReplay
      prompt={round.prompt}
      speaking={speaking}
      voiceless={voiceless}
      live={phase === "playing"}
      say={say}
      saySlower={saySlower}
      folded={folded}
    />
  );
}

/** 3 · 2 · 1 · GO! over the floor before the first round (START is the ready layer, over the board). */
function CountdownOverlay({ state }: { state: DuelState }) {
  return (
    <View pointerEvents="none" style={styles.overlay}>
      <Countdown count={state.count} />
    </View>
  );
}

const styles = StyleSheet.create({
  // The strip under the floor ends under the note; the floor gives way first on a short screen (the keyboard up).
  floor: { flex: 1, paddingBottom: 10, backgroundColor: colors.strip },
  strip: { paddingHorizontal: 10 },
  answer: { marginTop: 14 },
  // Folded: the icons and the box on one line (the written prompt, with no voice, on its own over them).
  folded: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    gap: 8,
    marginTop: 6,
  },
  foldedFloor: { paddingBottom: 6 },
  grow: { flex: 1 },
  // Before the first round: the round's controls already in the strip, greyed out.
  faded: { opacity: 0.45 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
