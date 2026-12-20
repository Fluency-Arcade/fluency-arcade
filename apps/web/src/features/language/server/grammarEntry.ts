import { gameHref, GRAMMAR_PARAM } from "@fluency-arcade/core/game/gamePaths";
import { playedGrammar } from "@fluency-arcade/core/game/minigames/shared/grammarGaps";
import { listPacks, loadPack } from "@fluency-arcade/core/packs/index";
import { z } from "zod";

const entrySchema = z.strictObject({
  packId: z
    .string()
    .refine((id) => listPacks().some((p) => p.id === id), "Unknown pack"),
  grammarId: z.string(),
});

/**
 * A Learn page grammar point's press (#1031), checked: a known pack and a
 * grammar point it offers (`playedGrammar`), with the address of Avalanche
 * run's ready screen set to it. Throws for anything else.
 */
export async function grammarEntry(
  packId: unknown,
  grammarId: unknown,
): Promise<{ packId: string; href: string }> {
  const entry = entrySchema.parse({ packId, grammarId });
  const point = playedGrammar(await loadPack(entry.packId), entry.grammarId);

  if (!point) {
    throw new Error(`Grammar point not offered: ${entry.grammarId}`);
  }

  return {
    packId: entry.packId,
    href: `${gameHref("typing-race")}?${new URLSearchParams({ [GRAMMAR_PARAM]: point.id }).toString()}`,
  };
}
