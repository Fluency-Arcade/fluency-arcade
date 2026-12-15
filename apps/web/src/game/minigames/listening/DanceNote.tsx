import { RULES } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useTranslations } from "next-intl";

import { LangSpan } from "@/components/LangSpan";

import d from "./danceOff.module.css";

/**
 * The line under the answer box: the spacing note while a round is on, then
 * RIGHT with its points (times the combo), or MISS (LATE when the note got
 * there first) with what was said.
 */
export function DanceNote({ state }: { state: DuelState }) {
  const t = useTranslations();

  const { phase, outcome, round, combo } = state;

  if (phase !== "resolving" || !outcome) {
    return <p className={d.note}>{t("listening.spacingNote")}</p>;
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
      <LangSpan t={round.prompt} className={d.noteRight} />
    </p>
  );
}
