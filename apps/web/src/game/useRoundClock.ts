import {
  boardFuseMs,
  DANCE_OFF,
  FUSE_SEGMENTS,
  RULES,
} from "@fluency-arcade/core/config/game";
import {
  type BoardClock,
  clockFor,
} from "@fluency-arcade/core/game/boardClock";
import type { DuelAction, DuelState } from "@fluency-arcade/core/game/duel";
import { beatsLeftAt } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { fuseLitAt, holdMs } from "@fluency-arcade/core/game/roundClock";
import {
  type Dispatch,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

/**
 * A solo duel's clock (`useDuel`): the countdown, the fuse while a round is live, Matching
 * pairs' animations, and holding each outcome on screen before the next
 * round or game over. `begin` runs on GO and deals the first round;
 * `advance` deals the next one.
 */
export function useRoundClock({
  state,
  dispatch,
  begin,
  advance,
}: {
  state: DuelState;
  dispatch: Dispatch<DuelAction>;
  begin: () => void;
  advance: () => void;
}) {
  const [fuseLit, setFuseLit] = useState(FUSE_SEGMENTS);
  // Dance-off's beat: its fuse as the round's 16 beats, for its ticks.
  const [beatsLeft, setBeatsLeft] = useState<number>(DANCE_OFF.roundBeats);

  // A Matching pairs board has one fuse, started when the board is dealt. Each pair
  // made moves on to a new round, so the deadline outlives the round.
  const boardClockRef = useRef<BoardClock | null>(null);

  // Fuse timer while a prompt is live; Listening's waits until its word has
  // been said once.
  const { board } = state.round;
  const waiting = !state.promptSpoken;

  useEffect(() => {
    if (state.phase !== "playing" || waiting) {
      return;
    }

    const total = board
      ? boardFuseMs(state.fuseMs, board.pairs.length)
      : state.fuseMs;
    let deadline = performance.now() + total;

    if (board) {
      boardClockRef.current = clockFor(
        boardClockRef.current,
        board.id,
        performance.now(),
        total,
      );
      deadline = boardClockRef.current.deadline;
    }

    const id = window.setInterval(() => {
      const left = deadline - performance.now();
      const lit = fuseLitAt(left, total);

      setBeatsLeft(beatsLeftAt(left, total));

      if (lit === 0) {
        window.clearInterval(id);
        setFuseLit(0);
        dispatch({
          type: "resolve",
          loser: "you",
          reason: "timeout",
          at: performance.now(),
        });
      } else {
        setFuseLit(lit);
      }
    }, 50);

    return () => window.clearInterval(id);
  }, [state.phase, state.round, state.fuseMs, board, waiting, dispatch]);

  // Matching pairs: each pair's animation ends on its own time, however many are running.
  const { animating } = state;

  useEffect(() => {
    const timers = animating.map((a) =>
      window.setTimeout(
        () => dispatch({ type: "pairDone", key: a.key }),
        Math.max(0, a.doneAt - performance.now()),
      ),
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [animating, dispatch]);

  // The hold and countdown timeouts below run on the duel's state, not on these functions' identity.
  const beginFromEffect = useEffectEvent(begin);
  const advanceFromEffect = useEffectEvent(advance);

  // After an outcome: hold it on screen, then the next prompt or game over.
  const { phase, outcome, fxKey } = state;

  useEffect(() => {
    if (phase !== "resolving" || !outcome) {
      return;
    }

    const t = window.setTimeout(
      () => {
        if (outcome.gameOver) {
          dispatch({ type: "gameOver" });
        } else {
          setFuseLit(FUSE_SEGMENTS);
          setBeatsLeft(DANCE_OFF.roundBeats);
          advanceFromEffect();
        }
      },
      holdMs(outcome, state.round.board != null),
    );

    return () => window.clearTimeout(t);
  }, [phase, outcome, fxKey, state.round.board, dispatch]);

  // Countdown: one beat per number, a shorter one on GO, then the first round.
  const { count } = state;

  useEffect(() => {
    if (phase !== "countdown") {
      return;
    }

    const t = window.setTimeout(
      () => {
        if (count > 0) {
          dispatch({ type: "tick" });
        } else {
          setFuseLit(FUSE_SEGMENTS);
          setBeatsLeft(DANCE_OFF.roundBeats);
          boardClockRef.current = null;
          beginFromEffect();
        }
      },
      count > 0 ? RULES.countdownBeatMs : RULES.countdownGoMs,
    );

    return () => window.clearTimeout(t);
  }, [phase, count, dispatch]);

  return { fuseLit, beatsLeft };
}
