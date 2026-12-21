import { padScore } from "@fluency-arcade/core/game/duel";

import type { Translator } from "../../game/minigames/minigameName.ts";
import type { AppArcadeGame } from "../../game/minigames/mobileMinigames.ts";

/** Where a game's ARCADE card goes: a Wordbies run, or the minigame's ready screen. */
export const arcadeRoute = (
  game: AppArcadeGame,
): "/wordbies" | `/play/${AppArcadeGame}` =>
  game === "wordbies" ? "/wordbies" : `/play/${game}`;

/**
 * A card's BEST plate: an account's best as four digits, Typing race's as
 * its words per minute; none until it loads, or for a guest (whose read
 * fails).
 */
export const bestPlate = (
  game: AppArcadeGame,
  best: number | undefined,
): { score: string; wpm: boolean } | null => {
  if (best === undefined) {
    return null;
  }

  const wpm = game === "typing-race";

  return { score: wpm ? String(best) : padScore(best), wpm };
};

/** A card's name and line: the web's, except the app's own plain Typing race. */
export function cardText(
  t: Translator,
  game: AppArcadeGame,
  language: string,
): [name: string, line: string] {
  switch (game) {
    case "wordbies":
      return [t("wordbies.name"), t("arcadePage.lines.wordbies")];
    case "typing-race":
      return [
        t("race.appName"),
        t("minigameInfo.typing-race.description", { language }),
      ];
    case "listening":
      return [t("modes.listening"), t("arcadePage.lines.listening")];
    case "numbers":
      return [t("modes.numbers"), t("arcadePage.lines.numbers")];
  }
}
