"use client";

import {
  NUMBER_DIGITS,
  NUMBER_SEPARATOR,
  numberKindOf,
} from "@fluency-arcade/core/game/minigames/numbers/numberPrompts";
import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { TextInput } from "@/components/ui/TextInput";

import g from "@/features/duel/game.module.css";

import styles from "./numbers.module.css";

/** The boxes' digit slots either side of the drawn colon or slash. */
const PAIR = NUMBER_DIGITS / 2;

/**
 * Numbers' answer: one real numeric `<input>`, drawn as four boxes with the
 * colon or slash between (round 57, board D). Digits fill left to right, the
 * next box outlined; Backspace steps back and Enter answers. Once the round
 * is over the boxes turn green, or red with the right answer in them, and a
 * screen-reader-only line says which. The field stays mounted, read-only
 * between rounds, so it keeps focus and a phone keyboard stays open.
 */
export function AnswerBoxes({
  round,
  roundNo,
  phase,
  outcome,
  onSubmit,
}: {
  round: Round;
  /** Which round this is, so each one starts empty. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
}) {
  const t = useTranslations();

  const inputRef = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState({ roundNo, digits: "" });
  const digits = typed.roundNo === roundNo ? typed.digits : "";
  const kind = numberKindOf(round);
  const live = phase === "playing";
  const result =
    outcome && !live
      ? outcome.reason === "correct"
        ? "right"
        : "wrong"
      : null;
  // The right answer's digits, without the drawn colon or slash.
  const shown =
    result === "wrong" ? round.reveal.text.replace(/\D/g, "") : digits;

  const onInput = () => {
    const field = inputRef.current;

    if (!field) {
      return;
    }

    // Only digits go in; the colon or slash is drawn, never typed.
    const clean = field.value.replace(/\D/g, "").slice(0, NUMBER_DIGITS);

    field.value = clean;
    // Digits always go in at the end, where the outlined box is.
    field.setSelectionRange(clean.length, clean.length);
    setTyped({ roundNo, digits: clean });
  };

  // An arrow key or a click can't move the unseen caret into the middle.
  const keepCaretAtEnd = () => {
    const field = inputRef.current;

    if (field && field.selectionStart !== field.value.length) {
      field.setSelectionRange(field.value.length, field.value.length);
    }
  };

  const submit = () => {
    if (live && digits) {
      onSubmit(digits);
    }
  };

  return (
    <div className={`${styles.answer} ${result ? styles[result] : ""}`}>
      <span data-focus-field className={styles.field}>
        <TextInput
          ref={inputRef}
          label={t(`numbers.answerLabel.${kind}`)}
          freshKey={live ? `round-${String(roundNo)}` : null}
          onEnter={submit}
          onInput={onInput}
          onSelect={keepCaretAtEnd}
          className={styles.input}
          lang={round.answerLang.code}
          inputMode="numeric"
          maxLength={NUMBER_DIGITS}
          readOnly={!live}
        />
        <span className={styles.cells} aria-hidden="true">
          {Array.from({ length: NUMBER_DIGITS }, (_, i) => (
            <Cell
              key={i}
              digit={shown.charAt(i)}
              next={live && i === digits.length}
              separator={i === PAIR - 1 ? NUMBER_SEPARATOR[kind] : null}
            />
          ))}
        </span>
      </span>
      <ResultLine result={result} answer={round.reveal.text} />
    </div>
  );
}

/** The outcome for screen readers only: the boxes show it on screen. */
function ResultLine({
  result,
  answer,
}: {
  result: "right" | "wrong" | null;
  /** The right answer as the boxes show it, 03:45. */
  answer: string;
}) {
  const t = useTranslations();

  return (
    <span role="status" className={g.srOnly}>
      {result === "right"
        ? t("numbers.right")
        : result === "wrong"
          ? t("numbers.wrong", { answer })
          : ""}
    </span>
  );
}

/** One digit box, and the colon or slash after it when it ends the first pair. */
function Cell({
  digit,
  next,
  separator,
}: {
  digit: string;
  next: boolean;
  separator: string | null;
}) {
  return (
    <>
      <span className={`${styles.cell} ${next ? styles.next : ""}`}>
        {digit}
      </span>
      {separator && <span className={styles.separator}>{separator}</span>}
    </>
  );
}
