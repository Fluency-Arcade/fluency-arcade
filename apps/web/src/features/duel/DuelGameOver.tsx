import { type DuelState, missesOf } from "@fluency-arcade/core/game/duel";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import type { ComponentType } from "react";

import type { DailyLoad } from "@/features/daily/useDailyStatus";
import type { ArcadeGameOverProps } from "@/game/types";

import { GameOverCoach } from "../coach/GameOverCoach";
import { DailyDone } from "../daily/DailyDone";
import { LevelNudge } from "../level-check/LevelNudge";
import { duelCoachGame } from "./duelCoachGame";
import { GameOverPanel } from "./GameOverPanel";

/** A solo duel's game over: the panel with the level check's nudge and Stik's coach row, or a daily challenge's DAILY DONE. */
export function DuelGameOver({
  state,
  pack,
  signedIn,
  daily,
  dailyLoad,
  onStart,
  onMenu,
  onOpenSignIn,
  GameOver,
}: {
  state: DuelState;
  pack: LanguagePack;
  signedIn: boolean;
  /** Whether this duel is the daily challenge. */
  daily: boolean;
  dailyLoad: DailyLoad | undefined;
  onStart: () => void;
  onMenu: () => void;
  onOpenSignIn?: () => void;
  /** An arcade game's own game over (`Minigame.arcade`), around the same coach row and nudge. */
  GameOver?: ComponentType<ArcadeGameOverProps>;
}) {
  // A daily challenge always ends on DAILY DONE, drawn without Stik's row (round 46, R46BDesk).
  if (daily) {
    return <DailyDone state={state} load={dailyLoad} onBack={onMenu} />;
  }

  // A practice duel deals only missed items, at no difficulty.
  const nudge = !state.practice && (
    <LevelNudge
      rounds={state.rounds.length}
      right={state.rounds.length - missesOf(state.rounds).length}
    />
  );
  const coach = (
    <GameOverCoach
      game={duelCoachGame(state)}
      pack={pack}
      signedIn={signedIn}
      daily={null}
      onOpenSignIn={onOpenSignIn}
    />
  );

  return GameOver ? (
    <GameOver
      state={state}
      pack={pack}
      onStart={onStart}
      coach={coach}
      nudge={nudge}
    />
  ) : (
    <GameOverPanel
      state={state}
      pack={pack}
      onStart={onStart}
      nudge={nudge}
      coach={coach}
    />
  );
}
