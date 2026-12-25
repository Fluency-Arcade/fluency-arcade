/**
 * The TYPE and DIRECTION a linked deck opens the options board on for one
 * visit, whatever the browser remembers (#1296). Plain functions, shared
 * by the apps; relative imports keep it loadable by `node --test`.
 */
import type { Direction } from "../../game/types.ts";
import type { BoardState, BoardStep } from "./studyBoard.ts";
import type { StudyExercise } from "./studyExercises.ts";
import type { StudySet } from "./studySets.ts";

/** The TYPE and DIRECTION a visit holds on its own; null for a row that follows the remembered one. */
export type VisitDrill = {
  type: StudyExercise | null;
  direction: Direction | null;
};

/**
 * What a link's deck holds for the visit: ONE LETTER OFF's opens a typed
 * drill to the target language (Word Strike), as flashcards can't catch a
 * spelling; a deck under a drill's five words still falls back to
 * Flashcards (`studyBoard`). A link that asks for a TYPE of its own
 * (`?type=`) keeps it. Nothing for any other deck.
 */
export const linkDrill = (
  link: StudySet | null,
  askedType: StudyExercise | null,
): VisitDrill =>
  link === "slips"
    ? { type: askedType ? null : "word-strike", direction: "toTarget" }
    : { type: null, direction: null };

/** The remembered TYPE and DIRECTION as the visit shows them: its own over the remembered, and never BOTH under a direction of its own. */
export const drillChoices = (
  drill: VisitDrill,
  remembered: Pick<BoardState, "storedType" | "remembered" | "both">,
): Pick<BoardState, "storedType" | "remembered" | "both"> => ({
  storedType: drill.type ?? remembered.storedType,
  remembered: drill.direction ?? remembered.remembered,
  both: drill.direction === null && remembered.both,
});

/**
 * The visit's hold after the player steps a row: TYPE's or DIRECTION's is
 * let go, as the pick is remembered from then on, and no other row's, so
 * each row's arrows change only that row. BOTH is Flashcards', so it lets
 * go of TYPE too.
 */
export function steppedDrill(drill: VisitDrill, step: BoardStep): VisitDrill {
  switch (step.row) {
    case "type":
      return { ...drill, type: null };
    case "direction":
      return {
        type: step.direction === "both" ? null : drill.type,
        direction: null,
      };
    default:
      return drill;
  }
}
