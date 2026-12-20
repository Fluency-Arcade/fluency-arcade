"use client";

import type { ScriptLessonState } from "@fluency-arcade/core/features/script/scriptLesson";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { SpeakerIcon } from "../../components/icons/SpeakerIcon";
import { Button } from "../../components/ui/Button";
import { ChoiceButton } from "../../components/ui/ChoiceButton";
import { useChoiceKeys } from "../../game/minigames/shared/ChoiceControls";
import { useFocusIfLost } from "./useFocusIfLost";

import s from "./script.module.css";

const NO_OPTIONS: string[] = [];

/**
 * A group's drill: its rounds as squares, the letter big (said on tap), and four sounds to pick from
 * (tap, or keys 1 to 4). Once picked, a right pick shows teal; a wrong one
 * red, with the right one teal, and no strikethrough.
 */
export function DrillStep({
  state,
  language,
  canSay,
  onSay,
  onAnswer,
}: {
  state: Extract<ScriptLessonState, { step: "drill" }>;
  language: LanguageInfo;
  canSay: boolean;
  onSay: (letter: ScriptLetter) => void;
  onAnswer: (sound: string) => void;
}) {
  const t = useTranslations();

  const rowRef = useRef<HTMLDivElement>(null);
  const round = state.rounds.at(state.round);
  const pick = state.picks.at(state.round);
  const options = round?.options ?? NO_OPTIONS;

  // The row itself takes focus as the drill opens (before `useChoiceKeys`
  // would give it to the first answer), so a second Enter on PRACTISE
  // answers nothing unseen; keys 1 to 4 still pick.
  useFocusIfLost(rowRef);
  useChoiceKeys(rowRef, round != null && pick == null, options, onAnswer);

  if (!round) {
    return null;
  }

  const optionClass = (option: string) => {
    if (pick == null) {
      return "";
    }

    if (option === round.letter.sound) {
      return s.right;
    }

    return option === pick ? s.wrong : s.dim;
  };

  const letter = (
    <span className={s.bigLetter} lang={language.code} dir={language.dir}>
      {round.letter.letter}
    </span>
  );

  return (
    <>
      <div className={s.panel}>
        <RoundSquares state={state} />
        {canSay ? (
          <Button
            className={s.big}
            aria-label={t("script.sayLetter", { letter: round.letter.letter })}
            onClick={() => onSay(round.letter)}
          >
            <SpeakerIcon on className={s.speaker} />
            {letter}
          </Button>
        ) : (
          <span className={s.big}>{letter}</span>
        )}
      </div>
      <div
        ref={rowRef}
        tabIndex={-1}
        role="group"
        aria-label={t("script.sounds")}
        className={s.picks}
      >
        {options.map((option, i) => (
          <ChoiceButton
            key={`${String(state.round)}:${option}`}
            keyNumber={i + 1}
            className={`${s.pick} ${optionClass(option)}`}
            onClick={(e) => {
              // PRACTISE sits where these appear: the second click of a
              // double-click there must not answer the first round unseen.
              if (e.detail > 1) {
                return;
              }

              onAnswer(option);
            }}
          >
            {option}
          </ChoiceButton>
        ))}
      </div>
    </>
  );
}

/** The drill's rounds as squares: teal right, red wrong, gold the one shown, light still to come. */
function RoundSquares({
  state,
}: {
  state: Extract<ScriptLessonState, { step: "drill" }>;
}) {
  const t = useTranslations();

  const squareClass = (i: number) => {
    const pick = state.picks.at(i);

    if (pick != null) {
      return pick === state.rounds.at(i)?.letter.sound ? s.sqRight : s.sqWrong;
    }

    // Once this round is judged, the next one's square is already gold (board ko-D-wrong).
    const now = state.round + (state.picks.length > state.round ? 1 : 0);

    return i === now ? s.sqNow : "";
  };

  return (
    <span
      className={s.squares}
      role="img"
      aria-label={t("script.progress", {
        n: state.round + 1,
        of: state.rounds.length,
      })}
    >
      {state.rounds.map((_, i) => (
        // The rounds are fixed while the drill is shown.
        <span key={i} className={squareClass(i)} />
      ))}
    </span>
  );
}
