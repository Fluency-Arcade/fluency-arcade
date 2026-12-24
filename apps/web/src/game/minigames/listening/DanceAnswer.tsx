"use client";

import {
  boardWords,
  builtSentence,
} from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";

import { wordBreakStyle } from "@/components/LangSpan";
import { Button } from "@/components/ui/Button";

import { useSentenceTiles } from "../sentence-building/useSentenceTiles";
import { ChoiceRow } from "../shared/ChoiceControls";
import { WordBank } from "../shared/WordBank";

import g from "@/features/duel/game.module.css";

import d from "./danceOff.module.css";

/** What each of Dance-off's answer rows takes (#839). */
interface DanceAnswerProps {
  round: Round;
  /** Which round this is, so each one starts empty. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
}

/** Four blank answers on the ready screen and in the countdown, before a round deals its own. */
const BLANK_PICKS = ["1", "2", "3", "4"];

/**
 * Dance-off's answer row by the difficulty (#1250): a word's four meanings
 * to pick from, or a sentence's tiles to build it from. Before the first
 * round it is greyed out with nothing in it.
 */
export function DanceAnswer(props: DanceAnswerProps) {
  const { round, phase, roundNo } = props;
  const waiting = phase === "idle" || phase === "countdown";

  return round.promptKind === "gap" ? (
    <DanceBuild key={waiting ? "ready" : roundNo} {...props} />
  ) : (
    <DancePicks {...props} />
  );
}

/** A word's four meanings, chosen by tap or keys 1 to 4. */
function DancePicks({ round, phase, outcome, onSubmit }: DanceAnswerProps) {
  const t = useTranslations();
  const waiting = phase === "idle" || phase === "countdown";
  const shown: Round = waiting ? { ...round, options: BLANK_PICKS } : round;

  return (
    <>
      <div
        className={d.picks}
        role="group"
        aria-label={t("listening.meaningPicksLabel")}
      >
        <ChoiceRow
          round={shown}
          phase={phase}
          outcome={outcome}
          onSubmit={onSubmit}
          className={`${g.choiceRow} ${g.choiceRowFour}`}
        />
      </div>
      {/* BUILD's tiles row, kept empty, so stepping the difficulty moves nothing on the floor. */}
      <div className={d.tiles} aria-hidden="true" />
    </>
  );
}

/**
 * The sentence as built so far in the box, the shuffled tiles under
 * it with UNDO, which takes the last word back (Backspace too), and CHECK
 * (Enter too), which checks the order once every tile is placed.
 */
function DanceBuild({ round, phase, outcome, onSubmit }: DanceAnswerProps) {
  const t = useTranslations();
  const live = phase === "playing";
  const { placed, complete, tileRefs, checkRef, place, takeBack, check } =
    useSentenceTiles(round, live, onSubmit);
  const last = placed.at(-1);
  const result =
    outcome && !live
      ? outcome.loser === "rival"
        ? d.fieldRight
        : `${d.fieldMissed} ${outcome.reason === "timeout" ? d.fieldLate : ""}`
      : "";
  // The sentence's closing punctuation shows once every tile is placed.
  const shown = complete
    ? builtSentence(round, placed)
    : `${round.edges?.start ?? ""}${boardWords(round, placed).join(round.joined ? "" : " ")}`;

  return (
    <>
      <span className={`${d.field} ${result}`}>
        <output
          className={`${d.input} ${d.built}`}
          aria-label={t("listening.builtLabel")}
          lang={round.answerLang.code}
          dir={round.answerLang.dir}
          style={wordBreakStyle(round.answerLang)}
        >
          {placed.length > 0 ? shown : "\u00A0"}
        </output>
      </span>
      {/* CHECK, as Sentence building's: a phone has no keyboard Enter to stand in for it. */}
      <Button
        ref={checkRef}
        variant="primary"
        className={`${g.goldButton} ${d.enter} ${d.check}`}
        aria-disabled={!live || !complete}
        onClick={check}
      >
        {t("sentence.check")}
      </Button>
      <div className={d.tiles}>
        {phase !== "idle" && phase !== "countdown" && (
          <WordBank
            round={round}
            placed={placed}
            live={live}
            tileRefs={tileRefs}
            onPlace={place}
          />
        )}
        <Button
          className={d.undo}
          aria-label={t("listening.undoAria")}
          aria-disabled={!live || last === undefined}
          onClick={() => {
            if (last !== undefined) {
              takeBack(last);
            }
          }}
        >
          {t("listening.undo")}
        </Button>
      </div>
    </>
  );
}
