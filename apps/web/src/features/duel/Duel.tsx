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

import type { Account } from "@/features/account/useAccount";
import { stikReaction } from "@/features/coach/stik";
import { usePrefetchGameOverReads } from "@/features/coach/usePrefetchGameOverReads";
import { DailyQuizBar } from "@/features/daily/DailyQuizBar";
import { useDailyStatus } from "@/features/daily/useDailyStatus";
import { ListeningTextSwitch } from "@/game/minigames/listening/ListeningTextSwitch";
import { useListeningText } from "@/game/minigames/listening/useListeningText";
import type { Minigame } from "@/game/types";
import { type DailyRun, useDuel } from "@/game/useDuel";
import { leavesOnEscape } from "@/lib/keys";
import { useEscape } from "@/lib/useEscape";

import { useSoloDuelSounds } from "../sound/useSoloDuelSounds";
import { DuelBoard } from "./DuelBoard";
import { duelCoachGame } from "./duelCoachGame";
import { DuelGameOver } from "./DuelGameOver";
import { DuelModeBar } from "./DuelModeBar";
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
}: DuelProps) {
  const { offered, text } = useListeningText(minigame.id, pack);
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
  usePrefetchDuelGameOver(state, pack.meta.id);
  useEscape(onMenu, { enabled: leavesOnEscape(state.phase) });
  const lost = state.hurtKey > 0;
  const dailyLoad = useDailyStatus(pack.meta.id, daily != null && settled);

  return (
    <main
      className={`${styles.screen} ${minigame.arcade ? styles.arcadeScreen : ""}`}
    >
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
        onMenu={onMenu}
        stikOnLedge={!minigame.arcade}
      />
      {/* The two jolts are alike; taking turns on each miss replays it back to back, in every mode (a daily challenge breaks no heart of yours). */}
      <div
        className={`${styles.board} ${lost ? (missesOf(state.rounds).length % 2 ? styles.boardJolt : styles.boardJoltAgain) : ""}`}
      >
        <BoardHead state={state} minigame={minigame} daily={daily != null} />
        {state.phase === "gameOver" ? (
          <DuelGameOver
            state={state}
            pack={pack}
            signedIn={account.user != null}
            daily={daily != null}
            dailyLoad={dailyLoad}
            onStart={tip.onStart}
            onMenu={onMenu}
            onOpenSignIn={onOpenSignIn}
            GameOver={minigame.arcade?.GameOver}
          />
        ) : (
          <DuelBoard
            state={state}
            pack={pack}
            minigame={minigame}
            fuseLit={fuseLit}
            onStart={tip.onStart}
            onSubmit={submit}
            onSpoken={spoken}
            ready={offered && <ListeningTextSwitch value={text} />}
          />
        )}
      </div>
      <KeyboardTip language={tip.language} onDone={tip.close} />
    </main>
  );
}

/** Reads game over's tip while the last answer's band plays. */
function usePrefetchDuelGameOver(state: DuelState, packId: string) {
  const lastBand = state.phase === "resolving" && state.outcome?.gameOver;

  usePrefetchGameOverReads(
    packId,
    lastBand ? missedIds(duelCoachGame(state).rounds) : null,
    state.startedAt,
  );
}

/** The top of the board: the name plate, but for a daily challenge or an arcade game (Matt, round 63), over the HUD. */
function BoardHead({
  state,
  minigame,
  daily,
}: {
  state: DuelState;
  minigame: Minigame;
  daily: boolean;
}) {
  const t = useTranslations();

  return (
    <>
      {!daily && !minigame.arcade && (
        <NamePlate name={modeName(t, minigame.id).toUpperCase()} />
      )}
      <Hud state={state} arcade={minigame.arcade != null} />
    </>
  );
}

/** The bar over the board: the daily quiz's own (board Dl60A*, no Stik), or the duel's, with Stik unless an arcade game's scene has him. */
function ModeBar({
  daily,
  state,
  fuseLit,
  onMenu,
  stikOnLedge,
}: {
  daily: DailyRun | null;
  state: DuelState;
  fuseLit: number;
  onMenu: () => void;
  stikOnLedge: boolean;
}) {
  return daily ? (
    <DailyQuizBar state={state} onMenu={onMenu} />
  ) : (
    <DuelModeBar
      state={state}
      stik={stikOnLedge ? stikReaction(state, fuseLit) : null}
      onMenu={onMenu}
    />
  );
}
