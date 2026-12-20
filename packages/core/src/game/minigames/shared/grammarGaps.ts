/**
 * Grammar points under SENTENCES (#1005): which grammar points a pack
 * offers, the one a choice plays, and the gap sentences a game
 * deals with one chosen. A gap sentence tests its grammar point (`tests`),
 * so no tags are needed.
 */
import { GRAMMAR_MIN_GAPS } from "../../../config/game.ts";
import { askableGaps } from "../../../packs/index.ts";
import type { Topic } from "../../../packs/topics.ts";
import type {
  GapPrompt,
  GrammarItem,
  LanguagePack,
} from "../../../packs/types.ts";
import type { Difficulty } from "../../types.ts";
import { drawGaps } from "./topicWords.ts";

/** The pack's askable gap sentences that test this grammar point, at any tier. */
const grammarGaps = (pack: LanguagePack, grammar: string): GapPrompt[] =>
  askableGaps(pack).filter((g) => g.tests === grammar);

/**
 * The grammar points the TOPIC row offers under SENTENCES: the pack's
 * unretired ones with at least `GRAMMAR_MIN_GAPS` askable gap sentences,
 * by tier, then in pack order.
 */
export function offeredGrammar(pack: LanguagePack): GrammarItem[] {
  const counts = new Map<string, number>();

  for (const gap of askableGaps(pack)) {
    counts.set(gap.tests, (counts.get(gap.tests) ?? 0) + 1);
  }

  return pack.grammar
    .filter((g) => !g.retired && (counts.get(g.id) ?? 0) >= GRAMMAR_MIN_GAPS)
    .sort((a, b) => a.tier - b.tier);
}

/**
 * The grammar point a choice plays (an Avalanche run address's `?grammar=`,
 * #1031): it where the pack offers it; undefined (ALL) for none, ALL or any
 * other.
 */
export const playedGrammar = (
  pack: LanguagePack,
  chosen: string | null,
): GrammarItem | undefined => offeredGrammar(pack).find((g) => g.id === chosen);

/**
 * The gap sentences SENTENCES deals: with a `grammar` point the pack
 * offers, all its sentences at any difficulty (a point's sentences share
 * its tier, so a tier cut would leave nothing); else the difficulty's,
 * only the `topic`'s with one (#1004).
 */
export const sentencePool = (
  pack: LanguagePack,
  difficulty: Difficulty,
  topic: Topic | undefined,
  grammar: string | undefined,
): GapPrompt[] => {
  const played =
    grammar === undefined ? undefined : playedGrammar(pack, grammar);

  return played
    ? grammarGaps(pack, played.id)
    : drawGaps(pack, difficulty, topic);
};
