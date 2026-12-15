/**
 * Story mode as an account has it (#594): the scenes it has cleared, and
 * the shape the mobile app reads from `GET /api/packs/[packId]/story`
 * (#782). Plain, so the apps and the server share it.
 */
import { STORY_DIFFICULTIES } from "../../config/game.ts";
import type { StoryDifficulty } from "./storyRounds.ts";

/** The scenes an account has cleared, each with the hardest difficulty it was won at; a scene not cleared yet is missing. */
export type StoryProgress = Partial<Record<string, StoryDifficulty>>;

/** What the app reads of story mode in a pack: the account's cleared scenes, and its scenes' word notes by item id (WORDS). */
export type StoryRead = {
  cleared: StoryProgress;
  notes: Partial<Record<string, string>>;
};

const isRecordOf = (
  value: unknown,
  isEntry: (entry: unknown) => boolean,
): boolean =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.values(value).every(isEntry);

/** Whether a value read from the story route is a `StoryRead`. */
export function isStoryRead(value: unknown): value is StoryRead {
  return (
    value !== null &&
    typeof value === "object" &&
    "cleared" in value &&
    isRecordOf(value.cleared, (d) =>
      STORY_DIFFICULTIES.some((known) => known === d),
    ) &&
    "notes" in value &&
    isRecordOf(value.notes, (n) => typeof n === "string")
  );
}
