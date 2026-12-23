"use client";

import { choiceMark } from "@fluency-arcade/core/game/minigames/shared/choiceMark";
import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from "react";

import { WordWithReading } from "@/components/LangSpan";
import { ChoiceButton } from "@/components/ui/ChoiceButton";
import { numberKey } from "@/lib/keys";
import { useArrowFocus } from "@/lib/useArrowFocus";
import { FIT_STEPS_CHOICE, useFitText } from "@/lib/useFitText";

import type { ControlsProps } from "../../types";

import styles from "@/features/duel/game.module.css";

const NO_OPTIONS: string[] = [];

/**
 * The keys of a choice minigame's options inside `rowRef`: number keys 1–9
 * pick one while the round is live, and the arrow keys move between them. A
 * live round with nothing focused (the last pick's option went disabled)
 * puts focus on the first option, so the arrow keys and Enter work at once.
 */
export function useChoiceKeys(
  rowRef: RefObject<HTMLElement | null>,
  live: boolean,
  options: readonly string[],
  onSubmit: (answer: string) => void,
) {
  useArrowFocus(rowRef);
  const submitFromEffect = useEffectEvent(onSubmit);

  // A layout effect, so the number keys listen from the commit that shows
  // the round: a passive effect runs after paint, and the browser may handle
  // a key pressed in between first, losing it (#1199).
  useLayoutEffect(() => {
    if (!live) {
      return;
    }

    const onKey = (e: globalThis.KeyboardEvent) => {
      const n = numberKey(e, options.length);

      if (n !== undefined) {
        submitFromEffect(options[n - 1]);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [live, options]);

  // After paint, so a screen's own focus effect (the script lesson's row)
  // goes first; again on each new round's options.
  useEffect(() => {
    if (live && document.activeElement === document.body) {
      rowRef.current
        ?.querySelector<HTMLButtonElement>("button")
        ?.focus({ preventScroll: true });
    }
  }, [rowRef, live, options]);
}

/**
 * The picking layout shared by the choice minigames: the options in a row
 * (two by two when there are four, on a phone), picked by tap, keys 1 to 9,
 * or the arrow keys and Enter.
 */
export function ChoiceControls(props: ControlsProps) {
  const four = (props.round.options ?? NO_OPTIONS).length === 4;

  return (
    <ChoiceRow
      {...props}
      className={
        four ? `${styles.choiceRow} ${styles.choiceRowFour}` : styles.choiceRow
      }
    />
  );
}

/** A choice minigame's options laid out by `className`, with their keys and shared text size. */
export function ChoiceRow({
  round,
  phase,
  outcome,
  onSubmit,
  className,
}: Omit<ControlsProps, "pack"> & { className: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const options = round.options ?? NO_OPTIONS;
  const live = phase === "playing";
  // Before the first round the choices stay blank so they don't give the sample away.
  const waiting = phase === "idle" || phase === "countdown";

  // One shared size for the row, so a short option doesn't look oddly large
  // next to a long one that had to shrink.
  useFitText(
    () =>
      buttonRefs.current.filter((el): el is HTMLButtonElement => el != null),
    () => buttonRefs.current[0]?.clientWidth ?? 0,
    [round.promptId],
    FIT_STEPS_CHOICE,
  );

  useChoiceKeys(rowRef, live, options, onSubmit);

  return (
    <div ref={rowRef} className={className}>
      {options.map((option, i) => (
        <ChoiceButton
          key={`${round.promptId}-${option}`}
          ref={(el) => {
            buttonRefs.current[i] = el;
          }}
          keyNumber={i + 1}
          mark={choiceMark(option, round, outcome)}
          className={styles.choiceButton}
          lang={round.answerLang.code}
          dir={round.answerLang.dir}
          disabled={!live}
          onClick={() => onSubmit(option)}
        >
          {waiting ? (
            "\u00A0"
          ) : (
            <WordWithReading text={option} reading={round.readings?.[option]} />
          )}
        </ChoiceButton>
      ))}
    </div>
  );
}
