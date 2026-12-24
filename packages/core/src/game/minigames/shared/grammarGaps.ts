/**
 * Grammar points under SENTENCES (#1005): which grammar points a pack
 * offers, the one a choice plays, and the gap sentences a game
 * deals with one chosen. A gap sentence tests its grammar point (`tests`),
 * so no tags are needed.
 */
import { GRAMMAR_MIN_GAPS, MAX_TIER } from "../../../config/game.ts";
import { arcadeGaps } from "../../../features/arcade/arcadeWords.ts";
import { askableGaps, gapsUpToTier } from "../../../packs/index.ts";
import type {
  GapPrompt,
  GrammarItem,
  LanguagePack,
} from "../../../packs/types.ts";
import type { MinigameOptions } from "../../types.ts";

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
 * The gap sentences SENTENCES deals, those `keep` takes: with a `grammar`
 * point the pack offers, all its sentences at any difficulty (a point's
 * sentences share its tier, so a tier cut would leave nothing); else an
 * arcade run's (`arcadeGaps`, #1247), or the difficulty's.
 */
export function sentencePool(
  pack: LanguagePack,
  { difficulty, grammar, arcade }: SentenceChoice,
  keep: (gap: GapPrompt) => boolean = () => true,
): GapPrompt[] {
  const played =
    grammar === undefined ? undefined : playedGrammar(pack, grammar);

  if (played) {
    return grammarGaps(pack, played.id).filter(keep);
  }

  return arcade
    ? arcadeGaps(pack, askableGaps(pack).filter(keep), arcade)
    : gapsUpToTier(pack, MAX_TIER[difficulty]).filter(keep);
}

/** What `sentencePool` deals by. */
type SentenceChoice = Pick<
  MinigameOptions,
  "difficulty" | "grammar" | "arcade"
>;
