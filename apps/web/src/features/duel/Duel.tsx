"use client";

import { missedIds } from "@fluency-arcade/core/features/coach/gameOverTip";
import { type DuelState, missesOf } from "@fluency-arcade/core/game/duel";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type {
  Difficulty,
  Direction,
  MinigameOptions,
  WordMixChoice,
} from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import type { Account } from "@/features/account/useAccount";
import { stikReaction } from "@/features/coach/stik";
import { usePrefetchGameOverReads } from "@/features/coach/usePrefetchGameOverReads";
import { DailyQuizBar } from "@/features/daily/DailyQuizBar";
import { useDailyStatus } from "@/features/daily/useDailyStatus";
import { useListeningText } from "@/game/minigames/listening/useListeningText";
import type { Minigame } from "@/game/types";
import { type DailyRun, useDuel } from "@/game/useDuel";
import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

import { useSoloDuelSounds } from "../sound/useSoloDuelSounds";
import { duelCoachGame } from "./duelCoachGame";
import { DuelModeBar } from "./DuelModeBar";
import { DuelPlay } from "./DuelPlay";
import { Hud } from "./Hud";
import { KeyboardTip } from "./KeyboardTip.tsx";
import { NamePlate } from "./NamePlate";
import { useKeyboardTip } from "./useKeyboardTip";

import styles from "./game.module.css";

interface DuelProps {
  pack: LanguagePack;
  minigame: Minigame;
  direction: Direction;
  difficulty: Difficulty;
  /** WORDS FROM's word mix to draw from in place of the tier list; absent for a guest and every game it doesn't apply to. */
  mix?: WordMixChoice;
  /** A practice duel's missed items, the only ones it draws; null for any other duel. */
  practice: readonly string[] | null;
  /** Set for the daily challenge: the day whose set is asked. Keep it stable between renders. */
  daily?: DailyRun | null;
  onMenu: () => void;
  account: Account;
  /** Opens the sign-in dialog for a guest's coach tip; absent where guests never play (the daily challenge). */
  onOpenSignIn?: () => void;
  /** An arcade game's settings under START (`ReadyChips`); none in a practice duel or the daily challenge. */
  settings?: ReactNode;
}

/**
 * One duel: the ready screen, the rounds and game over; Escape is BACK
 * outside a live round. A daily challenge is the day's fixed set, under the
 * quiz's own bar and with no name plate: its name is the bar's DAILY strip
 * (board Dl60A*).
 */
export function Duel({
  pack,
  minigame,
  direction,
  difficulty,
  mix,
  practice,
  daily = null,
  onMenu,
  account,
  onOpenSignIn,
  settings,
}: DuelProps) {
  const t = useTranslations();

  const text = useListeningText(minigame.id, pack);
  const opts: MinigameOptions = { direction, difficulty, text, mix };
  const { state, fuseLit, settled, start, submit, spoken } = useDuel(
    pack,
    minigame,
    opts,
    practice,
    daily,
  );

  const tip = useKeyboardTip(minigame, state.round.answerLang, start);

  useSoloDuelSounds(state, fuseLit);
  // Game over's tip is read while the last answer's band plays.
  const lastBand = state.phase === "resolving" && state.outcome?.gameOver;

  usePrefetchGameOverReads(
    pack.meta.id,
    lastBand ? missedIds(duelCoachGame(state).rounds) : null,
    state.startedAt,
  );
  useEscape(onMenu, { enabled: leavesOnEscape(state.phase) });
  const lost = state.hurtKey > 0;
  const { arcade } = minigame;
  const dailyLoad = useDailyStatus(pack.meta.id, daily != null && settled);

  return (
    <main className={`${styles.screen} ${arcade ? styles.arcadeScreen : ""}`}>
      {lost && (
        <div
          key={state.hurtKey}
          className={styles.hurtFlash}
          aria-hidden="true"
        />
      )}
      <ModeBar
        daily={daily}
        state={state}
        fuseLit={fuseLit}
        arcade={arcade != null}
        onMenu={onMenu}
      />
      {/* The two jolts are alike; taking turns on each miss replays it back to back, in every mode (a daily challenge breaks no heart of yours). */}
      <div
        className={`${styles.board} ${lost ? (missesOf(state.rounds).length % 2 ? styles.boardJolt : styles.boardJoltAgain) : ""}`}
      >
        {/* An arcade game has no name plate (#821). */}
        {!daily && !arcade && (
          <NamePlate name={modeName(t, minigame.id).toUpperCase()} />
        )}
        <Hud state={state} arcade={arcade != null} combo={arcade?.hudCombo} />
        <DuelPlay
          state={state}
          pack={pack}
          minigame={minigame}
          fuseLit={fuseLit}
          signedIn={account.user != null}
          daily={daily != null}
          dailyLoad={dailyLoad}
          onStart={tip.onStart}
          onSubmit={submit}
          onSpoken={spoken}
          ready={settings}
          onMenu={onMenu}
          onOpenSignIn={onOpenSignIn}
        />
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}

/** The bar over the board: the daily quiz's own (board Dl60A*, no Stik), or the duel's with Stik (an arcade game's Stik is in its scene). */
function ModeBar({
  daily,
  state,
  fuseLit,
  arcade,
  onMenu,
}: {
  daily: DailyRun | null;
  state: DuelState;
  fuseLit: number;
  arcade: boolean;
  onMenu: () => void;
}) {
  return daily ? (
    <DailyQuizBar state={state} onMenu={onMenu} />
  ) : (
    <DuelModeBar
      state={state}
      stik={arcade ? null : stikReaction(state, fuseLit)}
      onMenu={onMenu}
    />
  );
}
