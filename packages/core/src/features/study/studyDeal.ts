/**
 * A study deal's order and directions (#1090): the study screen previews a
 * deck's first card, so a deck dealt shuffled keeps that one first; under
 * BOTH each card is asked one way or the other.
 */
import { DIRECTIONS } from "../../config/game.ts";
import type { DueCard } from "../../game/fsrs/dueCards.ts";
import type { Direction } from "../../game/types.ts";
import { shuffle } from "../../lib/random.ts";
import type { StudyDirection } from "./studyOptions.ts";

/** A deck dealt shuffled, its first card (the one the study screen previews) kept first. */
export const firstThenShuffled = (
  ids: readonly string[],
  random: () => number = Math.random,
): string[] => [...ids.slice(0, 1), ...shuffle(ids.slice(1), random)];

/**
 * The direction each dealt card is asked in: the session's own, or under
 * BOTH the one a card due either way is most at risk in (`due`, most at
 * risk first), and a random one for any other card.
 */
export function cardDirections(
  ids: readonly string[],
  direction: StudyDirection,
  due: readonly DueCard[],
  random: () => number = Math.random,
): Map<string, Direction> {
  return new Map(
    ids.map((id) => [
      id,
      direction !== "both"
        ? direction
        : (due.find(
            (c): c is DueCard & { promptKind: Direction } =>
              c.itemId === id && DIRECTIONS.some((d) => d === c.promptKind),
          )?.promptKind ?? (random() < 0.5 ? "toTarget" : "toBase")),
    ]),
  );
}
