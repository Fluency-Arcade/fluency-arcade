import { padScore } from "@fluency-arcade/core/game/duel";
import {
  beatsPerMinute,
  bestCombo,
} from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { useTranslations } from "next-intl";

import type { ArcadeResultProps } from "@/game/types";

import go from "@/features/duel/gameOver.module.css";

import d from "./danceOff.module.css";

/** Dance-off's game over result, in place of the score: the score, the stage, NEW BEST, then the best combo and the last beat. */
export function DanceOffResult({ state }: ArcadeResultProps) {
  const t = useTranslations();

  return (
    <span className={d.result}>
      <span>
        {t("danceOff.result", {
          score: padScore(state.score),
          stage: state.stage,
        })}
        {state.newBest && <span className={go.newBest}>{t("newBest")}</span>}
      </span>
      <span>
        {t("danceOff.resultBeat", {
          combo: bestCombo(state.rounds),
          bpm: beatsPerMinute(state.fuseMs),
        })}
      </span>
    </span>
  );
}
