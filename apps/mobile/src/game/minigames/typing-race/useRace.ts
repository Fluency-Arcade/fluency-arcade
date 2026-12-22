import { AVALANCHE, RACE, RULES } from "@fluency-arcade/core/config/game";
import { runChase } from "@fluency-arcade/core/game/minigames/typing-race/avalanche";
import {
  initialRace,
  raceReducer,
  runLength,
} from "@fluency-arcade/core/game/minigames/typing-race/race";
import { runsLow } from "@fluency-arcade/core/game/minigames/typing-race/raceInput";
import { raceRounds } from "@fluency-arcade/core/game/minigames/typing-race/raceRounds";
import {
  dealAhead,
  type RaceDraw,
  racePool,
  type RaceText,
  startRaceDraw,
} from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";

import { bestQuery, saveRace } from "@/features/duel/accountSaves";
import { useSaveGame } from "@/features/duel/useSaveGame";

/**
 * An Avalanche run: wires core's pure reducer to this device's timers (the
 * countdown, and the clock counting up until the snow catches Stik, #923),
 * to the text's draw order, and to the account's best WPM and word history
 * (ADR 0008). Each run, START AGAIN included, deals a fresh draw.
 */
export function useRace(
  pack: LanguagePack,
  difficulty: Difficulty,
  text: RaceText,
  topic: Topic | undefined,
) {
  const [state, dispatch] = useReducer(raceReducer, undefined, initialRace);
  // The clock's last tick (`performance.now()`): one clock for the HUD, the scene and its sounds.
  const [now, setNow] = useState(0);
  const stateRef = useRef(state);
  const drawRef = useRef<RaceDraw | null>(null);
  const { phase, count, startedAt } = state;
  const packId = pack.meta.id;
  // Null until it loads.
  const { data: best = null } = useQuery(bestQuery(packId, "typing-race"));

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // The account's best, once read: the reducer marks a new best against it.
  useEffect(() => {
    dispatch({ type: "loadBest", best });
  }, [best]);

  const { leave } = useSaveGame(
    {
      startedAt,
      played: raceRounds(state).length > 0,
      over: phase === "gameOver",
    },
    (queryClient, endedAt) => saveRace(queryClient, packId, state, endedAt),
  );

  // GO: a fresh draw and clock, and the first stretch of text.
  const begin = useEffectEvent(() => {
    const draw = startRaceDraw(
      racePool(pack, text, difficulty, undefined, topic),
    );

    drawRef.current = draw;
    dispatch({
      type: "start",
      pieces: dealAhead(draw, RACE.wordsAhead),
      // No time limit: the run lasts until the snow catches Stik (#923).
      at: performance.now(),
    });
  });

  // Countdown: one beat per number, a shorter one on GO, then the text.
  useEffect(() => {
    if (phase !== "countdown") {
      return;
    }

    const t = setTimeout(
      () => {
        if (count > 0) {
          dispatch({ type: "tick" });
        } else {
          begin();
        }
      },
      count > 0 ? RULES.countdownBeatMs : RULES.countdownGoMs,
    );

    return () => clearTimeout(t);
  }, [phase, count]);

  // The clock runs from the first moment the player can type, not their
  // first key. The snow catching Stik stops the run: typing stops counting
  // there, and he tumbles under CAUGHT! before game over.
  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    const id = setInterval(() => {
      const at = performance.now();
      const race = stateRef.current;
      const { caughtAt } = runChase(race, difficulty, at);

      setNow(at);

      if (caughtAt == null) {
        return;
      }

      if (race.stoppedAt == null) {
        dispatch({ type: "stop", at: caughtAt });
      }

      if (at >= caughtAt + AVALANCHE.tumbleMs) {
        clearInterval(id);
        dispatch({ type: "timeUp" });
      }
    }, 100);

    return () => clearInterval(id);
  }, [phase, startedAt, difficulty]);

  /** START on the ready screen, or START AGAIN after game over. */
  const start = () => dispatch({ type: "countdown" });

  /** BACK during the run or at game over: sent as leaving it is, then the ready screen (#1175). */
  const toReady = () => {
    leave();
    dispatch({ type: "ready" });
  };

  /** What the input holds now. More text is dealt whenever the run is low on it. */
  const type = (value: string) => {
    const draw = drawRef.current;

    // React Native doesn't say which syllable a keyboard is still composing.
    if (draw && runsLow(state, value, "")) {
      dispatch({ type: "deal", pieces: dealAhead(draw, RACE.wordsAhead) });
    }

    dispatch({ type: "input", value, composing: "", at: performance.now() });
  };

  /** Enter finishes the word typed so far, as Space does. */
  const enter = () => dispatch({ type: "enter", at: performance.now() });

  // A tick from the run before can still be in `now` until this run's first.
  const at = Math.max(now, startedAt);
  /** Whole seconds survived, standing still once the run has stopped: none before GO. */
  const secondsSurvived =
    phase === "playing" || phase === "gameOver"
      ? Math.floor(runLength(state, at) / 1000)
      : 0;

  return {
    state,
    now: at,
    secondsSurvived,
    start,
    toReady,
    type,
    enter,
  };
}
