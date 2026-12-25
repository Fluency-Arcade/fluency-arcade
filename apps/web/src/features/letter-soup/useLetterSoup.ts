import { LETTER_SOUP_ID, RULES } from "@fluency-arcade/core/config/game";
import { arcadeWords } from "@fluency-arcade/core/features/arcade/arcadeWords";
import {
  dailySeed,
  dailyWords,
  isTodaysBowl,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import { startSoupDraw } from "@fluency-arcade/core/features/letter-soup/soupDraw";
import { soupRecord } from "@fluency-arcade/core/features/letter-soup/soupRecord";
import {
  type Bowl,
  dealDue,
  initialSoup,
  soupReducer,
} from "@fluency-arcade/core/features/letter-soup/soupRun";
import type { ArcadeBook, Difficulty } from "@fluency-arcade/core/game/types";
import { seededRandom } from "@fluency-arcade/core/lib/random";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useReducer, useRef } from "react";

import { recordBest } from "@/features/account/progress";
import { newDuelId, sendRecord } from "@/features/duel/history";
import { WORD_STATS_KEY } from "@/features/wordbook/wordStats";

import { keepTodaysBowl, readSoupDays, soupToday } from "./soupDays";

/** The run clock's beat: how often the time bar, TIME UP and the next bowl are checked. */
const CLOCK_MS = 100;

/** A run's id in word history, and its draw. */
interface Run {
  id: string;
  next: () => Bowl;
}

/**
 * A Letter soup run's controller: wires the pure reducer to the countdown,
 * the run clock, the draw (TODAY'S BOWL's seeded one for the day's first
 * run in the pack at the difficulty, else the word mix), the tab being
 * hidden, the days kept in this browser, the best score and word history
 * (accounts only). Each run, play again included, deals a fresh draw.
 */
export function useLetterSoup(
  pack: LanguagePack,
  difficulty: Difficulty,
  /** What an ordinary run deals from at GO (the word mix, #1247). */
  arcade: ArcadeBook,
  /** The account's best in this pack, as the page read it; null for a guest. */
  best: number | null,
) {
  const [state, dispatch] = useReducer(soupReducer, best, initialSoup);
  const stateRef = useRef(state);
  const runRef = useRef<Run | null>(null);
  const packId = pack.meta.id;
  const { phase, count, score } = state;

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // GO: a fresh draw and run id, and the first bowl. Only the countdown's timeout calls it.
  const begin = useEffectEvent(() => {
    const { daily: day, difficulty: level } = stateRef.current;
    const draw =
      day === null
        ? startSoupDraw(pack, level, (leftOut) =>
            arcadeWords(pack, arcade, leftOut),
          )
        : startSoupDraw(
            pack,
            level,
            dailyWords(pack),
            seededRandom(dailySeed(packId, day, level)),
          );

    runRef.current = { id: newDuelId(), next: draw.next };
    dispatch({ type: "start", bowl: draw.next(), at: performance.now() });
  });

  useEffect(() => {
    if (phase !== "countdown") {
      return;
    }

    const t = window.setTimeout(
      () => (count > 0 ? dispatch({ type: "tick" }) : begin()),
      count > 0 ? RULES.countdownBeatMs : RULES.countdownGoMs,
    );

    return () => window.clearTimeout(t);
  }, [phase, count]);

  // The run clock: the time bar and TIME UP, then the next bowl once its band is over.
  const beat = useEffectEvent(() => {
    const at = performance.now();
    const run = runRef.current;

    dispatch({ type: "clock", at });

    if (run && dealDue(stateRef.current, at)) {
      dispatch({ type: "deal", bowl: run.next(), at });
    }
  });

  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    const id = window.setInterval(beat, CLOCK_MS);
    const onVisibility = () =>
      dispatch({
        type: document.hidden ? "pause" : "resume",
        at: performance.now(),
      });

    document.addEventListener("visibilitychange", onVisibility);

    // A tab hidden during the countdown sends no change at GO: the run starts paused.
    if (document.hidden) {
      onVisibility();
    }

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [phase]);

  // Word history: each run is sent once, at game over or when the player
  // leaves it (ADR 0008). The run's id is cleared once sent.
  const queryClient = useQueryClient();
  const send = () => {
    const run = runRef.current;

    if (!run) {
      return;
    }

    runRef.current = null;
    const record = soupRecord(
      run.id,
      packId,
      stateRef.current,
      performance.now(),
    );

    if (!record) {
      return;
    }

    const settle = async () => {
      await sendRecord(record);
      // The Wordbook's open rows ask the round log again for this run's words.
      await queryClient.invalidateQueries({ queryKey: [WORD_STATS_KEY] });
    };

    void settle();
  };
  const sendFromEffect = useEffectEvent(send);
  // Game over: a finished TODAY'S BOWL is kept for the day it was started on, then the run is sent.
  const finish = useEffectEvent(() => {
    const { daily, difficulty: level } = stateRef.current;

    if (daily !== null) {
      keepTodaysBowl(packId, daily, level);
    }

    send();
  });

  useEffect(() => {
    if (phase === "gameOver") {
      // Every run's score is offered; progress sends it if it may be a new best.
      recordBest(packId, LETTER_SOUP_ID, score);
      finish();
    }
  }, [phase, score, packId]);

  // Leaving mid-run (BACK) unmounts the screen; a closed tab loses it.
  useEffect(() => () => sendFromEffect(), []);

  /** START on the ready screen, or play again after game over: TODAY'S BOWL when the day's hasn't been finished here. */
  const start = () => {
    const today = soupToday();

    dispatch({
      type: "countdown",
      difficulty,
      daily: isTodaysBowl(readSoupDays(packId), today, difficulty)
        ? today
        : null,
    });
  };

  /** BACK during the run or at game over: sent as leaving it is, then the ready screen (#1175). */
  const toReady = () => {
    send();
    dispatch({ type: "ready" });
  };

  /** A letter of the pot pressed. */
  const press = (cell: number) =>
    dispatch({ type: "press", cell, at: performance.now() });

  /** Escape: lets go of the held letter. */
  const release = () => dispatch({ type: "release" });

  return { state, start, toReady, press, release };
}
