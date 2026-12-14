import { isAcceptedAnswer } from "../../../lib/matching.ts";
import type {
  LanguagePack,
  PhraseItem,
  WordItem,
} from "../../../packs/types.ts";

/** A word or a phrase: what a choice round can offer. */
export type ChoiceItem = WordItem | PhraseItem;

/** Every way the item is written in the target language. */
const forms = (item: ChoiceItem) =>
  item.kind === "word"
    ? [item.target, ...(item.targetAlt ?? [])]
    : [item.target];

/**
 * Whether two words (or phrases) are the same answer to a player: answer matching accepts a
 * target form or a meaning of one as an answer for the other. Minigames use it
 * to keep a second right answer off the screen.
 */
export function sameAnswer(
  pack: LanguagePack,
  a: ChoiceItem,
  b: ChoiceItem,
): boolean {
  const { target, base } = pack.meta;
  const share = (x: readonly string[], y: readonly string[], lang: string) =>
    x.some((text) => isAcceptedAnswer(text, y, pack.matching, lang)) ||
    y.some((text) => isAcceptedAnswer(text, x, pack.matching, lang));

  return (
    share(forms(a), forms(b), target.code) || share(a.base, b.base, base.code)
  );
}
