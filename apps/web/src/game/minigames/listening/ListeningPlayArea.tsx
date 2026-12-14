"use client";

import {
  type ChoiceMark,
  choiceMark,
} from "@fluency-arcade/core/game/minigames/shared/choiceMark";
import type { Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { ChoiceButton } from "@/components/ui/ChoiceButton";
import { FuseBar } from "@/features/duel/FuseBar";
import { useFitHeight } from "@/lib/useFitText";

import type { PlayAreaProps } from "../../types";
import { useChoiceKeys } from "../shared/ChoiceControls";
import { ListeningFeedback } from "./ListeningFeedback";
import { ListeningReplay, useReplayKeys } from "./ListeningReplay";
import { useSpokenWord } from "./useSpokenWord";

import styles from "./listening.module.css";

const NO_OPTIONS: string[] = [];

/**
 * Listening's board while a round is on (design round 32, layout E): the
 * REPLAY and SLOWER column with the fuse under it beside the four meanings,
 * a word's or a sentence's, one per row; on a portrait screen the column sits
 * on top. The outcome takes the column's place.
 */
export function ListeningPlayArea(props: PlayAreaProps) {
  const { rounds, outcome } = props.state;

  // Keyed by the round's number, so each round is said afresh.
  return <ListeningRound key={rounds.length - (outcome ? 1 : 0)} {...props} />;
}

function ListeningRound({
  state,
  pack,
  fuseLit,
  onSubmit,
  onSpoken,
}: PlayAreaProps) {
  const t = useTranslations();

  const { round, phase, outcome, promptSpoken } = state;
  const live = phase === "playing";
  const options = round.options ?? NO_OPTIONS;
  const meaningsRef = useRef<HTMLDivElement>(null);
  const { speaking, say, saySlower, voiceless } = useSpokenWord(
    round.prompt,
    pack.meta.target.voices,
    onSpoken,
  );

  useChoiceKeys(meaningsRef, live, options, onSubmit);

  useReplayKeys(live, say, saySlower);

  return (
    <div className={styles.play}>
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
      <div
        ref={meaningsRef}
        role="group"
        aria-label={t("listening.meaningsLabel")}
        className={styles.meanings}
      >
        {options.map((option, i) => (
          <Meaning
            key={`${round.promptId}-${option}`}
            round={round}
            option={option}
            n={i + 1}
            mark={choiceMark(option, round, outcome)}
            live={live}
            onSubmit={onSubmit}
          />
        ))}
      </div>
    </div>
  );
}

/** One meaning row: it wraps a long meaning, and steps its text down rather than cut it off. */
function Meaning({
  round,
  option,
  n,
  mark,
  live,
  onSubmit,
}: {
  round: Round;
  option: string;
  n: number;
  mark: ChoiceMark | undefined;
  live: boolean;
  onSubmit: (answer: string) => void;
}) {
  const textRef = useRef<HTMLSpanElement | null>(null);

  useFitHeight(textRef, [option]);

  return (
    <ChoiceButton
      keyNumber={n}
      mark={mark}
      className={`${styles.meaning} ${mark ? styles.marked : ""}`}
      keyClassName={styles.key}
      lang={round.answerLang.code}
      dir={round.answerLang.dir}
      disabled={!live}
      onClick={() => onSubmit(option)}
    >
      <span ref={textRef} className={styles.meaningText}>
        {option}
      </span>
    </ChoiceButton>
  );
}
