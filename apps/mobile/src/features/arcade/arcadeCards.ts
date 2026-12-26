import { isSpoken } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { padScore } from "@fluency-arcade/core/game/duel";
import type { Difficulty } from "@fluency-arcade/core/game/types";

import type { Translator } from "../../game/minigames/minigameName.ts";
import type { AppArcadeGame } from "../../game/minigames/mobileMinigames.ts";

/** Where a game's ARCADE card goes: a Wordbies run, or the minigame's ready screen. */
export const arcadeRoute = (
  game: AppArcadeGame,
): "/wordbies" | `/play/${AppArcadeGame}` =>
  game === "wordbies" ? "/wordbies" : `/play/${game}`;

/** A card's BEST plate: an account's best as four digits, Typing race's as its words per minute. */
export const bestPlate = (
  game: AppArcadeGame,
  best: number,
): { score: string; wpm: boolean } => {
  const wpm = game === "typing-race";

  return { score: wpm ? String(best) : padScore(best), wpm };
};

/** A card's name and line: the web's. */
export function cardText(
  t: Translator,
  game: AppArcadeGame,
): [name: string, line: string] {
  switch (game) {
    case "wordbies":
      return [t("wordbies.name"), t("arcadePage.lines.wordbies")];
    case "typing-race":
      return [t("modes.typing-race"), t("arcadePage.lines.typing-race")];
    case "listening":
      return [t("modes.listening"), t("arcadePage.lines.listening")];
    case "numbers":
      return [t("modes.numbers"), t("arcadePage.lines.numbers")];
  }
}

/**
 * What a screen reader says for a game's tile: its name and line, why it is
 * dimmed (`note`), then what the tile shows (#1331).
 */
export function tileLabel(
  t: Translator,
  game: AppArcadeGame,
  {
    difficulty,
    best,
    note,
  }: {
    difficulty: Difficulty;
    best: number | undefined;
    note: string | null;
  },
): string {
  const [name, line] = cardText(t, game);
  const unit = game === "typing-race" ? ` ${t("arcadePage.bestUnit")}` : "";

  return [
    `${name}.`,
    line,
    note,
    `${t(`difficulty.names.${difficulty}`)}.`,
    note == null &&
      best !== undefined &&
      `${t("arcadePage.best")} ${best}${unit}.`,
    isSpoken(game) && `${t("arcadePage.needsSound")}.`,
  ]
    .filter(Boolean)
    .join(" ");
}
