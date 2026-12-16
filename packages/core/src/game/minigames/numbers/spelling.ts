/**
 * Numbers' spelled prompts (#878): a pack with a spelling module writes each
 * number prompt out in words, shown in Ticket office's speech bubble and said
 * by the voice, so the round tests reading numbers, not hearing them. Spelled
 * from the prompt's fields, never by parsing the app's `Intl` text, which
 * has no spell-out (ADR 0034).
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

/** The prompt as the module reads it. Only drawn for a pack with the words and counters, so their absence is a bug. */
function spellable(pack: LanguagePack, prompt: NumberPrompt): SpellablePrompt {
  if (prompt.kind === "sum") {
    const words = pack.meta.numbers;

    if (!words) {
      throw new Error(`Pack ${pack.meta.id} has no words for a sum`);
    }

    return { kind: "sum", a: prompt.a, opWord: words[prompt.op], b: prompt.b };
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

/** The prompt written out in the pack's words, or nothing for a pack with no spelling module (heard only). */
export function spellPrompt(
  pack: LanguagePack,
  prompt: NumberPrompt,
): SaidNumber | undefined {
  const spell = numberSpeller(pack.meta.id);

  return spell?.(spellable(pack, prompt));
}
