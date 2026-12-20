import type { PromptKind } from "../../game/types.ts";

/**
 * The prompt kinds as players see them, in the order they are named:
 * target to base (where Listening counts, #591), base to target, gap
 * sentences, and both matching kinds as one.
 */
export const FOCUS_KINDS = ["toBase", "toTarget", "gap", "matching"] as const;
export type FocusKind = (typeof FOCUS_KINDS)[number];

/** A prompt kind as players see it; null for Typing race, which never counts. */
export function focusKindOf(kind: PromptKind): FocusKind | null {
  switch (kind) {
    case "toBase":
    case "toTarget":
    case "gap":
      return kind;
    case "matchToTarget":
    case "matchToBase":
      return "matching";
    case "typing":
      return null;
  }
}
