"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";

import { TextInput } from "@/components/ui/TextInput";
import { EnterButton } from "@/features/duel/EnterButton";

import { type DanceAnswerProps, hearsMeaning } from "./danceAnswerProps";

import styles from "./danceOff.module.css";

/**
 * Listening's answer: the open box the player types what they heard into,
 * in the language, and sends with Enter or ENTER beside it. Once the round
 * is over it turns teal, or pink with what was typed struck through (LATE:
 * left grey, as it was never sent). It
 * stays mounted, read-only between rounds, so it keeps focus and a phone
 * keyboard stays open; each round empties it.
 */
export function ListeningAnswer({
  round,
  roundNo,
  phase,
  outcome,
  onSubmit,
}: DanceAnswerProps) {
  const t = useTranslations();
  // ANSWER IN set to the base language (#839): the box takes what it means.
  const label = t(
    hearsMeaning(round) ? "listening.meaningLabel" : "listening.answerLabel",
  );

  const fieldRef = useRef<HTMLInputElement>(null);
  const live = phase === "playing";
  const result =
    outcome && !live
      ? outcome.loser === "rival"
        ? "fieldRight"
        : "fieldMissed"
      : null;

  const submit = () => {
    const typed = fieldRef.current?.value.trim() ?? "";

    if (live && typed) {
      onSubmit(typed);
    }
  };

  return (
    <>
      <span
        data-focus-field
        className={`${styles.field} ${result ? styles[result] : ""} ${outcome?.reason === "timeout" ? styles.fieldLate : ""}`}
      >
        <TextInput
          ref={fieldRef}
          label={label}
          freshKey={live ? `round-${String(roundNo)}` : null}
          onEnter={submit}
          className={styles.input}
          lang={round.answerLang.code}
          dir={round.answerLang.dir}
          readOnly={!live}
          // The empty box says what goes in it (Ar64W1ReadyDanceDesk, #872).
          placeholder={label}
        />
      </span>
      <EnterButton disabled={!live} onPress={submit} className={styles.enter} />
    </>
  );
}
