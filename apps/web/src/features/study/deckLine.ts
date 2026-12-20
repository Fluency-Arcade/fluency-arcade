import type { StudyDeck } from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { modeName } from "@fluency-arcade/core/game/modeName";

import type { Translator } from "@/i18n/translator";

import type { LinkedSet } from "./studyDealing";

/**
 * The short line under DECK's value: what the deck holds ("due now",
 * "never played"), a scene's name, and for LAST GAME where its words were
 * missed (a game over's address names its game; else the shelf's last
 * game, `lastGame`), or that there is no game yet or nothing was missed.
 */
export function deckLine(
  t: Translator,
  set: StudySet,
  deck: StudyDeck | null,
  linked: LinkedSet | null,
  lastGame: string | null,
): string {
  if (linked?.set === set) {
    return linked.name;
  }

  switch (set) {
    case "missed":
      return lastGame === null
        ? t("study.board.noGame")
        : deck?.words === 0
          ? t("study.board.noneMissed", { game: modeName(t, lastGame) })
          : t("study.missedIn", { game: modeName(t, lastGame) });
    case "scene":
      return "";
    default:
      return t(`study.board.lines.${set}`);
  }
}
