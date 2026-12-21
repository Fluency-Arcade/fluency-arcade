import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useEffect, useEffectEvent } from "react";
import { StyleSheet, View } from "react-native";

import { Countdown } from "@/features/duel/Countdown";
import type { PlayAreaProps } from "@/game/controlsProps";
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
 * the ready screen the row is already there, faded and shut (round 64), so
 * nothing moves on START; from the countdown to the last round the box
 * stays mounted, so the keyboard stays up between rounds.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, onSubmit } = props;
  const { phase, rounds, outcome, round } = state;
  const live = phase === "playing" || phase === "resolving";
  // The round's number, so each round is said afresh and its box starts empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);
  const setCalling = useBeatLoop(phase === "playing", state.fuseMs);

  return (
    <View style={styles.floor}>
      {live ? (
        <DanceRound key={roundNo} {...props} onCalling={setCalling} />
      ) : (
        <>
          <DanceScene
            state={state}
            overlay={
              phase === "countdown" && <CountdownOverlay state={state} />
            }
          />
          <View style={[styles.strip, styles.faded]}>
            <ListeningReplay
              prompt={round.prompt}
              speaking={false}
              voiceless={false}
              live={false}
              say={silent}
              saySlower={silent}
            />
          </View>
        </>
      )}
      <View style={[styles.strip, styles.answer, !live && styles.faded]}>
        <ListeningAnswer
          // Shut on the ready screen; opened afresh from the countdown, so it takes focus.
          key={phase === "idle" ? "ready" : "rounds"}
          ready={phase === "idle"}
          round={round}
          roundNo={roundNo}
          phase={phase}
          outcome={outcome}
          onSubmit={onSubmit}
        />
        <DanceNote state={state} />
      </View>
    </View>
  );
}

/** Nothing is said before the first round. */
const silent = () => undefined;

/** One round on the floor: Boom calls the word (REPLAY and SLOWER call it again), the note hops, the outcome shows. Mounted once per round. */
function DanceRound({
  state,
  pack,
  fuseLit,
  onSpoken,
  onCalling,
}: PlayAreaProps & {
  /** Boom starts or stops calling: the beat pauses under the call. */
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
    <>
      <DanceScene state={state} calling={speaking} fuseLit={fuseLit} />
      <View style={styles.strip}>
        <ListeningReplay
          prompt={round.prompt}
          speaking={speaking}
          voiceless={voiceless}
          live={phase === "playing"}
          say={say}
          saySlower={saySlower}
        />
      </View>
    </>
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
  // Before the first round: the round's controls already in the strip, greyed out.
  faded: { opacity: 0.45 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
