"use client";

import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { TextInput } from "@/components/ui/TextInput";

import styles from "./listening.module.css";

/**
 * Listening's answer: Numbers' one open box, here a visible text field the
 * player types what they heard into, in the language, and sends with Enter.
 * Once the round is over it turns green, or red with what was typed struck
 * through. It stays mounted, read-only between rounds, so it keeps focus and
 * a phone keyboard stays open; each round empties it.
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
    <div className={styles.answer}>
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
        />
      </span>
      <p className={styles.note}>{t("listening.spacingNote")}</p>
    </div>
  );
}
