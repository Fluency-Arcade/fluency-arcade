import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useEffect, useEffectEvent, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Countdown } from "@/features/duel/Countdown";
import type { PlayAreaProps } from "@/game/controlsProps";
import { colors } from "@/theme/theme";

import { STRIP_PAD } from "./answerRoom";
import { DanceAnswer } from "./DanceAnswer";
import { DanceNote } from "./DanceNote";
import { DanceScene } from "./DanceScene";
import { ListeningReplay } from "./ListeningReplay";
import { useBeatLoop } from "./useBeatLoop";
import { useSpokenWord } from "./useSpokenWord";

/**
 * Listening, played as Dance-off (#1118, the web's #827; round 62 option A,
 * boards Dn62F*Phone, with round 66's phone answer row): the disco floor
 * over REPLAY and SLOWER, the answer the difficulty asks for (`DanceAnswer`,
 * #1251) and the line under it, with the drum loop on while a round runs.
 * The floor also holds the countdown. On the ready screen and in the
 * countdown the strip is already there, faded and shut (round 64), so
 * nothing moves on START.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { state, pack, fuseLit, onSubmit, onSpoken } = props;
  const { phase, rounds, outcome, round } = state;
  const live = phase === "playing" || phase === "resolving";
  // The round's number, so each round is said afresh and starts with nothing placed.
  const roundNo = rounds.length - (outcome ? 1 : 0);
  // Boom calls the word: the beat pauses under the call.
  const [calling, setCalling] = useState(false);

  useBeatLoop(phase === "playing" && !calling, state.fuseMs);

  return (
    <View style={styles.floor}>
      <DanceScene
        key={live ? roundNo : "ready"}
        state={state}
        calling={live && calling}
        fuseLit={live ? fuseLit : undefined}
        overlay={phase === "countdown" && <CountdownOverlay state={state} />}
      />
      <View style={[styles.strip, !live && styles.faded]}>
        <DanceAnswer
          round={round}
          roundNo={roundNo}
          phase={phase}
          outcome={outcome}
          onSubmit={onSubmit}
          replay={
            live ? (
              <RoundReplay
                key={roundNo}
                state={state}
                pack={pack}
                onSpoken={onSpoken}
                onCalling={setCalling}
              />
            ) : (
              <ListeningReplay
                prompt={round.prompt}
                speaking={false}
                voiceless={false}
                live={false}
                say={silent}
                saySlower={silent}
              />
            )
          }
        />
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
  onSpoken,
  onCalling,
}: Pick<PlayAreaProps, "state" | "pack" | "onSpoken"> & {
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
      saidOnce={round.saidOnce}
      say={say}
      saySlower={saySlower}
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
  // The strip under the floor ends under the note; the floor gives way first when a long sentence's tiles need the room.
  floor: { flex: 1, paddingBottom: 10, backgroundColor: colors.strip },
  strip: { paddingHorizontal: STRIP_PAD },
  // Before the first round: the round's controls already in the strip, greyed out.
  faded: { opacity: 0.45 },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
