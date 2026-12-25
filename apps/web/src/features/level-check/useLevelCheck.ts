import { LEVEL_CHECK } from "@fluency-arcade/core/config/game";
import {
  type Band,
  difficultyForLevel,
  firstStep,
  levelCheck,
  type LevelCheckAction,
  type LevelCheckState,
  type LevelDeck,
  SCRIPT_ANSWERS,
  type ScriptAnswer,
  WHERE_ANSWERS,
  wordLevelFor,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import { knownRecordOf } from "@fluency-arcade/core/features/level-check/topicCheck";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { useReducer, useTransition } from "react";

import { setWordLevel } from "@/features/arcade/arcadeBook";
import { setLevelDifficulty } from "@/features/arcade/soloSettings";
import { newDuelId, sendRecord } from "@/features/duel/history";

import type { LevelPlace } from "./LevelCheck";
import { levelNudges } from "./levelNudges";
import { finishLevelCheck } from "./server/levelCheckDone";

/**
 * The level check's state, from the pack's first step, and its ways out:
 * `finish` sets the level found (none on SKIP) and leaves, `start`
 * sets it and opens TOPICS YOU KNOW? on a pack that offers topics (#996),
 * `leave` saves the words its topic bands proved and leaves, `begin`
 * starts the bands at WHERE ARE YOU?'s answer (BRAND NEW: level 0 and done),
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
  // TOPICS YOU KNOW? comes after the result on a pack that offers topics (#996).
  const topicsFollow = offeredTopics(deck.pack, "words").length > 0;

  const leave = (saved: readonly string[], toLesson = false) => {
    if (leaving) {
      return;
    }

    startLeaving(async () => {
      if (saved.length > 0) {
        // Kept before leaving, so the hub and the Wordbook already count them.
        await sendRecord(knownRecordOf(newDuelId(), deck.pack.meta.id, saved));
      }

      await finishLevelCheck(place, toLesson);
    });
  };

  const setLevel = (level: number) => {
    setLevelDifficulty(difficultyForLevel(level));
    setWordLevel(wordLevelFor(level));
    levelNudges.set(String(LEVEL_CHECK.nudgeGames));
  };

  const finish = (level: number | null, toLesson = false) => {
    if (leaving) {
      return;
    }

    if (level !== null) {
      setLevel(level);
    }

    leave([], toLesson);
  };

  const start = (level: number) => {
    if (leaving) {
      return;
    }

    setLevel(level);

    if (topicsFollow) {
      dispatch({ type: "topics" });
    } else {
      leave([]);
    }
  };

  const begin = (band: Band | null) => {
    if (leaving) {
      return;
    }

    if (band === null) {
      finish(0);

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
      finish(0, true);
    } else {
      begin(WHERE_ANSWERS[where]);
    }
  };

  return {
    state,
    dispatch,
    leaving,
    topicsFollow,
    finish,
    start,
    leave,
    begin,
    readScript,
  };
}
