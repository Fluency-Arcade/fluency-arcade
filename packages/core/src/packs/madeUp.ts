/**
 * The checks `pnpm check:packs` runs on a pack's `madeUp.json`: the made-up
 * words the level check mixes into each band (#769). Plain functions,
 * loadable by `node --test`.
 */
import { LEVEL_CHECK } from "../config/game.ts";
import type { Item } from "./types.ts";

/**
 * What is wrong with a pack's made-up words: at least `LEVEL_CHECK.minMadeUp`,
 * none listed twice, and none an item's target or other spelling (a real
 * word tapped as known must never count against the player).
 */
export function madeUpProblems(
  madeUp: readonly string[],
  items: readonly Item[],
): string[] {
  const owners = new Map(
    items.flatMap((i) =>
      [i.target, ...(i.kind === "word" ? (i.targetAlt ?? []) : [])].map(
        (t) => [t, i.id] as const,
      ),
    ),
  );
  const seen = new Set<string>();
  const problems: string[] = [];

  if (madeUp.length < LEVEL_CHECK.minMadeUp) {
    problems.push(
      `madeUp.json: ${String(madeUp.length)} words, at least ${String(LEVEL_CHECK.minMadeUp)} needed`,
    );
  }

  for (const word of madeUp) {
    const owner = owners.get(word);

    if (owner != null) {
      problems.push(`madeUp.json "${word}": is the target of ${owner}`);
    }

    if (seen.has(word)) {
      problems.push(`madeUp.json "${word}": listed twice`);
    }

    seen.add(word);
  }

  return problems;
}
