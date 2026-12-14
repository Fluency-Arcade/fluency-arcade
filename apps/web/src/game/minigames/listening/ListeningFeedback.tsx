"use client";

import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { Outcome } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import {
  LangSpan,
  wordBreakStyle,
  WordWithReading,
} from "@/components/LangSpan";
import type { Translator } from "@/i18n/translator";
import { useFitHeight } from "@/lib/useFitText";

import styles from "./listening.module.css";

/** The panel's label and colour: the STAGE or COMEBACK band's on a right answer that is one. */
function bandOf(outcome: Outcome, stage: number, t: Translator) {
  if (outcome.reason === "timeout") {
    return { label: t("tooSlow"), tone: styles.wrong };
  }

  if (outcome.reason === "wrong") {
    return { label: t("wrong"), tone: styles.wrong };
  }

  if (outcome.stageCleared) {
    return {
      label: t("stageUp", { stage: stage + 1 }),
      tone: styles.stage,
    };
  }

  return {
    label: outcome.comeback ? t("comeback") : t("correct"),
    tone: styles.right,
  };
}

/**
 * Listening's outcome, in place of REPLAY and the fuse: the written word, so
 * the player links sound and spelling, and its meaning after a miss (any
 * round this player didn't win). Long words and meanings step down to fit the panel.
 */
export function ListeningFeedback({
  state,
  outcome,
}: {
  state: DuelState;
  outcome: Outcome;
}) {
  const t = useTranslations();

  const { round } = state;
  const ref = useRef<HTMLDivElement | null>(null);
  const { label, tone } = bandOf(outcome, state.stage, t);

  useFitHeight(ref, [state.fxKey]);

  return (
    <div ref={ref} className={`${styles.feedback} ${tone}`}>
      <span className={styles.feedbackLabel}>{label}</span>
      <span
        className={styles.written}
        lang={round.prompt.lang}
        dir={round.prompt.dir}
        style={wordBreakStyle(round.prompt)}
      >
        <WordWithReading
          text={round.prompt.text}
          reading={round.prompt.reading}
        />
      </span>
      {outcome.loser !== "rival" && (
        <LangSpan t={round.reveal} className={styles.revealed} />
      )}
    </div>
  );
}
