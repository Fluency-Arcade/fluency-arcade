import {
  SCRIPT_ANSWERS,
  type ScriptAnswer,
} from "@fluency-arcade/core/features/level-check/levelCheck";

import l from "./level.module.css";

const ANSWERS = Object.keys(SCRIPT_ANSWERS) as ScriptAnswer[];

/** A CAN YOU READ …? tile's signal bars: both lit on YES, one on NOT YET, as WHERE ARE YOU?'s light more the further along. */
export function ScriptBars({ answer }: { answer: ScriptAnswer }) {
  const lit = ANSWERS.length - ANSWERS.indexOf(answer);

  return (
    <span className={l.bars} aria-hidden="true">
      {ANSWERS.map((b, n) => (
        <span key={b} className={`${l.bar} ${n < lit ? l.barOn : ""}`} />
      ))}
    </span>
  );
}
