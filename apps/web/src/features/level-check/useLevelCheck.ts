import { LEVEL_CHECK } from "@fluency-arcade/core/config/game";
import {
  type Band,
  firstStep,
  levelCheck,
  type LevelCheckAction,
  type LevelCheckState,
  type LevelDeck,
  SCRIPT_ANSWERS,
  type ScriptAnswer,
  WHERE_ANSWERS,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useReducer, useTransition } from "react";

import { setEveryDifficulty } from "@/features/arcade/soloSettings";

import type { LevelPlace } from "./LevelCheck";
import { levelNudges } from "./levelNudges";
import { finishLevelCheck } from "./server/levelCheckDone";

/**
 * The level check's state, from the pack's first step, and its ways out:
 * `finish` sets the difficulty found (none on SKIP) and leaves, `begin`
 * starts the bands at WHERE ARE YOU?'s answer (BRAND NEW: EASY and done),
 * `readScript` answers CAN YOU READ …? (YES: WHERE ARE YOU?, NOT YET: as
 * BRAND NEW, then the script lesson where the pack has one, #995).
 */
export function useLevelCheck(
  deck: LevelDeck,
  place: LevelPlace,
  hasLesson: boolean,
) {
  const [state, dispatch] = useReducer(
    (s: LevelCheckState, a: LevelCheckAction) => levelCheck(deck, s, a),
    deck.pack,
    firstStep,
  );
  const [leaving, startLeaving] = useTransition();

  const finish = (difficulty: Difficulty | null, toLesson = false) => {
    if (leaving) {
      return;
    }

    if (difficulty) {
      setEveryDifficulty(difficulty);
      levelNudges.set(String(LEVEL_CHECK.nudgeGames));
    }

    startLeaving(async () => {
      await finishLevelCheck(place, toLesson);
    });
  };

  const begin = (band: Band | null) => {
    if (leaving) {
      return;
    }

    if (band === null) {
      finish("easy");

      return;
    }

    dispatch({ type: "begin", band, seed: String(Math.random()) });
  };

  const readScript = (answer: ScriptAnswer) => {
    if (leaving) {
      return;
    }

    const where = SCRIPT_ANSWERS[answer];

    if (where === null) {
      dispatch({ type: "readsScript" });
    } else if (hasLesson) {
      finish("easy", true);
    } else {
      begin(WHERE_ANSWERS[where]);
    }
  };

  return { state, dispatch, leaving, finish, begin, readScript };
}
