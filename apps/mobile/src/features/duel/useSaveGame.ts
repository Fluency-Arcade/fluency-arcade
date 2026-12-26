import type { StoryDifficulty } from "@fluency-arcade/core/features/story/storyRounds";
import type { DuelState } from "@fluency-arcade/core/game/duel";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { type DuelMeta, saveDuel, saveStory } from "./accountSaves";

/**
 * Sends the account's solo game (a duel, a Typing race run or a
 * Wordbies run) to the server once, at game over or when the player leaves
 * it mid-game (ADR 0008), through `save` (`saveDuel`, `saveRace` or
 * `saveWordbies`). A game with nothing to keep (`played` false: no round, nor
 * a best to offer) sends nothing. `kept` answers whether the game on screen
 * was sent: undefined until its send has finished (and for a game never
 * sent), false when it failed (offline).
 */
export function useSaveGame(
  game: { startedAt: number; played: boolean; over: boolean },
  save: (queryClient: QueryClient, endedAt: number) => Promise<boolean>,
): {
  kept: boolean | undefined;
  /** Sends the game as leaving it does, for BACK to its ready screen (#1175). */
  leave: () => void;
} {
  const queryClient = useQueryClient();
  // The game last sent, by when it started: game over and leaving send it once.
  const sent = useRef<number | null>(null);
  // How the last send ended, by the game it sent.
  const [ended, setEnded] = useState<{ game: number; kept: boolean }>();
  // False once the game has left the screen: a send that ends later sets nothing.
  const live = useRef(true);

  const settle = async () => {
    const started = game.startedAt;
    const kept = await save(queryClient, performance.now());

    if (live.current) {
      setEnded({ game: started, kept });
    }
  };

  const leave = () => {
    const unsent = sent.current !== game.startedAt;

    if (!game.played || !unsent) {
      return;
    }

    sent.current = game.startedAt;
    void settle();
  };
  const send = useEffectEvent(leave);

  useEffect(() => {
    if (game.over) {
      send();
    }
  }, [game.over]);

  // Leaving mid-game (BACK) unmounts it; a closed app loses it.
  useEffect(
    () => () => {
      live.current = false;
      send();
    },
    [],
  );

  return {
    kept: ended?.game === game.startedAt ? ended.kept : undefined,
    leave,
  };
}

/** A solo duel as `useSaveGame` reads it. */
const duelGame = (state: DuelState) => ({
  startedAt: state.startedAt,
  played: state.rounds.length > 0,
  over: state.phase === "gameOver",
});

/** `useSaveGame` for a solo duel, a daily challenge's included. */
export const useSaveDuel = (meta: DuelMeta, state: DuelState) =>
  useSaveGame(duelGame(state), (queryClient, endedAt) =>
    saveDuel(queryClient, meta, state, endedAt),
  );

/** `useSaveGame` for a story game of a scene at a difficulty. */
export const useSaveStory = (
  meta: { packId: string; sceneId: string; difficulty: StoryDifficulty },
  state: DuelState,
) =>
  useSaveGame(duelGame(state), (queryClient, endedAt) =>
    saveStory(queryClient, meta, state, endedAt),
  );
