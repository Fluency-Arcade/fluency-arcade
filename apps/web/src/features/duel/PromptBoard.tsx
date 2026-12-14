import { FUSE_SEGMENTS } from "@fluency-arcade/core/config/game";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import type { ComponentType, ReactNode } from "react";

import type { PromptFrameProps } from "@/game/types";

import { FeedbackBand } from "./FeedbackBand";
import { FuseBar } from "./FuseBar";
import { ReadyStart } from "./ReadyStart";
import { RoundPrompt } from "./RoundPrompt";

import styles from "./game.module.css";

/**
 * The middle of the board: START on the ready screen, then the countdown,
 * then the prompt, its fuse and the feedback band over it.
 */
export function PromptBoard({
  state,
  pack,
  fuseLit,
  onStart,
  ready,
  grid,
  promptFrame,
}: {
  state: DuelState;
  pack: PackShell;
  fuseLit: number;
  onStart: () => void;
  /** Shown over START on the ready screen: Listening's text switch. */
  ready?: ReactNode;
  /** Matching pairs: the tiles, shown under the board's fuse in place of the prompt. */
  grid?: ReactNode;
  /** The minigame's own parts around the prompt (`Minigame.PromptFrame`). */
  promptFrame?: ComponentType<PromptFrameProps>;
}) {
  const t = useTranslations();

  const { round, phase } = state;
  // Matching pairs: the board's tiles in place of a prompt.
  const onBoard = round.board != null;
  const waiting = phase === "idle" || phase === "countdown";
  const fuseActive = phase === "playing" || phase === "resolving";

  return (
    <div className={`${styles.promptArea} ${onBoard ? styles.boardArea : ""}`}>
      {phase === "idle" && (
        <>
          {ready && <div className={styles.readyOver}>{ready}</div>}
          <ReadyStart onStart={onStart} />
        </>
      )}

      <div className={styles.countdownLive} role="status" aria-live="assertive">
        {phase === "countdown" && (
          <span
            key={state.count}
            className={state.count > 0 ? styles.countNumber : styles.countGo}
          >
            {state.count > 0 ? state.count : t("countdownGo")}
          </span>
        )}
      </div>

      {/* Matching pairs: the board's fuse is there from the ready screen on, full and unlit. */}
      {waiting && onBoard && (
        <FuseBar lit={FUSE_SEGMENTS} active={false} edge />
      )}

      {!waiting && (
        <>
          {onBoard ? (
            // Matching pairs: the board's fuse along the top, then the tiles, in place of a prompt.
            <>
              <FuseBar
                lit={fuseActive ? fuseLit : FUSE_SEGMENTS}
                active={fuseActive}
                edge
              />
              <div className={styles.matchArea}>{grid}</div>
            </>
          ) : (
            <RoundPrompt
              state={state}
              fuseLit={fuseLit}
              fuseActive={fuseActive}
              Frame={promptFrame}
            />
          )}
        </>
      )}

      <FeedbackBand state={state} pack={pack} />
    </div>
  );
}
