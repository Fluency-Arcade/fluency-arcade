import { DANCE_OFF } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { WARNING_PIPS } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import type { ReactNode } from "react";
import { Animated } from "react-native";

import { heldRange } from "@/lib/pixelSteps";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useSpriteClock } from "@/lib/useSpriteClock";

import {
  BEAT,
  BEATS,
  FIRST_PIP,
  laneFrame,
  NOTE_LIFT,
  NOTE_MISSED,
  noteSteps,
  pipLitSteps,
  pipX,
  pt,
} from "./danceFloor";
import { DanceSprite } from "./DanceSprite";

/** The note's bounce on each beat (the web's `bounce`, `steps(2)` each way): up 1, 2, then 1 art pixel. */
const BOUNCE = heldRange([0, -1, -2, -1].map(pt));

/** A warning pip flashes on the beat: shown for its first half. */
const FLASH = heldRange([1, 0]);

/**
 * The lane of 8 beat pips from Boom to Stik, and the note hopping along it:
 * the round's fuse as its 16 beats (the web's `DanceLane`). Once the word
 * has been said, the note moves on a pip every two beats and bounces on
 * each beat, lighting the pips behind it, and reaches Stik as the fuse runs
 * out, all timed by one clock over the round's fuse. A right answer turns
 * the lane teal; a miss leaves it lit, the note fallen by Stik. In the
 * fuse's last quarter (`warn`) the last two pips flash red on the beat.
 * With Reduce Motion the note still hops, as it is the fuse, but doesn't
 * bounce, and the red pips hold.
 */
export function DanceLane({
  state,
  warn,
}: {
  state: DuelState;
  warn: boolean;
}) {
  const reduceMotion = useReduceMotion();
  const { phase, outcome, promptSpoken, fuseMs } = state;
  const running = phase === "playing" && promptSpoken;
  const result = phase === "resolving" ? outcome?.loser : undefined;
  const fuse = useSpriteClock({ ms: fuseMs, once: true, still: !running });
  const beat = useSpriteClock({
    ms: fuseMs / DANCE_OFF.roundBeats,
    still: reduceMotion || !running,
  });

  return (
    <>
      {Array.from({ length: DANCE_OFF.lanePips }, (_, i) => (
        <Cell key={i} x={pipX(i)} y={FIRST_PIP.y} frame={laneFrame(result)}>
          {running && (
            <Cell
              frame={BEATS.lit}
              opacity={fuse.interpolate(heldRange(pipLitSteps(i)))}
            />
          )}
          {running && warn && i >= DANCE_OFF.lanePips - WARNING_PIPS && (
            <Cell frame={BEATS.warn} opacity={beat.interpolate(FLASH)} />
          )}
        </Cell>
      ))}
      {result === "you" && <Cell {...NOTE_MISSED} frame={BEATS.note} />}
      {result === undefined && (
        <Cell
          x={FIRST_PIP.x}
          y={FIRST_PIP.y - NOTE_LIFT}
          frame={BEATS.note}
          translateX={fuse.interpolate(heldRange(noteSteps().map(pt)))}
          translateY={beat.interpolate(BOUNCE)}
        />
      )}
    </>
  );
}

/** One frame of the beats sheet at (x, y) in the picture, or over its parent cell; `children` lie over it. */
function Cell({
  x = 0,
  y = 0,
  frame,
  opacity = 1,
  translateX = 0,
  translateY = 0,
  children,
}: {
  x?: number;
  y?: number;
  frame: number;
  opacity?: Animated.AnimatedInterpolation<number> | number;
  translateX?: Animated.AnimatedInterpolation<number> | number;
  translateY?: Animated.AnimatedInterpolation<number> | number;
  children?: ReactNode;
}) {
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: pt(x),
        top: pt(y),
        width: pt(BEAT.width),
        height: pt(BEAT.height),
        opacity,
        transform: [{ translateX }, { translateY }],
      }}
    >
      <DanceSprite sheet="beat" x={0} y={0} pose={{ frame }} />
      {children}
    </Animated.View>
  );
}
