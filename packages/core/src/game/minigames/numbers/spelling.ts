/**
 * Numbers' spelled prompts (#878): a pack with a spelling module writes each
 * number prompt out in words, shown in Ticket office's speech bubble and said
 * by the voice, so the round tests reading numbers, not hearing them. Spelled
 * from the prompt's fields, never by parsing the app's `Intl` text, which
 * has no spell-out (ADR 0034). A sum is shown with + and − and said with
 * the pack's words (#964), spelled or not.
 */
import { findItem, numberSpeller } from "../../../packs/index.ts";
import type { LanguagePack } from "../../../packs/types.ts";
import type { NumberPrompt, SaidNumber } from "./numberPrompts.ts";

/**
 * A number prompt as a spelling module reads it: a sum with the pack's own
 * word for plus or minus, a count with its word looked up.
 */
export type SpellablePrompt =
  | Exclude<NumberPrompt, { kind: "sum" | "count" }>
  | { kind: "sum"; a: number; opWord: string; b: number }
  | { kind: "count"; count: number; word: string; counter: string };

/** A pack's spelling module: the prompt written out in words, and for a time which clock it is on. */
export type SpellNumber = (prompt: SpellablePrompt) => SaidNumber;

/** A sum's operators: the pack's words for plus and minus, or the screen's symbols. */
export type SumOps = Record<
  Extract<NumberPrompt, { kind: "sum" }>["op"],
  string
>;

/** The pack's words for plus and minus. Only drawn for a pack with them, so their absence is a bug. */
export function sumWords(pack: LanguagePack): SumOps {
  const words = pack.meta.numbers;

  if (!words) {
    throw new Error(`Pack ${pack.meta.id} has no words for a sum`);
  }

  return words;
}

/** The prompt as the module reads it, a sum with these operators or the pack's words. Only drawn for a pack with counters, so their absence is a bug. */
function spellable(
  pack: LanguagePack,
  prompt: NumberPrompt,
  ops?: SumOps,
): SpellablePrompt {
  if (prompt.kind === "sum") {
    const opWord = (ops ?? sumWords(pack))[prompt.op];

    return { kind: "sum", a: prompt.a, opWord, b: prompt.b };
  }

  if (prompt.kind === "count") {
    const item = findItem(pack, prompt.itemId);

    if (item?.kind !== "word") {
      throw new Error(`Pack ${pack.meta.id} can't count ${prompt.itemId}`);
    }

    return { ...prompt, word: item.target };
  }

  return prompt;
}

/**
 * The prompt written out in the pack's words, a sum's operators in its words
 * or the ones given (the screen's symbols, #964), or nothing for a pack with
 * no spelling module (heard only).
 */
export function spellPrompt(
  pack: LanguagePack,
  prompt: NumberPrompt,
  ops?: SumOps,
): SaidNumber | undefined {
  const spell = numberSpeller(pack.meta.id);

  return spell?.(spellable(pack, prompt, ops));
}

/** A sum's operators as the screen shows them, in every language (#964): the voice says the pack's words. */
export const SUM_SYMBOLS: SumOps = { plus: "+", minus: "−" };

/** A sum with these operators: digits, "7 + 5", or written out for a pack with a spelling module, "칠 + 오". */
export function sumText(
  pack: LanguagePack,
  prompt: Extract<NumberPrompt, { kind: "sum" }>,
  ops: SumOps,
): string {
  return (
    spellPrompt(pack, prompt, ops)?.text ??
    `${String(prompt.a)} ${ops[prompt.op]} ${String(prompt.b)}`
  );
}
