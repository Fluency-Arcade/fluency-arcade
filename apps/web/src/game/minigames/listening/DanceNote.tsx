import { RULES } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { AnswerBy } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";

import { LangSpan } from "@/components/LangSpan";

import { hearsMeaning } from "./danceAnswerProps";

import d from "./danceOff.module.css";

/**
 * The line under the answer row: the spacing note while a round is typed in
 * the target language (blank otherwise, #839), then RIGHT with its points
 * (times the combo), or MISS (LATE when the note got there first) with the
 * right answer.
 */
export function DanceNote({
  state,
  answerBy,
}: {
  state: DuelState;
  answerBy: AnswerBy;
}) {
  const t = useTranslations();

  const { phase, outcome, round, combo } = state;

  if (phase !== "resolving" || !outcome) {
    return (
      <p className={d.note}>
        {answerBy === "type" && !hearsMeaning(round)
          ? t("listening.spacingNote")
          : "\u00A0"}
      </p>
    );
  }

  if (outcome.loser === "rival") {
    return (
      <p className={d.note} role="status">
        <span className={`${d.noteLabel} ${d.noteRight}`}>
          {t("danceOff.right")}
        </span>
        {" · "}
        {t("danceOff.points", {
          base: RULES.pointsPerHit * round.tier,
          combo: Math.min(combo, RULES.comboCap),
        })}
      </p>
    );
  }

  return (
    <p className={d.note} role="status">
      <span className={`${d.noteLabel} ${d.noteMiss}`}>
        {outcome.reason === "timeout" ? t("danceOff.late") : t("danceOff.miss")}
      </span>
      {" · "}
      {t("danceOff.itWas")}{" "}
      <LangSpan t={round.reveal} className={d.noteRight} />
    </p>
  );
}
