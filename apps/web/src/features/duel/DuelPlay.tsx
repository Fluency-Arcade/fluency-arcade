import type { DuelState } from "@fluency-arcade/core/game/duel";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ReactNode } from "react";

import type { DailyLoad } from "@/features/daily/useDailyStatus";
import type { Minigame } from "@/game/types";

import { DuelBoard } from "./DuelBoard";
import { DuelGameOver } from "./DuelGameOver";

/**
 * A solo duel under its HUD: the board from the ready screen to the last
 * round, then game over. An arcade game's scene stays over game over's
 * panel as its picture, and its own result takes the score's place.
 */
export function DuelPlay({
  state,
  pack,
  minigame,
  fuseLit,
  signedIn,
  daily,
  dailyLoad,
  onStart,
  onSubmit,
  onSpoken,
  ready,
  onMenu,
  onOpenSignIn,
}: {
  state: DuelState;
  pack: LanguagePack;
  minigame: Minigame;
  fuseLit: number;
  signedIn: boolean;
  /** Whether this duel is the daily challenge. */
  daily: boolean;
  dailyLoad: DailyLoad | undefined;
  onStart: () => void;
  onSubmit: (answer: string, itemId?: string) => void;
  onSpoken: () => void;
  /** Shown over START on the ready screen: Listening's text switch. */
  ready: ReactNode;
  onMenu: () => void;
  onOpenSignIn?: () => void;
}) {
  const { arcade } = minigame;
  const board = (
    <DuelBoard
      state={state}
      pack={pack}
      minigame={minigame}
      fuseLit={fuseLit}
      onStart={onStart}
      onSubmit={onSubmit}
      onSpoken={onSpoken}
      ready={ready}
    />
  );

  if (state.phase !== "gameOver") {
    return board;
  }

  return (
    <>
      {arcade && board}
      <DuelGameOver
        state={state}
        pack={pack}
        signedIn={signedIn}
        daily={daily}
        dailyLoad={dailyLoad}
        onStart={onStart}
        onMenu={onMenu}
        onOpenSignIn={onOpenSignIn}
        result={arcade && <arcade.Result state={state} />}
        review={arcade?.review?.(state)}
      />
    </>
  );
}
