import type { StudyDeck } from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";

import type { Translator } from "@/i18n/translator";

import type { LinkedSet } from "./studyDealing";

/**
 * The short line under DECK's value: what the deck holds ("due now",
 * "never played"), a linked deck's name (a scene's, or a game over's
 * "Missed in Wordbies", whose address names its game), and for LAST GAME
 * that there is no game yet (`played` false) or nothing was missed. The
 * shelf's LAST GAME doesn't name its game: a Wordbies run or a daily run
 * is kept under another minigame's id.
 */
export function deckLine(
  t: Translator,
  set: StudySet,
  deck: StudyDeck | null,
  linked: LinkedSet | null,
  played: boolean,
): string {
  if (linked?.set === set) {
    return linked.name;
  }

  switch (set) {
    case "missed":
      return !played
        ? t("study.board.noGame")
        : deck?.words === 0
          ? t("study.board.noneMissed")
          : t("study.board.lines.missed");
    case "scene":
      return "";
    default:
      return t(`study.board.lines.${set}`);
  }
}
