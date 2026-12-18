import { DANCE_OFF } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { WARNING_PIPS } from "@fluency-arcade/core/game/minigames/listening/danceOff";
import type { CSSProperties } from "react";

import { DanceSprite } from "./DanceSprite";

import d from "./danceOff.module.css";

/** The first pip, by Boom (art pixels); each next one is `PIP_STEP` closer to Stik. */
const FIRST_PIP = { x: 228, y: 40 };
const PIP_STEP = 10;

/** The note: over the pip it is on, and where it lands by Stik on a miss. */
const NOTE_LIFT = 12;
const NOTE_MISSED = { x: 150, y: 48 };

/** The beats sheet's frames. */
const PIP_OFF = 0;
const PIP_LIT = 1;
const PIP_HIT = 2;
const NOTE = 3;

/** HOW TO PLAY's lane, Stik's end first: the note on its way, the pips behind it lit. */
const STEP_LANE = [PIP_OFF, NOTE, PIP_LIT, PIP_LIT];

/**
 * The lane of 8 beat pips from Boom to Stik, and the note hopping along it:
 * the round's fuse as its 16 beats. Once the word has been said the note
 * moves on a pip every two beats and bounces on each beat, lighting the
 * pips behind it, and reaches Stik as the fuse runs out; all of it CSS
 * steps timed by the fuse (`--fuse`), so no timer of its own. A right answer
 * turns the lane teal; a miss leaves it lit, the note fallen by Stik. In
 * the fuse's last quarter (`warn`) the last two pips flash red on the beat.
 */
export function DanceLane({
  state,
  warn,
}: {
  state: DuelState;
  warn: boolean;
}) {
  const { phase, outcome, promptSpoken, fuseMs } = state;
  const running = phase === "playing" && promptSpoken;
  const result = phase === "resolving" ? outcome?.loser : undefined;
  const pip = result === "rival" ? PIP_HIT : result ? PIP_LIT : PIP_OFF;
  const style = {
    "--fuse": `${fuseMs}ms`,
    "--beat": `${fuseMs / DANCE_OFF.roundBeats}ms`,
    "--pips": DANCE_OFF.lanePips,
  } as CSSProperties;

  return (
    <div
      className={`${d.lane} ${running ? d.running : ""}`}
      style={style}
      aria-hidden="true"
    >
      {Array.from({ length: DANCE_OFF.lanePips }, (_, i) => (
        <DanceSprite
          key={i}
          sheet={`${d.beat} ${d.pip} ${running && warn && i >= DANCE_OFF.lanePips - WARNING_PIPS ? d.warn : ""}`}
          x={FIRST_PIP.x - i * PIP_STEP}
          y={FIRST_PIP.y}
          pose={{ frame: pip }}
          vars={{ "--i": i } as CSSProperties}
        />
      ))}
      {result !== "rival" && (
        <DanceSprite
          sheet={`${d.beat} ${result ? "" : d.laneNote}`}
          {...(result
            ? NOTE_MISSED
            : { x: FIRST_PIP.x, y: FIRST_PIP.y - NOTE_LIFT })}
          pose={{ frame: NOTE }}
        />
      )}
    </div>
  );
}

/** HOW TO PLAY's picture of the lane: a few of its pips and the note, from the beats sheet. */
export function DanceLaneStep({ className }: { className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {STEP_LANE.map((frame, i) => (
        <span
          key={i}
          className={d.beat}
          style={{ "--f": frame } as CSSProperties}
        />
      ))}
    </span>
  );
}
