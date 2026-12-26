import { acceptedKeys, givenKey } from "../../../lib/matching.ts";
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

/** One side (target or base) of an item, normalised: its texts as given answers, and every form it accepts. */
interface SideKeys {
  given: (string | null)[];
  accepted: ReadonlySet<string>;
}

/** An item's texts normalised for `shareAnswer`, so comparing it with many others normalises it once. */
export interface AnswerKeys {
  target: SideKeys;
  base: SideKeys;
}

/** The item's keys under the pack's matching. */
export function answerKeys(pack: LanguagePack, item: ChoiceItem): AnswerKeys {
  const { target, base } = pack.meta;
  const side = (texts: readonly string[], lang: string): SideKeys => ({
    given: texts.map((text) => givenKey(text, pack.matching, lang)),
    accepted: new Set(acceptedKeys(texts, pack.matching, lang)),
  });

  return {
    target: side(forms(item), target.code),
    base: side(item.base, base.code),
  };
}

const takes = (a: SideKeys, b: SideKeys) =>
  a.given.some((key) => key !== null && b.accepted.has(key));

/** `sameAnswer` for two items whose keys are already worked out. */
export const shareAnswer = (a: AnswerKeys, b: AnswerKeys): boolean =>
  (["target", "base"] as const).some(
    (side) => takes(a[side], b[side]) || takes(b[side], a[side]),
  );

/**
 * Whether two words (or phrases) are the same answer to a player: answer matching accepts a
 * target form or a meaning of one as an answer for the other. Minigames use it
 * to keep a second right answer off the screen.
 */
export const sameAnswer = (
  pack: LanguagePack,
  a: ChoiceItem,
  b: ChoiceItem,
): boolean => shareAnswer(answerKeys(pack, a), answerKeys(pack, b));
