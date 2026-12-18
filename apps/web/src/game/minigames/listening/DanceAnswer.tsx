"use client";

import {
  boardWords,
  builtSentence,
} from "@fluency-arcade/core/game/minigames/sentence-building/sentenceBuildingRounds";
import type { AnswerBy, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";

import { wordBreakStyle } from "@/components/LangSpan";
import { Button } from "@/components/ui/Button";

import { useSentenceTiles } from "../sentence-building/useSentenceTiles";
import { ChoiceRow } from "../shared/ChoiceControls";
import { WordBank } from "../shared/WordBank";
import { type DanceAnswerProps, hearsMeaning } from "./danceAnswerProps";
import { ListeningAnswer } from "./ListeningAnswer";

import g from "@/features/duel/game.module.css";

import d from "./danceOff.module.css";

/** Four blank answers on the ready screen and in the countdown, before a round deals its own. */
const BLANK_PICKS = ["1", "2", "3", "4"];

/**
 * Dance-off's answer row by ANSWER BY (#839): the box to type into, four
 * answers to pick from, or the sentence's tiles to build it from. Before the
 * first round it is greyed out with nothing in it, as the box is.
 */
export function DanceAnswer({
  answerBy,
  ...props
}: DanceAnswerProps & { answerBy: AnswerBy }) {
  const { round, phase, roundNo } = props;
  const waiting = phase === "idle" || phase === "countdown";
  // A round dealt with nothing to pick or build is typed: BUILD with no sentence short enough to build.
  const by = waiting || round.options ? answerBy : "type";

  switch (by) {
    case "type":
      return <ListeningAnswer {...props} />;
    case "pick":
      return <DancePicks {...props} />;
    case "build":
      return <DanceBuild key={waiting ? "ready" : roundNo} {...props} />;
  }
}

/** PICK: four answers in the answer language, chosen by tap or keys 1 to 4; two by two for sentences. */
function DancePicks({ round, phase, outcome, onSubmit }: DanceAnswerProps) {
  const t = useTranslations();
  const waiting = phase === "idle" || phase === "countdown";
  const shown: Round = waiting ? { ...round, options: BLANK_PICKS } : round;

  return (
    <div
      className={d.picks}
      role="group"
      aria-label={t(
        hearsMeaning(round)
          ? "listening.meaningPicksLabel"
          : "listening.picksLabel",
      )}
    >
      <ChoiceRow
        round={shown}
        phase={phase}
        outcome={outcome}
        onSubmit={onSubmit}
        className={`${g.choiceRow} ${round.promptKind === "gap" ? d.pickSentences : g.choiceRowFour}`}
      />
    </div>
  );
}

/**
 * BUILD: the sentence as built so far in the box, the shuffled tiles under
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
