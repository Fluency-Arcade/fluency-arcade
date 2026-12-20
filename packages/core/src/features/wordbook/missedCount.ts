import { type Label, LABELS } from "./itemLabel.ts";

/**
 * The items missed at least once (wrong or timed out), across every group of
 * a whole Wordbook (the app's, `readAppWordbook`): the count the account
 * menu's WORDBOOK row shows, as the web's `readMissedCount`.
 */
export const missedCount = (
  groups: Record<Label, readonly { misses: number }[]>,
): number =>
  LABELS.flatMap((label) => groups[label]).filter((e) => e.misses > 0).length;
