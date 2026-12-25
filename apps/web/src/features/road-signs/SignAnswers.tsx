"use client";

import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import { ROAD_SIGNS } from "@fluency-arcade/core/config/roadSigns";
import type { RoadSignsState } from "@fluency-arcade/core/features/road-signs/roadSigns";
import { useTranslations } from "next-intl";

import { ChoiceRow } from "@/game/minigames/shared/ChoiceControls";

import { FuseBar } from "../duel/FuseBar";

import game from "../duel/game.module.css";
import r from "./roadSigns.module.css";

/**
 * The four answers under the scene (#1318): in place from the start, blank
 * and disabled while a sign is up, then the meanings to pick from by tap,
 * keys 1 to 4, or the arrow keys and Enter, with the answer time over
 * them. On HARD a tag names the sign being answered, 1ST then 2ND, its
 * room kept so nothing moves.
 */
export function SignAnswers({
  state,
  fuseLit,
  onPick,
}: {
  state: RoadSignsState;
  fuseLit: number;
  onPick: (option: string) => void;
}) {
  const t = useTranslations();
  const { phase, step, turn, outcome, round, difficulty } = state;
  const signUp = phase === "playing" && step === "sign";
  const answering = phase === "playing" && step === "answer";
  // Which sign the answers are for: shown from when they fill until the next sign rides in.
  const tagged = answering || phase === "resolving";

  return (
    <div className={`${game.controlStrip} ${r.answers}`}>
      <div className={r.clock}>
        {ROAD_SIGNS.signs[difficulty] > 1 && (
          <span className={`${r.tag} ${tagged ? "" : r.tagOff}`}>
            {turn === 0 ? t("roadSigns.first") : t("roadSigns.second")}
          </span>
        )}
        <FuseBar
          lit={answering ? fuseLit : FUSE_SEGMENTS}
          active={answering}
          className={r.fuse}
        />
      </div>
      <div role="group" aria-label={t("roadSigns.answersAria")}>
        <ChoiceRow
          // A new row as the answers fill, so its words are sized to fit then (the row fits once per round).
          key={signUp ? "blank" : "filled"}
          round={round}
          // While a sign is up the row is as before the first round: blank and disabled.
          phase={signUp ? "countdown" : phase}
          outcome={outcome}
          animating={state.animating}
          onSubmit={onPick}
          className={`${game.choiceRow} ${game.choiceRowFour} ${r.choices}`}
        />
      </div>
    </div>
  );
}
