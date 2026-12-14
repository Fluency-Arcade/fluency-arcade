import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { useRef } from "react";

import { FIT_STEPS_PROMPT, useFitText } from "@/lib/useFitText";

import {
  LangSpan,
  wordBreakStyle,
  WordWithReading,
} from "../../components/LangSpan";
import { ComebackSparks } from "./ComebackSparks";
import { FuseBar } from "./FuseBar";

import styles from "./game.module.css";

/**
 * The round's prompt, coloured by whose heart broke, with its gap, its
 * translation and its fuse under it.
 */
export function RoundPrompt({
  state,
  fuseLit,
  fuseActive,
}: {
  state: DuelState;
  fuseLit: number;
  fuseActive: boolean;
}) {
  const { round, outcome, phase, fxKey } = state;
  // Whose heart broke colours the prompt.
  const hit = outcome?.loser === "rival";
  const lost = outcome?.loser === "you";
  const fxClass = hit ? styles.promptHit : lost ? styles.promptMiss : "";
  const comeback = phase === "resolving" && outcome?.comeback;

  const promptRef = useRef<HTMLParagraphElement | null>(null);

  useFitText(
    () => (promptRef.current ? [promptRef.current] : []),
    () => promptRef.current?.clientWidth ?? 0,
    // The <p> below remounts (fresh node, needing a fresh measurement) on
    // every fxKey change too, not just a new prompt: resolving a gap fills
    // the blank with the real answer, which can be wider than the gap was.
    [round.promptId, fxKey],
    FIT_STEPS_PROMPT,
  );

  return (
    <>
      <p
        ref={promptRef}
        key={`${round.promptId}-${fxKey}`}
        className={`${styles.prompt} ${round.gap ? styles.promptSentence : ""} ${fxClass} ${comeback ? styles.promptComeback : ""}`}
        lang={round.prompt.lang}
        dir={round.prompt.dir}
        style={wordBreakStyle(round.prompt)}
      >
        {round.gap ? (
          <>
            {round.gap.before}
            <span
              className={`${styles.blank} ${hit ? styles.blankFilled : ""}`}
            >
              {hit ? round.reveal.text : " "}
            </span>
            {round.gap.after}
          </>
        ) : (
          <WordWithReading
            text={round.prompt.text}
            reading={round.prompt.reading}
          />
        )}
        {comeback && <ComebackSparks />}
      </p>

      {round.translation && (
        <p
          className={styles.translation}
          style={wordBreakStyle(round.translation)}
        >
          <LangSpan t={round.translation} />
        </p>
      )}

      <FuseBar lit={fuseActive ? fuseLit : FUSE_SEGMENTS} active={fuseActive} />
    </>
  );
}
