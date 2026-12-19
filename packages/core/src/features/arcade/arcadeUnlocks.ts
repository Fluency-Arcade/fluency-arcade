import type { GameId } from "../../game/gamePaths.ts";
import type { StoryProgress } from "../story/storyRead.ts";
import type { ArcadeGame } from "./arcadeGames.ts";

/**
 * The story scene whose clearing opens each ARCADE game (#793), by scene
 * id, which every pack's scenes share. Wordbies is open from the start.
 */
const UNLOCK_SCENES = {
  listening: "cafe",
  numbers: "train",
  "typing-race": "market",
} as const satisfies Partial<Record<ArcadeGame, string>>;

/** A scene whose clearing opens a game. */
export type UnlockScene = (typeof UNLOCK_SCENES)[keyof typeof UNLOCK_SCENES];

/** The ARCADE games still locked for the player in a pack, each with the scene that opens it; an open game is missing. */
export type ArcadeLocks = Partial<Record<ArcadeGame, UnlockScene>>;

/**
 * Which ARCADE games are locked in a pack (#793): a game opens once its
 * scene is cleared there, or stays open where the account already has a
 * best in it, so nobody loses a game they play. `cleared` and `bests` are
 * null for a guest, who keeps neither (ADR 0008), so every game but
 * Wordbies is locked.
 */
export function arcadeLocks(
  cleared: StoryProgress | null,
  bests: Readonly<Partial<Record<string, number>>> | null,
): ArcadeLocks {
  return Object.fromEntries(
    Object.entries(UNLOCK_SCENES).filter(
      ([game, scene]) =>
        cleared?.[scene] === undefined && bests?.[game] === undefined,
    ),
  );
}

/** Whether a game is locked; a game off the ARCADE page never is. */
export const isLocked = (locks: ArcadeLocks, game: GameId): boolean =>
  Object.hasOwn(locks, game);
