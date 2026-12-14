/**
 * How a story game is kept (#594): as a solo duel's record with mode
 * `story`, its difficulty in `minigameId` (`story-easy` and so on) and its
 * scene. Its `stageReached` is the YOU lines it got through with a heart
 * left, so a scene is cleared once a game got through all of them. Plain
 * functions, shared by the apps and the server's check.
 */
import { STORY_DIFFICULTIES, STORY_GAME_IDS } from "../../config/game.ts";
import type { DuelState } from "../../game/duel.ts";
import type { PromptKind } from "../../game/types.ts";
import type { Scene } from "../../packs/types.ts";
import { duelRecordOf } from "../duel/duelRecord.ts";
import type { StoryDifficulty } from "./storyRounds.ts";

/** The YOU lines a game got through: every line played, but the one its last heart broke on. */
export const linesThrough = (
  state: Pick<DuelState, "rounds" | "hearts">,
): number => state.rounds.length - (state.hearts.you === 0 ? 1 : 0);

/** The prompt kind a story difficulty's rounds count under in word history, as its game's do. */
const storyKind = (difficulty: StoryDifficulty): PromptKind =>
  difficulty === "hard" ? "toTarget" : "gap";

/** The id a story game's duel is kept under, one per difficulty. */
export type StoryGameId = (typeof STORY_GAME_IDS)[StoryDifficulty];

/** Whether a kept duel's `minigameId` is a story game's. */
export const isStoryGameId = (id: string): id is StoryGameId =>
  Object.values(STORY_GAME_IDS).some((s) => s === id);

/** The story difficulty a kept duel's `minigameId` names; undefined for any other game. */
export const storyDifficultyOf = (
  minigameId: string,
): StoryDifficulty | undefined =>
  STORY_DIFFICULTIES.find((d) => STORY_GAME_IDS[d] === minigameId);

/**
 * A finished or abandoned story game as it is sent to word history. Each
 * line's round counts against every item it uses (`Round.lineItems`), or its
 * gapped item at Medium, staged by its YOU line (from 1).
 */
export function storyRecordOf(
  id: string,
  meta: { packId: string; sceneId: string; difficulty: StoryDifficulty },
  state: Pick<DuelState, "score" | "stage" | "startedAt" | "rounds" | "hearts">,
  endedAt: number,
) {
  const rounds = state.rounds.flatMap((p, i) =>
    (p.round.lineItems ?? [p.round.itemId]).map((itemId) => ({
      ...p,
      round: { ...p.round, itemId },
      stage: i + 1,
    })),
  );
  const base = duelRecordOf(
    id,
    {
      packId: meta.packId,
      minigameId: "word-strike",
      direction: null,
    },
    { ...state, rounds, stage: Math.max(1, linesThrough(state)) },
    endedAt,
  );

  return {
    ...base,
    minigameId: STORY_GAME_IDS[meta.difficulty],
    mode: "story" as const,
    sceneId: meta.sceneId,
  };
}

/** The parts of a kept story duel its check reads. */
export interface StoryRunCheck {
  minigameId: string;
  stageReached: number;
  rounds: readonly {
    itemId: string;
    promptId: string;
    promptKind: PromptKind;
    outcome: string;
    stage: number;
  }[];
}

/**
 * Whether a sent story duel is one this scene could have dealt: each round
 * a YOU line of it, in order, under its difficulty's prompt kind and an item
 * the line uses, and its lines got through what its misses give, with
 * `hearts` to start.
 */
export function isStoryRun(
  run: StoryRunCheck,
  scene: Scene,
  hearts: number,
): boolean {
  const difficulty = storyDifficultyOf(run.minigameId);

  if (!difficulty) {
    return false;
  }

  const you = scene.lines.flatMap((line, i) =>
    line.speaker === "you" ? [{ line, promptId: `${scene.id}.${i + 1}` }] : [],
  );
  const fits = run.rounds.every((r) => {
    const at = you.at(r.stage - 1);

    return (
      r.stage >= 1 &&
      at?.promptId === r.promptId &&
      r.promptKind === storyKind(difficulty) &&
      at.line.items.some((tag) => tag.id === r.itemId)
    );
  });
  const lines = new Set(run.rounds.map((r) => r.stage));
  const played = lines.size;
  // Lines are played in order from the first, so the stages are 1 to `played`.
  const inOrder = [...lines].every((stage) => stage <= played);
  const missed = new Set(
    run.rounds.filter((r) => r.outcome !== "correct").map((r) => r.stage),
  ).size;
  const through = played - (missed >= hearts ? 1 : 0);

  return fits && inOrder && missed <= hearts && run.stageReached === through;
}

/**
 * The hardest difficulty a scene was cleared at, from its kept games (their
 * `minigameId` and `stageReached`): one that got through all `lines` YOU
 * lines. Null when none has yet.
 */
export function clearedDifficulty(
  games: readonly { minigameId: string; stageReached: number }[],
  lines: number,
): StoryDifficulty | null {
  const cleared = new Set(
    games
      .filter((g) => g.stageReached >= lines)
      .map((g) => storyDifficultyOf(g.minigameId)),
  );

  return STORY_DIFFICULTIES.findLast((d) => cleared.has(d)) ?? null;
}
