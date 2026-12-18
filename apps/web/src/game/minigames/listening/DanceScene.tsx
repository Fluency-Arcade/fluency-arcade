import { DANCE_OFF, FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import {
  comboLost,
  pipsWarn,
} from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { DanceLane } from "./DanceLane";
import { DanceOutcome, nextBeat } from "./DanceOutcome";
import { DanceSprite, type Pose } from "./DanceSprite";

import d from "./danceOff.module.css";

/** Where Stik and Boom stand in the scene (art pixels, top left). */
const STIK = { x: 112, y: 59 };
const BOOM = { x: 244, y: 62 };

/** Stik's dance moves on a right answer, one after another: the sheet's first frame of each two-frame move. */
const MOVES = [4, 2, 6, 8] as const;

/** On the ready screen both bob slowly, off the beat. */
const READY: Pose = { frame: 0, frames: 2, ms: 900 };

/** Stik: on the beat in a round, a dance move on a right answer, a slip on a miss, arms up at game over. */
function stikPose(state: DuelState, beatMs: number): Pose {
  const { phase, outcome, rounds } = state;

  if (phase === "gameOver") {
    return { frame: 2, frames: 2, ms: 500 };
  }

  if (phase === "resolving" && outcome) {
    if (outcome.loser === "you") {
      return { frame: 10, frames: 2, ms: 300 };
    }

    return outcome.stageCleared
      ? { frame: 8, frames: 2, ms: 360 }
      : { frame: MOVES[rounds.length % MOVES.length], frames: 2, ms: 320 };
  }

  return phase === "playing" ? { frame: 0, frames: 2, ms: 2 * beatMs } : READY;
}

/** Boom: calls while the word is said, bobs on the beat, smiles at a right answer and game over, frowns at a miss. */
function boomPose(state: DuelState, calling: boolean, beatMs: number): Pose {
  const { phase, outcome } = state;

  if (phase === "gameOver") {
    return { frame: 4 };
  }

  if (phase === "resolving" && outcome) {
    return { frame: outcome.loser === "you" ? 5 : 4 };
  }

  if (phase !== "playing") {
    return READY;
  }

  return calling
    ? { frame: 2, frames: 2, ms: beatMs }
    : { frame: 0, frames: 2, ms: 2 * beatMs };
}

/** COMBO ×n from two right answers in a row, COMBO LOST on the miss that ends one, and the beat's BPM (the next stage's on the STAGE band). */
function Chips({ state }: { state: DuelState }) {
  const t = useTranslations();

  const { phase, outcome, combo } = state;
  const missed = phase === "resolving" && outcome?.loser === "you";
  const lost = missed ? comboLost(state.rounds) : 0;
  const banded = phase === "resolving" && outcome?.stageCleared === true;

  return (
    <>
      {lost >= 2 ? (
        <span className={`${d.chip} ${d.combo} ${d.comboLost}`}>
          {t("danceOff.comboLost")}
        </span>
      ) : (
        !missed &&
        combo >= 2 && (
          <span className={`${d.chip} ${d.combo}`}>
            {t("danceOff.combo", { n: combo })}
          </span>
        )
      )}
      <span className={`${d.chip} ${d.bpm} ${banded ? d.chipGold : ""}`}>
        {t("danceOff.bpm", { bpm: nextBeat(state, banded) })}
      </span>
    </>
  );
}

/**
 * Dance-off's disco floor (round 62, option A, board Dn62F*): Boom the
 * boombox on the right calls the word, and the note hops along the lane of
 * beat pips to Stik on the left. At game over it is the short picture over
 * the panel, the two dancing. `overlay` sits over it: START or the countdown.
 */
export function DanceScene({
  state,
  calling = false,
  fuseLit = FUSE_SEGMENTS,
  overlay,
}: {
  state: DuelState;
  /** Boom is saying the word. */
  calling?: boolean;
  /** The round's fuse segments left: in its last quarter the last pips flash. */
  fuseLit?: number;
  overlay?: ReactNode;
}) {
  const beatMs = state.fuseMs / DANCE_OFF.roundBeats;
  const over = state.phase === "gameOver";
  const round = state.phase === "playing" || state.phase === "resolving";

  return (
    <div className={`${d.scene} ${over ? d.sceneOver : ""}`}>
      {round && <DanceLane state={state} warn={pipsWarn(fuseLit)} />}
      <DanceSprite
        sheet={d.boom}
        {...BOOM}
        pose={boomPose(state, calling, beatMs)}
      />
      <DanceSprite sheet={d.stik} {...STIK} pose={stikPose(state, beatMs)} />
      {!over && <Chips state={state} />}
      {round && <DanceOutcome state={state} />}
      {overlay}
    </div>
  );
}
