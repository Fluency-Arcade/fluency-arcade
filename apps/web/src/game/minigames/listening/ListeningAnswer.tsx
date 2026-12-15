"use client";

import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { TextInput } from "@/components/ui/TextInput";
import { EnterButton } from "@/features/duel/EnterButton";

import styles from "./danceOff.module.css";

/**
 * Listening's answer: the open box the player types what they heard into,
 * in the language, and sends with Enter or ENTER beside it. Once the round
 * is over it turns teal, or pink with what was typed struck through. It
 * stays mounted, read-only between rounds, so it keeps focus and a phone
 * keyboard stays open; each round empties it.
 */
export function ListeningAnswer({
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
        className={`${styles.field} ${result ? styles[result] : ""}`}
      >
        <TextInput
          ref={fieldRef}
          label={t("listening.answerLabel")}
          freshKey={live ? `round-${String(roundNo)}` : null}
          onEnter={submit}
          className={styles.input}
          lang={round.answerLang.code}
          dir={round.answerLang.dir}
          readOnly={!live}
          // The ready screen's greyed box says what goes in it (Ar64W1ReadyDanceDesk).
          placeholder={
            phase === "idle" ? t("listening.answerLabel") : undefined
          }
        />
      </span>
      <EnterButton disabled={!live} onPress={submit} className={styles.enter} />
    </>
  );
}
