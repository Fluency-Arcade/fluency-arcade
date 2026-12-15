import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";

import type { Minigame } from "@/game/types";

import { PromptBoard } from "./PromptBoard";

import styles from "./game.module.css";

/**
 * A solo duel's board under the header, from the ready screen to the last
 * round: the prompt over the controls strip, or the minigame's own play area
 * (an arcade game's at game over too, as the picture over the panel).
 */
export function DuelBoard({
  state,
  pack,
  minigame,
  fuseLit,
  onStart,
  onSubmit,
  onSpoken,
  stripNote,
  ready,
}: {
  state: DuelState;
  pack: LanguagePack;
  minigame: Minigame;
  fuseLit: number;
  onStart: () => void;
  onSubmit: (answer: string, itemId?: string) => void;
  onSpoken: () => void;
  /** Under the controls in their strip: a story game's Hard spacing hint. */
  stripNote?: ReactNode;
  /** Shown over START on the ready screen: Listening's text switch. */
  ready?: ReactNode;
}) {
  // No strip until a play area's first round: the board holds START and the
  // countdown alone, unless an arcade game's scene holds them.
  const waiting = state.phase === "idle" || state.phase === "countdown";

  if (minigame.PlayArea && (!waiting || minigame.arcade)) {
    return (
      <minigame.PlayArea
        state={state}
        pack={pack}
        fuseLit={fuseLit}
        onSubmit={onSubmit}
        onSpoken={onSpoken}
        onStart={onStart}
        ready={ready}
      />
    );
  }

  const controls = minigame.Controls && (
    <minigame.Controls
      pack={pack}
      round={state.round}
      animating={state.animating}
      phase={state.phase}
      outcome={state.outcome}
      onSubmit={onSubmit}
    />
  );
  // Matching pairs' tiles sit on the board under its fuse, with no strip.
  const onBoard = state.round.board != null;

  return (
    <>
      <PromptBoard
        state={state}
        pack={pack}
        fuseLit={fuseLit}
        onStart={onStart}
        ready={ready}
        grid={onBoard ? controls : undefined}
        promptFrame={minigame.PromptFrame}
      />
      {!onBoard && controls && (
        <div className={styles.controlStrip}>
          {controls}
          {stripNote}
        </div>
      )}
    </>
  );
}
