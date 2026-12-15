import type { AppWordbook } from "@fluency-arcade/core/features/wordbook/wordbook";
import { appWordbookFromJson } from "@fluency-arcade/core/features/wordbook/wordbookJson";
import { queryOptions } from "@tanstack/react-query";

/** The first part of every Wordbook query key; a recorded duel invalidates them all. */
export const WORDBOOK_KEY = "wordbook";

async function fetchWordbook(
  packId: string,
  signal: AbortSignal,
): Promise<AppWordbook> {
  const res = await fetch(`/api/packs/${encodeURIComponent(packId)}/wordbook`, {
    signal,
  });
  const book = appWordbookFromJson(res.ok ? await res.json() : null);

  if (!book) {
    throw new Error(`Wordbook answered ${String(res.status)}`);
  }

  return book;
}

/**
 * The signed-in account's whole Wordbook in one pack, from the Wordbook
 * route: the Single player area's word mix reads it (WORDS FROM, #771).
 * One retry, so a failed read soon falls back to the tier list.
 */
export const wordbookQuery = (packId: string) =>
  queryOptions({
    queryKey: [WORDBOOK_KEY, packId],
    queryFn: ({ signal }) => fetchWordbook(packId, signal),
    retry: 1,
  });
