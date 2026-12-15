"use client";

import { needsOwnKeyboard } from "@fluency-arcade/core/lib/script";

import { FuseBar } from "@/features/duel/FuseBar";

import type { PlayAreaProps } from "../../types";
import { ListeningAnswer } from "./ListeningAnswer";
import { ListeningFeedback } from "./ListeningFeedback";
import { ListeningReplay, useReplayKeys } from "./ListeningReplay";
import { useSpokenWord } from "./useSpokenWord";

import styles from "./listening.module.css";

/**
 * Listening's board while a round is on (design round 32, layout E, with
 * Numbers' open box in place of the four meanings, #804): the REPLAY and
 * SLOWER column with the fuse under it beside the answer box; on a portrait
 * screen the column sits on top. The outcome takes the column's place.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { round, rounds, outcome, phase } = props.state;
  // The round's number, so each round is said afresh and its box starts empty.
  const roundNo = rounds.length - (outcome ? 1 : 0);

  return (
    <div className={styles.play}>
      <ListeningSide key={roundNo} {...props} />
      <ListeningAnswer
        round={round}
        roundNo={roundNo}
        phase={phase}
        outcome={outcome}
        onSubmit={props.onSubmit}
      />
    </div>
  );
}

/** REPLAY, SLOWER and the fuse, or the outcome once the round is over. Mounted once per round. */
function ListeningSide({ state, pack, fuseLit, onSpoken }: PlayAreaProps) {
  const { round, phase, outcome, promptSpoken } = state;
  const live = phase === "playing";
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    pack.meta.target.voices,
    onSpoken,
  );

  useReplayKeys(
    live,
    say,
    saySlower,
    needsOwnKeyboard(pack.meta.target.script),
  );

  return (
    <div className={styles.side}>
      {outcome && phase === "resolving" ? (
        <ListeningFeedback state={state} outcome={outcome} />
      ) : (
        <>
          <ListeningReplay
            prompt={round.prompt}
            speaking={speaking}
            voiceless={voiceless}
            live={live}
            say={say}
            saySlower={saySlower}
          />
          <FuseBar
            lit={fuseLit}
            active
            waiting={!promptSpoken}
            className={styles.fuse}
          />
        </>
      )}
    </div>
  );
}
