import {
  FLASHCARDS_ID,
  LETTER_SOUP_ID,
  RED_PEN_ID,
  ROAD_SIGNS_ID,
  WORDBIES_ID,
} from "../config/game.ts";
import { isStoryGameId } from "../features/story/storyRecord.ts";
import {
  MINIGAME_PROMPT_KINDS,
  type MinigameId,
} from "./minigames/shared/ids.ts";

/** A mode's name from the interface text: an app's translator (next-intl's on the web, use-intl's in the mobile app), which reads these keys. */
export type ModeCopy = (
  key:
    | `modes.${MinigameId}`
    | "wordbies.title"
    | "letterSoup.title"
    | "redPen.title"
    | "roadSigns.title"
    | "study.flashcards"
    | "story.pageTitle",
) => string;

/** Whether an id is a minigame's, not Wordbies', study mode's or an old id's. */
export const isMinigameId = (id: string): id is MinigameId =>
  Object.hasOwn(MINIGAME_PROMPT_KINDS, id);

/**
 * A minigame's name by its id, Wordbies', Letter soup's, Red pen's and Road signs' (whose best
 * scores are kept under `wordbies`, `letter-soup`, `red-pen` and `road-signs`), study mode's flashcards (kept under `flashcards`), story
 * mode's games (`story-easy` and the rest, #594), or the id
 * itself for one that isn't a minigame (an id stored before a rename, say).
 */
export const modeName = (t: ModeCopy, id: string): string =>
  isMinigameId(id)
    ? t(`modes.${id}`)
    : id === WORDBIES_ID
      ? t("wordbies.title")
      : id === LETTER_SOUP_ID
        ? t("letterSoup.title")
        : id === RED_PEN_ID
          ? t("redPen.title")
          : id === ROAD_SIGNS_ID
            ? t("roadSigns.title")
            : id === FLASHCARDS_ID
              ? t("study.flashcards")
              : isStoryGameId(id)
                ? t("story.pageTitle")
                : id;
