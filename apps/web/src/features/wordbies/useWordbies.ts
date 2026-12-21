import { RULES, WORDBIES_ID } from "@fluency-arcade/core/config/game";
import {
  initialWordbies,
  spawnDue,
  wordbiesReducer,
} from "@fluency-arcade/core/features/wordbies/wordbies";
import {
  startWordbiesDraw,
  type WordbiesDraw,
} from "@fluency-arcade/core/features/wordbies/wordbiesDraw";
import {
  dealWordbie,
  wordbieHit,
} from "@fluency-arcade/core/features/wordbies/wordbiesMatch";
import { wordbiesRecord } from "@fluency-arcade/core/features/wordbies/wordbiesRecord";
import type {
  AnswerBy,
  Difficulty,
  Direction,
  WordMixChoice,
} from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useReducer, useRef } from "react";

import { recordBest } from "@/features/account/progress";
import {
  loadMissedOrOffline,
  newDuelId,
  sendRecord,
} from "@/features/duel/history";
import { WORD_STATS_KEY } from "@/features/wordbook/wordStats";

/** The run clock's beat: how often Wordbies are checked for arriving and the next one for setting off. */
const CLOCK_MS = 50;

/**
 * A Wordbies run's controller: wires the pure reducer to the countdown, the
 * run clock, Wordbies' draw (a fresh word mix each wave with one), the tab
 * being hidden, the best score and word history (accounts only). Each run,
 * play again included, deals a fresh draw.
 */
export function useWordbies(
  pack: LanguagePack,
  difficulty: Difficulty,
  direction: Direction,
  /** An account's WORDS FROM and Wordbook at GO; undefined: the tier list. */
  mix: WordMixChoice | undefined,
  /** The account's best in this pack, as the page read it; null for a guest. */
  best: number | null,
  /** TYPE, or PICK from four for the Wordbie closest to Stik (#839). */
  answerBy: AnswerBy,
  /** TOPIC (#593); undefined: ALL. */
  topic: Topic | undefined,
) {
  const [state, dispatch] = useReducer(wordbiesReducer, best, initialWordbies);
  const stateRef = useRef(state);
  const drawRef = useRef<WordbiesDraw | null>(null);
  // The wave the draw last dealt for: a new one draws a fresh word mix.
  const drawWaveRef = useRef(1);
  // The account's missed Word Strike items this way, worked in early (ADR 0010); null for a guest or while loading.
  const missedRef = useRef<string[] | null>(null);
  const runIdRef = useRef<string | null>(null);
  const packId = pack.meta.id;
  const { phase, count, score } = state;

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let live = true;
    const load = async () => {
      // Offline (undefined): this run deals no missed items early.
      const lists = await loadMissedOrOffline(packId, [direction]);

      if (!live || !lists) {
        return;
      }

      const itemIds = lists[direction] ?? [];

      missedRef.current = itemIds;
      drawRef.current?.workIn(itemIds);
    };

    void load();

    return () => {
      live = false;
    };
  }, [packId, direction]);

  // GO: a fresh draw and run id. Only the countdown's timeout calls it.
  const begin = useEffectEvent(() => {
    const draw = startWordbiesDraw(pack, {
      direction,
      difficulty,
      mix,
      answerBy,
      topic,
    });

    if (missedRef.current?.length) {
      draw.workIn(missedRef.current);
    }

    drawRef.current = draw;
    drawWaveRef.current = 1;
    runIdRef.current = newDuelId();
    dispatch({ type: "start", at: performance.now() });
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

  // The run clock: arrivals, then the next Wordbie when one is due, dealt
  // so that no two on screen share an answer.
  const beat = useEffectEvent(() => {
    const at = performance.now();
    const draw = drawRef.current;

    dispatch({ type: "clock", at });

    if (draw && stateRef.current.wave !== drawWaveRef.current) {
      drawWaveRef.current = stateRef.current.wave;
      draw.nextWave();
    }

    if (draw && spawnDue(stateRef.current, at)) {
      const round = dealWordbie(pack, draw, stateRef.current.walking);

      if (round) {
        dispatch({ type: "spawn", round, at });
      }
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

  useEffect(() => {
    // Every run's score is offered; progress sends it if it may be a new best.
    if (phase === "gameOver") {
      recordBest(packId, WORDBIES_ID, score);
    }
  }, [phase, score, packId]);

  // Word history: each run is sent once, at game over or when the player
  // leaves it (ADR 0008). The id is set at GO and cleared once sent.
  const queryClient = useQueryClient();
  const send = () => {
    const id = runIdRef.current;

    if (!id) {
      return;
    }

    runIdRef.current = null;
    const record = wordbiesRecord(
      id,
      packId,
      direction,
      stateRef.current,
      performance.now(),
    );
    const settle = async () => {
      await sendRecord(record);
      // The Wordbook's open rows ask the round log again for this run's words.
      await queryClient.invalidateQueries({ queryKey: [WORD_STATS_KEY] });
    };

    void settle();
  };
  const sendFromEffect = useEffectEvent(send);

  useEffect(() => {
    if (phase === "gameOver") {
      sendFromEffect();
    }
  }, [phase]);

  // Leaving mid-run (BACK) unmounts the screen; a closed tab loses it.
  useEffect(() => () => sendFromEffect(), []);

  /** START on the ready screen, or play again after game over. */
  const start = () => dispatch({ type: "countdown", difficulty, answerBy });

  /** BACK during the run or at game over: sent as leaving it is, then the ready screen (#1175). */
  const toReady = () => {
    send();
    dispatch({ type: "ready" });
  };

  /**
   * An answer entered: it knocks out the closest Wordbie it is an accepted
   * answer for, or is wrong. False while a wrong answer's stun locks the
   * input, so the input keeps what was typed.
   */
  const answer = (given: string): boolean => {
    const at = performance.now();
    const now = stateRef.current;

    if (at < now.stunUntil) {
      return false;
    }

    dispatch({
      type: "answer",
      hit: wordbieHit(pack, now.walking, given),
      given,
      at,
    });

    return true;
  };

  /** The scene's size changed: its walk, a Wordbie and its widest tag, in pixels, so they never overlap (#1115). */
  const room = (walk: number, wordbie: number, tag: number) =>
    dispatch({ type: "room", walk, wordbie, tag });

  return { state, start, toReady, answer, room };
}
