import type { DeckCounts } from "./studyExercises.ts";
import type { StudySet } from "./studySets.ts";

/** The deck lines' text: an app's translator (next-intl's on the web, use-intl's in the mobile app), which reads these keys. */
export type DeckLineCopy = (
  key:
    | `study.board.lines.${Exclude<StudySet, "scene">}`
    | "study.board.noGame"
    | "study.board.noneMissed",
) => string;

/**
 * The short line under DECK's value (#1090): what the deck holds ("due
 * now", "never played"), a linked deck's name (a scene's, or a game
 * over's "Missed in Wordbies", whose address names its game), and for LAST
 * GAME that there is no game yet (`played` false) or nothing was missed.
 * The shelf's LAST GAME doesn't name its game: a Wordbies run or a daily
 * run is kept under another minigame's id.
 */
export function deckLine(
  t: DeckLineCopy,
  set: StudySet,
  deck: DeckCounts | null,
  link: { set: StudySet; name: string } | null,
  played: boolean,
): string {
  // MIXED UP's and RIGHT BUT SLOW's links (#1212) are named by the deck itself.
  if (link?.set === set && set !== "mixed" && set !== "slow") {
    return link.name;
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
